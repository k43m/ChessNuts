import {
  createEl,
  defaultT,
  mountIfContainer,
} from './domUtils.js';

export const OPENING_LIBRARY_TIERS = Object.freeze(['under_1000', '1000_to_1400']);
export const OPENING_SIDE_FILTERS = Object.freeze(['all', 'white', 'black']);

const SIDE_GLYPHS = Object.freeze({ white: '♔', black: '♚' });

function normalizeTier(value) {
  return OPENING_LIBRARY_TIERS.includes(value) ? value : 'under_1000';
}

function normalizeSide(value) {
  return OPENING_SIDE_FILTERS.includes(value) ? value : 'all';
}

function noop() {}

function fnOr(value, fallback = noop) {
  return typeof value === 'function' ? value : fallback;
}

/**
 * Resolve mastery info for one opening. Accepts either
 * `{ masteredLineIds: string[] }` (optionally with counts) or a bare array of line IDs.
 *
 * @param {object} opening
 * @param {unknown} entry
 * @returns {{ masteredIds: string[], done: number, total: number, percent: number }}
 */
function resolveMastery(opening, entry) {
  const lines = Array.isArray(opening.lines) ? opening.lines : [];
  let masteredIds = [];
  let hasExplicitIds = false;
  if (Array.isArray(entry)) {
    masteredIds = entry;
    hasExplicitIds = true;
  } else if (entry && typeof entry === 'object' && Array.isArray(entry.masteredLineIds)) {
    masteredIds = entry.masteredLineIds;
    hasExplicitIds = true;
  }

  const lineIds = new Set(lines.map((line) => line.id));
  let total = lines.length;
  let done = hasExplicitIds ? masteredIds.filter((id) => lineIds.has(id)).length : 0;

  if (entry && typeof entry === 'object' && !Array.isArray(entry)) {
    if (total === 0 && entry.totalCount !== undefined) {
      total = Math.max(0, Math.trunc(Number(entry.totalCount) || 0));
    }
    if (!hasExplicitIds && entry.masteredCount !== undefined) {
      done = Math.max(0, Math.trunc(Number(entry.masteredCount) || 0));
    }
  }

  done = Math.min(done, total);
  const percent = total > 0 ? Math.round((done / total) * 100) : 0;
  return { masteredIds, done, total, percent };
}

/**
 * Create the Elo-calibrated Openings Library view (Spec 08 Section 3.4).
 *
 * @param {object} [options]
 * @param {HTMLElement} [options.container]
 * @param {(key: string, params?: Record<string, string | number>) => string} [options.t]
 * @param {'under_1000' | '1000_to_1400'} [options.openingTier='under_1000']
 * @param {'all' | 'white' | 'black'} [options.sideFilter='all']
 * @param {Array<object>} [options.openings=[]]
 * @param {Record<string, { masteredLineIds?: string[] } | string[]>} [options.masteryMap={}]
 * @param {(tier: 'under_1000' | '1000_to_1400') => void} [options.onTierChange]
 * @param {(side: 'all' | 'white' | 'black') => void} [options.onSideFilterChange]
 * @param {(openingId: string) => void} [options.onPracticeOpening]
 * @param {(openingId: string, lineId: string) => void} [options.onPracticeLine]
 * @param {() => void} [options.onStartBlindQuiz]
 */
export function createOpeningsLibraryView(options = {}) {
  const state = {
    t: fnOr(options.t, defaultT),
    openingTier: normalizeTier(options.openingTier),
    sideFilter: normalizeSide(options.sideFilter),
    openings: Array.isArray(options.openings) ? [...options.openings] : [],
    masteryMap:
      options.masteryMap && typeof options.masteryMap === 'object' ? { ...options.masteryMap } : {},
    onTierChange: fnOr(options.onTierChange),
    onSideFilterChange: fnOr(options.onSideFilterChange),
    onPracticeOpening: fnOr(options.onPracticeOpening),
    onPracticeLine: fnOr(options.onPracticeLine),
    onStartBlindQuiz: typeof options.onStartBlindQuiz === 'function' ? options.onStartBlindQuiz : null,
  };

  const root = createEl('section', { className: 'cn-openings' });

  function focusPill(group, value) {
    const next = root.querySelector(`.cn-openings__pill[data-${group}="${value}"]`);
    if (next) next.focus();
  }

  /**
   * Build an accessible radiogroup of pills with roving tabindex + arrow keys.
   */
  function buildRadioGroup({ values, current, group, ariaLabel, labelFor, modifier, onSelect }) {
    const pills = values.map((value, index) => {
      const active = current === value;
      return createEl('button', {
        type: 'button',
        className: `cn-openings__pill${active ? ' is-active' : ''}`,
        dataset: { [group]: value },
        attrs: {
          role: 'radio',
          'aria-checked': String(active),
          tabindex: active ? '0' : '-1',
        },
        text: labelFor(value),
        on: {
          click: () => onSelect(value, false),
          keydown: (event) => {
            let nextIndex = -1;
            if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
              nextIndex = (index - 1 + values.length) % values.length;
            } else if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
              nextIndex = (index + 1) % values.length;
            } else if (event.key === 'Home') {
              nextIndex = 0;
            } else if (event.key === 'End') {
              nextIndex = values.length - 1;
            }
            if (nextIndex !== -1) {
              event.preventDefault();
              onSelect(values[nextIndex], true);
            }
          },
        },
      });
    });

    return createEl(
      'div',
      {
        className: `cn-openings__radiogroup ${modifier}`,
        attrs: { role: 'radiogroup', 'aria-label': ariaLabel },
      },
      pills
    );
  }

  function selectTier(tier, focusAfter) {
    if (state.openingTier !== tier) {
      state.openingTier = tier;
      state.onTierChange(tier);
      render();
    }
    if (focusAfter) focusPill('tier', tier);
  }

  function selectSide(side, focusAfter) {
    if (state.sideFilter !== side) {
      state.sideFilter = side;
      state.onSideFilterChange(side);
      render();
    }
    if (focusAfter) focusPill('side', side);
  }

  function buildCard(opening, t) {
    const side = opening.side === 'black' ? 'black' : 'white';
    const mastery = resolveMastery(opening, state.masteryMap[opening.id]);
    const fullyMastered = mastery.total > 0 && mastery.done >= mastery.total;

    const metaChildren = [
      createEl('span', { className: `cn-openings__side-badge is-${side}` }, [
        createEl('span', {
          className: 'cn-openings__side-glyph',
          attrs: { 'aria-hidden': 'true' },
          text: SIDE_GLYPHS[side],
        }),
        createEl('span', { text: t(`openings.side.${side}`) }),
      ]),
    ];

    const ecoParts = [opening.eco, opening.eloRange].filter(
      (part) => typeof part === 'string' && part.length > 0
    );
    if (ecoParts.length > 0) {
      metaChildren.push(
        createEl('span', { className: 'cn-openings__eco-pill', text: ecoParts.join(' · ') })
      );
    }

    const progressLabel = t('openings.mastery_progress', {
      done: mastery.done,
      total: mastery.total,
    });

    const progress = createEl('div', { className: 'cn-openings__progress' }, [
      createEl(
        'div',
        {
          className: 'cn-openings__progress-track',
          attrs: {
            role: 'progressbar',
            'aria-valuemin': '0',
            'aria-valuemax': String(mastery.total),
            'aria-valuenow': String(mastery.done),
            'aria-valuetext': progressLabel,
          },
        },
        [
          createEl('span', {
            className: `cn-openings__progress-fill${fullyMastered ? ' is-complete' : ''}`,
            style: { width: `${mastery.percent}%` },
          }),
        ]
      ),
      createEl('span', { className: 'cn-openings__progress-label', text: progressLabel }),
    ]);

    const cardChildren = [
      createEl('div', { className: 'cn-openings__card-meta' }, metaChildren),
      createEl('h2', { className: 'cn-openings__card-title', text: t(opening.titleKey) }),
      createEl('p', { className: 'cn-openings__card-tagline', text: t(opening.taglineKey) }),
      progress,
      createEl('button', {
        type: 'button',
        className: `cn-openings__cta${fullyMastered ? ' is-replay' : ''}`,
        dataset: { openingId: opening.id, action: fullyMastered ? 'replay' : 'practice' },
        text: t(fullyMastered ? 'openings.replay_cta' : 'openings.practice_cta'),
        on: { click: () => state.onPracticeOpening(opening.id) },
      }),
    ];

    return createEl(
      'article',
      {
        className: `cn-openings__card is-${side}${fullyMastered ? ' is-mastered' : ''}`,
        dataset: { openingId: opening.id },
      },
      cardChildren
    );
  }

  function render() {
    const t = state.t;
    root.replaceChildren();

    const header = createEl('header', { className: 'cn-openings__header' }, [
      createEl('h1', { className: 'cn-openings__title', text: t('openings.title') }),
      createEl('p', { className: 'cn-openings__subtitle', text: t('openings.subtitle') }),
    ]);

    const tierSwitch = buildRadioGroup({
      values: OPENING_LIBRARY_TIERS,
      current: state.openingTier,
      group: 'tier',
      ariaLabel: t('train_hub.opening_tier.label'),
      labelFor: (tier) => t(`train_hub.opening_tier.${tier}`),
      modifier: 'is-tier',
      onSelect: selectTier,
    });

    const sideSwitch = buildRadioGroup({
      values: OPENING_SIDE_FILTERS,
      current: state.sideFilter,
      group: 'side',
      ariaLabel: t('openings.title'),
      labelFor: (side) => t(`openings.filter.${side}`),
      modifier: 'is-side',
      onSelect: selectSide,
    });

    const cards = state.openings
      .filter((opening) => opening && typeof opening === 'object' && opening.id)
      .map((opening) => buildCard(opening, t));

    const shellChildren = [
      header,
      createEl('div', { className: 'cn-openings__filters' }, [tierSwitch, sideSwitch]),
    ];

    if (typeof state.onStartBlindQuiz === 'function') {
      shellChildren.push(
        createEl(
          'button',
          {
            type: 'button',
            className: 'cn-openings__blind-banner',
            dataset: { action: 'blind_quiz' },
            on: { click: () => state.onStartBlindQuiz() },
          },
          [
            createEl('span', {
              className: 'cn-openings__blind-icon',
              attrs: { 'aria-hidden': 'true' },
              text: '🎲',
            }),
            createEl('span', { className: 'cn-openings__blind-copy' }, [
              createEl('span', {
                className: 'cn-openings__blind-title',
                text: t('openings.blind_quiz_cta'),
              }),
              createEl('span', {
                className: 'cn-openings__blind-subtitle',
                text: t('openings.blind_quiz_subtitle'),
              }),
            ]),
            createEl('span', {
              className: 'cn-openings__blind-arrow',
              attrs: { 'aria-hidden': 'true' },
              text: '→',
            }),
          ]
        )
      );
    }

    shellChildren.push(createEl('div', { className: 'cn-openings__grid' }, cards));

    const shell = createEl('div', { className: 'cn-openings__shell' }, shellChildren);

    root.appendChild(shell);
  }

  function update(nextProps = {}) {
    if (typeof nextProps.t === 'function') state.t = nextProps.t;
    if (nextProps.openingTier !== undefined) state.openingTier = normalizeTier(nextProps.openingTier);
    if (nextProps.sideFilter !== undefined) state.sideFilter = normalizeSide(nextProps.sideFilter);
    if (Array.isArray(nextProps.openings)) state.openings = [...nextProps.openings];
    if (nextProps.masteryMap && typeof nextProps.masteryMap === 'object') {
      state.masteryMap = { ...nextProps.masteryMap };
    }
    if (typeof nextProps.onTierChange === 'function') state.onTierChange = nextProps.onTierChange;
    if (typeof nextProps.onSideFilterChange === 'function') {
      state.onSideFilterChange = nextProps.onSideFilterChange;
    }
    if (typeof nextProps.onPracticeOpening === 'function') {
      state.onPracticeOpening = nextProps.onPracticeOpening;
    }
    if (typeof nextProps.onPracticeLine === 'function') state.onPracticeLine = nextProps.onPracticeLine;
    if (nextProps.onStartBlindQuiz !== undefined) {
      state.onStartBlindQuiz =
        typeof nextProps.onStartBlindQuiz === 'function' ? nextProps.onStartBlindQuiz : null;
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

export const OpeningsLibraryView = createOpeningsLibraryView;
export default createOpeningsLibraryView;
