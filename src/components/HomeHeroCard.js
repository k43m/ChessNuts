import { growthStages } from '../theme/theme.js';
import {
  STAGE_ASSET_FILES,
  createEl,
  defaultT,
  defaultTArray,
  mountIfContainer,
  normalizeStageId,
  resolveAsset,
} from './domUtils.js';

const COSMETIC_FRAMES = Object.freeze({
  frame_classic: Object.freeze({ badge: null, className: 'is-frame-classic' }),
  frame_gold_glasses: Object.freeze({ badge: '👓', className: 'is-frame-gold-glasses' }),
  frame_oak_crown: Object.freeze({ badge: '👑', className: 'is-frame-oak-crown' }),
  frame_capablanca_laurel: Object.freeze({ badge: '🏛️', className: 'is-frame-capablanca-laurel' }),
  frame_forest_emerald: Object.freeze({ badge: '💎', className: 'is-frame-forest-emerald' }),
  coach_gold_vest: Object.freeze({ badge: '🎩', className: 'is-frame-coach-gold-vest' }),
  prestige_oak_crown: Object.freeze({ badge: '🏆', className: 'is-frame-prestige-oak-crown' }),
});

const COPILOT_STATUSES = Object.freeze(['green', 'amber', 'red']);
const WARMUP_MODES = Object.freeze(['adaptive', 'deep']);
const NEXT_STAGE_MAP = Object.freeze({
  acorn: 'sprout',
  sprout: 'sapling',
  sapling: 'mightyOak',
  mightyOak: null,
});

function toFiniteNumberOrNull(value) {
  if (value === null || value === undefined || value === '') return null;
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

function formatAccuracyPct(value) {
  const num = toFiniteNumberOrNull(value);
  if (num === null) return null;
  const clamped = Math.max(0, Math.min(100, num));
  return Math.round(clamped * 10) / 10;
}

function formatSignedDelta(value) {
  const num = toFiniteNumberOrNull(value);
  if (num === null) return '0';
  const rounded = Math.round(num);
  return rounded > 0 ? `+${rounded}` : String(rounded);
}

function normalizeChessComProgression(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const ratingNum = toFiniteNumberOrNull(raw.rating);
  if (ratingNum === null || ratingNum <= 0) return null;

  const rapidNum = toFiniteNumberOrNull(raw.rapid);
  const blitzNum = toFiniteNumberOrNull(raw.blitz);
  const rapid = rapidNum !== null && rapidNum > 0 ? Math.round(rapidNum) : null;
  const blitz = blitzNum !== null && blitzNum > 0 ? Math.round(blitzNum) : null;
  const rapidPeakNum = toFiniteNumberOrNull(raw.rapidPeak);
  const blitzPeakNum = toFiniteNumberOrNull(raw.blitzPeak);
  const peakRatingNum = toFiniteNumberOrNull(raw.peakRating);

  const stageId = normalizeStageId(raw.stageId ?? 'acorn');
  const stageMinElo = Math.max(0, Math.round(toFiniteNumberOrNull(raw.stageMinElo) ?? 0));
  const stageNextElo = Math.max(
    stageMinElo + 1,
    Math.round(toFiniteNumberOrNull(raw.stageNextElo) ?? Math.max(800, ratingNum))
  );
  const rating = Math.round(ratingNum);
  const rawPct = toFiniteNumberOrNull(raw.stageProgressPct);
  const computedPct = Math.round(
    ((rating - stageMinElo) / Math.max(1, stageNextElo - stageMinElo)) * 100
  );
  const stageProgressPct = Math.max(0, Math.min(100, Math.round(rawPct ?? computedPct)));
  const rawPts = toFiniteNumberOrNull(raw.pointsToNextRank);
  const pointsToNextRank = Math.max(0, Math.round(rawPts ?? Math.max(0, stageNextElo - rating)));

  const rawDiamond =
    raw.diamondAccuracy && typeof raw.diamondAccuracy === 'object' ? raw.diamondAccuracy : {};
  const diamondAvg = formatAccuracyPct(rawDiamond.avg);
  const diamondCount = Math.max(0, Math.trunc(toFiniteNumberOrNull(rawDiamond.count) ?? 0));

  const rawDelta = toFiniteNumberOrNull(raw.eloDelta);

  return {
    username:
      typeof raw.username === 'string' && raw.username.trim().length > 0
        ? raw.username.trim()
        : null,
    activeFormat: raw.activeFormat === 'rapid' ? 'rapid' : 'blitz',
    hasBothFormats:
      typeof raw.hasBothFormats === 'boolean'
        ? raw.hasBothFormats
        : Boolean(rapid !== null && blitz !== null),
    rating,
    rapid,
    blitz,
    rapidPeak: rapidPeakNum !== null && rapidPeakNum > 0 ? Math.round(rapidPeakNum) : null,
    blitzPeak: blitzPeakNum !== null && blitzPeakNum > 0 ? Math.round(blitzPeakNum) : null,
    peakRating: peakRatingNum !== null && peakRatingNum > 0 ? Math.round(peakRatingNum) : null,
    stageId,
    stageMinElo,
    stageNextElo,
    stageProgressPct,
    pointsToNextRank,
    eloGoal: Math.max(0, Math.round(toFiniteNumberOrNull(raw.eloGoal) ?? 0)),
    eloDelta: rawDelta !== null ? Math.round(rawDelta) : null,
    eloDeltaScope: raw.eloDeltaScope === 'last20' ? 'last20' : 'week',
    diamondAccuracy: {
      avg: diamondAvg,
      count: diamondCount,
      last20Avg: formatAccuracyPct(rawDiamond.last20Avg),
      last20Delta: toFiniteNumberOrNull(rawDiamond.last20Delta),
    },
    totalGamesAnalyzed: Math.max(0, Math.trunc(toFiniteNumberOrNull(raw.totalGamesAnalyzed) ?? 0)),
  };
}

function normalizeTopCoachPrescription(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const hasTitle = typeof raw.titleKey === 'string' && raw.titleKey.trim().length > 0;
  const hasOpening = typeof raw.openingName === 'string' && raw.openingName.trim().length > 0;
  if (!hasTitle && !hasOpening) return null;

  const params = raw.params && typeof raw.params === 'object' ? { ...raw.params } : {};
  if (hasOpening && params.opening === undefined) {
    params.opening = raw.openingName.trim();
  }
  if (raw.winRate !== undefined && params.winRate === undefined) {
    const wr = toFiniteNumberOrNull(raw.winRate);
    if (wr !== null) params.winRate = Math.max(0, Math.min(100, Math.round(wr)));
  }

  return {
    titleKey: hasTitle ? raw.titleKey.trim() : 'coach.prescription_leak_title',
    bodyKey:
      typeof raw.bodyKey === 'string' && raw.bodyKey.trim().length > 0
        ? raw.bodyKey.trim()
        : hasOpening
          ? 'coach.prescription_leak_body'
          : '',
    actionKey:
      typeof raw.actionKey === 'string' && raw.actionKey.trim().length > 0
        ? raw.actionKey.trim()
        : '',
    params,
    severity:
      raw.severity === 'high' || raw.severity === 'medium' || raw.severity === 'positive'
        ? raw.severity
        : 'high',
    targetType: typeof raw.targetType === 'string' ? raw.targetType : '',
    targetId: typeof raw.targetId === 'string' ? raw.targetId : '',
    _raw: raw,
  };
}

function normalizeCopilotStatus(value) {
  return COPILOT_STATUSES.includes(value) ? value : null;
}

function normalizeWarmupMode(value) {
  return WARMUP_MODES.includes(value) ? value : 'adaptive';
}

function normalizeTiltAlert(raw) {
  if (!raw || typeof raw !== 'object') return null;
  return {
    isTiltAlert: Boolean(raw.isTiltAlert),
    recentLosses45m: Math.max(0, Math.trunc(Number(raw.recentLosses45m ?? 0) || 0)),
  };
}

function normalizeChessCom(raw) {
  if (!raw || typeof raw !== 'object') return null;

  const username =
    typeof raw.username === 'string' && raw.username.trim().length > 0
      ? raw.username.trim()
      : null;
  const rapidNum = Number(raw.rapid);
  const blitzNum = Number(raw.blitz);
  const deltaNum = Number(raw.weeklyDelta);
  const goalNum = Number(raw.eloGoal);

  const rawScout = raw.scouting && typeof raw.scouting === 'object' ? raw.scouting : null;
  const rawLeak =
    rawScout && rawScout.topLeak && typeof rawScout.topLeak === 'object'
      ? rawScout.topLeak
      : null;

  const scouting = rawScout
    ? {
        gamesAnalyzed: Math.max(0, Math.trunc(Number(rawScout.gamesAnalyzed ?? 0) || 0)),
        wins: Math.max(0, Math.trunc(Number(rawScout.wins ?? 0) || 0)),
        draws: Math.max(0, Math.trunc(Number(rawScout.draws ?? 0) || 0)),
        losses: Math.max(0, Math.trunc(Number(rawScout.losses ?? 0) || 0)),
        timeoutLossPct: Math.max(
          0,
          Math.min(100, Math.round(Number(rawScout.timeoutLossPct ?? 0) || 0))
        ),
        topLeak:
          rawLeak && typeof rawLeak.openingName === 'string' && rawLeak.openingName.trim().length > 0
            ? {
                openingName: rawLeak.openingName.trim(),
                winRate: Math.max(0, Math.min(100, Math.round(Number(rawLeak.winRate ?? 0) || 0))),
                recommendedCourseId:
                  typeof rawLeak.recommendedCourseId === 'string' &&
                  rawLeak.recommendedCourseId.trim().length > 0
                    ? rawLeak.recommendedCourseId.trim()
                    : null,
              }
            : null,
      }
    : null;

  const rawScanProg =
    raw.scanProgress && typeof raw.scanProgress === 'object' ? raw.scanProgress : null;
  const scanCurrent = Math.max(
    0,
    Math.trunc(Number(rawScanProg?.current ?? raw.scanCurrent ?? 0) || 0)
  );
  const scanTotal = Math.max(
    0,
    Math.trunc(Number(rawScanProg?.total ?? raw.scanTotal ?? 0) || 0)
  );

  let lastScanResult = null;
  if (typeof raw.lastScanResult === 'number' && Number.isFinite(raw.lastScanResult)) {
    lastScanResult = { count: Math.max(0, Math.trunc(raw.lastScanResult)), games: 0 };
  } else if (raw.lastScanResult && typeof raw.lastScanResult === 'object') {
    const rawCount =
      raw.lastScanResult.count ??
      raw.lastScanResult.found ??
      raw.lastScanResult.added ??
      raw.lastScanResult.blundersFound ??
      0;
    const count = Math.max(0, Math.trunc(Number(rawCount) || 0));
    const games = Math.max(
      0,
      Math.trunc(Number(raw.lastScanResult.games ?? raw.lastScanResult.gamesScanned ?? 0) || 0)
    );
    lastScanResult = { count, games };
  }

  return {
    username,
    syncing: Boolean(raw.syncing),
    scanningBlunders: Boolean(raw.scanningBlunders),
    scanProgress: { current: scanCurrent, total: scanTotal },
    lastScanResult,
    errorCode:
      typeof raw.errorCode === 'string' && raw.errorCode.trim().length > 0
        ? raw.errorCode.trim()
        : null,
    rapid: Number.isFinite(rapidNum) && rapidNum > 0 ? Math.round(rapidNum) : null,
    blitz: Number.isFinite(blitzNum) && blitzNum > 0 ? Math.round(blitzNum) : null,
    weeklyDelta:
      raw.weeklyDelta !== null && raw.weeklyDelta !== undefined && Number.isFinite(deltaNum)
        ? Math.trunc(deltaNum)
        : 0,
    eloGoal: Number.isFinite(goalNum) && goalNum > 0 ? Math.round(goalNum) : 1200,
    scouting,
  };
}

function resolveChessComError(errorCode, t) {
  if (!errorCode) return null;
  const normalized = String(errorCode).toLowerCase();
  if (normalized === 'not_found' || normalized === 'player_not_found' || normalized === '404') {
    return t('chesscom.error_not_found');
  }
  return t('chesscom.error_network');
}

const DEFAULT_QUESTS = Object.freeze([
  Object.freeze({
    id: 'pins_puzzles',
    icon: '🎯',
    titleKey: 'quests.pins_puzzles.title',
    current: 0,
    target: 3,
    reward: 25,
    claimed: false,
  }),
  Object.freeze({
    id: 'blunder_reflex',
    icon: '⚡',
    titleKey: 'quests.blunder_reflex.title',
    current: 0,
    target: 5,
    reward: 30,
    claimed: false,
  }),
  Object.freeze({
    id: 'opening_survival',
    icon: '📖',
    titleKey: 'quests.opening_survival.title',
    current: 0,
    target: 1,
    reward: 25,
    claimed: false,
  }),
]);

/**
 * Create the Living Home Hero ("Today" screen) component (Spec 01 & Spec 07).
 *
 * @param {object} [options]
 * @param {HTMLElement} [options.container]
 * @param {(key: string, params?: Record<string, string | number>) => string} [options.t]
 * @param {(key: string) => string[]} [options.tArray]
 * @param {string | number} [options.stageId='acorn']
 * @param {string} [options.eloRange]
 * @param {number} [options.xp=0]
 * @param {number} [options.xpStageMin=0]
 * @param {number} [options.xpNextStage=350]
 * @param {number} [options.streak=0]
 * @param {number} [options.nutsBalance=0]
 * @param {string} [options.equippedFrame='frame_classic']
 * @param {string | null} [options.cosmeticBadge=null]
 * @param {number} [options.dailyTargetMinutes=3]
 * @param {boolean} [options.dailyCompleted=false]
 * @param {string | null} [options.coachGreeting=null]
 * @param {number} [options.greetingIndex]
 * @param {Array<{ id: string, icon?: string, titleKey: string, current: number, target: number, reward: number, claimed?: boolean }>} [options.quests]
 * @param {string} [options.assetBasePath='./']
 * @param {Record<string, string>} [options.assets]
 * @param {() => void} [options.onOpenSettings]
 * @param {(info: { isBonus: boolean, minutes: number }) => void} [options.onStartSession]
 * @param {(questId: string) => void} [options.onClaimQuest]
 * @param {(modeId: 'opening' | 'blunder_reflex') => void} [options.onQuickLaunch]
 * @param {{ id: string, titleKey: string, progressPct?: number } | null} [options.lastCourse=null]
 * @param {(courseId: string) => void} [options.onResumeCourse]
 * @param {(mode?: 'adaptive' | 'deep') => void} [options.onStartWarmup]
 * @param {'green' | 'amber' | 'red' | null} [options.copilotStatus=null]
 * @param {'adaptive' | 'deep'} [options.warmupMode='adaptive']
 * @param {{ isTiltAlert: boolean, recentLosses45m: number } | null} [options.tiltAlert=null]
 * @param {(mode: 'adaptive' | 'deep') => void} [options.onWarmupModeChange]
 * @param {() => void} [options.onOpenSosCoach]
 * @param {{
 *   username?: string | null,
 *   syncing?: boolean,
 *   errorCode?: string | null,
 *   rapid?: number | null,
 *   blitz?: number | null,
 *   weeklyDelta?: number | null,
 *   eloGoal?: number | null,
 *   scouting?: {
 *     gamesAnalyzed: number,
 *     wins: number,
 *     draws: number,
 *     losses: number,
 *     timeoutLossPct: number,
 *     topLeak: { openingName: string, winRate: number, recommendedCourseId: string | null } | null,
 *   } | null,
 * } | null} [options.chessCom=null]
 * @param {(username: string) => void} [options.onSyncChessCom]
 * @param {() => void} [options.onUnlinkChessCom]
 * @param {(courseId: string) => void} [options.onTrainScoutLeak]
 * @param {() => void} [options.onScanChessComBlunders]
 * @param {() => void} [options.onOpenCareerAnalyzer]
 * @param {object | null} [options.chessComProgression=null]
 * @param {object | null} [options.topCoachPrescription=null]
 * @param {(format: 'blitz' | 'rapid') => void} [options.onSelectEloFormat]
 * @param {(prescription: object) => void} [options.onLaunchCoachPrescription]
 * @param {(subTab?: 'games' | 'blunders' | 'analyzer') => void} [options.onOpenGamesHub]
 */
export function createHomeHeroCard(options = {}) {
  const initialGreetingSeed =
    typeof options.greetingIndex === 'number' && Number.isFinite(options.greetingIndex)
      ? Math.abs(Math.trunc(options.greetingIndex))
      : Math.floor(Math.random() * 100);

  const state = {
    t: typeof options.t === 'function' ? options.t : defaultT,
    tArray: typeof options.tArray === 'function' ? options.tArray : defaultTArray,
    stageId: normalizeStageId(options.stageId ?? 'acorn'),
    eloRange: options.eloRange ?? null,
    xp: Math.max(0, Number(options.xp ?? 0) || 0),
    xpStageMin: Math.max(0, Number(options.xpStageMin ?? 0) || 0),
    xpNextStage: Math.max(1, Number(options.xpNextStage ?? 350) || 350),
    streak: Math.max(0, Number(options.streak ?? 0) || 0),
    nutsBalance: Math.max(0, Number(options.nutsBalance ?? 0) || 0),
    equippedFrame: options.equippedFrame ?? 'frame_classic',
    cosmeticBadge: options.cosmeticBadge ?? null,
    dailyTargetMinutes: Math.max(1, Number(options.dailyTargetMinutes ?? 3) || 3),
    dailyCompleted: Boolean(options.dailyCompleted),
    coachGreeting: typeof options.coachGreeting === 'string' ? options.coachGreeting : null,
    greetingSeed: initialGreetingSeed,
    quests: Array.isArray(options.quests) ? options.quests : DEFAULT_QUESTS,
    assetBasePath: options.assetBasePath ?? './',
    assets: options.assets ?? {},
    onOpenSettings: typeof options.onOpenSettings === 'function' ? options.onOpenSettings : () => {},
    onStartSession: typeof options.onStartSession === 'function' ? options.onStartSession : () => {},
    onClaimQuest: typeof options.onClaimQuest === 'function' ? options.onClaimQuest : () => {},
    onQuickLaunch: typeof options.onQuickLaunch === 'function' ? options.onQuickLaunch : () => {},
    lastCourse:
      options.lastCourse && typeof options.lastCourse === 'object' && options.lastCourse.id
        ? { ...options.lastCourse }
        : null,
    onResumeCourse: typeof options.onResumeCourse === 'function' ? options.onResumeCourse : () => {},
    onStartWarmup: typeof options.onStartWarmup === 'function' ? options.onStartWarmup : null,
    copilotStatus: normalizeCopilotStatus(options.copilotStatus),
    warmupMode: normalizeWarmupMode(options.warmupMode),
    tiltAlert: normalizeTiltAlert(options.tiltAlert),
    onWarmupModeChange:
      typeof options.onWarmupModeChange === 'function' ? options.onWarmupModeChange : () => {},
    onOpenSosCoach: typeof options.onOpenSosCoach === 'function' ? options.onOpenSosCoach : null,
    chessCom: normalizeChessCom(options.chessCom),
    chessComDraft: '',
    onSyncChessCom: typeof options.onSyncChessCom === 'function' ? options.onSyncChessCom : null,
    onUnlinkChessCom:
      typeof options.onUnlinkChessCom === 'function' ? options.onUnlinkChessCom : null,
    onTrainScoutLeak:
      typeof options.onTrainScoutLeak === 'function' ? options.onTrainScoutLeak : null,
    onScanChessComBlunders:
      typeof options.onScanChessComBlunders === 'function'
        ? options.onScanChessComBlunders
        : null,
    onOpenCareerAnalyzer:
      typeof options.onOpenCareerAnalyzer === 'function' ? options.onOpenCareerAnalyzer : null,
    chessComProgression: normalizeChessComProgression(options.chessComProgression),
    topCoachPrescription: normalizeTopCoachPrescription(options.topCoachPrescription),
    onSelectEloFormat:
      typeof options.onSelectEloFormat === 'function' ? options.onSelectEloFormat : null,
    onLaunchCoachPrescription:
      typeof options.onLaunchCoachPrescription === 'function'
        ? options.onLaunchCoachPrescription
        : null,
    onOpenGamesHub:
      typeof options.onOpenGamesHub === 'function' ? options.onOpenGamesHub : null,
  };

  const root = createEl('section', {
    className: 'cn-home',
    dataset: { stage: state.stageId },
  });

  function assetUrl(filename) {
    return resolveAsset(filename, state.assetBasePath, state.assets);
  }

  function resolveCoachTip() {
    if (state.coachGreeting && state.coachGreeting.trim().length > 0) {
      return state.coachGreeting;
    }
    const greetings = state.tArray('home.coach_daily_greetings');
    if (Array.isArray(greetings) && greetings.length > 0) {
      return String(greetings[state.greetingSeed % greetings.length]);
    }
    return state.t('onboarding.welcome.coach_greeting');
  }

  function computeXpMetrics() {
    const span = Math.max(1, state.xpNextStage - state.xpStageMin);
    const gained = Math.max(0, state.xp - state.xpStageMin);
    const pct = Math.min(100, Math.round((gained / span) * 100));
    const remaining = Math.max(0, state.xpNextStage - state.xp);
    return { pct, remaining };
  }

  function buildTopBar() {
    const t = state.t;

    const brand = createEl('div', { className: 'cn-home__brand' }, [
      createEl('img', {
        className: 'cn-home__brand-emblem',
        src: assetUrl('logo.png'),
        alt: t('app.name'),
        attrs: { width: '32', height: '32', decoding: 'async' },
      }),
      createEl('span', { className: 'cn-home__brand-title', text: t('app.name') }),
    ]);

    const streakPill = createEl(
      'div',
      {
        className: `cn-home__stat-pill is-streak${state.streak > 0 ? ' is-lit' : ''}`,
        attrs: {
          'aria-label': t('progression.streak.days_count', { count: state.streak }),
        },
      },
      [
        createEl('span', { attrs: { 'aria-hidden': 'true' }, text: '🔥' }),
        createEl('span', { className: 'cn-home__stat-value', text: String(state.streak) }),
      ]
    );

    const nutsPill = createEl(
      'div',
      {
        className: 'cn-home__stat-pill is-nuts',
        attrs: { 'aria-label': t('victory.stat_nuts') },
      },
      [
        createEl('span', { attrs: { 'aria-hidden': 'true' }, text: '🌰' }),
        createEl('span', { className: 'cn-home__stat-value', text: String(state.nutsBalance) }),
      ]
    );

    const settingsBtn = createEl(
      'button',
      {
        type: 'button',
        className: 'cn-home__settings-btn',
        attrs: { 'aria-label': t('settings.title') },
        on: { click: () => state.onOpenSettings() },
      },
      [createEl('span', { attrs: { 'aria-hidden': 'true' }, text: '⚙️' })]
    );

    return createEl('header', { className: 'cn-home__topbar' }, [
      brand,
      createEl('div', { className: 'cn-home__counters' }, [streakPill, nutsPill, settingsBtn]),
    ]);
  }

  function buildHeroMascotCard() {
    const t = state.t;
    const prog = state.chessComProgression;
    const effectiveStageId = prog ? prog.stageId : state.stageId;
    const stageToken = growthStages[effectiveStageId] ?? growthStages.acorn;
    const stageFile = STAGE_ASSET_FILES[effectiveStageId] ?? STAGE_ASSET_FILES.acorn;
    const frameConfig = Object.prototype.hasOwnProperty.call(COSMETIC_FRAMES, state.equippedFrame)
      ? COSMETIC_FRAMES[state.equippedFrame]
      : COSMETIC_FRAMES.frame_classic;
    const badgeGlyph = state.cosmeticBadge ?? frameConfig.badge;

    const avatarChildren = [
      createEl('img', {
        className: 'cn-home__stage-img',
        src: assetUrl(stageFile),
        alt: t(stageToken.titleKey),
        attrs: { width: '88', height: '88', decoding: 'async' },
      }),
    ];

    if (badgeGlyph) {
      avatarChildren.push(
        createEl('span', {
          className: 'cn-home__cosmetic-badge',
          attrs: { 'aria-hidden': 'true' },
          text: badgeGlyph,
        })
      );
    }

    const avatarWrap = createEl(
      'div',
      {
        className: `cn-home__stage-frame ${frameConfig.className}`,
        style: {
          '--cn-stage-glow': stageToken.glow,
          '--cn-stage-accent': stageToken.accent,
          '--cn-stage-border': stageToken.border,
        },
      },
      avatarChildren
    );

    let stageInfo;

    if (prog) {
      // ---- V4.0 Linked Real-Elo Coach Briefing Hero ----
      const headChildren = [
        createEl('div', { className: 'cn-home__coach-id-row' }, [
          createEl('h1', { className: 'cn-home__stage-title', text: t(stageToken.titleKey) }),
          prog.username
            ? createEl('span', {
                className: 'cn-home__coach-handle',
                text: `@${prog.username}`,
              })
            : null,
        ]),
      ];

      if (prog.hasBothFormats) {
        const formatToggle = createEl(
          'div',
          {
            className: 'cn-home__format-toggle',
            dataset: { role: 'elo-format-toggle' },
            attrs: { role: 'group', 'aria-label': t('coach.elo_climb_label') },
          },
          ['blitz', 'rapid'].map((fmt) => {
            const isActive = prog.activeFormat === fmt;
            return createEl('button', {
              type: 'button',
              className: `cn-home__format-pill${isActive ? ' is-active' : ''}`,
              dataset: { eloFormat: fmt },
              attrs: { 'aria-pressed': String(isActive) },
              text: t(`coach.format_${fmt}`),
              on: {
                click: () => {
                  if (prog.activeFormat === fmt) return;
                  if (state.onSelectEloFormat) state.onSelectEloFormat(fmt);
                },
              },
            });
          })
        );
        headChildren.push(formatToggle);
      }

      const liveRowChildren = [
        createEl('span', {
          className: 'cn-home__elo-live-val',
          dataset: { eloRating: String(prog.rating) },
          text: String(prog.rating),
        }),
        createEl('span', {
          className: 'cn-home__elo-format-chip',
          text: t(`coach.format_${prog.activeFormat}`),
        }),
      ];

      if (prog.eloDelta !== null && prog.eloDelta !== 0) {
        const isPos = prog.eloDelta > 0;
        const deltaKey =
          prog.eloDeltaScope === 'last20' ? 'coach.delta_last20' : 'coach.delta_week';
        liveRowChildren.push(
          createEl('span', {
            className: `cn-home__elo-delta ${isPos ? 'is-positive' : 'is-negative'}`,
            text: t(deltaKey, { delta: formatSignedDelta(prog.eloDelta) }),
          })
        );
      }

      const nextStageId = NEXT_STAGE_MAP[effectiveStageId];
      const climbStatusText =
        nextStageId && prog.pointsToNextRank > 0
          ? t('coach.points_to_rank', {
              pts: prog.pointsToNextRank,
              stage: t(growthStages[nextStageId].titleKey),
            })
          : t('coach.max_stage_reached');

      const eloClimbBar = createEl(
        'div',
        {
          className: 'cn-home__xp-track is-elo',
          attrs: {
            role: 'progressbar',
            'aria-valuemin': '0',
            'aria-valuemax': '100',
            'aria-valuenow': String(prog.stageProgressPct),
            'aria-label': climbStatusText,
          },
        },
        [
          createEl('div', {
            className: 'cn-home__xp-fill is-elo',
            style: { width: `${prog.stageProgressPct}%` },
          }),
        ]
      );

      const infoChildren = [
        createEl('div', { className: 'cn-home__stage-head is-coach' }, headChildren),
        createEl('div', { className: 'cn-home__elo-live-row' }, liveRowChildren),
        createEl('div', { className: 'cn-home__xp-block is-elo-climb' }, [
          createEl('div', { className: 'cn-home__xp-meta' }, [
            createEl('span', {
              className: 'cn-home__climb-label',
              text: t('coach.elo_climb_label'),
            }),
            createEl('span', {
              className: 'cn-home__xp-ratio',
              text: `${prog.rating} / ${prog.stageNextElo}`,
            }),
          ]),
          eloClimbBar,
          createEl('span', {
            className: 'cn-home__xp-next',
            text: climbStatusText,
          }),
        ]),
      ];

      if (prog.diamondAccuracy.avg !== null) {
        const diamondText = t('coach.diamond_accuracy_pill', {
          pct: prog.diamondAccuracy.avg,
        });
        const diamondPill = state.onOpenGamesHub
          ? createEl('button', {
              type: 'button',
              className: 'cn-home__diamond-pill is-interactive',
              dataset: { action: 'open-games-hub' },
              text: diamondText,
              on: { click: () => state.onOpenGamesHub('games') },
            })
          : createEl('span', {
              className: 'cn-home__diamond-pill',
              text: diamondText,
            });
        infoChildren.push(createEl('div', { className: 'cn-home__hero-pills' }, [diamondPill]));
      }

      stageInfo = createEl('div', { className: 'cn-home__stage-info is-coach' }, infoChildren);
    } else {
      // ---- Classic Unlinked Stage + XP Hero ----
      const { pct, remaining } = computeXpMetrics();
      const eloRangeText =
        typeof state.eloRange === 'string' && state.eloRange.length > 0
          ? state.eloRange
          : t(`progression.stage.${effectiveStageId}.elo_range`);

      const xpFill = createEl('div', {
        className: 'cn-home__xp-fill',
        style: { width: `${pct}%` },
      });

      const xpBar = createEl(
        'div',
        {
          className: 'cn-home__xp-track',
          attrs: {
            role: 'progressbar',
            'aria-valuemin': '0',
            'aria-valuemax': '100',
            'aria-valuenow': String(pct),
            'aria-label': t('progression.xp_to_next', { xp: remaining }),
          },
        },
        [xpFill]
      );

      stageInfo = createEl('div', { className: 'cn-home__stage-info' }, [
        createEl('div', { className: 'cn-home__stage-head' }, [
          createEl('h1', { className: 'cn-home__stage-title', text: t(stageToken.titleKey) }),
          createEl('span', { className: 'cn-home__elo-pill', text: eloRangeText }),
        ]),
        createEl('div', { className: 'cn-home__xp-block' }, [
          xpBar,
          createEl('div', { className: 'cn-home__xp-meta' }, [
            createEl('span', {
              className: 'cn-home__xp-next',
              text: t('progression.xp_to_next', { xp: remaining }),
            }),
            createEl('span', {
              className: 'cn-home__xp-ratio',
              text: `${state.xp}/${state.xpNextStage}`,
            }),
          ]),
        ]),
      ]);
    }

    const heroMain = createEl('div', { className: 'cn-home__hero-main' }, [avatarWrap, stageInfo]);

    const coachTip = createEl('div', { className: 'cn-home__coach-tip' }, [
      createEl('img', {
        className: 'cn-home__coach-mini',
        src: assetUrl('coach_nutty.png'),
        alt: t('mascot.names.coach_squirrel'),
        attrs: { width: '36', height: '36', decoding: 'async' },
      }),
      createEl('div', { className: 'cn-home__coach-bubble' }, [
        createEl('p', { className: 'cn-home__coach-text', text: resolveCoachTip() }),
      ]),
    ]);

    return createEl(
      'article',
      {
        className: `cn-home__hero-card${prog ? ' is-chesscom-hero' : ''}`,
        dataset: { heroMode: prog ? 'chesscom' : 'classic' },
        style: { '--cn-stage-glow': stageToken.glow, '--cn-stage-accent': stageToken.accent },
      },
      [heroMain, coachTip]
    );
  }

  function buildCoachPrescriptionCard() {
    const rx = state.topCoachPrescription;
    if (!rx) return null;
    const t = state.t;

    const children = [
      createEl('div', { className: 'cn-home__prescription-head' }, [
        createEl('span', {
          className: 'cn-home__prescription-badge',
          text: t('coach.prescription_badge'),
        }),
      ]),
      createEl('h2', {
        className: 'cn-home__prescription-title',
        text: t(rx.titleKey, rx.params),
      }),
    ];

    if (rx.bodyKey) {
      children.push(
        createEl('p', {
          className: 'cn-home__prescription-body',
          text: t(rx.bodyKey, rx.params),
        })
      );
    }

    children.push(
      createEl('button', {
        type: 'button',
        className: 'cn-home__prescription-cta',
        dataset: {
          action: 'launch-coach-prescription',
          targetType: rx.targetType || undefined,
          targetId: rx.targetId || undefined,
        },
        text: t('coach.prescription_cta'),
        on: {
          click: () => {
            if (state.onLaunchCoachPrescription) {
              state.onLaunchCoachPrescription(rx._raw);
            }
          },
        },
      })
    );

    return createEl(
      'section',
      {
        className: `cn-home__prescription is-severity-${rx.severity}`,
        dataset: { prescriptionSeverity: rx.severity },
      },
      children
    );
  }

  function buildDailyWorkoutCta() {
    const t = state.t;
    const isCompleted = state.dailyCompleted;

    const ctaChildren = [];
    if (isCompleted) {
      ctaChildren.push(
        createEl('span', { className: 'cn-daily-cta__completed-badge' }, [
          createEl('span', { attrs: { 'aria-hidden': 'true' }, text: '✓' }),
          createEl('span', { text: t('home.daily_session.completed_badge') }),
        ])
      );
    }

    const ctaLabel = isCompleted
      ? t('home.daily_session.cta_bonus')
      : t('home.daily_session.cta_start', { minutes: state.dailyTargetMinutes });

    const button = createEl(
      'button',
      {
        type: 'button',
        className: `cn-daily-cta__btn${isCompleted ? ' is-bonus' : ''}`,
        on: {
          click: () =>
            state.onStartSession({
              isBonus: isCompleted,
              minutes: state.dailyTargetMinutes,
            }),
        },
      },
      [
        createEl('span', {
          className: 'cn-daily-cta__icon',
          attrs: { 'aria-hidden': 'true' },
          text: isCompleted ? '🌟' : '⚡',
        }),
        createEl('span', { className: 'cn-daily-cta__label', text: ctaLabel }),
      ]
    );

    ctaChildren.push(button);

    return createEl('div', { className: 'cn-daily-cta' }, ctaChildren);
  }

  function buildTiltAlertBanner() {
    if (!state.tiltAlert || !state.tiltAlert.isTiltAlert) return null;
    const t = state.t;
    const bannerText = t('copilot.sos_auto_banner', {
      losses: state.tiltAlert.recentLosses45m,
    });
    const hasGlyph =
      typeof bannerText === 'string' && (bannerText.includes('🆘') || bannerText.includes('🚨') || bannerText.includes('⚠️'));

    const children = [];
    if (!hasGlyph) {
      children.push(
        createEl('span', {
          className: 'cn-home__tilt-icon',
          attrs: { 'aria-hidden': 'true' },
          text: '🆘',
        })
      );
    }
    children.push(
      createEl('span', {
        className: 'cn-home__tilt-text',
        text: bannerText,
      }),
      createEl('span', {
        className: 'cn-home__tilt-arrow',
        attrs: { 'aria-hidden': 'true' },
        text: '→',
      })
    );

    return createEl(
      'button',
      {
        type: 'button',
        className: 'cn-home__tilt-banner',
        dataset: { action: 'open-sos-banner' },
        attrs: { role: 'button' },
        on: {
          click: () => {
            if (state.onOpenSosCoach) state.onOpenSosCoach();
          },
        },
      },
      children
    );
  }

  function buildWarmupCta() {
    if (!state.onStartWarmup && !state.onOpenSosCoach && !state.copilotStatus) return null;
    const t = state.t;
    const blockChildren = [];

    if (state.copilotStatus) {
      blockChildren.push(
        createEl('div', {
          className: `cn-home__copilot-status is-${state.copilotStatus}`,
          dataset: { copilotStatus: state.copilotStatus },
          attrs: { role: 'status', 'aria-live': 'polite' },
        }, [
          createEl('span', {
            className: 'cn-home__copilot-dot',
            attrs: { 'aria-hidden': 'true' },
          }),
          createEl('span', {
            className: 'cn-home__copilot-status-text',
            text: t(`copilot.status_${state.copilotStatus}`),
          }),
        ])
      );
    }

    if (state.onStartWarmup) {
      const modeToggle = createEl(
        'div',
        {
          className: 'cn-home__warmup-toggle',
          dataset: { role: 'warmup-mode-toggle' },
          attrs: { role: 'group', 'aria-label': t('chesscom.warmup_cta') },
        },
        WARMUP_MODES.map((mode) => {
          const active = state.warmupMode === mode;
          return createEl('button', {
            type: 'button',
            className: `cn-home__warmup-pill${active ? ' is-active' : ''}`,
            dataset: { warmupMode: mode },
            attrs: { 'aria-pressed': String(active) },
            text: t(`copilot.warmup_mode_${mode}`),
            on: {
              click: () => {
                if (state.warmupMode === mode) return;
                state.warmupMode = mode;
                state.onWarmupModeChange(mode);
                render();
              },
            },
          });
        })
      );

      const warmupBtn = createEl(
        'button',
        {
          type: 'button',
          className: 'cn-home__warmup-btn',
          dataset: { action: 'start-warmup', warmupMode: state.warmupMode },
          on: { click: () => state.onStartWarmup(state.warmupMode) },
        },
        [
          createEl('span', {
            className: 'cn-home__warmup-badge',
            attrs: { 'aria-hidden': 'true' },
            text: '⏱️',
          }),
          createEl('span', { className: 'cn-home__warmup-copy' }, [
            createEl('span', {
              className: 'cn-home__warmup-title',
              text: t('chesscom.warmup_cta'),
            }),
            createEl('span', {
              className: 'cn-home__warmup-sub',
              text: t('chesscom.warmup_subtitle'),
            }),
          ]),
          createEl('span', {
            className: 'cn-home__warmup-arrow',
            attrs: { 'aria-hidden': 'true' },
            text: '→',
          }),
        ]
      );

      blockChildren.push(modeToggle, warmupBtn);
    }

    if (state.onOpenSosCoach) {
      const sosLabel = t('copilot.sos_cta');
      const hasSosIcon = typeof sosLabel === 'string' && sosLabel.includes('🆘');
      const sosChildren = [];
      if (!hasSosIcon) {
        sosChildren.push(
          createEl('span', {
            className: 'cn-home__sos-icon',
            attrs: { 'aria-hidden': 'true' },
            text: '🆘',
          })
        );
      }
      sosChildren.push(
        createEl('span', { className: 'cn-home__sos-label', text: sosLabel }),
        createEl('span', {
          className: 'cn-home__sos-arrow',
          attrs: { 'aria-hidden': 'true' },
          text: '→',
        })
      );

      const isUrgent = state.copilotStatus === 'red' || Boolean(state.tiltAlert?.isTiltAlert);
      blockChildren.push(
        createEl(
          'button',
          {
            type: 'button',
            className: `cn-home__sos-btn${isUrgent ? ' is-urgent' : ''}`,
            dataset: { action: 'open-sos-coach' },
            on: { click: () => state.onOpenSosCoach() },
          },
          sosChildren
        )
      );
    }

    return createEl('section', { className: 'cn-home__copilot' }, blockChildren);
  }

  function buildCareerAnalyzerBtn(t) {
    if (!state.onOpenCareerAnalyzer) return null;
    const label = t('chesscom.open_full_analyzer');
    const hasIcon = typeof label === 'string' && label.includes('📊');
    const children = [];
    if (!hasIcon) {
      children.push(
        createEl('span', {
          className: 'cn-home__chesscom-analyzer-icon',
          attrs: { 'aria-hidden': 'true' },
          text: '📊',
        })
      );
    }
    children.push(createEl('span', { className: 'cn-home__chesscom-analyzer-label', text: label }));
    children.push(
      createEl('span', {
        className: 'cn-home__chesscom-analyzer-arrow',
        attrs: { 'aria-hidden': 'true' },
        text: '→',
      })
    );

    return createEl(
      'button',
      {
        type: 'button',
        className: 'cn-home__chesscom-analyzer-btn',
        dataset: { action: 'open-career-analyzer' },
        on: { click: () => state.onOpenCareerAnalyzer() },
      },
      children
    );
  }

  function buildChessComCard() {
    if (!state.chessCom && !state.onSyncChessCom && !state.onOpenCareerAnalyzer) return null;
    const t = state.t;
    const cc = state.chessCom ?? {
      username: null,
      syncing: false,
      errorCode: null,
      rapid: null,
      blitz: null,
      weeklyDelta: 0,
      eloGoal: 1200,
      scouting: null,
    };
    const errorText = resolveChessComError(cc.errorCode, t);

    // ---- Unlinked State ----
    if (!cc.username) {
      const inputEl = createEl('input', {
        type: 'text',
        className: 'cn-home__chesscom-input',
        value: state.chessComDraft,
        disabled: cc.syncing,
        attrs: {
          placeholder: t('chesscom.username_placeholder'),
          'aria-label': t('chesscom.username_placeholder'),
          autocomplete: 'username',
          autocapitalize: 'none',
          spellcheck: 'false',
        },
        on: {
          input: (event) => {
            state.chessComDraft = event.target.value;
          },
        },
      });

      const syncBtn = createEl('button', {
        type: 'submit',
        className: 'cn-home__chesscom-sync-btn',
        disabled: cc.syncing,
        text: cc.syncing ? '…' : t('chesscom.connect_cta'),
      });

      const form = createEl(
        'form',
        {
          className: 'cn-home__chesscom-form',
          on: {
            submit: (event) => {
              event.preventDefault();
              if (cc.syncing) return;
              const trimmed = String(inputEl.value ?? '').trim();
              if (!trimmed) {
                inputEl.focus();
                return;
              }
              state.chessComDraft = trimmed;
              if (state.onSyncChessCom) state.onSyncChessCom(trimmed);
            },
          },
        },
        [inputEl, syncBtn]
      );

      const children = [
        createEl('div', { className: 'cn-home__chesscom-head' }, [
          createEl('div', { className: 'cn-home__chesscom-brand' }, [
            createEl('span', {
              className: 'cn-home__chesscom-emblem',
              attrs: { 'aria-hidden': 'true' },
              text: '♟️',
            }),
            createEl('h2', {
              className: 'cn-home__chesscom-title',
              text: t('chesscom.card_title'),
            }),
          ]),
        ]),
        createEl('p', {
          className: 'cn-home__chesscom-prompt',
          text: t('chesscom.connect_prompt'),
        }),
        form,
      ];

      if (cc.syncing) {
        children.push(
          createEl('p', {
            className: 'cn-home__chesscom-status',
            attrs: { role: 'status', 'aria-live': 'polite' },
            text: t('chesscom.syncing'),
          })
        );
      }

      if (errorText) {
        children.push(
          createEl('p', {
            className: 'cn-home__chesscom-error',
            attrs: { role: 'alert' },
            text: errorText,
          })
        );
      }

      const analyzerBtnUnlinked = buildCareerAnalyzerBtn(t);
      if (analyzerBtnUnlinked) {
        children.push(analyzerBtnUnlinked);
      }

      return createEl(
        'section',
        {
          className: 'cn-home__chesscom is-unlinked',
          dataset: { chesscomState: 'unlinked' },
        },
        children
      );
    }

    // ---- Linked State ----
    const headerActions = createEl('div', { className: 'cn-home__chesscom-actions' }, [
      createEl('button', {
        type: 'button',
        className: 'cn-home__chesscom-action-btn is-refresh',
        disabled: cc.syncing,
        text: t('chesscom.refresh_cta'),
        on: {
          click: () => {
            if (!cc.syncing && state.onSyncChessCom) {
              state.onSyncChessCom(cc.username);
            }
          },
        },
      }),
      createEl('button', {
        type: 'button',
        className: 'cn-home__chesscom-action-btn is-unlink',
        disabled: cc.syncing,
        text: t('chesscom.disconnect_cta'),
        on: {
          click: () => {
            state.chessComDraft = '';
            if (state.onUnlinkChessCom) state.onUnlinkChessCom();
          },
        },
      }),
    ]);

    const statNodes = [
      createEl('div', { className: 'cn-home__chesscom-stat is-rapid' }, [
        createEl('span', {
          className: 'cn-home__chesscom-stat-label',
          text: t('chesscom.rapid_label'),
        }),
        createEl('span', {
          className: 'cn-home__chesscom-stat-val',
          text: cc.rapid !== null ? String(cc.rapid) : '—',
        }),
      ]),
      createEl('div', { className: 'cn-home__chesscom-stat is-blitz' }, [
        createEl('span', {
          className: 'cn-home__chesscom-stat-label',
          text: t('chesscom.blitz_label'),
        }),
        createEl('span', {
          className: 'cn-home__chesscom-stat-val',
          text: cc.blitz !== null ? String(cc.blitz) : '—',
        }),
      ]),
    ];

    if (cc.weeklyDelta !== 0) {
      const isPositive = cc.weeklyDelta > 0;
      statNodes.push(
        createEl('span', {
          className: `cn-home__chesscom-delta ${isPositive ? 'is-positive' : 'is-negative'}`,
          text: isPositive ? `+${cc.weeklyDelta}` : String(cc.weeklyDelta),
        })
      );
    }

    const currentElo = cc.rapid ?? cc.blitz;
    let goalPill = null;
    if (currentElo !== null && cc.eloGoal > 0) {
      const reached = currentElo >= cc.eloGoal;
      const goalText = reached
        ? `🏆 ${t('chesscom.goal_reached', { goal: cc.eloGoal })}`
        : `🎯 ${t('chesscom.road_to_goal', {
            remaining: cc.eloGoal - currentElo,
            goal: cc.eloGoal,
          })}`;
      goalPill = createEl('div', {
        className: `cn-home__chesscom-goal${reached ? ' is-reached' : ''}`,
        text: goalText,
      });
    }

    const scout = cc.scouting;
    const scoutingChildren = [];
    if (scout && scout.gamesAnalyzed > 0) {
      scoutingChildren.push(
        createEl('div', { className: 'cn-home__scouting-head' }, [
          createEl('h3', {
            className: 'cn-home__scouting-title',
            text: `🔍 ${t('chesscom.scouting_title', { count: scout.gamesAnalyzed })}`,
          }),
          createEl('span', {
            className: 'cn-home__scouting-record',
            text: t('chesscom.scouting_record', {
              wins: scout.wins,
              draws: scout.draws,
              losses: scout.losses,
            }),
          }),
        ])
      );

      if (scout.timeoutLossPct >= 25) {
        scoutingChildren.push(
          createEl('div', {
            className: 'cn-home__scouting-alert',
            text: `⏱️ ${t('chesscom.scouting_timeout_alert', { pct: scout.timeoutLossPct })}`,
          })
        );
      }

      if (scout.topLeak) {
        const leakChildren = [
          createEl('p', {
            className: 'cn-home__scouting-leak-text',
            text: t('chesscom.scouting_top_leak', {
              opening: scout.topLeak.openingName,
              winRate: scout.topLeak.winRate,
            }),
          }),
        ];

        if (scout.topLeak.recommendedCourseId && state.onTrainScoutLeak) {
          const courseId = scout.topLeak.recommendedCourseId;
          leakChildren.push(
            createEl('button', {
              type: 'button',
              className: 'cn-home__scouting-fix-btn',
              dataset: { courseId },
              text: t('chesscom.scouting_fix_cta'),
              on: { click: () => state.onTrainScoutLeak(courseId) },
            })
          );
        }

        scoutingChildren.push(createEl('div', { className: 'cn-home__scouting-leak' }, leakChildren));
      }
    } else if (!cc.syncing) {
      scoutingChildren.push(
        createEl('p', {
          className: 'cn-home__scouting-empty',
          text: t('chesscom.scouting_no_games'),
        })
      );
    }

    const linkedChildren = [
      createEl('div', { className: 'cn-home__chesscom-head' }, [
        createEl('div', { className: 'cn-home__chesscom-brand' }, [
          createEl('span', {
            className: 'cn-home__chesscom-emblem',
            attrs: { 'aria-hidden': 'true' },
            text: '♟️',
          }),
          createEl('div', { className: 'cn-home__chesscom-id' }, [
            createEl('h2', {
              className: 'cn-home__chesscom-title',
              text: t('chesscom.card_title'),
            }),
            createEl('span', {
              className: 'cn-home__chesscom-user',
              text: `@${cc.username}`,
            }),
          ]),
        ]),
        headerActions,
      ]),
    ];

    if (cc.syncing) {
      linkedChildren.push(
        createEl('p', {
          className: 'cn-home__chesscom-status',
          attrs: { role: 'status', 'aria-live': 'polite' },
          text: t('chesscom.syncing'),
        })
      );
    }

    if (errorText) {
      linkedChildren.push(
        createEl('p', {
          className: 'cn-home__chesscom-error',
          attrs: { role: 'alert' },
          text: errorText,
        })
      );
    }

    linkedChildren.push(createEl('div', { className: 'cn-home__chesscom-stats' }, statNodes));
    if (goalPill) linkedChildren.push(goalPill);
    if (scoutingChildren.length > 0) {
      linkedChildren.push(createEl('div', { className: 'cn-home__scouting' }, scoutingChildren));
    }

    if (state.onScanChessComBlunders || cc.scanningBlunders || cc.lastScanResult) {
      const scanBlockChildren = [];
      const prog = cc.scanProgress ?? { current: 0, total: 0 };
      const scanBtnLabel = cc.scanningBlunders
        ? t('chesscom.scanning_blunders', { current: prog.current, total: prog.total })
        : t('chesscom.import_blunders_cta');

      scanBlockChildren.push(
        createEl('button', {
          type: 'button',
          className: `cn-home__chesscom-scan-btn${cc.scanningBlunders ? ' is-scanning' : ''}`,
          disabled: cc.syncing || cc.scanningBlunders || !state.onScanChessComBlunders,
          dataset: { action: 'scan-chesscom-blunders' },
          text: scanBtnLabel,
          on: {
            click: () => {
              if (!cc.syncing && !cc.scanningBlunders && state.onScanChessComBlunders) {
                state.onScanChessComBlunders();
              }
            },
          },
        })
      );

      if (cc.scanningBlunders && prog.total > 0) {
        const pct = Math.min(100, Math.max(4, Math.round((prog.current / prog.total) * 100)));
        scanBlockChildren.push(
          createEl(
            'div',
            {
              className: 'cn-home__chesscom-scan-progress',
              attrs: {
                role: 'progressbar',
                'aria-valuemin': '0',
                'aria-valuemax': String(prog.total),
                'aria-valuenow': String(prog.current),
              },
            },
            [
              createEl('span', {
                className: 'cn-home__chesscom-scan-fill',
                style: { width: `${pct}%` },
              }),
            ]
          )
        );
      }

      if (!cc.scanningBlunders && cc.lastScanResult) {
        const foundCount = cc.lastScanResult.count;
        const resultText =
          foundCount > 0
            ? t('chesscom.scan_found', {
                count: foundCount,
                found: foundCount,
                games: cc.lastScanResult.games,
              })
            : t('chesscom.scan_none');
        scanBlockChildren.push(
          createEl('p', {
            className: `cn-home__chesscom-scan-result ${foundCount > 0 ? 'is-found' : 'is-clean'}`,
            attrs: { role: 'status', 'aria-live': 'polite' },
            text: resultText,
          })
        );
      }

      linkedChildren.push(
        createEl('div', { className: 'cn-home__chesscom-scanner' }, scanBlockChildren)
      );
    }

    const analyzerBtnLinked = buildCareerAnalyzerBtn(t);
    if (analyzerBtnLinked) {
      linkedChildren.push(analyzerBtnLinked);
    }

    return createEl(
      'section',
      {
        className: 'cn-home__chesscom is-linked',
        dataset: { chesscomState: 'linked', username: cc.username },
      },
      linkedChildren
    );
  }

  function buildResumeCoursePill() {
    if (!state.lastCourse || !state.lastCourse.id) return null;
    const t = state.t;
    const courseId = String(state.lastCourse.id);
    const titleText = state.lastCourse.titleKey ? t(state.lastCourse.titleKey) : courseId;
    const pct = Math.min(100, Math.max(0, Math.round(Number(state.lastCourse.progressPct ?? 0) || 0)));

    return createEl(
      'button',
      {
        type: 'button',
        className: 'cn-home__resume-course',
        dataset: { courseId },
        on: { click: () => state.onResumeCourse(courseId) },
      },
      [
        createEl('span', {
          className: 'cn-home__resume-icon',
          attrs: { 'aria-hidden': 'true' },
          text: '📖',
        }),
        createEl('span', { className: 'cn-home__resume-body' }, [
          createEl('span', { className: 'cn-home__resume-meta' }, [
            createEl('span', {
              className: 'cn-home__resume-label',
              text: t('home.resume_course_label'),
            }),
            createEl('span', {
              className: 'cn-home__resume-pct',
              text: `${pct}%`,
            }),
          ]),
          createEl('span', {
            className: 'cn-home__resume-title',
            text: titleText,
          }),
          createEl(
            'span',
            {
              className: 'cn-home__resume-bar',
              attrs: { 'aria-hidden': 'true' },
            },
            [
              createEl('span', {
                className: 'cn-home__resume-bar-fill',
                style: { width: `${pct}%` },
              }),
            ]
          ),
        ]),
        createEl('span', { className: 'cn-home__resume-cta' }, [
          createEl('span', { text: t('home.resume_course_cta') }),
          createEl('span', { attrs: { 'aria-hidden': 'true' }, text: '→' }),
        ]),
      ]
    );
  }

  function buildQuestsStrip() {
    const t = state.t;
    const quests = state.quests.slice(0, 3);

    const questCards = quests.map((quest) => {
      const target = Math.max(1, Number(quest.target ?? 1) || 1);
      const current = Math.min(target, Math.max(0, Number(quest.current ?? 0) || 0));
      const pct = Math.round((current / target) * 100);
      const isComplete = current >= target;
      const isClaimed = Boolean(quest.claimed);

      let actionNode;
      if (isClaimed) {
        actionNode = createEl('span', {
          className: 'cn-home__quest-pill is-claimed',
          text: `✓ ${t('quests.claimed_badge')}`,
        });
      } else if (isComplete) {
        actionNode = createEl('button', {
          type: 'button',
          className: 'cn-home__quest-claim-btn',
          text: t('quests.claim_cta', { reward: quest.reward }),
          on: { click: () => state.onClaimQuest(quest.id) },
        });
      } else {
        actionNode = createEl('span', {
          className: 'cn-home__quest-pill',
          text: `+${quest.reward} 🌰`,
        });
      }

      return createEl(
        'article',
        {
          className: `cn-home__quest-card${isComplete && !isClaimed ? ' is-claimable' : ''}${
            isClaimed ? ' is-claimed' : ''
          }`,
          dataset: { questId: quest.id },
        },
        [
          createEl('div', { className: 'cn-home__quest-top' }, [
            createEl('span', {
              className: 'cn-home__quest-icon',
              attrs: { 'aria-hidden': 'true' },
              text: quest.icon ?? '🌰',
            }),
            createEl('span', {
              className: 'cn-home__quest-title',
              text: t(quest.titleKey),
            }),
            actionNode,
          ]),
          createEl('div', { className: 'cn-home__quest-progress-row' }, [
            createEl(
              'div',
              {
                className: 'cn-home__quest-bar',
                attrs: {
                  role: 'progressbar',
                  'aria-valuemin': '0',
                  'aria-valuemax': String(target),
                  'aria-valuenow': String(current),
                  'aria-label': t(quest.titleKey),
                },
              },
              [createEl('div', { className: 'cn-home__quest-bar-fill', style: { width: `${pct}%` } })]
            ),
            createEl('span', {
              className: 'cn-home__quest-count',
              text: `${current}/${target}`,
            }),
          ]),
        ]
      );
    });

    return createEl('section', { className: 'cn-home__quests' }, [
      createEl('h2', {
        className: 'cn-home__section-title',
        text: t('home.quests.section_title'),
      }),
      createEl('div', { className: 'cn-home__quest-list' }, questCards),
    ]);
  }

  function buildQuickLaunchShelf() {
    const t = state.t;
    const showOpening = !(state.lastCourse && state.lastCourse.id);
    const cards = [];

    if (showOpening) {
      cards.push(
        createEl(
          'button',
          {
            type: 'button',
            className: 'cn-home__quick-card is-opening',
            dataset: { quickLaunch: 'opening' },
            on: { click: () => state.onQuickLaunch('opening') },
          },
          [
            createEl('span', {
              className: 'cn-home__quick-icon',
              attrs: { 'aria-hidden': 'true' },
              text: '📖',
            }),
            createEl('span', {
              className: 'cn-home__quick-label',
              text: t('home.quick_launch.resume_opening'),
            }),
          ]
        )
      );
    }

    cards.push(
      createEl(
        'button',
        {
          type: 'button',
          className: 'cn-home__quick-card is-reflex',
          dataset: { quickLaunch: 'blunder_reflex' },
          on: { click: () => state.onQuickLaunch('blunder_reflex') },
        },
        [
          createEl('span', {
            className: 'cn-home__quick-icon',
            attrs: { 'aria-hidden': 'true' },
            text: '⚡',
          }),
          createEl('span', {
            className: 'cn-home__quick-label',
            text: t('home.quick_launch.blunder_reflex'),
          }),
        ]
      )
    );

    return createEl(
      'div',
      { className: `cn-home__quick-shelf${cards.length === 1 ? ' is-single' : ''}` },
      cards
    );
  }

  function render() {
    const effectiveStageId = state.chessComProgression
      ? state.chessComProgression.stageId
      : state.stageId;
    root.dataset.stage = effectiveStageId;
    root.replaceChildren();

    const shellChildren = [buildTopBar()];

    const tiltBanner = buildTiltAlertBanner();
    if (tiltBanner) {
      shellChildren.push(tiltBanner);
    }

    shellChildren.push(buildHeroMascotCard());

    const chessComCard = buildChessComCard();

    // When unlinked, surface the Chess.com Connect card immediately below the Hero
    if (!state.chessComProgression && chessComCard) {
      shellChildren.push(chessComCard);
    }

    const prescriptionCard = buildCoachPrescriptionCard();
    if (prescriptionCard) {
      shellChildren.push(prescriptionCard);
    }

    const warmupCta = buildWarmupCta();
    if (warmupCta) {
      shellChildren.push(warmupCta);
    }

    // Below the fold (100% preserved, zero deletions):
    if (state.chessComProgression && chessComCard) {
      shellChildren.push(chessComCard);
    }

    shellChildren.push(buildDailyWorkoutCta());

    const resumePill = buildResumeCoursePill();
    if (resumePill) {
      shellChildren.push(resumePill);
    }

    shellChildren.push(buildQuestsStrip(), buildQuickLaunchShelf());

    const shell = createEl('div', { className: 'cn-home__shell' }, shellChildren);

    root.appendChild(shell);
  }

  function update(nextProps = {}) {
    if (typeof nextProps.t === 'function') state.t = nextProps.t;
    if (typeof nextProps.tArray === 'function') state.tArray = nextProps.tArray;
    if (nextProps.stageId !== undefined) state.stageId = normalizeStageId(nextProps.stageId);
    if (nextProps.eloRange !== undefined) state.eloRange = nextProps.eloRange;
    if (nextProps.xp !== undefined) state.xp = Math.max(0, Number(nextProps.xp) || 0);
    if (nextProps.xpStageMin !== undefined) {
      state.xpStageMin = Math.max(0, Number(nextProps.xpStageMin) || 0);
    }
    if (nextProps.xpNextStage !== undefined) {
      state.xpNextStage = Math.max(1, Number(nextProps.xpNextStage) || 1);
    }
    if (nextProps.streak !== undefined) state.streak = Math.max(0, Number(nextProps.streak) || 0);
    if (nextProps.nutsBalance !== undefined) {
      state.nutsBalance = Math.max(0, Number(nextProps.nutsBalance) || 0);
    }
    if (nextProps.equippedFrame !== undefined) state.equippedFrame = nextProps.equippedFrame;
    if (nextProps.cosmeticBadge !== undefined) state.cosmeticBadge = nextProps.cosmeticBadge;
    if (nextProps.dailyTargetMinutes !== undefined) {
      state.dailyTargetMinutes = Math.max(1, Number(nextProps.dailyTargetMinutes) || 3);
    }
    if (nextProps.dailyCompleted !== undefined) state.dailyCompleted = Boolean(nextProps.dailyCompleted);
    if (nextProps.coachGreeting !== undefined) state.coachGreeting = nextProps.coachGreeting;
    if (typeof nextProps.greetingIndex === 'number' && Number.isFinite(nextProps.greetingIndex)) {
      state.greetingSeed = Math.abs(Math.trunc(nextProps.greetingIndex));
    }
    if (Array.isArray(nextProps.quests)) state.quests = nextProps.quests;
    if (typeof nextProps.assetBasePath === 'string') state.assetBasePath = nextProps.assetBasePath;
    if (nextProps.assets && typeof nextProps.assets === 'object') state.assets = nextProps.assets;
    if (typeof nextProps.onOpenSettings === 'function') state.onOpenSettings = nextProps.onOpenSettings;
    if (typeof nextProps.onStartSession === 'function') state.onStartSession = nextProps.onStartSession;
    if (typeof nextProps.onClaimQuest === 'function') state.onClaimQuest = nextProps.onClaimQuest;
    if (typeof nextProps.onQuickLaunch === 'function') state.onQuickLaunch = nextProps.onQuickLaunch;
    if (nextProps.lastCourse !== undefined) {
      state.lastCourse =
        nextProps.lastCourse && typeof nextProps.lastCourse === 'object' && nextProps.lastCourse.id
          ? { ...nextProps.lastCourse }
          : null;
    }
    if (typeof nextProps.onResumeCourse === 'function') {
      state.onResumeCourse = nextProps.onResumeCourse;
    }
    if (nextProps.onStartWarmup !== undefined) {
      state.onStartWarmup =
        typeof nextProps.onStartWarmup === 'function' ? nextProps.onStartWarmup : null;
    }
    if (nextProps.copilotStatus !== undefined) {
      state.copilotStatus = normalizeCopilotStatus(nextProps.copilotStatus);
    }
    if (nextProps.warmupMode !== undefined) {
      state.warmupMode = normalizeWarmupMode(nextProps.warmupMode);
    }
    if (nextProps.tiltAlert !== undefined) {
      state.tiltAlert = normalizeTiltAlert(nextProps.tiltAlert);
    }
    if (typeof nextProps.onWarmupModeChange === 'function') {
      state.onWarmupModeChange = nextProps.onWarmupModeChange;
    }
    if (nextProps.onOpenSosCoach !== undefined) {
      state.onOpenSosCoach =
        typeof nextProps.onOpenSosCoach === 'function' ? nextProps.onOpenSosCoach : null;
    }
    if (nextProps.chessCom !== undefined) {
      state.chessCom = normalizeChessCom(nextProps.chessCom);
    }
    if (nextProps.onSyncChessCom !== undefined) {
      state.onSyncChessCom =
        typeof nextProps.onSyncChessCom === 'function' ? nextProps.onSyncChessCom : null;
    }
    if (nextProps.onUnlinkChessCom !== undefined) {
      state.onUnlinkChessCom =
        typeof nextProps.onUnlinkChessCom === 'function' ? nextProps.onUnlinkChessCom : null;
    }
    if (nextProps.onTrainScoutLeak !== undefined) {
      state.onTrainScoutLeak =
        typeof nextProps.onTrainScoutLeak === 'function' ? nextProps.onTrainScoutLeak : null;
    }
    if (nextProps.onScanChessComBlunders !== undefined) {
      state.onScanChessComBlunders =
        typeof nextProps.onScanChessComBlunders === 'function'
          ? nextProps.onScanChessComBlunders
          : null;
    }
    if (nextProps.onOpenCareerAnalyzer !== undefined) {
      state.onOpenCareerAnalyzer =
        typeof nextProps.onOpenCareerAnalyzer === 'function'
          ? nextProps.onOpenCareerAnalyzer
          : null;
    }
    if (nextProps.chessComProgression !== undefined) {
      state.chessComProgression = normalizeChessComProgression(nextProps.chessComProgression);
    }
    if (nextProps.topCoachPrescription !== undefined) {
      state.topCoachPrescription = normalizeTopCoachPrescription(nextProps.topCoachPrescription);
    }
    if (nextProps.onSelectEloFormat !== undefined) {
      state.onSelectEloFormat =
        typeof nextProps.onSelectEloFormat === 'function' ? nextProps.onSelectEloFormat : null;
    }
    if (nextProps.onLaunchCoachPrescription !== undefined) {
      state.onLaunchCoachPrescription =
        typeof nextProps.onLaunchCoachPrescription === 'function'
          ? nextProps.onLaunchCoachPrescription
          : null;
    }
    if (nextProps.onOpenGamesHub !== undefined) {
      state.onOpenGamesHub =
        typeof nextProps.onOpenGamesHub === 'function' ? nextProps.onOpenGamesHub : null;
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

export const HomeHeroCard = createHomeHeroCard;
export default createHomeHeroCard;
