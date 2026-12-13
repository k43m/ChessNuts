/**
 * ChessNuts V1.6 — "Play Like Capablanca" Interactive Classic Studies
 *
 * 2 verified 5-move interactive endgame/positional studies modeled on
 * José Raúl Capablanca's masterpieces, compatible with `getOpeningCourse`
 * and `createOpeningLineRunner`.
 * Zero hardcoded user-facing copy — all text resolves through i18n keys.
 */

function opponentStep(move) {
  return Object.freeze({
    actor: 'opponent',
    move,
  });
}

function studyPlayerStep(studyKey, stepNum, bestMoves, safeAlts = []) {
  return Object.freeze({
    actor: 'player',
    bestMoves: Object.freeze([...bestMoves]),
    safeAlts: Object.freeze([...safeAlts]),
    promptKey: `capablanca.studies.${studyKey}.step${stepNum}.prompt`,
    hintKey: `capablanca.studies.${studyKey}.step${stepNum}.hint`,
    explainBestKey: `capablanca.studies.${studyKey}.step${stepNum}.best`,
    explainBlunderKey: `capablanca.studies.${studyKey}.step${stepNum}.blunder`,
  });
}

function createStudyLine(lineId, studyKey, startFen, steps, chapter = 1) {
  return Object.freeze({
    id: lineId,
    chapter,
    nameKey: `capablanca.studies.${studyKey}.name`,
    startFen,
    steps: Object.freeze(steps),
  });
}

export const CAPABLANCA_COURSE_OPENING = Object.freeze({
  id: 'capablanca_classics',
  side: 'white',
  tier: 'under_1000',
  eco: 'GM',
  eloRange: '900–1400',
  titleKey: 'capablanca.course.title',
  taglineKey: 'capablanca.course.tagline',
  chapterTitleKeys: Object.freeze({
    1: 'capablanca.course.chapter_1',
  }),
  lines: Object.freeze([
    createStudyLine(
      'capa_study_tartakower_king',
      'tartakower_king',
      '6k1/4Rp2/r5p1/4P3/5P2/6K1/8/8 w - - 0 40',
      [
        studyPlayerStep('tartakower_king', 1, ['g3g4'], []),
        opponentStep('a6a1'),
        studyPlayerStep('tartakower_king', 2, ['g4g5'], []),
        opponentStep('a1g1'),
        studyPlayerStep('tartakower_king', 3, ['g5f6'], []),
        opponentStep('g1f1'),
        studyPlayerStep('tartakower_king', 4, ['e7e8'], []),
        opponentStep('g8h7'),
        studyPlayerStep('tartakower_king', 5, ['f6f7'], []),
      ],
      1
    ),
    createStudyLine(
      'capa_study_bad_bishop',
      'bad_bishop',
      '6k1/pp3pp1/2p4p/4p3/4P2b/2N2P2/PP4PP/6K1 w - - 0 28',
      [
        studyPlayerStep('bad_bishop', 1, ['g2g3'], []),
        opponentStep('h4e7'),
        studyPlayerStep('bad_bishop', 2, ['g1f2'], ['g1f1']),
        opponentStep('g8f8'),
        studyPlayerStep('bad_bishop', 3, ['f2e3'], ['f2e2']),
        opponentStep('f8e8'),
        studyPlayerStep('bad_bishop', 4, ['e3d3'], ['c3a4']),
        opponentStep('e8d7'),
        studyPlayerStep('bad_bishop', 5, ['d3c4'], ['c3a4']),
      ],
      1
    ),
  ]),
});

export function getCapablancaStudyById(lineId) {
  return CAPABLANCA_COURSE_OPENING.lines.find((line) => line.id === lineId) || null;
}

export default CAPABLANCA_COURSE_OPENING;
