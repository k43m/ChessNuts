/**
 * ChessNuts V3.6 Blitz Mental Co-Pilot — Readiness & Anti-Tilt Engine
 *
 * Pure, zero-dependency module powering:
 * - Live Chess.com 45-minute tilt & rage-requeue detection (`detectRecentChessComTilt`)
 * - Adaptive 6→10 Readiness Warmup builder (`buildWarmupPhase1Drills`, `buildWarmupPhase2Drills`)
 * - Phase 1 & Final traffic-light verdict evaluation (`evaluateWarmupPhase1`, `evaluateWarmupFinal`)
 * - Anti-Tilt SOS 3/3 strict re-test builder & evaluator (`buildSosRetestDrills`, `evaluateSosRetest`)
 * - Offline persistence for Co-Pilot state (`loadCopilotState`, `saveCopilotState`)
 */

export const COPILOT_STORAGE_KEY = 'chessnuts_copilot_state';
export const COOLDOWN_DURATION_MS = 15 * 60 * 1000;
export const RETEST_LOCK_MS = 10 * 60 * 1000;
export const COOLDOWN_REWARD_NUTS = 15;

const TILT_WINDOW_SEC = 45 * 60; // 2700s
const REQUEUE_LOSS_GAP_SEC = 15 * 60; // 900s
const SLOW_DECISION_MS = 10000;

const DRAW_RESULT_CODES = new Set([
  'agreed',
  'stalemate',
  'repetition',
  'insufficient',
  '50move',
  'timevsinsufficient',
]);

const MATE_DRILL_IDS = new Set([
  'cct_back_rank_mate',
  'mid_spot_queen_mate_blitz',
  'black_cct_back_rank',
]);

const FREE_PIECE_DRILL_IDS = new Set([
  'cct_hanging_queen',
  'cct_cluttered_free_knight',
]);

const SAFETY_DRILL_IDS = new Set([
  'capa_prophylaxis_luft',
]);

const PHASE2_FALLBACK_CATEGORIES = Object.freeze(['mate', 'safety', 'free_piece', 'cct']);

function resolveStorage(storage) {
  if (storage !== undefined) {
    return storage;
  }
  try {
    if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
      return globalThis.localStorage;
    }
  } catch {
    // Ignore storage access failures in restricted environments.
  }
  return null;
}

function normalizeHandle(raw) {
  if (typeof raw !== 'string') return '';
  return raw.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
}

function classifyResultCode(code) {
  const normalized = typeof code === 'string' ? code.trim().toLowerCase() : '';
  if (normalized === 'win') return 'win';
  if (DRAW_RESULT_CODES.has(normalized)) return 'draw';
  return 'loss';
}

function shuffleWith(list, randomFn) {
  const copy = [...list];
  if (typeof randomFn !== 'function' || copy.length <= 1) return copy;
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const r = Math.max(0, Math.min(0.9999999, Number(randomFn()) || 0));
    const j = Math.floor(r * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

function isMateDrill(drill) {
  if (!drill || typeof drill !== 'object' || typeof drill.id !== 'string') return false;
  return drill.id.startsWith('blitz_m1_') || MATE_DRILL_IDS.has(drill.id);
}

function isFreePieceDrill(drill) {
  if (!drill || typeof drill !== 'object' || typeof drill.id !== 'string') return false;
  return drill.id.startsWith('blitz_hang_') || FREE_PIECE_DRILL_IDS.has(drill.id);
}

function isSafetyDrill(drill) {
  if (!drill || typeof drill !== 'object' || typeof drill.id !== 'string') return false;
  return (
    drill.id.startsWith('blitz_save_') ||
    drill.id.startsWith('blitz_stop_') ||
    SAFETY_DRILL_IDS.has(drill.id)
  );
}

function isReflexDrill(drill) {
  return Boolean(drill && typeof drill === 'object' && drill.type === 'reflex');
}

function inferWarmupCategory(entry) {
  if (!entry || typeof entry !== 'object') return 'cct';
  if (typeof entry.warmupCategory === 'string' && entry.warmupCategory.trim()) {
    return entry.warmupCategory.trim();
  }
  if (entry.type === 'reflex') return 'reflex';
  const id = typeof entry.stepId === 'string'
    ? entry.stepId
    : typeof entry.drillId === 'string'
      ? entry.drillId
      : typeof entry.id === 'string'
        ? entry.id
        : '';
  if (id) {
    const stub = { id, type: entry.type };
    if (isMateDrill(stub)) return 'mate';
    if (isFreePieceDrill(stub)) return 'free_piece';
    if (isSafetyDrill(stub)) return 'safety';
  }
  return 'cct';
}

function getPoolForCategory(allDrills, category, openingTier = 'under_1000') {
  const list = Array.isArray(allDrills) ? allDrills : [];
  if (category === 'reflex') {
    return list.filter(isReflexDrill);
  }
  if (category === 'mate') {
    return list.filter(isMateDrill);
  }
  if (category === 'free_piece') {
    return list.filter(isFreePieceDrill);
  }
  if (category === 'safety') {
    return list.filter(isSafetyDrill);
  }
  if (category === 'cct') {
    return list.filter(
      (d) =>
        d &&
        typeof d === 'object' &&
        (d.type === 'cct' ||
          (d.type === 'opening' && (!openingTier || d.tier === openingTier)))
    );
  }
  return list.filter((d) => d && typeof d === 'object');
}

function pickUnusedFromPool(pool, usedIds, randomFn) {
  const available = pool.filter((d) => d && d.id && !usedIds.has(d.id));
  if (available.length === 0) return null;
  const shuffled = shuffleWith(available, randomFn);
  return shuffled[0] || null;
}

function isCleanResult(result) {
  if (!result || typeof result !== 'object') return false;
  if (result.passed === false) return false;
  if (!result.firstTry) return false;
  if ((Number(result.blunders) || 0) > 0) return false;
  if (Boolean(result.timedOut)) return false;
  return true;
}

function isReflexResult(result) {
  if (!result || typeof result !== 'object') return false;
  return result.type === 'reflex' || result.warmupCategory === 'reflex';
}

function computeNonReflexAvgSec(results) {
  const list = Array.isArray(results) ? results : [];
  const nonReflex = list.filter(
    (r) => !isReflexResult(r) && typeof r?.decisionMs === 'number' && Number.isFinite(r.decisionMs)
  );
  if (nonReflex.length === 0) {
    const anyTimed = list.filter(
      (r) => typeof r?.decisionMs === 'number' && Number.isFinite(r.decisionMs)
    );
    if (anyTimed.length === 0) return { raw: 0, rounded: 0 };
    const avgMs = anyTimed.reduce((sum, r) => sum + Math.max(0, r.decisionMs), 0) / anyTimed.length;
    const raw = avgMs / 1000;
    return { raw, rounded: Number(raw.toFixed(1)) };
  }
  const avgMs = nonReflex.reduce((sum, r) => sum + Math.max(0, r.decisionMs), 0) / nonReflex.length;
  const raw = avgMs / 1000;
  return { raw, rounded: Number(raw.toFixed(1)) };
}

/**
 * Detect recent Chess.com tilt & rage-requeue patterns within the last 45 minutes.
 *
 * @param {string} username
 * @param {Array<object>} recentGames
 * @param {number | Date} [nowMs=Date.now()]
 */
export function detectRecentChessComTilt(username, recentGames, nowMs = Date.now()) {
  const user = normalizeHandle(username);
  const nowNum = nowMs instanceof Date ? nowMs.getTime() : Number(nowMs);
  const resolvedNowMs = Number.isFinite(nowNum) ? nowNum : Date.now();
  const nowSec = resolvedNowMs / 1000;

  if (!user || !Array.isArray(recentGames) || recentGames.length === 0) {
    return {
      severity: 'none',
      isTiltAlert: false,
      recentLosses45m: 0,
      consecutiveLosses: 0,
      requeueLosses15m: 0,
    };
  }

  const playerGames = [];
  for (let i = 0; i < recentGames.length; i += 1) {
    const game = recentGames[i];
    if (!game || typeof game !== 'object') continue;
    const wUser = normalizeHandle(game.white?.username || '');
    const bUser = normalizeHandle(game.black?.username || '');
    if (wUser !== user && bUser !== user) continue;

    const side = wUser === user ? game.white : game.black;
    const outcome = classifyResultCode(side?.result);
    const endTime = Number(game.end_time);
    playerGames.push({
      idx: i,
      outcome,
      endTime: Number.isFinite(endTime) ? endTime : null,
    });
  }

  if (playerGames.length === 0) {
    return {
      severity: 'none',
      isTiltAlert: false,
      recentLosses45m: 0,
      consecutiveLosses: 0,
      requeueLosses15m: 0,
    };
  }

  // Sort chronologically (oldest -> newest)
  const chronological = [...playerGames].sort((a, b) => {
    if (a.endTime !== null && b.endTime !== null && a.endTime !== b.endTime) {
      return a.endTime - b.endTime;
    }
    return a.idx - b.idx;
  });

  // Trailing consecutive losses across the full recentGames list
  let consecutiveLosses = 0;
  for (let i = chronological.length - 1; i >= 0; i -= 1) {
    if (chronological[i].outcome === 'loss') {
      consecutiveLosses += 1;
    } else {
      break;
    }
  }

  // Filter to games inside the last 45 minutes (2700s before nowSec)
  const windowStartSec = nowSec - TILT_WINDOW_SEC;
  const windowGames = chronological.filter(
    (entry) =>
      entry.endTime !== null &&
      entry.endTime >= windowStartSec &&
      entry.endTime <= nowSec + 300
  );

  let recentLosses45m = 0;
  let requeueLosses15m = 0;
  let prevLossTime = null;

  for (const entry of windowGames) {
    if (entry.outcome === 'loss') {
      recentLosses45m += 1;
      if (prevLossTime !== null && entry.endTime - prevLossTime <= REQUEUE_LOSS_GAP_SEC) {
        requeueLosses15m += 1;
      }
      prevLossTime = entry.endTime;
    }
  }

  let severity = 'none';
  if (consecutiveLosses >= 3 || requeueLosses15m >= 2) {
    severity = 'red';
  } else if (recentLosses45m >= 2) {
    severity = 'amber';
  }

  return {
    severity,
    isTiltAlert: severity !== 'none',
    recentLosses45m,
    consecutiveLosses,
    requeueLosses15m,
  };
}

/**
 * Build the 6-drill Phase 1 Readiness Warmup playlist with 6 distinct drills:
 * 1. reflex, 2. mate, 3. free_piece, 4. safety, 5. reflex, 6. cct (or tier-matched opening).
 *
 * @param {Array<object>} allDrills
 * @param {{ openingTier?: string, random?: () => number }} [options]
 */
export function buildWarmupPhase1Drills(
  allDrills,
  { openingTier = 'under_1000', random = Math.random } = {}
) {
  const drills = Array.isArray(allDrills) ? allDrills : [];
  const usedIds = new Set();
  const plan = ['reflex', 'mate', 'free_piece', 'safety', 'reflex', 'cct'];
  const picked = [];

  for (const category of plan) {
    let candidate = pickUnusedFromPool(
      getPoolForCategory(drills, category, openingTier),
      usedIds,
      random
    );
    if (!candidate) {
      candidate = pickUnusedFromPool(drills, usedIds, random);
    }
    if (!candidate) break;
    usedIds.add(candidate.id);
    picked.push({ ...candidate, warmupCategory: category });
  }

  return picked;
}

/**
 * Build the 4-drill targeted Phase 2 Warmup extension:
 * 3 drills targeting missed/slow categories from Phase 1 (with clean fallback to
 * mate/safety/free_piece/cct pools) + 1 final reflex drill.
 *
 * @param {Array<object>} allDrills
 * @param {Array<object>} phase1Results
 * @param {Iterable<string>} [usedIds]
 * @param {{ openingTier?: string, random?: () => number }} [options]
 */
export function buildWarmupPhase2Drills(
  allDrills,
  phase1Results = [],
  usedIds = [],
  { openingTier = 'under_1000', random = Math.random } = {}
) {
  const drills = Array.isArray(allDrills) ? allDrills : [];
  const excluded = new Set(usedIds || []);
  const results = Array.isArray(phase1Results) ? phase1Results : [];

  const missedCategories = [];
  const slowCategories = [];

  for (const res of results) {
    if (!res || typeof res !== 'object') continue;
    const cat = inferWarmupCategory(res);
    const missed = !isCleanResult(res);
    const slow =
      typeof res.decisionMs === 'number' &&
      Number.isFinite(res.decisionMs) &&
      res.decisionMs > SLOW_DECISION_MS;

    if (missed && cat !== 'reflex') {
      missedCategories.push(cat);
    } else if (slow && cat !== 'reflex') {
      slowCategories.push(cat);
    }
  }

  const weakCategories = [...missedCategories, ...slowCategories];

  // Reserve 1 unused reflex drill for the final slot (slot 4) so it is never starved
  const finalReflex =
    pickUnusedFromPool(getPoolForCategory(drills, 'reflex', openingTier), excluded, random) ||
    pickUnusedFromPool(drills, excluded, random);
  if (finalReflex) {
    excluded.add(finalReflex.id);
  }

  const targeted = [];
  let cursor = 0;

  // Build desired category sequence for the 3 targeted drills
  const desiredCategories = [];
  if (weakCategories.length > 0) {
    while (desiredCategories.length < 3) {
      desiredCategories.push(weakCategories[cursor % weakCategories.length]);
      cursor += 1;
    }
  } else {
    desiredCategories.push('mate', 'safety', 'free_piece');
  }

  for (const targetCat of desiredCategories) {
    let chosenCategory = targetCat;
    let candidate = pickUnusedFromPool(
      getPoolForCategory(drills, targetCat, openingTier),
      excluded,
      random
    );

    if (!candidate) {
      for (const fallbackCat of PHASE2_FALLBACK_CATEGORIES) {
        if (fallbackCat === targetCat) continue;
        candidate = pickUnusedFromPool(
          getPoolForCategory(drills, fallbackCat, openingTier),
          excluded,
          random
        );
        if (candidate) {
          chosenCategory = fallbackCat;
          break;
        }
      }
    }

    if (!candidate) {
      candidate = pickUnusedFromPool(drills, excluded, random);
    }

    if (candidate) {
      excluded.add(candidate.id);
      targeted.push({ ...candidate, warmupCategory: chosenCategory });
    }
  }

  if (finalReflex) {
    targeted.push({ ...finalReflex, warmupCategory: 'reflex' });
  }

  return targeted;
}

/**
 * Build the 3 strict SOS Re-Test drills: [Reflex 5s, Mate-in-1, Safety/Defense].
 *
 * @param {Array<object>} allDrills
 * @param {{ random?: () => number }} [options]
 */
export function buildSosRetestDrills(allDrills, { random = Math.random } = {}) {
  const drills = Array.isArray(allDrills) ? allDrills : [];
  const usedIds = new Set();
  const plan = ['reflex', 'mate', 'safety'];
  const picked = [];

  for (const category of plan) {
    let candidate = pickUnusedFromPool(getPoolForCategory(drills, category), usedIds, random);
    if (!candidate) {
      candidate = pickUnusedFromPool(drills, usedIds, random);
    }
    if (!candidate) break;
    usedIds.add(candidate.id);
    picked.push({ ...candidate, warmupCategory: category });
  }

  return picked;
}

/**
 * Evaluate the 6-drill Phase 1 Readiness Warmup and decide whether to finish
 * (GREEN / RED / Tilt Veto) or extend to the 4-drill Phase 2.
 *
 * @param {Array<object>} phase1Results
 * @param {{ mode?: 'adaptive' | 'deep', tiltState?: object | null }} [options]
 */
export function evaluateWarmupPhase1(
  phase1Results = [],
  { mode = 'adaptive', tiltState = null } = {}
) {
  if (tiltState && tiltState.severity === 'red') {
    return { action: 'finish', verdict: 'red', tiltVeto: true };
  }

  if (mode === 'deep') {
    return { action: 'extend_phase2' };
  }

  const list = Array.isArray(phase1Results) ? phase1Results : [];
  const cleanCount = list.filter(isCleanResult).length;
  const { raw: avgSecRaw } = computeNonReflexAvgSec(list);
  const reflexMisses = list.filter((r) => isReflexResult(r) && !isCleanResult(r)).length;

  if (cleanCount === 6 || (cleanCount === 5 && avgSecRaw <= 10 && reflexMisses === 0)) {
    if (tiltState && tiltState.severity === 'amber') {
      return { action: 'extend_phase2' };
    }
    return { action: 'finish', verdict: 'green', tiltVeto: false };
  }

  if (cleanCount <= 2) {
    return { action: 'finish', verdict: 'red', tiltVeto: false };
  }

  return { action: 'extend_phase2' };
}

/**
 * Evaluate the final Readiness Warmup result (after Phase 1 finish or Phase 2 completion).
 *
 * @param {Array<object>} allResults
 * @param {{ extendedToPhase2?: boolean, mode?: 'adaptive' | 'deep', tiltState?: object | null }} [options]
 */
export function evaluateWarmupFinal(
  allResults = [],
  { extendedToPhase2 = false, mode = 'adaptive', tiltState = null } = {}
) {
  const list = Array.isArray(allResults) ? allResults : [];
  const total = list.length;
  const cleanCount = list.filter(isCleanResult).length;
  const { raw: avgSecRaw, rounded: avgSec } = computeNonReflexAvgSec(list);

  // Score (0–100): accuracy 50pts + tactical speed 30pts + reflex 20pts (-15 if amber tilt)
  const accuracyPts = total > 0 ? (cleanCount / total) * 50 : 0;

  let speedPts = 30;
  if (avgSecRaw > 5) {
    speedPts = Math.max(0, 30 * (1 - (avgSecRaw - 5) / 15));
  }

  const reflexItems = list.filter(isReflexResult);
  const reflexClean = reflexItems.filter(isCleanResult).length;
  const reflexPts =
    reflexItems.length > 0
      ? (reflexClean / reflexItems.length) * 20
      : total > 0
        ? (cleanCount / total) * 20
        : 0;

  let rawScore = accuracyPts + speedPts + reflexPts;
  if (tiltState && tiltState.severity === 'amber') {
    rawScore -= 15;
  }
  const score = Math.max(0, Math.min(100, Math.round(rawScore)));

  let verdict = 'amber';
  let upgradedInPhase2 = false;
  let tiltVeto = false;

  if (tiltState && tiltState.severity === 'red') {
    verdict = 'red';
    tiltVeto = true;
  } else if (extendedToPhase2) {
    const phase2Slice = list.slice(6);
    const p2Clean = phase2Slice.filter(isCleanResult).length;
    const { raw: p2AvgSecRaw } = computeNonReflexAvgSec(phase2Slice);

    if (p2Clean === 4 || (p2Clean === 3 && p2AvgSecRaw <= 10)) {
      verdict = tiltState && tiltState.severity === 'amber' ? 'amber' : 'green';
      upgradedInPhase2 = verdict === 'green';
    } else if ((p2Clean === 3 && p2AvgSecRaw > 10) || (p2Clean === 2 && cleanCount >= 6)) {
      verdict = 'amber';
    } else {
      verdict = 'red';
    }
  } else {
    const p1 = evaluateWarmupPhase1(list, { mode, tiltState });
    verdict = p1.verdict || 'amber';
    tiltVeto = Boolean(p1.tiltVeto);
  }

  return {
    verdict,
    score,
    avgSec,
    cleanCount,
    total,
    extendedToPhase2: Boolean(extendedToPhase2),
    upgradedInPhase2,
    tiltVeto,
    recentLosses45m: tiltState?.recentLosses45m || 0,
  };
}

/**
 * Evaluate the strict 3/3 Anti-Tilt SOS Re-Test.
 * Must achieve 3/3 clean (firstTry, 0 blunders, no timeout) AND avgSec <= 10.
 *
 * @param {Array<object>} results
 */
export function evaluateSosRetest(results = []) {
  const list = Array.isArray(results) ? results : [];
  const cleanCount = list.filter(isCleanResult).length;
  const { raw: avgSecRaw, rounded: avgSec } = computeNonReflexAvgSec(list);
  const passed = list.length >= 3 && cleanCount === 3 && avgSecRaw <= 10;

  return {
    passed,
    verdict: passed ? 'green' : 'red',
    avgSec,
    cleanCount,
    total: 3,
  };
}

function createDefaultCopilotState() {
  return {
    lastVerdict: null,
    lastVerdictAt: null,
    warmupMode: 'adaptive',
    cooldownEndsAt: null,
    cooldownClaimed: false,
    retestLockedUntil: null,
  };
}

function normalizeCopilotState(raw) {
  const base = createDefaultCopilotState();
  if (!raw || typeof raw !== 'object') return base;

  if (raw.lastVerdict === 'green' || raw.lastVerdict === 'amber' || raw.lastVerdict === 'red') {
    base.lastVerdict = raw.lastVerdict;
  }
  if (typeof raw.lastVerdictAt === 'number' && Number.isFinite(raw.lastVerdictAt)) {
    base.lastVerdictAt = raw.lastVerdictAt;
  }
  if (raw.warmupMode === 'adaptive' || raw.warmupMode === 'deep') {
    base.warmupMode = raw.warmupMode;
  }
  if (typeof raw.cooldownEndsAt === 'number' && Number.isFinite(raw.cooldownEndsAt)) {
    base.cooldownEndsAt = raw.cooldownEndsAt;
  }
  if (typeof raw.cooldownClaimed === 'boolean') {
    base.cooldownClaimed = raw.cooldownClaimed;
  }
  if (typeof raw.retestLockedUntil === 'number' && Number.isFinite(raw.retestLockedUntil)) {
    base.retestLockedUntil = raw.retestLockedUntil;
  }

  return base;
}

/**
 * Load persisted Co-Pilot state from storage (defaults cleanly when absent/corrupt).
 *
 * @param {Pick<Storage, 'getItem'> | null} [storage]
 */
export function loadCopilotState(storage = undefined) {
  const target = resolveStorage(storage);
  if (!target || typeof target.getItem !== 'function') {
    return createDefaultCopilotState();
  }
  try {
    const raw = target.getItem(COPILOT_STORAGE_KEY);
    if (!raw || typeof raw !== 'string') {
      return createDefaultCopilotState();
    }
    return normalizeCopilotState(JSON.parse(raw));
  } catch {
    return createDefaultCopilotState();
  }
}

/**
 * Persist normalized Co-Pilot state to storage.
 *
 * @param {object} state
 * @param {Pick<Storage, 'setItem'> | null} [storage]
 */
export function saveCopilotState(state, storage = undefined) {
  const normalized = normalizeCopilotState(state);
  const target = resolveStorage(storage);
  if (target && typeof target.setItem === 'function') {
    try {
      target.setItem(COPILOT_STORAGE_KEY, JSON.stringify(normalized));
    } catch {
      // Ignore storage write quota errors.
    }
  }
  return normalized;
}

export default {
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
};
