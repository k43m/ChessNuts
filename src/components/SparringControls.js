import {
  createEl,
  defaultT,
  mountIfContainer,
} from './domUtils.js';

export const SPARRING_LEVELS = Object.freeze([
  'acorn_750',
  'squirrel_1050',
  'oak_1350',
]);

export const SPARRING_SIDES = Object.freeze(['white', 'black']);

const SIDE_GLYPHS = Object.freeze({ white: '♔', black: '♚' });

function noop() {}

function fnOr(value, fallback = noop) {
  return typeof value === 'function' ? value : fallback;
}

function normalizeLevel(value) {
  return SPARRING_LEVELS.includes(value) ? value : 'acorn_750';
}

function normalizeSide(value) {
  return value === 'black' ? 'black' : 'white';
}

function normalizeMoveCount(value) {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.trunc(num);
}

/**
 * Create the SparringControls HUD component (V2.0 Wave 3B — CN-062).
 *
 * Renders two coordinated bars:
 *  - `topBarEl`: Back button, Move N counter, and 3 Elo level pills (750 / 1050 / 1350)
 *  - `bottomBarEl`: Takeback, New Game, and optional Play White / Black switcher
 *
 * Mounts flexibly:
 *  - Pass `topContainer` and/or `bottomContainer` to mount each bar independently
 *    (e.g., `topBarEl` above Coach+Board and `bottomBarEl` below Board).
 *  - Or pass `container` to mount the combined `element` containing both bars.
 *
 * @param {object} [options]
 * @param {HTMLElement} [options.container]
 * @param {HTMLElement} [options.topContainer]
 * @param {HTMLElement} [options.bottomContainer]
 * @param {(key: string, params?: Record<string, string | number>) => string} [options.t]
 * @param {'acorn_750' | 'squirrel_1050' | 'oak_1350'} [options.level='acorn_750']
 * @param {'white' | 'black'} [options.playerSide='white']
 * @param {number} [options.moveCount=0]
 * @param {boolean} [options.canTakeback=false]
 * @param {boolean} [options.disabled=false]
 * @param {boolean} [options.showSideSwitch=true]
 * @param {() => void} [options.onBack]
 * @param {(level: 'acorn_750' | 'squirrel_1050' | 'oak_1350') => void} [options.onLevelChange]
 * @param {(side: 'white' | 'black') => void} [options.onSideChange]
 * @param {() => void} [options.onTakeback]
 * @param {() => void} [options.onNewGame]
 */
export function createSparringControls(options = {}) {
  const state = {
    t: fnOr(options.t, defaultT),
    level: normalizeLevel(options.level),
    playerSide: normalizeSide(options.playerSide),
    moveCount: normalizeMoveCount(options.moveCount),
    canTakeback: Boolean(options.canTakeback),
    disabled: Boolean(options.disabled),
    showSideSwitch: options.showSideSwitch !== undefined ? Boolean(options.showSideSwitch) : true,
    onBack: fnOr(options.onBack),
    onLevelChange: fnOr(options.onLevelChange),
    onSideChange: fnOr(options.onSideChange),
    onTakeback: fnOr(options.onTakeback),
    onNewGame: fnOr(options.onNewGame),
  };

  const topBarEl = createEl('div', { className: 'cn-sparring-top' });
  const bottomBarEl = createEl('div', { className: 'cn-sparring-bottom' });
  const root = createEl('div', { className: 'cn-sparring-controls' });

  function focusOption(containerEl, selector) {
    const next = containerEl.querySelector(selector);
    if (next && !next.disabled) next.focus();
  }

  function selectLevel(nextLevel, focusAfter) {
    if (state.disabled) return;
    const normalized = normalizeLevel(nextLevel);
    if (state.level !== normalized) {
      state.level = normalized;
      state.onLevelChange(normalized);
      renderTopBar();
    }
    if (focusAfter) {
      focusOption(topBarEl, `.cn-sparring-top__level-pill[data-level="${normalized}"]`);
    }
  }

  function selectSide(nextSide, focusAfter) {
    if (state.disabled) return;
    const normalized = normalizeSide(nextSide);
    if (state.playerSide !== normalized) {
      state.playerSide = normalized;
      state.onSideChange(normalized);
      renderBottomBar();
    }
    if (focusAfter) {
      focusOption(bottomBarEl, `.cn-sparring-bottom__side-pill[data-side="${normalized}"]`);
    }
  }

  function renderTopBar() {
    const t = state.t;
    topBarEl.replaceChildren();

    const backBtn = createEl(
      'button',
      {
        type: 'button',
        className: 'cn-sparring-top__back-btn',
        dataset: { action: 'back' },
        attrs: {
          'aria-label': t('sparring.back'),
          title: t('sparring.back'),
        },
        on: { click: () => state.onBack() },
      },
      [
        createEl('span', {
          className: 'cn-sparring-top__back-arrow',
          attrs: { 'aria-hidden': 'true' },
          text: '←',
        }),
      ]
    );

    const moveBadge = createEl('span', {
      className: 'cn-sparring-top__move-pill',
      dataset: { moveCount: String(state.moveCount) },
      attrs: { 'aria-live': 'polite' },
      text: t('sparring.moves_count', { count: state.moveCount }),
    });

    const levelPills = SPARRING_LEVELS.map((levelId, index) => {
      const active = state.level === levelId;
      return createEl('button', {
        type: 'button',
        className: `cn-sparring-top__level-pill${active ? ' is-active' : ''}`,
        disabled: state.disabled,
        dataset: { level: levelId },
        attrs: {
          role: 'radio',
          'aria-checked': String(active),
          tabindex: active ? '0' : '-1',
        },
        text: t(`sparring.levels.${levelId}`),
        on: {
          click: () => selectLevel(levelId, false),
          keydown: (event) => {
            if (state.disabled) return;
            let nextIndex = -1;
            if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
              nextIndex = (index - 1 + SPARRING_LEVELS.length) % SPARRING_LEVELS.length;
            } else if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
              nextIndex = (index + 1) % SPARRING_LEVELS.length;
            } else if (event.key === 'Home') {
              nextIndex = 0;
            } else if (event.key === 'End') {
              nextIndex = SPARRING_LEVELS.length - 1;
            }
            if (nextIndex !== -1) {
              event.preventDefault();
              selectLevel(SPARRING_LEVELS[nextIndex], true);
            }
          },
        },
      });
    });

    const levelGroup = createEl(
      'div',
      {
        className: 'cn-sparring-top__levels',
        attrs: {
          role: 'radiogroup',
          'aria-label': t('sparring.difficulty_label'),
        },
      },
      levelPills
    );

    topBarEl.appendChild(
      createEl('div', { className: 'cn-sparring-top__row' }, [
        backBtn,
        levelGroup,
        moveBadge,
      ])
    );
  }

  function renderBottomBar() {
    const t = state.t;
    bottomBarEl.replaceChildren();

    const takebackBtn = createEl(
      'button',
      {
        type: 'button',
        className: 'cn-sparring-bottom__action-btn is-takeback',
        disabled: state.disabled || !state.canTakeback,
        dataset: { action: 'takeback' },
        on: { click: () => state.onTakeback() },
      },
      [
        createEl('span', {
          className: 'cn-sparring-bottom__action-icon',
          attrs: { 'aria-hidden': 'true' },
          text: '↩',
        }),
        createEl('span', {
          className: 'cn-sparring-bottom__action-label',
          text: t('sparring.takeback'),
        }),
      ]
    );

    const newGameBtn = createEl(
      'button',
      {
        type: 'button',
        className: 'cn-sparring-bottom__action-btn is-new-game',
        disabled: state.disabled,
        dataset: { action: 'new_game' },
        on: { click: () => state.onNewGame() },
      },
      [
        createEl('span', {
          className: 'cn-sparring-bottom__action-icon',
          attrs: { 'aria-hidden': 'true' },
          text: '↻',
        }),
        createEl('span', {
          className: 'cn-sparring-bottom__action-label',
          text: t('sparring.new_game'),
        }),
      ]
    );

    const children = [
      createEl('div', { className: 'cn-sparring-bottom__actions' }, [
        takebackBtn,
        newGameBtn,
      ]),
    ];

    if (state.showSideSwitch) {
      const sidePills = SPARRING_SIDES.map((sideId, index) => {
        const active = state.playerSide === sideId;
        const labelKey = sideId === 'white' ? 'sparring.side_white' : 'sparring.side_black';
        return createEl(
          'button',
          {
            type: 'button',
            className: `cn-sparring-bottom__side-pill is-${sideId}${active ? ' is-active' : ''}`,
            disabled: state.disabled,
            dataset: { side: sideId },
            attrs: {
              role: 'radio',
              'aria-checked': String(active),
              tabindex: active ? '0' : '-1',
            },
            on: {
              click: () => selectSide(sideId, false),
              keydown: (event) => {
                if (state.disabled) return;
                let nextIndex = -1;
                if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
                  nextIndex = (index - 1 + SPARRING_SIDES.length) % SPARRING_SIDES.length;
                } else if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
                  nextIndex = (index + 1) % SPARRING_SIDES.length;
                }
                if (nextIndex !== -1) {
                  event.preventDefault();
                  selectSide(SPARRING_SIDES[nextIndex], true);
                }
              },
            },
          },
          [
            createEl('span', {
              className: 'cn-sparring-bottom__side-glyph',
              attrs: { 'aria-hidden': 'true' },
              text: SIDE_GLYPHS[sideId],
            }),
            createEl('span', { text: t(labelKey) }),
          ]
        );
      });

      children.push(
        createEl(
          'div',
          {
            className: 'cn-sparring-bottom__sides',
            attrs: {
              role: 'radiogroup',
              'aria-label': t('sparring.title'),
            },
          },
          sidePills
        )
      );
    }

    for (const child of children) {
      bottomBarEl.appendChild(child);
    }
  }

  function render() {
    renderTopBar();
    renderBottomBar();
  }

  function update(nextProps = {}) {
    if (typeof nextProps.t === 'function') state.t = nextProps.t;
    if (nextProps.level !== undefined) state.level = normalizeLevel(nextProps.level);
    if (nextProps.playerSide !== undefined) state.playerSide = normalizeSide(nextProps.playerSide);
    if (nextProps.moveCount !== undefined) state.moveCount = normalizeMoveCount(nextProps.moveCount);
    if (nextProps.canTakeback !== undefined) state.canTakeback = Boolean(nextProps.canTakeback);
    if (nextProps.disabled !== undefined) state.disabled = Boolean(nextProps.disabled);
    if (nextProps.showSideSwitch !== undefined) {
      state.showSideSwitch = Boolean(nextProps.showSideSwitch);
    }
    if (typeof nextProps.onBack === 'function') state.onBack = nextProps.onBack;
    if (typeof nextProps.onLevelChange === 'function') {
      state.onLevelChange = nextProps.onLevelChange;
    }
    if (typeof nextProps.onSideChange === 'function') state.onSideChange = nextProps.onSideChange;
    if (typeof nextProps.onTakeback === 'function') state.onTakeback = nextProps.onTakeback;
    if (typeof nextProps.onNewGame === 'function') state.onNewGame = nextProps.onNewGame;
    render();
  }

  function destroy() {
    topBarEl.remove();
    bottomBarEl.remove();
    root.remove();
  }

  render();

  if (options.topContainer) {
    mountIfContainer(topBarEl, options.topContainer);
  } else {
    root.appendChild(topBarEl);
  }

  if (options.bottomContainer) {
    mountIfContainer(bottomBarEl, options.bottomContainer);
  } else {
    root.appendChild(bottomBarEl);
  }

  mountIfContainer(root, options.container);

  return {
    element: root,
    topBarEl,
    bottomBarEl,
    update,
    destroy,
  };
}

export const SparringControls = createSparringControls;
export default createSparringControls;
