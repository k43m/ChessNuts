import {
  createEl,
  defaultT,
  mountIfContainer,
} from './domUtils.js';

export const TRAIN_TRACKS = Object.freeze([
  Object.freeze({
    id: 'blunder_radar',
    icon: '🎯',
    accent: 'forest',
    titleKey: 'train_hub.blunder_radar.title',
    descKey: 'train_hub.blunder_radar.desc',
  }),
  Object.freeze({
    id: 'opening_survival',
    icon: '📖',
    accent: 'gold',
    titleKey: 'train_hub.opening_survival.title',
    descKey: 'train_hub.opening_survival.desc',
  }),
  Object.freeze({
    id: 'skills_lab',
    icon: '♟️',
    accent: 'teal',
    titleKey: 'train_hub.skills_lab.title',
    descKey: 'train_hub.skills_lab.desc',
  }),
  Object.freeze({
    id: 'capablanca_classics',
    icon: '👑',
    accent: 'royal',
    titleKey: 'train_hub.capablanca_classics.title',
    descKey: 'train_hub.capablanca_classics.desc',
  }),
  Object.freeze({
    id: 'tactics_calc',
    icon: '⚡',
    accent: 'crimson',
    titleKey: 'train_hub.tactics_calc.title',
    descKey: 'train_hub.tactics_calc.desc',
  }),
  Object.freeze({
    id: 'sparring_bot',
    icon: '🤖',
    accent: 'forest',
    titleKey: 'train_hub.sparring_bot.title',
    descKey: 'train_hub.sparring_bot.desc',
  }),
  Object.freeze({
    id: 'middlegame_lab',
    icon: '🧠',
    accent: 'teal',
    titleKey: 'train_hub.middlegame_lab.title',
    descKey: 'train_hub.middlegame_lab.desc',
  }),
  Object.freeze({
    id: 'career_analyzer',
    icon: '📊',
    accent: 'gold',
    titleKey: 'train_hub.career_analyzer.title',
    descKey: 'train_hub.career_analyzer.desc',
  }),
]);

export const OPENING_TIERS = Object.freeze(['under_1000', '1000_to_1400']);

export const TRAIN_HUB_TABS = Object.freeze(['drills', 'courses', 'arena']);

const TAB_TRACK_IDS = Object.freeze({
  drills: Object.freeze(['blunder_radar', 'skills_lab']),
  courses: Object.freeze(['capablanca_classics', 'tactics_calc', 'middlegame_lab']),
  arena: Object.freeze(['sparring_bot', 'career_analyzer']),
});

const TAB_ICONS = Object.freeze({
  drills: '🎯',
  courses: '👑',
  arena: '⚔️',
});

const TRACK_BY_ID = Object.freeze(
  TRAIN_TRACKS.reduce((acc, track) => {
    acc[track.id] = track;
    return acc;
  }, {})
);

function normalizeTier(value) {
  return OPENING_TIERS.includes(value) ? value : 'under_1000';
}

function normalizeTab(value) {
  return TRAIN_HUB_TABS.includes(value) ? value : 'drills';
}

/**
 * Create the Segmented 3-Tab TrainHub view component (Spec 03, Spec 05, V3.2 CN-068).
 *
 * @param {object} [options]
 * @param {HTMLElement} [options.container]
 * @param {(key: string, params?: Record<string, string | number>) => string} [options.t]
 * @param {Record<string, number>} [options.counts={}]
 * @param {(trackId: 'blunder_radar' | 'opening_survival' | 'skills_lab' | 'capablanca_classics' | 'tactics_calc' | 'sparring_bot' | 'middlegame_lab' | 'career_analyzer') => void} [options.onSelectTrack]
 * @param {'under_1000' | '1000_to_1400'} [options.openingTier='under_1000']
 * @param {(tierId: 'under_1000' | '1000_to_1400') => void} [options.onOpeningTierChange]
 * @param {'drills' | 'courses' | 'arena'} [options.activeTab='drills']
 * @param {(tabId: 'drills' | 'courses' | 'arena') => void} [options.onTabChange]
 */
export function createTrainHub(options = {}) {
  const state = {
    t: typeof options.t === 'function' ? options.t : defaultT,
    counts: options.counts && typeof options.counts === 'object' ? { ...options.counts } : {},
    onSelectTrack: typeof options.onSelectTrack === 'function' ? options.onSelectTrack : () => {},
    openingTier: normalizeTier(options.openingTier),
    onOpeningTierChange:
      typeof options.onOpeningTierChange === 'function' ? options.onOpeningTierChange : () => {},
    activeTab: normalizeTab(options.activeTab ?? options.initialTab),
    onTabChange: typeof options.onTabChange === 'function' ? options.onTabChange : () => {},
  };

  function selectTab(tabId, focusAfter) {
    const normalized = normalizeTab(tabId);
    if (state.activeTab !== normalized) {
      state.activeTab = normalized;
      state.onTabChange(normalized);
      render();
    }
    if (focusAfter) {
      const next = root.querySelector(`.cn-train-hub__tab-pill[data-train-tab="${normalized}"]`);
      if (next) next.focus();
    }
  }

  function buildSegmentedTabs(t) {
    const pills = TRAIN_HUB_TABS.map((tabId, index) => {
      const active = state.activeTab === tabId;
      return createEl(
        'button',
        {
          type: 'button',
          id: `cn-train-tab-${tabId}`,
          className: `cn-train-hub__tab-pill${active ? ' is-active' : ''}`,
          dataset: { trainTab: tabId },
          attrs: {
            role: 'tab',
            'aria-selected': String(active),
            'aria-controls': `cn-train-panel-${tabId}`,
            tabindex: active ? '0' : '-1',
          },
          on: {
            click: () => selectTab(tabId, false),
            keydown: (event) => {
              let nextIndex = -1;
              if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
                nextIndex = (index - 1 + TRAIN_HUB_TABS.length) % TRAIN_HUB_TABS.length;
              } else if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
                nextIndex = (index + 1) % TRAIN_HUB_TABS.length;
              } else if (event.key === 'Home') {
                nextIndex = 0;
              } else if (event.key === 'End') {
                nextIndex = TRAIN_HUB_TABS.length - 1;
              }
              if (nextIndex !== -1) {
                event.preventDefault();
                selectTab(TRAIN_HUB_TABS[nextIndex], true);
              }
            },
          },
        },
        [
          createEl('span', {
            className: 'cn-train-hub__tab-icon',
            attrs: { 'aria-hidden': 'true' },
            text: TAB_ICONS[tabId],
          }),
          createEl('span', {
            className: 'cn-train-hub__tab-label',
            text: t(`train_hub.tabs.${tabId}`),
          }),
        ]
      );
    });

    return createEl(
      'div',
      {
        className: 'cn-train-hub__tabs',
        attrs: {
          role: 'tablist',
          'aria-label': t('train_hub.title'),
        },
      },
      pills
    );
  }

  function selectTier(tierId, focusAfter) {
    if (state.openingTier !== tierId) {
      state.openingTier = tierId;
      state.onOpeningTierChange(tierId);
      render();
    }
    if (focusAfter) {
      const next = root.querySelector(`.cn-train-hub__tier-pill[data-tier="${tierId}"]`);
      if (next) next.focus();
    }
  }

  function buildTierSwitcher(t) {
    const pills = OPENING_TIERS.map((tierId, index) => {
      const active = state.openingTier === tierId;
      return createEl('button', {
        type: 'button',
        className: `cn-train-hub__tier-pill${active ? ' is-active' : ''}`,
        dataset: { tier: tierId },
        attrs: {
          role: 'radio',
          'aria-checked': String(active),
          tabindex: active ? '0' : '-1',
        },
        text: t(`train_hub.opening_tier.${tierId}`),
        on: {
          click: (event) => {
            event.stopPropagation();
            selectTier(tierId, false);
          },
          keydown: (event) => {
            const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
            if (!keys.includes(event.key)) return;
            event.preventDefault();
            event.stopPropagation();
            const step = event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 1;
            const nextIndex = (index + step + OPENING_TIERS.length) % OPENING_TIERS.length;
            selectTier(OPENING_TIERS[nextIndex], true);
          },
        },
      });
    });

    return createEl(
      'div',
      {
        className: 'cn-train-hub__tier-switch',
        attrs: { role: 'radiogroup', 'aria-label': t('train_hub.opening_tier.label') },
      },
      pills
    );
  }

  const root = createEl('section', {
    className: 'cn-train-hub',
  });

  function render() {
    const t = state.t;
    root.replaceChildren();

    const header = createEl('header', { className: 'cn-train-hub__header' }, [
      createEl('h1', { className: 'cn-train-hub__title', text: t('train_hub.title') }),
      createEl('p', { className: 'cn-train-hub__subtitle', text: t('train_hub.subtitle') }),
    ]);

    const visibleTrackIds = TAB_TRACK_IDS[state.activeTab] ?? TAB_TRACK_IDS.drills;
    const visibleTracks = visibleTrackIds.map((id) => TRACK_BY_ID[id]).filter(Boolean);

    const cards = visibleTracks.map((track) => {
      const rawCount = state.counts[track.id];
      const hasCount = typeof rawCount === 'number' && Number.isFinite(rawCount) && rawCount > 0;

      const topRowChildren = [
        createEl('span', {
          className: 'cn-train-hub__icon',
          attrs: { 'aria-hidden': 'true' },
          text: track.icon,
        }),
        createEl('div', { className: 'cn-train-hub__card-head' }, [
          createEl('h2', {
            className: 'cn-train-hub__card-title',
            text: t(track.titleKey),
          }),
        ]),
      ];

      if (hasCount) {
        topRowChildren.push(
          createEl('span', {
            className: 'cn-train-hub__count-badge',
            text: String(Math.trunc(rawCount)),
          })
        );
      }

      const startBtn = createEl('button', {
        type: 'button',
        className: `cn-train-hub__cta is-accent-${track.accent}`,
        dataset: { trackId: track.id },
        text: t('train_hub.start_cta'),
        on: { click: () => state.onSelectTrack(track.id) },
      });

      return createEl(
        'article',
        {
          className: `cn-train-hub__card is-accent-${track.accent}`,
          dataset: { track: track.id },
        },
        [
          createEl('div', { className: 'cn-train-hub__card-top' }, topRowChildren),
          createEl('p', {
            className: 'cn-train-hub__card-desc',
            text: t(track.descKey),
          }),
          ...(track.id === 'opening_survival' ? [buildTierSwitcher(t)] : []),
          startBtn,
        ]
      );
    });

    const shell = createEl('div', { className: 'cn-train-hub__shell' }, [
      header,
      buildSegmentedTabs(t),
      createEl(
        'div',
        {
          id: `cn-train-panel-${state.activeTab}`,
          className: 'cn-train-hub__grid',
          attrs: {
            role: 'tabpanel',
            'aria-labelledby': `cn-train-tab-${state.activeTab}`,
          },
        },
        cards
      ),
    ]);

    root.appendChild(shell);
  }

  function update(nextProps = {}) {
    if (typeof nextProps.t === 'function') state.t = nextProps.t;
    if (nextProps.counts && typeof nextProps.counts === 'object') {
      state.counts = { ...nextProps.counts };
    }
    if (typeof nextProps.onSelectTrack === 'function') {
      state.onSelectTrack = nextProps.onSelectTrack;
    }
    if (nextProps.openingTier !== undefined) {
      state.openingTier = normalizeTier(nextProps.openingTier);
    }
    if (typeof nextProps.onOpeningTierChange === 'function') {
      state.onOpeningTierChange = nextProps.onOpeningTierChange;
    }
    if (nextProps.activeTab !== undefined) {
      state.activeTab = normalizeTab(nextProps.activeTab);
    }
    if (typeof nextProps.onTabChange === 'function') {
      state.onTabChange = nextProps.onTabChange;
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

export const TrainHub = createTrainHub;
export default createTrainHub;
