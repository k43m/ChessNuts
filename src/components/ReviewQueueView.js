import { mascotStates } from '../theme/theme.js';
import {
  createEl,
  defaultT,
  mountIfContainer,
  resolveAsset,
} from './domUtils.js';

const TYPE_ICONS = Object.freeze({
  reflex: '⚡',
  cct: '🔍',
  opening: '📖',
  revenge: '🔁',
  endgame: '♟️',
});

const VALID_STEP_TYPES = new Set(['reflex', 'cct', 'opening', 'revenge', 'endgame']);
const MASTERY_TARGET = 3;
const HUB_SUBTABS = Object.freeze(['games', 'blunders', 'analyzer']);
const DRAW_RESULTS = new Set([
  'agreed',
  'stalemate',
  'repetition',
  'insufficient',
  '50move',
  'timevsinsufficient',
  'draw',
]);

function normalizeSubTab(value) {
  return HUB_SUBTABS.includes(value) ? value : 'games';
}

function normalizeGamesHub(raw) {
  if (!raw || typeof raw !== 'object' || !raw.enabled) {
    return null;
  }
  return {
    enabled: true,
    activeSubTab: normalizeSubTab(raw.activeSubTab),
    username:
      typeof raw.username === 'string' && raw.username.trim().length > 0
        ? raw.username.trim()
        : null,
    recentGames: Array.isArray(raw.recentGames) ? raw.recentGames : [],
    syncing: Boolean(raw.syncing),
    scanningGameUrl:
      typeof raw.scanningGameUrl === 'string' && raw.scanningGameUrl.trim().length > 0
        ? raw.scanningGameUrl.trim()
        : null,
    scanResultsByUrl:
      raw.scanResultsByUrl && typeof raw.scanResultsByUrl === 'object'
        ? raw.scanResultsByUrl
        : {},
  };
}

function formatDiamondAccuracy(val) {
  const num = Number(val);
  if (!Number.isFinite(num) || num < 0 || num > 100) return null;
  return Math.round(num * 10) / 10;
}

function classifyGameResult(code) {
  const normalized = String(code ?? '').trim().toLowerCase();
  if (normalized === 'win') return 'win';
  if (DRAW_RESULTS.has(normalized)) return 'draw';
  return 'loss';
}

function extractScanResultCount(entry) {
  if (entry === null || entry === undefined) return null;
  if (typeof entry === 'number' && Number.isFinite(entry)) {
    return Math.max(0, Math.trunc(entry));
  }
  if (typeof entry === 'object') {
    const raw =
      entry.count ??
      entry.found ??
      entry.blundersFound ??
      (Array.isArray(entry.blunders) ? entry.blunders.length : null);
    const num = Number(raw);
    if (Number.isFinite(num)) return Math.max(0, Math.trunc(num));
  }
  return null;
}

/**
 * Create the Mistake Review Queue & V4.0 3-Sub-Tab "My Games" Hub view component
 * (Spec 06, V3.2 CN-068 & V4.0 Spec 09 CN-086).
 *
 * @param {object} [options]
 * @param {HTMLElement} [options.container]
 * @param {(key: string, params?: Record<string, string | number>) => string} [options.t]
 * @param {Array<{ id: string, type?: string, titleKey?: string, meta?: Record<string, string | number>, source?: string, cleanStreak?: number, isDue?: boolean }>} [options.items=[]]
 * @param {string} [options.assetBasePath='../mobile/']
 * @param {Record<string, string>} [options.assets]
 * @param {(items: Array<object>) => void} [options.onStartRevenge]
 * @param {(item: object) => void} [options.onRetryItem]
 * @param {(item: object) => void} [options.onSparItem]
 * @param {() => void} [options.onGoTrain]
 * @param {() => void} [options.onGoCoach]
 * @param {{
 *   enabled?: boolean,
 *   activeSubTab?: 'games' | 'blunders' | 'analyzer',
 *   username?: string | null,
 *   recentGames?: Array<object>,
 *   syncing?: boolean,
 *   scanningGameUrl?: string | null,
 *   scanResultsByUrl?: Record<string, number | { count?: number, found?: number }>,
 * } | null} [options.gamesHub=null]
 * @param {(subTab: 'games' | 'blunders' | 'analyzer') => void} [options.onSubTabChange]
 * @param {(game: object) => void} [options.onScanSingleGame]
 * @param {(game: object) => void} [options.onSparGame]
 * @param {() => void} [options.onSyncGames]
 * @param {(hostEl: HTMLElement) => void} [options.onMountAnalyzer]
 */
export function createReviewQueueView(options = {}) {
  const state = {
    t: typeof options.t === 'function' ? options.t : defaultT,
    items: Array.isArray(options.items) ? [...options.items] : [],
    assetBasePath: options.assetBasePath ?? '../mobile/',
    assets: options.assets ?? {},
    onStartRevenge: typeof options.onStartRevenge === 'function' ? options.onStartRevenge : () => {},
    onRetryItem: typeof options.onRetryItem === 'function' ? options.onRetryItem : () => {},
    onSparItem: typeof options.onSparItem === 'function' ? options.onSparItem : null,
    onGoTrain: typeof options.onGoTrain === 'function' ? options.onGoTrain : () => {},
    onGoCoach:
      typeof options.onGoCoach === 'function'
        ? options.onGoCoach
        : typeof options.onGoTrain === 'function'
          ? options.onGoTrain
          : () => {},
    gamesHub: normalizeGamesHub(options.gamesHub),
    onSubTabChange:
      typeof options.onSubTabChange === 'function' ? options.onSubTabChange : () => {},
    onScanSingleGame:
      typeof options.onScanSingleGame === 'function' ? options.onScanSingleGame : null,
    onSparGame: typeof options.onSparGame === 'function' ? options.onSparGame : null,
    onSyncGames: typeof options.onSyncGames === 'function' ? options.onSyncGames : null,
    onMountAnalyzer:
      typeof options.onMountAnalyzer === 'function' ? options.onMountAnalyzer : null,
  };

  const root = createEl('section', {
    className: 'cn-review',
  });
  let destroyed = false;

  function assetUrl(filename) {
    return resolveAsset(filename, state.assetBasePath, state.assets);
  }

  function buildEmptyState() {
    const t = state.t;
    const happy = mascotStates.happy;

    return createEl('article', { className: 'cn-review__empty-card' }, [
      createEl(
        'div',
        {
          className: `cn-review__empty-avatar-ring ${happy.animation}`,
          style: {
            '--cn-happy-ring': happy.ringColor,
            '--cn-happy-glow': happy.glowColor,
          },
        },
        [
          createEl('img', {
            className: 'cn-review__empty-avatar',
            src: assetUrl('coach_nutty.png'),
            alt: t('mascot.names.coach_squirrel'),
            attrs: { width: '76', height: '76', decoding: 'async' },
          }),
          createEl('span', {
            className: 'cn-review__empty-sparkle',
            attrs: { 'aria-hidden': 'true' },
            text: '✨',
          }),
        ]
      ),
      createEl('h1', { className: 'cn-review__empty-title', text: t('review.empty_title') }),
      createEl('p', { className: 'cn-review__empty-body', text: t('review.empty_body') }),
      createEl('button', {
        type: 'button',
        className: 'cn-review__empty-cta',
        text: t('review.empty_cta'),
        on: { click: () => state.onGoTrain() },
      }),
    ]);
  }

  function buildPopulatedState() {
    const t = state.t;
    const count = state.items.length;

    const header = createEl('header', { className: 'cn-review__header' }, [
      createEl('h1', { className: 'cn-review__title', text: t('review.title') }),
      createEl('p', { className: 'cn-review__subtitle', text: t('review.subtitle') }),
    ]);

    const revengeCta = createEl(
      'button',
      {
        type: 'button',
        className: 'cn-review__revenge-cta',
        on: { click: () => state.onStartRevenge([...state.items]) },
      },
      [
        createEl('span', { attrs: { 'aria-hidden': 'true' }, text: '🔥' }),
        createEl('span', { text: t('review.revenge_cta', { count }) }),
      ]
    );

    const itemNodes = state.items.map((item) => {
      const stepType = VALID_STEP_TYPES.has(item.type) ? item.type : 'revenge';
      const done = Math.min(MASTERY_TARGET, Math.max(0, Math.trunc(Number(item.cleanStreak ?? 0) || 0)));
      const isDue = item.isDue !== false;
      const titleMeta = item.meta && typeof item.meta === 'object' ? item.meta : {};
      const titleText = item.titleKey ? t(item.titleKey, titleMeta) : t('session.step_types.revenge');

      const leftBadges = [
        createEl('span', { className: 'cn-review__type-pill' }, [
          createEl('span', { attrs: { 'aria-hidden': 'true' }, text: TYPE_ICONS[stepType] ?? '🔁' }),
          createEl('span', { text: t(`session.step_types.${stepType}`) }),
        ]),
      ];

      if (item.source === 'chesscom') {
        leftBadges.push(
          createEl('span', { className: 'cn-review__source-pill is-chesscom' }, [
            createEl('span', { attrs: { 'aria-hidden': 'true' }, text: '♟️' }),
            createEl('span', { text: t('chesscom.blunder_source_badge') }),
          ])
        );
      }

      const badges = [createEl('div', { className: 'cn-review__card-badges-left' }, leftBadges)];

      if (isDue) {
        badges.push(
          createEl('span', {
            className: 'cn-review__due-pill',
            text: t('review.due_badge'),
          })
        );
      }

      const pips = createEl('span', { className: 'cn-review__pips', attrs: { 'aria-hidden': 'true' } }, [
        createEl('span', { className: `cn-review__pip${done >= 1 ? ' is-filled' : ''}` }),
        createEl('span', { className: `cn-review__pip${done >= 2 ? ' is-filled' : ''}` }),
        createEl('span', { className: `cn-review__pip${done >= 3 ? ' is-filled' : ''}` }),
      ]);

      const actionButtons = [];
      if (state.onSparItem) {
        actionButtons.push(
          createEl('button', {
            type: 'button',
            className: 'cn-review__spar-btn',
            dataset: { sparId: item.id },
            text: t('review.spar_from_here'),
            on: { click: () => state.onSparItem(item) },
          })
        );
      }

      actionButtons.push(
        createEl('button', {
          type: 'button',
          className: 'cn-review__retry-btn',
          dataset: { retryId: item.id },
          text: t('review.item_retry_cta'),
          on: { click: () => state.onRetryItem(item) },
        })
      );

      return createEl(
        'article',
        {
          className: `cn-review__card${item.source === 'chesscom' ? ' is-chesscom' : ''}`,
          dataset: { itemId: item.id, source: item.source ?? 'drill' },
        },
        [
          createEl('div', { className: 'cn-review__card-badges' }, badges),
          createEl('h2', { className: 'cn-review__card-title', text: titleText }),
          createEl('div', { className: 'cn-review__card-footer' }, [
            createEl('div', { className: 'cn-review__mastery' }, [
              pips,
              createEl('span', {
                className: 'cn-review__mastery-text',
                text: t('review.mastered_progress', { done, total: MASTERY_TARGET }),
              }),
            ]),
            createEl('div', { className: 'cn-review__card-actions' }, actionButtons),
          ]),
        ]
      );
    });

    return [
      header,
      revengeCta,
      createEl('div', { className: 'cn-review__list' }, itemNodes),
    ];
  }

  function selectHubSubTab(subTab, focusAfter = false) {
    if (!state.gamesHub || destroyed) return;
    const next = normalizeSubTab(subTab);
    if (state.gamesHub.activeSubTab !== next) {
      const wasAttached = Boolean(root.parentNode);
      state.gamesHub = { ...state.gamesHub, activeSubTab: next };
      state.onSubTabChange(next);
      if (destroyed || (wasAttached && !root.parentNode)) return;
      render();
    }
    if (focusAfter) {
      const btn = root.querySelector(`.cn-review__subtab-btn[data-subtab="${next}"]`);
      if (btn && typeof btn.focus === 'function') btn.focus();
    }
  }

  function buildHubSubTabBar() {
    const t = state.t;
    const hub = state.gamesHub;
    const active = hub.activeSubTab;
    const blunderCount = state.items.length;

    const buttons = HUB_SUBTABS.map((subTab, index) => {
      const isSelected = active === subTab;
      const children = [
        createEl('span', {
          className: 'cn-review__subtab-label',
          text: t(`games_hub.tabs.${subTab}`),
        }),
      ];

      if (subTab === 'blunders' && blunderCount > 0) {
        children.push(
          createEl('span', {
            className: 'cn-review__subtab-badge',
            text: blunderCount > 99 ? '99+' : String(blunderCount),
          })
        );
      }

      return createEl(
        'button',
        {
          type: 'button',
          id: `cn-review-tab-${subTab}`,
          className: `cn-review__subtab-btn${isSelected ? ' is-active' : ''}`,
          dataset: { subtab: subTab },
          attrs: {
            role: 'tab',
            'aria-selected': String(isSelected),
            'aria-controls': `cn-review-panel-${subTab}`,
            tabindex: isSelected ? '0' : '-1',
          },
          on: {
            click: () => selectHubSubTab(subTab, false),
            keydown: (event) => {
              let nextIdx = -1;
              if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
                nextIdx = (index - 1 + HUB_SUBTABS.length) % HUB_SUBTABS.length;
              } else if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
                nextIdx = (index + 1) % HUB_SUBTABS.length;
              } else if (event.key === 'Home') {
                nextIdx = 0;
              } else if (event.key === 'End') {
                nextIdx = HUB_SUBTABS.length - 1;
              }
              if (nextIdx !== -1) {
                event.preventDefault();
                selectHubSubTab(HUB_SUBTABS[nextIdx], true);
              }
            },
          },
        },
        children
      );
    });

    return createEl(
      'div',
      {
        className: 'cn-review__subtabs',
        attrs: {
          role: 'tablist',
          'aria-label': t('nav.review'),
        },
      },
      buttons
    );
  }

  function buildGamesPanel() {
    const t = state.t;
    const hub = state.gamesHub;

    if (!hub.username) {
      return [
        createEl('article', { className: 'cn-review__unlinked-card' }, [
          createEl('span', {
            className: 'cn-review__unlinked-icon',
            attrs: { 'aria-hidden': 'true' },
            text: '♟️',
          }),
          createEl('h1', {
            className: 'cn-review__unlinked-title',
            text: t('games_hub.unlinked_title'),
          }),
          createEl('p', {
            className: 'cn-review__unlinked-body',
            text: t('games_hub.unlinked_body'),
          }),
          createEl('button', {
            type: 'button',
            className: 'cn-review__unlinked-cta',
            dataset: { action: 'go-coach' },
            text: t('games_hub.unlinked_cta'),
            on: { click: () => state.onGoCoach() },
          }),
        ]),
      ];
    }

    const headerChildren = [
      createEl('div', { className: 'cn-review__games-head-copy' }, [
        createEl('h1', { className: 'cn-review__title', text: t('games_hub.title') }),
        createEl('p', { className: 'cn-review__subtitle', text: t('games_hub.subtitle') }),
      ]),
    ];

    if (state.onSyncGames) {
      headerChildren.push(
        createEl('button', {
          type: 'button',
          className: `cn-review__sync-btn${hub.syncing ? ' is-syncing' : ''}`,
          disabled: hub.syncing,
          dataset: { action: 'sync-games' },
          text: hub.syncing ? '…' : t('games_hub.sync_cta'),
          on: {
            click: () => {
              if (!hub.syncing && state.onSyncGames) state.onSyncGames();
            },
          },
        })
      );
    }

    const header = createEl('header', { className: 'cn-review__games-header' }, headerChildren);

    if (!Array.isArray(hub.recentGames) || hub.recentGames.length === 0) {
      return [
        header,
        createEl('article', { className: 'cn-review__empty-games' }, [
          createEl('span', {
            className: 'cn-review__empty-games-icon',
            attrs: { 'aria-hidden': 'true' },
            text: '📋',
          }),
          createEl('p', {
            className: 'cn-review__empty-games-text',
            text: t('games_hub.empty_games'),
          }),
        ]),
      ];
    }

    const userLower = hub.username.toLowerCase();
    const gameCards = hub.recentGames.map((game, idx) => {
      const whiteName = typeof game?.white?.username === 'string' ? game.white.username : '';
      const blackName = typeof game?.black?.username === 'string' ? game.black.username : '';
      const isWhite =
        whiteName.toLowerCase() === userLower ||
        (blackName.toLowerCase() !== userLower && whiteName.length > 0);
      const playerSide = isWhite ? 'white' : 'black';
      const playerObj = isWhite ? game?.white : game?.black;
      const oppObj = isWhite ? game?.black : game?.white;

      const opponentName =
        typeof oppObj?.username === 'string' && oppObj.username.trim().length > 0
          ? oppObj.username.trim()
          : '?';
      const oppRatingNum = Number(oppObj?.rating);
      const oppRating =
        Number.isFinite(oppRatingNum) && oppRatingNum > 0 ? Math.round(oppRatingNum) : null;

      const outcome = classifyGameResult(playerObj?.result);
      const timeClass = String(game?.time_class ?? '').trim().toLowerCase();
      const formatLabel =
        timeClass === 'rapid' ? t('coach.format_rapid') : t('coach.format_blitz');

      const openingName =
        typeof game?.openingName === 'string' && game.openingName.trim().length > 0
          ? game.openingName.trim()
          : null;

      const diamondAcc = formatDiamondAccuracy(game?.accuracies?.[playerSide]);
      const gameUrl = typeof game?.url === 'string' && game.url.trim().length > 0 ? game.url.trim() : '';
      const isScanningThis = Boolean(hub.scanningGameUrl && gameUrl && hub.scanningGameUrl === gameUrl);
      const scanCount =
        gameUrl && Object.prototype.hasOwnProperty.call(hub.scanResultsByUrl, gameUrl)
          ? extractScanResultCount(hub.scanResultsByUrl[gameUrl])
          : null;

      const metaPills = [
        createEl('span', {
          className: `cn-review__outcome-pill is-${outcome}`,
          text: t(`games_hub.result_${outcome}`),
        }),
        createEl('span', {
          className: 'cn-review__format-pill',
          text: formatLabel,
        }),
      ];

      if (diamondAcc !== null) {
        metaPills.push(
          createEl('span', {
            className: 'cn-review__diamond-badge',
            text: t('games_hub.diamond_acc', { pct: diamondAcc }),
          })
        );
      }

      const actionNodes = [];

      if (gameUrl) {
        actionNodes.push(
          createEl('a', {
            className: 'cn-review__game-btn is-diamond',
            href: gameUrl,
            target: '_blank',
            rel: 'noopener noreferrer',
            dataset: { action: 'open-diamond' },
            text: t('games_hub.btn_diamond'),
          })
        );
      }

      actionNodes.push(
        createEl('button', {
          type: 'button',
          className: `cn-review__game-btn is-scan${isScanningThis ? ' is-scanning' : ''}`,
          disabled: isScanningThis || !state.onScanSingleGame,
          dataset: { action: 'scan-game', gameIndex: String(idx) },
          text: isScanningThis ? t('games_hub.btn_scanning') : t('games_hub.btn_scan'),
          on: {
            click: () => {
              if (!isScanningThis && state.onScanSingleGame) {
                state.onScanSingleGame(game);
              }
            },
          },
        })
      );

      actionNodes.push(
        createEl('button', {
          type: 'button',
          className: 'cn-review__game-btn is-spar',
          disabled: !state.onSparGame,
          dataset: { action: 'spar-game', gameIndex: String(idx) },
          text: t('games_hub.btn_spar'),
          on: {
            click: () => {
              if (state.onSparGame) state.onSparGame(game);
            },
          },
        })
      );

      const cardChildren = [
        createEl('div', { className: 'cn-review__game-top' }, [
          createEl('div', { className: 'cn-review__game-opponent-wrap' }, [
            createEl('span', {
              className: `cn-review__color-dot is-${playerSide}`,
              attrs: { 'aria-hidden': 'true' },
              text: isWhite ? '⬜' : '⬛',
            }),
            createEl('h2', {
              className: 'cn-review__game-opponent',
              text: t('games_hub.vs_opponent', { opponent: opponentName }),
            }),
            oppRating !== null
              ? createEl('span', {
                  className: 'cn-review__game-opp-elo',
                  text: `(${oppRating})`,
                })
              : null,
          ]),
          createEl('div', { className: 'cn-review__game-pills' }, metaPills),
        ]),
      ];

      if (openingName) {
        cardChildren.push(
          createEl('p', {
            className: 'cn-review__game-opening',
            text: openingName,
          })
        );
      }

      cardChildren.push(createEl('div', { className: 'cn-review__game-actions' }, actionNodes));

      if (scanCount !== null) {
        const scanText =
          scanCount === 0
            ? t('games_hub.scan_clean')
            : scanCount === 1
              ? t('games_hub.scan_found_one')
              : t('games_hub.scan_found_many', { count: scanCount });
        cardChildren.push(
          createEl('p', {
            className: `cn-review__game-scan-status ${scanCount > 0 ? 'is-found' : 'is-clean'}`,
            attrs: { role: 'status', 'aria-live': 'polite' },
            text: scanText,
          })
        );
      }

      return createEl(
        'article',
        {
          className: `cn-review__game-card is-outcome-${outcome}`,
          dataset: {
            gameUrl: gameUrl || undefined,
            outcome,
            side: playerSide,
          },
        },
        cardChildren
      );
    });

    return [header, createEl('div', { className: 'cn-review__games-list' }, gameCards)];
  }

  function render() {
    root.replaceChildren();
    const hub = state.gamesHub;

    // 100% backwards-compatible mode when gamesHub?.enabled is falsy
    if (!hub || !hub.enabled) {
      root.classList.remove('is-hub');
      const shellChildren =
        state.items.length === 0 ? [buildEmptyState()] : buildPopulatedState();
      root.appendChild(createEl('div', { className: 'cn-review__shell' }, shellChildren));
      return;
    }

    root.classList.add('is-hub');
    const activeSubTab = hub.activeSubTab;
    let analyzerHost = null;
    let panelChildren = [];

    if (activeSubTab === 'games') {
      panelChildren = buildGamesPanel();
    } else if (activeSubTab === 'blunders') {
      panelChildren = state.items.length === 0 ? [buildEmptyState()] : buildPopulatedState();
    } else {
      analyzerHost = createEl('div', {
        className: 'cn-review__analyzer-host',
        dataset: { analyzerHost: 'true' },
      });
      panelChildren = [analyzerHost];
    }

    const panel = createEl(
      'div',
      {
        id: `cn-review-panel-${activeSubTab}`,
        className: `cn-review__panel is-${activeSubTab}`,
        dataset: { hubPanel: activeSubTab },
        attrs: {
          role: 'tabpanel',
          'aria-labelledby': `cn-review-tab-${activeSubTab}`,
        },
      },
      panelChildren
    );

    const shell = createEl('div', { className: 'cn-review__shell' }, [
      buildHubSubTabBar(),
      panel,
    ]);

    root.appendChild(shell);

    if (analyzerHost && state.onMountAnalyzer) {
      state.onMountAnalyzer(analyzerHost);
    }
  }

  function update(nextProps = {}) {
    if (typeof nextProps.t === 'function') state.t = nextProps.t;
    if (Array.isArray(nextProps.items)) state.items = [...nextProps.items];
    if (typeof nextProps.assetBasePath === 'string') {
      state.assetBasePath = nextProps.assetBasePath;
    }
    if (nextProps.assets && typeof nextProps.assets === 'object') {
      state.assets = nextProps.assets;
    }
    if (typeof nextProps.onStartRevenge === 'function') {
      state.onStartRevenge = nextProps.onStartRevenge;
    }
    if (typeof nextProps.onRetryItem === 'function') {
      state.onRetryItem = nextProps.onRetryItem;
    }
    if (nextProps.onSparItem !== undefined) {
      state.onSparItem = typeof nextProps.onSparItem === 'function' ? nextProps.onSparItem : null;
    }
    if (typeof nextProps.onGoTrain === 'function') {
      state.onGoTrain = nextProps.onGoTrain;
    }
    if (typeof nextProps.onGoCoach === 'function') {
      state.onGoCoach = nextProps.onGoCoach;
    }
    if (nextProps.gamesHub !== undefined) {
      state.gamesHub = normalizeGamesHub(nextProps.gamesHub);
    }
    if (typeof nextProps.onSubTabChange === 'function') {
      state.onSubTabChange = nextProps.onSubTabChange;
    }
    if (nextProps.onScanSingleGame !== undefined) {
      state.onScanSingleGame =
        typeof nextProps.onScanSingleGame === 'function' ? nextProps.onScanSingleGame : null;
    }
    if (nextProps.onSparGame !== undefined) {
      state.onSparGame = typeof nextProps.onSparGame === 'function' ? nextProps.onSparGame : null;
    }
    if (nextProps.onSyncGames !== undefined) {
      state.onSyncGames =
        typeof nextProps.onSyncGames === 'function' ? nextProps.onSyncGames : null;
    }
    if (nextProps.onMountAnalyzer !== undefined) {
      state.onMountAnalyzer =
        typeof nextProps.onMountAnalyzer === 'function' ? nextProps.onMountAnalyzer : null;
    }
    render();
  }

  function destroy() {
    destroyed = true;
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

export const ReviewQueueView = createReviewQueueView;
export default createReviewQueueView;
