import {
  createEl,
  defaultT,
  mountIfContainer,
} from './domUtils.js';

const SIDE_GLYPHS = Object.freeze({ white: '♔', black: '♚' });

const NODE_TYPE_META = Object.freeze({
  learn: Object.freeze({ icon: '📖', labelKey: 'openings.course.node_learn' }),
  drill: Object.freeze({ icon: '🏋️', labelKey: 'openings.course.node_drill' }),
  quiz: Object.freeze({ icon: '🎓', labelKey: 'openings.course.node_quiz' }),
});

function noop() {}

function fnOr(value, fallback = noop) {
  return typeof value === 'function' ? value : fallback;
}

function toCompletedSet(completedNodeIds) {
  if (completedNodeIds instanceof Set) return new Set(completedNodeIds);
  if (Array.isArray(completedNodeIds)) return new Set(completedNodeIds);
  return new Set();
}

function getStudyKey(study, index) {
  return study && study.id !== undefined && study.id !== null ? String(study.id) : `study_${index}`;
}

function getChapters(course) {
  return course && Array.isArray(course.chapters) ? course.chapters : [];
}

function getCoursePhilosophy(course, opening) {
  const raw = course?.philosophy ?? opening?.philosophy ?? null;
  if (!raw || typeof raw !== 'object') return null;
  const hasTitle = typeof raw.titleKey === 'string' && raw.titleKey.length > 0;
  const hasBody = typeof raw.bodyKey === 'string' && raw.bodyKey.length > 0;
  const hasPillars = Array.isArray(raw.pillarKeys) && raw.pillarKeys.length > 0;
  if (!hasTitle && !hasBody && !hasPillars) return null;
  return raw;
}

function getChapterPhilosophy(chapter) {
  const raw = chapter?.philosophy ?? null;
  if (!raw || typeof raw !== 'object') return null;
  const hasQuote = typeof raw.quoteKey === 'string' && raw.quoteKey.length > 0;
  const hasExplanation = typeof raw.explanationKey === 'string' && raw.explanationKey.length > 0;
  const hasRules = Array.isArray(raw.ruleKeys) && raw.ruleKeys.length > 0;
  if (!hasQuote && !hasExplanation && !hasRules) return null;
  return raw;
}

/**
 * Evaluate sequential unlock state, completion state, and the single active
 * "YOU ARE HERE" node across a chapter's studies.
 */
function evaluateChapterNodes(chapter, completedSet, unlockAll) {
  const studies = chapter && Array.isArray(chapter.studies) ? chapter.studies : [];
  let prevCompleted = true;
  let currentAssigned = false;
  let currentStudyKey = null;
  let currentNodeItem = null;

  const evaluatedStudies = studies.map((study, studyIndex) => {
    const studyKey = getStudyKey(study, studyIndex);
    const rawNodes = Array.isArray(study.nodes) ? study.nodes : [];
    const nodes = rawNodes.map((node, nodeIndex) => {
      const nodeId = node && node.id ? String(node.id) : `${studyKey}_node_${nodeIndex}`;
      const isCompleted = completedSet.has(nodeId);
      const isUnlocked = Boolean(unlockAll) || prevCompleted || isCompleted;
      let isCurrent = false;

      if (isUnlocked && !isCompleted && !currentAssigned) {
        isCurrent = true;
        currentAssigned = true;
        currentStudyKey = studyKey;
      }

      prevCompleted = isCompleted;

      const evaluatedItem = {
        node,
        nodeId,
        type: NODE_TYPE_META[node?.type] ? node.type : 'learn',
        isCompleted,
        isUnlocked,
        isCurrent,
        hasChest: Boolean(node?.hasChest),
      };

      if (isCurrent) {
        currentNodeItem = evaluatedItem;
      }

      return evaluatedItem;
    });

    const isStudyCompleted = nodes.length > 0 && nodes.every((item) => item.isCompleted);
    return {
      study,
      studyKey,
      studyIndex,
      nodes,
      isStudyCompleted,
    };
  });

  return {
    evaluatedStudies,
    currentStudyKey,
    currentNodeItem,
  };
}

/**
 * Compute overall node completion counts across the entire course.
 */
function computeCourseProgress(course, completedSet) {
  const chapters = getChapters(course);
  let total = 0;
  let done = 0;

  for (const chapter of chapters) {
    const studies = Array.isArray(chapter?.studies) ? chapter.studies : [];
    for (const study of studies) {
      const nodes = Array.isArray(study?.nodes) ? study.nodes : [];
      for (const node of nodes) {
        total += 1;
        if (node && completedSet.has(String(node.id))) {
          done += 1;
        }
      }
    }
  }

  const percent = total > 0 ? Math.round((done / total) * 100) : 0;
  return { done, total, percent };
}

/**
 * Determine whether every node across all studies in a chapter is completed.
 */
function isChapterCompleted(chapter, completedSet) {
  const studies = Array.isArray(chapter?.studies) ? chapter.studies : [];
  let total = 0;

  for (const study of studies) {
    const nodes = Array.isArray(study?.nodes) ? study.nodes : [];
    for (const node of nodes) {
      total += 1;
      if (!node || !completedSet.has(String(node.id))) {
        return false;
      }
    }
  }

  return total > 0;
}

/**
 * Create the Chessly-lite OpeningCourseView component (V1.3 Sprint 6, CN-024).
 *
 * @param {object} [options]
 * @param {HTMLElement} [options.container]
 * @param {(key: string, params?: Record<string, string | number>) => string} [options.t]
 * @param {object} [options.opening]
 * @param {object} [options.course]
 * @param {string[] | Set<string>} [options.completedNodeIds=[]]
 * @param {boolean} [options.unlockAll=false]
 * @param {() => void} [options.onBack]
 * @param {(payload: { openingId: string, lineId: string, mode: string, nodeId: string, hasChest: boolean }) => void} [options.onSelectNode]
 * @param {(payload: { openingId: string, lineId: string }) => void} [options.onSparStudy]
 */
export function createOpeningCourseView(options = {}) {
  const state = {
    t: fnOr(options.t, defaultT),
    opening: options.opening ?? null,
    course: options.course ?? null,
    completedSet: toCompletedSet(options.completedNodeIds),
    unlockAll: Boolean(options.unlockAll),
    onBack: fnOr(options.onBack),
    onSelectNode: fnOr(options.onSelectNode),
    onSparStudy: typeof options.onSparStudy === 'function' ? options.onSparStudy : null,
    activeChapterIndex: 0,
    expandedStudies: new Set(),
    hasManualToggle: false,
    philosophyExpanded: false,
    hasManualPhilosophyToggle: false,
    chapterLessonExpanded: false,
    lastSwipeDir: null,
  };

  const root = createEl('section', { className: 'cn-course' });
  let swipeStart = null;

  function onTouchStart(event) {
    if (!event.touches || event.touches.length !== 1) {
      swipeStart = null;
      return;
    }
    swipeStart = {
      x: event.touches[0].clientX,
      y: event.touches[0].clientY,
    };
  }

  function onTouchEnd(event) {
    if (!swipeStart || !event.changedTouches || event.changedTouches.length === 0) {
      swipeStart = null;
      return;
    }
    const touch = event.changedTouches[0];
    const dx = touch.clientX - swipeStart.x;
    const dy = touch.clientY - swipeStart.y;
    swipeStart = null;

    if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) {
        changeChapter(1);
      } else {
        changeChapter(-1);
      }
    }
  }

  function onTouchCancel() {
    swipeStart = null;
  }

  if (typeof root.addEventListener === 'function') {
    root.addEventListener('touchstart', onTouchStart, { passive: true });
    root.addEventListener('touchend', onTouchEnd, { passive: true });
    root.addEventListener('touchcancel', onTouchCancel, { passive: true });
  }

  function clampChapterIndex() {
    const chapters = getChapters(state.course);
    if (chapters.length === 0) {
      state.activeChapterIndex = 0;
      return;
    }
    if (state.activeChapterIndex < 0) state.activeChapterIndex = 0;
    if (state.activeChapterIndex >= chapters.length) state.activeChapterIndex = chapters.length - 1;
  }

  function syncDefaultExpandedStudy(evaluatedStudies, currentStudyKey) {
    if (state.hasManualToggle) return;
    state.expandedStudies.clear();
    if (currentStudyKey) {
      state.expandedStudies.add(currentStudyKey);
    } else if (evaluatedStudies.length > 0) {
      state.expandedStudies.add(evaluatedStudies[0].studyKey);
    }
  }

  function toggleStudy(studyKey) {
    state.hasManualToggle = true;
    if (state.expandedStudies.has(studyKey)) {
      state.expandedStudies.delete(studyKey);
    } else {
      state.expandedStudies.add(studyKey);
    }
    render();
  }

  function togglePhilosophy() {
    state.hasManualPhilosophyToggle = true;
    state.philosophyExpanded = !state.philosophyExpanded;
    render();
  }

  function toggleChapterLesson() {
    state.chapterLessonExpanded = !state.chapterLessonExpanded;
    render();
  }

  function goToChapter(targetIndex) {
    const chapters = getChapters(state.course);
    if (chapters.length <= 1) return;
    const nextIndex = Math.max(0, Math.min(chapters.length - 1, targetIndex));
    if (nextIndex === state.activeChapterIndex) return;
    state.lastSwipeDir = nextIndex > state.activeChapterIndex ? 'next' : 'prev';
    state.activeChapterIndex = nextIndex;
    state.hasManualToggle = false;
    state.chapterLessonExpanded = false;
    if (!state.hasManualPhilosophyToggle) {
      state.philosophyExpanded = false;
    }
    render();
  }

  function changeChapter(delta) {
    goToChapter(state.activeChapterIndex + delta);
  }

  function buildTopBar(t) {
    const opening = state.opening ?? {};
    const side = opening.side === 'black' ? 'black' : 'white';
    const progress = computeCourseProgress(state.course, state.completedSet);
    const fullyComplete = progress.total > 0 && progress.done >= progress.total;

    const backBtn = createEl(
      'button',
      {
        type: 'button',
        className: 'cn-course__back-btn',
        on: { click: () => state.onBack() },
      },
      [
        createEl('span', {
          className: 'cn-course__back-arrow',
          attrs: { 'aria-hidden': 'true' },
          text: '←',
        }),
        createEl('span', { text: t('openings.course.back') }),
      ]
    );

    const metaPills = [
      createEl('span', { className: `cn-course__side-pill is-${side}` }, [
        createEl('span', {
          className: 'cn-course__side-glyph',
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
      metaPills.push(
        createEl('span', { className: 'cn-course__eco-badge', text: ecoParts.join(' · ') })
      );
    }

    const progressValueText = `${progress.done}/${progress.total}`;
    const progressBar = createEl('div', { className: 'cn-course__progress-row' }, [
      createEl(
        'div',
        {
          className: 'cn-course__progress-track',
          attrs: {
            role: 'progressbar',
            'aria-valuemin': '0',
            'aria-valuemax': String(progress.total),
            'aria-valuenow': String(progress.done),
            'aria-valuetext': progressValueText,
          },
        },
        [
          createEl('span', {
            className: `cn-course__progress-fill${fullyComplete ? ' is-complete' : ''}`,
            style: { width: `${progress.percent}%` },
          }),
        ]
      ),
      createEl('span', { className: 'cn-course__progress-count', text: progressValueText }),
    ]);

    return createEl('header', { className: 'cn-course__topbar' }, [
      createEl('div', { className: 'cn-course__topbar-row' }, [
        backBtn,
        createEl('div', { className: 'cn-course__meta' }, metaPills),
      ]),
      createEl('h1', {
        className: 'cn-course__title',
        text: opening.titleKey ? t(opening.titleKey) : '',
      }),
      progressBar,
    ]);
  }

  function buildCoursePhilosophyCard(philosophy, t) {
    const isExpanded = Boolean(state.philosophyExpanded);
    const bodyId = 'cn-course-philosophy-body';

    const toggleLabelKey = isExpanded
      ? 'openings.course.philosophy_toggle_hide'
      : 'openings.course.philosophy_toggle_show';

    const heading = createEl('div', { className: 'cn-course__philosophy-heading' }, [
      createEl('span', {
        className: 'cn-course__philosophy-icon',
        attrs: { 'aria-hidden': 'true' },
        text: '👑',
      }),
      createEl('h2', {
        className: 'cn-course__philosophy-title',
        text: philosophy.titleKey ? t(philosophy.titleKey) : '',
      }),
    ]);

    const toggleBtn = createEl(
      'button',
      {
        type: 'button',
        className: 'cn-course__philosophy-toggle',
        attrs: {
          'aria-expanded': String(isExpanded),
          'aria-controls': bodyId,
        },
        on: { click: togglePhilosophy },
      },
      [
        createEl('span', {
          className: 'cn-course__philosophy-toggle-label',
          text: t(toggleLabelKey),
        }),
        createEl('span', {
          className: `cn-course__philosophy-chevron${isExpanded ? ' is-open' : ''}`,
          attrs: { 'aria-hidden': 'true' },
          text: '▾',
        }),
      ]
    );

    const cardChildren = [
      createEl('div', { className: 'cn-course__philosophy-header' }, [heading, toggleBtn]),
    ];

    if (isExpanded) {
      const bodyChildren = [];
      if (typeof philosophy.bodyKey === 'string' && philosophy.bodyKey.length > 0) {
        bodyChildren.push(
          createEl('p', {
            className: 'cn-course__philosophy-text',
            text: t(philosophy.bodyKey),
          })
        );
      }

      if (Array.isArray(philosophy.pillarKeys) && philosophy.pillarKeys.length > 0) {
        const pillarItems = philosophy.pillarKeys.map((pillarKey, idx) =>
          createEl('li', { className: 'cn-course__philosophy-pillar' }, [
            createEl('span', {
              className: 'cn-course__philosophy-pillar-num',
              attrs: { 'aria-hidden': 'true' },
              text: String(idx + 1),
            }),
            createEl('span', {
              className: 'cn-course__philosophy-pillar-text',
              text: t(pillarKey),
            }),
          ])
        );
        bodyChildren.push(
          createEl('ul', { className: 'cn-course__philosophy-pillars' }, pillarItems)
        );
      }

      cardChildren.push(
        createEl(
          'div',
          {
            id: bodyId,
            className: 'cn-course__philosophy-body',
          },
          bodyChildren
        )
      );
    }

    return createEl(
      'section',
      {
        className: `cn-course__philosophy-card${isExpanded ? ' is-expanded' : ''}`,
      },
      cardChildren
    );
  }

  function buildChapterLessonCard(philosophy, t) {
    const isExpanded = Boolean(state.chapterLessonExpanded);
    const bodyId = 'cn-course-chapter-lesson-body';
    const toggleLabelKey = isExpanded
      ? 'openings.course.chapter_lesson_hide'
      : 'openings.course.chapter_lesson_show';

    const toggleBtn = createEl(
      'button',
      {
        type: 'button',
        className: 'cn-course__lesson-toggle',
        attrs: {
          'aria-expanded': String(isExpanded),
          'aria-controls': bodyId,
        },
        on: { click: toggleChapterLesson },
      },
      [
        createEl('span', { className: 'cn-course__lesson-toggle-left' }, [
          createEl('span', {
            className: 'cn-course__lesson-toggle-icon',
            attrs: { 'aria-hidden': 'true' },
            text: '📜',
          }),
          createEl('span', {
            className: 'cn-course__lesson-toggle-label',
            text: t(toggleLabelKey),
          }),
        ]),
        createEl('span', {
          className: `cn-course__lesson-chevron${isExpanded ? ' is-open' : ''}`,
          attrs: { 'aria-hidden': 'true' },
          text: '▾',
        }),
      ]
    );

    const cardChildren = [toggleBtn];

    if (isExpanded) {
      const bodyChildren = [];

      if (typeof philosophy.quoteKey === 'string' && philosophy.quoteKey.length > 0) {
        bodyChildren.push(
          createEl('blockquote', {
            className: 'cn-course__lesson-quote',
            text: t(philosophy.quoteKey),
          })
        );
      }

      if (typeof philosophy.explanationKey === 'string' && philosophy.explanationKey.length > 0) {
        bodyChildren.push(
          createEl('p', {
            className: 'cn-course__lesson-explanation',
            text: t(philosophy.explanationKey),
          })
        );
      }

      if (Array.isArray(philosophy.ruleKeys) && philosophy.ruleKeys.length > 0) {
        const ruleItems = philosophy.ruleKeys.map((ruleKey, idx) =>
          createEl('li', { className: 'cn-course__lesson-rule' }, [
            createEl('span', {
              className: 'cn-course__lesson-rule-num',
              attrs: { 'aria-hidden': 'true' },
              text: String(idx + 1),
            }),
            createEl('span', {
              className: 'cn-course__lesson-rule-text',
              text: t(ruleKey),
            }),
          ])
        );

        bodyChildren.push(
          createEl('div', { className: 'cn-course__lesson-rules-block' }, [
            createEl('h3', { className: 'cn-course__lesson-rules-heading' }, [
              createEl('span', {
                className: 'cn-course__lesson-rules-icon',
                attrs: { 'aria-hidden': 'true' },
                text: '✦',
              }),
              createEl('span', { text: t('openings.course.golden_rules_label') }),
            ]),
            createEl('ol', { className: 'cn-course__lesson-rules' }, ruleItems),
          ])
        );
      }

      cardChildren.push(
        createEl(
          'div',
          {
            id: bodyId,
            className: 'cn-course__lesson-body',
          },
          bodyChildren
        )
      );
    }

    return createEl(
      'section',
      { className: `cn-course__chapter-lesson${isExpanded ? ' is-expanded' : ''}` },
      cardChildren
    );
  }

  function buildContinueCta(currentNodeItem, t) {
    if (!currentNodeItem) return null;
    const { node, nodeId, type, hasChest } = currentNodeItem;

    return createEl(
      'button',
      {
        type: 'button',
        className: 'cn-course__continue-cta',
        dataset: {
          nodeId,
          mode: type,
          lineId: node?.lineId ?? '',
        },
        on: {
          click: () => {
            state.onSelectNode({
              openingId: state.opening?.id ?? '',
              lineId: node?.lineId ?? '',
              mode: type,
              nodeId,
              hasChest,
            });
          },
        },
      },
      [
        createEl('span', {
          className: 'cn-course__continue-icon',
          attrs: { 'aria-hidden': 'true' },
          text: '▶',
        }),
        createEl('span', {
          className: 'cn-course__continue-label',
          text: t('openings.course.continue_next_cta'),
        }),
      ]
    );
  }

  function buildChapterHeader(chapter, chapters, t) {
    const chapterCount = chapters.length;
    const chapterNum = chapter.number ?? state.activeChapterIndex + 1;
    const isSingle = chapterCount <= 1;
    const prevDisabled = isSingle || state.activeChapterIndex <= 0;
    const nextDisabled = isSingle || state.activeChapterIndex >= chapterCount - 1;

    const prevBtn = createEl('button', {
      type: 'button',
      className: 'cn-course__chapter-nav',
      disabled: prevDisabled,
      attrs: { 'aria-label': '<' },
      text: '<',
      on: { click: () => changeChapter(-1) },
    });

    const nextBtn = createEl('button', {
      type: 'button',
      className: 'cn-course__chapter-nav',
      disabled: nextDisabled,
      attrs: { 'aria-label': '>' },
      text: '>',
      on: { click: () => changeChapter(1) },
    });

    const eyebrowChildren = [
      createEl('span', {
        className: 'cn-course__chapter-eyebrow',
        text: t('openings.course.chapter_label', { number: chapterNum }),
      }),
    ];

    if (!isSingle) {
      eyebrowChildren.push(
        createEl('span', {
          className: 'cn-course__chapter-counter',
          text: `${state.activeChapterIndex + 1} / ${chapterCount}`,
        })
      );
    }

    const center = createEl('div', { className: 'cn-course__chapter-info' }, [
      createEl('div', { className: 'cn-course__chapter-eyebrow-row' }, eyebrowChildren),
      createEl('h2', {
        className: 'cn-course__chapter-title',
        text: chapter.titleKey ? t(chapter.titleKey) : '',
      }),
    ]);

    const bar = createEl('div', { className: 'cn-course__chapter-bar' }, [
      prevBtn,
      center,
      nextBtn,
    ]);

    const cardChildren = [bar];

    if (!isSingle) {
      const pipButtons = chapters.map((ch, idx) => {
        const chNum = ch?.number ?? idx + 1;
        const isActive = idx === state.activeChapterIndex;
        const isComplete = isChapterCompleted(ch, state.completedSet);
        const chapterTitle = ch?.titleKey ? t(ch.titleKey) : '';
        const chapterLabel = t('openings.course.chapter_label', { number: chNum });
        const accessibleLabel = chapterTitle ? `${chapterLabel} — ${chapterTitle}` : chapterLabel;

        const pipClasses = ['cn-course__chapter-pip'];
        if (isActive) pipClasses.push('is-active');
        if (isComplete) pipClasses.push('is-complete');

        const pillChildren = [
          createEl('span', {
            className: 'cn-course__chapter-pip-num',
            text: String(chNum),
          }),
        ];

        if (isComplete) {
          pillChildren.push(
            createEl('span', {
              className: 'cn-course__chapter-pip-dot',
              attrs: { 'aria-hidden': 'true' },
            })
          );
        }

        return createEl(
          'button',
          {
            type: 'button',
            className: pipClasses.join(' '),
            dataset: { chapterIndex: String(idx) },
            attrs: {
              'aria-label': accessibleLabel,
              'aria-current': isActive ? 'true' : null,
              title: accessibleLabel,
            },
            on: { click: () => goToChapter(idx) },
          },
          [createEl('span', { className: 'cn-course__chapter-pip-pill' }, pillChildren)]
        );
      });

      cardChildren.push(
        createEl(
          'div',
          {
            className: 'cn-course__chapter-dots',
            attrs: { role: 'group', 'aria-label': t('openings.course.chapter_label', { number: chapterNum }) },
          },
          pipButtons
        )
      );
    }

    return createEl('div', { className: 'cn-course__chapter-card' }, cardChildren);
  }

  function buildDiamondNode(item, nodeIndex, totalNodes, t) {
    const { node, nodeId, type, isCompleted, isUnlocked, isCurrent, hasChest } = item;
    const meta = NODE_TYPE_META[type];
    const stepTitle = t(meta.labelKey);
    const lockedHint = t('openings.course.node_locked');
    const iconText = isUnlocked ? meta.icon : '🔒';

    const stateClass = isCompleted
      ? 'is-completed'
      : isCurrent
        ? 'is-current'
        : isUnlocked
          ? 'is-unlocked'
          : 'is-locked';

    const railChildren = [
      createEl('span', { className: 'cn-course__diamond-shell' }, [
        createEl('span', {
          className: 'cn-course__diamond-icon',
          attrs: { 'aria-hidden': 'true' },
          text: iconText,
        }),
      ]),
    ];

    if (isCompleted) {
      railChildren.push(
        createEl('span', {
          className: 'cn-course__node-check',
          attrs: { 'aria-hidden': 'true' },
          text: '✓',
        })
      );
    }

    const railCell = createEl('span', { className: 'cn-course__rail-cell' }, railChildren);

    const badges = [];
    if (isCurrent) {
      badges.push(
        createEl('span', {
          className: 'cn-course__here-pill',
          text: t('openings.course.you_are_here'),
        })
      );
    }
    if (hasChest) {
      badges.push(
        createEl('span', {
          className: `cn-course__chest-pill${isCompleted ? ' is-claimed' : ''}${
            !isUnlocked ? ' is-locked' : ''
          }`,
          text: `🎁 ${t('openings.course.chest_bonus')}`,
        })
      );
    }

    const infoChildren = [];
    if (badges.length > 0) {
      infoChildren.push(createEl('span', { className: 'cn-course__step-badges' }, badges));
    }
    infoChildren.push(
      createEl('span', {
        className: `cn-course__node-caption ${stateClass}`,
        text: stepTitle,
      })
    );
    if (!isUnlocked) {
      infoChildren.push(
        createEl('span', {
          className: 'cn-course__step-sub',
          text: lockedHint,
        })
      );
    }

    const infoCell = createEl('span', { className: 'cn-course__step-info' }, infoChildren);
    const trailingCue = createEl('span', {
      className: `cn-course__step-cue ${stateClass}`,
      attrs: { 'aria-hidden': 'true' },
      text: isCompleted ? '✓' : isUnlocked ? '→' : '🔒',
    });

    const stepBtn = createEl(
      'button',
      {
        type: 'button',
        className: `cn-course__step-row cn-course__diamond-btn ${stateClass}`,
        dataset: {
          nodeId,
          mode: type,
          lineId: node?.lineId ?? '',
        },
        attrs: {
          'aria-label': isUnlocked ? stepTitle : `${stepTitle} — ${lockedHint}`,
          'aria-disabled': isUnlocked ? null : 'true',
          title: isUnlocked ? stepTitle : lockedHint,
        },
        on: {
          click: () => {
            if (!isUnlocked) return;
            state.onSelectNode({
              openingId: state.opening?.id ?? '',
              lineId: node?.lineId ?? '',
              mode: type,
              nodeId,
              hasChest,
            });
          },
        },
      },
      [railCell, infoCell, trailingCue]
    );

    const rowClasses = ['cn-course__path-step', stateClass];
    if (nodeIndex < totalNodes - 1) rowClasses.push('has-connector');

    return createEl('li', { className: rowClasses.join(' ') }, [stepBtn]);
  }

  function buildStudyAccordion(entry, t) {
    const { study, studyKey, studyIndex, nodes, isStudyCompleted } = entry;
    const isExpanded = state.expandedStudies.has(studyKey);
    const studyNum = study.number ?? studyIndex + 1;
    const panelId = `cn-course-study-panel-${studyKey}`;

    const headerLeft = [
      createEl('span', {
        className: 'cn-course__study-badge',
        text: t('openings.course.study_badge', { number: studyNum }),
      }),
      createEl('span', {
        className: 'cn-course__study-name',
        text: study.nameKey ? t(study.nameKey) : '',
      }),
    ];

    const headerRight = [];
    if (isStudyCompleted) {
      headerRight.push(
        createEl('span', {
          className: 'cn-course__study-check',
          attrs: { 'aria-hidden': 'true' },
          text: '✓',
        })
      );
    }
    headerRight.push(
      createEl('span', {
        className: `cn-course__study-chevron${isExpanded ? ' is-open' : ''}`,
        attrs: { 'aria-hidden': 'true' },
        text: '▾',
      })
    );

    const headerBtn = createEl(
      'button',
      {
        type: 'button',
        className: 'cn-course__study-trigger',
        attrs: {
          'aria-expanded': String(isExpanded),
          'aria-controls': panelId,
        },
        on: { click: () => toggleStudy(studyKey) },
      },
      [
        createEl('span', { className: 'cn-course__study-heading' }, headerLeft),
        createEl('span', { className: 'cn-course__study-trailing' }, headerRight),
      ]
    );

    const children = [headerBtn];

    if (isExpanded) {
      const panelChildren = [];
      if (typeof study.summaryKey === 'string' && study.summaryKey.length > 0) {
        panelChildren.push(
          createEl('p', {
            className: 'cn-course__study-summary',
            text: t(study.summaryKey),
          })
        );
      }

      const nodeItems = nodes.map((item, idx) => buildDiamondNode(item, idx, nodes.length, t));
      panelChildren.push(createEl('ol', { className: 'cn-course__path' }, nodeItems));

      if (typeof state.onSparStudy === 'function') {
        panelChildren.push(
          createEl('button', {
            type: 'button',
            className: 'cn-course__spar-btn',
            dataset: {
              action: 'spar_study',
              openingId: state.opening?.id || '',
              lineId: study.lineId || '',
            },
            text: t('openings.course.spar_cta'),
            on: {
              click: () => {
                state.onSparStudy({
                  openingId: state.opening?.id || '',
                  lineId: study.lineId,
                });
              },
            },
          })
        );
      }

      const panel = createEl(
        'div',
        {
          id: panelId,
          className: 'cn-course__study-panel',
        },
        panelChildren
      );
      children.push(panel);
    }

    return createEl(
      'article',
      {
        className: `cn-course__study${isExpanded ? ' is-expanded' : ''}${
          isStudyCompleted ? ' is-complete' : ''
        }`,
        dataset: { studyId: studyKey },
      },
      children
    );
  }

  function render() {
    const t = state.t;
    clampChapterIndex();
    root.replaceChildren();

    const chapters = getChapters(state.course);
    const activeChapter = chapters[state.activeChapterIndex] ?? null;
    const shellChildren = [buildTopBar(t)];

    const coursePhilosophy = getCoursePhilosophy(state.course, state.opening);
    if (coursePhilosophy) {
      shellChildren.push(buildCoursePhilosophyCard(coursePhilosophy, t));
    }

    if (activeChapter) {
      const swipeClass =
        state.lastSwipeDir === 'next'
          ? ' is-swipe-next'
          : state.lastSwipeDir === 'prev'
            ? ' is-swipe-prev'
            : '';
      state.lastSwipeDir = null;

      shellChildren.push(buildChapterHeader(activeChapter, chapters, t));

      const { evaluatedStudies, currentStudyKey, currentNodeItem } = evaluateChapterNodes(
        activeChapter,
        state.completedSet,
        state.unlockAll
      );

      const chapterPhilosophy = getChapterPhilosophy(activeChapter);
      if (chapterPhilosophy) {
        shellChildren.push(buildChapterLessonCard(chapterPhilosophy, t));
      }

      syncDefaultExpandedStudy(evaluatedStudies, currentStudyKey);

      const studyCards = evaluatedStudies.map((entry) => buildStudyAccordion(entry, t));
      shellChildren.push(
        createEl('div', { className: `cn-course__studies${swipeClass}` }, studyCards)
      );

      const continueCta = buildContinueCta(currentNodeItem, t);
      if (continueCta) {
        shellChildren.push(continueCta);
      }
    }

    root.appendChild(createEl('div', { className: 'cn-course__shell' }, shellChildren));
  }

  function update(nextProps = {}) {
    const prevOpeningId = state.opening?.id;

    if (typeof nextProps.t === 'function') state.t = nextProps.t;
    if (nextProps.opening !== undefined) state.opening = nextProps.opening;
    if (nextProps.course !== undefined) state.course = nextProps.course;
    if (nextProps.completedNodeIds !== undefined) {
      state.completedSet = toCompletedSet(nextProps.completedNodeIds);
    }
    if (nextProps.unlockAll !== undefined) state.unlockAll = Boolean(nextProps.unlockAll);
    if (typeof nextProps.onBack === 'function') state.onBack = nextProps.onBack;
    if (typeof nextProps.onSelectNode === 'function') state.onSelectNode = nextProps.onSelectNode;
    if (nextProps.onSparStudy !== undefined) {
      state.onSparStudy = typeof nextProps.onSparStudy === 'function' ? nextProps.onSparStudy : null;
    }

    if (state.opening?.id !== prevOpeningId) {
      state.activeChapterIndex = 0;
      state.hasManualToggle = false;
      state.philosophyExpanded = false;
      state.hasManualPhilosophyToggle = false;
      state.chapterLessonExpanded = false;
    }

    render();
  }

  function destroy() {
    if (typeof root.removeEventListener === 'function') {
      root.removeEventListener('touchstart', onTouchStart);
      root.removeEventListener('touchend', onTouchEnd);
      root.removeEventListener('touchcancel', onTouchCancel);
    }
    swipeStart = null;
    state.expandedStudies.clear();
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

export const OpeningCourseView = createOpeningCourseView;
export default createOpeningCourseView;
