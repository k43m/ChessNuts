import { growthStages, mascotStates } from '../theme/theme.js';
import {
  STAGE_ASSET_FILES,
  createEl,
  defaultT,
  mountIfContainer,
  normalizeStageId,
  resolveAsset,
} from './domUtils.js';

const CONFETTI_PIECES = Object.freeze([
  Object.freeze({ glyph: '🍂', left: '10%', delay: '0ms', drift: '-18px' }),
  Object.freeze({ glyph: '🌰', left: '22%', delay: '80ms', drift: '14px' }),
  Object.freeze({ glyph: '🍃', left: '36%', delay: '40ms', drift: '-12px' }),
  Object.freeze({ glyph: '✨', left: '50%', delay: '120ms', drift: '10px' }),
  Object.freeze({ glyph: '🌰', left: '64%', delay: '60ms', drift: '-15px' }),
  Object.freeze({ glyph: '🍃', left: '78%', delay: '100ms', drift: '16px' }),
  Object.freeze({ glyph: '🍂', left: '89%', delay: '30ms', drift: '-10px' }),
]);

const VALID_VERDICTS = Object.freeze(['green', 'amber', 'red']);

function normalizeReadiness(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const verdict = VALID_VERDICTS.includes(raw.verdict) ? raw.verdict : 'amber';
  const score = Math.min(100, Math.max(0, Math.round(Number(raw.score ?? 0) || 0)));
  const rawSec = Number(raw.avgSec ?? 0);
  const avgSec = Number.isFinite(rawSec) ? Math.max(0, Math.round(rawSec * 10) / 10) : 0;
  return {
    verdict,
    score,
    avgSec,
    upgradedInPhase2: Boolean(raw.upgradedInPhase2),
    tiltVeto: Boolean(raw.tiltVeto),
    recentLosses45m: Math.max(0, Math.trunc(Number(raw.recentLosses45m ?? 0) || 0)),
    isSosRetest: Boolean(raw.isSosRetest),
  };
}

/**
 * Create the celebratory SessionCompleteModal component (Spec 07).
 *
 * @param {object} [options]
 * @param {HTMLElement} [options.container]
 * @param {(key: string, params?: Record<string, string | number>) => string} [options.t]
 * @param {boolean} [options.open=false]
 * @param {boolean} [options.isFlawless=false]
 * @param {boolean} [options.isWarmup=false]
 * @param {{
 *   verdict: 'green' | 'amber' | 'red',
 *   score: number,
 *   avgSec: number,
 *   upgradedInPhase2?: boolean,
 *   tiltVeto?: boolean,
 *   recentLosses45m?: number,
 *   isSosRetest?: boolean,
 * } | null} [options.readiness=null]
 * @param {number} [options.accuracyPct=100]
 * @param {number} [options.nutsEarned=0]
 * @param {number} [options.streak=1]
 * @param {number} [options.xpBefore=0]
 * @param {number} [options.xpAfter=50]
 * @param {number} [options.xpStageMin=0]
 * @param {number} [options.xpNextStage=350]
 * @param {string | number} [options.stageBefore='acorn']
 * @param {string | number} [options.stageAfter='acorn']
 * @param {{ id: string, titleKey: string, reward: number, claimed?: boolean } | null} [options.claimableQuest=null]
 * @param {string[]} [options.unlockedBadges=[]]
 * @param {{ days: number, rewardNuts: number } | null} [options.streakMilestone=null]
 * @param {string} [options.assetBasePath='./']
 * @param {Record<string, string>} [options.assets]
 * @param {() => void} [options.onHome]
 * @param {() => void} [options.onBonus]
 * @param {(questId: string) => void} [options.onClaimQuest]
 * @param {() => void} [options.onSparSafe]
 * @param {() => void} [options.onFixBlunder]
 * @param {() => void} [options.onOpenSosCoach]
 * @param {() => void} [options.onClose]
 */
export function createSessionCompleteModal(options = {}) {
  const titleId = `cn-victory-title-${Math.random().toString(36).slice(2, 8)}`;

  const state = {
    t: typeof options.t === 'function' ? options.t : defaultT,
    open: Boolean(options.open),
    isFlawless: Boolean(options.isFlawless),
    isWarmup: Boolean(options.isWarmup),
    readiness: normalizeReadiness(options.readiness),
    accuracyPct: Math.min(100, Math.max(0, Math.round(Number(options.accuracyPct ?? 100) || 0))),
    nutsEarned: Math.max(0, Math.trunc(Number(options.nutsEarned ?? 0) || 0)),
    streak: Math.max(0, Math.trunc(Number(options.streak ?? 0) || 0)),
    xpBefore: Math.max(0, Math.trunc(Number(options.xpBefore ?? 0) || 0)),
    xpAfter: Math.max(0, Math.trunc(Number(options.xpAfter ?? 0) || 0)),
    xpStageMin: Math.max(0, Math.trunc(Number(options.xpStageMin ?? 0) || 0)),
    xpNextStage: Math.max(1, Math.trunc(Number(options.xpNextStage ?? 350) || 350)),
    stageBefore: normalizeStageId(options.stageBefore ?? 'acorn'),
    stageAfter: normalizeStageId(options.stageAfter ?? options.stageBefore ?? 'acorn'),
    claimableQuest: options.claimableQuest ? { ...options.claimableQuest } : null,
    unlockedBadges: Array.isArray(options.unlockedBadges) ? [...options.unlockedBadges] : [],
    streakMilestone:
      options.streakMilestone && typeof options.streakMilestone === 'object'
        ? { ...options.streakMilestone }
        : null,
    assetBasePath: options.assetBasePath ?? './',
    assets: options.assets ?? {},
    onHome: typeof options.onHome === 'function' ? options.onHome : () => {},
    onBonus: typeof options.onBonus === 'function' ? options.onBonus : () => {},
    onNextLesson: typeof options.onNextLesson === 'function' ? options.onNextLesson : null,
    onClaimQuest: typeof options.onClaimQuest === 'function' ? options.onClaimQuest : () => {},
    onSparSafe: typeof options.onSparSafe === 'function' ? options.onSparSafe : () => {},
    onFixBlunder: typeof options.onFixBlunder === 'function' ? options.onFixBlunder : () => {},
    onOpenSosCoach: typeof options.onOpenSosCoach === 'function' ? options.onOpenSosCoach : () => {},
    onClose: typeof options.onClose === 'function' ? options.onClose : null,
  };

  let xpAnimFrame = null;

  const root = createEl('div', {
    className: 'cn-victory-modal',
    attrs: { hidden: !state.open },
  });

  function assetUrl(filename) {
    return resolveAsset(filename, state.assetBasePath, state.assets);
  }

  function handleDismiss() {
    if (state.onClose) {
      state.onClose();
    } else {
      state.onHome();
    }
  }

  function onKeyDown(event) {
    if (!state.open) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      handleDismiss();
    }
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', onKeyDown);
  }

  function calcXpPct(xpValue) {
    const span = Math.max(1, state.xpNextStage - state.xpStageMin);
    const gained = Math.max(0, xpValue - state.xpStageMin);
    return Math.min(100, Math.max(0, Math.round((gained / span) * 100)));
  }

  function cancelXpAnimation() {
    if (xpAnimFrame !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(xpAnimFrame);
      xpAnimFrame = null;
    }
  }

  function render() {
    cancelXpAnimation();
    root.hidden = !state.open;
    root.classList.toggle('is-open', state.open);
    root.replaceChildren();

    if (!state.open) return;

    const t = state.t;
    const stageBeforeToken = growthStages[state.stageBefore] ?? growthStages.acorn;
    const stageAfterToken = growthStages[state.stageAfter] ?? growthStages.acorn;
    const didStageUp = stageAfterToken.order > stageBeforeToken.order;
    const readiness = state.readiness;
    const showConfetti = !readiness || readiness.verdict === 'green';
    const mascotToken = readiness
      ? readiness.verdict === 'red'
        ? mascotStates.shocked
        : readiness.verdict === 'amber'
          ? mascotStates.thinking
          : mascotStates.happy
      : mascotStates.happy;
    const avatarBadgeGlyph = readiness
      ? readiness.verdict === 'red'
        ? '🛡️'
        : readiness.verdict === 'amber'
          ? '🟠'
          : '🟢'
      : '✨';

    const pctBefore = calcXpPct(state.xpBefore);
    const pctAfter = calcXpPct(state.xpAfter);
    const xpDelta = Math.max(0, state.xpAfter - state.xpBefore);
    const xpRemaining = Math.max(0, state.xpNextStage - state.xpAfter);

    const backdrop = createEl('div', {
      className: 'cn-victory-modal__backdrop',
      on: { click: handleDismiss },
    });

    const confettiLayer = showConfetti
      ? createEl(
          'div',
          { className: 'cn-victory-modal__confetti', attrs: { 'aria-hidden': 'true' } },
          CONFETTI_PIECES.map((piece) =>
            createEl('span', {
              className: 'cn-victory-modal__confetti-item',
              style: {
                left: piece.left,
                animationDelay: piece.delay,
                '--cn-confetti-drift': piece.drift,
              },
              text: piece.glyph,
            })
          )
        )
      : null;

    const headerChildren = [];
    if (confettiLayer) headerChildren.push(confettiLayer);
    headerChildren.push(
      createEl(
        'div',
        {
          className: `cn-victory-modal__avatar-ring ${mascotToken.animation}`,
          style: {
            '--cn-happy-ring': mascotToken.ringColor,
            '--cn-happy-glow': mascotToken.glowColor,
          },
        },
        [
          createEl('img', {
            className: 'cn-victory-modal__avatar-img',
            src: assetUrl('coach_nutty.png'),
            alt: t('mascot.names.coach_squirrel'),
            attrs: { width: '72', height: '72', decoding: 'async' },
          }),
          createEl('span', {
            className: 'cn-victory-modal__sparkle',
            attrs: { 'aria-hidden': 'true' },
            text: avatarBadgeGlyph,
          }),
        ]
      )
    );

    if (!readiness) {
      headerChildren.push(
        createEl('h2', {
          id: titleId,
          className: 'cn-victory-modal__title',
          text: state.isWarmup
            ? t('chesscom.warmup_ready_title')
            : state.isFlawless
              ? t('victory.title_flawless')
              : t('victory.title_great'),
        })
      );
    }

    const header = createEl('div', { className: 'cn-victory-modal__header' }, headerChildren);

    let readinessCard = null;
    if (readiness) {
      const verdict = readiness.verdict;
      const verdictTitle = readiness.isSosRetest
        ? verdict === 'green'
          ? t('copilot.sos_retest_pass_title')
          : t('copilot.sos_retest_fail_title')
        : t(`copilot.verdict_${verdict}_title`);
      const verdictBody = readiness.isSosRetest
        ? verdict === 'green'
          ? t('copilot.sos_retest_pass_body', { avgSec: readiness.avgSec })
          : t('copilot.sos_retest_fail_body')
        : t(`copilot.verdict_${verdict}_body`);

      const trafficLights = createEl(
        'div',
        { className: 'cn-victory-modal__lights', attrs: { 'aria-hidden': 'true' } },
        ['red', 'amber', 'green'].map((light) =>
          createEl('span', {
            className: `cn-victory-modal__light is-${light}${verdict === light ? ' is-lit' : ''}`,
          })
        )
      );

      const topMetaChildren = [trafficLights];
      if (!readiness.isSosRetest) {
        topMetaChildren.push(
          createEl('span', {
            className: 'cn-victory-modal__readiness-score',
            text: t('copilot.readiness_score', {
              score: readiness.score,
              avgSec: readiness.avgSec,
            }),
          })
        );
      }

      const readinessChildren = [
        createEl('div', { className: 'cn-victory-modal__readiness-top' }, topMetaChildren),
        createEl('h2', {
          id: titleId,
          className: 'cn-victory-modal__readiness-title',
          text: verdictTitle,
        }),
        createEl('p', {
          className: 'cn-victory-modal__readiness-body',
          text: verdictBody,
        }),
      ];

      if (readiness.upgradedInPhase2) {
        readinessChildren.push(
          createEl('span', {
            className: 'cn-victory-modal__readiness-upgraded',
            text: t('copilot.verdict_green_upgraded'),
          })
        );
      }

      if (readiness.tiltVeto) {
        readinessChildren.push(
          createEl('div', {
            className: 'cn-victory-modal__tilt-veto',
            attrs: { role: 'status', 'aria-live': 'polite' },
            text: t('copilot.verdict_tilt_veto', {
              losses: readiness.recentLosses45m,
            }),
          })
        );
      }

      readinessCard = createEl(
        'section',
        {
          className: `cn-victory-modal__readiness is-${verdict}`,
          dataset: {
            verdict,
            isSosRetest: String(readiness.isSosRetest),
          },
        },
        readinessChildren
      );
    }

    const statPills = createEl('div', { className: 'cn-victory-modal__stats' }, [
      createEl('div', { className: 'cn-victory-modal__stat is-accuracy' }, [
        createEl('span', { className: 'cn-victory-modal__stat-val', text: `${state.accuracyPct}%` }),
        createEl('span', { className: 'cn-victory-modal__stat-lbl', text: t('victory.stat_accuracy') }),
      ]),
      createEl('div', { className: 'cn-victory-modal__stat is-nuts' }, [
        createEl('span', {
          className: 'cn-victory-modal__stat-val',
          text: `+${state.nutsEarned} 🌰`,
        }),
        createEl('span', { className: 'cn-victory-modal__stat-lbl', text: t('victory.stat_nuts') }),
      ]),
      createEl('div', { className: 'cn-victory-modal__stat is-streak' }, [
        createEl('span', {
          className: 'cn-victory-modal__stat-val',
          text: `🔥 ${t('progression.streak.days_count', { count: state.streak })}`,
        }),
        createEl('span', { className: 'cn-victory-modal__stat-lbl', text: t('victory.stat_streak') }),
      ]),
    ]);

    const xpFill = createEl('div', {
      className: 'cn-victory-modal__xp-fill',
      style: { width: `${pctBefore}%` },
    });

    const xpSection = createEl('div', { className: 'cn-victory-modal__xp' }, [
      createEl('div', { className: 'cn-victory-modal__xp-head' }, [
        createEl('span', {
          className: 'cn-victory-modal__xp-stage',
          text: t(stageAfterToken.titleKey),
        }),
        createEl('span', {
          className: 'cn-victory-modal__xp-delta',
          text: `+${xpDelta} XP`,
        }),
      ]),
      createEl(
        'div',
        {
          className: 'cn-victory-modal__xp-track',
          attrs: {
            role: 'progressbar',
            'aria-valuemin': '0',
            'aria-valuemax': '100',
            'aria-valuenow': String(pctAfter),
            'aria-label': t('progression.xp_to_next', { xp: xpRemaining }),
          },
        },
        [xpFill]
      ),
      createEl('div', { className: 'cn-victory-modal__xp-meta' }, [
        createEl('span', { text: t('progression.xp_to_next', { xp: xpRemaining }) }),
        createEl('span', {
          className: 'cn-victory-modal__xp-ratio',
          text: `${state.xpAfter}/${state.xpNextStage}`,
        }),
      ]),
    ]);

    const cardChildren = [header];
    if (readinessCard) {
      cardChildren.push(readinessCard);
    }
    cardChildren.push(statPills, xpSection);

    if (didStageUp) {
      const stageAsset = STAGE_ASSET_FILES[state.stageAfter] ?? STAGE_ASSET_FILES.acorn;
      const newStageTitle = t(stageAfterToken.titleKey);
      cardChildren.push(
        createEl(
          'div',
          {
            className: 'cn-victory-modal__stage-up',
            style: {
              '--cn-stage-glow': stageAfterToken.glow,
              '--cn-stage-border': stageAfterToken.border,
            },
          },
          [
            createEl('img', {
              className: 'cn-victory-modal__stage-img',
              src: assetUrl(stageAsset),
              alt: newStageTitle,
              attrs: { width: '56', height: '56', decoding: 'async' },
            }),
            createEl('p', {
              className: 'cn-victory-modal__stage-text',
              text: t('victory.stage_up_banner', { stage: newStageTitle }),
            }),
          ]
        )
      );
    }

    if (state.streakMilestone && Number(state.streakMilestone.days) > 0) {
      const days = Math.max(1, Math.trunc(Number(state.streakMilestone.days) || 0));
      const rewardNuts = Math.max(0, Math.trunc(Number(state.streakMilestone.rewardNuts) || 0));
      cardChildren.push(
        createEl('div', { className: 'cn-victory-modal__streak-milestone' }, [
          createEl('span', {
            className: 'cn-victory-modal__streak-flame',
            attrs: { 'aria-hidden': 'true' },
            text: '🔥',
          }),
          createEl('p', {
            className: 'cn-victory-modal__streak-text',
            text: t('victory.streak_milestone_banner', { days, reward: rewardNuts }),
          }),
        ])
      );
    }

    if (Array.isArray(state.unlockedBadges) && state.unlockedBadges.length > 0) {
      const badgePills = state.unlockedBadges
        .filter((entry) => typeof entry === 'string' && entry.length > 0)
        .map((id) =>
          createEl(
            'span',
            {
              className: 'cn-victory-modal__badge-pill',
              dataset: { badgeId: id },
            },
            [
              createEl('span', { attrs: { 'aria-hidden': 'true' }, text: '🏆' }),
              createEl('span', { text: t(`achievements.items.${id}.name`) }),
            ]
          )
        );

      if (badgePills.length > 0) {
        cardChildren.push(
          createEl('div', { className: 'cn-victory-modal__badges' }, [
            createEl('h3', {
              className: 'cn-victory-modal__badges-title',
              text: t('victory.badges_unlocked_title'),
            }),
            createEl('div', { className: 'cn-victory-modal__badges-list' }, badgePills),
          ])
        );
      }
    }

    if (state.claimableQuest && !state.claimableQuest.claimed) {
      const quest = state.claimableQuest;
      cardChildren.push(
        createEl('div', { className: 'cn-victory-modal__quest' }, [
          createEl('span', {
            className: 'cn-victory-modal__quest-title',
            text: t(quest.titleKey),
          }),
          createEl('button', {
            type: 'button',
            className: 'cn-victory-modal__quest-claim',
            text: t('quests.claim_cta', { reward: quest.reward }),
            on: {
              click: () => {
                state.claimableQuest = { ...quest, claimed: true };
                state.onClaimQuest(quest.id);
                render();
              },
            },
          }),
        ])
      );
    }

    const actionButtons = [];

    if (readiness) {
      if (readiness.verdict === 'green') {
        actionButtons.push(
          createEl('a', {
            className: 'cn-victory-modal__cta-chesscom',
            href: 'https://www.chess.com/play/online',
            dataset: { action: 'open-chesscom' },
            attrs: {
              target: '_blank',
              rel: 'noopener noreferrer',
            },
            text: t('chesscom.warmup_open_chesscom'),
          }),
          createEl('button', {
            type: 'button',
            className: 'cn-victory-modal__cta-primary',
            text: t('victory.cta_home'),
            on: { click: () => state.onHome() },
          }),
          createEl('button', {
            type: 'button',
            className: 'cn-victory-modal__cta-secondary',
            text: t('victory.cta_next_lesson'),
            on: {
              click: () => {
                if (state.onNextLesson) state.onNextLesson();
                else state.onBonus();
              },
            },
          })
        );
      } else if (readiness.verdict === 'amber') {
        actionButtons.push(
          createEl('button', {
            type: 'button',
            className: 'cn-victory-modal__cta-spar',
            dataset: { action: 'spar-safe' },
            text: t('copilot.cta_spar_safe'),
            on: { click: () => state.onSparSafe() },
          }),
          createEl('a', {
            className: 'cn-victory-modal__cta-chesscom is-secondary',
            href: 'https://www.chess.com/play/online',
            dataset: { action: 'open-chesscom' },
            attrs: {
              target: '_blank',
              rel: 'noopener noreferrer',
            },
            text: t('chesscom.warmup_open_chesscom'),
          }),
          createEl('button', {
            type: 'button',
            className: 'cn-victory-modal__cta-secondary',
            text: t('victory.cta_home'),
            on: { click: () => state.onHome() },
          })
        );
      } else {
        // RED verdict — ELO SHIELD PROTECTION: completely hide Ranked Chess.com link!
        actionButtons.push(
          createEl('button', {
            type: 'button',
            className: 'cn-victory-modal__cta-sos',
            dataset: { action: 'open-sos-coach' },
            text: t('copilot.cta_open_sos'),
            on: { click: () => state.onOpenSosCoach() },
          }),
          createEl('button', {
            type: 'button',
            className: 'cn-victory-modal__cta-spar',
            dataset: { action: 'spar-safe' },
            text: t('copilot.cta_spar_safe'),
            on: { click: () => state.onSparSafe() },
          }),
          createEl('button', {
            type: 'button',
            className: 'cn-victory-modal__cta-blunder',
            dataset: { action: 'fix-blunder' },
            text: t('copilot.cta_fix_blunder'),
            on: { click: () => state.onFixBlunder() },
          }),
          createEl('button', {
            type: 'button',
            className: 'cn-victory-modal__cta-secondary',
            text: t('victory.cta_home'),
            on: { click: () => state.onHome() },
          })
        );
      }
    } else {
      if (state.isWarmup) {
        actionButtons.push(
          createEl('a', {
            className: 'cn-victory-modal__cta-chesscom',
            href: 'https://www.chess.com/play/online',
            dataset: { action: 'open-chesscom' },
            attrs: {
              target: '_blank',
              rel: 'noopener noreferrer',
            },
            text: t('chesscom.warmup_open_chesscom'),
          })
        );
      }

      actionButtons.push(
        createEl('button', {
          type: 'button',
          className: 'cn-victory-modal__cta-primary',
          text: t('victory.cta_home'),
          on: { click: () => state.onHome() },
        }),
        createEl('button', {
          type: 'button',
          className: 'cn-victory-modal__cta-secondary',
          text: t('victory.cta_next_lesson'),
          on: {
            click: () => {
              if (state.onNextLesson) state.onNextLesson();
              else state.onBonus();
            },
          },
        })
      );
    }

    const actions = createEl('div', { className: 'cn-victory-modal__actions' }, actionButtons);

    cardChildren.push(actions);

    const dialog = createEl(
      'div',
      {
        className: `cn-victory-modal__card${readiness ? ` is-readiness-${readiness.verdict}` : ''}`,
        attrs: {
          role: 'dialog',
          'aria-modal': 'true',
          'aria-labelledby': titleId,
        },
      },
      cardChildren
    );

    root.appendChild(backdrop);
    root.appendChild(dialog);

    // Trigger smooth XP progress animation from xpBefore -> xpAfter
    if (typeof requestAnimationFrame === 'function') {
      xpAnimFrame = requestAnimationFrame(() => {
        xpAnimFrame = null;
        xpFill.style.width = `${pctAfter}%`;
      });
    } else {
      xpFill.style.width = `${pctAfter}%`;
    }
  }

  function update(nextProps = {}) {
    if (typeof nextProps.t === 'function') state.t = nextProps.t;
    if (nextProps.open !== undefined) state.open = Boolean(nextProps.open);
    if (nextProps.isFlawless !== undefined) state.isFlawless = Boolean(nextProps.isFlawless);
    if (nextProps.isWarmup !== undefined) state.isWarmup = Boolean(nextProps.isWarmup);
    if (nextProps.readiness !== undefined) {
      state.readiness = normalizeReadiness(nextProps.readiness);
    }
    if (nextProps.accuracyPct !== undefined) {
      state.accuracyPct = Math.min(100, Math.max(0, Math.round(Number(nextProps.accuracyPct) || 0)));
    }
    if (nextProps.nutsEarned !== undefined) {
      state.nutsEarned = Math.max(0, Math.trunc(Number(nextProps.nutsEarned) || 0));
    }
    if (nextProps.streak !== undefined) {
      state.streak = Math.max(0, Math.trunc(Number(nextProps.streak) || 0));
    }
    if (nextProps.xpBefore !== undefined) {
      state.xpBefore = Math.max(0, Math.trunc(Number(nextProps.xpBefore) || 0));
    }
    if (nextProps.xpAfter !== undefined) {
      state.xpAfter = Math.max(0, Math.trunc(Number(nextProps.xpAfter) || 0));
    }
    if (nextProps.xpStageMin !== undefined) {
      state.xpStageMin = Math.max(0, Math.trunc(Number(nextProps.xpStageMin) || 0));
    }
    if (nextProps.xpNextStage !== undefined) {
      state.xpNextStage = Math.max(1, Math.trunc(Number(nextProps.xpNextStage) || 1));
    }
    if (nextProps.stageBefore !== undefined) state.stageBefore = normalizeStageId(nextProps.stageBefore);
    if (nextProps.stageAfter !== undefined) state.stageAfter = normalizeStageId(nextProps.stageAfter);
    if (nextProps.claimableQuest !== undefined) {
      state.claimableQuest = nextProps.claimableQuest ? { ...nextProps.claimableQuest } : null;
    }
    if (nextProps.unlockedBadges !== undefined) {
      state.unlockedBadges = Array.isArray(nextProps.unlockedBadges)
        ? [...nextProps.unlockedBadges]
        : [];
    }
    if (nextProps.streakMilestone !== undefined) {
      state.streakMilestone =
        nextProps.streakMilestone && typeof nextProps.streakMilestone === 'object'
          ? { ...nextProps.streakMilestone }
          : null;
    }
    if (typeof nextProps.assetBasePath === 'string') state.assetBasePath = nextProps.assetBasePath;
    if (nextProps.assets && typeof nextProps.assets === 'object') state.assets = nextProps.assets;
    if (typeof nextProps.onHome === 'function') state.onHome = nextProps.onHome;
    if (typeof nextProps.onBonus === 'function') state.onBonus = nextProps.onBonus;
    if (nextProps.onNextLesson !== undefined) {
      state.onNextLesson = typeof nextProps.onNextLesson === 'function' ? nextProps.onNextLesson : null;
    }
    if (typeof nextProps.onClaimQuest === 'function') state.onClaimQuest = nextProps.onClaimQuest;
    if (typeof nextProps.onSparSafe === 'function') state.onSparSafe = nextProps.onSparSafe;
    if (typeof nextProps.onFixBlunder === 'function') state.onFixBlunder = nextProps.onFixBlunder;
    if (typeof nextProps.onOpenSosCoach === 'function') {
      state.onOpenSosCoach = nextProps.onOpenSosCoach;
    }
    if (nextProps.onClose !== undefined) {
      state.onClose = typeof nextProps.onClose === 'function' ? nextProps.onClose : null;
    }
    render();
  }

  function destroy() {
    cancelXpAnimation();
    if (typeof window !== 'undefined') {
      window.removeEventListener('keydown', onKeyDown);
    }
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

export const SessionCompleteModal = createSessionCompleteModal;
export default createSessionCompleteModal;
