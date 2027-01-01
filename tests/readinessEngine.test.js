import test from 'node:test';
import assert from 'node:assert/strict';

import {
  COPILOT_STORAGE_KEY,
  COOLDOWN_DURATION_MS,
  RETEST_LOCK_MS,
  COOLDOWN_REWARD_NUTS,
  detectRecentChessComTilt,
  buildWarmupPhase1Drills,
  buildWarmupPhase2Drills,
  buildSosRetestDrills,
  evaluateWarmupPhase1,
  evaluateWarmupFinal,
  evaluateSosRetest,
  loadCopilotState,
  saveCopilotState,
} from '../src/drills/readinessEngine.js';
import { MVP_DRILLS } from '../src/data/mvpDrills.js';

function createMemoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem(k) {
      return map.has(k) ? map.get(k) : null;
    },
    setItem(k, v) {
      map.set(k, String(v));
    },
  };
}

function makeGame(user, outcome, endTimeSec, asWhite = true) {
  const userResult = outcome === 'win' ? 'win' : outcome === 'draw' ? 'agreed' : 'resigned';
  const oppResult = outcome === 'win' ? 'resigned' : outcome === 'draw' ? 'agreed' : 'win';
  return {
    end_time: endTimeSec,
    time_class: 'blitz',
    white: asWhite
      ? { username: user, result: userResult }
      : { username: 'opponent', result: oppResult },
    black: asWhite
      ? { username: 'opponent', result: oppResult }
      : { username: user, result: userResult },
  };
}

test('exports canonical Co-Pilot constants', () => {
  assert.equal(COPILOT_STORAGE_KEY, 'chessnuts_copilot_state');
  assert.equal(COOLDOWN_DURATION_MS, 15 * 60 * 1000);
  assert.equal(RETEST_LOCK_MS, 10 * 60 * 1000);
  assert.equal(COOLDOWN_REWARD_NUTS, 15);
});

test('detectRecentChessComTilt detects none, amber (2 losses in 45m), red (3 consecutive), and red (2 rage-requeue losses <=15m)', () => {
  const nowSec = 1_700_000_000;
  const nowMs = nowSec * 1000;

  // 0. Empty / clean state -> none
  const empty = detectRecentChessComTilt('alice', [], nowMs);
  assert.equal(empty.severity, 'none');
  assert.equal(empty.isTiltAlert, false);

  // 1. Single recent loss + old loss (>45m ago) -> none
  const oneRecent = detectRecentChessComTilt(
    'Alice',
    [
      makeGame('alice', 'loss', nowSec - 4000),
      makeGame('alice', 'win', nowSec - 2000),
      makeGame('alice', 'loss', nowSec - 300),
    ],
    nowMs
  );
  assert.equal(oneRecent.severity, 'none');
  assert.equal(oneRecent.isTiltAlert, false);
  assert.equal(oneRecent.recentLosses45m, 1);
  assert.equal(oneRecent.consecutiveLosses, 1);

  // 2. Two losses inside 45m spaced 20m apart -> amber
  const amber = detectRecentChessComTilt(
    'alice',
    [
      makeGame('alice', 'loss', nowSec - 2000),
      makeGame('alice', 'loss', nowSec - 800),
    ],
    nowMs
  );
  assert.equal(amber.severity, 'amber');
  assert.equal(amber.isTiltAlert, true);
  assert.equal(amber.recentLosses45m, 2);
  assert.equal(amber.consecutiveLosses, 2);
  assert.equal(amber.requeueLosses15m, 0);

  // 3. Three consecutive losses -> red
  const redConsecutive = detectRecentChessComTilt(
    'alice',
    [
      makeGame('alice', 'win', nowSec - 5000),
      makeGame('alice', 'loss', nowSec - 3600),
      makeGame('alice', 'loss', nowSec - 1800),
      makeGame('alice', 'loss', nowSec - 400),
    ],
    nowMs
  );
  assert.equal(redConsecutive.severity, 'red');
  assert.equal(redConsecutive.isTiltAlert, true);
  assert.equal(redConsecutive.consecutiveLosses, 3);

  // 4. Two rage-requeue losses (<= 900s after previous loss inside 45m), even with a win in between -> red
  const redRequeue = detectRecentChessComTilt(
    'alice',
    [
      makeGame('alice', 'loss', nowSec - 1400),
      makeGame('alice', 'win', nowSec - 1100),
      makeGame('alice', 'loss', nowSec - 800), // 600s after first loss -> requeue #1
      makeGame('alice', 'loss', nowSec - 300), // 500s after second loss -> requeue #2
    ],
    nowMs
  );
  assert.equal(redRequeue.severity, 'red');
  assert.equal(redRequeue.isTiltAlert, true);
  assert.equal(redRequeue.recentLosses45m, 3);
  assert.equal(redRequeue.requeueLosses15m, 2);
  assert.equal(redRequeue.consecutiveLosses, 2);
});

test('buildWarmupPhase1Drills selects 6 distinct drills matching the exact 6 warmup categories', () => {
  const phase1 = buildWarmupPhase1Drills(MVP_DRILLS, {
    openingTier: 'under_1000',
    random: () => 0.3,
  });

  assert.equal(phase1.length, 6);
  assert.deepEqual(
    phase1.map((d) => d.warmupCategory),
    ['reflex', 'mate', 'free_piece', 'safety', 'reflex', 'cct']
  );

  const ids = new Set(phase1.map((d) => d.id));
  assert.equal(ids.size, 6, 'All 6 Phase 1 drills must be distinct');
  assert.equal(phase1[0].type, 'reflex');
  assert.equal(phase1[4].type, 'reflex');
  assert.notEqual(phase1[0].id, phase1[4].id);
});

test('buildWarmupPhase2Drills targets missed and slow (>10s) categories, ends with reflex, and has zero duplicates', () => {
  const phase1 = buildWarmupPhase1Drills(MVP_DRILLS, { random: () => 0.15 });
  const usedIds = phase1.map((d) => d.id);

  // Player missed 'mate' (step 2) and was slow (>10s) on 'safety' (step 4)
  const phase1Results = phase1.map((d, idx) => ({
    stepId: d.id,
    type: d.type,
    warmupCategory: d.warmupCategory,
    passed: idx !== 1,
    firstTry: idx !== 1,
    blunders: idx === 1 ? 1 : 0,
    timedOut: false,
    decisionMs: idx === 3 ? 13500 : 4000,
  }));

  const phase2 = buildWarmupPhase2Drills(MVP_DRILLS, phase1Results, usedIds, {
    random: () => 0.4,
  });

  assert.equal(phase2.length, 4);
  const p2Ids = phase2.map((d) => d.id);
  assert.equal(new Set(p2Ids).size, 4, 'Phase 2 drills must be distinct');
  for (const id of p2Ids) {
    assert.equal(usedIds.includes(id), false, `Phase 2 drill ${id} must not duplicate Phase 1`);
  }

  // First 3 slots target missed ('mate') and slow ('safety') categories
  assert.equal(phase2[0].warmupCategory, 'mate');
  assert.equal(phase2[1].warmupCategory, 'safety');
  assert.equal(phase2[2].warmupCategory, 'mate');
  // Final slot is always a fresh reflex drill
  assert.equal(phase2[3].warmupCategory, 'reflex');
  assert.equal(phase2[3].type, 'reflex');
});

test('buildSosRetestDrills picks 3 distinct strict drills: [reflex, mate, safety]', () => {
  const drills = buildSosRetestDrills(MVP_DRILLS, { random: () => 0.2 });
  assert.equal(drills.length, 3);
  assert.equal(new Set(drills.map((d) => d.id)).size, 3);
  assert.deepEqual(
    drills.map((d) => d.warmupCategory),
    ['reflex', 'mate', 'safety']
  );
  assert.equal(drills[0].type, 'reflex');
});

test('evaluateWarmupPhase1 handles instant green, adaptive extend, deep extend, red short-circuit, and tilt veto', () => {
  const makeP1 = (cleanMask, decisionMs = 5000) =>
    ['reflex', 'mate', 'free_piece', 'safety', 'reflex', 'cct'].map((cat, idx) => ({
      type: cat === 'reflex' ? 'reflex' : 'cct',
      warmupCategory: cat,
      passed: cleanMask[idx],
      firstTry: cleanMask[idx],
      blunders: cleanMask[idx] ? 0 : 1,
      timedOut: false,
      decisionMs: cat === 'reflex' ? 2000 : decisionMs,
    }));

  // 1. 6/6 clean -> instant GREEN
  const perfect = evaluateWarmupPhase1(makeP1([true, true, true, true, true, true], 6000));
  assert.deepEqual(perfect, { action: 'finish', verdict: 'green', tiltVeto: false });

  // 2. 5/6 fast (<=10s) with 0 reflex misses -> instant GREEN
  const fastFive = evaluateWarmupPhase1(makeP1([true, false, true, true, true, true], 8500));
  assert.deepEqual(fastFive, { action: 'finish', verdict: 'green', tiltVeto: false });

  // 3. 5/6 but with a reflex miss -> extends to Phase 2
  const reflexMissFive = evaluateWarmupPhase1(makeP1([false, true, true, true, true, true], 6000));
  assert.equal(reflexMissFive.action, 'extend_phase2');

  // 4. 5/6 but slow (>10s) -> extends to Phase 2
  const slowFive = evaluateWarmupPhase1(makeP1([true, false, true, true, true, true], 12000));
  assert.equal(slowFive.action, 'extend_phase2');

  // 5. 4/6 -> adaptive extend to Phase 2
  const fourOfSix = evaluateWarmupPhase1(makeP1([true, false, false, true, true, true], 6000));
  assert.equal(fourOfSix.action, 'extend_phase2');

  // 6. 6/6 in 'deep' mode -> always extends to Phase 2
  const deepPerfect = evaluateWarmupPhase1(makeP1([true, true, true, true, true, true], 4000), {
    mode: 'deep',
  });
  assert.equal(deepPerfect.action, 'extend_phase2');

  // 7. 6/6 under 'amber' tilt -> must prove sharpness in Phase 2
  const amberTilt = evaluateWarmupPhase1(makeP1([true, true, true, true, true, true], 4000), {
    tiltState: { severity: 'amber', recentLosses45m: 2 },
  });
  assert.equal(amberTilt.action, 'extend_phase2');

  // 8. <= 2/6 clean -> short-circuit RED (anti-fatigue)
  const coldStart = evaluateWarmupPhase1(makeP1([true, false, false, false, true, false], 7000));
  assert.deepEqual(coldStart, { action: 'finish', verdict: 'red', tiltVeto: false });

  // 9. 'red' tilt veto -> immediate finish RED with tiltVeto: true even on 6/6
  const redVeto = evaluateWarmupPhase1(makeP1([true, true, true, true, true, true], 3000), {
    tiltState: { severity: 'red', recentLosses45m: 3 },
  });
  assert.deepEqual(redVeto, { action: 'finish', verdict: 'red', tiltVeto: true });
});

test('evaluateWarmupFinal handles Phase 2 upgrade to green, amber cap/penalty, poor Phase 2 red, and tilt veto', () => {
  const step = (cat, clean, ms = 5000) => ({
    type: cat === 'reflex' ? 'reflex' : 'cct',
    warmupCategory: cat,
    passed: clean,
    firstTry: clean,
    blunders: clean ? 0 : 1,
    timedOut: false,
    decisionMs: cat === 'reflex' ? 2000 : ms,
  });

  // Phase 1 shaky (4/6), Phase 2 strong (4/4 fast) -> upgraded to GREEN!
  const p1Shaky = [
    step('reflex', true),
    step('mate', false, 9000),
    step('free_piece', true, 6000),
    step('safety', false, 11000),
    step('reflex', true),
    step('cct', true, 6000),
  ];
  const p2Strong = [
    step('mate', true, 5000),
    step('safety', true, 6000),
    step('mate', true, 5000),
    step('reflex', true),
  ];
  const upgraded = evaluateWarmupFinal([...p1Shaky, ...p2Strong], {
    extendedToPhase2: true,
    mode: 'adaptive',
  });
  assert.equal(upgraded.verdict, 'green');
  assert.equal(upgraded.upgradedInPhase2, true);
  assert.equal(upgraded.extendedToPhase2, true);
  assert.equal(upgraded.cleanCount, 8);
  assert.equal(upgraded.total, 10);
  assert.ok(upgraded.score >= 70 && upgraded.score <= 100);

  // Same strong Phase 2 under 'amber' tilt -> capped to AMBER & -15 score penalty
  const amberCapped = evaluateWarmupFinal([...p1Shaky, ...p2Strong], {
    extendedToPhase2: true,
    tiltState: { severity: 'amber', recentLosses45m: 2 },
  });
  assert.equal(amberCapped.verdict, 'amber');
  assert.equal(amberCapped.upgradedInPhase2, false);
  assert.equal(amberCapped.recentLosses45m, 2);
  assert.ok(amberCapped.score < upgraded.score);

  // Phase 2 poor (1/4) -> RED
  const p2Poor = [
    step('mate', false, 12000),
    step('safety', false, 13000),
    step('mate', true, 9000),
    step('reflex', false),
  ];
  const failedP2 = evaluateWarmupFinal([...p1Shaky, ...p2Poor], {
    extendedToPhase2: true,
  });
  assert.equal(failedP2.verdict, 'red');
  assert.equal(failedP2.upgradedInPhase2, false);

  // Red tilt veto -> always RED with tiltVeto: true
  const vetoed = evaluateWarmupFinal([...p1Shaky, ...p2Strong], {
    extendedToPhase2: true,
    tiltState: { severity: 'red', recentLosses45m: 3 },
  });
  assert.equal(vetoed.verdict, 'red');
  assert.equal(vetoed.tiltVeto, true);
  assert.equal(vetoed.recentLosses45m, 3);
});

test('evaluateSosRetest requires strict 3/3 clean AND avgSec <= 10', () => {
  const pass = evaluateSosRetest([
    { type: 'reflex', firstTry: true, blunders: 0, timedOut: false, decisionMs: 1800 },
    { type: 'cct', firstTry: true, blunders: 0, timedOut: false, decisionMs: 6500 },
    { type: 'cct', firstTry: true, blunders: 0, timedOut: false, decisionMs: 9500 },
  ]);
  assert.equal(pass.passed, true);
  assert.equal(pass.verdict, 'green');
  assert.equal(pass.cleanCount, 3);
  assert.equal(pass.total, 3);
  assert.equal(pass.avgSec, 8);

  // 3/3 clean but slow (>10s) -> FAIL
  const tooSlow = evaluateSosRetest([
    { type: 'reflex', firstTry: true, blunders: 0, timedOut: false, decisionMs: 1500 },
    { type: 'cct', firstTry: true, blunders: 0, timedOut: false, decisionMs: 11000 },
    { type: 'cct', firstTry: true, blunders: 0, timedOut: false, decisionMs: 12000 },
  ]);
  assert.equal(tooSlow.passed, false);
  assert.equal(tooSlow.verdict, 'red');

  // 2/3 (one blunder) -> FAIL
  const oneBlunder = evaluateSosRetest([
    { type: 'reflex', firstTry: true, blunders: 0, timedOut: false, decisionMs: 1500 },
    { type: 'cct', firstTry: false, blunders: 1, timedOut: false, decisionMs: 5000 },
    { type: 'cct', firstTry: true, blunders: 0, timedOut: false, decisionMs: 5000 },
  ]);
  assert.equal(oneBlunder.passed, false);
  assert.equal(oneBlunder.verdict, 'red');
  assert.equal(oneBlunder.cleanCount, 2);
});

test('loadCopilotState and saveCopilotState persist and recover gracefully', () => {
  const storage = createMemoryStorage();
  const initial = loadCopilotState(storage);
  assert.equal(initial.lastVerdict, null);
  assert.equal(initial.warmupMode, 'adaptive');
  assert.equal(initial.cooldownClaimed, false);

  const saved = saveCopilotState(
    {
      lastVerdict: 'green',
      lastVerdictAt: 1700000000000,
      warmupMode: 'deep',
      cooldownEndsAt: 1700000900000,
      cooldownClaimed: true,
      retestLockedUntil: null,
    },
    storage
  );
  assert.equal(saved.lastVerdict, 'green');
  assert.equal(saved.warmupMode, 'deep');

  const reloaded = loadCopilotState(storage);
  assert.deepEqual(reloaded, saved);

  // Corrupt storage falls back cleanly to defaults
  storage.setItem(COPILOT_STORAGE_KEY, '{corrupt json');
  const recovered = loadCopilotState(storage);
  assert.equal(recovered.lastVerdict, null);
  assert.equal(recovered.warmupMode, 'adaptive');
});
