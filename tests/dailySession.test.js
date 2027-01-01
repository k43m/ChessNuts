import test from 'node:test';
import assert from 'node:assert/strict';

import {
  STEP_TYPE_KEYS,
  createDailySession,
  createBlunderReflexSession,
} from '../src/drills/dailySession.js';

test('generates balanced 4 (casual), 6 (regular), and 9 (serious) item playlists and includes due mistakes', () => {
  const dueMistake = { id: 'err_42', fen: '4k3/8/8/3r4/8/8/8/3QK3 w - - 0 1', mastered: false };
  const masteredMistake = { id: 'err_old', fen: '4k3/8/8/8/8/8/8/4K3 w - - 0 1', mastered: true };

  const casual = createDailySession({
    dailyGoalId: 'casual',
    mistakeQueue: [masteredMistake, dueMistake],
  });
  assert.equal(casual.getState().totalCount, 4);
  const revengeStep = casual.getState().items.find((i) => i.type === 'revenge');
  assert.ok(revengeStep, 'Expected a revenge step when due mistakes exist');
  assert.equal(revengeStep.fromMistakeQueue, true);
  assert.equal(revengeStep.id, 'err_42');
  assert.equal(revengeStep.labelKey, STEP_TYPE_KEYS.revenge);

  // When mistake queue is empty, casual still has 4 items falling back cleanly to cct
  const casualEmptyQueue = createDailySession({ dailyGoalId: 'casual', mistakeQueue: [] });
  assert.equal(casualEmptyQueue.getState().totalCount, 4);
  assert.equal(casualEmptyQueue.getState().items.some((i) => i.type === 'revenge'), false);

  const regular = createDailySession({ dailyGoalId: 'regular', mistakeQueue: [dueMistake] });
  assert.equal(regular.getState().totalCount, 6);
  assert.equal(regular.getState().items.some((i) => i.type === 'endgame'), true);

  const serious = createDailySession({ dailyGoalId: 'serious', mistakeQueue: [dueMistake] });
  assert.equal(serious.getState().totalCount, 9);
});

test('filters out future dueDate strings and future dueAt timestamps from daily revenge steps', () => {
  const todayMs = new Date(2026, 11, 1, 12, 0, 0).getTime(); // 2026-12-01
  const futureDateMistake = {
    id: 'err_future_date',
    fen: '4k3/8/8/3r4/8/8/8/3QK3 w - - 0 1',
    mastered: false,
    dueDate: '2026-12-05',
  };
  const futureTimestampMistake = {
    id: 'err_future_ts',
    fen: '4k3/8/8/3r4/8/8/8/3QK3 w - - 0 1',
    mastered: false,
    dueAt: todayMs + 86_400_000,
  };
  const dueTodayMistake = {
    id: 'err_due_today',
    fen: '4k3/8/8/3r4/8/8/8/3QK3 w - - 0 1',
    mastered: false,
    dueDate: '2026-12-01',
  };

  // Only future items -> no revenge step should be scheduled
  const noneDue = createDailySession({
    dailyGoalId: 'casual',
    mistakeQueue: [futureDateMistake, futureTimestampMistake],
    now: () => todayMs,
  });
  assert.equal(noneDue.getState().items.some((i) => i.type === 'revenge'), false);

  // Mixed list -> only dueTodayMistake is pulled into the revenge slot
  const oneDue = createDailySession({
    dailyGoalId: 'casual',
    mistakeQueue: [futureDateMistake, futureTimestampMistake, dueTodayMistake],
    now: () => todayMs,
  });
  const revenge = oneDue.getState().items.find((i) => i.type === 'revenge');
  assert.ok(revenge);
  assert.equal(revenge.id, 'err_due_today');
});

test('tracks combo counter, progressPercent, quit guard, and final SessionCompleteModal summary', () => {
  const session = createDailySession({ dailyGoalId: 'casual' });

  // Before any completed step, no quit confirmation needed
  assert.equal(session.getState().needsQuitConfirm, false);
  assert.equal(session.getState().progressPercent, 0);

  // Step 1: clean first-try pass
  let res = session.recordStepResult({ passed: true, firstTry: true, blunders: 0, xp: 12, nuts: 8, piecesSaved: 1 });
  assert.equal(res.state.completedCount, 1);
  assert.equal(res.state.firstTryStreak, 1);
  assert.equal(res.state.progressPercent, 25);
  assert.equal(res.state.needsQuitConfirm, true);
  assert.equal(res.summary, null);

  // Step 2: clean first-try pass -> 2x combo
  res = session.recordStepResult({ passed: true, firstTry: true, blunders: 0, xp: 15, nuts: 15 });
  assert.equal(res.state.firstTryStreak, 2);
  assert.equal(res.state.bestStreak, 2);
  assert.equal(res.state.progressPercent, 50);

  // Step 3: solved after 1 blunder -> combo resets
  res = session.recordStepResult({ passed: true, firstTry: false, blunders: 1, xp: 10, nuts: 5 });
  assert.equal(res.state.firstTryStreak, 0);
  assert.equal(res.state.bestStreak, 2);
  assert.equal(res.state.progressPercent, 75);

  // Step 4: clean finish -> session completes and emits summary
  res = session.recordStepResult({ passed: true, firstTry: true, blunders: 0, xp: 15, nuts: 10, piecesSaved: 1 });
  assert.equal(res.state.isComplete, true);
  assert.equal(res.state.progressPercent, 100);
  assert.equal(res.state.needsQuitConfirm, false);
  assert.ok(res.summary);
  assert.equal(res.summary.totalSteps, 4);
  assert.equal(res.summary.accuracy, 75);
  assert.equal(res.summary.flawless, false);
  assert.equal(res.summary.titleKey, 'victory.title_great');
  assert.equal(res.summary.xpEarned, 52);
  assert.equal(res.summary.nutsEarned, 38);
  assert.equal(res.summary.piecesSaved, 2);
});

test('5-second Blunder Reflex handles preRound -> playing -> urgent -> hit / miss / timeout', () => {
  let clock = 10000;
  const reflex = createBlunderReflexSession({
    timerMs: 5000,
    now: () => clock,
    rounds: [
      { id: 'r1', targetSquare: 'd5' },
      { id: 'r2', targetSquare: 'f7' },
      { id: 'r3', targetSquare: 'c4' },
    ],
  });

  // Round 1: preRound -> playing -> hit in 1.42s
  assert.equal(reflex.getState().status, 'preRound');
  assert.equal(reflex.getState().autoStartDelayMs, 0);

  reflex.startRound();
  assert.equal(reflex.getState().status, 'playing');

  clock += 1420;
  const hitState = reflex.submitSquare('d5');
  assert.equal(hitState.status, 'hit');
  assert.equal(hitState.reactionSeconds, 1.42);
  assert.equal(hitState.piecesSaved, 1);
  assert.equal(hitState.mascotState, 'happy');
  assert.equal(hitState.bannerKey, 'reflex.hit_banner');

  // Round 2: autoStartDelayMs = 600ms, urgent threshold (< 0.35), then miss
  reflex.nextRound();
  assert.equal(reflex.getState().status, 'preRound');
  assert.equal(reflex.getState().autoStartDelayMs, 600);

  reflex.startRound();
  clock += 3500; // 1500ms left -> ratio 0.30 < 0.35 => urgent!
  const urgentState = reflex.tick();
  assert.equal(urgentState.urgent, true);
  assert.equal(urgentState.remainingMs, 1500);

  clock += 300;
  const missState = reflex.submitSquare('a1');
  assert.equal(missState.status, 'miss');
  assert.equal(missState.piecesSaved, 1);
  assert.equal(missState.mascotState, 'shocked');
  assert.equal(missState.bannerKey, 'reflex.miss_banner');

  // Round 3: timeout at 5000ms
  reflex.nextRound();
  reflex.startRound();
  clock += 5200;
  const timeoutState = reflex.tick();
  assert.equal(timeoutState.status, 'timeout');
  assert.equal(timeoutState.remainingMs, 0);
  assert.equal(timeoutState.timeouts, 1);
  assert.equal(timeoutState.mascotState, 'shocked');
  assert.equal(timeoutState.bannerKey, 'reflex.timeout_banner');

  const done = reflex.nextRound();
  assert.equal(done.status, 'complete');
  assert.equal(done.hits, 1);
  assert.equal(done.misses, 1);
  assert.equal(done.timeouts, 1);
});

test('CN-054: adaptive Elo weighting prioritizes drills closest to player eloBand (±250 window)', () => {
  const mixedCctPool = [
    { id: 'sharp_1300', type: 'cct', eloBand: 1300 },
    { id: 'club_1150', type: 'cct', eloBand: 1150 },
    { id: 'starter_700', type: 'cct', eloBand: 700 },
    { id: 'rookie_800', type: 'cct', eloBand: 800 },
  ];

  // 700 Elo player gets approachable drills first (starter_700, rookie_800)
  const rookieSession = createDailySession({
    dailyGoalId: 'casual',
    eloBand: 700,
    drillPools: { cct: mixedCctPool },
  });
  const rookieCctIds = rookieSession
    .getState()
    .items.filter((i) => i.type === 'cct')
    .map((i) => i.id);
  assert.deepEqual(rookieCctIds, ['starter_700', 'rookie_800']);

  // 1300 Elo player gets sharp club tactics first (sharp_1300, club_1150)
  const clubSession = createDailySession({
    dailyGoalId: 'casual',
    eloBand: 1300,
    drillPools: { cct: mixedCctPool },
  });
  const clubCctIds = clubSession
    .getState()
    .items.filter((i) => i.type === 'cct')
    .map((i) => i.id);
  assert.deepEqual(clubCctIds, ['sharp_1300', 'club_1150']);
});

test('CN-082: tracks per-step decisionMs, supports appendSteps() mid-session, and exposes getResults()', () => {
  let clock = 50000;
  const session = createDailySession({
    dailyGoalId: 'warmup',
    customDrills: [
      { id: 'd1', type: 'reflex', warmupCategory: 'reflex' },
      { id: 'd2', type: 'cct', warmupCategory: 'mate' },
    ],
    now: () => clock,
  });

  assert.equal(session.getState().totalCount, 2);

  // Step 1: auto-computed decisionMs from now() - stepStartedAtMs
  clock += 2350;
  session.recordStepResult({ passed: true, firstTry: true, blunders: 0 });
  assert.equal(session.getResults().length, 1);
  assert.equal(session.getResults()[0].decisionMs, 2350);
  assert.equal(session.getResults()[0].warmupCategory, 'reflex');

  // Step 2: explicit decisionMs override
  clock += 9000;
  const afterStep2 = session.recordStepResult({
    passed: true,
    firstTry: false,
    blunders: 1,
    decisionMs: 11200,
  });
  assert.equal(afterStep2.state.isComplete, true);
  assert.equal(session.getResults()[1].decisionMs, 11200);

  // Append 2 Phase 2 steps seamlessly without losing completed progress
  const extendedState = session.appendSteps([
    { id: 'd3', type: 'cct', warmupCategory: 'mate' },
    { id: 'd4', type: 'reflex', warmupCategory: 'reflex' },
  ]);
  assert.equal(extendedState.totalCount, 4);
  assert.equal(extendedState.completedCount, 2);
  assert.equal(extendedState.isComplete, false);
  assert.equal(extendedState.currentStep.id, 'd3');

  clock += 4100;
  session.recordStepResult({ passed: true, firstTry: true, blunders: 0 });
  clock += 1900;
  const finalRes = session.recordStepResult({ passed: true, firstTry: true, blunders: 0 });
  assert.equal(finalRes.state.isComplete, true);
  assert.equal(session.getResults().length, 4);
  assert.equal(session.getResults()[2].decisionMs, 4100);
  assert.equal(session.getResults()[3].decisionMs, 1900);
});
