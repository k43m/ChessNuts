/**
 * ChessNuts V1.9 — "Play Like Capablanca" 5-Chapter Interactive Mastery Academy
 *
 * 5 Chapters / 10 verified 5-move interactive endgame, positional, simplification,
 * prophylaxis, and planning studies (50 player moves) modeled on José Raúl
 * Capablanca's masterpieces, compatible with `getOpeningCourse` and
 * `createOpeningLineRunner`.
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
    summaryKey: `capablanca.studies.${studyKey}.summary`,
    startFen,
    steps: Object.freeze(steps),
  });
}

function createChapterPhilosophy(chNum) {
  return Object.freeze({
    quoteKey: `capablanca.chapters.ch${chNum}.quote`,
    explanationKey: `capablanca.chapters.ch${chNum}.explanation`,
    ruleKeys: Object.freeze([
      `capablanca.chapters.ch${chNum}.rule_1`,
      `capablanca.chapters.ch${chNum}.rule_2`,
      `capablanca.chapters.ch${chNum}.rule_3`,
    ]),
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
  philosophy: Object.freeze({
    titleKey: 'capablanca.course.philosophy.title',
    bodyKey: 'capablanca.course.philosophy.body',
    pillarKeys: Object.freeze([
      'capablanca.course.philosophy.pillar_1',
      'capablanca.course.philosophy.pillar_2',
      'capablanca.course.philosophy.pillar_3',
      'capablanca.course.philosophy.pillar_4',
    ]),
  }),
  chapterTitleKeys: Object.freeze({
    1: 'capablanca.chapters.ch1.title',
    2: 'capablanca.chapters.ch2.title',
    3: 'capablanca.chapters.ch3.title',
    4: 'capablanca.chapters.ch4.title',
    5: 'capablanca.chapters.ch5.title',
  }),
  chapterPhilosophy: Object.freeze({
    1: createChapterPhilosophy(1),
    2: createChapterPhilosophy(2),
    3: createChapterPhilosophy(3),
    4: createChapterPhilosophy(4),
    5: createChapterPhilosophy(5),
  }),
  lines: Object.freeze([
    // Chapter 1 — Endgame First: The Fighting King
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
      'capa_study_king_opposition',
      'king_opposition',
      '8/4k3/8/8/4K3/4P3/8/8 w - - 0 40',
      [
        studyPlayerStep('king_opposition', 1, ['e4e5'], []),
        opponentStep('e7d7'),
        studyPlayerStep('king_opposition', 2, ['e5f6'], []),
        opponentStep('d7d6'),
        studyPlayerStep('king_opposition', 3, ['e3e4'], []),
        opponentStep('d6d7'),
        studyPlayerStep('king_opposition', 4, ['e4e5'], []),
        opponentStep('d7e8'),
        studyPlayerStep('king_opposition', 5, ['f6e6'], []),
      ],
      1
    ),

    // Chapter 2 — Piece Harmony & The Bad Bishop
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
      2
    ),
    createStudyLine(
      'capa_study_wake_lazy_rook',
      'wake_lazy_rook',
      'r4rk1/pp3ppp/3p4/4p3/4P3/3P4/PP3PPP/R4RK1 w - - 0 18',
      [
        studyPlayerStep('wake_lazy_rook', 1, ['a1c1'], ['f1c1']),
        opponentStep('f8d8'),
        studyPlayerStep('wake_lazy_rook', 2, ['c1c7'], []),
        opponentStep('a8b8'),
        studyPlayerStep('wake_lazy_rook', 3, ['f1c1'], []),
        opponentStep('f7f6'),
        studyPlayerStep('wake_lazy_rook', 4, ['c7e7'], []),
        opponentStep('d8e8'),
        studyPlayerStep('wake_lazy_rook', 5, ['c1c7'], []),
      ],
      2
    ),

    // Chapter 3 — The Art of Simplification & Smart Trades
    createStudyLine(
      'capa_study_queen_liquidation',
      'queen_liquidation',
      '6k1/1pq2pp1/7p/p7/8/3Q4/PP3PPP/3R2K1 w - - 0 28',
      [
        studyPlayerStep('queen_liquidation', 1, ['d3d8'], []),
        opponentStep('c7d8'),
        studyPlayerStep('queen_liquidation', 2, ['d1d8'], []),
        opponentStep('g8h7'),
        studyPlayerStep('queen_liquidation', 3, ['d8d7'], []),
        opponentStep('h7g6'),
        studyPlayerStep('queen_liquidation', 4, ['d7b7'], []),
        opponentStep('a5a4'),
        studyPlayerStep('queen_liquidation', 5, ['g1f1'], ['b7b4', 'b7a7']),
      ],
      3
    ),
    createStudyLine(
      'capa_study_queenside_majority',
      'queenside_majority',
      '3r2k1/pp3ppp/4p3/8/2P5/6P1/PP3PKP/2R5 w - - 0 24',
      [
        studyPlayerStep('queenside_majority', 1, ['b2b4'], ['c4c5']),
        opponentStep('g8f8'),
        studyPlayerStep('queenside_majority', 2, ['c4c5'], []),
        opponentStep('f8e7'),
        studyPlayerStep('queenside_majority', 3, ['b4b5'], []),
        opponentStep('e7d7'),
        studyPlayerStep('queenside_majority', 4, ['c5c6'], []),
        opponentStep('b7c6'),
        studyPlayerStep('queenside_majority', 5, ['b5c6'], []),
      ],
      3
    ),

    // Chapter 4 — Prophylaxis & Crystal-Clear Defense
    createStudyLine(
      'capa_study_prophylaxis_shield',
      'prophylaxis_shield',
      '3r2k1/p4ppp/8/8/8/2P5/5PPP/R5K1 w - - 0 28',
      [
        studyPlayerStep('prophylaxis_shield', 1, ['h2h3'], ['g2g3', 'g1f1']),
        opponentStep('d8d3'),
        studyPlayerStep('prophylaxis_shield', 2, ['a1a7'], []),
        opponentStep('g7g6'),
        studyPlayerStep('prophylaxis_shield', 3, ['a7c7'], []),
        opponentStep('g8g7'),
        studyPlayerStep('prophylaxis_shield', 4, ['c3c4'], ['g1f1', 'g1h2']),
        opponentStep('d3c3'),
        studyPlayerStep('prophylaxis_shield', 5, ['c4c5'], ['g1f1']),
      ],
      4
    ),
    createStudyLine(
      'capa_study_calm_defense',
      'calm_defense',
      'r4rk1/ppp2ppp/2np4/6q1/2BP4/2P4b/PP1N1PPP/R2Q1RK1 w - - 0 15',
      [
        studyPlayerStep('calm_defense', 1, ['d1f3'], []),
        opponentStep('h3e6'),
        studyPlayerStep('calm_defense', 2, ['c4e6'], []),
        opponentStep('f7e6'),
        studyPlayerStep('calm_defense', 3, ['f3g3'], []),
        opponentStep('g5g3'),
        studyPlayerStep('calm_defense', 4, ['h2g3'], ['f2g3']),
        opponentStep('a8d8'),
        studyPlayerStep('calm_defense', 5, ['f1d1'], ['a1d1', 'a1e1', 'f1e1']),
      ],
      4
    ),

    // Chapter 5 — Positional Squeeze & Winning Plans
    createStudyLine(
      'capa_study_isolated_pawn_siege',
      'isolated_pawn_siege',
      'r2r2k1/pp2bppp/8/3p4/8/4PN2/PP3PPP/R4RK1 w - - 0 20',
      [
        studyPlayerStep('isolated_pawn_siege', 1, ['f3d4'], []),
        opponentStep('e7f6'),
        studyPlayerStep('isolated_pawn_siege', 2, ['f1d1'], ['a1d1']),
        opponentStep('a8c8'),
        studyPlayerStep('isolated_pawn_siege', 3, ['d1d2'], []),
        opponentStep('g8f8'),
        studyPlayerStep('isolated_pawn_siege', 4, ['a1d1'], []),
        opponentStep('f6d4'),
        studyPlayerStep('isolated_pawn_siege', 5, ['d2d4'], []),
      ],
      5
    ),
    createStudyLine(
      'capa_study_villegas_attack',
      'villegas_attack',
      'r2q1rk1/p1pnbppp/1p2p3/3p4/3P4/2PBPN2/PP3PPP/R2Q1RK1 w - - 0 12',
      [
        studyPlayerStep('villegas_attack', 1, ['f3e5'], []),
        opponentStep('d7e5'),
        studyPlayerStep('villegas_attack', 2, ['d4e5'], []),
        opponentStep('c7c5'),
        studyPlayerStep('villegas_attack', 3, ['d1h5'], []),
        opponentStep('g7g6'),
        studyPlayerStep('villegas_attack', 4, ['h5h6'], []),
        opponentStep('d8c7'),
        studyPlayerStep('villegas_attack', 5, ['f2f4'], []),
      ],
      5
    ),
  ]),
});

export function getCapablancaStudyById(lineId) {
  return CAPABLANCA_COURSE_OPENING.lines.find((line) => line.id === lineId) || null;
}

export default CAPABLANCA_COURSE_OPENING;
