/**
 * ChessNuts Chess.com Public API Companion & Scouting Report Client (V3.1)
 *
 * Zero-dependency browser & Node.js ESM client for Chess.com PubAPI:
 * - Fetches live Rapid & Blitz ratings + latest monthly game archive
 * - Computes Coach Squirrel Scouting Reports (W/D/L, timeout %, top opening leak)
 * - Persists offline-resilient cached snapshots under `chessnuts_chesscom_cache`
 */

import { normalizeOpeningFromGame } from '../chess/pgnParser.js';

export const CHESSCOM_CACHE_KEY = 'chessnuts_chesscom_cache';

const CHESSCOM_API_BASE = 'https://api.chess.com/pub/player';
const MAX_SCOUTING_GAMES = 20;
const MAX_CACHED_RECENT_GAMES = 20;
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

function round1(value) {
  if (!Number.isFinite(value)) return 0;
  return Math.round(value * 10) / 10;
}

function extractValidAccuracy(value) {
  if (value === null || value === undefined || value === '') return null;
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0 || num > 100) return null;
  return round1(num);
}

function normalizeAccuracies(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const white = extractValidAccuracy(raw.white);
  const black = extractValidAccuracy(raw.black);
  if (white === null && black === null) return null;
  return { white, black };
}

function toValidRating(value) {
  if (value === null || value === undefined || value === '') return null;
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return null;
  return Math.round(num);
}

const DRAW_RESULT_CODES = new Set([
  'agreed',
  'stalemate',
  'repetition',
  'insufficient',
  '50move',
  'timevsinsufficient',
]);

function resolveStorage(storage) {
  if (storage !== undefined) {
    return storage;
  }
  try {
    if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
      return globalThis.localStorage;
    }
  } catch {
    // Ignore storage access errors in restricted environments.
  }
  return null;
}

/**
 * Sanitize a raw Chess.com username: trim, lowercase, keep only `[a-z0-9_-]`.
 *
 * @param {string} raw
 * @returns {string}
 */
export function sanitizeUsername(raw) {
  if (typeof raw !== 'string') return '';
  return raw.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
}

/**
 * Compute the player's next Elo milestone goal.
 *
 * `<800 -> 800`, `<1000 -> 1000`, `<1200 -> 1200`, `<1400 -> 1400`, else `1600`.
 *
 * @param {number} rating
 * @returns {number}
 */
export function computeNextEloGoal(rating) {
  const num = Number(rating);
  if (!Number.isFinite(num) || num < 800) return 800;
  if (num < 1000) return 1000;
  if (num < 1200) return 1200;
  if (num < 1400) return 1400;
  return 1600;
}

/**
 * Map a real Chess.com Elo rating to its Acorn-to-Oak growth stage and milestone bounds.
 *
 * - `< 800`  -> `{ id: 'acorn', order: 1, minElo: 0, nextElo: 800 }`
 * - `< 1000` -> `{ id: 'sprout', order: 2, minElo: 800, nextElo: 1000 }`
 * - `< 1200` -> `{ id: 'sapling', order: 3, minElo: 1000, nextElo: 1200 }`
 * - `< 1400` -> `{ id: 'mightyOak', order: 4, minElo: 1200, nextElo: 1400 }`
 * - `>= 1400` -> `{ id: 'mightyOak', order: 4, minElo: 1400, nextElo: 1600 }`
 *
 * @param {number} elo
 * @returns {{ id: 'acorn' | 'sprout' | 'sapling' | 'mightyOak', order: number, minElo: number, nextElo: number }}
 */
export function getStageForChessComElo(elo) {
  const num = Number(elo);
  if (!Number.isFinite(num) || num < 800) {
    return { id: 'acorn', order: 1, minElo: 0, nextElo: 800 };
  }
  if (num < 1000) {
    return { id: 'sprout', order: 2, minElo: 800, nextElo: 1000 };
  }
  if (num < 1200) {
    return { id: 'sapling', order: 3, minElo: 1000, nextElo: 1200 };
  }
  if (num < 1400) {
    return { id: 'mightyOak', order: 4, minElo: 1200, nextElo: 1400 };
  }
  return { id: 'mightyOak', order: 4, minElo: 1400, nextElo: 1600 };
}

/**
 * Compute real Chess.com Elo progression, format selection (Blitz vs Rapid),
 * stage climb progress, Elo delta, Diamond Accuracy stats, and Last-20 form.
 *
 * Returns `null` when no linked Chess.com username or neither Rapid nor Blitz rating exists.
 *
 * @param {{ snapshot?: object | null, careerCache?: object | null, preferredFormat?: 'auto' | 'blitz' | 'rapid' }} [options]
 */
export function computeChessComProgression({
  snapshot = null,
  careerCache = null,
  preferredFormat = 'auto',
} = {}) {
  const snap = snapshot && typeof snapshot === 'object' ? snapshot : null;
  const rawCareer = careerCache && typeof careerCache === 'object' ? careerCache : null;

  const snapUser = sanitizeUsername(snap?.username || '');
  const careerUser = sanitizeUsername(rawCareer?.username || '');
  const username = snapUser || careerUser;
  if (!username) return null;

  const matchingCareer =
    rawCareer && (!snapUser || !careerUser || careerUser === snapUser) ? rawCareer : null;

  const rapid =
    toValidRating(snap?.rapid) ??
    toValidRating(matchingCareer?.ratingContext?.rapidElo) ??
    toValidRating(matchingCareer?.reports?.rapid?.latestRating);
  const blitz =
    toValidRating(snap?.blitz) ??
    toValidRating(matchingCareer?.ratingContext?.blitzElo) ??
    toValidRating(matchingCareer?.reports?.blitz?.latestRating);

  if (rapid === null && blitz === null) {
    return null;
  }

  const hasBothFormats = rapid !== null && blitz !== null;
  const pref =
    preferredFormat === 'blitz' || preferredFormat === 'rapid' ? preferredFormat : 'auto';

  let activeFormat;
  if (pref === 'blitz' && blitz !== null) {
    activeFormat = 'blitz';
  } else if (pref === 'rapid' && rapid !== null) {
    activeFormat = 'rapid';
  } else if (hasBothFormats) {
    const blitzGames = Number(matchingCareer?.reports?.blitz?.gamesAnalyzed) || 0;
    const rapidGames = Number(matchingCareer?.reports?.rapid?.gamesAnalyzed) || 0;
    if (rapidGames > blitzGames) {
      activeFormat = 'rapid';
    } else if (blitzGames > rapidGames) {
      activeFormat = 'blitz';
    } else {
      activeFormat = 'blitz';
    }
  } else {
    activeFormat = blitz !== null ? 'blitz' : 'rapid';
  }

  const rating = activeFormat === 'blitz' ? blitz : rapid;
  const rapidPeak = toValidRating(snap?.rapidPeak);
  const blitzPeak = toValidRating(snap?.blitzPeak);
  const peakRating = activeFormat === 'blitz' ? blitzPeak : rapidPeak;

  const stage = getStageForChessComElo(rating);
  const span = Math.max(1, stage.nextElo - stage.minElo);
  const stageProgressPct = Math.max(
    0,
    Math.min(100, Math.round(((rating - stage.minElo) / span) * 100))
  );
  const pointsToNextRank = Math.max(0, stage.nextElo - rating);
  const eloGoal = computeNextEloGoal(rating);

  const formatProg = matchingCareer?.progressions?.[activeFormat] || null;
  const formatReport = matchingCareer?.reports?.[activeFormat] || null;
  const fallbackProg = formatProg || matchingCareer?.progressions?.all || null;
  const fallbackReport = formatReport || matchingCareer?.reports?.all || null;

  const careerDelta = formatProg?.kpis?.eloDelta?.delta;
  let eloDelta = 0;
  let eloDeltaScope = 'week';
  if (typeof careerDelta === 'number' && Number.isFinite(careerDelta)) {
    eloDelta = Math.round(careerDelta);
    eloDeltaScope = 'last20';
  } else if (typeof snap?.weeklyDelta === 'number' && Number.isFinite(snap.weeklyDelta)) {
    eloDelta = Math.round(snap.weeklyDelta);
    eloDeltaScope = 'week';
  }

  const careerDiamond =
    formatReport?.diamondAccuracy?.count > 0
      ? formatReport.diamondAccuracy
      : fallbackReport?.diamondAccuracy?.count > 0
        ? fallbackReport.diamondAccuracy
        : null;
  const scoutDiamond =
    snap?.scouting?.diamondAccuracy?.count > 0 ? snap.scouting.diamondAccuracy : null;

  const diamondAvg =
    careerDiamond && careerDiamond.avg !== null
      ? careerDiamond.avg
      : scoutDiamond && scoutDiamond.avg !== null
        ? scoutDiamond.avg
        : null;
  const diamondCount = careerDiamond
    ? careerDiamond.count
    : scoutDiamond
      ? scoutDiamond.count
      : 0;

  const diamondKpi =
    formatProg?.kpis?.diamondAccuracy?.recent !== null &&
    formatProg?.kpis?.diamondAccuracy?.recent !== undefined
      ? formatProg.kpis.diamondAccuracy
      : fallbackProg?.kpis?.diamondAccuracy || null;

  const last20Avg =
    diamondKpi && typeof diamondKpi.recent === 'number' && Number.isFinite(diamondKpi.recent)
      ? diamondKpi.recent
      : fallbackProg?.recentReport?.diamondAccuracy?.avg ??
        (scoutDiamond ? scoutDiamond.avg : null);
  const last20Delta =
    diamondKpi && typeof diamondKpi.delta === 'number' && Number.isFinite(diamondKpi.delta)
      ? diamondKpi.delta
      : null;

  let last20Record = null;
  if (formatProg?.recentReport && formatProg.recentReport.gamesAnalyzed > 0) {
    last20Record = {
      games: formatProg.recentReport.gamesAnalyzed,
      wins: formatProg.recentReport.wins,
      draws: formatProg.recentReport.draws,
      losses: formatProg.recentReport.losses,
      winRate: formatProg.recentReport.winRate,
      verdict: formatProg.verdict || 'steady',
    };
  } else if (snap?.scouting && snap.scouting.gamesAnalyzed > 0) {
    last20Record = {
      games: snap.scouting.gamesAnalyzed,
      wins: snap.scouting.wins,
      draws: snap.scouting.draws,
      losses: snap.scouting.losses,
      winRate: snap.scouting.winRate,
      verdict: 'steady',
    };
  }

  const totalGamesAnalyzed =
    Number(formatReport?.gamesAnalyzed) ||
    Number(matchingCareer?.reports?.all?.gamesAnalyzed) ||
    Number(snap?.scouting?.gamesAnalyzed) ||
    0;

  return {
    username,
    activeFormat,
    hasBothFormats,
    rating,
    rapid,
    blitz,
    rapidPeak,
    blitzPeak,
    peakRating,
    stageId: stage.id,
    stageMinElo: stage.minElo,
    stageNextElo: stage.nextElo,
    stageProgressPct,
    pointsToNextRank,
    eloGoal,
    eloDelta,
    eloDeltaScope,
    diamondAccuracy: {
      avg: diamondAvg,
      count: diamondCount,
      last20Avg: last20Avg ?? null,
      last20Delta: last20Delta ?? null,
    },
    last20Record,
    totalGamesAnalyzed,
  };
}

/**
 * Load the persisted Chess.com companion snapshot from storage, or `null`.
 *
 * @param {Pick<Storage, 'getItem'> | null} [storage]
 * @returns {object | null}
 */
export function loadChessComCache(storage = undefined) {
  const target = resolveStorage(storage);
  if (!target || typeof target.getItem !== 'function') return null;
  try {
    const raw = target.getItem(CHESSCOM_CACHE_KEY);
    if (!raw || typeof raw !== 'string') return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Persist a Chess.com companion snapshot into storage.
 *
 * @param {object} snapshot
 * @param {Pick<Storage, 'setItem'> | null} [storage]
 */
function saveChessComCache(snapshot, storage = undefined) {
  const target = resolveStorage(storage);
  if (!target || typeof target.setItem !== 'function') return false;
  try {
    target.setItem(CHESSCOM_CACHE_KEY, JSON.stringify(snapshot));
    return true;
  } catch {
    return false;
  }
}

/**
 * Clear the cached Chess.com companion snapshot from storage.
 *
 * @param {Pick<Storage, 'removeItem' | 'setItem'> | null} [storage]
 * @returns {boolean}
 */
export function clearChessComCache(storage = undefined) {
  const target = resolveStorage(storage);
  if (!target) return false;
  try {
    if (typeof target.removeItem === 'function') {
      target.removeItem(CHESSCOM_CACHE_KEY);
      return true;
    }
    if (typeof target.setItem === 'function') {
      target.setItem(CHESSCOM_CACHE_KEY, '');
      return true;
    }
  } catch {
    // Ignore storage failures.
  }
  return false;
}

/**
 * Classify a Chess.com player result string into `'win' | 'draw' | 'loss'`.
 *
 * @param {string} resultCode
 * @returns {'win' | 'draw' | 'loss'}
 */
function classifyResultCode(resultCode) {
  const code = typeof resultCode === 'string' ? resultCode.trim().toLowerCase() : '';
  if (code === 'win') return 'win';
  if (DRAW_RESULT_CODES.has(code)) return 'draw';
  return 'loss';
}

/**
 * Build a Coach Squirrel Scouting Report from a player's recent Chess.com games.
 *
 * Filters to Rapid & Blitz games (up to latest 20), determines color & outcome,
 * calculates W/D/L and timeout loss percentage, aggregates per-opening win rates,
 * and identifies `topLeak` (opening with `>= 2` games and lowest winRate `< 60%`,
 * or lowest overall if none qualify).
 *
 * @param {string} username
 * @param {Array<object>} games
 */
export function buildScoutingReport(username, games = []) {
  const user = sanitizeUsername(username);
  if (!user || !Array.isArray(games) || games.length === 0) {
    return {
      gamesAnalyzed: 0,
      wins: 0,
      draws: 0,
      losses: 0,
      winRate: 0,
      timeoutLosses: 0,
      timeoutLossPct: 0,
      diamondAccuracy: { avg: null, count: 0 },
      openings: [],
      topLeak: null,
    };
  }

  // Filter Rapid & Blitz games involving this player
  const eligible = games.filter((game) => {
    if (!game || typeof game !== 'object') return false;
    const tc = String(game.time_class || '').toLowerCase();
    if (tc !== 'rapid' && tc !== 'blitz') return false;
    const whiteUser = sanitizeUsername(game.white?.username || '');
    const blackUser = sanitizeUsername(game.black?.username || '');
    return whiteUser === user || blackUser === user;
  });

  if (eligible.length === 0) {
    return {
      gamesAnalyzed: 0,
      wins: 0,
      draws: 0,
      losses: 0,
      winRate: 0,
      timeoutLosses: 0,
      timeoutLossPct: 0,
      diamondAccuracy: { avg: null, count: 0 },
      openings: [],
      topLeak: null,
    };
  }

  // Pick up to latest 20 games (sort descending by end_time when timestamps exist)
  const hasTimestamps = eligible.some((g) => typeof g.end_time === 'number' && Number.isFinite(g.end_time));
  const recentGames = hasTimestamps
    ? [...eligible]
        .sort((a, b) => (Number(b.end_time) || 0) - (Number(a.end_time) || 0))
        .slice(0, MAX_SCOUTING_GAMES)
    : eligible.slice(-MAX_SCOUTING_GAMES);

  let wins = 0;
  let draws = 0;
  let losses = 0;
  let timeoutLosses = 0;
  let accSum = 0;
  let accCount = 0;

  /** @type {Map<string, { openingName: string, ecoCode: string | null, recommendedCourseId: string | null, games: number, wins: number, draws: number, losses: number }>} */
  const openingMap = new Map();

  for (const game of recentGames) {
    const isWhite = sanitizeUsername(game.white?.username || '') === user;
    const playerSide = isWhite ? game.white : game.black;
    const resultCode = String(playerSide?.result || '').trim().toLowerCase();
    const outcome = classifyResultCode(resultCode);

    const sideAcc = extractValidAccuracy(isWhite ? game.accuracies?.white : game.accuracies?.black);
    if (sideAcc !== null) {
      accSum += sideAcc;
      accCount += 1;
    }

    if (outcome === 'win') {
      wins += 1;
    } else if (outcome === 'draw') {
      draws += 1;
    } else {
      losses += 1;
      if (resultCode === 'timeout') {
        timeoutLosses += 1;
      }
    }

    const opening = normalizeOpeningFromGame(game);
    const key = opening.openingName.toLowerCase();
    let bucket = openingMap.get(key);
    if (!bucket) {
      bucket = {
        openingName: opening.openingName,
        ecoCode: opening.ecoCode,
        recommendedCourseId: opening.recommendedCourseId,
        games: 0,
        wins: 0,
        draws: 0,
        losses: 0,
      };
      openingMap.set(key, bucket);
    }
    bucket.games += 1;
    if (outcome === 'win') bucket.wins += 1;
    else if (outcome === 'draw') bucket.draws += 1;
    else bucket.losses += 1;
    if (!bucket.recommendedCourseId && opening.recommendedCourseId) {
      bucket.recommendedCourseId = opening.recommendedCourseId;
    }
    if (!bucket.ecoCode && opening.ecoCode) {
      bucket.ecoCode = opening.ecoCode;
    }
  }

  const gamesAnalyzed = recentGames.length;
  const winRate = gamesAnalyzed > 0 ? Math.round((wins / gamesAnalyzed) * 100) : 0;
  const timeoutLossPct = losses > 0 ? Math.round((timeoutLosses / losses) * 100) : 0;

  const openings = Array.from(openingMap.values()).map((entry) => ({
    openingName: entry.openingName,
    ecoCode: entry.ecoCode,
    recommendedCourseId: entry.recommendedCourseId,
    games: entry.games,
    wins: entry.wins,
    draws: entry.draws,
    losses: entry.losses,
    winRate: entry.games > 0 ? Math.round((entry.wins / entry.games) * 100) : 0,
  }));

  const compareLeak = (a, b) => {
    if (a.winRate !== b.winRate) return a.winRate - b.winRate;
    if (b.games !== a.games) return b.games - a.games;
    return b.losses - a.losses;
  };

  let topLeak = null;
  if (openings.length > 0) {
    const qualifiedLeaks = openings.filter((o) => o.games >= 2 && o.winRate < 60).sort(compareLeak);
    const chosen = qualifiedLeaks.length > 0 ? qualifiedLeaks[0] : [...openings].sort(compareLeak)[0];
    topLeak = {
      openingName: chosen.openingName,
      winRate: chosen.winRate,
      games: chosen.games,
      recommendedCourseId: chosen.recommendedCourseId,
    };
  }

  return {
    gamesAnalyzed,
    wins,
    draws,
    losses,
    winRate,
    timeoutLosses,
    timeoutLossPct,
    diamondAccuracy: {
      avg: accCount > 0 ? round1(accSum / accCount) : null,
      count: accCount,
    },
    openings,
    topLeak,
  };
}

/**
 * Extract a compact offline-safe array of up to `maxGames` latest Rapid/Blitz
 * games for the local Blunder Scanner Web Worker and My Games Hub.
 *
 * @param {string} username
 * @param {Array<object>} games
 * @param {number} [maxGames=20]
 * @returns {Array<object>}
 */
function compactRecentGames(username, games = [], maxGames = MAX_CACHED_RECENT_GAMES) {
  const user = sanitizeUsername(username);
  if (!user || !Array.isArray(games) || games.length === 0) return [];

  const eligible = games.filter((game) => {
    if (!game || typeof game !== 'object') return false;
    const tc = String(game.time_class || '').toLowerCase();
    if (tc !== 'rapid' && tc !== 'blitz') return false;
    const whiteUser = sanitizeUsername(game.white?.username || '');
    const blackUser = sanitizeUsername(game.black?.username || '');
    return whiteUser === user || blackUser === user;
  });

  if (eligible.length === 0) return [];

  const hasTimestamps = eligible.some(
    (g) => typeof g.end_time === 'number' && Number.isFinite(g.end_time)
  );
  const latest = hasTimestamps
    ? [...eligible]
        .sort((a, b) => (Number(b.end_time) || 0) - (Number(a.end_time) || 0))
        .slice(0, maxGames)
    : eligible.slice(-maxGames);

  return latest.map((g) => {
    const opening = normalizeOpeningFromGame(g);
    return {
      url: typeof g.url === 'string' ? g.url : '',
      time_class: String(g.time_class || '').toLowerCase(),
      end_time: typeof g.end_time === 'number' && Number.isFinite(g.end_time) ? g.end_time : null,
      white: {
        username: typeof g.white?.username === 'string' ? g.white.username : '',
        result: typeof g.white?.result === 'string' ? g.white.result : '',
        rating: toValidRating(g.white?.rating),
      },
      black: {
        username: typeof g.black?.username === 'string' ? g.black.username : '',
        result: typeof g.black?.result === 'string' ? g.black.result : '',
        rating: toValidRating(g.black?.rating),
      },
      accuracies: normalizeAccuracies(g.accuracies),
      eco: typeof g.eco === 'string' ? g.eco : '',
      pgn: typeof g.pgn === 'string' ? g.pgn : '',
      openingName: opening.openingName,
      recommendedCourseId: opening.recommendedCourseId,
    };
  });
}

/**
 * Fetch a player's Chess.com Rapid/Blitz stats and latest game archive,
 * build a Scouting Report, and persist the snapshot under `CHESSCOM_CACHE_KEY`.
 *
 * @param {string} username
 * @param {object} [options]
 * @param {typeof fetch} [options.fetchFn=globalThis.fetch]
 * @param {Storage | null} [options.storage=null]
 * @param {() => Date | number} [options.now]
 */
export async function fetchChessComCompanion(
  username,
  { fetchFn = globalThis.fetch, storage = null, now = () => Date.now() } = {}
) {
  const user = sanitizeUsername(username);
  if (!user) {
    return { ok: false, errorCode: 'not_found', snapshot: null, cached: false };
  }

  const cached = loadChessComCache(storage);
  const matchingCache = cached && (!cached.username || cached.username === user) ? cached : null;

  if (typeof fetchFn !== 'function') {
    return {
      ok: false,
      errorCode: 'network',
      snapshot: matchingCache,
      cached: Boolean(matchingCache),
    };
  }

  try {
    const statsRes = await fetchFn(`${CHESSCOM_API_BASE}/${encodeURIComponent(user)}/stats`);
    if (!statsRes) {
      throw new Error('Empty stats response');
    }
    if (statsRes.status === 404) {
      return { ok: false, errorCode: 'not_found', snapshot: null, cached: false };
    }
    if (!statsRes.ok) {
      throw new Error(`Stats HTTP ${statsRes.status}`);
    }

    const stats = await statsRes.json();
    const rapidRating = Number.isFinite(stats?.chess_rapid?.last?.rating)
      ? Math.round(Number(stats.chess_rapid.last.rating))
      : null;
    const blitzRating = Number.isFinite(stats?.chess_blitz?.last?.rating)
      ? Math.round(Number(stats.chess_blitz.last.rating))
      : null;
    const rapidPeak = Number.isFinite(stats?.chess_rapid?.best?.rating)
      ? Math.round(Number(stats.chess_rapid.best.rating))
      : null;
    const blitzPeak = Number.isFinite(stats?.chess_blitz?.best?.rating)
      ? Math.round(Number(stats.chess_blitz.best.rating))
      : null;

    // Fetch game archives and latest archive if present
    let games = [];
    try {
      const archivesRes = await fetchFn(`${CHESSCOM_API_BASE}/${encodeURIComponent(user)}/games/archives`);
      if (archivesRes && archivesRes.ok) {
        const archivesJson = await archivesRes.json();
        const archiveUrls = Array.isArray(archivesJson?.archives) ? archivesJson.archives : [];
        if (archiveUrls.length > 0) {
          const latestArchiveUrl = archiveUrls[archiveUrls.length - 1];
          if (typeof latestArchiveUrl === 'string' && latestArchiveUrl.trim()) {
            const latestRes = await fetchFn(latestArchiveUrl);
            if (latestRes && latestRes.ok) {
              const latestJson = await latestRes.json();
              if (Array.isArray(latestJson?.games)) {
                games = latestJson.games;
              }
            }
          }
        }
      }
    } catch {
      // Partial archive failure still preserves live stats sync.
      games = [];
    }

    const nowRaw = now();
    const nowMs = nowRaw instanceof Date ? nowRaw.getTime() : Number(nowRaw) || Date.now();
    const fetchedAt = new Date(nowMs).toISOString();

    const primaryRating = rapidRating ?? blitzRating ?? null;
    let baselineRating = primaryRating;
    let baselineAt = fetchedAt;

    if (
      matchingCache &&
      typeof matchingCache.baselineRating === 'number' &&
      Number.isFinite(matchingCache.baselineRating)
    ) {
      const cachedBaselineMs = matchingCache.baselineAt
        ? Date.parse(matchingCache.baselineAt)
        : matchingCache.fetchedAt
          ? Date.parse(matchingCache.fetchedAt)
          : nowMs;
      const ageMs = Number.isFinite(cachedBaselineMs) ? nowMs - cachedBaselineMs : 0;
      if (ageMs >= 0 && ageMs <= WEEK_MS) {
        baselineRating = matchingCache.baselineRating;
        baselineAt = matchingCache.baselineAt || matchingCache.fetchedAt || fetchedAt;
      }
    }

    const weeklyDelta =
      primaryRating !== null && baselineRating !== null ? primaryRating - baselineRating : 0;
    const eloGoal = computeNextEloGoal(primaryRating ?? 0);
    const scouting = buildScoutingReport(user, games);
    const recentGames = compactRecentGames(user, games, MAX_CACHED_RECENT_GAMES);

    const snapshot = {
      username: user,
      rapid: rapidRating,
      blitz: blitzRating,
      rapidPeak,
      blitzPeak,
      baselineRating,
      baselineAt,
      weeklyDelta,
      eloGoal,
      scouting,
      recentGames,
      fetchedAt,
    };

    saveChessComCache(snapshot, storage);

    return {
      ok: true,
      errorCode: null,
      snapshot,
      cached: false,
    };
  } catch {
    return {
      ok: false,
      errorCode: 'network',
      snapshot: matchingCache,
      cached: Boolean(matchingCache),
    };
  }
}

export default {
  CHESSCOM_CACHE_KEY,
  sanitizeUsername,
  computeNextEloGoal,
  getStageForChessComElo,
  computeChessComProgression,
  buildScoutingReport,
  fetchChessComCompanion,
  loadChessComCache,
  clearChessComCache,
};
