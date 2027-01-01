import {
  createEl,
  defaultT,
  mountIfContainer,
  resolveAsset,
} from './domUtils.js';

export const ANALYZER_TIME_FILTERS = Object.freeze(['all', 'blitz', 'rapid']);
export const ANALYZER_SCOPE_FILTERS = Object.freeze(['full', 'last20']);

const SEVERITY_ICONS = Object.freeze({
  high: '🚨',
  medium: '⚠️',
  positive: '✅',
});

const VERDICT_ICONS = Object.freeze({
  improving: '📈',
  steady: '🎯',
  warning: '⚠️',
});

const KPI_STATUS_ARROWS = Object.freeze({
  improved: '↑',
  regressed: '↓',
  steady: '→',
  na: '—',
});

function normalizeTimeFilter(value) {
  return ANALYZER_TIME_FILTERS.includes(value) ? value : 'all';
}

function normalizeScopeFilter(value) {
  return ANALYZER_SCOPE_FILTERS.includes(value) ? value : 'full';
}

function normalizeSeverity(value) {
  if (value === 'high' || value === 'medium' || value === 'positive') return value;
  return 'medium';
}

function normalizeVerdict(value, hasBaseline) {
  if (!hasBaseline || value === 'insufficient_baseline') return 'insufficient_baseline';
  if (value === 'improving' || value === 'steady' || value === 'warning') return value;
  return 'steady';
}

function toFiniteOrNull(value) {
  if (value === null || value === undefined || value === '') return null;
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

function formatSignedInt(value) {
  const num = toFiniteOrNull(value);
  if (num === null) return null;
  const rounded = Math.round(num);
  if (rounded > 0) return `+${rounded}`;
  return String(rounded);
}

function formatSignedSeconds(value) {
  const num = toFiniteOrNull(value);
  if (num === null) return null;
  const abs = Math.abs(num);
  const formatted = abs > 0 && abs < 10 ? Number(abs.toFixed(1)) : Math.round(abs);
  if (formatted === 0) return '0s';
  return `${num > 0 ? '+' : '-'}${formatted}s`;
}

function formatPctOneDecimal(value) {
  const num = toFiniteOrNull(value);
  if (num === null) return null;
  const clamped = Math.max(0, Math.min(100, num));
  return Math.round(clamped * 10) / 10;
}

function formatSignedPctOneDecimal(value) {
  const num = toFiniteOrNull(value);
  if (num === null) return null;
  const rounded = Math.round(num * 10) / 10;
  if (rounded > 0) return `+${rounded}%`;
  return `${rounded}%`;
}

function normalizeKpiStatus(status, delta, higherIsBetter) {
  if (status === 'improved' || status === 'regressed' || status === 'steady' || status === 'na') {
    return status;
  }
  if (delta === null) return 'na';
  if (delta === 0) return 'steady';
  const isGood = higherIsBetter ? delta > 0 : delta < 0;
  return isGood ? 'improved' : 'regressed';
}

function normalizeKpi(raw, higherIsBetterDefault = true) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const higherIsBetter =
    typeof src.higherIsBetter === 'boolean' ? src.higherIsBetter : higherIsBetterDefault;
  const recent = toFiniteOrNull(src.recent);
  const baseline = toFiniteOrNull(src.baseline);
  const delta = toFiniteOrNull(src.delta);
  const status = normalizeKpiStatus(src.status, delta, higherIsBetter);
  return {
    recent,
    baseline,
    delta,
    higherIsBetter,
    status,
  };
}

function normalizeProgression(raw) {
  if (!raw || typeof raw !== 'object') return null;

  const hasBaseline = Boolean(raw.hasBaseline) && raw.verdict !== 'insufficient_baseline';
  const verdict = normalizeVerdict(raw.verdict, hasBaseline);
  const rawKpis = raw.kpis && typeof raw.kpis === 'object' ? raw.kpis : {};

  let colorDipAlert = null;
  if (raw.colorDipAlert && typeof raw.colorDipAlert === 'object') {
    const side = raw.colorDipAlert.side === 'white' ? 'white' : 'black';
    const otherSide =
      raw.colorDipAlert.otherSide === 'white' || raw.colorDipAlert.otherSide === 'black'
        ? raw.colorDipAlert.otherSide
        : side === 'white'
          ? 'black'
          : 'white';
    const delta = toFiniteOrNull(raw.colorDipAlert.delta);
    const otherDelta = toFiniteOrNull(raw.colorDipAlert.otherDelta);
    if (delta !== null) {
      colorDipAlert = {
        side,
        delta: Math.round(delta),
        otherSide,
        otherDelta: otherDelta !== null ? Math.round(otherDelta) : 0,
      };
    }
  }

  return {
    hasBaseline,
    verdict,
    recentGamesCount: toIntNonNeg(raw.recentGamesCount, 0),
    baselineGamesCount: toIntNonNeg(raw.baselineGamesCount, 0),
    gamesNeededForBaseline: toIntNonNeg(raw.gamesNeededForBaseline, 0),
    improvedCount: toIntNonNeg(raw.improvedCount, 0),
    regressedCount: toIntNonNeg(raw.regressedCount, 0),
    eloTimeClass:
      typeof raw.eloTimeClass === 'string' && raw.eloTimeClass.trim().length > 0
        ? raw.eloTimeClass.trim().toLowerCase()
        : null,
    kpis: {
      eloDelta: normalizeKpi(rawKpis.eloDelta, true),
      winRate: normalizeKpi(rawKpis.winRate, true),
      clockMid11to20: normalizeKpi(rawKpis.clockMid11to20, false),
      castleRate: normalizeKpi(rawKpis.castleRate, true),
      lowTimeLoss: normalizeKpi(rawKpis.lowTimeLoss, false),
      whiteWin: normalizeKpi(rawKpis.whiteWin, true),
      blackWin: normalizeKpi(rawKpis.blackWin, true),
      diamondAccuracy: normalizeKpi(rawKpis.diamondAccuracy, true),
    },
    colorDipAlert,
  };
}

function toFiniteNonNeg(value, fallback = 0) {
  const num = Number(value);
  return Number.isFinite(num) && num >= 0 ? num : fallback;
}

function toIntNonNeg(value, fallback = 0) {
  return Math.trunc(toFiniteNonNeg(value, fallback));
}

function toPct(value, fallback = 0) {
  return Math.max(0, Math.min(100, Math.round(toFiniteNonNeg(value, fallback))));
}

function formatSeconds(sec) {
  const val = toFiniteNonNeg(sec, 0);
  if (val > 0 && val < 10) return Number(val.toFixed(1));
  return Math.round(val);
}

function tOptional(t, key, fallback, params) {
  const resolved = t(key, params);
  if (
    typeof resolved === 'string' &&
    resolved.length > 0 &&
    resolved !== key &&
    !resolved.startsWith('[missing:')
  ) {
    return resolved;
  }
  return fallback;
}

function resolveErrorText(errorCode, t) {
  if (!errorCode) return null;
  const normalized = String(errorCode).trim().toLowerCase();
  if (!normalized) return null;
  if (normalized === 'not_found' || normalized === 'player_not_found' || normalized === '404') {
    return t('chesscom.error_not_found');
  }
  return t('chesscom.error_network');
}

function normalizeOpeningRow(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const openingName = String(raw.openingName ?? raw.name ?? '').trim();
  if (!openingName) return null;
  const games = toIntNonNeg(raw.games, 0);
  const wins = toIntNonNeg(raw.wins, 0);
  const draws = toIntNonNeg(raw.draws, 0);
  const losses = toIntNonNeg(raw.losses, 0);
  const computedWinPct = games > 0 ? Math.round((wins / games) * 100) : 0;
  const winPct = toPct(raw.winPct ?? raw.winRate, computedWinPct);
  const courseId =
    typeof raw.recommendedCourseId === 'string' && raw.recommendedCourseId.trim().length > 0
      ? raw.recommendedCourseId.trim()
      : null;

  return {
    openingName,
    games,
    wins,
    draws,
    losses,
    winPct,
    recommendedCourseId: courseId,
  };
}

function normalizeBlunderSummary(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const missedMates = toIntNonNeg(raw.missedMates, 0);
  const hangingPieces = toIntNonNeg(raw.hangingPieces, 0);
  const tacticalDrops = toIntNonNeg(raw.tacticalDrops, 0);
  const total =
    raw.total !== undefined && raw.total !== null
      ? toIntNonNeg(raw.total, 0)
      : missedMates + hangingPieces + tacticalDrops;
  return {
    total,
    missedMates,
    hangingPieces,
    tacticalDrops,
  };
}

function normalizeProgress(raw) {
  if (!raw || typeof raw !== 'object') return null;
  return {
    current: toIntNonNeg(raw.current, 0),
    total: toIntNonNeg(raw.total, 0),
  };
}

function normalizeReport(raw) {
  if (!raw || typeof raw !== 'object') return null;

  const gamesAnalyzed = toIntNonNeg(raw.gamesAnalyzed ?? raw.totalGames, 0);
  const monthsAnalyzed = toIntNonNeg(
    raw.monthsAnalyzed ?? raw.monthsFetched ?? raw.archivesFetched ?? raw.months,
    0
  );
  const wins = toIntNonNeg(raw.wins, 0);
  const draws = toIntNonNeg(raw.draws, 0);
  const losses = toIntNonNeg(raw.losses, 0);
  const computedWinPct = gamesAnalyzed > 0 ? Math.round((wins / gamesAnalyzed) * 100) : 0;
  const winPct = toPct(raw.winPct ?? raw.winRate, computedWinPct);

  const timeoutLosses = toIntNonNeg(raw.timeoutLosses ?? raw.timeTrouble?.timeoutLosses, 0);
  const computedTimeoutPct = losses > 0 ? Math.round((timeoutLosses / losses) * 100) : 0;
  const timeoutLossPct = toPct(
    raw.timeoutLossPct ?? raw.timeTrouble?.timeoutLossPct,
    computedTimeoutPct
  );

  // Side breakdown (White vs Black)
  const rawWhite = raw.sides?.white ?? raw.bySide?.white ?? raw.white ?? raw.whiteStats ?? {};
  const rawBlack = raw.sides?.black ?? raw.bySide?.black ?? raw.black ?? raw.blackStats ?? {};
  const whiteGames = toIntNonNeg(rawWhite.games, 0);
  const whiteWins = toIntNonNeg(rawWhite.wins, 0);
  const blackGames = toIntNonNeg(rawBlack.games, 0);
  const blackWins = toIntNonNeg(rawBlack.wins, 0);
  const whiteWinPct = toPct(
    rawWhite.winPct ?? rawWhite.winRate ?? raw.whiteWinPct,
    whiteGames > 0 ? Math.round((whiteWins / whiteGames) * 100) : 0
  );
  const blackWinPct = toPct(
    rawBlack.winPct ?? rawBlack.winRate ?? raw.blackWinPct,
    blackGames > 0 ? Math.round((blackWins / blackGames) * 100) : 0
  );

  // Clock burn metrics (seconds + V3.5 % normalized share & mixed TC indicator)
  const rawClock = raw.clockBurn && typeof raw.clockBurn === 'object' ? raw.clockBurn : {};
  const rawTimeTrouble =
    raw.timeTrouble && typeof raw.timeTrouble === 'object' ? raw.timeTrouble : {};
  const rawP1Pct = toFiniteOrNull(rawClock.moves1to10AvgPct);
  const rawP2Pct = toFiniteOrNull(rawClock.moves11to20AvgPct);
  const rawP3Pct = toFiniteOrNull(rawClock.moves21to30AvgPct);
  const clockBurn = {
    gamesWithClocks: toIntNonNeg(rawClock.gamesWithClocks, 0),
    moves1to10AvgSec: toFiniteNonNeg(
      rawClock.moves1to10AvgSec ?? rawClock.openingAvgSec,
      0
    ),
    moves11to20AvgSec: toFiniteNonNeg(
      rawClock.moves11to20AvgSec ?? rawClock.earlyMidAvgSec,
      0
    ),
    moves21to30AvgSec: toFiniteNonNeg(
      rawClock.moves21to30AvgSec ?? rawClock.lateMidAvgSec,
      0
    ),
    moves1to10AvgPct: rawP1Pct !== null ? toPct(rawP1Pct, 0) : null,
    moves11to20AvgPct: rawP2Pct !== null ? toPct(rawP2Pct, 0) : null,
    moves21to30AvgPct: rawP3Pct !== null ? toPct(rawP3Pct, 0) : null,
    mixedTimeControls: Boolean(rawClock.mixedTimeControls),
  };

  const timeTrouble = {
    lowTimeLosses: toIntNonNeg(
      rawTimeTrouble.lowTimeLosses ?? rawClock.lowTimeLosses,
      0
    ),
    lowTimeLossPct: toPct(
      rawTimeTrouble.lowTimeLossPct ?? rawClock.lowTimeLossPct ?? raw.lowTimeLossPct,
      0
    ),
  };

  // Loss phase breakdown
  const rawPhase =
    (raw.lossPhase && typeof raw.lossPhase === 'object' && raw.lossPhase) ||
    (raw.lossPhases && typeof raw.lossPhases === 'object' && raw.lossPhases) ||
    (raw.phases && typeof raw.phases === 'object' && raw.phases) ||
    {};
  const lossPhase = {
    opening: toIntNonNeg(rawPhase.opening ?? rawPhase.moves1to10, 0),
    earlyMid: toIntNonNeg(
      rawPhase.earlyMid ?? rawPhase.earlyMiddlegame ?? rawPhase.moves11to20,
      0
    ),
    lateMid: toIntNonNeg(
      rawPhase.lateMid ?? rawPhase.lateMiddlegame ?? rawPhase.moves21to32,
      0
    ),
    endgame: toIntNonNeg(
      rawPhase.endgame ?? rawPhase.moves33Plus ?? rawPhase.moves33plus,
      0
    ),
  };

  // Castling hygiene
  const rawCast = raw.castling && typeof raw.castling === 'object' ? raw.castling : {};
  const eligibleGames = toIntNonNeg(rawCast.eligibleGames ?? rawCast.totalGames, 0);
  const castledGames = toIntNonNeg(rawCast.castledGames, 0);
  const notCastledGames = toIntNonNeg(
    rawCast.notCastledGames ?? rawCast.uncastledGames,
    Math.max(0, eligibleGames - castledGames)
  );
  const castleRatePct = toPct(
    rawCast.castleRatePct ?? rawCast.castleRate,
    eligibleGames > 0 ? Math.round((castledGames / eligibleGames) * 100) : 0
  );
  const rawAvgMove = rawCast.avgCastleMove;
  const avgCastleMove =
    rawAvgMove !== null && rawAvgMove !== undefined && Number.isFinite(Number(rawAvgMove))
      ? Number(Number(rawAvgMove).toFixed(1))
      : null;
  const winRateCastledPct = toPct(
    rawCast.winRateCastledPct ?? rawCast.castledWinPct ?? rawCast.castledWinRate,
    0
  );
  const winRateNotCastledPct = toPct(
    rawCast.winRateNotCastledPct ?? rawCast.uncastledWinPct ?? rawCast.uncastledWinRate,
    0
  );

  // Openings (White & Black)
  let rawWhiteOpenings =
    raw.topWhiteOpenings ??
    raw.whiteOpenings ??
    raw.openingsWhite ??
    raw.openings?.white ??
    raw.topOpenings?.white ??
    null;
  let rawBlackOpenings =
    raw.topBlackOpenings ??
    raw.blackOpenings ??
    raw.openingsBlack ??
    raw.openings?.black ??
    raw.topOpenings?.black ??
    null;

  if (!Array.isArray(rawWhiteOpenings) && !Array.isArray(rawBlackOpenings) && Array.isArray(raw.openings)) {
    rawWhiteOpenings = raw.openings.filter((o) => String(o?.side || '').toLowerCase() === 'white');
    rawBlackOpenings = raw.openings.filter((o) => String(o?.side || '').toLowerCase() === 'black');
  }

  const whiteOpenings = (Array.isArray(rawWhiteOpenings) ? rawWhiteOpenings : [])
    .map(normalizeOpeningRow)
    .filter(Boolean)
    .slice(0, 5);
  const blackOpenings = (Array.isArray(rawBlackOpenings) ? rawBlackOpenings : [])
    .map(normalizeOpeningRow)
    .filter(Boolean)
    .slice(0, 5);

  // Diagnostics
  const diagnostics = (Array.isArray(raw.diagnostics) ? raw.diagnostics : [])
    .filter((d) => d && typeof d === 'object' && typeof d.titleKey === 'string')
    .map((d) => {
      const parsedRank = toFiniteOrNull(d.priorityRank);
      const parsedScore = toFiniteOrNull(d.priorityScore);
      return {
        ruleId: String(d.ruleId ?? ''),
        category:
          typeof d.category === 'string' && d.category.trim().length > 0
            ? d.category.trim()
            : null,
        severity: normalizeSeverity(d.severity),
        priorityScore: parsedScore !== null ? Math.round(parsedScore) : null,
        priorityRank:
          parsedRank !== null && parsedRank > 0 ? Math.trunc(parsedRank) : null,
        titleKey: d.titleKey,
        bodyKey: typeof d.bodyKey === 'string' ? d.bodyKey : '',
        actionKey: typeof d.actionKey === 'string' ? d.actionKey : '',
        offAppKey:
          typeof d.offAppKey === 'string' && d.offAppKey.trim().length > 0
            ? d.offAppKey.trim()
            : '',
        targetType: typeof d.targetType === 'string' ? d.targetType : 'course',
        targetId: typeof d.targetId === 'string' ? d.targetId : '',
        params: d.params && typeof d.params === 'object' ? d.params : {},
      };
    });

  // Dynamic Weekly Routine (V3.5 — top-3 personalized steps)
  const weeklyRoutine = (Array.isArray(raw.weeklyRoutine) ? raw.weeklyRoutine : [])
    .filter((s) => s && typeof s === 'object' && typeof s.titleKey === 'string')
    .slice(0, 3)
    .map((s, idx) => ({
      step: toIntNonNeg(s.step ?? idx + 1, idx + 1) || idx + 1,
      ruleId: typeof s.ruleId === 'string' ? s.ruleId : '',
      category:
        typeof s.category === 'string' && s.category.trim().length > 0
          ? s.category.trim()
          : null,
      titleKey: s.titleKey,
      bodyKey: typeof s.bodyKey === 'string' ? s.bodyKey : '',
      offAppKey:
        typeof s.offAppKey === 'string' && s.offAppKey.trim().length > 0
          ? s.offAppKey.trim()
          : '',
      actionKey: typeof s.actionKey === 'string' ? s.actionKey : '',
      targetType: typeof s.targetType === 'string' ? s.targetType : 'course',
      targetId: typeof s.targetId === 'string' ? s.targetId : '',
      params: s.params && typeof s.params === 'object' ? s.params : {},
    }));

  const rawDiamond =
    raw.diamondAccuracy && typeof raw.diamondAccuracy === 'object' ? raw.diamondAccuracy : null;
  const diamondAccuracy = {
    avg: rawDiamond ? formatPctOneDecimal(rawDiamond.avg) : null,
    count: rawDiamond ? toIntNonNeg(rawDiamond.count, 0) : 0,
    whiteAvg: rawDiamond ? formatPctOneDecimal(rawDiamond.whiteAvg) : null,
    blackAvg: rawDiamond ? formatPctOneDecimal(rawDiamond.blackAvg) : null,
  };

  return {
    gamesAnalyzed,
    monthsAnalyzed,
    wins,
    draws,
    losses,
    winPct,
    diamondAccuracy,
    timeoutLosses,
    timeoutLossPct,
    whiteGames,
    whiteWinPct,
    blackGames,
    blackWinPct,
    clockBurn,
    timeTrouble,
    lossPhase,
    castling: {
      eligibleGames,
      castledGames,
      notCastledGames,
      castleRatePct,
      avgCastleMove,
      winRateCastledPct,
      winRateNotCastledPct,
    },
    whiteOpenings,
    blackOpenings,
    diagnostics,
    weeklyRoutine,
  };
}

/**
 * Create the V3.5 Full-History Chess.com Career Analyzer & 360° Weakness Dashboard (`CN-072`, `CN-076`, `CN-080`).
 *
 * @param {object} [options]
 * @param {HTMLElement} [options.container]
 * @param {(key: string, params?: Record<string, string | number>) => string} [options.t]
 * @param {string} [options.username='']
 * @param {boolean} [options.analyzing=false]
 * @param {{ current: number, total: number } | null} [options.progress=null]
 * @param {'not_found' | 'network' | null} [options.errorCode=null]
 * @param {'all' | 'blitz' | 'rapid'} [options.timeFilter='all']
 * @param {'full' | 'last20'} [options.scopeFilter='full']
 * @param {object | null} [options.report=null]
 * @param {object | null} [options.progression=null]
 * @param {() => void} [options.onScanBlunders]
 * @param {boolean} [options.scanningBlunders=false]
 * @param {{ current: number, total: number } | null} [options.scanProgress=null]
 * @param {{ total: number, missedMates: number, hangingPieces: number, tacticalDrops: number } | null} [options.blunderSummary=null]
 * @param {string} [options.assetBasePath='./']
 * @param {Record<string, string>} [options.assets]
 * @param {() => void} [options.onBack]
 * @param {(username: string) => void} [options.onAnalyze]
 * @param {(filter: 'all' | 'blitz' | 'rapid') => void} [options.onTimeFilterChange]
 * @param {(scope: 'full' | 'last20') => void} [options.onScopeFilterChange]
 * @param {(target: { targetType: string, targetId: string }) => void} [options.onSelectTarget]
 * @param {boolean} [options.embedded=false]
 */
export function createCareerAnalyzerView(options = {}) {
  const initialUsername = typeof options.username === 'string' ? options.username.trim() : '';

  const state = {
    t: typeof options.t === 'function' ? options.t : defaultT,
    embedded: Boolean(options.embedded),
    username: initialUsername,
    usernameDraft: initialUsername,
    analyzing: Boolean(options.analyzing),
    progress: normalizeProgress(options.progress),
    errorCode:
      typeof options.errorCode === 'string' && options.errorCode.trim().length > 0
        ? options.errorCode.trim()
        : null,
    timeFilter: normalizeTimeFilter(options.timeFilter),
    scopeFilter: normalizeScopeFilter(options.scopeFilter),
    report: normalizeReport(options.report),
    progression: normalizeProgression(options.progression),
    onScanBlunders: typeof options.onScanBlunders === 'function' ? options.onScanBlunders : null,
    scanningBlunders: Boolean(options.scanningBlunders),
    scanProgress: normalizeProgress(options.scanProgress),
    blunderSummary: normalizeBlunderSummary(options.blunderSummary),
    assetBasePath: options.assetBasePath ?? './',
    assets: options.assets ?? {},
    onBack: typeof options.onBack === 'function' ? options.onBack : () => {},
    onAnalyze: typeof options.onAnalyze === 'function' ? options.onAnalyze : () => {},
    onTimeFilterChange:
      typeof options.onTimeFilterChange === 'function' ? options.onTimeFilterChange : () => {},
    onScopeFilterChange:
      typeof options.onScopeFilterChange === 'function' ? options.onScopeFilterChange : () => {},
    onSelectTarget:
      typeof options.onSelectTarget === 'function' ? options.onSelectTarget : () => {},
  };

  const root = createEl('section', {
    className: 'cn-analyzer',
  });

  function assetUrl(filename) {
    return resolveAsset(filename, state.assetBasePath, state.assets);
  }

  function selectFilter(filterId, focusAfter) {
    const normalized = normalizeTimeFilter(filterId);
    if (state.timeFilter !== normalized) {
      state.timeFilter = normalized;
      state.onTimeFilterChange(normalized);
      render();
    }
    if (focusAfter) {
      const next = root.querySelector(
        `.cn-analyzer__filter-pill[data-time-filter="${normalized}"]`
      );
      if (next) next.focus();
    }
  }

  function selectScope(scopeId, focusAfter) {
    const normalized = normalizeScopeFilter(scopeId);
    if (state.scopeFilter !== normalized) {
      state.scopeFilter = normalized;
      state.onScopeFilterChange(normalized);
      render();
    }
    if (focusAfter) {
      const next = root.querySelector(
        `.cn-analyzer__scope-pill[data-scope-filter="${normalized}"]`
      );
      if (next) next.focus();
    }
  }

  function buildHeaderAndSearch(t) {
    const topRowChildren = [];

    if (!state.embedded) {
      topRowChildren.push(
        createEl(
          'button',
          {
            type: 'button',
            className: 'cn-analyzer__back-btn',
            on: { click: () => state.onBack() },
          },
          [
            createEl('span', {
              className: 'cn-analyzer__back-arrow',
              attrs: { 'aria-hidden': 'true' },
              text: '←',
            }),
            createEl('span', { text: t('analyzer.back') }),
          ]
        )
      );
    }

    if (state.username) {
      topRowChildren.push(
        createEl('span', {
          className: 'cn-analyzer__user-pill',
          text: `@${state.username}`,
        })
      );
    }

    const inputEl = createEl('input', {
      type: 'text',
      className: 'cn-analyzer__input',
      value: state.usernameDraft,
      disabled: state.analyzing,
      attrs: {
        placeholder: t('chesscom.username_placeholder'),
        'aria-label': tOptional(
          t,
          'analyzer.username_label',
          t('chesscom.username_placeholder')
        ),
        autocomplete: 'username',
        autocapitalize: 'none',
        spellcheck: 'false',
      },
      on: {
        input: (event) => {
          state.usernameDraft = event.target.value;
        },
      },
    });

    const prog = state.progress ?? { current: 0, total: 0 };
    const ctaText = state.analyzing
      ? prog.total > 0
        ? t('analyzer.analyzing_progress', { current: prog.current, total: prog.total })
        : t('chesscom.syncing')
      : t('analyzer.analyze_cta');

    const submitBtn = createEl('button', {
      type: 'submit',
      className: `cn-analyzer__submit-btn${state.analyzing ? ' is-analyzing' : ''}`,
      disabled: state.analyzing,
      text: ctaText,
    });

    const searchForm = createEl(
      'form',
      {
        className: 'cn-analyzer__search-form',
        on: {
          submit: (event) => {
            event.preventDefault();
            if (state.analyzing) return;
            const trimmed = String(inputEl.value ?? '').trim();
            if (!trimmed) {
              inputEl.focus();
              return;
            }
            state.usernameDraft = trimmed;
            state.onAnalyze(trimmed);
          },
        },
      },
      [inputEl, submitBtn]
    );

    const headerChildren = [];
    if (topRowChildren.length > 0) {
      headerChildren.push(createEl('div', { className: 'cn-analyzer__top-row' }, topRowChildren));
    }
    headerChildren.push(
      createEl('div', { className: 'cn-analyzer__heading' }, [
        createEl('h1', { className: 'cn-analyzer__title', text: t('analyzer.title') }),
        createEl('p', { className: 'cn-analyzer__subtitle', text: t('analyzer.subtitle') }),
      ]),
      searchForm
    );

    if (state.analyzing) {
      const pct =
        prog.total > 0
          ? Math.min(100, Math.max(6, Math.round((prog.current / prog.total) * 100)))
          : 28;
      headerChildren.push(
        createEl(
          'div',
          {
            className: 'cn-analyzer__progress-track',
            attrs: {
              role: 'progressbar',
              'aria-valuemin': '0',
              'aria-valuemax': String(prog.total || 100),
              'aria-valuenow': String(prog.total > 0 ? prog.current : pct),
              'aria-label': ctaText,
            },
          },
          [
            createEl('span', {
              className: `cn-analyzer__progress-fill${prog.total === 0 ? ' is-indeterminate' : ''}`,
              style: { width: `${pct}%` },
            }),
          ]
        )
      );
    }

    const errorText = resolveErrorText(state.errorCode, t);
    if (errorText) {
      headerChildren.push(
        createEl('p', {
          className: 'cn-analyzer__error',
          attrs: { role: 'alert' },
          text: errorText,
        })
      );
    }

    return createEl('header', { className: 'cn-analyzer__hero' }, headerChildren);
  }

  function buildTimeFilterTabs(t) {
    const pills = ANALYZER_TIME_FILTERS.map((filterId, index) => {
      const active = state.timeFilter === filterId;
      return createEl('button', {
        type: 'button',
        id: `cn-analyzer-tab-${filterId}`,
        className: `cn-analyzer__filter-pill${active ? ' is-active' : ''}`,
        dataset: { timeFilter: filterId },
        attrs: {
          role: 'tab',
          'aria-selected': String(active),
          'aria-controls': 'cn-analyzer-panel',
          tabindex: active ? '0' : '-1',
        },
        text: t(`analyzer.filters.${filterId}`),
        on: {
          click: () => selectFilter(filterId, false),
          keydown: (event) => {
            let nextIndex = -1;
            if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
              nextIndex =
                (index - 1 + ANALYZER_TIME_FILTERS.length) % ANALYZER_TIME_FILTERS.length;
            } else if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
              nextIndex = (index + 1) % ANALYZER_TIME_FILTERS.length;
            } else if (event.key === 'Home') {
              nextIndex = 0;
            } else if (event.key === 'End') {
              nextIndex = ANALYZER_TIME_FILTERS.length - 1;
            }
            if (nextIndex !== -1) {
              event.preventDefault();
              selectFilter(ANALYZER_TIME_FILTERS[nextIndex], true);
            }
          },
        },
      });
    });

    return createEl(
      'div',
      {
        className: 'cn-analyzer__filters',
        attrs: {
          role: 'tablist',
          'aria-label': t('analyzer.title'),
        },
      },
      pills
    );
  }

  function buildScopeFilterTabs(t) {
    const pills = ANALYZER_SCOPE_FILTERS.map((scopeId, index) => {
      const active = state.scopeFilter === scopeId;
      return createEl('button', {
        type: 'button',
        id: `cn-analyzer-scope-${scopeId}`,
        className: `cn-analyzer__scope-pill${active ? ' is-active' : ''}`,
        dataset: { scopeFilter: scopeId },
        attrs: {
          role: 'tab',
          'aria-selected': String(active),
          'aria-controls': 'cn-analyzer-panel',
          tabindex: active ? '0' : '-1',
        },
        text: t(`analyzer.scope.${scopeId}`),
        on: {
          click: () => selectScope(scopeId, false),
          keydown: (event) => {
            let nextIndex = -1;
            if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
              nextIndex =
                (index - 1 + ANALYZER_SCOPE_FILTERS.length) % ANALYZER_SCOPE_FILTERS.length;
            } else if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
              nextIndex = (index + 1) % ANALYZER_SCOPE_FILTERS.length;
            } else if (event.key === 'Home') {
              nextIndex = 0;
            } else if (event.key === 'End') {
              nextIndex = ANALYZER_SCOPE_FILTERS.length - 1;
            }
            if (nextIndex !== -1) {
              event.preventDefault();
              selectScope(ANALYZER_SCOPE_FILTERS[nextIndex], true);
            }
          },
        },
      });
    });

    return createEl(
      'div',
      {
        className: 'cn-analyzer__scope-tabs',
        attrs: {
          role: 'tablist',
          'aria-label': t('analyzer.scope.full'),
        },
      },
      pills
    );
  }

  function buildProgressionCard(t, prog) {
    if (!prog) return null;

    if (!prog.hasBaseline || prog.verdict === 'insufficient_baseline') {
      return createEl(
        'article',
        {
          className: 'cn-analyzer__card cn-analyzer__progression is-insufficient',
          dataset: { verdict: 'insufficient_baseline' },
        },
        [
          createEl('div', { className: 'cn-analyzer__prog-notice' }, [
            createEl('span', {
              className: 'cn-analyzer__prog-notice-icon',
              attrs: { 'aria-hidden': 'true' },
              text: '📈',
            }),
            createEl('div', { className: 'cn-analyzer__prog-notice-copy' }, [
              createEl('h2', {
                className: 'cn-analyzer__prog-notice-title',
                text: t('analyzer.progression.section_title'),
              }),
              createEl('p', {
                className: 'cn-analyzer__prog-notice-body',
                text: t('analyzer.progression.insufficient_baseline', {
                  needed: prog.gamesNeededForBaseline,
                }),
              }),
            ]),
          ]),
        ]
      );
    }

    const verdict = prog.verdict;
    const verdictIcon = VERDICT_ICONS[verdict] ?? '🎯';

    const verdictBanner = createEl(
      'div',
      {
        className: `cn-analyzer__verdict is-verdict-${verdict}`,
        dataset: { verdict },
      },
      [
        createEl('span', {
          className: 'cn-analyzer__verdict-icon',
          attrs: { 'aria-hidden': 'true' },
          text: verdictIcon,
        }),
        createEl('div', { className: 'cn-analyzer__verdict-copy' }, [
          createEl('h3', {
            className: 'cn-analyzer__verdict-title',
            text: t(`analyzer.progression.verdict.${verdict}_title`),
          }),
          createEl('p', {
            className: 'cn-analyzer__verdict-body',
            text: t(`analyzer.progression.verdict.${verdict}_body`, {
              improvedCount: prog.improvedCount,
              regressedCount: prog.regressedCount,
              recentCount: prog.recentGamesCount,
            }),
          }),
        ]),
      ]
    );

    const statusBadgeText = (status, deltaText) => {
      const arrow = KPI_STATUS_ARROWS[status] ?? '—';
      if (status === 'na' || !deltaText) return '—';
      return `${arrow} ${deltaText}`;
    };

    const statusLabelFor = (status) => {
      if (status === 'improved') return t('analyzer.progression.status_improved');
      if (status === 'regressed') return t('analyzer.progression.status_regressed');
      if (status === 'steady') return t('analyzer.progression.status_steady');
      return '';
    };

    const buildStandardKpiTile = ({ id, labelKey, valueText, deltaText, status, subText }) => {
      const srStatus = statusLabelFor(status);
      const tileChildren = [
        createEl('span', {
          className: 'cn-analyzer__kpi-label',
          text: t(labelKey),
        }),
        createEl('span', {
          className: 'cn-analyzer__kpi-value',
          text: valueText,
        }),
        createEl('span', {
          className: `cn-analyzer__kpi-delta is-${status}`,
          attrs: srStatus ? { 'aria-label': `${srStatus} ${deltaText ?? ''}`.trim() } : {},
          text: statusBadgeText(status, deltaText),
        }),
      ];

      if (subText) {
        tileChildren.push(
          createEl('span', {
            className: 'cn-analyzer__kpi-sub',
            text: subText,
          })
        );
      }

      return createEl(
        'div',
        {
          className: `cn-analyzer__kpi-tile is-${status}`,
          dataset: { kpi: id, status },
        },
        tileChildren
      );
    };

    const k = prog.kpis;
    const eloDeltaStr = formatSignedInt(k.eloDelta.delta);
    const eloSub =
      k.eloDelta.baseline !== null && k.eloDelta.recent !== null
        ? `${Math.round(k.eloDelta.baseline)} → ${Math.round(k.eloDelta.recent)}`
        : null;

    const winRateDelta = formatSignedInt(k.winRate.delta);
    const clockMidDelta = formatSignedSeconds(k.clockMid11to20.delta);
    const castleDelta = formatSignedInt(k.castleRate.delta);
    const lowTimeDelta = formatSignedInt(k.lowTimeLoss.delta);

    const buildColorMiniRow = (side, kpiObj, labelKey) => {
      const valStr = kpiObj.recent !== null ? `${Math.round(kpiObj.recent)}%` : '—';
      const deltaSigned = formatSignedInt(kpiObj.delta);
      const deltaStr = deltaSigned !== null ? `${deltaSigned}%` : null;
      const badge = statusBadgeText(kpiObj.status, deltaStr);
      const ariaTitle = `${t(labelKey)}: ${valStr}${deltaStr ? ` (${deltaStr})` : ''}`;

      return createEl(
        'div',
        {
          className: 'cn-analyzer__kpi-color-row',
          dataset: { side, status: kpiObj.status },
          attrs: { title: ariaTitle, 'aria-label': ariaTitle },
        },
        [
          createEl('span', {
            className: 'cn-analyzer__kpi-color-main',
          }, [
            createEl('span', {
              className: `cn-analyzer__kpi-side-icon is-${side}`,
              attrs: { 'aria-hidden': 'true' },
              text: side === 'white' ? '♔' : '♚',
            }),
            createEl('span', {
              className: 'cn-analyzer__kpi-color-val',
              text: valStr,
            }),
          ]),
          createEl('span', {
            className: `cn-analyzer__kpi-delta is-${kpiObj.status} is-compact`,
            text: badge,
          }),
        ]
      );
    };

    const colorSplitTile = createEl(
      'div',
      {
        className: 'cn-analyzer__kpi-tile is-color-split',
        dataset: { kpi: 'color_split' },
      },
      [
        createEl('span', {
          className: 'cn-analyzer__kpi-label',
          text: t('analyzer.categories.color'),
        }),
        createEl('div', { className: 'cn-analyzer__kpi-color-rows' }, [
          buildColorMiniRow('white', k.whiteWin, 'analyzer.progression.kpi.white_win'),
          buildColorMiniRow('black', k.blackWin, 'analyzer.progression.kpi.black_win'),
        ]),
      ]
    );

    const kpiTiles = [
      buildStandardKpiTile({
        id: 'elo_delta',
        labelKey: 'analyzer.progression.kpi.elo_delta',
        valueText: eloDeltaStr ?? '—',
        deltaText: statusLabelFor(k.eloDelta.status) || eloDeltaStr,
        status: k.eloDelta.status,
        subText: eloSub,
      }),
      buildStandardKpiTile({
        id: 'win_rate',
        labelKey: 'analyzer.progression.kpi.win_rate',
        valueText: k.winRate.recent !== null ? `${Math.round(k.winRate.recent)}%` : '—',
        deltaText: winRateDelta !== null ? `${winRateDelta}%` : null,
        status: k.winRate.status,
      }),
      buildStandardKpiTile({
        id: 'clock_mid',
        labelKey: 'analyzer.progression.kpi.clock_mid',
        valueText:
          k.clockMid11to20.recent !== null ? `${formatSeconds(k.clockMid11to20.recent)}s` : '—',
        deltaText: clockMidDelta,
        status: k.clockMid11to20.status,
      }),
      buildStandardKpiTile({
        id: 'castle_rate',
        labelKey: 'analyzer.progression.kpi.castle_rate',
        valueText: k.castleRate.recent !== null ? `${Math.round(k.castleRate.recent)}%` : '—',
        deltaText: castleDelta !== null ? `${castleDelta}%` : null,
        status: k.castleRate.status,
      }),
      buildStandardKpiTile({
        id: 'low_time_loss',
        labelKey: 'analyzer.progression.kpi.low_time_loss',
        valueText: k.lowTimeLoss.recent !== null ? `${Math.round(k.lowTimeLoss.recent)}%` : '—',
        deltaText: lowTimeDelta !== null ? `${lowTimeDelta}%` : null,
        status: k.lowTimeLoss.status,
      }),
      colorSplitTile,
    ];

    if (
      k.diamondAccuracy &&
      (k.diamondAccuracy.recent !== null || k.diamondAccuracy.delta !== null)
    ) {
      const diamondVal = formatPctOneDecimal(k.diamondAccuracy.recent);
      kpiTiles.push(
        buildStandardKpiTile({
          id: 'diamond_accuracy',
          labelKey: 'analyzer.progress_kpi_diamond',
          valueText: diamondVal !== null ? `${diamondVal}%` : '—',
          deltaText: formatSignedPctOneDecimal(k.diamondAccuracy.delta),
          status: k.diamondAccuracy.status,
        })
      );
    }

    const kpiGrid = createEl('div', { className: 'cn-analyzer__kpi-grid' }, kpiTiles);

    const cardChildren = [
      createEl('div', { className: 'cn-analyzer__prog-header' }, [
        createEl('h2', {
          className: 'cn-analyzer__card-title',
          text: t('analyzer.progression.section_title'),
        }),
        createEl('p', {
          className: 'cn-analyzer__prog-subtitle',
          text: t('analyzer.progression.subtitle', {
            recentCount: prog.recentGamesCount,
            baselineCount: prog.baselineGamesCount,
          }),
        }),
      ]),
      verdictBanner,
      kpiGrid,
    ];

    if (prog.colorDipAlert) {
      const alert = prog.colorDipAlert;
      const sideLabel = t(
        alert.side === 'white' ? 'analyzer.white_label' : 'analyzer.black_label'
      );
      const otherSideLabel = t(
        alert.otherSide === 'white' ? 'analyzer.white_label' : 'analyzer.black_label'
      );
      cardChildren.push(
        createEl(
          'div',
          {
            className: 'cn-analyzer__color-dip-alert',
            attrs: { role: 'status' },
            dataset: { dipSide: alert.side },
          },
          [
            createEl('span', {
              className: 'cn-analyzer__color-dip-icon',
              attrs: { 'aria-hidden': 'true' },
              text: '⚡',
            }),
            createEl('p', {
              className: 'cn-analyzer__color-dip-text',
              text: t('analyzer.progression.color_dip_alert', {
                side: sideLabel,
                delta: formatSignedInt(alert.delta) ?? String(alert.delta),
                otherSide: otherSideLabel,
                otherDelta: formatSignedInt(alert.otherDelta) ?? String(alert.otherDelta),
              }),
            }),
          ]
        )
      );
    }

    return createEl(
      'article',
      {
        className: `cn-analyzer__card cn-analyzer__progression is-verdict-${verdict}`,
        dataset: { verdict },
      },
      cardChildren
    );
  }

  function buildEmptyState(t, isFilteredEmpty) {
    return createEl(
      'article',
      {
        className: `cn-analyzer__empty-card${isFilteredEmpty ? ' is-filtered' : ''}`,
        dataset: { emptyState: isFilteredEmpty ? 'filtered' : 'initial' },
      },
      [
        createEl('span', {
          className: 'cn-analyzer__empty-icon',
          attrs: { 'aria-hidden': 'true' },
          text: isFilteredEmpty ? '🔎' : '📊',
        }),
        createEl('p', {
          className: 'cn-analyzer__empty-text',
          text: isFilteredEmpty ? t('analyzer.no_games_filter') : t('analyzer.empty_prompt'),
        }),
      ]
    );
  }

  function buildOverviewBanner(t, r) {
    const total = Math.max(1, r.wins + r.draws + r.losses);
    const winShare = (r.wins / total) * 100;
    const drawShare = (r.draws / total) * 100;
    const lossShare = (r.losses / total) * 100;

    const gamesSummary = t('analyzer.summary_games', {
      count: r.gamesAnalyzed,
      games: r.gamesAnalyzed,
      winRate: r.winPct,
      winPct: r.winPct,
      months: r.monthsAnalyzed,
    });
    const recordSummary = t('analyzer.summary_record', {
      wins: r.wins,
      draws: r.draws,
      losses: r.losses,
      winPct: r.winPct,
      winRate: r.winPct,
    });
    const sidesSummary = t('analyzer.summary_sides', {
      whitePct: r.whiteWinPct,
      blackPct: r.blackWinPct,
      whiteWinPct: r.whiteWinPct,
      blackWinPct: r.blackWinPct,
      whiteGames: r.whiteGames,
      blackGames: r.blackGames,
    });

    const wdlSegments = [];
    if (winShare > 0) {
      wdlSegments.push(
        createEl('span', {
          className: 'cn-analyzer__wdl-seg is-win',
          style: { width: `${winShare.toFixed(1)}%` },
        })
      );
    }
    if (drawShare > 0) {
      wdlSegments.push(
        createEl('span', {
          className: 'cn-analyzer__wdl-seg is-draw',
          style: { width: `${drawShare.toFixed(1)}%` },
        })
      );
    }
    if (lossShare > 0) {
      wdlSegments.push(
        createEl('span', {
          className: 'cn-analyzer__wdl-seg is-loss',
          style: { width: `${lossShare.toFixed(1)}%` },
        })
      );
    }

    const overviewChildren = [
      createEl('div', { className: 'cn-analyzer__overview-top' }, [
        createEl('span', { className: 'cn-analyzer__overview-games', text: gamesSummary }),
        createEl('span', { className: 'cn-analyzer__overview-winrate', text: `${r.winPct}%` }),
      ]),
      createEl('p', { className: 'cn-analyzer__overview-record', text: recordSummary }),
      createEl(
        'div',
        {
          className: 'cn-analyzer__wdl-bar',
          attrs: { 'aria-hidden': 'true' },
        },
        wdlSegments
      ),
      createEl('p', { className: 'cn-analyzer__overview-sides', text: sidesSummary }),
    ];

    if (r.diamondAccuracy && r.diamondAccuracy.count > 0 && r.diamondAccuracy.avg !== null) {
      overviewChildren.push(
        createEl('span', {
          className: 'cn-analyzer__diamond-chip',
          dataset: { diamondCount: String(r.diamondAccuracy.count) },
          text: t('analyzer.diamond_accuracy_summary', {
            pct: r.diamondAccuracy.avg,
            count: r.diamondAccuracy.count,
          }),
        })
      );
    }

    return createEl('article', { className: 'cn-analyzer__overview' }, overviewChildren);
  }

  function buildBlunderScanCard(t) {
    if (typeof state.onScanBlunders !== 'function') return null;

    const prog = state.scanProgress ?? { current: 0, total: 0 };
    const summary = state.blunderSummary;
    const isScanning = state.scanningBlunders;

    const ctaText = isScanning
      ? t('analyzer.blunder_scan_running', {
          current: prog.current,
          total: prog.total,
        })
      : t('analyzer.blunder_scan_cta');

    const cardChildren = [
      createEl('div', { className: 'cn-analyzer__blunder-head' }, [
        createEl('span', {
          className: 'cn-analyzer__blunder-icon',
          attrs: { 'aria-hidden': 'true' },
          text: '🔍',
        }),
        createEl('h2', {
          className: 'cn-analyzer__card-title',
          text: t('analyzer.blunder_scan_title'),
        }),
      ]),
    ];

    if (!summary && !isScanning) {
      cardChildren.push(
        createEl('p', {
          className: 'cn-analyzer__blunder-empty',
          text: t('analyzer.blunder_scan_empty'),
        })
      );
    }

    if (summary) {
      const motifs = [
        {
          id: 'missed_mates',
          tone: 'coral',
          icon: '♛',
          count: summary.missedMates,
          key: 'analyzer.blunder_motif_mates',
        },
        {
          id: 'hanging_pieces',
          tone: 'gold',
          icon: '⚠️',
          count: summary.hangingPieces,
          key: 'analyzer.blunder_motif_hanging',
        },
        {
          id: 'tactical_drops',
          tone: 'teal',
          icon: '⚡',
          count: summary.tacticalDrops,
          key: 'analyzer.blunder_motif_tactical',
        },
      ];

      const chipNodes = motifs.map((m) => {
        const probe = t(m.key, { count: '__CN_CNT__' });
        const embedsCount = typeof probe === 'string' && probe.includes('__CN_CNT__');
        const chipChildren = embedsCount
          ? [
              createEl('span', {
                className: 'cn-analyzer__motif-icon',
                attrs: { 'aria-hidden': 'true' },
                text: m.icon,
              }),
              createEl('span', {
                className: 'cn-analyzer__motif-label',
                text: t(m.key, { count: m.count }),
              }),
            ]
          : [
              createEl('div', { className: 'cn-analyzer__motif-top' }, [
                createEl('span', {
                  className: 'cn-analyzer__motif-icon',
                  attrs: { 'aria-hidden': 'true' },
                  text: m.icon,
                }),
                createEl('span', {
                  className: 'cn-analyzer__motif-count',
                  text: String(m.count),
                }),
              ]),
              createEl('span', {
                className: 'cn-analyzer__motif-label',
                text: t(m.key, { count: m.count }),
              }),
            ];

        return createEl(
          'div',
          {
            className: `cn-analyzer__motif-chip is-tone-${m.tone}`,
            dataset: { motif: m.id, count: String(m.count) },
          },
          chipChildren
        );
      });

      cardChildren.push(
        createEl('div', { className: 'cn-analyzer__motif-grid' }, chipNodes)
      );

      if (summary.total > 0) {
        cardChildren.push(
          createEl(
            'button',
            {
              type: 'button',
              className: 'cn-analyzer__blunder-review-cta',
              dataset: { targetType: 'tab', targetId: 'review' },
              on: {
                click: () =>
                  state.onSelectTarget({
                    targetType: 'tab',
                    targetId: 'review',
                  }),
              },
            },
            [
              createEl('span', {
                text: t('analyzer.blunder_scan_review_cta', { count: summary.total }),
              }),
              createEl('span', { attrs: { 'aria-hidden': 'true' }, text: '→' }),
            ]
          )
        );
      }
    }

    cardChildren.push(
      createEl('button', {
        type: 'button',
        className: `cn-analyzer__blunder-cta${isScanning ? ' is-scanning' : ''}${
          summary ? ' is-rescan' : ''
        }`,
        disabled: isScanning,
        dataset: { action: 'scan_blunders' },
        text: ctaText,
        on: {
          click: () => {
            if (!state.scanningBlunders && typeof state.onScanBlunders === 'function') {
              state.onScanBlunders();
            }
          },
        },
      })
    );

    if (isScanning) {
      const pct =
        prog.total > 0
          ? Math.min(100, Math.max(6, Math.round((prog.current / prog.total) * 100)))
          : 28;
      cardChildren.push(
        createEl(
          'div',
          {
            className: 'cn-analyzer__progress-track',
            attrs: {
              role: 'progressbar',
              'aria-valuemin': '0',
              'aria-valuemax': String(prog.total || 100),
              'aria-valuenow': String(prog.total > 0 ? prog.current : pct),
              'aria-label': ctaText,
            },
          },
          [
            createEl('span', {
              className: `cn-analyzer__progress-fill${prog.total === 0 ? ' is-indeterminate' : ''}`,
              style: { width: `${pct}%` },
            }),
          ]
        )
      );
    }

    return createEl(
      'article',
      {
        className: `cn-analyzer__card cn-analyzer__blunder-scan${isScanning ? ' is-scanning' : ''}`,
        dataset: {
          scanning: String(isScanning),
          hasSummary: String(Boolean(summary)),
        },
      },
      cardChildren
    );
  }

  function buildDiagnosticsSection(t, r) {
    if (!Array.isArray(r.diagnostics) || r.diagnostics.length === 0) return null;

    const cards = r.diagnostics.map((diag) => {
      const icon = SEVERITY_ICONS[diag.severity] ?? '⚠️';
      const cardChildren = [];

      const badgeNodes = [];
      if (diag.priorityRank !== null) {
        const rankClass =
          diag.priorityRank === 1
            ? 'is-rank-1'
            : diag.priorityRank === 2
              ? 'is-rank-2'
              : 'is-rank-other';
        badgeNodes.push(
          createEl('span', {
            className: `cn-analyzer__priority-badge ${rankClass}`,
            dataset: { priorityRank: String(diag.priorityRank) },
            text: t('analyzer.priority_badge', { rank: diag.priorityRank }),
          })
        );
      } else if (diag.severity === 'positive') {
        badgeNodes.push(
          createEl('span', {
            className: 'cn-analyzer__priority-badge is-strength',
            text: t('analyzer.strength_badge'),
          })
        );
      }

      if (diag.category) {
        badgeNodes.push(
          createEl('span', {
            className: 'cn-analyzer__category-chip',
            dataset: { category: diag.category },
            text: t(`analyzer.categories.${diag.category}`),
          })
        );
      }

      if (badgeNodes.length > 0) {
        cardChildren.push(
          createEl('div', { className: 'cn-analyzer__diag-badges' }, badgeNodes)
        );
      }

      cardChildren.push(
        createEl('div', { className: 'cn-analyzer__diag-head' }, [
          createEl('span', {
            className: 'cn-analyzer__diag-icon',
            attrs: { 'aria-hidden': 'true' },
            text: icon,
          }),
          createEl('h3', {
            className: 'cn-analyzer__diag-title',
            text: t(diag.titleKey, diag.params),
          }),
        ])
      );

      if (diag.bodyKey) {
        cardChildren.push(
          createEl('p', {
            className: 'cn-analyzer__diag-body',
            text: t(diag.bodyKey, diag.params),
          })
        );
      }

      if (diag.actionKey && diag.targetId) {
        cardChildren.push(
          createEl(
            'button',
            {
              type: 'button',
              className: `cn-analyzer__diag-cta is-severity-${diag.severity}`,
              dataset: {
                targetType: diag.targetType,
                targetId: diag.targetId,
              },
              on: {
                click: () =>
                  state.onSelectTarget({
                    targetType: diag.targetType,
                    targetId: diag.targetId,
                  }),
              },
            },
            [
              createEl('span', { text: t(diag.actionKey, diag.params) }),
              createEl('span', { attrs: { 'aria-hidden': 'true' }, text: '→' }),
            ]
          )
        );
      }

      if (diag.offAppKey) {
        cardChildren.push(
          createEl('div', { className: 'cn-analyzer__off-app' }, [
            createEl('div', { className: 'cn-analyzer__off-app-head' }, [
              createEl('span', {
                className: 'cn-analyzer__off-app-icon',
                attrs: { 'aria-hidden': 'true' },
                text: '🏋️',
              }),
              createEl('span', {
                className: 'cn-analyzer__off-app-label',
                text: t('analyzer.off_app_label'),
              }),
            ]),
            createEl('p', {
              className: 'cn-analyzer__off-app-text',
              text: t(diag.offAppKey, diag.params),
            }),
          ])
        );
      }

      const priorityClass = diag.priorityRank === 1 ? ' is-priority-1' : '';
      return createEl(
        'article',
        {
          className: `cn-analyzer__diag-card is-severity-${diag.severity}${priorityClass}`,
          dataset: {
            ruleId: diag.ruleId,
            severity: diag.severity,
            ...(diag.category ? { category: diag.category } : {}),
            ...(diag.priorityRank !== null ? { priorityRank: String(diag.priorityRank) } : {}),
          },
        },
        cardChildren
      );
    });

    return createEl('section', { className: 'cn-analyzer__section is-advice' }, [
      createEl('div', { className: 'cn-analyzer__section-head' }, [
        createEl('img', {
          className: 'cn-analyzer__coach-avatar',
          src: assetUrl('coach_nutty.png'),
          alt: t('mascot.names.coach_squirrel'),
          attrs: { width: '32', height: '32', decoding: 'async' },
        }),
        createEl('h2', {
          className: 'cn-analyzer__section-title',
          text: t('analyzer.section_advice'),
        }),
      ]),
      createEl('div', { className: 'cn-analyzer__diag-list' }, cards),
    ]);
  }

  function buildClockBurnCard(t, r) {
    const cb = r.clockBurn;
    const openingSec = cb.moves1to10AvgSec;
    const earlyMidSec = cb.moves11to20AvgSec;
    const lateMidSec = cb.moves21to30AvgSec;
    const hasPct = cb.moves11to20AvgPct !== null;
    const maxSec = Math.max(1, openingSec, earlyMidSec, lateMidSec);
    const maxPct = hasPct
      ? Math.max(
          1,
          cb.moves1to10AvgPct ?? 0,
          cb.moves11to20AvgPct ?? 0,
          cb.moves21to30AvgPct ?? 0
        )
      : 1;
    const hasSpike =
      (hasPct && cb.moves11to20AvgPct >= 30) ||
      earlyMidSec > 75 ||
      (openingSec > 0 && earlyMidSec > openingSec * 1.7);

    const rows = [
      {
        id: 'opening',
        label: tOptional(t, 'analyzer.clock_opening', 'Opening (1–10)'),
        sec: openingSec,
        pct: hasPct ? cb.moves1to10AvgPct : null,
        tone: 'teal',
      },
      {
        id: 'early_mid',
        label: tOptional(t, 'analyzer.clock_early_mid', 'Early Mid (11–20)'),
        sec: earlyMidSec,
        pct: hasPct ? cb.moves11to20AvgPct : null,
        tone: hasSpike ? 'coral' : 'gold',
      },
      {
        id: 'late_mid',
        label: tOptional(t, 'analyzer.clock_late_mid', 'Late Mid (21–30)'),
        sec: lateMidSec,
        pct: hasPct ? cb.moves21to30AvgPct : null,
        tone: (hasPct && (cb.moves21to30AvgPct ?? 0) >= 28) || lateMidSec > 65 ? 'gold' : 'forest',
      },
    ];

    const barNodes = rows.map((row) => {
      const usePctBar = hasPct && row.pct !== null && maxPct > 0;
      const widthPct = usePctBar
        ? row.pct > 0
          ? Math.max(6, Math.round((row.pct / maxPct) * 100))
          : 0
        : row.sec > 0
          ? Math.max(6, Math.round((row.sec / maxSec) * 100))
          : 0;
      const secText = `${formatSeconds(row.sec)}s`;
      const valLabel =
        hasPct && row.pct !== null ? `${secText} · ${Math.round(row.pct)}%` : secText;

      return createEl('div', { className: 'cn-analyzer__bar-row', dataset: { bucket: row.id } }, [
        createEl('div', { className: 'cn-analyzer__bar-meta' }, [
          createEl('span', { className: 'cn-analyzer__bar-label', text: row.label }),
          createEl('span', {
            className: `cn-analyzer__bar-value is-tone-${row.tone}`,
            text: valLabel,
          }),
        ]),
        createEl('div', { className: 'cn-analyzer__bar-track', attrs: { 'aria-hidden': 'true' } }, [
          createEl('span', {
            className: `cn-analyzer__bar-fill is-tone-${row.tone}`,
            style: { width: `${widthPct}%` },
          }),
        ]),
      ]);
    });

    const lowTimeSummary = t('analyzer.clock_low_time', {
      pct: r.timeTrouble.lowTimeLossPct,
      lowTimePct: r.timeTrouble.lowTimeLossPct,
      timeouts: r.timeoutLosses,
      timeoutPct: r.timeoutLossPct,
      count: r.timeTrouble.lowTimeLosses,
    });

    const cardChildren = [
      createEl('h2', {
        className: 'cn-analyzer__card-title',
        text: t('analyzer.section_clock'),
      }),
      createEl('div', { className: 'cn-analyzer__bars' }, barNodes),
    ];

    if (cb.mixedTimeControls) {
      cardChildren.push(
        createEl(
          'p',
          {
            className: 'cn-analyzer__callout is-info',
            dataset: { clockMixed: 'true' },
          },
          [
            createEl('span', { attrs: { 'aria-hidden': 'true' }, text: 'ℹ️' }),
            createEl('span', { text: t('analyzer.clock_mixed_note') }),
          ]
        )
      );
    }

    cardChildren.push(
      createEl(
        'p',
        {
          className: `cn-analyzer__callout${
            r.timeTrouble.lowTimeLossPct >= 20 || r.timeoutLossPct >= 18 ? ' is-warn' : ''
          }`,
        },
        [
          createEl('span', { attrs: { 'aria-hidden': 'true' }, text: '⏱️' }),
          createEl('span', { text: lowTimeSummary }),
        ]
      )
    );

    return createEl('article', { className: 'cn-analyzer__card is-clock' }, cardChildren);
  }

  function buildLossPhasesCard(t, r) {
    const lp = r.lossPhase;
    const totalLosses = Math.max(
      1,
      r.losses || lp.opening + lp.earlyMid + lp.lateMid + lp.endgame
    );
    const maxCount = Math.max(1, lp.opening, lp.earlyMid, lp.lateMid, lp.endgame);

    const phases = [
      {
        id: 'opening',
        label: tOptional(t, 'analyzer.phase_opening', 'Opening 1–10'),
        count: lp.opening,
      },
      {
        id: 'early_mid',
        label: tOptional(t, 'analyzer.phase_early_mid', 'Early Mid 11–20'),
        count: lp.earlyMid,
      },
      {
        id: 'late_mid',
        label: tOptional(t, 'analyzer.phase_late_mid', 'Late Mid 21–32'),
        count: lp.lateMid,
      },
      {
        id: 'endgame',
        label: tOptional(t, 'analyzer.phase_endgame', 'Endgame 33+'),
        count: lp.endgame,
      },
    ];

    const barNodes = phases.map((phase) => {
      const pctOfLosses = r.losses > 0 ? Math.round((phase.count / totalLosses) * 100) : 0;
      const widthPct =
        phase.count > 0 ? Math.max(6, Math.round((phase.count / maxCount) * 100)) : 0;
      const isPeak = phase.count > 0 && phase.count === maxCount;
      const tone = isPeak ? 'coral' : phase.id === 'opening' ? 'forest' : 'gold';

      return createEl(
        'div',
        { className: 'cn-analyzer__bar-row', dataset: { phase: phase.id } },
        [
          createEl('div', { className: 'cn-analyzer__bar-meta' }, [
            createEl('span', { className: 'cn-analyzer__bar-label', text: phase.label }),
            createEl('span', {
              className: `cn-analyzer__bar-value is-tone-${tone}`,
              text: `${phase.count} (${pctOfLosses}%)`,
            }),
          ]),
          createEl(
            'div',
            { className: 'cn-analyzer__bar-track', attrs: { 'aria-hidden': 'true' } },
            [
              createEl('span', {
                className: `cn-analyzer__bar-fill is-tone-${tone}`,
                style: { width: `${widthPct}%` },
              }),
            ]
          ),
        ]
      );
    });

    return createEl('article', { className: 'cn-analyzer__card is-phases' }, [
      createEl('h2', {
        className: 'cn-analyzer__card-title',
        text: t('analyzer.section_phases'),
      }),
      createEl('div', { className: 'cn-analyzer__bars' }, barNodes),
    ]);
  }

  function buildCastlingCard(t, r) {
    const c = r.castling;
    const avgMoveDisplay = c.avgCastleMove !== null ? String(c.avgCastleMove) : '—';

    const statsLine = t('analyzer.castling_stats', {
      rate: c.castleRatePct,
      castleRate: c.castleRatePct,
      avgMove: avgMoveDisplay,
      avgCastleMove: avgMoveDisplay,
      castled: c.castledGames,
      total: c.eligibleGames,
    });

    const winrateLine = t('analyzer.castling_winrate', {
      castledPct: c.winRateCastledPct,
      notCastledPct: c.winRateNotCastledPct,
      uncastledPct: c.winRateNotCastledPct,
    });

    return createEl('article', { className: 'cn-analyzer__card is-castling' }, [
      createEl('h2', {
        className: 'cn-analyzer__card-title',
        text: t('analyzer.section_castling'),
      }),
      createEl('p', { className: 'cn-analyzer__castling-stats', text: statsLine }),
      createEl('div', { className: 'cn-analyzer__castling-split' }, [
        createEl('div', { className: 'cn-analyzer__castling-box is-safe' }, [
          createEl('span', {
            className: 'cn-analyzer__castling-icon',
            attrs: { 'aria-hidden': 'true' },
            text: '🏰',
          }),
          createEl('span', {
            className: 'cn-analyzer__castling-val',
            text: `${c.winRateCastledPct}%`,
          }),
          createEl('span', {
            className: 'cn-analyzer__castling-sub',
            text: `${c.castledGames}G`,
          }),
        ]),
        createEl('div', { className: 'cn-analyzer__castling-box is-danger' }, [
          createEl('span', {
            className: 'cn-analyzer__castling-icon',
            attrs: { 'aria-hidden': 'true' },
            text: '⚠️',
          }),
          createEl('span', {
            className: 'cn-analyzer__castling-val',
            text: `${c.winRateNotCastledPct}%`,
          }),
          createEl('span', {
            className: 'cn-analyzer__castling-sub',
            text: `${c.notCastledGames}G`,
          }),
        ]),
      ]),
      createEl('p', { className: 'cn-analyzer__castling-winrate', text: winrateLine }),
    ]);
  }

  function buildOpeningsGroup(t, side, rows) {
    if (!Array.isArray(rows) || rows.length === 0) return null;

    const trainLabel = tOptional(
      t,
      'analyzer.train_opening_cta',
      t('chesscom.scouting_fix_cta')
    );

    const rowNodes = rows.map((row) => {
      const winTone =
        row.winPct >= 55 ? 'is-strong' : row.winPct < 45 ? 'is-weak' : 'is-mid';

      const rightChildren = [
        createEl('span', {
          className: 'cn-analyzer__opening-games',
          text: `${row.games}G`,
        }),
        createEl('span', {
          className: `cn-analyzer__opening-win ${winTone}`,
          text: `${row.winPct}%`,
        }),
      ];

      const rowChildren = [
        createEl('div', { className: 'cn-analyzer__opening-main' }, [
          createEl('span', {
            className: 'cn-analyzer__opening-name',
            text: row.openingName,
          }),
          createEl('div', { className: 'cn-analyzer__opening-metrics' }, rightChildren),
        ]),
      ];

      if (row.recommendedCourseId) {
        const courseId = row.recommendedCourseId;
        rowChildren.push(
          createEl('button', {
            type: 'button',
            className: 'cn-analyzer__opening-train-btn',
            dataset: { courseId },
            text: trainLabel,
            on: {
              click: () =>
                state.onSelectTarget({
                  targetType: 'course',
                  targetId: courseId,
                }),
            },
          })
        );
      }

      return createEl('div', { className: 'cn-analyzer__opening-row' }, rowChildren);
    });

    return createEl('div', { className: `cn-analyzer__openings-group is-${side}` }, [
      createEl('h3', { className: 'cn-analyzer__openings-subhead' }, [
        createEl('span', {
          className: `cn-analyzer__side-dot is-${side}`,
          attrs: { 'aria-hidden': 'true' },
          text: side === 'white' ? '♔' : '♚',
        }),
        createEl('span', {
          text: tOptional(
            t,
            side === 'white' ? 'analyzer.white_label' : 'analyzer.black_label',
            t(`openings.side.${side}`)
          ),
        }),
      ]),
      createEl('div', { className: 'cn-analyzer__openings-list' }, rowNodes),
    ]);
  }

  function buildOpeningsCard(t, r) {
    const whiteGroup = buildOpeningsGroup(t, 'white', r.whiteOpenings);
    const blackGroup = buildOpeningsGroup(t, 'black', r.blackOpenings);
    if (!whiteGroup && !blackGroup) return null;

    return createEl('article', { className: 'cn-analyzer__card is-openings' }, [
      createEl('h2', {
        className: 'cn-analyzer__card-title',
        text: t('analyzer.section_openings'),
      }),
      whiteGroup,
      blackGroup,
    ]);
  }

  function buildRoutineCard(report, t) {
    const tones = ['teal', 'gold', 'forest'];
    const dynamicSteps =
      report && Array.isArray(report.weeklyRoutine) && report.weeklyRoutine.length > 0
        ? report.weeklyRoutine.slice(0, 3)
        : null;

    const stepNodes = dynamicSteps
      ? dynamicSteps.map((step, idx) => {
          const tone = tones[idx] ?? 'teal';
          const stepNum = String(idx + 1);
          const descKey = step.offAppKey || step.bodyKey;

          const bodyChildren = [
            createEl('h3', {
              className: 'cn-analyzer__routine-title',
              text: t(step.titleKey, step.params),
            }),
          ];

          if (descKey) {
            bodyChildren.push(
              createEl('p', {
                className: 'cn-analyzer__routine-text',
                text: t(descKey, step.params),
              })
            );
          }

          if (step.actionKey && step.targetId) {
            bodyChildren.push(
              createEl(
                'button',
                {
                  type: 'button',
                  className: `cn-analyzer__routine-cta is-tone-${tone}`,
                  dataset: {
                    targetType: step.targetType,
                    targetId: step.targetId,
                  },
                  on: {
                    click: () =>
                      state.onSelectTarget({
                        targetType: step.targetType,
                        targetId: step.targetId,
                      }),
                  },
                },
                [
                  createEl('span', { text: t(step.actionKey, step.params) }),
                  createEl('span', { attrs: { 'aria-hidden': 'true' }, text: '→' }),
                ]
              )
            );
          }

          return createEl(
            'div',
            {
              className: `cn-analyzer__routine-step is-dynamic is-tone-${tone}`,
              dataset: {
                step: stepNum,
                ...(step.ruleId ? { ruleId: step.ruleId } : {}),
              },
            },
            [
              createEl('span', {
                className: `cn-analyzer__routine-num is-tone-${tone}`,
                attrs: { 'aria-hidden': 'true' },
                text: stepNum,
              }),
              createEl('div', { className: 'cn-analyzer__routine-body' }, bodyChildren),
            ]
          );
        })
      : [
          { num: '1', key: 'analyzer.routine_step_1', tone: 'teal' },
          { num: '2', key: 'analyzer.routine_step_2', tone: 'gold' },
          { num: '3', key: 'analyzer.routine_step_3', tone: 'forest' },
        ].map((step) =>
          createEl('div', { className: `cn-analyzer__routine-step is-tone-${step.tone}` }, [
            createEl('span', {
              className: `cn-analyzer__routine-num is-tone-${step.tone}`,
              attrs: { 'aria-hidden': 'true' },
              text: step.num,
            }),
            createEl('p', {
              className: 'cn-analyzer__routine-text',
              text: t(step.key),
            }),
          ])
        );

    return createEl(
      'article',
      {
        className: 'cn-analyzer__card is-routine',
        dataset: { dynamic: String(Boolean(dynamicSteps)) },
      },
      [
        createEl('h2', {
          className: 'cn-analyzer__card-title',
          text: t('analyzer.section_routine'),
        }),
        createEl('div', { className: 'cn-analyzer__routine-list' }, stepNodes),
      ]
    );
  }

  function render() {
    const t = state.t;
    root.className = state.embedded ? 'cn-analyzer is-embedded' : 'cn-analyzer';
    root.replaceChildren();

    const panelChildren = [];
    const r = state.report;

    if (!r) {
      panelChildren.push(buildEmptyState(t, false));
    } else if (r.gamesAnalyzed === 0) {
      panelChildren.push(buildEmptyState(t, true));
    } else {
      panelChildren.push(buildOverviewBanner(t, r));

      const progressionCard = buildProgressionCard(t, state.progression);
      if (progressionCard) panelChildren.push(progressionCard);

      const blunderScanCard = buildBlunderScanCard(t);
      if (blunderScanCard) panelChildren.push(blunderScanCard);

      const diagSection = buildDiagnosticsSection(t, r);
      if (diagSection) panelChildren.push(diagSection);

      panelChildren.push(buildClockBurnCard(t, r));
      panelChildren.push(buildLossPhasesCard(t, r));
      panelChildren.push(buildCastlingCard(t, r));

      const openingsCard = buildOpeningsCard(t, r);
      if (openingsCard) panelChildren.push(openingsCard);

      panelChildren.push(buildRoutineCard(r, t));
    }

    const panel = createEl(
      'div',
      {
        id: 'cn-analyzer-panel',
        className: 'cn-analyzer__content',
        attrs: {
          role: 'tabpanel',
          'aria-labelledby': `cn-analyzer-tab-${state.timeFilter} cn-analyzer-scope-${state.scopeFilter}`,
        },
      },
      panelChildren
    );

    const controls = createEl('div', { className: 'cn-analyzer__controls' }, [
      buildTimeFilterTabs(t),
      buildScopeFilterTabs(t),
    ]);

    const shell = createEl('div', { className: 'cn-analyzer__shell' }, [
      buildHeaderAndSearch(t),
      controls,
      panel,
    ]);

    root.appendChild(shell);
  }

  function update(nextProps = {}) {
    if (typeof nextProps.t === 'function') state.t = nextProps.t;
    if (nextProps.embedded !== undefined) state.embedded = Boolean(nextProps.embedded);
    if (typeof nextProps.username === 'string') {
      const nextUser = nextProps.username.trim();
      if (nextUser !== state.username) {
        state.username = nextUser;
        state.usernameDraft = nextUser;
      }
    }
    if (nextProps.analyzing !== undefined) state.analyzing = Boolean(nextProps.analyzing);
    if (nextProps.progress !== undefined) {
      state.progress = normalizeProgress(nextProps.progress);
    }
    if (nextProps.errorCode !== undefined) {
      state.errorCode =
        typeof nextProps.errorCode === 'string' && nextProps.errorCode.trim().length > 0
          ? nextProps.errorCode.trim()
          : null;
    }
    if (nextProps.timeFilter !== undefined) {
      state.timeFilter = normalizeTimeFilter(nextProps.timeFilter);
    }
    if (nextProps.scopeFilter !== undefined) {
      state.scopeFilter = normalizeScopeFilter(nextProps.scopeFilter);
    }
    if (nextProps.report !== undefined) {
      state.report = normalizeReport(nextProps.report);
    }
    if (nextProps.progression !== undefined) {
      state.progression = normalizeProgression(nextProps.progression);
    }
    if (nextProps.onScanBlunders !== undefined) {
      state.onScanBlunders =
        typeof nextProps.onScanBlunders === 'function' ? nextProps.onScanBlunders : null;
    }
    if (nextProps.scanningBlunders !== undefined) {
      state.scanningBlunders = Boolean(nextProps.scanningBlunders);
    }
    if (nextProps.scanProgress !== undefined) {
      state.scanProgress = normalizeProgress(nextProps.scanProgress);
    }
    if (nextProps.blunderSummary !== undefined) {
      state.blunderSummary = normalizeBlunderSummary(nextProps.blunderSummary);
    }
    if (typeof nextProps.assetBasePath === 'string') state.assetBasePath = nextProps.assetBasePath;
    if (nextProps.assets && typeof nextProps.assets === 'object') state.assets = nextProps.assets;
    if (typeof nextProps.onBack === 'function') state.onBack = nextProps.onBack;
    if (typeof nextProps.onAnalyze === 'function') state.onAnalyze = nextProps.onAnalyze;
    if (typeof nextProps.onTimeFilterChange === 'function') {
      state.onTimeFilterChange = nextProps.onTimeFilterChange;
    }
    if (typeof nextProps.onScopeFilterChange === 'function') {
      state.onScopeFilterChange = nextProps.onScopeFilterChange;
    }
    if (typeof nextProps.onSelectTarget === 'function') {
      state.onSelectTarget = nextProps.onSelectTarget;
    }
    render();
  }

  function destroy() {
    root.remove();
  }

  render();
  mountIfContainer(root, options.container);

  return {
    element: root,
    update,
    destroy,
  };
}

export const CareerAnalyzerView = createCareerAnalyzerView;
export default createCareerAnalyzerView;
