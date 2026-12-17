/**
 * ChessNuts V2.0 Wave 2 — 2-Move Calculation & Mate-in-2 Pack (`tactics_calc`)
 *
 * 1 Chapter / 4 verified multi-move tactical & checkmate studies (2 White Mate-in-2
 * sacrifices + 2 Black-side calculation & ladder mate studies), compatible with
 * `getOpeningCourse` and `createOpeningLineRunner`.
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
    promptKey: `tactics_pack.studies.${studyKey}.step${stepNum}.prompt`,
    hintKey: `tactics_pack.studies.${studyKey}.step${stepNum}.hint`,
    explainBestKey: `tactics_pack.studies.${studyKey}.step${stepNum}.best`,
    explainBlunderKey: `tactics_pack.studies.${studyKey}.step${stepNum}.blunder`,
  });
}

function createTacticsStudyLine(lineId, studyKey, orientation, startFen, steps, chapter = 1) {
  return Object.freeze({
    id: lineId,
    chapter,
    orientation,
    nameKey: `tactics_pack.studies.${studyKey}.name`,
    summaryKey: `tactics_pack.studies.${studyKey}.summary`,
    startFen,
    steps: Object.freeze(steps),
  });
}

export const TACTICS_CALCULATION_COURSE = Object.freeze({
  id: 'tactics_calc',
  side: 'white',
  tier: 'under_1000',
  eco: '2M',
  eloRange: '750–1250',
  titleKey: 'tactics_pack.course.title',
  taglineKey: 'tactics_pack.course.tagline',
  chapterTitleKeys: Object.freeze({
    1: 'tactics_pack.course.chapter_1',
  }),
  lines: Object.freeze([
    createTacticsStudyLine(
      'calc_mate_in_2_back_rank',
      'mate_in_2_back_rank',
      'white',
      '3r2k1/pp3ppp/8/8/8/8/PP2QPPP/4R1K1 w - - 0 28',
      [
        studyPlayerStep('mate_in_2_back_rank', 1, ['e2e8'], []),
        opponentStep('d8e8'),
        studyPlayerStep('mate_in_2_back_rank', 2, ['e1e8'], []),
      ],
      1
    ),
    createTacticsStudyLine(
      'calc_mate_in_2_smothered',
      'mate_in_2_smothered',
      'white',
      '5r1k/pp4pp/7N/3Q4/8/8/PP4PP/6K1 w - - 0 30',
      [
        studyPlayerStep('mate_in_2_smothered', 1, ['d5g8'], []),
        opponentStep('f8g8'),
        studyPlayerStep('mate_in_2_smothered', 2, ['h6f7'], []),
      ],
      1
    ),
    createTacticsStudyLine(
      'calc_black_deflect_fork',
      'black_deflect_fork',
      'black',
      '4r1k1/pp3ppp/8/8/1n6/4B3/PP1Q2PP/R3K3 b - - 0 22',
      [
        studyPlayerStep('black_deflect_fork', 1, ['e8e3'], []),
        opponentStep('d2e3'),
        studyPlayerStep('black_deflect_fork', 2, ['b4c2'], []),
      ],
      1
    ),
    createTacticsStudyLine(
      'calc_black_ladder_mate',
      'black_ladder_mate',
      'black',
      '6k1/8/8/1r6/r7/4K3/8/8 b - - 0 50',
      [
        studyPlayerStep('black_ladder_mate', 1, ['b5b3'], []),
        opponentStep('e3e2'),
        studyPlayerStep('black_ladder_mate', 2, ['a4a2'], []),
        opponentStep('e2e1'),
        studyPlayerStep('black_ladder_mate', 3, ['b3b1'], []),
      ],
      1
    ),
  ]),
});

export function getTacticsStudyById(lineId) {
  return TACTICS_CALCULATION_COURSE.lines.find((line) => line.id === lineId) || null;
}

export default TACTICS_CALCULATION_COURSE;
