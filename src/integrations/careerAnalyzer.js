/**
 * ChessNuts V3.4 Full-History Chess.com Career Analyzer, 360° Priority Weakness Radar
 * & Last-20 Progression Engine
 *
 * Pure zero-dependency ESM module for browser & Node.js:
 * - Parses Chess.com `[%clk ...]` PGN clock timestamps into seconds
 * - Fetches multi-month game archive histories with progress reporting
 * - Computes chronologically ordered career analytics (W/D/L, White/Black splits,
 *   loss phase breakdown, castling hygiene, clock burn across moves 1–10 / 11–20 / 21–30,
 *   time trouble, tilt requeue spirals, termination breakdowns, and Top-5 White & Black
 *   openings with ChessNuts course recommendations)
 * - Evaluates 11 priority-ranked 360° Coach Squirrel diagnostic rules with in-app + off-app
 *   solutions and minimum-sample guards
 * - Compares latest 20 games vs. earlier career baseline across 6 KPIs + sudden color-dip alert
 * - Persists compact compiled summaries & progressions per timeFilter under `CAREER_CACHE_KEY`
 */

import {
  parsePgnTags,
  extractPgnMoves,
  normalizeOpeningFromGame,
} from '../chess/pgnParser.js';
import { sanitizeUsername } from './chessComApi.js';

export const CAREER_CACHE_KEY = 'chessnuts_career_analyzer';

const CHESSCOM_API_BASE = 'https://api.chess.com/pub/player';
const TILT_REQUEUE_WINDOW_SEC = 900;
const ALL_TIME_CLASSES = new Set(['blitz', 'rapid', 'bullet']);
const DRAW_RESULT_CODES = new Set([
  'agreed',
  'stalemate',
  'repetition',
  'insufficient',
  '50move',
  'timevsinsufficient',
]);

const SEVERITY_ORDER = Object.freeze({
  high: 0,
  medium: 1,
  positive: 2,
});

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, Math.round(value)));
}

function resolveStorage(storage) {
  if (storage !== undefined) {
    return storage;
  }
  try {
    if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
      return globalThis.localStorage;
    }
  } catch {
    // Ignore storage access errors in restricted contexts.
  }
  return null;
}

function round1(value) {
  if (!Number.isFinite(value)) return 0;
  return Math.round(value * 10) / 10;
}

function classifyResultCode(resultCode) {
  const code = typeof resultCode === 'string' ? resultCode.trim().toLowerCase() : '';
  if (code === 'win') return 'win';
  if (DRAW_RESULT_CODES.has(code)) return 'draw';
  return 'loss';
}

function normalizeTimeFilter(timeFilter) {
  const normalized = typeof timeFilter === 'string' ? timeFilter.trim().toLowerCase() : 'all';
  if (normalized === 'blitz' || normalized === 'rapid') {
    return normalized;
  }
  return 'all';
}

function matchesTimeFilter(timeClass, timeFilter) {
  const tc = String(timeClass || '').trim().toLowerCase();
  if (timeFilter === 'blitz') return tc === 'blitz';
  if (timeFilter === 'rapid') return tc === 'rapid';
  return ALL_TIME_CLASSES.has(tc);
}

/**
 * Parse Chess.com `[%clk H:MM:SS(.d)]` (or `[%clk MM:SS(.d)]`) annotations from a PGN
 * string into an ordered array of clock timestamps in seconds (one entry per ply).
 *
 * @param {string} pgn
 * @returns {number[]}
 */
export function parsePgnClocks(pgn) {
  if (typeof pgn !== 'string' || !pgn.trim()) {
    return [];
  }

  const clocks = [];
  const regex = /\[%clk\s+(?:(\d+):)?(\d{1,2}):(\d{1,2}(?:\.\d+)?)\]/g;
  let match;
  while ((match = regex.exec(pgn)) !== null) {
    const hours = match[1] !== undefined ? Number(match[1]) : 0;
    const mins = Number(match[2]);
    const secs = Number(match[3]);
    if (Number.isFinite(hours) && Number.isFinite(mins) && Number.isFinite(secs)) {
      const total = hours * 3600 + mins * 60 + secs;
      clocks.push(round1(total));
    }
  }
  return clocks;
}

/**
 * Parse base time and increment (in seconds) from a Chess.com `time_control` field
 * (e.g. `'300'`, `'600'`, `'180+2'`) or PGN `[TimeControl "..."]` header.
 *
 * @param {object} game
 * @param {number[]} playerClocks
 * @returns {{ baseSec: number, incSec: number } | null}
 */
function parseTimeControlSeconds(game, playerClocks) {
  let raw = typeof game?.time_control === 'string' ? game.time_control.trim() : '';
  if (!raw && typeof game?.pgn === 'string') {
    const tags = parsePgnTags(game.pgn);
    if (typeof tags.TimeControl === 'string') {
      raw = tags.TimeControl.trim();
    }
  }

  if (raw && !raw.includes('/')) {
    const parts = raw.split('+');
    const baseSec = Number(parts[0]);
    const incSec = parts.length > 1 ? Number(parts[1]) : 0;
    if (Number.isFinite(baseSec) && baseSec > 0) {
      return {
        baseSec,
        incSec: Number.isFinite(incSec) && incSec >= 0 ? incSec : 0,
      };
    }
  }

  // Fallback inference when clocks are present without an explicit time_control header
  if (Array.isArray(playerClocks) && playerClocks.length > 0 && playerClocks[0] > 0) {
    const first = playerClocks[0];
    const standardBases = [60, 120, 180, 300, 600, 900, 1800, 3600];
    const inferred = standardBases.find((b) => first <= b) || Math.ceil(first);
    return { baseSec: inferred, incSec: 0 };
  }

  return null;
}

export function parseBaseTimeSec(game, playerClocks = []) {
  const tc = parseTimeControlSeconds(game, playerClocks);
  return tc && tc.baseSec > 0 ? tc.baseSec : null;
}

/**
 * Build a dynamic weekly training routine (up to 3 top actionable diagnostics).
 *
 * @param {Array<object>} [diagnostics=[]]
 */
export function buildWeeklyRoutine(diagnostics = []) {
  if (!Array.isArray(diagnostics) || diagnostics.length === 0) {
    return [];
  }
  return diagnostics
    .filter((d) => d && typeof d === 'object' && d.severity !== 'positive')
    .slice(0, 3)
    .map((d) => ({
      ruleId: d.ruleId,
      titleKey: d.titleKey,
      bodyKey: d.bodyKey,
      actionKey: d.actionKey,
      offAppKey: d.offAppKey,
      targetType: d.targetType,
      targetId: d.targetId,
      params: d.params && typeof d.params === 'object' ? { ...d.params } : {},
    }));
}

function isCastleSan(san) {
  return typeof san === 'string' && /^[O0]-[O0](?:-[O0])?[+#!?]*$/i.test(san.trim());
}

function formatOpeningLeaderboard(openingMap, limit = 5) {
  return Array.from(openingMap.values())
    .map((entry) => ({
      openingName: entry.openingName,
      games: entry.games,
      wins: entry.wins,
      draws: entry.draws,
      losses: entry.losses,
      winPct: entry.games > 0 ? Math.round((entry.wins / entry.games) * 100) : 0,
      recommendedCourseId: entry.recommendedCourseId || null,
    }))
    .sort((a, b) => {
      if (b.games !== a.games) return b.games - a.games;
      if (b.losses !== a.losses) return b.losses - a.losses;
      return a.openingName.localeCompare(b.openingName);
    })
    .slice(0, limit);
}

function getEligibleChronologicalGames(user, games, filter) {
  if (!user || !Array.isArray(games) || games.length === 0) {
    return [];
  }
  const indexed = [];
  for (let i = 0; i < games.length; i += 1) {
    const game = games[i];
    if (!game || typeof game !== 'object') continue;
    if (!matchesTimeFilter(game.time_class, filter)) continue;
    const whiteUser = sanitizeUsername(game.white?.username || '');
    const blackUser = sanitizeUsername(game.black?.username || '');
    if (whiteUser === user || blackUser === user) {
      indexed.push({
        game,
        idx: i,
        endTime: Number(game.end_time) || 0,
      });
    }
  }
  indexed.sort((a, b) => (a.endTime !== b.endTime ? a.endTime - b.endTime : a.idx - b.idx));
  return indexed.map((entry) => entry.game);
}

/**
 * Evaluate all 13 data-driven V3.5 360° Coach Squirrel diagnostic rules against a
 * compiled career analysis report (with optional rating & blunder-scan context).
 * - Actionable leaks (`severity !== 'positive'`) are sorted by `priorityScore` descending
 *   (tie-breakers: `severity` high -> medium, then canonical rule index 1 -> 13) and assigned
 *   1-based `priorityRank` (`1, 2, 3...`).
 * - Strength cards (`severity === 'positive'`) are appended at the bottom with
 *   `priorityScore: 10` and `priorityRank: null`.
 *
 * @param {object} report
 * @param {{
 *   rapidElo?: number | null,
 *   blitzElo?: number | null,
 *   ratingContext?: { rapidElo?: number | null, blitzElo?: number | null } | null,
 *   blunderSummary?: { total: number, missedMates: number, hangingPieces: number, tacticalDrops?: number } | null,
 * }} [context={}]
 * @returns {Array<{
 *   ruleId: string,
 *   category: 'strategy' | 'psychology' | 'clock' | 'king_safety' | 'tactics' | 'opening' | 'endgame' | 'color',
 *   severity: 'high' | 'medium' | 'positive',
 *   priorityScore: number,
 *   priorityRank: number | null,
 *   titleKey: string,
 *   bodyKey: string,
 *   actionKey: string,
 *   offAppKey: string,
 *   targetType: 'course' | 'track' | 'tab' | 'sparring',
 *   targetId: string,
 *   params: Record<string, string | number>,
 * }>}
 */
export function evaluateCoachDiagnostics(report, context = {}) {
  if (!report || typeof report !== 'object') {
    return [];
  }

  const ctx = context && typeof context === 'object' ? context : {};
  const ratingCtx =
    ctx.ratingContext && typeof ctx.ratingContext === 'object'
      ? ctx.ratingContext
      : report.ratingContext && typeof report.ratingContext === 'object'
        ? report.ratingContext
        : {};
  const rapidElo =
    Number(ctx.rapidElo ?? ratingCtx.rapidElo ?? report.rapidElo ?? 0) || 0;
  const blitzElo =
    Number(ctx.blitzElo ?? ratingCtx.blitzElo ?? report.blitzElo ?? 0) || 0;
  const blunderSummary = ctx.blunderSummary ?? report.blunderSummary ?? null;

  const latestRating =
    report.latestRating !== null &&
    report.latestRating !== undefined &&
    Number.isFinite(Number(report.latestRating)) &&
    Number(report.latestRating) > 0
      ? Number(report.latestRating)
      : null;

  let effectiveElo = null;
  if (report.timeFilter === 'blitz' && blitzElo > 0) {
    effectiveElo = blitzElo;
  } else if (report.timeFilter === 'rapid' && rapidElo > 0) {
    effectiveElo = rapidElo;
  } else if (blitzElo > 0 && blitzElo < 900) {
    effectiveElo = blitzElo;
  } else if (latestRating !== null) {
    effectiveElo = latestRating;
  } else if (blitzElo > 0) {
    effectiveElo = blitzElo;
  } else if (rapidElo > 0) {
    effectiveElo = rapidElo;
  }
  const isUnder900 = effectiveElo !== null && effectiveElo < 900;

  const diagnostics = [];
  const losses = Number(report.losses) || 0;
  const timeoutLossPct = Number(report.timeoutLossPct) || 0;
  const clockBurn = report.clockBurn || {};
  const castling = report.castling || {};
  const timeTrouble = report.timeTrouble || {};
  const lossPhase = report.lossPhase || {};
  const tilt = report.tilt || {};
  const terminations = report.terminations || {};
  const whiteStats = report.white || {};
  const blackStats = report.black || {};
  const topWhiteOpening =
    Array.isArray(report.topWhiteOpenings) && report.topWhiteOpenings.length > 0
      ? report.topWhiteOpenings[0]
      : report.topWhiteOpening || null;
  const topBlackOpening =
    Array.isArray(report.topBlackOpenings) && report.topBlackOpenings.length > 0
      ? report.topBlackOpenings[0]
      : report.topBlackOpening || null;

  const pushRule = ({
    ruleId,
    category,
    severity,
    priorityScore,
    targetType,
    targetId,
    params,
    canonicalIndex,
  }) => {
    diagnostics.push({
      ruleId,
      category,
      severity,
      priorityScore,
      priorityRank: null,
      titleKey: `analyzer.advice.${ruleId}.title`,
      bodyKey: `analyzer.advice.${ruleId}.body`,
      actionKey: `analyzer.advice.${ruleId}.action`,
      offAppKey: `analyzer.advice.${ruleId}.off_app`,
      targetType,
      targetId,
      params,
      _canonicalIndex: canonicalIndex,
    });
  };

  // Rule 1: middlegame_clock_freeze (strategy, high) — %-normalized & mixedTimeControls guarded
  const gamesWithClocks = Number(clockBurn.gamesWithClocks) || 0;
  const mixedTimeControls = Boolean(clockBurn.mixedTimeControls);
  const openSec = Number(clockBurn.moves1to10AvgSec) || 0;
  const midSec = Number(clockBurn.moves11to20AvgSec) || 0;
  const hasPctClock =
    clockBurn.moves11to20AvgPct !== undefined || clockBurn.moves1to10AvgPct !== undefined;
  const openPct = hasPctClock ? Number(clockBurn.moves1to10AvgPct) || 0 : 0;
  const midPct = hasPctClock ? Number(clockBurn.moves11to20AvgPct) || 0 : 0;
  const clockFreezeTriggered = hasPctClock
    ? midPct > 25 || (openPct > 0 && midPct > openPct * 1.7)
    : midSec > 75 || (openSec > 0 && midSec > openSec * 1.7);

  if (gamesWithClocks >= 5 && !mixedTimeControls && clockFreezeTriggered) {
    const maxClockScore = isUnder900 ? 72 : 100;
    const rawClockScore = hasPctClock
      ? 68 +
        Math.max(0, midPct - 25) * 1.8 +
        (openPct > 0 ? Math.max(0, midPct / openPct - 1.7) * 12 : 0)
      : 68 +
        Math.max(0, midSec - 75) * 0.55 +
        (openSec > 0 ? Math.max(0, midSec / openSec - 1.7) * 12 : 0);
    const score = clamp(rawClockScore, 68, maxClockScore);
    pushRule({
      ruleId: 'middlegame_clock_freeze',
      category: 'strategy',
      severity: 'high',
      priorityScore: score,
      targetType: 'course',
      targetId: 'middlegame_lab',
      params: {
        midSec: round1(midSec),
        openSec: round1(openSec),
        midPct: Math.round(midPct),
        openPct: Math.round(openPct),
      },
      canonicalIndex: 1,
    });
  }

  // Rule 2: late_or_missed_castling (king_safety, high)
  const eligibleGames = Number(castling.eligibleGames) || 0;
  const castleRatePct = Number(castling.castleRatePct) || 0;
  const avgCastleMove =
    castling.avgCastleMove !== null &&
    castling.avgCastleMove !== undefined &&
    Number.isFinite(Number(castling.avgCastleMove))
      ? Number(castling.avgCastleMove)
      : null;
  if (
    eligibleGames >= 5 &&
    (castleRatePct < 80 || (avgCastleMove !== null && avgCastleMove > 9.5))
  ) {
    const score = clamp(
      64 +
        Math.max(0, 80 - castleRatePct) * 0.7 +
        (avgCastleMove !== null ? Math.max(0, avgCastleMove - 9.5) * 4 : 0),
      64,
      100
    );
    pushRule({
      ruleId: 'late_or_missed_castling',
      category: 'king_safety',
      severity: 'high',
      priorityScore: score,
      targetType: isUnder900 ? 'track' : 'course',
      targetId: isUnder900 ? 'blunder_radar' : 'middlegame_lab',
      params: {
        castleRate: Math.round(castleRatePct),
        avgCastleMove: avgCastleMove !== null ? round1(avgCastleMove) : 0,
      },
      canonicalIndex: 2,
    });
  }

  // Rule 3: time_trouble_flagging (clock, high) — requires >= 6 losses
  const lowTimeLossPct = Number(timeTrouble.lowTimeLossPct) || 0;
  if (losses >= 6 && (lowTimeLossPct >= 20 || timeoutLossPct >= 18)) {
    const score = clamp(
      62 +
        Math.max(0, lowTimeLossPct - 20) * 0.75 +
        Math.max(0, timeoutLossPct - 18) * 0.6,
      62,
      100
    );
    pushRule({
      ruleId: 'time_trouble_flagging',
      category: 'clock',
      severity: 'high',
      priorityScore: score,
      targetType: 'track',
      targetId: 'blunder_radar',
      params: {
        lowTimePct: Math.round(lowTimeLossPct),
        timeoutPct: Math.round(timeoutLossPct),
      },
      canonicalIndex: 3,
    });
  }

  // Rule 4: endgame_scramble_collapse (endgame, medium)
  const endgameLosses = Number(lossPhase.endgame) || 0;
  if (losses >= 5 && endgameLosses / losses >= 0.35) {
    const endgameLossPct = Math.round((endgameLosses / losses) * 100);
    const score = clamp(46 + Math.max(0, endgameLossPct - 35) * 0.8, 46, 70);
    pushRule({
      ruleId: 'endgame_scramble_collapse',
      category: 'endgame',
      severity: 'medium',
      priorityScore: score,
      targetType: 'course',
      targetId: 'capablanca_classics',
      params: {
        endgameLossPct,
      },
      canonicalIndex: 4,
    });
  }

  // Rule 5: white_opening_conversion (opening, medium)
  if (
    topWhiteOpening !== null &&
    Number(topWhiteOpening.games) >= 5 &&
    Number(topWhiteOpening.winPct) < 50
  ) {
    const winPct = Math.round(Number(topWhiteOpening.winPct));
    const score = clamp(44 + Math.max(0, 50 - winPct) * 0.9, 44, 68);
    pushRule({
      ruleId: 'white_opening_conversion',
      category: 'opening',
      severity: 'medium',
      priorityScore: score,
      targetType: 'course',
      targetId: topWhiteOpening.recommendedCourseId || 'middlegame_lab',
      params: {
        openingName: String(topWhiteOpening.openingName || 'White Opening'),
        games: Math.trunc(Number(topWhiteOpening.games)),
        winPct,
      },
      canonicalIndex: 5,
    });
  }

  // Rule 6: strong_opening_foundation (opening, positive)
  const openingLosses = Number(lossPhase.opening) || 0;
  if (losses >= 5 && openingLosses / losses < 0.15) {
    pushRule({
      ruleId: 'strong_opening_foundation',
      category: 'opening',
      severity: 'positive',
      priorityScore: 10,
      targetType: 'course',
      targetId: 'middlegame_lab',
      params: {
        openingLossPct: Math.round((openingLosses / losses) * 100),
      },
      canonicalIndex: 6,
    });
  }

  // Rule 7: tilt_requeue_spiral (psychology, high) — boosted for <900 Elo
  const tiltLossPct = Number(tilt.tiltLossPct) || 0;
  const maxLossStreak = Number(tilt.maxLossStreak) || 0;
  if (losses >= 5 && (tiltLossPct >= 20 || maxLossStreak >= 4)) {
    const tiltBase = isUnder900 ? 76 : 70;
    const score = clamp(
      tiltBase +
        Math.max(0, tiltLossPct - 20) * 0.8 +
        Math.max(0, maxLossStreak - 3) * 4,
      tiltBase,
      100
    );
    pushRule({
      ruleId: 'tilt_requeue_spiral',
      category: 'psychology',
      severity: 'high',
      priorityScore: score,
      targetType: 'track',
      targetId: 'blunder_radar',
      params: {
        tiltLossPct: Math.round(tiltLossPct),
        maxLossStreak: Math.trunc(maxLossStreak),
      },
      canonicalIndex: 7,
    });
  }

  // Rule 8: checkmate_blindness (tactics, high) — boosted for <900 Elo
  const checkmatedPct = Number(terminations.checkmatedPct) || 0;
  if (losses >= 5 && checkmatedPct >= 28) {
    const mateBase = isUnder900 ? 78 : 66;
    const score = clamp(mateBase + Math.max(0, checkmatedPct - 28) * 0.9, mateBase, 100);
    pushRule({
      ruleId: 'checkmate_blindness',
      category: 'tactics',
      severity: 'high',
      priorityScore: score,
      targetType: 'course',
      targetId: 'tactics_calc',
      params: {
        checkmatedPct: Math.round(checkmatedPct),
      },
      canonicalIndex: 8,
    });
  }

  // Rule 9: early_opening_blunders (opening, high)
  if (losses >= 5 && openingLosses / losses >= 0.18) {
    const openingLossPct = Math.round((openingLosses / losses) * 100);
    const score = clamp(68 + Math.max(0, openingLossPct - 18) * 1.1, 68, 100);
    pushRule({
      ruleId: 'early_opening_blunders',
      category: 'opening',
      severity: 'high',
      priorityScore: score,
      targetType: 'tab',
      targetId: 'openings',
      params: {
        openingLossPct,
      },
      canonicalIndex: 9,
    });
  }

  // Rule 10: color_imbalance_black (color, medium) — requires >= 8 Black games
  const blackGames = Number(blackStats.games) || 0;
  const whiteWinPct = Number(whiteStats.winPct) || 0;
  const blackWinPct = Number(blackStats.winPct) || 0;
  if (blackGames >= 8 && (blackWinPct < 45 || whiteWinPct - blackWinPct >= 15)) {
    const score = clamp(
      48 +
        Math.max(0, 45 - blackWinPct) * 0.8 +
        Math.max(0, whiteWinPct - blackWinPct - 15) * 0.7,
      48,
      72
    );
    pushRule({
      ruleId: 'color_imbalance_black',
      category: 'color',
      severity: 'medium',
      priorityScore: score,
      targetType: 'course',
      targetId: topBlackOpening?.recommendedCourseId || 'caro_kann',
      params: {
        blackWinPct: Math.round(blackWinPct),
        whiteWinPct: Math.round(whiteWinPct),
        blackGames: Math.trunc(blackGames),
      },
      canonicalIndex: 10,
    });
  }

  // Rule 11: early_resign_abandon (psychology, medium)
  const abandonedLosses = Number(terminations.abandonedLosses) || 0;
  const earlyResignPct = Number(terminations.earlyResignPct) || 0;
  if (losses >= 5 && (abandonedLosses >= 2 || earlyResignPct >= 25)) {
    const score = clamp(
      44 +
        Math.max(0, earlyResignPct - 25) * 0.7 +
        Math.max(0, abandonedLosses - 1) * 4,
      44,
      68
    );
    pushRule({
      ruleId: 'early_resign_abandon',
      category: 'psychology',
      severity: 'medium',
      priorityScore: score,
      targetType: 'sparring',
      targetId: 'sparring_bot',
      params: {
        earlyResignPct: Math.round(earlyResignPct),
        abandonedLosses: Math.trunc(abandonedLosses),
      },
      canonicalIndex: 11,
    });
  }

  // Rule 12: blitz_vs_rapid_gap (clock, high) — V3.5
  if (rapidElo > 0 && blitzElo > 0 && rapidElo - blitzElo >= 150) {
    const gap = Math.round(rapidElo - blitzElo);
    pushRule({
      ruleId: 'blitz_vs_rapid_gap',
      category: 'clock',
      severity: 'high',
      priorityScore: 88,
      targetType: 'sparring',
      targetId: 'sparring_bot',
      params: {
        rapidElo: Math.round(rapidElo),
        blitzElo: Math.round(blitzElo),
        gap,
      },
      canonicalIndex: 12,
    });
  }

  // Rule 13: hanging_pieces_missed_tactics (tactics, high) — V3.5
  if (blunderSummary && typeof blunderSummary === 'object') {
    const missedMates = Math.trunc(Number(blunderSummary.missedMates) || 0);
    const hangingPieces = Math.trunc(Number(blunderSummary.hangingPieces) || 0);
    const total = Math.trunc(Number(blunderSummary.total) || missedMates + hangingPieces);
    if (missedMates >= 1 || hangingPieces >= 2) {
      pushRule({
        ruleId: 'hanging_pieces_missed_tactics',
        category: 'tactics',
        severity: 'high',
        priorityScore: 96,
        targetType: 'tab',
        targetId: 'review',
        params: {
          total,
          missedMates,
          hangingPieces,
        },
        canonicalIndex: 13,
      });
    }
  }

  const actionable = diagnostics
    .filter((card) => card.severity !== 'positive')
    .sort((a, b) => {
      if (b.priorityScore !== a.priorityScore) return b.priorityScore - a.priorityScore;
      const sevDiff = (SEVERITY_ORDER[a.severity] ?? 99) - (SEVERITY_ORDER[b.severity] ?? 99);
      if (sevDiff !== 0) return sevDiff;
      return a._canonicalIndex - b._canonicalIndex;
    })
    .map(({ _canonicalIndex, ...card }, idx) => ({
      ...card,
      priorityRank: idx + 1,
    }));

  const strengths = diagnostics
    .filter((card) => card.severity === 'positive')
    .sort((a, b) => a._canonicalIndex - b._canonicalIndex)
    .map(({ _canonicalIndex, ...card }) => ({
      ...card,
      priorityRank: null,
    }));

  return [...actionable, ...strengths];
}

/**
 * Analyze a player's Chess.com game history for a given time filter (`all` | `blitz` | `rapid`).
 *
 * @param {string} username
 * @param {Array<object>} games
 * @param {{
 *   timeFilter?: 'all' | 'blitz' | 'rapid',
 *   ratingContext?: { rapidElo?: number | null, blitzElo?: number | null } | null,
 *   blunderSummary?: { total: number, missedMates: number, hangingPieces: number, tacticalDrops?: number } | null,
 * }} [options]
 */
export function analyzeCareerGames(
  username,
  games = [],
  { timeFilter = 'all', ratingContext = null, blunderSummary = null } = {}
) {
  const user = sanitizeUsername(username);
  const filter = normalizeTimeFilter(timeFilter);

  const emptyReport = {
    username: user,
    timeFilter: filter,
    gamesAnalyzed: 0,
    latestRating: null,
    wins: 0,
    draws: 0,
    losses: 0,
    winRate: 0,
    white: { games: 0, wins: 0, draws: 0, losses: 0, winPct: 0 },
    black: { games: 0, wins: 0, draws: 0, losses: 0, winPct: 0 },
    avgGameLengthMoves: 0,
    timeoutLosses: 0,
    timeoutLossPct: 0,
    lossPhase: { opening: 0, earlyMid: 0, lateMid: 0, endgame: 0 },
    castling: {
      eligibleGames: 0,
      castledGames: 0,
      notCastledGames: 0,
      castleRatePct: 0,
      avgCastleMove: null,
      winRateCastledPct: 0,
      winRateNotCastledPct: 0,
    },
    clockBurn: {
      gamesWithClocks: 0,
      moves1to10AvgSec: 0,
      moves11to20AvgSec: 0,
      moves21to30AvgSec: 0,
      moves1to10AvgPct: 0,
      moves11to20AvgPct: 0,
      moves21to30AvgPct: 0,
      mixedTimeControls: false,
    },
    timeTrouble: {
      lowTimeLosses: 0,
      lowTimeLossPct: 0,
    },
    tilt: {
      requeueWindowSec: TILT_REQUEUE_WINDOW_SEC,
      tiltLosses: 0,
      tiltLossPct: 0,
      maxLossStreak: 0,
    },
    terminations: {
      checkmatedLosses: 0,
      checkmatedPct: 0,
      resignedLosses: 0,
      earlyResignLosses: 0,
      earlyResignPct: 0,
      abandonedLosses: 0,
    },
    diamondAccuracy: {
      avg: null,
      count: 0,
      whiteAvg: null,
      blackAvg: null,
    },
    topWhiteOpenings: [],
    topBlackOpenings: [],
    ratingContext: ratingContext || null,
    blunderSummary: blunderSummary || null,
    diagnostics: [],
    weeklyRoutine: [],
  };

  if (!user || !Array.isArray(games) || games.length === 0) {
    return emptyReport;
  }

  const eligible = getEligibleChronologicalGames(user, games, filter);

  if (eligible.length === 0) {
    return emptyReport;
  }

  let wins = 0;
  let draws = 0;
  let losses = 0;
  let timeoutLosses = 0;
  let latestRating = null;

  let prevOutcome = null;
  let prevEndTime = 0;
  let currentLossStreak = 0;
  let maxLossStreak = 0;
  let tiltLosses = 0;

  let checkmatedLosses = 0;
  let resignedLosses = 0;
  let earlyResignLosses = 0;
  let abandonedLosses = 0;

  let whiteGames = 0;
  let whiteWins = 0;
  let whiteDraws = 0;
  let whiteLosses = 0;

  let blackGames = 0;
  let blackWins = 0;
  let blackDraws = 0;
  let blackLosses = 0;

  let gamesWithMoveLength = 0;
  let totalFullMoves = 0;

  const lossPhase = { opening: 0, earlyMid: 0, lateMid: 0, endgame: 0 };

  let castlingEligible = 0;
  let castledGames = 0;
  let notCastledGames = 0;
  let castleMoveSum = 0;
  let castledWins = 0;
  let notCastledWins = 0;

  let gamesWithClocks = 0;
  const uniqueBaseSecs = new Set();
  const p1FullSamples = [];
  const p1PartialSamples = [];
  const p2FullSamples = [];
  const p2PartialSamples = [];
  const p3FullSamples = [];
  const p3PartialSamples = [];
  const p1PctFullSamples = [];
  const p1PctPartialSamples = [];
  const p2PctFullSamples = [];
  const p2PctPartialSamples = [];
  const p3PctFullSamples = [];
  const p3PctPartialSamples = [];

  let lowTimeLosses = 0;

  let accSum = 0;
  let accCount = 0;
  let whiteAccSum = 0;
  let whiteAccCount = 0;
  let blackAccSum = 0;
  let blackAccCount = 0;

  const whiteOpeningMap = new Map();
  const blackOpeningMap = new Map();

  for (const game of eligible) {
    const isWhite = sanitizeUsername(game.white?.username || '') === user;
    const playerSide = isWhite ? game.white : game.black;
    const gameRating = Number(playerSide?.rating);
    if (Number.isFinite(gameRating) && gameRating > 0) {
      latestRating = Math.round(gameRating);
    }
    const rawSideAcc = isWhite ? game.accuracies?.white : game.accuracies?.black;
    if (rawSideAcc !== null && rawSideAcc !== undefined && rawSideAcc !== '') {
      const accVal = Number(rawSideAcc);
      if (Number.isFinite(accVal) && accVal >= 0 && accVal <= 100) {
        accSum += accVal;
        accCount += 1;
        if (isWhite) {
          whiteAccSum += accVal;
          whiteAccCount += 1;
        } else {
          blackAccSum += accVal;
          blackAccCount += 1;
        }
      }
    }
    const resultCode = String(playerSide?.result || '').trim().toLowerCase();
    const outcome = classifyResultCode(resultCode);
    const currEndTime = Number(game.end_time) || 0;

    if (outcome === 'win') {
      wins += 1;
      currentLossStreak = 0;
    } else if (outcome === 'draw') {
      draws += 1;
      currentLossStreak = 0;
    } else {
      losses += 1;
      currentLossStreak += 1;
      if (currentLossStreak > maxLossStreak) {
        maxLossStreak = currentLossStreak;
      }
      if (
        prevOutcome === 'loss' &&
        prevEndTime > 0 &&
        currEndTime > 0 &&
        currEndTime - prevEndTime >= 0 &&
        currEndTime - prevEndTime <= TILT_REQUEUE_WINDOW_SEC
      ) {
        tiltLosses += 1;
      }
      if (resultCode === 'timeout') {
        timeoutLosses += 1;
      } else if (resultCode === 'checkmated') {
        checkmatedLosses += 1;
      } else if (resultCode === 'resigned') {
        resignedLosses += 1;
      } else if (resultCode === 'abandoned') {
        abandonedLosses += 1;
      }
    }
    prevOutcome = outcome;
    prevEndTime = currEndTime;

    if (isWhite) {
      whiteGames += 1;
      if (outcome === 'win') whiteWins += 1;
      else if (outcome === 'draw') whiteDraws += 1;
      else whiteLosses += 1;
    } else {
      blackGames += 1;
      if (outcome === 'win') blackWins += 1;
      else if (outcome === 'draw') blackDraws += 1;
      else blackLosses += 1;
    }

    // Opening aggregation split by White / Black
    const opening = normalizeOpeningFromGame(game);
    const targetMap = isWhite ? whiteOpeningMap : blackOpeningMap;
    const openingKey = opening.openingName.toLowerCase();
    let bucket = targetMap.get(openingKey);
    if (!bucket) {
      bucket = {
        openingName: opening.openingName,
        recommendedCourseId: opening.recommendedCourseId,
        games: 0,
        wins: 0,
        draws: 0,
        losses: 0,
      };
      targetMap.set(openingKey, bucket);
    }
    bucket.games += 1;
    if (outcome === 'win') bucket.wins += 1;
    else if (outcome === 'draw') bucket.draws += 1;
    else bucket.losses += 1;
    if (!bucket.recommendedCourseId && opening.recommendedCourseId) {
      bucket.recommendedCourseId = opening.recommendedCourseId;
    }

    // PGN moves -> length, loss phase, castling hygiene
    const pgn = typeof game.pgn === 'string' ? game.pgn : '';
    const plies = pgn ? extractPgnMoves(pgn) : [];
    const fullMoves = Math.ceil(plies.length / 2);

    if (fullMoves > 0) {
      gamesWithMoveLength += 1;
      totalFullMoves += fullMoves;

      if (outcome === 'loss') {
        if (resultCode === 'resigned' && fullMoves <= 20) {
          earlyResignLosses += 1;
        }
        if (fullMoves <= 10) lossPhase.opening += 1;
        else if (fullMoves <= 20) lossPhase.earlyMid += 1;
        else if (fullMoves <= 32) lossPhase.lateMid += 1;
        else lossPhase.endgame += 1;
      }

      if (fullMoves >= 10) {
        castlingEligible += 1;
        const startIdx = isWhite ? 0 : 1;
        let castleMoveNum = null;
        for (let idx = startIdx; idx < plies.length; idx += 2) {
          if (isCastleSan(plies[idx])) {
            castleMoveNum = Math.floor(idx / 2) + 1;
            break;
          }
        }
        if (castleMoveNum !== null) {
          castledGames += 1;
          castleMoveSum += castleMoveNum;
          if (outcome === 'win') castledWins += 1;
        } else {
          notCastledGames += 1;
          if (outcome === 'win') notCastledWins += 1;
        }
      }
    }

    // Clock burn (%-normalized per game baseSec) & time trouble (< min(30s, 12% of baseSec))
    const allClocks = pgn ? parsePgnClocks(pgn) : [];
    const playerClocks = [];
    for (let idx = isWhite ? 0 : 1; idx < allClocks.length; idx += 2) {
      playerClocks.push(allClocks[idx]);
    }

    const tc = parseTimeControlSeconds(game, playerClocks);
    const baseSec = tc && tc.baseSec > 0 ? tc.baseSec : parseBaseTimeSec(game, playerClocks);

    if (outcome === 'loss') {
      const lastClock = playerClocks.length > 0 ? playerClocks[playerClocks.length - 1] : null;
      const lowTimeThreshold = baseSec !== null ? Math.min(30, baseSec * 0.12) : 30;
      if (resultCode === 'timeout' || (lastClock !== null && lastClock < lowTimeThreshold)) {
        lowTimeLosses += 1;
      }
    }

    if (playerClocks.length > 0 && tc && baseSec !== null && baseSec > 0) {
      gamesWithClocks += 1;
      uniqueBaseSecs.add(baseSec);
      let prevClock = baseSec;
      let spent1to10 = 0;
      let spent11to20 = 0;
      let spent21to30 = 0;

      for (let i = 0; i < playerClocks.length; i += 1) {
        const currClock = playerClocks[i];
        const moveNum = i + 1;
        const moveSpent = Math.max(0, prevClock - currClock + tc.incSec);
        if (moveNum <= 10) {
          spent1to10 += moveSpent;
        } else if (moveNum <= 20) {
          spent11to20 += moveSpent;
        } else if (moveNum <= 30) {
          spent21to30 += moveSpent;
        }
        prevClock = currClock;
      }

      const pct1 = (spent1to10 / baseSec) * 100;
      const pct2 = (spent11to20 / baseSec) * 100;
      const pct3 = (spent21to30 / baseSec) * 100;

      if (playerClocks.length >= 10) {
        p1FullSamples.push(spent1to10);
        p1PctFullSamples.push(pct1);
      } else {
        p1PartialSamples.push(spent1to10);
        p1PctPartialSamples.push(pct1);
      }

      if (playerClocks.length >= 20) {
        p2FullSamples.push(spent11to20);
        p2PctFullSamples.push(pct2);
      } else if (playerClocks.length >= 11) {
        p2PartialSamples.push(spent11to20);
        p2PctPartialSamples.push(pct2);
      }

      if (playerClocks.length >= 30) {
        p3FullSamples.push(spent21to30);
        p3PctFullSamples.push(pct3);
      } else if (playerClocks.length >= 21) {
        p3PartialSamples.push(spent21to30);
        p3PctPartialSamples.push(pct3);
      }
    }
  }

  const avgOf = (primary, fallback) => {
    const arr = primary.length > 0 ? primary : fallback;
    if (arr.length === 0) return 0;
    const sum = arr.reduce((acc, v) => acc + v, 0);
    return round1(sum / arr.length);
  };

  const avgPctOf = (primary, fallback) => {
    const arr = primary.length > 0 ? primary : fallback;
    if (arr.length === 0) return 0;
    const sum = arr.reduce((acc, v) => acc + v, 0);
    return Math.round(sum / arr.length);
  };

  const gamesAnalyzed = eligible.length;
  const winRate = gamesAnalyzed > 0 ? Math.round((wins / gamesAnalyzed) * 100) : 0;
  const timeoutLossPct = losses > 0 ? Math.round((timeoutLosses / losses) * 100) : 0;

  const report = {
    username: user,
    timeFilter: filter,
    gamesAnalyzed,
    latestRating,
    wins,
    draws,
    losses,
    winRate,
    white: {
      games: whiteGames,
      wins: whiteWins,
      draws: whiteDraws,
      losses: whiteLosses,
      winPct: whiteGames > 0 ? Math.round((whiteWins / whiteGames) * 100) : 0,
    },
    black: {
      games: blackGames,
      wins: blackWins,
      draws: blackDraws,
      losses: blackLosses,
      winPct: blackGames > 0 ? Math.round((blackWins / blackGames) * 100) : 0,
    },
    avgGameLengthMoves:
      gamesWithMoveLength > 0 ? round1(totalFullMoves / gamesWithMoveLength) : 0,
    timeoutLosses,
    timeoutLossPct,
    lossPhase,
    castling: {
      eligibleGames: castlingEligible,
      castledGames,
      notCastledGames,
      castleRatePct:
        castlingEligible > 0 ? Math.round((castledGames / castlingEligible) * 100) : 0,
      avgCastleMove: castledGames > 0 ? round1(castleMoveSum / castledGames) : null,
      winRateCastledPct:
        castledGames > 0 ? Math.round((castledWins / castledGames) * 100) : 0,
      winRateNotCastledPct:
        notCastledGames > 0 ? Math.round((notCastledWins / notCastledGames) * 100) : 0,
    },
    clockBurn: {
      gamesWithClocks,
      moves1to10AvgSec: avgOf(p1FullSamples, p1PartialSamples),
      moves11to20AvgSec: avgOf(p2FullSamples, p2PartialSamples),
      moves21to30AvgSec: avgOf(p3FullSamples, p3PartialSamples),
      moves1to10AvgPct: avgPctOf(p1PctFullSamples, p1PctPartialSamples),
      moves11to20AvgPct: avgPctOf(p2PctFullSamples, p2PctPartialSamples),
      moves21to30AvgPct: avgPctOf(p3PctFullSamples, p3PctPartialSamples),
      mixedTimeControls: uniqueBaseSecs.size > 1,
    },
    timeTrouble: {
      lowTimeLosses,
      lowTimeLossPct: losses > 0 ? Math.round((lowTimeLosses / losses) * 100) : 0,
    },
    tilt: {
      requeueWindowSec: TILT_REQUEUE_WINDOW_SEC,
      tiltLosses,
      tiltLossPct: losses > 0 ? Math.round((tiltLosses / losses) * 100) : 0,
      maxLossStreak,
    },
    terminations: {
      checkmatedLosses,
      checkmatedPct: losses > 0 ? Math.round((checkmatedLosses / losses) * 100) : 0,
      resignedLosses,
      earlyResignLosses,
      earlyResignPct: losses > 0 ? Math.round((earlyResignLosses / losses) * 100) : 0,
      abandonedLosses,
    },
    diamondAccuracy: {
      avg: accCount > 0 ? round1(accSum / accCount) : null,
      count: accCount,
      whiteAvg: whiteAccCount > 0 ? round1(whiteAccSum / whiteAccCount) : null,
      blackAvg: blackAccCount > 0 ? round1(blackAccSum / blackAccCount) : null,
    },
    topWhiteOpenings: formatOpeningLeaderboard(whiteOpeningMap, 5),
    topBlackOpenings: formatOpeningLeaderboard(blackOpeningMap, 5),
    ratingContext: ratingContext || null,
    blunderSummary: blunderSummary || null,
    diagnostics: [],
    weeklyRoutine: [],
  };

  report.diagnostics = evaluateCoachDiagnostics(report, { ratingContext, blunderSummary });
  report.weeklyRoutine = buildWeeklyRoutine(report.diagnostics);
  return report;
}

function getPlayerRatingFromGame(game, user) {
  const isWhite = sanitizeUsername(game?.white?.username || '') === user;
  const side = isWhite ? game?.white : game?.black;
  const rating = Number(side?.rating);
  return Number.isFinite(rating) && rating > 0 ? rating : null;
}

function buildProgressionKpi({
  recent,
  baseline,
  delta,
  higherIsBetter,
  valid,
  improveThreshold,
  regressThreshold,
}) {
  if (!valid || baseline === null || delta === null) {
    return {
      recent,
      baseline: valid ? baseline : null,
      delta: null,
      higherIsBetter,
      status: 'na',
      score: 0,
    };
  }

  let status = 'steady';
  if (higherIsBetter) {
    if (delta >= improveThreshold) status = 'improved';
    else if (delta <= -regressThreshold) status = 'regressed';
  } else {
    if (delta <= -improveThreshold) status = 'improved';
    else if (delta >= regressThreshold) status = 'regressed';
  }

  return {
    recent,
    baseline,
    delta,
    higherIsBetter,
    status,
    score: status === 'improved' ? 1 : status === 'regressed' ? -1 : 0,
  };
}

/**
 * Compare a player's latest `recentCount` games (default 20) against their earlier
 * career baseline across 6 core KPIs (`eloDelta`, `winRate`, `clockMid11to20`,
 * `castleRate`, `lowTimeLoss`, and `whiteWin`/`blackWin` -> `colorBalance`), plus
 * sudden single-color dip detection and embedded `recentReport` for Last-20 scope view.
 *
 * @param {string} username
 * @param {Array<object>} [games=[]]
 * @param {{ timeFilter?: 'all' | 'blitz' | 'rapid', recentCount?: number, minBaselineGames?: number }} [options]
 */
export function analyzeLast20Progression(
  username,
  games = [],
  {
    timeFilter = 'all',
    recentCount = 20,
    minBaselineGames = 5,
    ratingContext = null,
    blunderSummary = null,
  } = {}
) {
  const user = sanitizeUsername(username);
  const filter = normalizeTimeFilter(timeFilter);
  const safeRecentCount = Math.max(1, Math.trunc(Number(recentCount) || 20));
  const safeMinBaseline = Math.max(1, Math.trunc(Number(minBaselineGames) || 5));

  const sorted = getEligibleChronologicalGames(user, games, filter);
  const recentGames = sorted.slice(-safeRecentCount);
  const baselineGames = sorted.slice(0, Math.max(0, sorted.length - recentGames.length));

  const hasBaseline = recentGames.length >= 5 && baselineGames.length >= safeMinBaseline;
  const requiredTotal = Math.max(5, safeRecentCount) + safeMinBaseline;
  const gamesNeededForBaseline = hasBaseline ? 0 : Math.max(0, requiredTotal - sorted.length);

  const recentReport = analyzeCareerGames(user, recentGames, {
    timeFilter: filter,
    ratingContext,
    blunderSummary,
  });
  const baselineReport = hasBaseline
    ? analyzeCareerGames(user, baselineGames, {
        timeFilter: filter,
        ratingContext,
      })
    : null;

  // Dominant time_class guard for eloDelta
  let eloTimeClass = null;
  if (recentGames.length > 0) {
    if (filter === 'blitz' || filter === 'rapid') {
      eloTimeClass = filter;
    } else {
      const counts = new Map();
      for (let i = 0; i < recentGames.length; i += 1) {
        const tc = String(recentGames[i]?.time_class || '').trim().toLowerCase();
        if (!ALL_TIME_CLASSES.has(tc)) continue;
        const entry = counts.get(tc) || { count: 0, lastIdx: -1 };
        entry.count += 1;
        entry.lastIdx = i;
        counts.set(tc, entry);
      }
      let bestTc = null;
      let bestCount = -1;
      let bestLastIdx = -1;
      for (const [tc, stats] of counts.entries()) {
        if (
          stats.count > bestCount ||
          (stats.count === bestCount && stats.lastIdx > bestLastIdx)
        ) {
          bestTc = tc;
          bestCount = stats.count;
          bestLastIdx = stats.lastIdx;
        }
      }
      eloTimeClass = bestTc;
    }
  }

  const eloRatings = [];
  if (eloTimeClass) {
    for (const game of recentGames) {
      const tc = String(game?.time_class || '').trim().toLowerCase();
      if (tc !== eloTimeClass) continue;
      const rating = getPlayerRatingFromGame(game, user);
      if (rating !== null) {
        eloRatings.push(rating);
      }
    }
  }

  const hasEloPair = eloRatings.length >= 2;
  const firstElo = hasEloPair ? eloRatings[0] : null;
  const latestElo = eloRatings.length > 0 ? eloRatings[eloRatings.length - 1] : null;
  const eloDeltaKpi = buildProgressionKpi({
    recent: latestElo,
    baseline: firstElo,
    delta: hasEloPair ? Math.round(latestElo - firstElo) : null,
    higherIsBetter: true,
    valid: hasEloPair,
    improveThreshold: 15,
    regressThreshold: 15,
  });

  const winRateKpi = buildProgressionKpi({
    recent: recentReport.winRate,
    baseline: hasBaseline ? baselineReport.winRate : null,
    delta: hasBaseline ? Math.round(recentReport.winRate - baselineReport.winRate) : null,
    higherIsBetter: true,
    valid: hasBaseline,
    improveThreshold: 5,
    regressThreshold: 5,
  });

  const clockValid =
    hasBaseline &&
    recentReport.clockBurn.gamesWithClocks >= 3 &&
    baselineReport.clockBurn.gamesWithClocks >= 3;
  const clockMid11to20Kpi = buildProgressionKpi({
    recent: recentReport.clockBurn.moves11to20AvgSec,
    baseline: clockValid ? baselineReport.clockBurn.moves11to20AvgSec : null,
    delta: clockValid
      ? round1(
          recentReport.clockBurn.moves11to20AvgSec -
            baselineReport.clockBurn.moves11to20AvgSec
        )
      : null,
    higherIsBetter: false,
    valid: clockValid,
    improveThreshold: 8,
    regressThreshold: 8,
  });

  const castleValid =
    hasBaseline &&
    recentReport.castling.eligibleGames >= 3 &&
    baselineReport.castling.eligibleGames >= 3;
  const castleRateKpi = buildProgressionKpi({
    recent: recentReport.castling.castleRatePct,
    baseline: castleValid ? baselineReport.castling.castleRatePct : null,
    delta: castleValid
      ? Math.round(
          recentReport.castling.castleRatePct - baselineReport.castling.castleRatePct
        )
      : null,
    higherIsBetter: true,
    valid: castleValid,
    improveThreshold: 6,
    regressThreshold: 6,
  });

  const lowTimeValid =
    hasBaseline && recentReport.losses >= 6 && baselineReport.losses >= 6;
  const lowTimeLossKpi = buildProgressionKpi({
    recent: recentReport.timeTrouble.lowTimeLossPct,
    baseline: lowTimeValid ? baselineReport.timeTrouble.lowTimeLossPct : null,
    delta: lowTimeValid
      ? Math.round(
          recentReport.timeTrouble.lowTimeLossPct -
            baselineReport.timeTrouble.lowTimeLossPct
        )
      : null,
    higherIsBetter: false,
    valid: lowTimeValid,
    improveThreshold: 6,
    regressThreshold: 6,
  });

  const whiteValid =
    hasBaseline && recentReport.white.games >= 3 && baselineReport.white.games >= 3;
  const whiteWinKpi = buildProgressionKpi({
    recent: recentReport.white.winPct,
    baseline: whiteValid ? baselineReport.white.winPct : null,
    delta: whiteValid
      ? Math.round(recentReport.white.winPct - baselineReport.white.winPct)
      : null,
    higherIsBetter: true,
    valid: whiteValid,
    improveThreshold: 8,
    regressThreshold: 8,
  });

  const blackValid =
    hasBaseline && recentReport.black.games >= 3 && baselineReport.black.games >= 3;
  const blackWinKpi = buildProgressionKpi({
    recent: recentReport.black.winPct,
    baseline: blackValid ? baselineReport.black.winPct : null,
    delta: blackValid
      ? Math.round(recentReport.black.winPct - baselineReport.black.winPct)
      : null,
    higherIsBetter: true,
    valid: blackValid,
    improveThreshold: 8,
    regressThreshold: 8,
  });

  let colorBalanceKpi;
  if (whiteWinKpi.status === 'na' && blackWinKpi.status === 'na') {
    colorBalanceKpi = { status: 'na', score: 0 };
  } else {
    const wScore =
      whiteWinKpi.status === 'improved' ? 1 : whiteWinKpi.status === 'regressed' ? -1 : 0;
    const bScore =
      blackWinKpi.status === 'improved' ? 1 : blackWinKpi.status === 'regressed' ? -1 : 0;
    const colorScore = Math.max(-1, Math.min(1, wScore + bScore));
    const colorStatus =
      colorScore > 0 ? 'improved' : colorScore < 0 ? 'regressed' : 'steady';
    colorBalanceKpi = { status: colorStatus, score: colorScore };
  }

  // Sudden single-color dip alert (delta <= -12 on White or Black, requires >= 8 games per color)
  let colorDipAlert = null;
  const whiteDip =
    whiteWinKpi.delta !== null &&
    whiteWinKpi.delta <= -12 &&
    recentReport.white.games >= 8 &&
    baselineReport.white.games >= 8;
  const blackDip =
    blackWinKpi.delta !== null &&
    blackWinKpi.delta <= -12 &&
    recentReport.black.games >= 8 &&
    baselineReport.black.games >= 8;
  if (whiteDip || blackDip) {
    let dipSide = 'black';
    if (whiteDip && !blackDip) {
      dipSide = 'white';
    } else if (whiteDip && blackDip) {
      dipSide = blackWinKpi.delta <= whiteWinKpi.delta ? 'black' : 'white';
    }
    colorDipAlert = {
      side: dipSide,
      delta: dipSide === 'black' ? blackWinKpi.delta : whiteWinKpi.delta,
      otherSide: dipSide === 'black' ? 'white' : 'black',
      otherDelta:
        dipSide === 'black'
          ? whiteWinKpi.delta ?? 0
          : blackWinKpi.delta ?? 0,
    };
  }

  const recentDiamond = recentReport.diamondAccuracy || { avg: null, count: 0 };
  const baselineDiamond = baselineReport?.diamondAccuracy || { avg: null, count: 0 };
  const diamondValid =
    hasBaseline &&
    recentDiamond.count >= 2 &&
    baselineDiamond.count >= 2 &&
    recentDiamond.avg !== null &&
    baselineDiamond.avg !== null;
  const diamondAccuracyKpi = buildProgressionKpi({
    recent: recentDiamond.avg,
    baseline: diamondValid ? baselineDiamond.avg : null,
    delta: diamondValid ? round1(recentDiamond.avg - baselineDiamond.avg) : null,
    higherIsBetter: true,
    valid: diamondValid,
    improveThreshold: 2.0,
    regressThreshold: 2.0,
  });

  const compositeKpis = [
    eloDeltaKpi,
    winRateKpi,
    clockMid11to20Kpi,
    castleRateKpi,
    lowTimeLossKpi,
    colorBalanceKpi,
  ];
  if (diamondAccuracyKpi.status !== 'na') {
    compositeKpis.push(diamondAccuracyKpi);
  }
  const score = compositeKpis.reduce((sum, kpi) => sum + kpi.score, 0);
  const improvedCount = compositeKpis.filter((kpi) => kpi.score === 1).length;
  const regressedCount = compositeKpis.filter((kpi) => kpi.score === -1).length;

  let verdict = 'steady';
  if (!hasBaseline) {
    verdict = 'insufficient_baseline';
  } else if (score >= 2) {
    verdict = 'improving';
  } else if (score <= -2) {
    verdict = 'warning';
  }

  return {
    hasBaseline,
    recentGamesCount: recentGames.length,
    baselineGamesCount: baselineGames.length,
    gamesNeededForBaseline,
    verdict,
    score,
    improvedCount,
    regressedCount,
    eloTimeClass,
    kpis: {
      eloDelta: eloDeltaKpi,
      winRate: winRateKpi,
      clockMid11to20: clockMid11to20Kpi,
      castleRate: castleRateKpi,
      lowTimeLoss: lowTimeLossKpi,
      whiteWin: whiteWinKpi,
      blackWin: blackWinKpi,
      colorBalance: colorBalanceKpi,
      diamondAccuracy: diamondAccuracyKpi,
    },
    colorDipAlert,
    recentReport,
    baselineReport,
  };
}

/**
 * Fetch up to `maxArchives` latest monthly Chess.com archives for `username`,
 * calling `onProgress({ current, total })` after each archive fetch.
 *
 * @param {string} username
 * @param {object} [options]
 * @param {number} [options.maxArchives=12]
 * @param {typeof fetch} [options.fetchFn=globalThis.fetch]
 * @param {((progress: { current: number, total: number }) => void) | null} [options.onProgress=null]
 */
export async function fetchFullChessComHistory(
  username,
  { maxArchives = 12, fetchFn = globalThis.fetch, onProgress = null } = {}
) {
  const user = sanitizeUsername(username);
  if (!user) {
    return { ok: false, errorCode: 'not_found' };
  }

  if (typeof fetchFn !== 'function') {
    return { ok: false, errorCode: 'network' };
  }

  try {
    const archivesRes = await fetchFn(
      `${CHESSCOM_API_BASE}/${encodeURIComponent(user)}/games/archives`
    );
    if (!archivesRes) {
      return { ok: false, errorCode: 'network' };
    }
    if (archivesRes.status === 404) {
      return { ok: false, errorCode: 'not_found' };
    }
    if (!archivesRes.ok) {
      return { ok: false, errorCode: 'network' };
    }

    const archivesJson = await archivesRes.json();
    const archiveUrls = Array.isArray(archivesJson?.archives)
      ? archivesJson.archives.filter((u) => typeof u === 'string' && u.trim().length > 0)
      : [];
    const totalArchives = archiveUrls.length;
    const limit = Math.max(1, Math.trunc(Number(maxArchives) || 12));
    const selectedUrls = archiveUrls.slice(-limit);

    const games = [];
    let archivesFetched = 0;

    for (let i = 0; i < selectedUrls.length; i += 1) {
      const url = selectedUrls[i];
      try {
        const res = await fetchFn(url);
        if (res && res.ok) {
          const data = await res.json();
          if (Array.isArray(data?.games)) {
            games.push(...data.games);
          }
          archivesFetched += 1;
        }
      } catch {
        // Continue remaining archives on single-month transient failure.
      }
      if (typeof onProgress === 'function') {
        onProgress({ current: i + 1, total: selectedUrls.length });
      }
    }

    if (selectedUrls.length > 0 && archivesFetched === 0) {
      return { ok: false, errorCode: 'network' };
    }

    return {
      ok: true,
      username: user,
      archivesFetched,
      totalArchives,
      games,
    };
  } catch {
    return { ok: false, errorCode: 'network' };
  }
}

/**
 * Persist compact compiled Career Analyzer summaries (per timeFilter `'all' | 'blitz' | 'rapid'`)
 * under `CAREER_CACHE_KEY` for instant offline dashboard loading.
 *
 * @param {object} payload
 * @param {Pick<Storage, 'setItem'> | null} [storage]
 * @returns {boolean}
 */
export function saveCareerCache(payload, storage = undefined) {
  const target = resolveStorage(storage);
  if (!target || typeof target.setItem !== 'function') return false;
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return false;
  try {
    target.setItem(CAREER_CACHE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

/**
 * Load persisted compiled Career Analyzer summaries from storage, or `null`.
 *
 * @param {Pick<Storage, 'getItem'> | null} [storage]
 * @returns {object | null}
 */
export function loadCareerCache(storage = undefined) {
  const target = resolveStorage(storage);
  if (!target || typeof target.getItem !== 'function') return null;
  try {
    const raw = target.getItem(CAREER_CACHE_KEY);
    if (!raw || typeof raw !== 'string') return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export default {
  CAREER_CACHE_KEY,
  parsePgnClocks,
  parseBaseTimeSec,
  buildWeeklyRoutine,
  analyzeCareerGames,
  analyzeLast20Progression,
  evaluateCoachDiagnostics,
  fetchFullChessComHistory,
  saveCareerCache,
  loadCareerCache,
};
