/**
 * ChessNuts Elo-Calibrated Opening Library (Spec 08 / V2.0 Wave 3A — All 8 Openings 5-Chapter Mastery)
 *
 * 8 practical openings (4 `under_1000`, 4 `1000_to_1400`), 80 full-arc multi-move lines
 * (ALL 8 openings × 5 Chapters / 10 lines / 51 moves = 408 total interactive player steps)
 * verified against `src/chess/boardController.js`.
 * Zero hardcoded user-facing copy — all text resolves through i18n keys.
 */

import { OPENING_TIERS } from './mvpDrills.js';

export const OPENING_SIDES = Object.freeze(['white', 'black']);

const INITIAL_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

function opponentStep(move) {
  return Object.freeze({
    actor: 'opponent',
    move,
  });
}

function playerStep(lineId, stepNum, bestMoves, safeAlts = []) {
  return Object.freeze({
    actor: 'player',
    bestMoves: Object.freeze([...bestMoves]),
    safeAlts: Object.freeze([...safeAlts]),
    promptKey: `openings.lines.${lineId}.step${stepNum}_prompt`,
    hintKey: `openings.lines.${lineId}.step${stepNum}_hint`,
    explainBestKey: `openings.lines.${lineId}.step${stepNum}_best`,
    explainBlunderKey: `openings.lines.${lineId}.step${stepNum}_blunder`,
  });
}

function createLine(lineId, startFen, steps, chapter = 1) {
  return Object.freeze({
    id: lineId,
    chapter,
    nameKey: `openings.lines.${lineId}.name`,
    startFen,
    steps: Object.freeze(steps),
  });
}

function createOpening({ id, tier, side, eloRange, eco, chapterTitleKeys = null, lines }) {
  return Object.freeze({
    id,
    tier,
    side,
    eloRange,
    eco,
    titleKey: `openings.items.${id}.title`,
    taglineKey: `openings.items.${id}.tagline`,
    ...(chapterTitleKeys ? { chapterTitleKeys: Object.freeze({ ...chapterTitleKeys }) } : {}),
    lines: Object.freeze(lines),
  });
}

export const OPENING_LIBRARY = Object.freeze([
  // ---- Tier 1: under_1000 — Anti-Chaos & Golden Principles ----
  createOpening({
    id: 'italian_starter',
    tier: 'under_1000',
    side: 'white',
    eloRange: '600–1000',
    eco: 'C50',
    chapterTitleKeys: {
      1: 'openings.course.chapters.italian_ch1',
      2: 'openings.course.chapters.italian_ch2',
      3: 'openings.course.chapters.italian_ch3',
      4: 'openings.course.chapters.italian_ch4',
      5: 'openings.course.chapters.italian_ch5',
    },
    lines: [
      // Chapter 1: Classical Italian & the d4! Strike
      createLine(
        'italian_castle_safe',
        INITIAL_FEN,
        [
          playerStep('italian_castle_safe', 1, ['e2e4'], []),
          opponentStep('e7e5'),
          playerStep('italian_castle_safe', 2, ['g1f3'], ['f1c4', 'b1c3']),
          opponentStep('b8c6'),
          playerStep('italian_castle_safe', 3, ['f1c4'], ['f1b5', 'b1c3']),
          opponentStep('f8c5'),
          playerStep('italian_castle_safe', 4, ['e1g1'], ['c2c3', 'd2d3']),
          opponentStep('g8f6'),
          playerStep('italian_castle_safe', 5, ['d2d3'], ['b1c3', 'f1e1']),
          opponentStep('e8g8'),
          playerStep('italian_castle_safe', 6, ['c2c3'], ['b1c3', 'c1g5']),
        ],
        1
      ),
      createLine(
        'italian_giuoco_d4_break',
        'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3',
        [
          opponentStep('f8c5'),
          playerStep('italian_giuoco_d4_break', 1, ['c2c3'], ['d2d3', 'e1g1']),
          opponentStep('g8f6'),
          playerStep('italian_giuoco_d4_break', 2, ['d2d4'], ['d2d3', 'e1g1']),
          opponentStep('e5d4'),
          playerStep('italian_giuoco_d4_break', 3, ['c3d4'], ['e4e5']),
          opponentStep('c5b4'),
          playerStep('italian_giuoco_d4_break', 4, ['c1d2'], ['b1c3', 'b1d2']),
          opponentStep('b4d2'),
          playerStep('italian_giuoco_d4_break', 5, ['b1d2'], ['d1d2']),
        ],
        1
      ),
      // Chapter 2: The Two Knights (3...Nf6)
      createLine(
        'italian_two_knights_d3',
        'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3',
        [
          opponentStep('g8f6'),
          playerStep('italian_two_knights_d3', 1, ['d2d3'], ['f3g5', 'b1c3']),
          opponentStep('f8c5'),
          playerStep('italian_two_knights_d3', 2, ['c2c3'], ['e1g1', 'b1c3']),
          opponentStep('d7d6'),
          playerStep('italian_two_knights_d3', 3, ['e1g1'], ['b1d2', 'c4b3']),
          opponentStep('e8g8'),
          playerStep('italian_two_knights_d3', 4, ['f1e1'], ['b1d2', 'h2h3']),
          opponentStep('a7a6'),
          playerStep('italian_two_knights_d3', 5, ['c4b3'], ['b1d2', 'a2a4']),
        ],
        2
      ),
      createLine(
        'italian_fried_liver_intro',
        'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3',
        [
          opponentStep('g8f6'),
          playerStep('italian_fried_liver_intro', 1, ['f3g5'], ['d2d3', 'd2d4']),
          opponentStep('d7d5'),
          playerStep('italian_fried_liver_intro', 2, ['e4d5'], []),
          opponentStep('c6a5'),
          playerStep('italian_fried_liver_intro', 3, ['c4b5'], ['d2d3']),
          opponentStep('c7c6'),
          playerStep('italian_fried_liver_intro', 4, ['d5c6'], []),
          opponentStep('b7c6'),
          playerStep('italian_fried_liver_intro', 5, ['b5e2'], ['b5d3', 'd1f3']),
        ],
        2
      ),
      // Chapter 3: Punishing Early Traps & Queen Raids
      createLine(
        'italian_punish_damiano',
        'rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2',
        [
          opponentStep('f7f6'),
          playerStep('italian_punish_damiano', 1, ['f3e5'], ['f1c4', 'd2d4']),
          opponentStep('f6e5'),
          playerStep('italian_punish_damiano', 2, ['d1h5'], []),
          opponentStep('g7g6'),
          playerStep('italian_punish_damiano', 3, ['h5e5'], []),
          opponentStep('d8e7'),
          playerStep('italian_punish_damiano', 4, ['e5h8'], []),
          opponentStep('e7e4'),
          playerStep('italian_punish_damiano', 5, ['f1e2'], ['e1d1']),
        ],
        3
      ),
      createLine(
        'italian_vs_early_qh4',
        'rnbqkbnr/pppp1ppp/8/4p3/2B1P3/8/PPPP1PPP/RNBQK1NR b KQkq - 1 2',
        [
          opponentStep('d8h4'),
          playerStep('italian_vs_early_qh4', 1, ['d2d3'], ['b1c3', 'd1e2']),
          opponentStep('f8c5'),
          playerStep('italian_vs_early_qh4', 2, ['g2g3'], ['d1e2', 'd1f3']),
          opponentStep('h4f6'),
          playerStep('italian_vs_early_qh4', 3, ['g1f3'], ['d1f3']),
          opponentStep('d7d6'),
          playerStep('italian_vs_early_qh4', 4, ['b1c3'], ['e1g1', 'c1g5']),
          opponentStep('g8e7'),
          playerStep('italian_vs_early_qh4', 5, ['e1g1'], ['c1g5', 'c3d5']),
        ],
        3
      ),
      // Chapter 4: Crushing Passive Defenses (2...d6 & 3...Be7)
      createLine(
        'italian_vs_philidor_d6',
        'rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2',
        [
          opponentStep('d7d6'),
          playerStep('italian_vs_philidor_d6', 1, ['d2d4'], ['f1c4', 'b1c3']),
          opponentStep('e5d4'),
          playerStep('italian_vs_philidor_d6', 2, ['f3d4'], ['d1d4']),
          opponentStep('g8f6'),
          playerStep('italian_vs_philidor_d6', 3, ['b1c3'], ['f2f3']),
          opponentStep('f8e7'),
          playerStep('italian_vs_philidor_d6', 4, ['f1c4'], ['f1e2', 'c1f4']),
          opponentStep('e8g8'),
          playerStep('italian_vs_philidor_d6', 5, ['e1g1'], ['c1f4', 'h2h3']),
        ],
        4
      ),
      createLine(
        'italian_vs_hungarian_be7',
        'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3',
        [
          opponentStep('f8e7'),
          playerStep('italian_vs_hungarian_be7', 1, ['d2d4'], ['e1g1', 'b1c3']),
          opponentStep('e5d4'),
          playerStep('italian_vs_hungarian_be7', 2, ['f3d4'], ['c2c3']),
          opponentStep('g8f6'),
          playerStep('italian_vs_hungarian_be7', 3, ['b1c3'], ['d4c6']),
          opponentStep('e8g8'),
          playerStep('italian_vs_hungarian_be7', 4, ['e1g1'], ['c1f4', 'h2h3']),
          opponentStep('d7d6'),
          playerStep('italian_vs_hungarian_be7', 5, ['c1f4'], ['f1e1', 'h2h3']),
        ],
        4
      ),
      // Chapter 5: Italian Plans & Endgames
      createLine(
        'italian_knight_maneuver',
        'r1bq1rk1/bpp2ppp/p1np1n2/4p3/4P3/1BPP1N2/PP3PPP/RNBQR1K1 w - - 2 9',
        [
          playerStep('italian_knight_maneuver', 1, ['b1d2'], ['h2h3', 'c1e3']),
          opponentStep('f8e8'),
          playerStep('italian_knight_maneuver', 2, ['d2f1'], ['h2h3', 'd2c4']),
          opponentStep('h7h6'),
          playerStep('italian_knight_maneuver', 3, ['f1g3'], ['c1e3', 'h2h3']),
          opponentStep('c8e6'),
          playerStep('italian_knight_maneuver', 4, ['b3c2'], ['b3e6', 'h2h3']),
          opponentStep('d8d7'),
          playerStep('italian_knight_maneuver', 5, ['d3d4'], ['h2h3', 'c1e3']),
        ],
        5
      ),
      createLine(
        'italian_endgame_f5_target',
        '4rbk1/1pp2pp1/p2p3p/4p3/3PP3/2P2PNP/PP4P1/3R2K1 w - - 0 22',
        [
          playerStep('italian_endgame_f5_target', 1, ['g3f5'], ['g1f2', 'd4e5']),
          opponentStep('g8h7'),
          playerStep('italian_endgame_f5_target', 2, ['g1f2'], ['g1f1', 'd4e5']),
          opponentStep('g7g6'),
          playerStep('italian_endgame_f5_target', 3, ['f5e3'], ['f5g3']),
          opponentStep('e5d4'),
          playerStep('italian_endgame_f5_target', 4, ['c3d4'], ['d1d4']),
          opponentStep('f8g7'),
          playerStep('italian_endgame_f5_target', 5, ['e3d5'], ['f2e2', 'd1c1']),
        ],
        5
      ),
    ],
  }),

  createOpening({
    id: 'scotch_game',
    tier: 'under_1000',
    side: 'white',
    eloRange: '600–1000',
    eco: 'C45',
    chapterTitleKeys: {
      1: 'openings.course.chapters.scotch_ch1',
      2: 'openings.course.chapters.scotch_ch2',
      3: 'openings.course.chapters.scotch_ch3',
      4: 'openings.course.chapters.scotch_ch4',
      5: 'openings.course.chapters.scotch_ch5',
    },
    lines: [
      // Chapter 1: The Classical 4...Bc5 Battle
      createLine(
        'scotch_open_center',
        INITIAL_FEN,
        [
          playerStep('scotch_open_center', 1, ['e2e4'], []),
          opponentStep('e7e5'),
          playerStep('scotch_open_center', 2, ['g1f3'], []),
          opponentStep('b8c6'),
          playerStep('scotch_open_center', 3, ['d2d4'], ['f1c4', 'b1c3']),
          opponentStep('e5d4'),
          playerStep('scotch_open_center', 4, ['f3d4'], ['f1c4']),
          opponentStep('f8c5'),
          playerStep('scotch_open_center', 5, ['c1e3'], ['d4c6', 'd4b3']),
          opponentStep('d8f6'),
          playerStep('scotch_open_center', 6, ['c2c3'], []),
        ],
        1
      ),
      createLine(
        'scotch_bc5_nxd4_queen',
        'r1bqk1nr/pppp1ppp/2n5/2b5/3NP3/4B3/PPP2PPP/RN1QKB1R b KQkq - 2 5',
        [
          opponentStep('c6d4'),
          playerStep('scotch_bc5_nxd4_queen', 1, ['e3d4'], []),
          opponentStep('c5d4'),
          playerStep('scotch_bc5_nxd4_queen', 2, ['d1d4'], []),
          opponentStep('g8f6'),
          playerStep('scotch_bc5_nxd4_queen', 3, ['b1c3'], ['e4e5', 'f1c4']),
          opponentStep('d7d6'),
          playerStep('scotch_bc5_nxd4_queen', 4, ['e1c1'], ['f1c4', 'f2f3']),
          opponentStep('e8g8'),
          playerStep('scotch_bc5_nxd4_queen', 5, ['f2f3'], ['f1c4', 'f1e2']),
        ],
        1
      ),
      // Chapter 2: The 4...Nf6 Counterattack
      createLine(
        'scotch_kick_with_e5',
        'r1bqkbnr/pppp1ppp/2n5/8/3NP3/8/PPP2PPP/RNBQKB1R b KQkq - 0 4',
        [
          opponentStep('g8f6'),
          playerStep('scotch_kick_with_e5', 1, ['d4c6'], ['b1c3']),
          opponentStep('b7c6'),
          playerStep('scotch_kick_with_e5', 2, ['e4e5'], ['f1d3', 'b1c3']),
          opponentStep('d8e7'),
          playerStep('scotch_kick_with_e5', 3, ['d1e2'], []),
          opponentStep('f6d5'),
          playerStep('scotch_kick_with_e5', 4, ['c2c4'], ['b1c3', 'g2g3']),
          opponentStep('d5b6'),
          playerStep('scotch_kick_with_e5', 5, ['b1c3'], ['b2b3', 'g2g3']),
        ],
        2
      ),
      createLine(
        'scotch_nf6_ba6_squeeze',
        'r1b1kb1r/p1ppqppp/2p5/3nP3/2P5/8/PP2QPPP/RNB1KB1R b KQkq c3 0 8',
        [
          opponentStep('c8a6'),
          playerStep('scotch_nf6_ba6_squeeze', 1, ['b2b3'], ['g2g3']),
          opponentStep('g7g6'),
          playerStep('scotch_nf6_ba6_squeeze', 2, ['c1b2'], ['g2g3', 'f2f4']),
          opponentStep('f8g7'),
          playerStep('scotch_nf6_ba6_squeeze', 3, ['b1d2'], ['g2g3', 'e2e4']),
          opponentStep('e8g8'),
          playerStep('scotch_nf6_ba6_squeeze', 4, ['g2g3'], ['e1c1', 'e2e4']),
          opponentStep('f8e8'),
          playerStep('scotch_nf6_ba6_squeeze', 5, ['f1g2'], ['e1c1']),
        ],
        2
      ),
      // Chapter 3: Greedy Traps & Knockouts
      createLine(
        'scotch_punish_qh4',
        'r1bqkbnr/pppp1ppp/2n5/8/3NP3/8/PPP2PPP/RNBQKB1R b KQkq - 0 4',
        [
          opponentStep('d8h4'),
          playerStep('scotch_punish_qh4', 1, ['b1c3'], ['d4b5']),
          opponentStep('f8b4'),
          playerStep('scotch_punish_qh4', 2, ['f1e2'], ['d4b5']),
          opponentStep('h4e4'),
          playerStep('scotch_punish_qh4', 3, ['d4b5'], []),
          opponentStep('b4c3'),
          playerStep('scotch_punish_qh4', 4, ['b2c3'], ['b5c3']),
          opponentStep('e8d8'),
          playerStep('scotch_punish_qh4', 5, ['e1g1'], ['c1e3']),
        ],
        3
      ),
      createLine(
        'scotch_vs_bb4_check',
        'r1bqkbnr/pppp1ppp/2n5/8/3NP3/8/PPP2PPP/RNBQKB1R b KQkq - 0 4',
        [
          opponentStep('f8b4'),
          playerStep('scotch_vs_bb4_check', 1, ['c2c3'], ['b1c3']),
          opponentStep('b4c5'),
          playerStep('scotch_vs_bb4_check', 2, ['c1e3'], ['d4c6']),
          opponentStep('c5b6'),
          playerStep('scotch_vs_bb4_check', 3, ['f1c4'], ['f1e2', 'b1d2']),
          opponentStep('g8f6'),
          playerStep('scotch_vs_bb4_check', 4, ['b1d2'], ['d4c6', 'e1g1']),
          opponentStep('e8g8'),
          playerStep('scotch_vs_bb4_check', 5, ['e1g1'], ['d1c2', 'f2f3']),
        ],
        3
      ),
      // Chapter 4: Passive & Weird Replies
      createLine(
        'scotch_vs_passive_d6',
        'r1bqkbnr/pppp1ppp/2n5/4p3/3PP3/5N2/PPP2PPP/RNBQKB1R b KQkq d3 0 3',
        [
          opponentStep('d7d6'),
          playerStep('scotch_vs_passive_d6', 1, ['d4e5'], ['f1b5', 'b1c3']),
          opponentStep('d6e5'),
          playerStep('scotch_vs_passive_d6', 2, ['d1d8'], []),
          opponentStep('c6d8'),
          playerStep('scotch_vs_passive_d6', 3, ['f3e5'], []),
          opponentStep('f8d6'),
          playerStep('scotch_vs_passive_d6', 4, ['e5c4'], ['e5f3']),
          opponentStep('g8f6'),
          playerStep('scotch_vs_passive_d6', 5, ['b1c3'], ['c4d6', 'f1d3']),
        ],
        4
      ),
      createLine(
        'scotch_vs_nxd4_trade',
        'r1bqkbnr/pppp1ppp/2n5/8/3NP3/8/PPP2PPP/RNBQKB1R b KQkq - 0 4',
        [
          opponentStep('c6d4'),
          playerStep('scotch_vs_nxd4_trade', 1, ['d1d4'], []),
          opponentStep('d7d6'),
          playerStep('scotch_vs_nxd4_trade', 2, ['b1c3'], ['f1c4', 'c1f4']),
          opponentStep('g8f6'),
          playerStep('scotch_vs_nxd4_trade', 3, ['c1f4'], ['c1g5', 'f1c4']),
          opponentStep('f8e7'),
          playerStep('scotch_vs_nxd4_trade', 4, ['e1c1'], ['f1c4', 'f2f3']),
          opponentStep('e8g8'),
          playerStep('scotch_vs_nxd4_trade', 5, ['f2f3'], ['f1c4', 'h2h3']),
        ],
        4
      ),
      // Chapter 5: Scotch Plans & Endgames
      createLine(
        'scotch_kingside_majority',
        'r1b1k2r/ppp1nppp/3p2q1/2b1n3/3NP3/2P1B3/PP2BPPP/RN1Q1RK1 w kq - 2 10',
        [
          playerStep('scotch_kingside_majority', 1, ['f2f4'], ['b1d2']),
          opponentStep('e5g4'),
          playerStep('scotch_kingside_majority', 2, ['e2g4'], ['e3c1']),
          opponentStep('c8g4'),
          playerStep('scotch_kingside_majority', 3, ['d1d3'], ['d1c2', 'd1d2']),
          opponentStep('e8g8'),
          playerStep('scotch_kingside_majority', 4, ['f4f5'], ['b1d2']),
          opponentStep('g6f6'),
          playerStep('scotch_kingside_majority', 5, ['b1d2'], ['h2h3']),
        ],
        5
      ),
      createLine(
        'scotch_endgame_c6_target',
        '2r3k1/p1p2ppp/2p2n2/4p3/4P3/2N2P2/PPP3PP/3R2K1 w - - 0 18',
        [
          playerStep('scotch_endgame_c6_target', 1, ['g1f2'], ['c3a4', 'd1d3']),
          opponentStep('g8f8'),
          playerStep('scotch_endgame_c6_target', 2, ['c3a4'], ['f2e3']),
          opponentStep('f8e7'),
          playerStep('scotch_endgame_c6_target', 3, ['a4c5'], ['f2e3']),
          opponentStep('c8b8'),
          playerStep('scotch_endgame_c6_target', 4, ['b2b3'], ['c5d3']),
          opponentStep('b8b5'),
          playerStep('scotch_endgame_c6_target', 5, ['c5d3'], ['c5a4']),
        ],
        5
      ),
    ],
  }),

  createOpening({
    id: 'anti_scholars_defense',
    tier: 'under_1000',
    side: 'black',
    eloRange: '600–1000',
    eco: 'C20',
    chapterTitleKeys: {
      1: 'openings.course.chapters.scholars_ch1',
      2: 'openings.course.chapters.scholars_ch2',
      3: 'openings.course.chapters.scholars_ch3',
      4: 'openings.course.chapters.scholars_ch4',
      5: 'openings.course.chapters.scholars_ch5',
    },
    lines: [
      // Chapter 1: Shut Down 2.Qh5 & Punish Retreats
      createLine(
        'scholars_three_move_shutdown',
        INITIAL_FEN,
        [
          opponentStep('e2e4'),
          playerStep('scholars_three_move_shutdown', 1, ['e7e5'], []),
          opponentStep('d1h5'),
          playerStep('scholars_three_move_shutdown', 2, ['b8c6'], ['d7d6', 'd8e7']),
          opponentStep('f1c4'),
          playerStep('scholars_three_move_shutdown', 3, ['g7g6'], ['d8e7', 'd8f6']),
          opponentStep('h5f3'),
          playerStep('scholars_three_move_shutdown', 4, ['g8f6'], ['d8f6', 'd8e7']),
          opponentStep('g1e2'),
          playerStep('scholars_three_move_shutdown', 5, ['f8g7'], ['d7d6', 'f8c5']),
          opponentStep('e1g1'),
          playerStep('scholars_three_move_shutdown', 6, ['e8g8'], ['d7d6']),
        ],
        1
      ),
      createLine(
        'scholars_qh5_retreat_punish',
        'r1bqkb1r/pppp1p1p/2n2np1/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 2 5',
        [
          opponentStep('f3b3'),
          playerStep('scholars_qh5_retreat_punish', 1, ['c6d4'], []),
          opponentStep('c4f7'),
          playerStep('scholars_qh5_retreat_punish', 2, ['e8e7'], []),
          opponentStep('b3c4'),
          playerStep('scholars_qh5_retreat_punish', 3, ['b7b5'], []),
          opponentStep('c4d3'),
          playerStep('scholars_qh5_retreat_punish', 4, ['e7f7'], []),
          opponentStep('c2c3'),
          playerStep('scholars_qh5_retreat_punish', 5, ['d4e6'], ['d4c6']),
        ],
        1
      ),
      // Chapter 2: Defeating Bc4 + Qf3 Move Orders
      createLine(
        'scholars_kick_and_develop',
        'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq e6 0 2',
        [
          opponentStep('f1c4'),
          playerStep('scholars_kick_and_develop', 1, ['g8f6'], ['f8c5', 'b8c6']),
          opponentStep('d1f3'),
          playerStep('scholars_kick_and_develop', 2, ['b8c6'], ['f8c5', 'd7d6']),
          opponentStep('d2d3'),
          playerStep('scholars_kick_and_develop', 3, ['c6d4'], ['f8c5', 'f8e7']),
          opponentStep('f3d1'),
          playerStep('scholars_kick_and_develop', 4, ['d7d5'], ['f8c5', 'c7c6']),
          opponentStep('e4d5'),
          playerStep('scholars_kick_and_develop', 5, ['f6d5'], []),
        ],
        2
      ),
      createLine(
        'scholars_vs_bc4_qf3',
        'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq e6 0 2',
        [
          opponentStep('d1f3'),
          playerStep('scholars_vs_bc4_qf3', 1, ['g8f6'], ['b8c6']),
          opponentStep('f1c4'),
          playerStep('scholars_vs_bc4_qf3', 2, ['b8c6'], ['f8c5']),
          opponentStep('c2c3'),
          playerStep('scholars_vs_bc4_qf3', 3, ['f8c5'], ['f8e7', 'd7d6']),
          opponentStep('d2d3'),
          playerStep('scholars_vs_bc4_qf3', 4, ['d7d6'], ['e8g8']),
          opponentStep('g1e2'),
          playerStep('scholars_vs_bc4_qf3', 5, ['e8g8'], ['c8g4', 'c8e6']),
        ],
        2
      ),
      // Chapter 3: Greedy Queen Traps & Ng5 Tricks
      createLine(
        'scholars_trap_greedy_queen',
        'r1bqkbnr/pppp1ppp/2n5/4p2Q/4P3/8/PPPP1PPP/RNB1KBNR w KQkq - 2 3',
        [
          opponentStep('h5e5'),
          playerStep('scholars_trap_greedy_queen', 1, ['c6e5'], []),
          opponentStep('d2d4'),
          playerStep('scholars_trap_greedy_queen', 2, ['e5c6'], ['e5g6']),
          opponentStep('g1f3'),
          playerStep('scholars_trap_greedy_queen', 3, ['g8f6'], ['d7d5', 'f8b4']),
          opponentStep('b1c3'),
          playerStep('scholars_trap_greedy_queen', 4, ['f8b4'], ['f8e7', 'd7d5']),
          opponentStep('f1d3'),
          playerStep('scholars_trap_greedy_queen', 5, ['e8g8'], ['d7d5', 'd7d6']),
        ],
        3
      ),
      createLine(
        'scholars_punish_ng5_trick',
        'r1bqkb1r/pppp1p1p/2n2np1/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 2 5',
        [
          opponentStep('g1h3'),
          playerStep('scholars_punish_ng5_trick', 1, ['f8g7'], ['c6d4']),
          opponentStep('h3g5'),
          playerStep('scholars_punish_ng5_trick', 2, ['e8g8'], []),
          opponentStep('d2d3'),
          playerStep('scholars_punish_ng5_trick', 3, ['d7d5'], ['c6d4', 'h7h6']),
          opponentStep('e4d5'),
          playerStep('scholars_punish_ng5_trick', 4, ['c6d4'], []),
          opponentStep('f3d1'),
          playerStep('scholars_punish_ng5_trick', 5, ['f6d5'], ['b7b5', 'h7h6']),
        ],
        3
      ),
      // Chapter 4: Passive Qe2 & Early Qg4 Sidelines
      createLine(
        'scholars_vs_passive_qe2',
        'r1bqkbnr/pppp1ppp/2n5/4p2Q/4P3/8/PPPP1PPP/RNB1KBNR w KQkq - 2 3',
        [
          opponentStep('h5e2'),
          playerStep('scholars_vs_passive_qe2', 1, ['g8f6'], ['f8c5', 'd7d5']),
          opponentStep('d2d3'),
          playerStep('scholars_vs_passive_qe2', 2, ['d7d5'], ['f8c5', 'f8e7']),
          opponentStep('e4d5'),
          playerStep('scholars_vs_passive_qe2', 3, ['f6d5'], ['d8d5']),
          opponentStep('g1f3'),
          playerStep('scholars_vs_passive_qe2', 4, ['f8d6'], ['f8e7', 'c8g4']),
          opponentStep('g2g3'),
          playerStep('scholars_vs_passive_qe2', 5, ['e8g8'], ['c8g4', 'c8e6']),
        ],
        4
      ),
      createLine(
        'scholars_vs_early_qg4',
        'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq e6 0 2',
        [
          opponentStep('d1g4'),
          playerStep('scholars_vs_early_qg4', 1, ['d7d5'], ['g8f6']),
          opponentStep('g4e2'),
          playerStep('scholars_vs_early_qg4', 2, ['d5e4'], ['g8f6', 'b8c6']),
          opponentStep('e2e4'),
          playerStep('scholars_vs_early_qg4', 3, ['b8c6'], ['f8d6', 'g8f6']),
          opponentStep('g1f3'),
          playerStep('scholars_vs_early_qg4', 4, ['g8f6'], ['f8d6']),
          opponentStep('e4a4'),
          playerStep('scholars_vs_early_qg4', 5, ['f8d6'], ['c8d7', 'f8e7']),
        ],
        4
      ),
      // Chapter 5: Anti-Scholar's Plans & Endgames
      createLine(
        'scholars_nd4_d5_crush',
        'r1bq1rk1/ppp2pbp/2np1np1/4p3/2B1P3/2NP1Q1P/PPP1NPP1/R1B1K2R b KQ - 1 8',
        [
          playerStep('scholars_nd4_d5_crush', 1, ['c6d4'], ['c8e6', 'c6a5']),
          opponentStep('e2d4'),
          playerStep('scholars_nd4_d5_crush', 2, ['e5d4'], []),
          opponentStep('c3e2'),
          playerStep('scholars_nd4_d5_crush', 3, ['d6d5'], ['c7c5']),
          opponentStep('e4d5'),
          playerStep('scholars_nd4_d5_crush', 4, ['f8e8'], ['c7c6', 'b7b5']),
          opponentStep('e1g1'),
          playerStep('scholars_nd4_d5_crush', 5, ['c7c6'], ['c8f5', 'a7a6']),
        ],
        5
      ),
      createLine(
        'scholars_endgame_lead',
        '3r2k1/ppp2pbp/3p2p1/8/8/2NP2P1/1PP2P1P/4R1K1 b - - 0 18',
        [
          playerStep('scholars_endgame_lead', 1, ['g7c3'], ['g8f8', 'c7c6']),
          opponentStep('b2c3'),
          playerStep('scholars_endgame_lead', 2, ['g8f8'], ['d8e8', 'a7a5']),
          opponentStep('g1g2'),
          playerStep('scholars_endgame_lead', 3, ['d8e8'], ['a7a5', 'c7c6']),
          opponentStep('e1e3'),
          playerStep('scholars_endgame_lead', 4, ['e8e3'], ['a7a5', 'c7c6']),
          opponentStep('f2e3'),
          playerStep('scholars_endgame_lead', 5, ['f8e7'], ['a7a5', 'f8e8']),
        ],
        5
      ),
    ],
  }),

  createOpening({
    id: 'fried_liver_shield',
    tier: 'under_1000',
    side: 'black',
    eloRange: '700–1000',
    eco: 'C57',
    chapterTitleKeys: {
      1: 'openings.course.chapters.friedliver_ch1',
      2: 'openings.course.chapters.friedliver_ch2',
      3: 'openings.course.chapters.friedliver_ch3',
      4: 'openings.course.chapters.friedliver_ch4',
      5: 'openings.course.chapters.friedliver_ch5',
    },
    lines: [
      // Chapter 1: The Polerio Counterattack (5...Na5!)
      createLine(
        'fried_liver_na5_counter',
        'r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',
        [
          opponentStep('f3g5'),
          playerStep('fried_liver_na5_counter', 1, ['d7d5'], []),
          opponentStep('e4d5'),
          playerStep('fried_liver_na5_counter', 2, ['c6a5'], ['b7b5']),
          opponentStep('c4b5'),
          playerStep('fried_liver_na5_counter', 3, ['c7c6'], ['c8d7']),
          opponentStep('d5c6'),
          playerStep('fried_liver_na5_counter', 4, ['b7c6'], []),
          opponentStep('b5e2'),
          playerStep('fried_liver_na5_counter', 5, ['h7h6'], ['f8c5']),
        ],
        1
      ),
      createLine(
        'fried_liver_polerio_e4',
        'r1bqkb1r/p4pp1/2p2n1p/n3p1N1/8/8/PPPPBPPP/RNBQK2R w KQkq - 0 9',
        [
          opponentStep('g5f3'),
          playerStep('fried_liver_polerio_e4', 1, ['e5e4'], ['f8d6']),
          opponentStep('f3e5'),
          playerStep('fried_liver_polerio_e4', 2, ['f8d6'], ['d8d4', 'f8c5']),
          opponentStep('d2d4'),
          playerStep('fried_liver_polerio_e4', 3, ['e8g8'], ['d8c7', 'e4d3']),
          opponentStep('e1g1'),
          playerStep('fried_liver_polerio_e4', 4, ['c6c5'], ['d8c7', 'c8e6']),
          opponentStep('c2c3'),
          playerStep('fried_liver_polerio_e4', 5, ['d8c7'], ['c8b7', 'c5d4']),
        ],
        1
      ),
      // Chapter 2: Solid Italian & Quiet d3 Setups
      createLine(
        'fried_liver_italian_solid',
        INITIAL_FEN,
        [
          opponentStep('e2e4'),
          playerStep('fried_liver_italian_solid', 1, ['e7e5'], []),
          opponentStep('g1f3'),
          playerStep('fried_liver_italian_solid', 2, ['b8c6'], ['g8f6']),
          opponentStep('f1c4'),
          playerStep('fried_liver_italian_solid', 3, ['f8c5'], ['g8f6']),
          opponentStep('d2d3'),
          playerStep('fried_liver_italian_solid', 4, ['g8f6'], ['d7d6']),
          opponentStep('b1c3'),
          playerStep('fried_liver_italian_solid', 5, ['e8g8'], ['d7d6', 'a7a6']),
          opponentStep('e1g1'),
          playerStep('fried_liver_italian_solid', 6, ['d7d6'], ['a7a6', 'h7h6']),
        ],
        2
      ),
      createLine(
        'fried_liver_vs_quiet_d3',
        'r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',
        [
          opponentStep('d2d3'),
          playerStep('fried_liver_vs_quiet_d3', 1, ['f8c5'], ['f8e7']),
          opponentStep('e1g1'),
          playerStep('fried_liver_vs_quiet_d3', 2, ['e8g8'], ['d7d6']),
          opponentStep('b1c3'),
          playerStep('fried_liver_vs_quiet_d3', 3, ['d7d6'], ['h7h6', 'a7a6']),
          opponentStep('c1g5'),
          playerStep('fried_liver_vs_quiet_d3', 4, ['h7h6'], ['c8e6']),
          opponentStep('g5h4'),
          playerStep('fried_liver_vs_quiet_d3', 5, ['c8e6'], ['g7g5']),
        ],
        2
      ),
      // Chapter 3: Crushing 8.Qf3 & 5.Nxf7?! Bluffs
      createLine(
        'fried_liver_vs_bb5_bd7',
        'r1bqkb1r/p4ppp/2p2n2/nB2p1N1/8/8/PPPP1PPP/RNBQK2R w KQkq - 0 8',
        [
          opponentStep('d1f3'),
          playerStep('fried_liver_vs_bb5_bd7', 1, ['c8d7'], ['a8b8', 'd8c7']),
          opponentStep('b5e2'),
          playerStep('fried_liver_vs_bb5_bd7', 2, ['h7h6'], ['f8e7', 'f8d6']),
          opponentStep('g5e4'),
          playerStep('fried_liver_vs_bb5_bd7', 3, ['f6e4'], ['f8e7']),
          opponentStep('f3e4'),
          playerStep('fried_liver_vs_bb5_bd7', 4, ['f8d6'], ['f8e7']),
          opponentStep('e1g1'),
          playerStep('fried_liver_vs_bb5_bd7', 5, ['e8g8'], ['f7f5']),
        ],
        3
      ),
      createLine(
        'fried_liver_vs_nxf7_bluff',
        'r1bqkb1r/ppp2ppp/2n2n2/3pp1N1/2B1P3/8/PPPP1PPP/RNBQK2R w KQkq d6 0 5',
        [
          opponentStep('g5f7'),
          playerStep('fried_liver_vs_nxf7_bluff', 1, ['e8f7'], []),
          opponentStep('e4d5'),
          playerStep('fried_liver_vs_nxf7_bluff', 2, ['c6a5'], ['c6d4']),
          opponentStep('c4e2'),
          playerStep('fried_liver_vs_nxf7_bluff', 3, ['d8d5'], ['f6d5']),
          opponentStep('e1g1'),
          playerStep('fried_liver_vs_nxf7_bluff', 4, ['f8d6'], ['f8c5', 'f8e7']),
          opponentStep('b1c3'),
          playerStep('fried_liver_vs_nxf7_bluff', 5, ['d5e6'], ['d5c6', 'd5c5']),
        ],
        3
      ),
      // Chapter 4: Four Knights Fork Trick & Slow 4.c3
      createLine(
        'fried_liver_vs_four_knights',
        'r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',
        [
          opponentStep('b1c3'),
          playerStep('fried_liver_vs_four_knights', 1, ['f6e4'], ['f8c5']),
          opponentStep('c3e4'),
          playerStep('fried_liver_vs_four_knights', 2, ['d7d5'], []),
          opponentStep('c4d3'),
          playerStep('fried_liver_vs_four_knights', 3, ['d5e4'], ['f7f5']),
          opponentStep('d3e4'),
          playerStep('fried_liver_vs_four_knights', 4, ['f8d6'], ['f8e7']),
          opponentStep('e1g1'),
          playerStep('fried_liver_vs_four_knights', 5, ['e8g8'], ['f7f5']),
        ],
        4
      ),
      createLine(
        'fried_liver_vs_slow_c3',
        'r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',
        [
          opponentStep('c2c3'),
          playerStep('fried_liver_vs_slow_c3', 1, ['f6e4'], ['f8e7', 'f8c5']),
          opponentStep('d2d4'),
          playerStep('fried_liver_vs_slow_c3', 2, ['d7d5'], ['e5d4']),
          opponentStep('c4b5'),
          playerStep('fried_liver_vs_slow_c3', 3, ['e5d4'], ['c8d7']),
          opponentStep('f3d4'),
          playerStep('fried_liver_vs_slow_c3', 4, ['c8d7'], ['f8c5']),
          opponentStep('e1g1'),
          playerStep('fried_liver_vs_slow_c3', 5, ['f8e7'], ['f8c5', 'c6d4']),
        ],
        4
      ),
      // Chapter 5: Polerio Attack & Endgame Activity
      createLine(
        'fried_liver_bishop_pair',
        'r1b2rk1/p1q2pp1/2pb1n1p/n7/3Np3/3P3P/PPP1BPP1/RNBQ1RK1 b - - 0 13',
        [
          playerStep('fried_liver_bishop_pair', 1, ['c6c5'], ['f8d8', 'c8a6']),
          opponentStep('d4b5'),
          playerStep('fried_liver_bishop_pair', 2, ['d6h2'], ['c7e7']),
          opponentStep('g1h1'),
          playerStep('fried_liver_bishop_pair', 3, ['c7e5'], ['c7b8', 'c7e7']),
          opponentStep('b5c3'),
          playerStep('fried_liver_bishop_pair', 4, ['c8b7'], ['f8d8', 'e4d3']),
          opponentStep('d3e4'),
          playerStep('fried_liver_bishop_pair', 5, ['a8d8'], ['f8d8', 'f6e4']),
        ],
        5
      ),
      createLine(
        'fried_liver_endgame_activity',
        'r4rk1/pp3ppp/2p5/8/8/2P5/PP3PPP/R3R1K1 b - - 0 20',
        [
          playerStep('fried_liver_endgame_activity', 1, ['f8d8'], ['a8d8', 'f8e8']),
          opponentStep('g1f1'),
          playerStep('fried_liver_endgame_activity', 2, ['d8d2'], ['d8d7', 'g8f8']),
          opponentStep('e1e2'),
          playerStep('fried_liver_endgame_activity', 3, ['a8d8'], ['d2e2']),
          opponentStep('e2d2'),
          playerStep('fried_liver_endgame_activity', 4, ['d8d2'], []),
          opponentStep('a1b1'),
          playerStep('fried_liver_endgame_activity', 5, ['g8f8'], ['f7f5', 'g7g6']),
        ],
        5
      ),
    ],
  }),

  // ---- Tier 2: 1000_to_1400 — Club Repertoire Builder ----
  createOpening({
    id: 'london_system',
    tier: '1000_to_1400',
    side: 'white',
    eloRange: '1000–1400',
    eco: 'D02',
    chapterTitleKeys: {
      1: 'openings.course.chapters.london_ch1',
      2: 'openings.course.chapters.london_ch2',
      3: 'openings.course.chapters.london_ch3',
      4: 'openings.course.chapters.london_ch4',
      5: 'openings.course.chapters.london_ch5',
    },
    lines: [
      // Chapter 1: The London Pyramid & ...Bd6
      createLine(
        'london_pyramid_vs_c5',
        INITIAL_FEN,
        [
          playerStep('london_pyramid_vs_c5', 1, ['d2d4'], []),
          opponentStep('d7d5'),
          playerStep('london_pyramid_vs_c5', 2, ['c1f4'], ['g1f3']),
          opponentStep('g8f6'),
          playerStep('london_pyramid_vs_c5', 3, ['e2e3'], ['g1f3']),
          opponentStep('c7c5'),
          playerStep('london_pyramid_vs_c5', 4, ['c2c3'], ['g1f3', 'b1d2']),
          opponentStep('b8c6'),
          playerStep('london_pyramid_vs_c5', 5, ['b1d2'], ['g1f3', 'f1d3']),
          opponentStep('e7e6'),
          playerStep('london_pyramid_vs_c5', 6, ['g1f3'], ['f1d3']),
        ],
        1
      ),
      createLine(
        'london_vs_bd6_bg3',
        'rnbqkb1r/ppp2ppp/4pn2/3p4/3P1B2/4PN2/PPP2PPP/RN1QKB1R b KQkq - 1 4',
        [
          opponentStep('f8d6'),
          playerStep('london_vs_bd6_bg3', 1, ['f4g3'], ['f4d6']),
          opponentStep('d6g3'),
          playerStep('london_vs_bd6_bg3', 2, ['h2g3'], []),
          opponentStep('e8g8'),
          playerStep('london_vs_bd6_bg3', 3, ['f1d3'], ['b1d2', 'c2c3']),
          opponentStep('b7b6'),
          playerStep('london_vs_bd6_bg3', 4, ['b1d2'], ['c2c3', 'f3e5']),
          opponentStep('c8b7'),
          playerStep('london_vs_bd6_bg3', 5, ['f3e5'], ['c2c3']),
        ],
        1
      ),
      // Chapter 2: Crushing the King's Indian
      createLine(
        'london_vs_kid_bh6',
        'rnbqkb1r/pppppppp/5n2/8/3P1B2/8/PPP1PPPP/RN1QKBNR b KQkq - 2 2',
        [
          opponentStep('g7g6'),
          playerStep('london_vs_kid_bh6', 1, ['b1c3'], ['e2e3', 'g1f3']),
          opponentStep('f8g7'),
          playerStep('london_vs_kid_bh6', 2, ['d1d2'], ['e2e4', 'e2e3']),
          opponentStep('d7d6'),
          playerStep('london_vs_kid_bh6', 3, ['f4h6'], ['e2e4', 'e1c1']),
          opponentStep('e8g8'),
          playerStep('london_vs_kid_bh6', 4, ['h6g7'], ['e1c1', 'h2h4']),
          opponentStep('g8g7'),
          playerStep('london_vs_kid_bh6', 5, ['e1c1'], ['e2e4', 'h2h4']),
        ],
        2
      ),
      createLine(
        'london_vs_kid_h4_storm',
        'rnbq1r2/ppp1ppkp/3p1np1/8/3P4/2N5/PPPQPPPP/2KR1BNR b - - 1 7',
        [
          opponentStep('b8c6'),
          playerStep('london_vs_kid_h4_storm', 1, ['h2h4'], ['e2e4', 'f2f3']),
          opponentStep('e7e5'),
          playerStep('london_vs_kid_h4_storm', 2, ['d4d5'], ['d4e5', 'e2e3']),
          opponentStep('c6e7'),
          playerStep('london_vs_kid_h4_storm', 3, ['h4h5'], ['e2e4', 'f2f3']),
          opponentStep('f6h5'),
          playerStep('london_vs_kid_h4_storm', 4, ['e2e4'], ['f2f3', 'g1f3']),
          opponentStep('e7g8'),
          playerStep('london_vs_kid_h4_storm', 5, ['f1e2'], ['g1f3', 'f2f3']),
        ],
        2
      ),
      // Chapter 3: Early ...Qb6 & ...Nh5 Traps
      createLine(
        'london_shield_vs_qb6',
        'r1bqkbnr/pp2pppp/2n5/2pp4/3P1B2/2P1P3/PP3PPP/RN1QKBNR b KQkq - 0 4',
        [
          opponentStep('d8b6'),
          playerStep('london_shield_vs_qb6', 1, ['d1b3'], ['d1c2', 'd1c1']),
          opponentStep('b6b3'),
          playerStep('london_shield_vs_qb6', 2, ['a2b3'], []),
          opponentStep('c5d4'),
          playerStep('london_shield_vs_qb6', 3, ['e3d4'], ['c3d4']),
          opponentStep('g8f6'),
          playerStep('london_shield_vs_qb6', 4, ['b1d2'], ['g1f3', 'b1a3']),
          opponentStep('e7e6'),
          playerStep('london_shield_vs_qb6', 5, ['g1f3'], ['f1d3']),
        ],
        3
      ),
      createLine(
        'london_punish_nh5',
        'rnbqkb1r/ppp2ppp/4pn2/3p4/3P1B2/4PN2/PPP2PPP/RN1QKB1R b KQkq - 1 4',
        [
          opponentStep('f6h5'),
          playerStep('london_punish_nh5', 1, ['f4e5'], ['f4g3']),
          opponentStep('f7f6'),
          playerStep('london_punish_nh5', 2, ['e5g3'], []),
          opponentStep('h5g3'),
          playerStep('london_punish_nh5', 3, ['h2g3'], []),
          opponentStep('b8c6'),
          playerStep('london_punish_nh5', 4, ['f1d3'], ['c2c3', 'b1d2']),
          opponentStep('f6f5'),
          playerStep('london_punish_nh5', 5, ['c2c3'], ['b1d2', 'f3e5']),
        ],
        3
      ),
      // Chapter 4: Weird Setups & Mirror ...Bf5
      createLine(
        'london_vs_noob_nc6',
        'rnbqkbnr/ppp1pppp/8/3p4/3P1B2/8/PPP1PPPP/RN1QKBNR b KQkq - 1 2',
        [
          opponentStep('b8c6'),
          playerStep('london_vs_noob_nc6', 1, ['e2e3'], ['g1f3', 'b1c3']),
          opponentStep('g8f6'),
          playerStep('london_vs_noob_nc6', 2, ['g1f3'], ['b1c3', 'c2c4']),
          opponentStep('c8f5'),
          playerStep('london_vs_noob_nc6', 3, ['c2c4'], ['f1b5', 'f1d3']),
          opponentStep('e7e6'),
          playerStep('london_vs_noob_nc6', 4, ['b1c3'], ['d1b3', 'a2a3']),
          opponentStep('f8b4'),
          playerStep('london_vs_noob_nc6', 5, ['d1b3'], ['a2a3', 'f1e2']),
        ],
        4
      ),
      createLine(
        'london_vs_mirror_bf5',
        'rnbqkb1r/ppp1pppp/5n2/3p4/3P1B2/4P3/PPP2PPP/RN1QKBNR b KQkq - 0 3',
        [
          opponentStep('c8f5'),
          playerStep('london_vs_mirror_bf5', 1, ['c2c4'], ['f1d3', 'g1f3']),
          opponentStep('e7e6'),
          playerStep('london_vs_mirror_bf5', 2, ['d1b3'], ['b1c3', 'g1f3']),
          opponentStep('d8c8'),
          playerStep('london_vs_mirror_bf5', 3, ['b1c3'], ['g1f3', 'c4d5']),
          opponentStep('c7c6'),
          playerStep('london_vs_mirror_bf5', 4, ['g1f3'], ['a1c1', 'c4d5']),
          opponentStep('b8d7'),
          playerStep('london_vs_mirror_bf5', 5, ['a1c1'], ['c4d5', 'f1e2']),
        ],
        4
      ),
      // Chapter 5: London Plans & Endgames
      createLine(
        'london_ne5_attack',
        'r1bq1rk1/p4ppp/1pnbpn2/2pp4/3P4/2PBPNB1/PP1N1PPP/R2QK2R w KQ - 0 9',
        [
          playerStep('london_ne5_attack', 1, ['f3e5'], ['e1g1', 'd1e2']),
          opponentStep('c8b7'),
          playerStep('london_ne5_attack', 2, ['f2f4'], ['e1g1', 'd1f3']),
          opponentStep('c6e7'),
          playerStep('london_ne5_attack', 3, ['d1f3'], ['e1g1', 'd1e2']),
          opponentStep('e7f5'),
          playerStep('london_ne5_attack', 4, ['g3f2'], ['e1g1', 'd3f5']),
          opponentStep('d6e7'),
          playerStep('london_ne5_attack', 5, ['g2g4'], ['e1g1', 'f3h3']),
        ],
        5
      ),
      createLine(
        'london_endgame_outpost',
        '2r3k1/p2b1ppp/2p1p3/3p4/3P1P2/2P2N2/PP4PP/4R1K1 w - - 0 20',
        [
          playerStep('london_endgame_outpost', 1, ['f3e5'], ['g1f2']),
          opponentStep('d7e8'),
          playerStep('london_endgame_outpost', 2, ['g1f2'], ['b2b4', 'g2g4']),
          opponentStep('f7f6'),
          playerStep('london_endgame_outpost', 3, ['e5d3'], ['e5f3']),
          opponentStep('g8f7'),
          playerStep('london_endgame_outpost', 4, ['d3c5'], ['f2e3']),
          opponentStep('e8d7'),
          playerStep('london_endgame_outpost', 5, ['f2e3'], ['c5d7', 'b2b4']),
        ],
        5
      ),
    ],
  }),

  createOpening({
    id: 'caro_kann',
    tier: '1000_to_1400',
    side: 'black',
    eloRange: '1000–1400',
    eco: 'B12',
    chapterTitleKeys: {
      1: 'openings.course.chapters.carokann_ch1',
      2: 'openings.course.chapters.carokann_ch2',
      3: 'openings.course.chapters.carokann_ch3',
      4: 'openings.course.chapters.carokann_ch4',
      5: 'openings.course.chapters.carokann_ch5',
    },
    lines: [
      // Chapter 1: The Advance Variation (3.e5)
      createLine(
        'caro_kann_advance_setup',
        INITIAL_FEN,
        [
          opponentStep('e2e4'),
          playerStep('caro_kann_advance_setup', 1, ['c7c6'], []),
          opponentStep('d2d4'),
          playerStep('caro_kann_advance_setup', 2, ['d7d5'], []),
          opponentStep('e4e5'),
          playerStep('caro_kann_advance_setup', 3, ['c8f5'], ['c6c5']),
          opponentStep('g1f3'),
          playerStep('caro_kann_advance_setup', 4, ['e7e6'], ['c6c5']),
          opponentStep('f1e2'),
          playerStep('caro_kann_advance_setup', 5, ['c6c5'], ['b8d7', 'g8e7']),
          opponentStep('e1g1'),
          playerStep('caro_kann_advance_setup', 6, ['b8c6'], ['c5d4', 'g8e7']),
        ],
        1
      ),
      createLine(
        'caro_kann_advance_c5_pressure',
        'rn1qkbnr/pp3ppp/2p1p3/3pPb2/3P4/5N2/PPP2PPP/RNBQKB1R w KQkq - 0 5',
        [
          opponentStep('c2c3'),
          playerStep('caro_kann_advance_c5_pressure', 1, ['c6c5'], ['b8d7']),
          opponentStep('f1e2'),
          playerStep('caro_kann_advance_c5_pressure', 2, ['b8c6'], ['d8b6', 'c5d4']),
          opponentStep('e1g1'),
          playerStep('caro_kann_advance_c5_pressure', 3, ['d8b6'], ['c5d4', 'g8e7']),
          opponentStep('d4c5'),
          playerStep('caro_kann_advance_c5_pressure', 4, ['f8c5'], []),
          opponentStep('b1d2'),
          playerStep('caro_kann_advance_c5_pressure', 5, ['g8e7'], ['a7a5', 'h7h6']),
        ],
        1
      ),
      // Chapter 2: Exchange & Classical Mainlines
      createLine(
        'caro_kann_exchange_plan',
        'rnbqkbnr/pp2pppp/2p5/3p4/3PP3/8/PPP2PPP/RNBQKBNR w KQkq d6 0 3',
        [
          opponentStep('e4d5'),
          playerStep('caro_kann_exchange_plan', 1, ['c6d5'], []),
          opponentStep('f1d3'),
          playerStep('caro_kann_exchange_plan', 2, ['b8c6'], ['g8f6']),
          opponentStep('c2c3'),
          playerStep('caro_kann_exchange_plan', 3, ['g8f6'], ['d8c7', 'g7g6']),
          opponentStep('c1f4'),
          playerStep('caro_kann_exchange_plan', 4, ['c8g4'], ['g7g6']),
          opponentStep('d1b3'),
          playerStep('caro_kann_exchange_plan', 5, ['d8d7'], ['d8c8']),
        ],
        2
      ),
      createLine(
        'caro_kann_classical_bf5',
        'rnbqkbnr/pp2pppp/2p5/3p4/3PP3/8/PPP2PPP/RNBQKBNR w KQkq d6 0 3',
        [
          opponentStep('b1c3'),
          playerStep('caro_kann_classical_bf5', 1, ['d5e4'], []),
          opponentStep('c3e4'),
          playerStep('caro_kann_classical_bf5', 2, ['c8f5'], ['b8d7']),
          opponentStep('e4g3'),
          playerStep('caro_kann_classical_bf5', 3, ['f5g6'], []),
          opponentStep('g1f3'),
          playerStep('caro_kann_classical_bf5', 4, ['b8d7'], ['e7e6', 'g8f6']),
          opponentStep('f1d3'),
          playerStep('caro_kann_classical_bf5', 5, ['e7e6'], ['g6d3', 'g8f6']),
        ],
        2
      ),
      // Chapter 3: Smashing Gambits & Two Knights
      createLine(
        'caro_kann_smash_hillbilly',
        'rnbqkbnr/pp1ppppp/2p5/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',
        [
          opponentStep('f1c4'),
          playerStep('caro_kann_smash_hillbilly', 1, ['d7d5'], []),
          opponentStep('e4d5'),
          playerStep('caro_kann_smash_hillbilly', 2, ['c6d5'], []),
          opponentStep('c4b3'),
          playerStep('caro_kann_smash_hillbilly', 3, ['b8c6'], ['g8f6']),
          opponentStep('g1f3'),
          playerStep('caro_kann_smash_hillbilly', 4, ['g8f6'], ['c8g4', 'e7e5']),
          opponentStep('e1g1'),
          playerStep('caro_kann_smash_hillbilly', 5, ['c8g4'], ['e7e6', 'c8f5']),
        ],
        3
      ),
      createLine(
        'caro_kann_two_knights_bg4',
        'rnbqkbnr/pp2pppp/2p5/3p4/4P3/2N5/PPPP1PPP/R1BQKBNR w KQkq d6 0 3',
        [
          opponentStep('g1f3'),
          playerStep('caro_kann_two_knights_bg4', 1, ['c8g4'], ['d5e4']),
          opponentStep('h2h3'),
          playerStep('caro_kann_two_knights_bg4', 2, ['g4f3'], ['g4h5']),
          opponentStep('d1f3'),
          playerStep('caro_kann_two_knights_bg4', 3, ['e7e6'], ['g8f6']),
          opponentStep('d2d3'),
          playerStep('caro_kann_two_knights_bg4', 4, ['g8f6'], ['b8d7', 'f8b4']),
          opponentStep('f1e2'),
          playerStep('caro_kann_two_knights_bg4', 5, ['b8d7'], ['f8e7', 'f8b4']),
        ],
        3
      ),
      // Chapter 4: Sharp Sidelines (Fantasy & Panov)
      createLine(
        'caro_kann_vs_fantasy_f3',
        'rnbqkbnr/pp2pppp/2p5/3p4/3PP3/8/PPP2PPP/RNBQKBNR w KQkq d6 0 3',
        [
          opponentStep('f2f3'),
          playerStep('caro_kann_vs_fantasy_f3', 1, ['d5e4'], ['e7e6']),
          opponentStep('f3e4'),
          playerStep('caro_kann_vs_fantasy_f3', 2, ['e7e5'], []),
          opponentStep('g1f3'),
          playerStep('caro_kann_vs_fantasy_f3', 3, ['c8g4'], ['e5d4']),
          opponentStep('c2c3'),
          playerStep('caro_kann_vs_fantasy_f3', 4, ['b8d7'], ['g8f6', 'e5d4']),
          opponentStep('f1e2'),
          playerStep('caro_kann_vs_fantasy_f3', 5, ['g8f6'], ['f8d6', 'f8e7']),
        ],
        4
      ),
      createLine(
        'caro_kann_vs_panov_c4',
        'rnbqkbnr/pp2pppp/8/3p4/3P4/8/PPP2PPP/RNBQKBNR w KQkq - 0 4',
        [
          opponentStep('c2c4'),
          playerStep('caro_kann_vs_panov_c4', 1, ['g8f6'], ['e7e6']),
          opponentStep('b1c3'),
          playerStep('caro_kann_vs_panov_c4', 2, ['e7e6'], ['b8c6', 'g7g6']),
          opponentStep('g1f3'),
          playerStep('caro_kann_vs_panov_c4', 3, ['f8b4'], ['f8e7', 'b8c6']),
          opponentStep('c4d5'),
          playerStep('caro_kann_vs_panov_c4', 4, ['f6d5'], ['e6d5']),
          opponentStep('c1d2'),
          playerStep('caro_kann_vs_panov_c4', 5, ['e8g8'], ['b8c6']),
        ],
        4
      ),
      // Chapter 5: Caro-Kann Plans & Endgames
      createLine(
        'caro_kann_minority_attack',
        '1r2r1k1/ppq2ppp/3bpn2/3p4/3P4/2PB1N2/PPQ2PPP/R3R1K1 b - - 0 14',
        [
          playerStep('caro_kann_minority_attack', 1, ['b7b5'], ['h7h6', 'a7a6']),
          opponentStep('a2a3'),
          playerStep('caro_kann_minority_attack', 2, ['a7a5'], ['h7h6', 'e8c8']),
          opponentStep('h2h3'),
          playerStep('caro_kann_minority_attack', 3, ['b5b4'], ['e8c8', 'h7h6']),
          opponentStep('a3b4'),
          playerStep('caro_kann_minority_attack', 4, ['a5b4'], []),
          opponentStep('e1c1'),
          playerStep('caro_kann_minority_attack', 5, ['b4c3'], ['e8c8', 'h7h6']),
        ],
        5
      ),
      createLine(
        'caro_kann_endgame_light_bishop',
        '6k1/pp2nppp/4p3/3pPb2/3P4/3B1N2/1PP2PPP/6K1 b - - 0 24',
        [
          playerStep('caro_kann_endgame_light_bishop', 1, ['f5d3'], ['g8f8', 'h7h6']),
          opponentStep('c2d3'),
          playerStep('caro_kann_endgame_light_bishop', 2, ['g8f8'], ['e7f5', 'e7c6']),
          opponentStep('g1f1'),
          playerStep('caro_kann_endgame_light_bishop', 3, ['f8e8'], ['e7f5', 'e7c6']),
          opponentStep('f1e2'),
          playerStep('caro_kann_endgame_light_bishop', 4, ['e7f5'], ['e8d7', 'e7c6']),
          opponentStep('e2d2'),
          playerStep('caro_kann_endgame_light_bishop', 5, ['e8d7'], ['h7h6', 'f7f6']),
        ],
        5
      ),
    ],
  }),

  createOpening({
    id: 'queens_gambit_slav',
    tier: '1000_to_1400',
    side: 'black',
    eloRange: '1000–1400',
    eco: 'D10',
    chapterTitleKeys: {
      1: 'openings.course.chapters.slav_ch1',
      2: 'openings.course.chapters.slav_ch2',
      3: 'openings.course.chapters.slav_ch3',
      4: 'openings.course.chapters.slav_ch4',
      5: 'openings.course.chapters.slav_ch5',
    },
    lines: [
      // Chapter 1: The Slav Triangle & Main 4...dxc4
      createLine(
        'slav_solid_triangle',
        INITIAL_FEN,
        [
          opponentStep('d2d4'),
          playerStep('slav_solid_triangle', 1, ['d7d5'], []),
          opponentStep('c2c4'),
          playerStep('slav_solid_triangle', 2, ['c7c6'], ['e7e6']),
          opponentStep('b1c3'),
          playerStep('slav_solid_triangle', 3, ['g8f6'], ['e7e6']),
          opponentStep('g1f3'),
          playerStep('slav_solid_triangle', 4, ['e7e6'], ['d5c4']),
          opponentStep('e2e3'),
          playerStep('slav_solid_triangle', 5, ['b8d7'], ['f8e7', 'f8d6']),
          opponentStep('f1d3'),
          playerStep('slav_solid_triangle', 6, ['f8d6'], ['f8e7', 'd5c4']),
        ],
        1
      ),
      createLine(
        'slav_dxc4_a4_bf5',
        'rnbqkb1r/pp2pppp/2p2n2/3p4/2PP4/5N2/PP2PPPP/RNBQKB1R w KQkq - 2 4',
        [
          opponentStep('b1c3'),
          playerStep('slav_dxc4_a4_bf5', 1, ['d5c4'], ['e7e6', 'a7a6']),
          opponentStep('a2a4'),
          playerStep('slav_dxc4_a4_bf5', 2, ['c8f5'], ['c8g4']),
          opponentStep('e2e3'),
          playerStep('slav_dxc4_a4_bf5', 3, ['e7e6'], ['b8a6']),
          opponentStep('f1c4'),
          playerStep('slav_dxc4_a4_bf5', 4, ['f8b4'], ['b8d7', 'f8e7']),
          opponentStep('e1g1'),
          playerStep('slav_dxc4_a4_bf5', 5, ['e8g8'], ['b8d7']),
        ],
        1
      ),
      // Chapter 2: Exchange Slav & Quiet 3.e3
      createLine(
        'slav_exchange_bishop_free',
        'rnbqkbnr/pp2pppp/2p5/3p4/2PP4/8/PP2PPPP/RNBQKBNR w KQkq - 0 3',
        [
          opponentStep('c4d5'),
          playerStep('slav_exchange_bishop_free', 1, ['c6d5'], []),
          opponentStep('b1c3'),
          playerStep('slav_exchange_bishop_free', 2, ['g8f6'], ['b8c6']),
          opponentStep('g1f3'),
          playerStep('slav_exchange_bishop_free', 3, ['b8c6'], ['c8f5']),
          opponentStep('c1f4'),
          playerStep('slav_exchange_bishop_free', 4, ['c8f5'], ['e7e6']),
          opponentStep('e2e3'),
          playerStep('slav_exchange_bishop_free', 5, ['e7e6'], ['a7a6']),
        ],
        2
      ),
      createLine(
        'slav_vs_quiet_e3',
        'rnbqkbnr/pp2pppp/2p5/3p4/2PP4/8/PP2PPPP/RNBQKBNR w KQkq - 0 3',
        [
          opponentStep('e2e3'),
          playerStep('slav_vs_quiet_e3', 1, ['g8f6'], ['c8f5']),
          opponentStep('b1c3'),
          playerStep('slav_vs_quiet_e3', 2, ['c8f5'], ['e7e6']),
          opponentStep('g1f3'),
          playerStep('slav_vs_quiet_e3', 3, ['e7e6'], []),
          opponentStep('f1d3'),
          playerStep('slav_vs_quiet_e3', 4, ['f5d3'], ['f5g6']),
          opponentStep('d1d3'),
          playerStep('slav_vs_quiet_e3', 5, ['b8d7'], ['f8d6', 'f8e7']),
        ],
        2
      ),
      // Chapter 3: Punishing 4.e4?! & Early Qb3
      createLine(
        'slav_punish_e4_gambit',
        'rnbqkb1r/pp2pppp/2p2n2/3p4/2PP4/2N5/PP2PPPP/R1BQKBNR w KQkq - 2 4',
        [
          opponentStep('e2e4'),
          playerStep('slav_punish_e4_gambit', 1, ['d5e4'], ['f6e4']),
          opponentStep('f2f3'),
          playerStep('slav_punish_e4_gambit', 2, ['e4f3'], ['c8f5', 'e7e5']),
          opponentStep('g1f3'),
          playerStep('slav_punish_e4_gambit', 3, ['c8f5'], ['c8g4', 'e7e6']),
          opponentStep('f1d3'),
          playerStep('slav_punish_e4_gambit', 4, ['f5d3'], ['f5g6', 'e7e6']),
          opponentStep('d1d3'),
          playerStep('slav_punish_e4_gambit', 5, ['e7e6'], ['b8d7']),
        ],
        3
      ),
      createLine(
        'slav_vs_early_qb3',
        'rnbqkb1r/pp2pppp/2p2n2/3p4/2PP4/5N2/PP2PPPP/RNBQKB1R w KQkq - 2 4',
        [
          opponentStep('d1b3'),
          playerStep('slav_vs_early_qb3', 1, ['e7e6'], ['d5c4']),
          opponentStep('b1c3'),
          playerStep('slav_vs_early_qb3', 2, ['b8d7'], ['f8e7', 'd5c4']),
          opponentStep('c1f4'),
          playerStep('slav_vs_early_qb3', 3, ['d5c4'], ['f8e7', 'd8a5']),
          opponentStep('b3c4'),
          playerStep('slav_vs_early_qb3', 4, ['d7b6'], ['f8e7', 'd8a5']),
          opponentStep('c4d3'),
          playerStep('slav_vs_early_qb3', 5, ['b6d5'], ['f8e7', 'f8b4']),
        ],
        3
      ),
      // Chapter 4: Crushing the London & Colle
      createLine(
        'slav_vs_london_bf4',
        'rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR w KQkq d6 0 2',
        [
          opponentStep('c1f4'),
          playerStep('slav_vs_london_bf4', 1, ['g8f6'], ['c7c5', 'c8f5']),
          opponentStep('e2e3'),
          playerStep('slav_vs_london_bf4', 2, ['c7c5'], ['e7e6', 'c8f5']),
          opponentStep('c2c3'),
          playerStep('slav_vs_london_bf4', 3, ['b8c6'], ['e7e6', 'd8b6']),
          opponentStep('g1f3'),
          playerStep('slav_vs_london_bf4', 4, ['d8b6'], ['e7e6', 'c8f5']),
          opponentStep('d1b3'),
          playerStep('slav_vs_london_bf4', 5, ['c5c4'], ['e7e6', 'c8f5']),
        ],
        4
      ),
      createLine(
        'slav_vs_colle_setup',
        'rnbqkb1r/ppp1pppp/5n2/3p4/3P4/5N2/PPP1PPPP/RNBQKB1R w KQkq - 2 3',
        [
          opponentStep('e2e3'),
          playerStep('slav_vs_colle_setup', 1, ['c8f5'], ['c7c5', 'e7e6']),
          opponentStep('f1d3'),
          playerStep('slav_vs_colle_setup', 2, ['e7e6'], ['f5d3', 'f5g6']),
          opponentStep('e1g1'),
          playerStep('slav_vs_colle_setup', 3, ['b8d7'], ['f8d6', 'f8e7']),
          opponentStep('b2b3'),
          playerStep('slav_vs_colle_setup', 4, ['f8d6'], ['c7c6', 'f8e7']),
          opponentStep('c1b2'),
          playerStep('slav_vs_colle_setup', 5, ['e8g8'], ['c7c6', 'd8e7']),
        ],
        4
      ),
      // Chapter 5: Slav Plans & Endgames
      createLine(
        'slav_e5_liberation',
        'r1bq1rk1/pp1n1ppp/2pbpn2/3p4/2PP4/2NBPN2/PP2QPPP/R1B2RK1 b - - 6 8',
        [
          playerStep('slav_e5_liberation', 1, ['d5c4'], ['f8e8', 'd8e7']),
          opponentStep('d3c4'),
          playerStep('slav_e5_liberation', 2, ['e6e5'], ['b7b5', 'f8e8']),
          opponentStep('f1d1'),
          playerStep('slav_e5_liberation', 3, ['d8e7'], ['d8c7', 'e5e4']),
          opponentStep('h2h3'),
          playerStep('slav_e5_liberation', 4, ['e5e4'], ['f8e8', 'b7b5']),
          opponentStep('f3d2'),
          playerStep('slav_e5_liberation', 5, ['d7b6'], ['f8e8', 'b7b5']),
        ],
        5
      ),
      createLine(
        'slav_endgame_c_file',
        '2r3k1/pp3ppp/4pn2/3p4/3P4/4P3/PP1B1PPP/3R2K1 b - - 0 20',
        [
          playerStep('slav_endgame_c_file', 1, ['c8c2'], ['g8f8', 'f6e4']),
          opponentStep('d2c3'),
          playerStep('slav_endgame_c_file', 2, ['f6e4'], ['g8f8', 'h7h6']),
          opponentStep('c3e1'),
          playerStep('slav_endgame_c_file', 3, ['c2b2'], ['g8f8', 'e4d6']),
          opponentStep('a2a4'),
          playerStep('slav_endgame_c_file', 4, ['g8f8'], ['b7b6', 'e4d6']),
          opponentStep('f2f3'),
          playerStep('slav_endgame_c_file', 5, ['e4d6'], ['e4f6']),
        ],
        5
      ),
    ],
  }),

  createOpening({
    id: 'kings_indian_defense',
    tier: '1000_to_1400',
    side: 'black',
    eloRange: '1000–1400',
    eco: 'E60',
    chapterTitleKeys: {
      1: 'openings.course.chapters.kid_ch1',
      2: 'openings.course.chapters.kid_ch2',
      3: 'openings.course.chapters.kid_ch3',
      4: 'openings.course.chapters.kid_ch4',
      5: 'openings.course.chapters.kid_ch5',
    },
    lines: [
      // Ch. 1: The Core KID Setup (1.d4 Nf6)
      createLine(
        'kid_core_setup',
        INITIAL_FEN,
        [
          opponentStep('d2d4'),
          playerStep('kid_core_setup', 1, ['g8f6'], []),
          opponentStep('c2c4'),
          playerStep('kid_core_setup', 2, ['g7g6'], ['d7d6']),
          opponentStep('b1c3'),
          playerStep('kid_core_setup', 3, ['f8g7'], ['d7d6']),
          opponentStep('e2e4'),
          playerStep('kid_core_setup', 4, ['d7d6'], ['e8g8']),
          opponentStep('g1f3'),
          playerStep('kid_core_setup', 5, ['e8g8'], ['e7e5', 'b8d7']),
          opponentStep('f1e2'),
          playerStep('kid_core_setup', 6, ['e7e5'], ['b8d7', 'c7c5']),
        ],
        1
      ),
      createLine(
        'kid_classical_d5_strike',
        'rnbq1rk1/ppp2pbp/3p1np1/4p3/2PPP3/2N2N2/PP2BPPP/R1BQK2R w KQ e6 0 7',
        [
          opponentStep('d4d5'),
          playerStep('kid_classical_d5_strike', 1, ['b8d7'], ['a7a5', 'f6e8']),
          opponentStep('e1g1'),
          playerStep('kid_classical_d5_strike', 2, ['f6e8'], ['f6h5', 'a7a5']),
          opponentStep('c1e3'),
          playerStep('kid_classical_d5_strike', 3, ['f7f5'], []),
          opponentStep('e4f5'),
          playerStep('kid_classical_d5_strike', 4, ['g6f5'], []),
          opponentStep('f3g5'),
          playerStep('kid_classical_d5_strike', 5, ['d7f6'], []),
        ],
        1
      ),
      // Ch. 2: Exchange & Four Pawns Attack
      createLine(
        'kid_vs_exchange_dxe5',
        'rnbq1rk1/ppp2pbp/3p1np1/4p3/2PPP3/2N2N2/PP2BPPP/R1BQK2R w KQ e6 0 7',
        [
          opponentStep('d4e5'),
          playerStep('kid_vs_exchange_dxe5', 1, ['d6e5'], []),
          opponentStep('d1d8'),
          playerStep('kid_vs_exchange_dxe5', 2, ['f8d8'], []),
          opponentStep('e1g1'),
          playerStep('kid_vs_exchange_dxe5', 3, ['c7c6'], ['b8a6', 'd8e8']),
          opponentStep('h2h3'),
          playerStep('kid_vs_exchange_dxe5', 4, ['b8a6'], ['b8d7', 'd8e8']),
          opponentStep('f1e1'),
          playerStep('kid_vs_exchange_dxe5', 5, ['a6c5'], ['f6d7']),
        ],
        2
      ),
      createLine(
        'kid_vs_four_pawns',
        'rnbq1rk1/ppp1ppbp/3p1np1/8/2PPPP2/2N5/PP4PP/R1BQKBNR w KQ - 1 6',
        [
          opponentStep('g1f3'),
          playerStep('kid_vs_four_pawns', 1, ['c7c5'], ['b8a6', 'b8d7']),
          opponentStep('d4d5'),
          playerStep('kid_vs_four_pawns', 2, ['e7e6'], ['b7b5']),
          opponentStep('f1e2'),
          playerStep('kid_vs_four_pawns', 3, ['e6d5'], ['f8e8']),
          opponentStep('c4d5'),
          playerStep('kid_vs_four_pawns', 4, ['f8e8'], ['c8g4', 'b7b5']),
          opponentStep('e1g1'),
          playerStep('kid_vs_four_pawns', 5, ['f6e4'], []),
        ],
        2
      ),
      // Ch. 3: Smashing the London & Trompowsky
      createLine(
        'kid_vs_london_system',
        'rnbqk2r/ppppppbp/5np1/8/3P1B2/4P3/PPP2PPP/RN1QKBNR w KQkq - 1 4',
        [
          opponentStep('g1f3'),
          playerStep('kid_vs_london_system', 1, ['e8g8'], ['d7d6']),
          opponentStep('f1e2'),
          playerStep('kid_vs_london_system', 2, ['d7d6'], ['c7c5']),
          opponentStep('h2h3'),
          playerStep('kid_vs_london_system', 3, ['b8d7'], ['c7c5', 'b7b6']),
          opponentStep('e1g1'),
          playerStep('kid_vs_london_system', 4, ['f8e8'], ['c7c5', 'd8e8']),
          opponentStep('c2c3'),
          playerStep('kid_vs_london_system', 5, ['e7e5'], ['c7c5']),
        ],
        3
      ),
      createLine(
        'kid_vs_trompowsky_bg5',
        'rnbqkb1r/pppppppp/5n2/8/3P4/8/PPP1PPPP/RNBQKBNR w KQkq - 1 2',
        [
          opponentStep('c1g5'),
          playerStep('kid_vs_trompowsky_bg5', 1, ['f6e4'], ['d7d5', 'e7e6']),
          opponentStep('g5f4'),
          playerStep('kid_vs_trompowsky_bg5', 2, ['d7d5'], ['c7c5']),
          opponentStep('e2e3'),
          playerStep('kid_vs_trompowsky_bg5', 3, ['c7c5'], ['e7e6', 'c8f5']),
          opponentStep('g1f3'),
          playerStep('kid_vs_trompowsky_bg5', 4, ['b8c6'], ['e7e6', 'c8f5']),
          opponentStep('c2c3'),
          playerStep('kid_vs_trompowsky_bg5', 5, ['d8b6'], ['e7e6', 'c8f5']),
        ],
        3
      ),
      // Ch. 4: Anti-KID Systems (Sämisch & Fianchetto)
      createLine(
        'kid_vs_samisch_f3',
        'rnbq1rk1/ppp1ppbp/3p1np1/8/2PPP3/2N2P2/PP4PP/R1BQKBNR w KQ - 1 6',
        [
          opponentStep('c1e3'),
          playerStep('kid_vs_samisch_f3', 1, ['e7e5'], ['c7c5', 'b8c6']),
          opponentStep('d4d5'),
          playerStep('kid_vs_samisch_f3', 2, ['c7c6'], ['f6h5', 'a7a5']),
          opponentStep('d1d2'),
          playerStep('kid_vs_samisch_f3', 3, ['c6d5'], ['a7a6', 'b8a6']),
          opponentStep('c4d5'),
          playerStep('kid_vs_samisch_f3', 4, ['a7a6'], ['b8d7', 'f6h5']),
          opponentStep('g1e2'),
          playerStep('kid_vs_samisch_f3', 5, ['b7b5'], ['b8d7']),
        ],
        4
      ),
      createLine(
        'kid_vs_fianchetto_g3',
        'rnbqk2r/ppppppbp/5np1/8/2PP4/5N2/PP2PPPP/RNBQKB1R w KQkq - 2 4',
        [
          opponentStep('g2g3'),
          playerStep('kid_vs_fianchetto_g3', 1, ['e8g8'], ['d7d6']),
          opponentStep('f1g2'),
          playerStep('kid_vs_fianchetto_g3', 2, ['d7d6'], ['c7c5']),
          opponentStep('e1g1'),
          playerStep('kid_vs_fianchetto_g3', 3, ['b8c6'], ['b8d7', 'c7c5']),
          opponentStep('b1c3'),
          playerStep('kid_vs_fianchetto_g3', 4, ['e7e5'], ['a7a6', 'c8f5']),
          opponentStep('d4d5'),
          playerStep('kid_vs_fianchetto_g3', 5, ['c6e7'], ['c6b8']),
        ],
        4
      ),
      // Ch. 5: KID Plans, Attacks & Endgames
      createLine(
        'kid_f5_kingside_storm',
        'r1bq1rk1/pppnnpbp/3p2p1/3Pp3/2P1P3/2N1B3/PP2BPPP/R2QNRK1 b - - 4 10',
        [
          playerStep('kid_f5_kingside_storm', 1, ['f7f5'], []),
          opponentStep('f2f3'),
          playerStep('kid_f5_kingside_storm', 2, ['f5f4'], []),
          opponentStep('e3f2'),
          playerStep('kid_f5_kingside_storm', 3, ['g6g5'], ['d7f6']),
          opponentStep('a1c1'),
          playerStep('kid_f5_kingside_storm', 4, ['e7g6'], ['d7f6', 'f8f7']),
          opponentStep('c4c5'),
          playerStep('kid_f5_kingside_storm', 5, ['d7f6'], ['h7h5', 'f8f7']),
        ],
        5
      ),
      createLine(
        'kid_endgame_monster_bishop',
        '6k1/2p2pbp/1p1p2p1/3P4/4P3/1P6/3N1PPP/6K1 b - - 0 30',
        [
          playerStep('kid_endgame_monster_bishop', 1, ['g8f8'], ['g7c3', 'f7f5']),
          opponentStep('g1f1'),
          playerStep('kid_endgame_monster_bishop', 2, ['f8e7'], ['g7c3', 'f7f5']),
          opponentStep('f1e2'),
          playerStep('kid_endgame_monster_bishop', 3, ['g7c3'], ['f7f5', 'e7d7']),
          opponentStep('d2c4'),
          playerStep('kid_endgame_monster_bishop', 4, ['c3d4'], ['e7d7', 'b6b5']),
          opponentStep('f2f3'),
          playerStep('kid_endgame_monster_bishop', 5, ['f7f5'], ['e7d7', 'h7h5']),
        ],
        5
      ),
    ],
  }),
]);

/**
 * Filter openings by optional `openingTier` (`'under_1000' | '1000_to_1400'`)
 * and/or `side` (`'white' | 'black' | 'all'`).
 *
 * @param {{ openingTier?: string | null, side?: string | null }} [options]
 */
export function getOpenings({ openingTier = null, side = null } = {}) {
  const tierFilter =
    typeof openingTier === 'string' && OPENING_TIERS.includes(openingTier) ? openingTier : null;
  const sideFilter =
    typeof side === 'string' && OPENING_SIDES.includes(side) ? side : null;

  return OPENING_LIBRARY.filter((opening) => {
    if (tierFilter && opening.tier !== tierFilter) return false;
    if (sideFilter && opening.side !== sideFilter) return false;
    return true;
  });
}

/**
 * Look up an opening by ID.
 *
 * @param {string} id
 */
export function getOpeningById(id) {
  return OPENING_LIBRARY.find((opening) => opening.id === id) || null;
}

/**
 * Look up a specific line inside an opening by IDs.
 *
 * @param {string} openingId
 * @param {string} lineId
 */
export function getLineById(openingId, lineId) {
  const opening = getOpeningById(openingId);
  if (!opening) return null;
  const line = opening.lines.find((item) => item.id === lineId) || null;
  return line ? { opening, line } : null;
}

/**
 * Build a Chessly-Lite structured course object (2 Chapters -> Studies -> Learn/Drill/Quiz nodes)
 * for any opening in `OPENING_LIBRARY`.
 *
 * @param {string | (typeof OPENING_LIBRARY)[number]} openingOrId
 */
export function getOpeningCourse(openingOrId) {
  const opening =
    typeof openingOrId === 'string'
      ? getOpeningById(openingOrId)
      : openingOrId && typeof openingOrId === 'object' && Array.isArray(openingOrId.lines)
        ? openingOrId
        : null;
  if (!opening) return null;

  const buildStudies = (lines) =>
    Object.freeze(
      lines.map((line, idx) =>
        Object.freeze({
          id: `${opening.id}:${line.id}`,
          number: idx + 1,
          lineId: line.id,
          nameKey: line.nameKey,
          summaryKey: line.summaryKey || null,
          nodes: Object.freeze([
            Object.freeze({
              id: `${opening.id}:${line.id}:learn`,
              type: 'learn',
              lineId: line.id,
              hasChest: false,
            }),
            Object.freeze({
              id: `${opening.id}:${line.id}:drill`,
              type: 'drill',
              lineId: line.id,
              hasChest: false,
            }),
            Object.freeze({
              id: `${opening.id}:${line.id}:quiz`,
              type: 'quiz',
              lineId: line.id,
              hasChest: true,
            }),
          ]),
        })
      )
    );

  const linesByChapter = new Map();
  for (const line of opening.lines) {
    const chNum = Number.isInteger(line.chapter) && line.chapter >= 1 ? line.chapter : 1;
    if (!linesByChapter.has(chNum)) {
      linesByChapter.set(chNum, []);
    }
    linesByChapter.get(chNum).push(line);
  }

  const sortedChapterNumbers = [...linesByChapter.keys()].sort((a, b) => a - b);
  const customTitles = opening.chapterTitleKeys || {};
  const defaultTitleKeyFor = (chNum) =>
    chNum === 1 ? 'openings.course.chapter_core' : 'openings.course.chapter_traps';

  const chapters = sortedChapterNumbers.map((chNum) =>
    Object.freeze({
      id: `${opening.id}:ch${chNum}`,
      number: chNum,
      titleKey: customTitles[chNum] || defaultTitleKeyFor(chNum),
      philosophy: (opening.chapterPhilosophy && opening.chapterPhilosophy[chNum]) || null,
      studies: buildStudies(linesByChapter.get(chNum)),
    })
  );

  return Object.freeze({
    openingId: opening.id,
    philosophy: opening.philosophy || null,
    chapters: Object.freeze(chapters),
  });
}

export default OPENING_LIBRARY;
