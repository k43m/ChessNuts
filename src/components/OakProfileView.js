import { boardThemes, growthStages } from '../theme/theme.js';
import {
  STAGE_ASSET_FILES,
  createEl,
  defaultT,
  mountIfContainer,
  normalizeStageId,
  resolveAsset,
} from './domUtils.js';

const STAGE_ORDER = Object.freeze(['acorn', 'sprout', 'sapling', 'mightyOak']);
const OAK_SUBTABS = Object.freeze(['growth', 'shop', 'badges']);
const NEXT_STAGE_MAP = Object.freeze({
  acorn: 'sprout',
  sprout: 'sapling',
  sapling: 'mightyOak',
  mightyOak: null,
});

function normalizeOakTab(value) {
  return OAK_SUBTABS.includes(value) ? value : 'growth';
}

function toFiniteOrNull(value) {
  if (value === null || value === undefined || value === '') return null;
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

function formatAccPct(value) {
  const num = toFiniteOrNull(value);
  if (num === null) return null;
  const clamped = Math.max(0, Math.min(100, num));
  return Math.round(clamped * 10) / 10;
}

function formatSignedNumber(value, decimals = 0) {
  const num = toFiniteOrNull(value);
  if (num === null) return null;
  const factor = decimals > 0 ? 10 ** decimals : 1;
  const rounded = Math.round(num * factor) / factor;
  if (rounded > 0) return `+${rounded}`;
  return String(rounded);
}

function normalizeChessComProgression(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const ratingNum = toFiniteOrNull(raw.rating);
  if (ratingNum === null || ratingNum <= 0) return null;

  const rapidNum = toFiniteOrNull(raw.rapid);
  const blitzNum = toFiniteOrNull(raw.blitz);
  const rapid = rapidNum !== null && rapidNum > 0 ? Math.round(rapidNum) : null;
  const blitz = blitzNum !== null && blitzNum > 0 ? Math.round(blitzNum) : null;
  const rapidPeakNum = toFiniteOrNull(raw.rapidPeak);
  const blitzPeakNum = toFiniteOrNull(raw.blitzPeak);
  const peakRatingNum = toFiniteOrNull(raw.peakRating);

  const stageId = normalizeStageId(raw.stageId ?? 'acorn');
  const stageMinElo = Math.max(0, Math.round(toFiniteOrNull(raw.stageMinElo) ?? 0));
  const stageNextElo = Math.max(
    stageMinElo + 1,
    Math.round(toFiniteOrNull(raw.stageNextElo) ?? Math.max(800, ratingNum))
  );
  const rating = Math.round(ratingNum);
  const rawPct = toFiniteOrNull(raw.stageProgressPct);
  const computedPct = Math.round(
    ((rating - stageMinElo) / Math.max(1, stageNextElo - stageMinElo)) * 100
  );
  const stageProgressPct = Math.max(0, Math.min(100, Math.round(rawPct ?? computedPct)));
  const rawPts = toFiniteOrNull(raw.pointsToNextRank);
  const pointsToNextRank = Math.max(0, Math.round(rawPts ?? Math.max(0, stageNextElo - rating)));

  const rawDiamond =
    raw.diamondAccuracy && typeof raw.diamondAccuracy === 'object' ? raw.diamondAccuracy : {};
  const rawLast20 =
    raw.last20Record && typeof raw.last20Record === 'object' ? raw.last20Record : null;
  let last20Record = null;
  if (rawLast20) {
    const games = Math.max(0, Math.trunc(toFiniteOrNull(rawLast20.games) ?? 0));
    const wins = Math.max(0, Math.trunc(toFiniteOrNull(rawLast20.wins) ?? 0));
    const draws = Math.max(0, Math.trunc(toFiniteOrNull(rawLast20.draws) ?? 0));
    const losses = Math.max(0, Math.trunc(toFiniteOrNull(rawLast20.losses) ?? 0));
    const total = games || wins + draws + losses;
    if (total > 0) {
      const computedWr = Math.round((wins / total) * 100);
      last20Record = {
        games: total,
        wins,
        draws,
        losses,
        winRate: Math.max(0, Math.min(100, Math.round(toFiniteOrNull(rawLast20.winRate) ?? computedWr))),
        verdict: typeof rawLast20.verdict === 'string' ? rawLast20.verdict : null,
      };
    }
  }

  const rawDelta = toFiniteOrNull(raw.eloDelta);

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
    eloGoal: Math.max(0, Math.round(toFiniteOrNull(raw.eloGoal) ?? 0)),
    eloDelta: rawDelta !== null ? Math.round(rawDelta) : null,
    eloDeltaScope: raw.eloDeltaScope === 'last20' ? 'last20' : 'week',
    diamondAccuracy: {
      avg: formatAccPct(rawDiamond.avg),
      count: Math.max(0, Math.trunc(toFiniteOrNull(rawDiamond.count) ?? 0)),
      last20Avg: formatAccPct(rawDiamond.last20Avg),
      last20Delta: toFiniteOrNull(rawDiamond.last20Delta),
    },
    last20Record,
    totalGamesAnalyzed: Math.max(0, Math.trunc(toFiniteOrNull(raw.totalGamesAnalyzed) ?? 0)),
  };
}

const DEFAULT_SHOP_ITEMS = Object.freeze([
  Object.freeze({
    id: 'frame_classic',
    category: 'avatar_frame',
    cost: 0,
    ownedByDefault: true,
    nameKey: 'shop.items.frame_classic.name',
    descKey: 'shop.items.frame_classic.desc',
  }),
  Object.freeze({
    id: 'frame_gold_glasses',
    category: 'avatar_frame',
    cost: 40,
    ownedByDefault: false,
    nameKey: 'shop.items.frame_gold_glasses.name',
    descKey: 'shop.items.frame_gold_glasses.desc',
  }),
  Object.freeze({
    id: 'board_oak_wood',
    category: 'board_theme',
    boardThemeId: 'oakWood',
    cost: 75,
    ownedByDefault: false,
    nameKey: 'shop.items.board_oak_wood.name',
    descKey: 'shop.items.board_oak_wood.desc',
  }),
  Object.freeze({
    id: 'board_teal_club',
    category: 'board_theme',
    boardThemeId: 'tealClub',
    cost: 110,
    ownedByDefault: false,
    nameKey: 'shop.items.board_teal_club.name',
    descKey: 'shop.items.board_teal_club.desc',
  }),
  Object.freeze({
    id: 'frame_oak_crown',
    category: 'avatar_frame',
    cost: 140,
    ownedByDefault: false,
    nameKey: 'shop.items.frame_oak_crown.name',
    descKey: 'shop.items.frame_oak_crown.desc',
  }),
  Object.freeze({
    id: 'acorn_shield',
    category: 'consumable',
    cost: 50,
    maxStack: 2,
    ownedByDefault: false,
    nameKey: 'shop.items.acorn_shield.name',
    descKey: 'shop.items.acorn_shield.desc',
  }),
  Object.freeze({
    id: 'frame_capablanca_laurel',
    category: 'avatar_frame',
    cost: 250,
    ownedByDefault: false,
    nameKey: 'shop.items.frame_capablanca_laurel.name',
    descKey: 'shop.items.frame_capablanca_laurel.desc',
  }),
  Object.freeze({
    id: 'frame_forest_emerald',
    category: 'avatar_frame',
    cost: 320,
    ownedByDefault: false,
    nameKey: 'shop.items.frame_forest_emerald.name',
    descKey: 'shop.items.frame_forest_emerald.desc',
  }),
  Object.freeze({
    id: 'coach_gold_vest',
    category: 'avatar_frame',
    cost: 420,
    ownedByDefault: false,
    nameKey: 'shop.items.coach_gold_vest.name',
    descKey: 'shop.items.coach_gold_vest.desc',
  }),
  Object.freeze({
    id: 'prestige_oak_crown',
    category: 'avatar_frame',
    cost: 550,
    ownedByDefault: false,
    nameKey: 'shop.items.prestige_oak_crown.name',
    descKey: 'shop.items.prestige_oak_crown.desc',
  }),
]);

const ACHIEVEMENT_META = Object.freeze([
  Object.freeze({ id: 'first_crack', icon: '🌰' }),
  Object.freeze({ id: 'no_hang_streak', icon: '🛡️' }),
  Object.freeze({ id: 'cct_scout', icon: '🔍' }),
  Object.freeze({ id: 'reflex_ninja', icon: '⚡' }),
  Object.freeze({ id: 'opening_survivor', icon: '📖' }),
  Object.freeze({ id: 'mistake_crusher', icon: '🔁' }),
  Object.freeze({ id: 'acorn_collector', icon: '💰' }),
  Object.freeze({ id: 'mighty_oak', icon: '🌳' }),
]);

const SHOP_ITEM_ICONS = Object.freeze({
  frame_classic: '🪵',
  frame_gold_glasses: '👓',
  frame_oak_crown: '👑',
  acorn_shield: '🛡️',
  frame_capablanca_laurel: '🏛️',
  frame_forest_emerald: '💎',
  coach_gold_vest: '🎩',
  prestige_oak_crown: '🏆',
});

function normalizeShopItems(input) {
  if (Array.isArray(input) && input.length > 0) return input;
  if (input && typeof input === 'object') {
    const values = Object.values(input);
    if (values.length > 0) return values;
  }
  return DEFAULT_SHOP_ITEMS;
}

function resolveStageIdFromState(progState) {
  if (!progState || typeof progState !== 'object') return 'acorn';
  if (progState.stage && typeof progState.stage === 'object' && progState.stage.id) {
    return normalizeStageId(progState.stage.id);
  }
  if (progState.stageId !== undefined) {
    return normalizeStageId(progState.stageId);
  }
  const xp = Math.max(0, Number(progState.xp ?? 0) || 0);
  if (xp >= 2200) return 'mightyOak';
  if (xp >= 1000) return 'sapling';
  if (xp >= 350) return 'sprout';
  return 'acorn';
}

function normalizeAchievements(explicitAchievements, progState) {
  const source = Array.isArray(explicitAchievements)
    ? explicitAchievements
    : Array.isArray(progState && progState.achievements)
      ? progState.achievements
      : null;

  const unlockedSet = new Set(
    Array.isArray(progState && progState.unlockedAchievements)
      ? progState.unlockedAchievements
      : []
  );

  if (source && source.length > 0) {
    return source.map((entry) => {
      if (typeof entry === 'string') {
        const meta = ACHIEVEMENT_META.find((m) => m.id === entry);
        return {
          id: entry,
          icon: meta ? meta.icon : '🏆',
          nameKey: `achievements.items.${entry}.name`,
          descKey: `achievements.items.${entry}.desc`,
          unlocked: true,
        };
      }
      const meta = ACHIEVEMENT_META.find((m) => m.id === entry.id);
      return {
        id: entry.id,
        icon: entry.icon ?? (meta ? meta.icon : '🏆'),
        nameKey: entry.nameKey ?? `achievements.items.${entry.id}.name`,
        descKey: entry.descKey ?? `achievements.items.${entry.id}.desc`,
        unlocked: Boolean(entry.unlocked || unlockedSet.has(entry.id)),
      };
    });
  }

  return ACHIEVEMENT_META.map((meta) => ({
    id: meta.id,
    icon: meta.icon,
    nameKey: `achievements.items.${meta.id}.name`,
    descKey: `achievements.items.${meta.id}.desc`,
    unlocked: unlockedSet.has(meta.id),
  }));
}

/**
 * Create the My Oak progression, Blunder Jar, Visual Cosmetics Shop & Badges hub (Spec 05 & 07).
 *
 * @param {object} [options]
 * @param {HTMLElement} [options.container]
 * @param {(key: string, params?: Record<string, string | number>) => string} [options.t]
 * @param {object} [options.state]
 * @param {Array<object> | Record<string, object>} [options.shopItems]
 * @param {Array<object | string>} [options.achievements]
 * @param {string} [options.assetBasePath='../mobile/']
 * @param {Record<string, string>} [options.assets]
 * @param {string | null} [options.toastMessage=null]
 * @param {'growth' | 'shop' | 'badges'} [options.activeTab='growth']
 * @param {number} [options.blunderJarTarget=15]
 * @param {number} [options.blunderJarReward=75]
 * @param {boolean} [options.blunderJarClaimable=false]
 * @param {boolean} [options.blunderJarClaimedThisWeek=false]
 * @param {() => void} [options.onClaimBlunderJar]
 * @param {(itemId: string) => void} [options.onBuyItem]
 * @param {(itemId: string) => void} [options.onEquipItem]
 * @param {object | null} [options.chessComProgression=null]
 * @param {(format: 'blitz' | 'rapid') => void} [options.onSelectEloFormat]
 * @param {() => void} [options.onOpenCareerAnalyzer]
 * @param {() => void} [options.onConnectChessCom]
 */
export function createOakProfileView(options = {}) {
  const initialProg = options.state && typeof options.state === 'object' ? { ...options.state } : {};
  const viewState = {
    t: typeof options.t === 'function' ? options.t : defaultT,
    progState: initialProg,
    shopItems: normalizeShopItems(options.shopItems),
    achievements: options.achievements ?? null,
    assetBasePath: options.assetBasePath ?? '../mobile/',
    assets: options.assets ?? {},
    toastMessage: typeof options.toastMessage === 'string' ? options.toastMessage : null,
    activeTab: normalizeOakTab(options.activeTab),
    blunderJarTarget: Math.max(
      1,
      Math.trunc(Number(options.blunderJarTarget ?? initialProg.blunderJarTarget ?? 15) || 15)
    ),
    blunderJarReward: Math.max(
      0,
      Math.trunc(Number(options.blunderJarReward ?? initialProg.blunderJarReward ?? 75) || 75)
    ),
    blunderJarClaimable: Boolean(
      options.blunderJarClaimable ?? initialProg.blunderJarClaimable ?? false
    ),
    blunderJarClaimedThisWeek: Boolean(
      options.blunderJarClaimedThisWeek ?? initialProg.blunderJarClaimedThisWeek ?? false
    ),
    onClaimBlunderJar:
      typeof options.onClaimBlunderJar === 'function' ? options.onClaimBlunderJar : () => {},
    onBuyItem: typeof options.onBuyItem === 'function' ? options.onBuyItem : () => {},
    onEquipItem: typeof options.onEquipItem === 'function' ? options.onEquipItem : () => {},
    chessComProgression: normalizeChessComProgression(options.chessComProgression),
    onSelectEloFormat:
      typeof options.onSelectEloFormat === 'function' ? options.onSelectEloFormat : null,
    onOpenCareerAnalyzer:
      typeof options.onOpenCareerAnalyzer === 'function' ? options.onOpenCareerAnalyzer : null,
    onConnectChessCom:
      typeof options.onConnectChessCom === 'function' ? options.onConnectChessCom : null,
  };

  const root = createEl('section', {
    className: 'cn-oak',
  });

  function assetUrl(filename) {
    return resolveAsset(filename, viewState.assetBasePath, viewState.assets);
  }

  function buildHeader() {
    const t = viewState.t;
    const ps = viewState.progState;
    const nutsBalance = Math.max(0, Math.trunc(Number(ps.nutsBalance ?? 0) || 0));
    const shields = Math.max(0, Math.trunc(Number(ps.streakFreezeCount ?? 0) || 0));

    return createEl('header', { className: 'cn-oak__header' }, [
      createEl('h1', { className: 'cn-oak__title', text: t('oak.title') }),
      createEl('div', { className: 'cn-oak__balances' }, [
        createEl(
          'span',
          {
            className: 'cn-oak__pill is-nuts',
            attrs: { 'aria-label': t('victory.stat_nuts') },
          },
          [
            createEl('span', { attrs: { 'aria-hidden': 'true' }, text: '🌰' }),
            createEl('span', { text: String(nutsBalance) }),
          ]
        ),
        createEl('span', { className: 'cn-oak__pill is-shield' }, [
          createEl('span', { attrs: { 'aria-hidden': 'true' }, text: '🛡️' }),
          createEl('span', { text: t('oak.shields_count', { count: shields }) }),
        ]),
      ]),
    ]);
  }

  function buildChessComProgressDashboard() {
    const prog = viewState.chessComProgression;
    if (!prog) return null;
    const t = viewState.t;

    const headerChildren = [
      createEl('h2', {
        className: 'cn-oak__cc-title',
        text: t('oak.chesscom_progress.title'),
      }),
    ];
    if (prog.username) {
      headerChildren.push(
        createEl('span', {
          className: 'cn-oak__cc-handle',
          text: `@${prog.username}`,
        })
      );
    }

    const formats = [
      { id: 'blitz', rating: prog.blitz, peak: prog.blitzPeak },
      { id: 'rapid', rating: prog.rapid, peak: prog.rapidPeak },
    ];

    const ratingCards = formats.map((fmt) => {
      const isActive = prog.activeFormat === fmt.id;
      const canSelect = Boolean(fmt.rating !== null && viewState.onSelectEloFormat);
      const showDelta = isActive && prog.eloDelta !== null && prog.eloDelta !== 0;

      const cardChildren = [
        createEl('span', {
          className: 'cn-oak__cc-fmt-label',
          text: t(`coach.format_${fmt.id}`),
        }),
        createEl('span', {
          className: 'cn-oak__cc-fmt-elo',
          text: fmt.rating !== null ? String(fmt.rating) : '—',
        }),
      ];

      if (fmt.peak !== null) {
        cardChildren.push(
          createEl('span', {
            className: 'cn-oak__cc-fmt-peak',
            text: t('oak.chesscom_progress.peak_label', { elo: fmt.peak }),
          })
        );
      }

      if (showDelta) {
        const isPos = prog.eloDelta > 0;
        const deltaKey =
          prog.eloDeltaScope === 'last20' ? 'coach.delta_last20' : 'coach.delta_week';
        cardChildren.push(
          createEl('span', {
            className: `cn-oak__cc-delta ${isPos ? 'is-positive' : 'is-negative'}`,
            text: t(deltaKey, { delta: formatSignedNumber(prog.eloDelta, 0) }),
          })
        );
      }

      return createEl(
        'button',
        {
          type: 'button',
          className: `cn-oak__cc-rating-card${isActive ? ' is-active' : ''}${
            fmt.rating === null ? ' is-empty' : ''
          }`,
          disabled: !canSelect,
          dataset: { eloFormat: fmt.id },
          attrs: { 'aria-pressed': String(isActive) },
          on: {
            click: () => {
              if (!canSelect || isActive) return;
              viewState.onSelectEloFormat(fmt.id);
            },
          },
        },
        cardChildren
      );
    });

    const nextStageId = NEXT_STAGE_MAP[prog.stageId];
    const climbStatusText =
      nextStageId && prog.pointsToNextRank > 0
        ? t('coach.points_to_rank', {
            pts: prog.pointsToNextRank,
            stage: t(growthStages[nextStageId].titleKey),
          })
        : t('coach.max_stage_reached');

    const climbBlock = createEl('div', { className: 'cn-oak__cc-climb' }, [
      createEl('div', { className: 'cn-oak__cc-climb-meta' }, [
        createEl('span', {
          className: 'cn-oak__cc-climb-label',
          text: t('coach.elo_climb_label'),
        }),
        createEl('span', {
          className: 'cn-oak__cc-climb-ratio',
          text: `${prog.rating} / ${prog.stageNextElo}`,
        }),
      ]),
      createEl(
        'div',
        {
          className: 'cn-oak__cc-climb-track',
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
            className: 'cn-oak__cc-climb-fill',
            style: { width: `${prog.stageProgressPct}%` },
          }),
        ]
      ),
      createEl('span', {
        className: 'cn-oak__cc-climb-next',
        text: climbStatusText,
      }),
    ]);

    // Diamond Accuracy % sub-card
    const da = prog.diamondAccuracy;
    const diamondChildren = [
      createEl('div', { className: 'cn-oak__cc-diamond-head' }, [
        createEl('span', {
          className: 'cn-oak__cc-diamond-title',
          text: t('oak.chesscom_progress.diamond_title'),
        }),
        da.avg !== null && da.last20Delta !== null
          ? createEl('span', {
              className: `cn-oak__cc-delta ${
                da.last20Delta > 0 ? 'is-positive' : da.last20Delta < 0 ? 'is-negative' : 'is-neutral'
              }`,
              text: `${formatSignedNumber(da.last20Delta, 1)}%`,
            })
          : null,
      ]),
    ];

    if (da.avg !== null) {
      diamondChildren.push(
        createEl('div', { className: 'cn-oak__cc-diamond-value', text: `💎 ${da.avg}%` }),
        createEl('p', {
          className: 'cn-oak__cc-diamond-sub',
          text: t('oak.chesscom_progress.diamond_sub', { count: da.count }),
        })
      );
    } else {
      diamondChildren.push(
        createEl('p', {
          className: 'cn-oak__cc-diamond-empty',
          text: t('oak.chesscom_progress.diamond_empty'),
        })
      );
    }

    const diamondCard = createEl('div', { className: 'cn-oak__cc-diamond' }, diamondChildren);

    const cardChildren = [
      createEl('div', { className: 'cn-oak__cc-head' }, headerChildren),
      createEl('div', { className: 'cn-oak__cc-ratings' }, ratingCards),
      climbBlock,
      diamondCard,
    ];

    if (prog.last20Record) {
      const rec = prog.last20Record;
      cardChildren.push(
        createEl('div', { className: 'cn-oak__cc-form' }, [
          createEl('span', {
            className: 'cn-oak__cc-form-label',
            text: t('oak.chesscom_progress.last20_label'),
          }),
          createEl('span', {
            className: 'cn-oak__cc-form-pill',
            text: `${rec.wins}W · ${rec.draws}D · ${rec.losses}L (${rec.winRate}%)`,
          }),
        ])
      );
    }

    if (viewState.onOpenCareerAnalyzer) {
      cardChildren.push(
        createEl('button', {
          type: 'button',
          className: 'cn-oak__cc-report-cta',
          dataset: { action: 'open-career-analyzer' },
          text: t('oak.chesscom_progress.open_report_cta'),
          on: { click: () => viewState.onOpenCareerAnalyzer() },
        })
      );
    }

    return createEl(
      'section',
      {
        className: 'cn-oak__cc-dashboard',
        dataset: { activeFormat: prog.activeFormat },
      },
      cardChildren
    );
  }

  function buildUnlinkedConnectBanner() {
    const t = viewState.t;
    const children = [
      createEl('div', { className: 'cn-oak__connect-copy' }, [
        createEl('span', {
          className: 'cn-oak__connect-icon',
          attrs: { 'aria-hidden': 'true' },
          text: '♟️',
        }),
        createEl('p', {
          className: 'cn-oak__connect-text',
          text: t('oak.chesscom_progress.unlinked_banner'),
        }),
      ]),
    ];

    if (viewState.onConnectChessCom) {
      children.push(
        createEl('button', {
          type: 'button',
          className: 'cn-oak__connect-cta',
          dataset: { action: 'connect-chesscom' },
          text: t('oak.chesscom_progress.connect_cta'),
          on: { click: () => viewState.onConnectChessCom() },
        })
      );
    }

    return createEl('section', { className: 'cn-oak__connect-banner' }, children);
  }

  function buildTrainingFuelCard() {
    const t = viewState.t;
    const ps = viewState.progState;
    const xp = Math.max(0, Math.trunc(Number(ps.xp ?? 0) || 0));
    const nuts = Math.max(0, Math.trunc(Number(ps.nutsBalance ?? 0) || 0));
    const stageNextXp = Math.max(1, Number(ps.xpNextStage ?? ps.nextStageXp ?? 350) || 350);
    const pct = Math.min(100, Math.max(4, Math.round((xp / stageNextXp) * 100)));

    return createEl('section', { className: 'cn-oak__fuel-card' }, [
      createEl('div', { className: 'cn-oak__fuel-head' }, [
        createEl('h3', {
          className: 'cn-oak__fuel-title',
          text: t('oak.chesscom_progress.training_fuel_title'),
        }),
        createEl('span', {
          className: 'cn-oak__fuel-sub',
          text: t('oak.chesscom_progress.training_fuel_sub', { xp, nuts }),
        }),
      ]),
      createEl(
        'div',
        {
          className: 'cn-oak__fuel-track',
          attrs: { 'aria-hidden': 'true' },
        },
        [
          createEl('div', {
            className: 'cn-oak__fuel-fill',
            style: { width: `${pct}%` },
          }),
        ]
      ),
    ]);
  }

  function buildStagesGallery() {
    const t = viewState.t;
    const isLinked = Boolean(viewState.chessComProgression);
    const currentStageId = isLinked
      ? viewState.chessComProgression.stageId
      : resolveStageIdFromState(viewState.progState);
    const currentOrder = (growthStages[currentStageId] ?? growthStages.acorn).order;

    const cards = STAGE_ORDER.map((stageId) => {
      const token = growthStages[stageId];
      const isCurrent = stageId === currentStageId;
      const isLocked = token.order > currentOrder;
      const isUnlocked = !isLocked;
      const stageTitle = t(token.titleKey);
      const eloRange = t(`progression.stage.${stageId}.elo_range`);

      const cls = ['cn-oak__stage-card'];
      if (isCurrent) cls.push('is-current');
      if (isLocked) cls.push('is-locked');
      else cls.push('is-unlocked');

      let badgeNode = null;
      if (isCurrent) {
        badgeNode = createEl('span', {
          className: 'cn-oak__stage-badge is-current',
          text: t('oak.current_stage_badge'),
        });
      } else if (isLocked) {
        badgeNode = createEl('span', {
          className: 'cn-oak__stage-badge is-locked',
          text: `🔒 ${t('oak.locked_stage_badge')}`,
        });
      } else if (isUnlocked) {
        badgeNode = createEl('span', {
          className: 'cn-oak__stage-badge is-done',
          text: `✓ ${t('achievements.unlocked_badge')}`,
        });
      }

      return createEl(
        'article',
        {
          className: cls.join(' '),
          dataset: { stage: stageId },
          style: {
            '--cn-stage-glow': token.glow,
            '--cn-stage-border': token.border,
            '--cn-stage-accent': token.accent,
          },
        },
        [
          createEl('div', { className: 'cn-oak__stage-art-wrap' }, [
            createEl('img', {
              className: 'cn-oak__stage-img',
              src: assetUrl(STAGE_ASSET_FILES[stageId]),
              alt: stageTitle,
              attrs: { width: '68', height: '68', decoding: 'async' },
            }),
          ]),
          badgeNode,
          createEl('h3', { className: 'cn-oak__stage-name', text: stageTitle }),
          createEl('span', { className: 'cn-oak__stage-elo', text: eloRange }),
        ]
      );
    });

    const headChildren = [
      createEl('h2', {
        className: 'cn-oak__section-title',
        text: t('oak.stages_section_title'),
      }),
    ];
    if (isLinked) {
      headChildren.push(
        createEl('p', {
          className: 'cn-oak__section-sub',
          text: t('oak.stages_elo_subtitle'),
        })
      );
    }

    return createEl('section', { className: 'cn-oak__section' }, [
      createEl('div', { className: 'cn-oak__section-head' }, headChildren),
      createEl('div', { className: 'cn-oak__stages-grid' }, cards),
    ]);
  }

  function selectSubTab(tabId, focusAfter = false) {
    const nextTab = normalizeOakTab(tabId);
    if (viewState.activeTab !== nextTab) {
      viewState.activeTab = nextTab;
      render();
    }
    if (focusAfter) {
      const btn = root.querySelector(`.cn-oak__tab-btn[data-oak-tab="${nextTab}"]`);
      if (btn && typeof btn.focus === 'function') btn.focus();
    }
  }

  function buildSubTabBar() {
    const t = viewState.t;
    const buttons = OAK_SUBTABS.map((tabId, index) => {
      const active = viewState.activeTab === tabId;
      return createEl('button', {
        type: 'button',
        id: `cn-oak-tab-${tabId}`,
        className: `cn-oak__tab-btn${active ? ' is-active' : ''}`,
        dataset: { oakTab: tabId },
        attrs: {
          role: 'tab',
          'aria-selected': String(active),
          'aria-controls': `cn-oak-panel-${tabId}`,
          tabindex: active ? '0' : '-1',
        },
        text: t(`oak.tabs.${tabId}`),
        on: {
          click: () => selectSubTab(tabId, false),
          keydown: (event) => {
            if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
              event.preventDefault();
              const step = event.key === 'ArrowLeft' ? -1 : 1;
              const nextIdx = (index + step + OAK_SUBTABS.length) % OAK_SUBTABS.length;
              selectSubTab(OAK_SUBTABS[nextIdx], true);
            } else if (event.key === 'Home') {
              event.preventDefault();
              selectSubTab(OAK_SUBTABS[0], true);
            } else if (event.key === 'End') {
              event.preventDefault();
              selectSubTab(OAK_SUBTABS[OAK_SUBTABS.length - 1], true);
            }
          },
        },
      });
    });

    return createEl(
      'div',
      {
        className: 'cn-oak__tabs',
        attrs: {
          role: 'tablist',
          'aria-label': t('oak.title'),
        },
      },
      buttons
    );
  }

  function buildBlunderJarCard() {
    const t = viewState.t;
    const ps = viewState.progState;
    const savedCount = Math.max(
      0,
      Math.trunc(Number(ps.blunderJarWeekly ?? ps.piecesSavedThisWeek ?? 0) || 0)
    );
    const target = Math.max(1, viewState.blunderJarTarget);
    const reward = Math.max(0, viewState.blunderJarReward);
    const pct = Math.min(100, Math.max(0, Math.round((savedCount / target) * 100)));
    const isClaimed = Boolean(viewState.blunderJarClaimedThisWeek);
    const isClaimable = Boolean(viewState.blunderJarClaimable) && !isClaimed;

    const progressSection = createEl('div', { className: 'cn-oak__jar-progress' }, [
      createEl('div', { className: 'cn-oak__jar-progress-head' }, [
        createEl('span', {
          className: 'cn-oak__jar-progress-label',
          text: t('oak.blunder_jar.goal_progress', { count: savedCount, target }),
        }),
      ]),
      createEl(
        'div',
        {
          className: 'cn-oak__jar-track',
          attrs: {
            role: 'progressbar',
            'aria-valuemin': '0',
            'aria-valuemax': String(target),
            'aria-valuenow': String(Math.min(savedCount, target)),
            'aria-label': t('oak.blunder_jar.goal_progress', { count: savedCount, target }),
          },
        },
        [
          createEl('div', {
            className: `cn-oak__jar-fill${isClaimable || isClaimed ? ' is-full' : ''}`,
            style: { width: `${pct}%` },
          }),
        ]
      ),
    ]);

    let actionNode = null;
    if (isClaimed) {
      actionNode = createEl('div', { className: 'cn-oak__jar-done-wrap' }, [
        createEl('span', {
          className: 'cn-oak__jar-done-pill',
          text: `✓ ${t('oak.blunder_jar.cracked_done')}`,
        }),
      ]);
    } else if (isClaimable) {
      actionNode = createEl('button', {
        type: 'button',
        className: 'cn-oak__jar-crack-btn',
        dataset: { claimBlunderJar: 'true' },
        text: t('oak.blunder_jar.crack_cta', { reward }),
        on: {
          click: () => viewState.onClaimBlunderJar(),
        },
      });
    }

    return createEl(
      'section',
      { className: `cn-oak__jar-card${isClaimable ? ' is-claimable' : ''}` },
      [
        createEl('div', { className: 'cn-oak__jar-top' }, [
          createEl('div', { className: 'cn-oak__jar-vessel', attrs: { 'aria-hidden': 'true' } }, [
            createEl('span', { className: 'cn-oak__jar-icon', text: '🏺' }),
            createEl('span', { className: 'cn-oak__jar-count', text: String(savedCount) }),
          ]),
          createEl('div', { className: 'cn-oak__jar-copy' }, [
            createEl('h2', { className: 'cn-oak__jar-title', text: t('blunder_jar.title') }),
            createEl('p', {
              className: 'cn-oak__jar-sub',
              text: t('blunder_jar.subtitle', { count: savedCount }),
            }),
          ]),
        ]),
        progressSection,
        actionNode,
        createEl('div', { className: 'cn-oak__jar-coach' }, [
          createEl('img', {
            className: 'cn-oak__jar-avatar',
            src: assetUrl('coach_nutty.png'),
            alt: t('mascot.names.coach_squirrel'),
            attrs: { width: '40', height: '40', decoding: 'async' },
          }),
          createEl('p', { className: 'cn-oak__jar-quote', text: t('blunder_jar.coach_quote') }),
        ]),
      ]
    );
  }

  function buildShopPreview(item) {
    if (item.category === 'board_theme' && item.boardThemeId && boardThemes[item.boardThemeId]) {
      const themeObj = boardThemes[item.boardThemeId];
      return createEl(
        'div',
        { className: 'cn-oak__shop-swatch', attrs: { 'aria-hidden': 'true' } },
        [
          createEl('span', { style: { background: themeObj.lightSquare } }),
          createEl('span', { style: { background: themeObj.darkSquare } }),
          createEl('span', { style: { background: themeObj.darkSquare } }),
          createEl('span', { style: { background: themeObj.lightSquare } }),
        ]
      );
    }

    return createEl(
      'div',
      {
        className: `cn-oak__shop-icon is-${item.id}`,
        attrs: { 'aria-hidden': 'true' },
      },
      [item.icon ?? SHOP_ITEM_ICONS[item.id] ?? '🌰']
    );
  }

  function buildShopSection() {
    const t = viewState.t;
    const ps = viewState.progState;
    const nutsBalance = Math.max(0, Math.trunc(Number(ps.nutsBalance ?? 0) || 0));
    const ownedList = Array.isArray(ps.ownedItems) ? ps.ownedItems : ['frame_classic'];
    const equippedFrame = ps.equippedFrame ?? 'frame_classic';
    const equippedBoardTheme = ps.equippedBoardTheme ?? 'woodland';
    const shields = Math.max(0, Math.trunc(Number(ps.streakFreezeCount ?? 0) || 0));

    const itemNodes = viewState.shopItems.map((item) => {
      const isConsumable = item.category === 'consumable';
      const isOwned = !isConsumable && (ownedList.includes(item.id) || Boolean(item.ownedByDefault));
      const isEquipped =
        (item.category === 'avatar_frame' && equippedFrame === item.id) ||
        (item.category === 'board_theme' && equippedBoardTheme === item.boardThemeId);
      const maxStack = item.maxStack ?? 2;
      const isMaxedConsumable = isConsumable && shields >= maxStack;
      const cost = Math.max(0, Math.trunc(Number(item.cost ?? 0) || 0));
      const canAfford = nutsBalance >= cost;

      const nameKey = item.nameKey ?? `shop.items.${item.id}.name`;
      const descKey = item.descKey ?? `shop.items.${item.id}.desc`;

      const footerChildren = [];

      if (isEquipped) {
        footerChildren.push(
          createEl('span', {
            className: 'cn-oak__shop-status is-equipped',
            text: `✓ ${t('shop.equipped_badge')}`,
          })
        );
      } else if (isOwned) {
        footerChildren.push(
          createEl('button', {
            type: 'button',
            className: 'cn-oak__shop-btn is-equip',
            dataset: { equipItem: item.id },
            text: t('shop.equip_cta'),
            on: { click: () => viewState.onEquipItem(item.id) },
          })
        );
      } else if (isMaxedConsumable) {
        footerChildren.push(
          createEl('span', {
            className: 'cn-oak__shop-status is-maxed',
            text: `✓ ${t('oak.shields_count', { count: shields })}`,
          })
        );
      } else {
        footerChildren.push(
          createEl('button', {
            type: 'button',
            className: `cn-oak__shop-btn is-buy${canAfford ? '' : ' is-insufficient'}`,
            dataset: { buyItem: item.id },
            disabled: !canAfford,
            text: t('shop.buy_cta', { cost }),
            on: {
              click: () => {
                if (!canAfford) return;
                viewState.onBuyItem(item.id);
              },
            },
          })
        );
        if (!canAfford) {
          footerChildren.push(
            createEl('span', {
              className: 'cn-oak__shop-hint',
              text: t('shop.insufficient_nuts'),
            })
          );
        }
      }

      return createEl(
        'article',
        {
          className: `cn-oak__shop-card${isEquipped ? ' is-equipped' : ''}`,
          dataset: { shopItem: item.id },
        },
        [
          createEl('div', { className: 'cn-oak__shop-row' }, [
            buildShopPreview(item),
            createEl('div', { className: 'cn-oak__shop-copy' }, [
              createEl('h3', { className: 'cn-oak__shop-name', text: t(nameKey) }),
              createEl('p', { className: 'cn-oak__shop-desc', text: t(descKey) }),
            ]),
          ]),
          createEl('div', { className: 'cn-oak__shop-footer' }, footerChildren),
        ]
      );
    });

    return createEl('section', { className: 'cn-oak__section' }, [
      createEl('div', { className: 'cn-oak__section-head' }, [
        createEl('h2', { className: 'cn-oak__section-title', text: t('shop.title') }),
        createEl('p', {
          className: 'cn-oak__section-sub',
          text: t('oak.shop_section_subtitle'),
        }),
      ]),
      createEl('div', { className: 'cn-oak__shop-list' }, itemNodes),
    ]);
  }

  function buildAchievementsSection() {
    const t = viewState.t;
    const list = normalizeAchievements(viewState.achievements, viewState.progState);

    const badgeNodes = list.map((ach) =>
      createEl(
        'article',
        {
          className: `cn-oak__badge-card${ach.unlocked ? ' is-unlocked' : ' is-locked'}`,
          dataset: { achievement: ach.id },
        },
        [
          createEl('div', { className: 'cn-oak__badge-top' }, [
            createEl('span', {
              className: 'cn-oak__badge-icon',
              attrs: { 'aria-hidden': 'true' },
              text: ach.icon,
            }),
            ach.unlocked
              ? createEl('span', {
                  className: 'cn-oak__badge-status',
                  text: t('achievements.unlocked_badge'),
                })
              : null,
          ]),
          createEl('h3', { className: 'cn-oak__badge-name', text: t(ach.nameKey) }),
          createEl('p', { className: 'cn-oak__badge-desc', text: t(ach.descKey) }),
        ]
      )
    );

    return createEl('section', { className: 'cn-oak__section' }, [
      createEl('h2', {
        className: 'cn-oak__section-title',
        text: t('achievements.section_title'),
      }),
      createEl('div', { className: 'cn-oak__badges-grid' }, badgeNodes),
    ]);
  }

  function render() {
    root.replaceChildren();

    const shellChildren = [buildHeader(), buildSubTabBar()];

    if (viewState.toastMessage) {
      shellChildren.push(
        createEl('div', {
          className: 'cn-oak__toast',
          attrs: { role: 'status', 'aria-live': 'polite' },
          text: viewState.toastMessage,
        })
      );
    }

    const activeTab = viewState.activeTab;
    let panelChildren = [];
    if (activeTab === 'growth') {
      if (viewState.chessComProgression) {
        panelChildren = [
          buildChessComProgressDashboard(),
          buildStagesGallery(),
          buildTrainingFuelCard(),
          buildBlunderJarCard(),
        ];
      } else {
        panelChildren = [
          buildUnlinkedConnectBanner(),
          buildStagesGallery(),
          buildBlunderJarCard(),
        ];
      }
    } else if (activeTab === 'shop') {
      panelChildren = [buildShopSection()];
    } else {
      panelChildren = [buildAchievementsSection()];
    }

    shellChildren.push(
      createEl(
        'div',
        {
          id: `cn-oak-panel-${activeTab}`,
          className: 'cn-oak__tabpanel',
          dataset: { oakPanel: activeTab },
          attrs: {
            role: 'tabpanel',
            'aria-labelledby': `cn-oak-tab-${activeTab}`,
          },
        },
        panelChildren
      )
    );

    root.appendChild(createEl('div', { className: 'cn-oak__shell' }, shellChildren));
  }

  function update(nextProps = {}) {
    if (typeof nextProps.t === 'function') viewState.t = nextProps.t;
    if (nextProps.state && typeof nextProps.state === 'object') {
      viewState.progState = { ...nextProps.state };
    }
    if (nextProps.shopItems !== undefined) {
      viewState.shopItems = normalizeShopItems(nextProps.shopItems);
    }
    if (nextProps.achievements !== undefined) {
      viewState.achievements = nextProps.achievements;
    }
    if (typeof nextProps.assetBasePath === 'string') {
      viewState.assetBasePath = nextProps.assetBasePath;
    }
    if (nextProps.assets && typeof nextProps.assets === 'object') {
      viewState.assets = nextProps.assets;
    }
    if (nextProps.toastMessage !== undefined) {
      viewState.toastMessage =
        typeof nextProps.toastMessage === 'string' && nextProps.toastMessage.length > 0
          ? nextProps.toastMessage
          : null;
    }
    if (nextProps.activeTab !== undefined && OAK_SUBTABS.includes(nextProps.activeTab)) {
      viewState.activeTab = nextProps.activeTab;
    }
    if (nextProps.blunderJarTarget !== undefined) {
      viewState.blunderJarTarget = Math.max(1, Math.trunc(Number(nextProps.blunderJarTarget) || 15));
    }
    if (nextProps.blunderJarReward !== undefined) {
      viewState.blunderJarReward = Math.max(0, Math.trunc(Number(nextProps.blunderJarReward) || 0));
    }
    if (nextProps.blunderJarClaimable !== undefined) {
      viewState.blunderJarClaimable = Boolean(nextProps.blunderJarClaimable);
    }
    if (nextProps.blunderJarClaimedThisWeek !== undefined) {
      viewState.blunderJarClaimedThisWeek = Boolean(nextProps.blunderJarClaimedThisWeek);
    }
    if (typeof nextProps.onClaimBlunderJar === 'function') {
      viewState.onClaimBlunderJar = nextProps.onClaimBlunderJar;
    }
    if (typeof nextProps.onBuyItem === 'function') viewState.onBuyItem = nextProps.onBuyItem;
    if (typeof nextProps.onEquipItem === 'function') viewState.onEquipItem = nextProps.onEquipItem;
    if (nextProps.chessComProgression !== undefined) {
      viewState.chessComProgression = normalizeChessComProgression(nextProps.chessComProgression);
    }
    if (nextProps.onSelectEloFormat !== undefined) {
      viewState.onSelectEloFormat =
        typeof nextProps.onSelectEloFormat === 'function' ? nextProps.onSelectEloFormat : null;
    }
    if (nextProps.onOpenCareerAnalyzer !== undefined) {
      viewState.onOpenCareerAnalyzer =
        typeof nextProps.onOpenCareerAnalyzer === 'function'
          ? nextProps.onOpenCareerAnalyzer
          : null;
    }
    if (nextProps.onConnectChessCom !== undefined) {
      viewState.onConnectChessCom =
        typeof nextProps.onConnectChessCom === 'function' ? nextProps.onConnectChessCom : null;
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

export const OakProfileView = createOakProfileView;
export default createOakProfileView;
