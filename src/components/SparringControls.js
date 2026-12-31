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

export const SPARRING_CLOCK_PRESETS = Object.freeze(['off', '3+2', '5+0']);

const CLOCK_PRESET_KEY_MAP = Object.freeze({
  off: 'sparring.clock_off',
  '3+2': 'sparring.clock_3_2',
  '5+0': 'sparring.clock_5_0',
});

const CLOCK_PRESET_DEFAULT_MS = Object.freeze({
  '3+2': 180000,
  '5+0': 300000,
});

const LOW_TIME_THRESHOLD_MS = 30000;

const SIDE_GLYPHS = Object.freeze({ white: '♔', black: '♚' });

const PIECE_ORDER = Object.freeze({
  q: 5,
  r: 4,
  b: 3,
  n: 2,
  p: 1,
});

const CAPTURED_GLYPHS = Object.freeze({
  white: Object.freeze({ q: '♕', r: '♖', b: '♗', n: '♘', p: '♙' }),
  black: Object.freeze({ q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' }),
});

const EVAL_CLAMP_CP = 600;
const MATE_THRESHOLD_CP = 9000;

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

function normalizeClockPreset(value) {
  return SPARRING_CLOCK_PRESETS.includes(value) ? value : 'off';
}

function normalizeTimeMs(value) {
  if (value === null || value === undefined || value === '') return null;
  const num = Number(value);
  if (!Number.isFinite(num)) return null;
  return Math.max(0, Math.trunc(num));
}

function normalizeActiveTurn(value) {
  if (value === 'player' || value === 'bot') return value;
  return null;
}

export function formatClockMs(ms) {
  if (ms === null || ms === undefined || ms === '') return '--:--';
  const num = Number(ms);
  if (!Number.isFinite(num)) return '--:--';
  const clamped = Math.max(0, num);
  const totalSeconds = Math.ceil(clamped / 1000);
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

function normalizeMoveCount(value) {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.trunc(num);
}

function normalizeCapturedList(list) {
  if (!Array.isArray(list)) return [];
  return list
    .map((entry) => {
      if (typeof entry !== 'string') return null;
      const trimmed = entry.trim();
      if (!trimmed) return null;
      let explicitColor = null;
      let typeChar = trimmed.toLowerCase();
      if (trimmed.length === 2 && (trimmed[0] === 'w' || trimmed[0] === 'b')) {
        explicitColor = trimmed[0] === 'w' ? 'white' : 'black';
        typeChar = trimmed[1].toLowerCase();
      }
      if (!Object.prototype.hasOwnProperty.call(PIECE_ORDER, typeChar)) return null;
      return { type: typeChar, color: explicitColor, rank: PIECE_ORDER[typeChar] };
    })
    .filter(Boolean)
    .sort((a, b) => b.rank - a.rank);
}

function normalizeMaterialDiff(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.trunc(num);
}

function normalizeEvalCp(value) {
  if (value === null || value === undefined || value === '') return null;
  const num = Number(value);
  if (!Number.isFinite(num)) return null;
  return Math.round(num);
}

function normalizeMoveHistory(list) {
  if (!Array.isArray(list)) return [];
  return list.filter((san) => typeof san === 'string' && san.trim().length > 0);
}

function formatEvalScore(cp) {
  if (cp === null) return '0.0';
  if (Math.abs(cp) >= MATE_THRESHOLD_CP) {
    return cp > 0 ? '+M' : '-M';
  }
  const pawns = cp / 100;
  if (pawns > 0.04) return `+${pawns.toFixed(1)}`;
  if (pawns < -0.04) return pawns.toFixed(1);
  return '0.0';
}

function stripLeadingSymbol(text) {
  if (typeof text !== 'string') return '';
  return text.replace(/^[\u21A9\uFE0F\u{1F4A1}\u2694\s]+/u, '').trim() || text.trim();
}

/**
 * Create the Match-Grade SparringControls HUD component (V2.0 Wave 3B + V3.2 CN-068).
 *
 * Renders two coordinated bars:
 *  - `topBarEl`: Compact Exit button + opponent strip (bot label, captured pieces,
 *    material diff) + slim toggleable horizontal Eval Bar (`±600cp`)
 *  - `bottomBarEl`: Player strip (You, captured pieces, `+N`) + 1-row horizontally
 *    scrollable SAN move strip + single-row 5-button thumb bar (`‹`, `›`, `↩`, `💡`, `⋯`)
 *    with inline compact options drawer (New Game, Bot Level, Side Switch, Eval toggle)
 *
 * 100% backwards-compatible if Match-Grade props are omitted.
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
 * @param {string[]} [options.capturedByPlayer=[]]
 * @param {string[]} [options.capturedByBot=[]]
 * @param {number} [options.materialDiff=0]
 * @param {string | null} [options.botLabel=null]
 * @param {number | null} [options.evalCp=null]
 * @param {boolean} [options.showEvalBar=false]
 * @param {() => void} [options.onToggleEvalBar]
 * @param {string[]} [options.moveHistorySan=[]]
 * @param {number | null} [options.viewPly=null]
 * @param {(ply: number) => void} [options.onScrubPly]
 * @param {'off' | '3+2' | '5+0'} [options.clockPreset='off']
 * @param {number | null} [options.playerTimeMs=null]
 * @param {number | null} [options.botTimeMs=null]
 * @param {'player' | 'bot' | null} [options.activeTurn=null]
 * @param {(preset: 'off' | '3+2' | '5+0') => void} [options.onClockPresetChange]
 * @param {() => void} [options.onHint]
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
    capturedByPlayer: normalizeCapturedList(options.capturedByPlayer),
    capturedByBot: normalizeCapturedList(options.capturedByBot),
    materialDiff: normalizeMaterialDiff(options.materialDiff),
    botLabel:
      typeof options.botLabel === 'string' && options.botLabel.trim().length > 0
        ? options.botLabel.trim()
        : null,
    evalCp: normalizeEvalCp(options.evalCp),
    showEvalBar: Boolean(options.showEvalBar),
    moveHistorySan: normalizeMoveHistory(options.moveHistorySan),
    viewPly:
      options.viewPly !== undefined && options.viewPly !== null && Number.isFinite(Number(options.viewPly))
        ? Math.max(0, Math.trunc(Number(options.viewPly)))
        : null,
    clockPreset: normalizeClockPreset(options.clockPreset),
    playerTimeMs: normalizeTimeMs(options.playerTimeMs),
    botTimeMs: normalizeTimeMs(options.botTimeMs),
    activeTurn: normalizeActiveTurn(options.activeTurn),
    drawerOpen: false,
    onBack: fnOr(options.onBack),
    onLevelChange: fnOr(options.onLevelChange),
    onSideChange: fnOr(options.onSideChange),
    onClockPresetChange: fnOr(options.onClockPresetChange),
    onTakeback: fnOr(options.onTakeback),
    onNewGame: fnOr(options.onNewGame),
    onToggleEvalBar:
      typeof options.onToggleEvalBar === 'function' ? options.onToggleEvalBar : null,
    onScrubPly: typeof options.onScrubPly === 'function' ? options.onScrubPly : null,
    onHint: typeof options.onHint === 'function' ? options.onHint : null,
  };

  const topBarEl = createEl('div', { className: 'cn-sparring-top' });
  const bottomBarEl = createEl('div', { className: 'cn-sparring-bottom' });
  const root = createEl('div', { className: 'cn-sparring-controls' });

  function getEffectiveViewPly() {
    const total = state.moveHistorySan.length;
    if (state.viewPly === null) return total;
    return Math.max(0, Math.min(total, state.viewPly));
  }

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
      render();
    }
    if (focusAfter) {
      focusOption(bottomBarEl, `.cn-sparring-drawer__level-pill[data-level="${normalized}"]`);
    }
  }

  function selectSide(nextSide, focusAfter) {
    if (state.disabled) return;
    const normalized = normalizeSide(nextSide);
    if (state.playerSide !== normalized) {
      state.playerSide = normalized;
      state.onSideChange(normalized);
      render();
    }
    if (focusAfter) {
      focusOption(bottomBarEl, `.cn-sparring-bottom__side-pill[data-side="${normalized}"]`);
    }
  }

  function selectClockPreset(nextPreset, focusAfter) {
    if (state.disabled) return;
    const normalized = normalizeClockPreset(nextPreset);
    if (state.clockPreset !== normalized) {
      state.clockPreset = normalized;
      state.onClockPresetChange(normalized);
      render();
    }
    if (focusAfter) {
      focusOption(
        bottomBarEl,
        `.cn-sparring-drawer__clock-pill[data-clock-preset="${normalized}"]`
      );
    }
  }

  function buildClockPill(sideKey, rawTimeMs) {
    if (state.clockPreset === 'off') return null;

    const effectiveMs =
      rawTimeMs !== null ? rawTimeMs : (CLOCK_PRESET_DEFAULT_MS[state.clockPreset] ?? null);
    const isActive = state.activeTurn === sideKey;
    const isLowTime = effectiveMs !== null && effectiveMs <= LOW_TIME_THRESHOLD_MS;
    const formatted = formatClockMs(effectiveMs);

    return createEl('span', {
      className: `cn-sparring-clock${isActive ? ' is-active' : ''}${
        isLowTime ? ' is-low-time' : ''
      }`,
      dataset: {
        clockSide: sideKey,
        active: String(isActive),
        lowTime: String(isLowTime),
      },
      attrs: {
        role: 'timer',
        'aria-label': `${state.t('sparring.clock_label')}: ${formatted}`,
      },
      text: formatted,
    });
  }

  function toggleEvalBar() {
    state.showEvalBar = !state.showEvalBar;
    if (state.onToggleEvalBar) {
      state.onToggleEvalBar();
    }
    render();
  }

  function scrubToPly(nextPly) {
    if (!state.onScrubPly) return;
    const total = state.moveHistorySan.length;
    const clamped = Math.max(0, Math.min(total, Math.trunc(nextPly)));
    state.viewPly = clamped;
    state.onScrubPly(clamped);
    renderBottomBar();
  }

  function buildCapturedNodes(capturedItems, defaultPieceColor, advantagePoints) {
    const children = [];

    if (capturedItems.length > 0) {
      const pieceGlyphs = capturedItems.map((item) => {
        const pieceColor = item.color ?? defaultPieceColor;
        const glyph = CAPTURED_GLYPHS[pieceColor][item.type] ?? '';
        return createEl('span', {
          className: `cn-sparring-captured__piece is-${pieceColor}`,
          text: glyph,
        });
      });

      children.push(
        createEl(
          'span',
          {
            className: 'cn-sparring-captured__pieces',
            attrs: { 'aria-hidden': 'true' },
          },
          pieceGlyphs
        )
      );
    }

    if (advantagePoints > 0) {
      children.push(
        createEl('span', {
          className: 'cn-sparring-captured__diff',
          text: `+${advantagePoints}`,
        })
      );
    }

    if (children.length === 0) return null;
    return createEl('span', { className: 'cn-sparring-captured' }, children);
  }

  function buildEvalBar() {
    if (!state.showEvalBar) return null;

    const cp = state.evalCp ?? 0;
    const clamped = Math.max(-EVAL_CLAMP_CP, Math.min(EVAL_CLAMP_CP, cp));
    const whitePct = Math.max(4, Math.min(96, Math.round(((clamped + EVAL_CLAMP_CP) / (EVAL_CLAMP_CP * 2)) * 100)));
    const scoreText = formatEvalScore(state.evalCp);
    const whiteLeading = cp >= 0;

    return createEl(
      'div',
      {
        className: `cn-sparring-eval${whiteLeading ? ' is-white-lead' : ' is-black-lead'}`,
        attrs: {
          role: 'meter',
          'aria-label': state.t('sparring.eval_toggle'),
          'aria-valuemin': String(-EVAL_CLAMP_CP),
          'aria-valuemax': String(EVAL_CLAMP_CP),
          'aria-valuenow': String(clamped),
          'aria-valuetext': scoreText,
        },
      },
      [
        createEl('div', {
          className: 'cn-sparring-eval__white-fill',
          style: { width: `${whitePct}%` },
        }),
        createEl('span', {
          className: 'cn-sparring-eval__midline',
          attrs: { 'aria-hidden': 'true' },
        }),
        createEl('span', {
          className: `cn-sparring-eval__score ${whiteLeading ? 'is-left' : 'is-right'}`,
          text: scoreText,
        }),
      ]
    );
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

    const botSide = state.playerSide === 'white' ? 'black' : 'white';
    const resolvedBotName = state.botLabel ?? t(`sparring.levels.${state.level}`);
    const botAdvantage = state.materialDiff < 0 ? Math.abs(state.materialDiff) : 0;
    const botCapturedEl = buildCapturedNodes(state.capturedByBot, state.playerSide, botAdvantage);

    const opponentLeft = [
      createEl('span', {
        className: `cn-sparring-strip__badge is-${botSide}`,
        attrs: { 'aria-hidden': 'true' },
        text: '🤖',
      }),
      createEl('span', {
        className: 'cn-sparring-strip__name',
        text: resolvedBotName,
      }),
    ];

    const opponentChildren = [
      createEl('div', { className: 'cn-sparring-strip__identity' }, opponentLeft),
    ];

    if (botCapturedEl) {
      opponentChildren.push(botCapturedEl);
    }

    const botClockEl = buildClockPill('bot', state.botTimeMs);
    if (botClockEl) {
      opponentChildren.push(botClockEl);
    }

    const opponentStrip = createEl(
      'div',
      {
        className: 'cn-sparring-strip is-bot',
        dataset: { level: state.level },
      },
      opponentChildren
    );

    const moveBadge = createEl('span', {
      className: 'cn-sparring-top__move-pill',
      dataset: { moveCount: String(state.moveCount) },
      attrs: { 'aria-live': 'polite' },
      text: t('sparring.moves_count', { count: state.moveCount }),
    });

    topBarEl.appendChild(
      createEl('div', { className: 'cn-sparring-top__row' }, [
        backBtn,
        opponentStrip,
        moveBadge,
      ])
    );

    const evalBar = buildEvalBar();
    if (evalBar) {
      topBarEl.appendChild(evalBar);
    }
  }

  function buildPlayerStrip(t, isViewingHistory, totalPlies) {
    const botSide = state.playerSide === 'white' ? 'black' : 'white';
    const playerAdvantage = state.materialDiff > 0 ? state.materialDiff : 0;
    const playerCapturedEl = buildCapturedNodes(state.capturedByPlayer, botSide, playerAdvantage);

    const left = createEl('div', { className: 'cn-sparring-strip__identity' }, [
      createEl('span', {
        className: `cn-sparring-strip__badge is-${state.playerSide}`,
        attrs: { 'aria-hidden': 'true' },
        text: SIDE_GLYPHS[state.playerSide],
      }),
      createEl('span', {
        className: 'cn-sparring-strip__name',
        text: t('sparring.you_label'),
      }),
    ]);

    const children = [left];
    if (playerCapturedEl) {
      children.push(playerCapturedEl);
    }

    if (isViewingHistory && state.onScrubPly) {
      children.push(
        createEl('button', {
          type: 'button',
          className: 'cn-sparring-strip__live-btn',
          dataset: { action: 'jump_live' },
          text: t('sparring.live_position'),
          on: { click: () => scrubToPly(totalPlies) },
        })
      );
    }

    const playerClockEl = buildClockPill('player', state.playerTimeMs);
    if (playerClockEl) {
      children.push(playerClockEl);
    }

    return createEl('div', { className: 'cn-sparring-strip is-you' }, children);
  }

  function buildMoveHistoryStrip(effectiveViewPly) {
    const moves = state.moveHistorySan;
    if (moves.length === 0) return null;

    const nodes = [];
    moves.forEach((san, index) => {
      const ply = index + 1;
      if (index % 2 === 0) {
        nodes.push(
          createEl('span', {
            className: 'cn-sparring-moves__num',
            attrs: { 'aria-hidden': 'true' },
            text: `${Math.floor(index / 2) + 1}.`,
          })
        );
      }
      const isActive = ply === effectiveViewPly;
      nodes.push(
        createEl('button', {
          type: 'button',
          className: `cn-sparring-moves__chip${isActive ? ' is-active' : ''}`,
          disabled: !state.onScrubPly,
          dataset: { ply: String(ply) },
          attrs: {
            'aria-current': isActive ? 'step' : null,
          },
          text: san,
          on: {
            click: () => scrubToPly(ply),
          },
        })
      );
    });

    const strip = createEl(
      'div',
      {
        className: 'cn-sparring-moves',
        attrs: { role: 'navigation', 'aria-label': state.t('sparring.title') },
      },
      nodes
    );

    const activeChip = strip.querySelector('.cn-sparring-moves__chip.is-active');
    if (activeChip && typeof activeChip.scrollIntoView === 'function') {
      try {
        activeChip.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      } catch {
        // Ignore in headless/non-layout environments.
      }
    }

    return strip;
  }

  function buildThumbBar(t, effectiveViewPly, totalPlies) {
    const canPrev = Boolean(state.onScrubPly) && totalPlies > 0 && effectiveViewPly > 0;
    const canNext = Boolean(state.onScrubPly) && totalPlies > 0 && effectiveViewPly < totalPlies;
    const canTakeback = !state.disabled && state.canTakeback;
    const canHint = !state.disabled && Boolean(state.onHint);

    const makeThumbBtn = ({ action, icon, caption, ariaLabel, disabled, active, onClick, attrs = {} }) =>
      createEl(
        'button',
        {
          type: 'button',
          className: `cn-sparring-thumb__btn is-${action}${active ? ' is-active' : ''}`,
          disabled: Boolean(disabled),
          dataset: { action },
          attrs: {
            'aria-label': ariaLabel,
            title: ariaLabel,
            ...attrs,
          },
          on: { click: onClick },
        },
        [
          createEl('span', {
            className: 'cn-sparring-thumb__icon',
            attrs: { 'aria-hidden': 'true' },
            text: icon,
          }),
          createEl('span', {
            className: 'cn-sparring-thumb__label',
            attrs: { 'aria-hidden': 'true' },
            text: caption,
          }),
        ]
      );

    const prevLabel = t('sparring.prev_move');
    const nextLabel = t('sparring.next_move');
    const takebackLabel = t('sparring.takeback');
    const hintLabel = t('sparring.hint_cta');
    const moreLabel = t('sparring.more_options');

    return createEl('div', { className: 'cn-sparring-thumb' }, [
      makeThumbBtn({
        action: 'prev_move',
        icon: '‹',
        caption: prevLabel,
        ariaLabel: prevLabel,
        disabled: !canPrev,
        onClick: () => scrubToPly(effectiveViewPly - 1),
      }),
      makeThumbBtn({
        action: 'next_move',
        icon: '›',
        caption: nextLabel,
        ariaLabel: nextLabel,
        disabled: !canNext,
        onClick: () => scrubToPly(effectiveViewPly + 1),
      }),
      makeThumbBtn({
        action: 'takeback',
        icon: '↩',
        caption: stripLeadingSymbol(takebackLabel),
        ariaLabel: takebackLabel,
        disabled: !canTakeback,
        onClick: () => state.onTakeback(),
      }),
      makeThumbBtn({
        action: 'hint',
        icon: '💡',
        caption: stripLeadingSymbol(hintLabel),
        ariaLabel: hintLabel,
        disabled: !canHint,
        onClick: () => {
          if (state.onHint) state.onHint();
        },
      }),
      makeThumbBtn({
        action: 'more',
        icon: '⋯',
        caption: moreLabel,
        ariaLabel: moreLabel,
        disabled: false,
        active: state.drawerOpen,
        attrs: { 'aria-expanded': String(state.drawerOpen) },
        onClick: () => {
          state.drawerOpen = !state.drawerOpen;
          renderBottomBar();
        },
      }),
    ]);
  }

  function buildOptionsDrawer(t) {
    if (!state.drawerOpen) return null;

    const drawerChildren = [];

    // 1. Bot Level radiogroup (750 / 1050 / 1350)
    const levelPills = SPARRING_LEVELS.map((levelId, index) => {
      const active = state.level === levelId;
      return createEl('button', {
        type: 'button',
        className: `cn-sparring-drawer__level-pill${active ? ' is-active' : ''}`,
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

    drawerChildren.push(
      createEl(
        'div',
        {
          className: 'cn-sparring-drawer__levels',
          attrs: {
            role: 'radiogroup',
            'aria-label': t('sparring.difficulty_label'),
          },
        },
        levelPills
      )
    );

    // 2. Play White / Black switcher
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

      drawerChildren.push(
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

    // 2b. Digital Clock preset radiogroup (Off | 3+2 | 5+0)
    const clockPills = SPARRING_CLOCK_PRESETS.map((presetId, index) => {
      const active = state.clockPreset === presetId;
      return createEl('button', {
        type: 'button',
        className: `cn-sparring-drawer__clock-pill${active ? ' is-active' : ''}`,
        disabled: state.disabled,
        dataset: { clockPreset: presetId },
        attrs: {
          role: 'radio',
          'aria-checked': String(active),
          tabindex: active ? '0' : '-1',
        },
        text: t(CLOCK_PRESET_KEY_MAP[presetId]),
        on: {
          click: () => selectClockPreset(presetId, false),
          keydown: (event) => {
            if (state.disabled) return;
            let nextIndex = -1;
            if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
              nextIndex =
                (index - 1 + SPARRING_CLOCK_PRESETS.length) % SPARRING_CLOCK_PRESETS.length;
            } else if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
              nextIndex = (index + 1) % SPARRING_CLOCK_PRESETS.length;
            } else if (event.key === 'Home') {
              nextIndex = 0;
            } else if (event.key === 'End') {
              nextIndex = SPARRING_CLOCK_PRESETS.length - 1;
            }
            if (nextIndex !== -1) {
              event.preventDefault();
              selectClockPreset(SPARRING_CLOCK_PRESETS[nextIndex], true);
            }
          },
        },
      });
    });

    drawerChildren.push(
      createEl('div', { className: 'cn-sparring-drawer__clock-row' }, [
        createEl('span', {
          className: 'cn-sparring-drawer__group-label',
          text: t('sparring.clock_label'),
        }),
        createEl(
          'div',
          {
            className: 'cn-sparring-drawer__clocks',
            attrs: {
              role: 'radiogroup',
              'aria-label': t('sparring.clock_label'),
            },
          },
          clockPills
        ),
      ])
    );

    // 3. New Game + Eval Bar toggle row
    const newGameBtn = createEl(
      'button',
      {
        type: 'button',
        className: 'cn-sparring-drawer__action-btn is-new-game',
        disabled: state.disabled,
        dataset: { action: 'new_game' },
        on: {
          click: () => {
            state.drawerOpen = false;
            state.onNewGame();
            renderBottomBar();
          },
        },
      },
      [
        createEl('span', {
          className: 'cn-sparring-drawer__action-icon',
          attrs: { 'aria-hidden': 'true' },
          text: '↻',
        }),
        createEl('span', { text: t('sparring.new_game') }),
      ]
    );

    const evalToggleBtn = createEl(
      'button',
      {
        type: 'button',
        className: `cn-sparring-drawer__action-btn is-eval${state.showEvalBar ? ' is-active' : ''}`,
        dataset: { action: 'toggle_eval' },
        attrs: {
          role: 'switch',
          'aria-checked': String(state.showEvalBar),
        },
        on: { click: () => toggleEvalBar() },
      },
      [
        createEl('span', {
          className: 'cn-sparring-drawer__action-icon',
          attrs: { 'aria-hidden': 'true' },
          text: '📊',
        }),
        createEl('span', { text: t('sparring.eval_toggle') }),
        createEl('span', {
          className: `cn-sparring-drawer__switch-dot${state.showEvalBar ? ' is-on' : ''}`,
          attrs: { 'aria-hidden': 'true' },
        }),
      ]
    );

    drawerChildren.push(
      createEl('div', { className: 'cn-sparring-drawer__actions' }, [
        newGameBtn,
        evalToggleBtn,
      ])
    );

    return createEl(
      'div',
      {
        className: 'cn-sparring-drawer',
        dataset: { open: 'true' },
      },
      drawerChildren
    );
  }

  function renderBottomBar() {
    const t = state.t;
    bottomBarEl.replaceChildren();

    const totalPlies = state.moveHistorySan.length;
    const effectiveViewPly = getEffectiveViewPly();
    const isViewingHistory = totalPlies > 0 && effectiveViewPly < totalPlies;

    const children = [buildPlayerStrip(t, isViewingHistory, totalPlies)];

    const movesStrip = buildMoveHistoryStrip(effectiveViewPly);
    if (movesStrip) {
      children.push(movesStrip);
    }

    children.push(buildThumbBar(t, effectiveViewPly, totalPlies));

    const drawer = buildOptionsDrawer(t);
    if (drawer) {
      children.push(drawer);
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
    if (nextProps.capturedByPlayer !== undefined) {
      state.capturedByPlayer = normalizeCapturedList(nextProps.capturedByPlayer);
    }
    if (nextProps.capturedByBot !== undefined) {
      state.capturedByBot = normalizeCapturedList(nextProps.capturedByBot);
    }
    if (nextProps.materialDiff !== undefined) {
      state.materialDiff = normalizeMaterialDiff(nextProps.materialDiff);
    }
    if (nextProps.botLabel !== undefined) {
      state.botLabel =
        typeof nextProps.botLabel === 'string' && nextProps.botLabel.trim().length > 0
          ? nextProps.botLabel.trim()
          : null;
    }
    if (nextProps.evalCp !== undefined) {
      state.evalCp = normalizeEvalCp(nextProps.evalCp);
    }
    if (nextProps.showEvalBar !== undefined) {
      state.showEvalBar = Boolean(nextProps.showEvalBar);
    }
    if (nextProps.moveHistorySan !== undefined) {
      state.moveHistorySan = normalizeMoveHistory(nextProps.moveHistorySan);
    }
    if (nextProps.viewPly !== undefined) {
      state.viewPly =
        nextProps.viewPly !== null && Number.isFinite(Number(nextProps.viewPly))
          ? Math.max(0, Math.trunc(Number(nextProps.viewPly)))
          : null;
    }
    if (nextProps.clockPreset !== undefined) {
      state.clockPreset = normalizeClockPreset(nextProps.clockPreset);
    }
    if (nextProps.playerTimeMs !== undefined) {
      state.playerTimeMs = normalizeTimeMs(nextProps.playerTimeMs);
    }
    if (nextProps.botTimeMs !== undefined) {
      state.botTimeMs = normalizeTimeMs(nextProps.botTimeMs);
    }
    if (nextProps.activeTurn !== undefined) {
      state.activeTurn = normalizeActiveTurn(nextProps.activeTurn);
    }
    if (typeof nextProps.onBack === 'function') state.onBack = nextProps.onBack;
    if (typeof nextProps.onLevelChange === 'function') {
      state.onLevelChange = nextProps.onLevelChange;
    }
    if (typeof nextProps.onSideChange === 'function') state.onSideChange = nextProps.onSideChange;
    if (typeof nextProps.onClockPresetChange === 'function') {
      state.onClockPresetChange = nextProps.onClockPresetChange;
    }
    if (typeof nextProps.onTakeback === 'function') state.onTakeback = nextProps.onTakeback;
    if (typeof nextProps.onNewGame === 'function') state.onNewGame = nextProps.onNewGame;
    if (nextProps.onToggleEvalBar !== undefined) {
      state.onToggleEvalBar =
        typeof nextProps.onToggleEvalBar === 'function' ? nextProps.onToggleEvalBar : null;
    }
    if (nextProps.onScrubPly !== undefined) {
      state.onScrubPly = typeof nextProps.onScrubPly === 'function' ? nextProps.onScrubPly : null;
    }
    if (nextProps.onHint !== undefined) {
      state.onHint = typeof nextProps.onHint === 'function' ? nextProps.onHint : null;
    }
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
