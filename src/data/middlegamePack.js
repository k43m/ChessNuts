/**
 * ChessNuts V3.3 — Blitz Middlegame Strategy Lab (`middlegame_lab`)
 *
 * 2 Chapters / 4 verified 5-move middlegame plan studies (20 interactive player moves):
 * - Chapter 1: London & White Middlegame Plans (`mid_study_london_plan`, `mid_study_center_break`)
 * - Chapter 2: Caro-Kann & Black Middlegame Plans (`mid_study_carokann_plan`, `mid_study_blitz_simplify`)
 * Compatible with `getOpeningCourse` and `createOpeningLineRunner` (per-line orientation & summaryKey).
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
    promptKey: `middlegame_pack.studies.${studyKey}.step${stepNum}.prompt`,
    hintKey: `middlegame_pack.studies.${studyKey}.step${stepNum}.hint`,
    explainBestKey: `middlegame_pack.studies.${studyKey}.step${stepNum}.best`,
    explainBlunderKey: `middlegame_pack.studies.${studyKey}.step${stepNum}.blunder`,
  });
}

function createMiddlegameStudyLine(lineId, studyKey, orientation, startFen, steps, chapter) {
  return Object.freeze({
    id: lineId,
    chapter,
    orientation,
    nameKey: `middlegame_pack.studies.${studyKey}.name`,
    summaryKey: `middlegame_pack.studies.${studyKey}.summary`,
    startFen,
    steps: Object.freeze(steps),
  });
}

export const MIDDLEGAME_LAB_COURSE = Object.freeze({
  id: 'middlegame_lab',
  side: 'white',
  tier: 'under_1000',
  eco: 'MID',
  eloRange: '600–1300',
  titleKey: 'middlegame_pack.course.title',
  taglineKey: 'middlegame_pack.course.tagline',
  chapterTitleKeys: Object.freeze({
    1: 'middlegame_pack.course.chapter_1',
    2: 'middlegame_pack.course.chapter_2',
  }),
  lines: Object.freeze([
    // Chapter 1: London & White Middlegame Plans
    createMiddlegameStudyLine(
      'mid_study_london_plan',
      'london_plan',
      'white',
      'r2q1rk1/pb3ppp/1pnbpn2/2pp4/3P4/2PBPNB1/PP1N1PPP/R2Q1RK1 w - - 2 10',
      [
        studyPlayerStep('london_plan', 1, ['f3e5'], ['d1e2']),
        opponentStep('d8c7'),
        studyPlayerStep('london_plan', 2, ['f2f4'], ['d2f3']),
        opponentStep('c5c4'),
        studyPlayerStep('london_plan', 3, ['d3c2'], ['d3e2']),
        opponentStep('b6b5'),
        studyPlayerStep('london_plan', 4, ['g3h4'], ['d1f3']),
        opponentStep('d6e7'),
        studyPlayerStep('london_plan', 5, ['f1f3'], ['d1f3']),
      ],
      1
    ),
    createMiddlegameStudyLine(
      'mid_study_center_break',
      'center_break',
      'white',
      'r1bq1rk1/p1p1bppp/5n2/3p2B1/8/2NB4/PPP2PPP/R2QK2R w KQ - 2 10',
      [
        studyPlayerStep('center_break', 1, ['e1g1'], []),
        opponentStep('c7c6'),
        studyPlayerStep('center_break', 2, ['f1e1'], ['d1d2']),
        opponentStep('c8e6'),
        studyPlayerStep('center_break', 3, ['d1d2'], ['d1f3']),
        opponentStep('d8d7'),
        studyPlayerStep('center_break', 4, ['e1e2'], ['a1d1']),
        opponentStep('f8e8'),
        studyPlayerStep('center_break', 5, ['a1e1'], []),
      ],
      1
    ),

    // Chapter 2: Caro-Kann & Black Middlegame Plans
    createMiddlegameStudyLine(
      'mid_study_carokann_plan',
      'carokann_plan',
      'black',
      'r2q1rk1/pp1nbppp/2p1p1n1/3pPb2/3P4/2P2N2/PP2BPPP/R1BQRNK1 b - - 4 10',
      [
        studyPlayerStep('carokann_plan', 1, ['c6c5'], ['a8c8']),
        opponentStep('f1g3'),
        studyPlayerStep('carokann_plan', 2, ['f5g4'], ['f5e4']),
        opponentStep('h2h3'),
        studyPlayerStep('carokann_plan', 3, ['g4f3'], []),
        opponentStep('e2f3'),
        studyPlayerStep('carokann_plan', 4, ['c5d4'], ['a8c8']),
        opponentStep('c3d4'),
        studyPlayerStep('carokann_plan', 5, ['a8c8'], ['d8b6']),
      ],
      2
    ),
    createMiddlegameStudyLine(
      'mid_study_blitz_simplify',
      'blitz_simplify',
      'black',
      '4r1k1/pp3pp1/1qp2n1p/8/3Q4/2P5/PP3PPP/5RK1 b - - 0 26',
      [
        studyPlayerStep('blitz_simplify', 1, ['b6d4'], []),
        opponentStep('c3d4'),
        studyPlayerStep('blitz_simplify', 2, ['e8e2'], ['e8d8']),
        opponentStep('f1b1'),
        studyPlayerStep('blitz_simplify', 3, ['e2d2'], ['f6d5']),
        opponentStep('g1f1'),
        studyPlayerStep('blitz_simplify', 4, ['d2d4'], []),
        opponentStep('f1e2'),
        studyPlayerStep('blitz_simplify', 5, ['g8f8'], ['f6d5', 'd4d7']),
      ],
      2
    ),
  ]),
});

export function getMiddlegameStudyById(lineId) {
  return MIDDLEGAME_LAB_COURSE.lines.find((line) => line.id === lineId) || null;
}

export default MIDDLEGAME_LAB_COURSE;
