import {
  createEl,
  defaultT,
  mountIfContainer,
} from './domUtils.js';

const DEFAULT_COOLDOWN_MS = 15 * 60 * 1000;

function normalizeTiltState(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const recentLosses45m = Math.max(0, Math.trunc(Number(raw.recentLosses45m ?? 0) || 0));
  const consecutiveLosses = Math.max(0, Math.trunc(Number(raw.consecutiveLosses ?? 0) || 0));
  const severity =
    typeof raw.severity === 'string' && raw.severity.trim().length > 0
      ? raw.severity.trim().toLowerCase()
      : recentLosses45m >= 3
        ? 'critical'
        : recentLosses45m >= 2
          ? 'high'
          : 'none';
  return {
    recentLosses45m,
    consecutiveLosses,
    severity,
  };
}

function formatTimerClock(ms, { running, readyToClaim, claimed }) {
  if (claimed || readyToClaim) return '00:00';
  const effectiveMs = running
    ? Math.max(0, Number(ms) || 0)
    : Number(ms) > 0
      ? Number(ms)
      : DEFAULT_COOLDOWN_MS;
  const totalSec = Math.max(0, Math.ceil(effectiveMs / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function computeCooldownProgressPct(ms, { running, readyToClaim, claimed }) {
  if (claimed || readyToClaim) return 100;
  if (!running) return 0;
  const clamped = Math.max(0, Math.min(DEFAULT_COOLDOWN_MS, Number(ms) || 0));
  return Math.min(100, Math.max(0, Math.round(((DEFAULT_COOLDOWN_MS - clamped) / DEFAULT_COOLDOWN_MS) * 100)));
}

/**
 * Create the calm, anti-tilt SosCoachView component (V3.6 — CN-083).
 *
 * Offers 3 structured branches when a player is on a losing spiral:
 *  1. 15-Minute Cool-Down Timer (with calm ticking state & acorn claim)
 *  2. Zero-Risk Chess (Fix a Blunder or Play Safe Sparring)
 *  3. Earn Back Your Green Light (strict 3/3 Re-Test with optional lock countdown)
 *
 * @param {object} [options]
 * @param {HTMLElement} [options.container]
 * @param {(key: string, params?: Record<string, string | number>) => string} [options.t]
 * @param {{ recentLosses45m: number, consecutiveLosses: number, severity?: string } | null} [options.tiltState=null]
 * @param {number} [options.cooldownRemainingMs=900000]
 * @param {boolean} [options.cooldownRunning=false]
 * @param {boolean} [options.cooldownReadyToClaim=false]
 * @param {boolean} [options.cooldownClaimed=false]
 * @param {number} [options.retestLockedMins=0]
 * @param {boolean} [options.hasReviewMistakes=false]
 * @param {() => void} [options.onBack]
 * @param {() => void} [options.onStartCooldown]
 * @param {() => void} [options.onClaimCooldown]
 * @param {() => void} [options.onFixBlunder]
 * @param {() => void} [options.onPlaySparring]
 * @param {() => void} [options.onStartRetest]
 */
export function createSosCoachView(options = {}) {
  const state = {
    t: typeof options.t === 'function' ? options.t : defaultT,
    tiltState: normalizeTiltState(options.tiltState),
    cooldownRemainingMs: Math.max(0, Number(options.cooldownRemainingMs ?? DEFAULT_COOLDOWN_MS) || 0),
    cooldownRunning: Boolean(options.cooldownRunning),
    cooldownReadyToClaim: Boolean(options.cooldownReadyToClaim),
    cooldownClaimed: Boolean(options.cooldownClaimed),
    retestLockedMins: Math.max(0, Math.ceil(Number(options.retestLockedMins ?? 0) || 0)),
    hasReviewMistakes: Boolean(options.hasReviewMistakes),
    onBack: typeof options.onBack === 'function' ? options.onBack : () => {},
    onStartCooldown: typeof options.onStartCooldown === 'function' ? options.onStartCooldown : () => {},
    onClaimCooldown: typeof options.onClaimCooldown === 'function' ? options.onClaimCooldown : () => {},
    onFixBlunder: typeof options.onFixBlunder === 'function' ? options.onFixBlunder : () => {},
    onPlaySparring: typeof options.onPlaySparring === 'function' ? options.onPlaySparring : () => {},
    onStartRetest: typeof options.onStartRetest === 'function' ? options.onStartRetest : () => {},
  };

  let timerValueEl = null;
  let timerProgressEl = null;
  let timerFillEl = null;

  const root = createEl('section', {
    className: 'cn-sos',
    dataset: { view: 'sos-coach' },
  });

  function buildCardHeader(iconGlyph, titleText, descText, accentClass) {
    const hasIconInTitle = typeof titleText === 'string' && titleText.includes(iconGlyph);
    const headChildren = [];
    if (!hasIconInTitle) {
      headChildren.push(
        createEl('span', {
          className: `cn-sos__card-icon ${accentClass}`,
          attrs: { 'aria-hidden': 'true' },
          text: iconGlyph,
        })
      );
    }
    headChildren.push(
      createEl('div', { className: 'cn-sos__card-heading' }, [
        createEl('h2', { className: 'cn-sos__card-title', text: titleText }),
        createEl('p', { className: 'cn-sos__card-desc', text: descText }),
      ])
    );
    return createEl('div', { className: 'cn-sos__card-head' }, headChildren);
  }

  function buildHeader() {
    const t = state.t;
    const backLabel = t('copilot.sos_back');
    const hasBackArrow = typeof backLabel === 'string' && (backLabel.includes('←') || backLabel.includes('‹'));

    const backChildren = [];
    if (!hasBackArrow) {
      backChildren.push(
        createEl('span', {
          className: 'cn-sos__back-arrow',
          attrs: { 'aria-hidden': 'true' },
          text: '←',
        })
      );
    }
    backChildren.push(createEl('span', { text: backLabel }));

    const backBtn = createEl(
      'button',
      {
        type: 'button',
        className: 'cn-sos__back-btn',
        dataset: { action: 'sos-back' },
        on: { click: () => state.onBack() },
      },
      backChildren
    );

    const headerChildren = [
      createEl('div', { className: 'cn-sos__top-row' }, [
        backBtn,
        createEl('span', {
          className: 'cn-sos__calm-badge',
          attrs: { 'aria-hidden': 'true' },
          text: '🛡️',
        }),
      ]),
      createEl('div', { className: 'cn-sos__heading' }, [
        createEl('h1', { className: 'cn-sos__title', text: t('copilot.sos_title') }),
        createEl('p', { className: 'cn-sos__subtitle', text: t('copilot.sos_subtitle') }),
      ]),
    ];

    if (state.tiltState && state.tiltState.recentLosses45m >= 2) {
      headerChildren.push(
        createEl('div', {
          className: 'cn-sos__tilt-chip',
          dataset: { severity: state.tiltState.severity },
          attrs: { role: 'status', 'aria-live': 'polite' },
          text: t('copilot.verdict_tilt_veto', {
            losses: state.tiltState.recentLosses45m,
            consecutive: state.tiltState.consecutiveLosses,
          }),
        })
      );
    }

    return createEl('header', { className: 'cn-sos__hero' }, headerChildren);
  }

  function buildCooldownCard() {
    const t = state.t;
    const clockState = {
      running: state.cooldownRunning,
      readyToClaim: state.cooldownReadyToClaim,
      claimed: state.cooldownClaimed,
    };
    const formattedClock = formatTimerClock(state.cooldownRemainingMs, clockState);
    const pct = computeCooldownProgressPct(state.cooldownRemainingMs, clockState);

    const cardStateClass = state.cooldownClaimed
      ? 'is-claimed'
      : state.cooldownReadyToClaim
        ? 'is-ready'
        : state.cooldownRunning
          ? 'is-running'
          : 'is-idle';

    timerValueEl = createEl('div', {
      className: `cn-sos__timer-display ${cardStateClass}`,
      dataset: { role: 'cooldown-timer' },
      attrs: { 'aria-live': 'off' },
      text: formattedClock,
    });

    timerFillEl = createEl('span', {
      className: 'cn-sos__timer-bar-fill',
      style: { width: `${pct}%` },
    });

    timerProgressEl = createEl(
      'div',
      {
        className: 'cn-sos__timer-bar',
        attrs: {
          role: 'progressbar',
          'aria-valuemin': '0',
          'aria-valuemax': '100',
          'aria-valuenow': String(pct),
          'aria-label': t('copilot.sos_branch_cooldown_title'),
        },
      },
      [timerFillEl]
    );

    let actionNode;
    if (state.cooldownClaimed) {
      actionNode = createEl('div', {
        className: 'cn-sos__cooldown-banner is-claimed',
        dataset: { cooldownState: 'claimed' },
        attrs: { role: 'status', 'aria-live': 'polite' },
        text: t('copilot.sos_cooldown_claimed'),
      });
    } else if (state.cooldownReadyToClaim) {
      actionNode = createEl('button', {
        type: 'button',
        className: 'cn-sos__btn is-gold',
        dataset: { action: 'claim-cooldown' },
        text: t('copilot.sos_cooldown_claim'),
        on: { click: () => state.onClaimCooldown() },
      });
    } else if (state.cooldownRunning) {
      actionNode = createEl('div', {
        className: 'cn-sos__cooldown-banner is-running',
        dataset: { cooldownState: 'running' },
        attrs: { role: 'status', 'aria-live': 'polite' },
        text: t('copilot.sos_cooldown_running'),
      });
    } else {
      actionNode = createEl('button', {
        type: 'button',
        className: 'cn-sos__btn is-teal',
        dataset: { action: 'start-cooldown' },
        text: t('copilot.sos_cooldown_start'),
        on: { click: () => state.onStartCooldown() },
      });
    }

    return createEl(
      'article',
      {
        className: `cn-sos__card is-cooldown ${cardStateClass}`,
        dataset: { branch: 'cooldown' },
      },
      [
        buildCardHeader(
          '🧊',
          t('copilot.sos_branch_cooldown_title'),
          t('copilot.sos_branch_cooldown_desc'),
          'is-teal'
        ),
        createEl('div', { className: 'cn-sos__timer-wrap' }, [timerValueEl, timerProgressEl]),
        actionNode,
      ]
    );
  }

  function buildZeroRiskCard() {
    const t = state.t;

    const fixBtn = createEl('button', {
      type: 'button',
      className: `cn-sos__btn is-secondary${state.hasReviewMistakes ? ' is-highlighted' : ''}`,
      dataset: { action: 'fix-blunder', hasMistakes: String(state.hasReviewMistakes) },
      text: t('copilot.cta_fix_blunder'),
      on: { click: () => state.onFixBlunder() },
    });

    const sparBtn = createEl('button', {
      type: 'button',
      className: 'cn-sos__btn is-teal',
      dataset: { action: 'play-sparring' },
      text: t('copilot.cta_spar_safe'),
      on: { click: () => state.onPlaySparring() },
    });

    return createEl(
      'article',
      {
        className: 'cn-sos__card is-zero-risk',
        dataset: { branch: 'zero-risk' },
      },
      [
        buildCardHeader(
          '🎯',
          t('copilot.sos_branch_revenge_title'),
          t('copilot.sos_branch_revenge_desc'),
          'is-gold'
        ),
        createEl('div', { className: 'cn-sos__btn-stack' }, [fixBtn, sparBtn]),
      ]
    );
  }

  function buildRetestCard() {
    const t = state.t;
    const isLocked = state.retestLockedMins > 0;

    let actionNode;
    if (isLocked) {
      actionNode = createEl('button', {
        type: 'button',
        className: 'cn-sos__btn is-locked',
        disabled: true,
        dataset: { action: 'start-retest', locked: 'true' },
        attrs: { 'aria-disabled': 'true' },
        text: t('copilot.sos_retest_locked', { mins: state.retestLockedMins }),
      });
    } else {
      actionNode = createEl('button', {
        type: 'button',
        className: 'cn-sos__btn is-forest',
        dataset: { action: 'start-retest', locked: 'false' },
        text: t('copilot.sos_retest_start'),
        on: { click: () => state.onStartRetest() },
      });
    }

    return createEl(
      'article',
      {
        className: `cn-sos__card is-retest${isLocked ? ' is-locked' : ''}`,
        dataset: { branch: 'retest' },
      },
      [
        buildCardHeader(
          '🚦',
          t('copilot.sos_branch_retest_title'),
          t('copilot.sos_branch_retest_desc'),
          'is-forest'
        ),
        actionNode,
      ]
    );
  }

  function syncTimerInPlace() {
    if (!timerValueEl || !timerFillEl || !timerProgressEl) return false;
    const clockState = {
      running: state.cooldownRunning,
      readyToClaim: state.cooldownReadyToClaim,
      claimed: state.cooldownClaimed,
    };
    timerValueEl.textContent = formatTimerClock(state.cooldownRemainingMs, clockState);
    const pct = computeCooldownProgressPct(state.cooldownRemainingMs, clockState);
    timerFillEl.style.width = `${pct}%`;
    timerProgressEl.setAttribute('aria-valuenow', String(pct));
    return true;
  }

  function render() {
    timerValueEl = null;
    timerProgressEl = null;
    timerFillEl = null;
    root.replaceChildren();

    const shell = createEl('div', { className: 'cn-sos__shell' }, [
      buildHeader(),
      buildCooldownCard(),
      buildZeroRiskCard(),
      buildRetestCard(),
    ]);

    root.appendChild(shell);
  }

  function update(nextProps = {}) {
    let structuralChange = false;

    if (typeof nextProps.t === 'function' && nextProps.t !== state.t) {
      state.t = nextProps.t;
      structuralChange = true;
    }
    if (nextProps.tiltState !== undefined) {
      state.tiltState = normalizeTiltState(nextProps.tiltState);
      structuralChange = true;
    }
    if (nextProps.cooldownRemainingMs !== undefined) {
      state.cooldownRemainingMs = Math.max(0, Number(nextProps.cooldownRemainingMs) || 0);
    }
    if (nextProps.cooldownRunning !== undefined) {
      const next = Boolean(nextProps.cooldownRunning);
      if (next !== state.cooldownRunning) structuralChange = true;
      state.cooldownRunning = next;
    }
    if (nextProps.cooldownReadyToClaim !== undefined) {
      const next = Boolean(nextProps.cooldownReadyToClaim);
      if (next !== state.cooldownReadyToClaim) structuralChange = true;
      state.cooldownReadyToClaim = next;
    }
    if (nextProps.cooldownClaimed !== undefined) {
      const next = Boolean(nextProps.cooldownClaimed);
      if (next !== state.cooldownClaimed) structuralChange = true;
      state.cooldownClaimed = next;
    }
    if (nextProps.retestLockedMins !== undefined) {
      const next = Math.max(0, Math.ceil(Number(nextProps.retestLockedMins) || 0));
      if (next !== state.retestLockedMins) structuralChange = true;
      state.retestLockedMins = next;
    }
    if (nextProps.hasReviewMistakes !== undefined) {
      const next = Boolean(nextProps.hasReviewMistakes);
      if (next !== state.hasReviewMistakes) structuralChange = true;
      state.hasReviewMistakes = next;
    }
    if (typeof nextProps.onBack === 'function') state.onBack = nextProps.onBack;
    if (typeof nextProps.onStartCooldown === 'function') {
      state.onStartCooldown = nextProps.onStartCooldown;
    }
    if (typeof nextProps.onClaimCooldown === 'function') {
      state.onClaimCooldown = nextProps.onClaimCooldown;
    }
    if (typeof nextProps.onFixBlunder === 'function') state.onFixBlunder = nextProps.onFixBlunder;
    if (typeof nextProps.onPlaySparring === 'function') {
      state.onPlaySparring = nextProps.onPlaySparring;
    }
    if (typeof nextProps.onStartRetest === 'function') state.onStartRetest = nextProps.onStartRetest;

    if (!structuralChange && syncTimerInPlace()) {
      return;
    }
    render();
  }

  function destroy() {
    timerValueEl = null;
    timerProgressEl = null;
    timerFillEl = null;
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

export const SosCoachView = createSosCoachView;
export default createSosCoachView;
