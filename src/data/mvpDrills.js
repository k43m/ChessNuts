/**
 * ChessNuts Verified Starter Drill Pack (Spec 05 + V1.1 + V1.5 + V1.6 + V2.0 + V3.3 + V3.5 Cluttered Survival)
 *
 * 66 legally verified, under-1400-calibrated chess drills across C.C.T. / Strategy / Blitz Middlegame / Cluttered Survival (36),
 * 5s Blunder Reflex (9), Two-Tier Opening Survival (10: 6 `under_1000` & 4 `1000_to_1400`),
 * and Essential & Capablanca Endgames (11).
 * Zero hardcoded user-facing copy — all text resolves through i18n keys.
 */

export const OPENING_TIERS = Object.freeze(['under_1000', '1000_to_1400']);

function drillKeys(id) {
  return {
    titleKey: `drills.${id}.title`,
    promptKey: `drills.${id}.prompt`,
    hintKey: `drills.${id}.hint`,
    explainBestKey: `drills.${id}.explain_best`,
    explainBlunderKey: `drills.${id}.explain_blunder`,
  };
}

export const MVP_DRILLS = Object.freeze([
  // ---- C.C.T. Tactical Scans (3) ----
  Object.freeze({
    id: 'cct_back_rank_mate',
    type: 'cct',
    track: 'blunder_radar',
    eloBand: 700,
    orientation: 'white',
    fen: '6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1',
    bestMoves: Object.freeze(['e1e8']),
    safeAlts: Object.freeze([]),
    dangerArrow: Object.freeze({ from: 'e1', to: 'e8' }),
    ...drillKeys('cct_back_rank_mate'),
  }),
  Object.freeze({
    id: 'cct_royal_fork',
    type: 'cct',
    track: 'blunder_radar',
    eloBand: 900,
    orientation: 'white',
    fen: '4k3/5ppp/4q3/3N4/8/8/5PPP/6K1 w - - 0 1',
    bestMoves: Object.freeze(['d5c7']),
    safeAlts: Object.freeze([]),
    dangerArrow: Object.freeze({ from: 'e6', to: 'd5' }),
    ...drillKeys('cct_royal_fork'),
  }),
  Object.freeze({
    id: 'cct_hanging_queen',
    type: 'cct',
    track: 'blunder_radar',
    eloBand: 650,
    orientation: 'white',
    fen: '4k3/5ppp/8/3q4/8/5N2/5PPP/3R2K1 w - - 0 1',
    bestMoves: Object.freeze(['d1d5']),
    safeAlts: Object.freeze([]),
    dangerArrow: Object.freeze({ from: 'd5', to: 'd1' }),
    ...drillKeys('cct_hanging_queen'),
  }),
  Object.freeze({
    id: 'cct_pin_win_knight',
    type: 'cct',
    track: 'blunder_radar',
    eloBand: 800,
    orientation: 'white',
    fen: '4k3/ppp3pp/8/4n3/8/8/PPP3PP/3R2K1 w - - 0 1',
    bestMoves: Object.freeze(['d1e1']),
    safeAlts: Object.freeze([]),
    dangerArrow: Object.freeze({ from: 'd1', to: 'e1' }),
    ...drillKeys('cct_pin_win_knight'),
  }),
  Object.freeze({
    id: 'cct_skewer_rook',
    type: 'cct',
    track: 'blunder_radar',
    eloBand: 850,
    orientation: 'white',
    fen: '6r1/pp5p/4k3/8/8/3B4/PP4PP/6K1 w - - 0 1',
    bestMoves: Object.freeze(['d3c4']),
    safeAlts: Object.freeze([]),
    dangerArrow: Object.freeze({ from: 'd3', to: 'c4' }),
    ...drillKeys('cct_skewer_rook'),
  }),
  Object.freeze({
    id: 'cct_discovered_attack',
    type: 'cct',
    track: 'blunder_radar',
    eloBand: 950,
    orientation: 'white',
    fen: '4k3/pp3ppp/8/q1p1B3/8/8/PP3PPP/4R1K1 w - - 0 1',
    bestMoves: Object.freeze(['e5c3']),
    safeAlts: Object.freeze([]),
    dangerArrow: Object.freeze({ from: 'e1', to: 'e8' }),
    ...drillKeys('cct_discovered_attack'),
  }),
  Object.freeze({
    id: 'cct_cluttered_free_knight',
    type: 'cct',
    track: 'blunder_radar',
    eloBand: 750,
    orientation: 'white',
    fen: 'r1bq1rk1/ppp2ppp/2npp3/2b5/2B1Pn2/2NP1N2/PPP2PPP/R1BQ1RK1 w - - 0 8',
    bestMoves: Object.freeze(['c1f4']),
    safeAlts: Object.freeze([]),
    dangerArrow: Object.freeze({ from: 'c1', to: 'f4' }),
    ...drillKeys('cct_cluttered_free_knight'),
  }),

  // ---- 5-Second Blunder Reflex (6) ----
  Object.freeze({
    id: 'reflex_free_bishop',
    type: 'reflex',
    track: 'blunder_radar',
    eloBand: 650,
    orientation: 'white',
    preFen: 'r1bqk2r/ppp2ppp/2np1n2/8/2B1P3/2N2N2/PPP2PPP/R1BQ1RK1 b kq - 0 6',
    opponentMove: Object.freeze({ from: 'c8', to: 'f5' }),
    fen: 'r2qk2r/ppp2ppp/2np1n2/5b2/2B1P3/2N2N2/PPP2PPP/R1BQ1RK1 w kq - 1 7',
    targetSquare: 'f5',
    bestMoves: Object.freeze(['e4f5']),
    safeAlts: Object.freeze([]),
    ...drillKeys('reflex_free_bishop'),
  }),
  Object.freeze({
    id: 'reflex_mate_threat',
    type: 'reflex',
    track: 'blunder_radar',
    eloBand: 750,
    orientation: 'white',
    preFen: 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3',
    opponentMove: Object.freeze({ from: 'a7', to: 'a6' }),
    fen: 'r1bqkbnr/1ppp1ppp/p1n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 0 4',
    targetSquare: 'f7',
    bestMoves: Object.freeze(['h5f7']),
    safeAlts: Object.freeze([]),
    ...drillKeys('reflex_mate_threat'),
  }),
  Object.freeze({
    id: 'reflex_trapped_rook',
    type: 'reflex',
    track: 'blunder_radar',
    eloBand: 800,
    orientation: 'white',
    preFen: 'r3r1k1/ppp2ppp/2np3n/8/2B1P3/2NP1N2/PPP2PPP/R1BQ1RK1 b - - 0 8',
    opponentMove: Object.freeze({ from: 'e8', to: 'e4' }),
    fen: 'r5k1/ppp2ppp/2np3n/8/2B1r3/2NP1N2/PPP2PPP/R1BQ1RK1 w - - 0 9',
    targetSquare: 'e4',
    bestMoves: Object.freeze(['c3e4', 'd3e4']),
    safeAlts: Object.freeze([]),
    ...drillKeys('reflex_trapped_rook'),
  }),
  Object.freeze({
    id: 'reflex_hanging_queen',
    type: 'reflex',
    track: 'blunder_radar',
    eloBand: 700,
    orientation: 'white',
    preFen: 'r1b2rk1/ppp2ppp/2np1q2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQ1RK1 b - - 0 8',
    opponentMove: Object.freeze({ from: 'f6', to: 'g5' }),
    fen: 'r1b2rk1/ppp2ppp/2np4/2b1p1q1/2B1P3/2NP1N2/PPP2PPP/R1BQ1RK1 w - - 1 9',
    targetSquare: 'g5',
    bestMoves: Object.freeze(['c1g5', 'f3g5']),
    safeAlts: Object.freeze([]),
    ...drillKeys('reflex_hanging_queen'),
  }),
  Object.freeze({
    id: 'reflex_back_rank_drop',
    type: 'reflex',
    track: 'blunder_radar',
    eloBand: 800,
    orientation: 'white',
    preFen: '3r2k1/5ppp/8/8/8/8/5PPP/4R1K1 b - - 0 1',
    opponentMove: Object.freeze({ from: 'd8', to: 'd3' }),
    fen: '6k1/5ppp/8/8/8/3r4/5PPP/4R1K1 w - - 1 2',
    targetSquare: 'e8',
    bestMoves: Object.freeze(['e1e8']),
    safeAlts: Object.freeze([]),
    ...drillKeys('reflex_back_rank_drop'),
  }),
  Object.freeze({
    id: 'reflex_free_knight',
    type: 'reflex',
    track: 'blunder_radar',
    eloBand: 650,
    orientation: 'white',
    preFen: 'r1bqk2r/ppp2ppp/2np1n2/2b1p3/2B1P3/2NP1N1P/PPP2PP1/R1BQ1RK1 b kq - 0 7',
    opponentMove: Object.freeze({ from: 'f6', to: 'g4' }),
    fen: 'r1bqk2r/ppp2ppp/2np4/2b1p3/2B1P1n1/2NP1N1P/PPP2PP1/R1BQ1RK1 w kq - 1 8',
    targetSquare: 'g4',
    bestMoves: Object.freeze(['h3g4']),
    safeAlts: Object.freeze([]),
    ...drillKeys('reflex_free_knight'),
  }),

  // ---- Two-Tier Opening Survival (10: 6 under_1000 + 4 1000_to_1400) ----
  // Tier 1: under_1000 — Anti-Chaos & Survival (6)
  Object.freeze({
    id: 'open_u1000_stop_wayward_e5',
    type: 'opening',
    track: 'opening_survival',
    tier: 'under_1000',
    eloBand: 650,
    orientation: 'black',
    preFen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq e6 0 2',
    opponentMove: Object.freeze({ from: 'd1', to: 'h5' }),
    fen: 'rnbqkbnr/pppp1ppp/8/4p2Q/4P3/8/PPPP1PPP/RNB1KBNR b KQkq - 1 2',
    bestMoves: Object.freeze(['b8c6']),
    safeAlts: Object.freeze(['d7d6', 'd8e7']),
    ...drillKeys('open_u1000_stop_wayward_e5'),
  }),
  Object.freeze({
    id: 'open_u1000_crush_scholars_mate',
    type: 'opening',
    track: 'opening_survival',
    tier: 'under_1000',
    eloBand: 750,
    orientation: 'black',
    preFen: 'r1bqkbnr/pppp1ppp/2n5/4p2Q/4P3/8/PPPP1PPP/RNB1KBNR w KQkq - 2 3',
    opponentMove: Object.freeze({ from: 'f1', to: 'c4' }),
    fen: 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3',
    bestMoves: Object.freeze(['g7g6']),
    safeAlts: Object.freeze(['d8e7', 'd8f6']),
    ...drillKeys('open_u1000_crush_scholars_mate'),
  }),
  Object.freeze({
    id: 'open_u1000_defend_fried_liver',
    type: 'opening',
    track: 'opening_survival',
    tier: 'under_1000',
    eloBand: 850,
    orientation: 'black',
    preFen: 'r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',
    opponentMove: Object.freeze({ from: 'f3', to: 'g5' }),
    fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p1N1/2B1P3/8/PPPP1PPP/RNBQK2R b KQkq - 5 4',
    bestMoves: Object.freeze(['d7d5']),
    safeAlts: Object.freeze([]),
    ...drillKeys('open_u1000_defend_fried_liver'),
  }),
  Object.freeze({
    id: 'open_u1000_punish_damiano',
    type: 'opening',
    track: 'opening_survival',
    tier: 'under_1000',
    eloBand: 750,
    orientation: 'white',
    preFen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2',
    opponentMove: Object.freeze({ from: 'f7', to: 'f6' }),
    fen: 'rnbqkbnr/pppp2pp/5p2/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 0 3',
    bestMoves: Object.freeze(['f3e5']),
    safeAlts: Object.freeze(['f1c4', 'd2d4']),
    ...drillKeys('open_u1000_punish_damiano'),
  }),
  Object.freeze({
    id: 'open_u1000_crush_englund',
    type: 'opening',
    track: 'opening_survival',
    tier: 'under_1000',
    eloBand: 850,
    orientation: 'white',
    preFen: 'rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b KQkq d3 0 1',
    opponentMove: Object.freeze({ from: 'e7', to: 'e5' }),
    fen: 'rnbqkbnr/pppp1ppp/8/4p3/3P4/8/PPP1PPPP/RNBQKBNR w KQkq e6 0 2',
    bestMoves: Object.freeze(['d4e5']),
    safeAlts: Object.freeze(['e2e3']),
    ...drillKeys('open_u1000_crush_englund'),
  }),
  Object.freeze({
    id: 'open_u1000_golden_castle',
    type: 'opening',
    track: 'opening_survival',
    tier: 'under_1000',
    eloBand: 700,
    orientation: 'white',
    preFen: 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3',
    opponentMove: Object.freeze({ from: 'f8', to: 'c5' }),
    fen: 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',
    bestMoves: Object.freeze(['e1g1']),
    safeAlts: Object.freeze(['c2c3', 'd2d3', 'b1c3']),
    ...drillKeys('open_u1000_golden_castle'),
  }),

  // Tier 2: 1000_to_1400 — Club Repertoire Builder (4)
  Object.freeze({
    id: 'open_1000_london_vs_c5',
    type: 'opening',
    track: 'opening_survival',
    tier: '1000_to_1400',
    eloBand: 1100,
    orientation: 'white',
    preFen: 'rnbqkb1r/ppp1pppp/5n2/3p4/3P1B2/4P3/PPP2PPP/RN1QKBNR b KQkq - 0 3',
    opponentMove: Object.freeze({ from: 'c7', to: 'c5' }),
    fen: 'rnbqkb1r/pp2pppp/5n2/2pp4/3P1B2/4P3/PPP2PPP/RN1QKBNR w KQkq c6 0 4',
    bestMoves: Object.freeze(['c2c3']),
    safeAlts: Object.freeze(['g1f3', 'b1d2']),
    ...drillKeys('open_1000_london_vs_c5'),
  }),
  Object.freeze({
    id: 'open_1000_london_vs_qb6',
    type: 'opening',
    track: 'opening_survival',
    tier: '1000_to_1400',
    eloBand: 1200,
    orientation: 'white',
    preFen: 'r1bqkbnr/pp2pppp/2n5/2pp4/3P1B2/2P1P3/PP3PPP/RN1QKBNR b KQkq - 0 4',
    opponentMove: Object.freeze({ from: 'd8', to: 'b6' }),
    fen: 'r1b1kbnr/pp2pppp/1qn5/2pp4/3P1B2/2P1P3/PP3PPP/RN1QKBNR w KQkq - 1 5',
    bestMoves: Object.freeze(['d1b3']),
    safeAlts: Object.freeze(['d1c2', 'd1c1']),
    ...drillKeys('open_1000_london_vs_qb6'),
  }),
  Object.freeze({
    id: 'open_1000_carokann_advance_bf5',
    type: 'opening',
    track: 'opening_survival',
    tier: '1000_to_1400',
    eloBand: 1050,
    orientation: 'black',
    preFen: 'rnbqkbnr/pp2pppp/2p5/3p4/3PP3/8/PPP2PPP/RNBQKBNR w KQkq d6 0 3',
    opponentMove: Object.freeze({ from: 'e4', to: 'e5' }),
    fen: 'rnbqkbnr/pp2pppp/2p5/3pP3/3P4/8/PPP2PPP/RNBQKBNR b KQkq - 0 3',
    bestMoves: Object.freeze(['c8f5']),
    safeAlts: Object.freeze(['c6c5']),
    ...drillKeys('open_1000_carokann_advance_bf5'),
  }),
  Object.freeze({
    id: 'open_1000_carokann_vs_hillbilly',
    type: 'opening',
    track: 'opening_survival',
    tier: '1000_to_1400',
    eloBand: 1100,
    orientation: 'black',
    preFen: 'rnbqkbnr/pp1ppppp/2p5/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',
    opponentMove: Object.freeze({ from: 'f1', to: 'c4' }),
    fen: 'rnbqkbnr/pp1ppppp/2p5/8/2B1P3/8/PPPP1PPP/RNBQK1NR b KQkq - 1 2',
    bestMoves: Object.freeze(['d7d5']),
    safeAlts: Object.freeze([]),
    ...drillKeys('open_1000_carokann_vs_hillbilly'),
  }),

  // ---- Essential Endgames (5) ----
  Object.freeze({
    id: 'endgame_ladder_mate',
    type: 'endgame',
    track: 'skills_lab',
    eloBand: 750,
    orientation: 'white',
    fen: '3k4/R7/8/8/8/8/8/1R4K1 w - - 0 1',
    bestMoves: Object.freeze(['b1b8']),
    safeAlts: Object.freeze([]),
    ...drillKeys('endgame_ladder_mate'),
  }),
  Object.freeze({
    id: 'endgame_pawn_promote',
    type: 'endgame',
    track: 'skills_lab',
    eloBand: 700,
    orientation: 'white',
    fen: 'k7/4P3/3K4/8/8/8/8/8 w - - 0 1',
    bestMoves: Object.freeze(['e7e8q']),
    safeAlts: Object.freeze(['e7e8r']),
    ...drillKeys('endgame_pawn_promote'),
  }),
  Object.freeze({
    id: 'endgame_kq_mate',
    type: 'endgame',
    track: 'skills_lab',
    eloBand: 650,
    orientation: 'white',
    fen: '4k3/8/4K3/8/8/8/Q7/8 w - - 0 1',
    bestMoves: Object.freeze(['a2a8']),
    safeAlts: Object.freeze([]),
    ...drillKeys('endgame_kq_mate'),
  }),
  Object.freeze({
    id: 'endgame_king_escort',
    type: 'endgame',
    track: 'skills_lab',
    eloBand: 850,
    orientation: 'white',
    fen: '4k3/8/8/4K3/4P3/8/8/8 w - - 0 1',
    bestMoves: Object.freeze(['e5f6', 'e5d6']),
    safeAlts: Object.freeze([]),
    ...drillKeys('endgame_king_escort'),
  }),
  Object.freeze({
    id: 'endgame_avoid_stalemate',
    type: 'endgame',
    track: 'skills_lab',
    eloBand: 800,
    orientation: 'white',
    fen: '7k/8/5K2/8/6Q1/8/8/8 w - - 0 1',
    bestMoves: Object.freeze(['g4g7']),
    safeAlts: Object.freeze([]),
    ...drillKeys('endgame_avoid_stalemate'),
  }),

  // ---- V1.6 Capablanca Mastery Pack (10: 4 Strategy, 3 Club Tactics/Prophylaxis, 3 Endgames) ----
  Object.freeze({
    id: 'capa_lazy_rook',
    type: 'cct',
    track: 'skills_lab',
    eloBand: 950,
    orientation: 'white',
    fen: 'r2q1rk1/ppp2ppp/2n1bn2/3p4/3P4/2NBPN2/PP3PPP/R2Q1RK1 w - - 4 10',
    bestMoves: Object.freeze(['a1c1']),
    safeAlts: Object.freeze(['f1e1', 'd1e2']),
    dangerArrow: Object.freeze({ from: 'a1', to: 'c1' }),
    ...drillKeys('capa_lazy_rook'),
  }),
  Object.freeze({
    id: 'capa_smart_queen_trade',
    type: 'cct',
    track: 'skills_lab',
    eloBand: 1000,
    orientation: 'white',
    fen: '6k1/pp3pp1/7p/4q3/8/8/PP2QPPP/3R2K1 w - - 0 25',
    bestMoves: Object.freeze(['e2e5']),
    safeAlts: Object.freeze([]),
    dangerArrow: Object.freeze({ from: 'e2', to: 'e5' }),
    ...drillKeys('capa_smart_queen_trade'),
  }),
  Object.freeze({
    id: 'capa_knight_outpost',
    type: 'cct',
    track: 'skills_lab',
    eloBand: 1050,
    orientation: 'white',
    fen: 'r2q1rk1/pp3ppp/3b1n2/8/4P3/2N2N2/PP2BPPP/R2Q1RK1 w - - 0 13',
    bestMoves: Object.freeze(['c3d5']),
    safeAlts: Object.freeze([]),
    dangerArrow: Object.freeze({ from: 'c3', to: 'd5' }),
    ...drillKeys('capa_knight_outpost'),
  }),
  Object.freeze({
    id: 'capa_seventh_rank',
    type: 'cct',
    track: 'skills_lab',
    eloBand: 1000,
    orientation: 'white',
    fen: '2r3k1/pp3ppp/4p3/8/8/5P2/PP4PP/3R2K1 w - - 0 22',
    bestMoves: Object.freeze(['d1d7']),
    safeAlts: Object.freeze([]),
    dangerArrow: Object.freeze({ from: 'd1', to: 'd7' }),
    ...drillKeys('capa_seventh_rank'),
  }),
  Object.freeze({
    id: 'capa_remove_defender',
    type: 'cct',
    track: 'blunder_radar',
    eloBand: 950,
    orientation: 'white',
    fen: '6k1/pp3ppp/2n5/1B2b3/8/7P/PP3PP1/4R1K1 w - - 0 24',
    bestMoves: Object.freeze(['b5c6']),
    safeAlts: Object.freeze([]),
    dangerArrow: Object.freeze({ from: 'b5', to: 'c6' }),
    ...drillKeys('capa_remove_defender'),
  }),
  Object.freeze({
    id: 'capa_zwischenzug',
    type: 'cct',
    track: 'blunder_radar',
    eloBand: 1150,
    orientation: 'white',
    fen: 'r4rk1/ppp2ppp/3q4/8/8/3B4/PPP2PPP/R2Q1RK1 w - - 0 16',
    bestMoves: Object.freeze(['d3h7']),
    safeAlts: Object.freeze([]),
    dangerArrow: Object.freeze({ from: 'd3', to: 'h7' }),
    ...drillKeys('capa_zwischenzug'),
  }),
  Object.freeze({
    id: 'capa_prophylaxis_luft',
    type: 'cct',
    track: 'blunder_radar',
    eloBand: 1100,
    orientation: 'white',
    fen: '3r2k1/p4ppp/8/8/8/8/5PPP/R5K1 w - - 0 28',
    bestMoves: Object.freeze(['h2h3']),
    safeAlts: Object.freeze(['g2g3', 'g1f1']),
    dangerArrow: Object.freeze({ from: 'h2', to: 'h3' }),
    ...drillKeys('capa_prophylaxis_luft'),
  }),
  Object.freeze({
    id: 'capa_rook_behind_pawn',
    type: 'endgame',
    track: 'skills_lab',
    eloBand: 1000,
    orientation: 'white',
    fen: '6k1/5ppp/8/P7/8/8/5PPP/3R2K1 w - - 0 35',
    bestMoves: Object.freeze(['d1a1']),
    safeAlts: Object.freeze([]),
    dangerArrow: Object.freeze({ from: 'd1', to: 'a1' }),
    ...drillKeys('capa_rook_behind_pawn'),
  }),
  Object.freeze({
    id: 'capa_rule_of_square',
    type: 'endgame',
    track: 'skills_lab',
    eloBand: 900,
    orientation: 'white',
    fen: '8/8/8/2K4p/8/8/8/6k1 w - - 0 50',
    bestMoves: Object.freeze(['c5d5']),
    safeAlts: Object.freeze(['c5d4']),
    dangerArrow: Object.freeze({ from: 'c5', to: 'd5' }),
    ...drillKeys('capa_rule_of_square'),
  }),
  Object.freeze({
    id: 'capa_opposition',
    type: 'endgame',
    track: 'skills_lab',
    eloBand: 1050,
    orientation: 'white',
    fen: '8/3k4/8/8/3K4/3P4/8/8 w - - 0 45',
    bestMoves: Object.freeze(['d4d5']),
    safeAlts: Object.freeze(['d4e5', 'd4c5']),
    dangerArrow: Object.freeze({ from: 'd4', to: 'd5' }),
    ...drillKeys('capa_opposition'),
  }),

  // =========================================================================
  // V2.0 WAVE 2 — BLACK-SIDE TACTICS, REFLEX & ENDGAMES (+10 DRILLS -> 48)
  // =========================================================================

  Object.freeze({
    id: 'black_cct_knight_fork',
    type: 'cct',
    track: 'blunder_radar',
    eloBand: 800,
    orientation: 'black',
    fen: '5rk1/pp3ppp/8/8/1n6/4Q3/PP3PPP/R3K3 b - - 0 18',
    bestMoves: Object.freeze(['b4c2']),
    safeAlts: Object.freeze([]),
    dangerArrow: Object.freeze({ from: 'b4', to: 'c2' }),
    ...drillKeys('black_cct_knight_fork'),
  }),

  Object.freeze({
    id: 'black_cct_pin_win',
    type: 'cct',
    track: 'blunder_radar',
    eloBand: 900,
    orientation: 'black',
    fen: '4rbk1/p4ppp/1p6/8/8/8/PPP2QPP/R5K1 b - - 0 20',
    bestMoves: Object.freeze(['f8c5']),
    safeAlts: Object.freeze([]),
    dangerArrow: Object.freeze({ from: 'f8', to: 'c5' }),
    ...drillKeys('black_cct_pin_win'),
  }),

  Object.freeze({
    id: 'black_cct_back_rank',
    type: 'cct',
    track: 'blunder_radar',
    eloBand: 850,
    orientation: 'black',
    fen: '3r2k1/1R3ppp/8/2Q5/8/8/5PPP/6K1 b - - 0 26',
    bestMoves: Object.freeze(['d8d1']),
    safeAlts: Object.freeze([]),
    dangerArrow: Object.freeze({ from: 'd8', to: 'd1' }),
    ...drillKeys('black_cct_back_rank'),
  }),

  Object.freeze({
    id: 'black_cct_skewer_rook',
    type: 'cct',
    track: 'blunder_radar',
    eloBand: 1050,
    orientation: 'black',
    fen: '6k1/p2b1p1p/6p1/8/4K3/8/P5PP/1R6 b - - 0 30',
    bestMoves: Object.freeze(['d7f5']),
    safeAlts: Object.freeze([]),
    dangerArrow: Object.freeze({ from: 'd7', to: 'f5' }),
    ...drillKeys('black_cct_skewer_rook'),
  }),

  Object.freeze({
    id: 'black_reflex_free_queen',
    type: 'reflex',
    track: 'blunder_radar',
    eloBand: 700,
    orientation: 'black',
    preFen: 'r1bqk2r/ppp2ppp/2np1n2/2b1p3/2B1P3/2NP4/PPP2PPP/R1BQK1NR w KQkq - 2 6',
    opponentMove: Object.freeze({ from: 'd1', to: 'h5' }),
    fen: 'r1bqk2r/ppp2ppp/2np1n2/2b1p2Q/2B1P3/2NP4/PPP2PPP/R1B1K1NR b KQkq - 3 6',
    targetSquare: 'h5',
    bestMoves: Object.freeze(['f6h5']),
    safeAlts: Object.freeze([]),
    dangerArrow: Object.freeze({ from: 'f6', to: 'h5' }),
    ...drillKeys('black_reflex_free_queen'),
  }),

  Object.freeze({
    id: 'black_reflex_free_knight',
    type: 'reflex',
    track: 'blunder_radar',
    eloBand: 800,
    orientation: 'black',
    preFen: 'r1bq1rk1/ppp2pp1/2np1n1p/2b1p3/2B1P3/2NPBN2/PPP2PPP/R2Q1RK1 w - - 2 8',
    opponentMove: Object.freeze({ from: 'f3', to: 'g5' }),
    fen: 'r1bq1rk1/ppp2pp1/2np1n1p/2b1p1N1/2B1P3/2NPB3/PPP2PPP/R2Q1RK1 b - - 3 8',
    targetSquare: 'g5',
    bestMoves: Object.freeze(['h6g5']),
    safeAlts: Object.freeze([]),
    dangerArrow: Object.freeze({ from: 'h6', to: 'g5' }),
    ...drillKeys('black_reflex_free_knight'),
  }),

  Object.freeze({
    id: 'black_reflex_mate_threat',
    type: 'reflex',
    track: 'blunder_radar',
    eloBand: 950,
    orientation: 'black',
    preFen: 'r2q1rk1/ppp2ppp/2np4/4p3/4P3/3P1Q2/PPP2P1P/R5RK w - - 2 14',
    opponentMove: Object.freeze({ from: 'f3', to: 'g4' }),
    fen: 'r2q1rk1/ppp2ppp/2np4/4p3/4P1Q1/3P4/PPP2P1P/R5RK b - - 3 14',
    targetSquare: 'g4',
    bestMoves: Object.freeze(['g7g6']),
    safeAlts: Object.freeze(['d8f6']),
    dangerArrow: Object.freeze({ from: 'g4', to: 'g7' }),
    ...drillKeys('black_reflex_mate_threat'),
  }),

  Object.freeze({
    id: 'black_endgame_promote_race',
    type: 'endgame',
    track: 'skills_lab',
    eloBand: 850,
    orientation: 'black',
    fen: '8/8/8/7P/8/8/1pk1K3/8 b - - 0 45',
    bestMoves: Object.freeze(['b2b1q']),
    safeAlts: Object.freeze([]),
    dangerArrow: Object.freeze({ from: 'b2', to: 'b1' }),
    ...drillKeys('black_endgame_promote_race'),
  }),

  Object.freeze({
    id: 'black_endgame_king_active',
    type: 'endgame',
    track: 'skills_lab',
    eloBand: 1000,
    orientation: 'black',
    fen: '8/8/3p4/3k4/8/8/3K4/8 b - - 0 45',
    bestMoves: Object.freeze(['d5d4']),
    safeAlts: Object.freeze(['d5c4', 'd5e4']),
    dangerArrow: Object.freeze({ from: 'd5', to: 'd4' }),
    ...drillKeys('black_endgame_king_active'),
  }),

  Object.freeze({
    id: 'black_endgame_rook_cut',
    type: 'endgame',
    track: 'skills_lab',
    eloBand: 1150,
    orientation: 'black',
    fen: '3r4/5pkp/6p1/8/p7/6P1/5PKP/1R6 b - - 0 35',
    bestMoves: Object.freeze(['d8a8']),
    safeAlts: Object.freeze([]),
    dangerArrow: Object.freeze({ from: 'd8', to: 'a8' }),
    ...drillKeys('black_endgame_rook_cut'),
  }),

  // =========================================================================
  // V3.3 — BLITZ 5-MIN MIDDLEGAME STRATEGY LAB (+6 DRILLS -> 54)
  // =========================================================================

  Object.freeze({
    id: 'mid_london_ne5_plan',
    type: 'cct',
    track: 'skills_lab',
    eloBand: 800,
    orientation: 'white',
    fen: 'r2q1rk1/pb3ppp/1pnbpn2/2pp4/3P4/2PBPNB1/PP1N1PPP/R2Q1RK1 w - - 2 10',
    bestMoves: Object.freeze(['f3e5']),
    safeAlts: Object.freeze(['d1e2', 'f1e1']),
    dangerArrow: Object.freeze({ from: 'f3', to: 'e5' }),
    ...drillKeys('mid_london_ne5_plan'),
  }),

  Object.freeze({
    id: 'mid_castle_before_attack',
    type: 'cct',
    track: 'skills_lab',
    eloBand: 700,
    orientation: 'white',
    fen: 'r1bqr1k1/pp3ppp/2nbpn2/3p4/3P4/2PB1NB1/PP1N1PPP/R2QK2R w KQ - 2 10',
    bestMoves: Object.freeze(['e1g1']),
    safeAlts: Object.freeze(['d3e2']),
    dangerArrow: Object.freeze({ from: 'e1', to: 'g1' }),
    ...drillKeys('mid_castle_before_attack'),
  }),

  Object.freeze({
    id: 'mid_connect_rooks_open_file',
    type: 'cct',
    track: 'skills_lab',
    eloBand: 850,
    orientation: 'white',
    fen: 'r4rk1/pp2qppp/2n1bn2/2p1p1B1/2B1P3/2P2N2/PP2QPPP/R3R1K1 w - - 2 14',
    bestMoves: Object.freeze(['a1d1']),
    safeAlts: Object.freeze(['c4e6', 'h2h3']),
    dangerArrow: Object.freeze({ from: 'a1', to: 'd1' }),
    ...drillKeys('mid_connect_rooks_open_file'),
  }),

  Object.freeze({
    id: 'mid_carokann_c5_break',
    type: 'cct',
    track: 'skills_lab',
    eloBand: 900,
    orientation: 'black',
    fen: 'r2q1rk1/pp1nbppp/2p1p1n1/3pPb2/3P4/2P2N2/PP2BPPP/R1BQRNK1 b - - 4 10',
    bestMoves: Object.freeze(['c6c5']),
    safeAlts: Object.freeze(['a8c8', 'f7f6']),
    dangerArrow: Object.freeze({ from: 'c6', to: 'c5' }),
    ...drillKeys('mid_carokann_c5_break'),
  }),

  Object.freeze({
    id: 'mid_carokann_trade_bad_bishop',
    type: 'cct',
    track: 'skills_lab',
    eloBand: 1250,
    orientation: 'black',
    fen: 'r2q1rk1/1p1bbppp/p3pn2/3p4/3P4/P1PBBN2/1PQ2PPP/R3R1K1 b - - 0 14',
    bestMoves: Object.freeze(['d7b5']),
    safeAlts: Object.freeze(['a8c8', 'h7h6']),
    dangerArrow: Object.freeze({ from: 'd7', to: 'b5' }),
    ...drillKeys('mid_carokann_trade_bad_bishop'),
  }),

  Object.freeze({
    id: 'mid_spot_queen_mate_blitz',
    type: 'cct',
    track: 'skills_lab',
    eloBand: 750,
    orientation: 'white',
    fen: 'r4rk1/ppq1bppp/2n1p3/2pn4/3PQ3/2PB1N2/PP3PPP/R1B2RK1 w - - 0 14',
    bestMoves: Object.freeze(['e4h7']),
    safeAlts: Object.freeze([]),
    dangerArrow: Object.freeze({ from: 'e4', to: 'h7' }),
    ...drillKeys('mid_spot_queen_mate_blitz'),
  }),

  // =========================================================================
  // V3.5 — 600–950 ELO CLUTTERED-MIDDLEGAME SURVIVAL PACK (+12 DRILLS -> 66)
  // =========================================================================

  Object.freeze({
    id: 'blitz_m1_london_qf6',
    type: 'cct',
    track: 'blunder_radar',
    eloBand: 650,
    orientation: 'white',
    fen: '5r2/1bq1Npkp/1p2p1p1/2ppP1B1/8/2PB1Q2/PP3PPP/4R1K1 w - - 2 18',
    bestMoves: Object.freeze(['f3f6']),
    safeAlts: Object.freeze([]),
    dangerArrow: Object.freeze({ from: 'f3', to: 'f6' }),
    ...drillKeys('blitz_m1_london_qf6'),
  }),

  Object.freeze({
    id: 'blitz_m1_back_rank_clutter',
    type: 'cct',
    track: 'blunder_radar',
    eloBand: 700,
    orientation: 'white',
    fen: '6k1/1b3ppp/pn1p4/q1p5/2r5/1B1Q1N2/Pr3PPP/4RRK1 w - - 2 19',
    bestMoves: Object.freeze(['e1e8']),
    safeAlts: Object.freeze([]),
    dangerArrow: Object.freeze({ from: 'e1', to: 'e8' }),
    ...drillKeys('blitz_m1_back_rank_clutter'),
  }),

  Object.freeze({
    id: 'blitz_m1_black_qg2',
    type: 'cct',
    track: 'blunder_radar',
    eloBand: 750,
    orientation: 'black',
    fen: '5rk1/1b2bppp/1p1pp3/4N1q1/Q1PP4/2NB4/1P3PPP/4R1K1 b - - 2 18',
    bestMoves: Object.freeze(['g5g2']),
    safeAlts: Object.freeze([]),
    dangerArrow: Object.freeze({ from: 'g5', to: 'g2' }),
    ...drillKeys('blitz_m1_black_qg2'),
  }),

  Object.freeze({
    id: 'blitz_m1_black_back_rank',
    type: 'cct',
    track: 'blunder_radar',
    eloBand: 800,
    orientation: 'black',
    fen: '2r1r1k1/1R3ppp/1pp2n2/q2p4/N2P1B2/1QR5/PPP2PPP/6K1 b - - 2 18',
    bestMoves: Object.freeze(['e8e1']),
    safeAlts: Object.freeze([]),
    dangerArrow: Object.freeze({ from: 'e8', to: 'e1' }),
    ...drillKeys('blitz_m1_black_back_rank'),
  }),

  Object.freeze({
    id: 'blitz_hang_free_queen',
    type: 'cct',
    track: 'blunder_radar',
    eloBand: 650,
    orientation: 'white',
    fen: '5rk1/1p2bppp/2n5/2ppP3/3P1q2/2PB1N2/1P2QPPP/2B2RK1 w - - 2 16',
    bestMoves: Object.freeze(['c1f4']),
    safeAlts: Object.freeze([]),
    dangerArrow: Object.freeze({ from: 'c1', to: 'f4' }),
    ...drillKeys('blitz_hang_free_queen'),
  }),

  Object.freeze({
    id: 'blitz_hang_free_knight',
    type: 'cct',
    track: 'blunder_radar',
    eloBand: 750,
    orientation: 'white',
    fen: '4r1k1/1pq1bppp/2p2n2/8/2BnP3/2N2N2/1PP1QPPP/5RK1 w - - 2 16',
    bestMoves: Object.freeze(['f3d4']),
    safeAlts: Object.freeze([]),
    dangerArrow: Object.freeze({ from: 'f3', to: 'd4' }),
    ...drillKeys('blitz_hang_free_knight'),
  }),

  Object.freeze({
    id: 'blitz_hang_black_free_rook',
    type: 'cct',
    track: 'blunder_radar',
    eloBand: 800,
    orientation: 'black',
    fen: 'r4rk1/pp1b1ppp/2n2q2/8/8/1B1QBN2/P1PN1PPP/R3K2R b KQ - 2 14',
    bestMoves: Object.freeze(['f6a1']),
    safeAlts: Object.freeze([]),
    dangerArrow: Object.freeze({ from: 'f6', to: 'a1' }),
    ...drillKeys('blitz_hang_black_free_rook'),
  }),

  Object.freeze({
    id: 'blitz_hang_black_free_bishop',
    type: 'cct',
    track: 'blunder_radar',
    eloBand: 850,
    orientation: 'black',
    fen: '5rk1/1p2bppp/2nppn2/q5B1/3P4/2PB4/1P1NQPPP/4R1K1 b - - 2 16',
    bestMoves: Object.freeze(['a5g5']),
    safeAlts: Object.freeze([]),
    dangerArrow: Object.freeze({ from: 'a5', to: 'g5' }),
    ...drillKeys('blitz_hang_black_free_bishop'),
  }),

  Object.freeze({
    id: 'blitz_save_queen_attack',
    type: 'cct',
    track: 'blunder_radar',
    eloBand: 700,
    orientation: 'white',
    fen: '5rk1/1b1nqppp/3ppn2/1pb5/3QPB2/2N5/1PP1BPPP/4R1K1 w - - 2 16',
    bestMoves: Object.freeze(['d4d3']),
    safeAlts: Object.freeze(['d4d2', 'd4d1']),
    dangerArrow: Object.freeze({ from: 'c5', to: 'd4' }),
    ...drillKeys('blitz_save_queen_attack'),
  }),

  Object.freeze({
    id: 'blitz_stop_enemy_mate_w',
    type: 'cct',
    track: 'blunder_radar',
    eloBand: 800,
    orientation: 'white',
    fen: '5rk1/1bpn1ppp/1p1bp3/8/2P1P2q/2NB4/1PQ2PPP/5RK1 w - - 2 16',
    bestMoves: Object.freeze(['g2g3']),
    safeAlts: Object.freeze(['h2h3']),
    dangerArrow: Object.freeze({ from: 'h4', to: 'h2' }),
    ...drillKeys('blitz_stop_enemy_mate_w'),
  }),

  Object.freeze({
    id: 'blitz_save_black_knight',
    type: 'cct',
    track: 'blunder_radar',
    eloBand: 850,
    orientation: 'black',
    fen: '4r1k1/ppq1bppp/2p2n2/4P3/3P4/7P/PP1NBPP1/2BQR1K1 b - - 0 15',
    bestMoves: Object.freeze(['f6d5']),
    safeAlts: Object.freeze(['f6d7']),
    dangerArrow: Object.freeze({ from: 'e5', to: 'f6' }),
    ...drillKeys('blitz_save_black_knight'),
  }),

  Object.freeze({
    id: 'blitz_stop_enemy_mate_b',
    type: 'cct',
    track: 'blunder_radar',
    eloBand: 900,
    orientation: 'black',
    fen: '5rk1/pp1nbppp/2p1p3/3p4/3PQ3/2PB1N2/PP3PPP/2B2RK1 b - - 2 14',
    bestMoves: Object.freeze(['d7f6']),
    safeAlts: Object.freeze(['g7g6', 'f7f5']),
    dangerArrow: Object.freeze({ from: 'e4', to: 'h7' }),
    ...drillKeys('blitz_stop_enemy_mate_b'),
  }),
]);

export const TRACK_TYPE_MAP = Object.freeze({
  blunder_radar: Object.freeze(['cct', 'reflex']),
  opening_survival: Object.freeze(['opening']),
  skills_lab: Object.freeze(['endgame']),
});

function resolveOpeningTierFilter(openingTier) {
  return typeof openingTier === 'string' && OPENING_TIERS.includes(openingTier) ? openingTier : null;
}

/**
 * Return all starter drills matching a step type (`'cct' | 'reflex' | 'opening' | 'endgame'`).
 * When `openingTier` is provided, `opening` drills filter cleanly to that tier.
 *
 * @param {'cct' | 'reflex' | 'opening' | 'endgame'} type
 * @param {{ openingTier?: 'under_1000' | '1000_to_1400' | null }} [options]
 */
export function getDrillsByType(type, { openingTier } = {}) {
  const tierFilter = resolveOpeningTierFilter(openingTier);
  return MVP_DRILLS.filter((drill) => {
    if (drill.type !== type) return false;
    if (type === 'opening' && tierFilter) {
      return drill.tier === tierFilter;
    }
    return true;
  });
}

/**
 * Return all starter drills belonging to a Train Hub track
 * (`'blunder_radar' | 'opening_survival' | 'skills_lab'`).
 * When `openingTier` is provided, `opening` drills filter cleanly to that tier.
 *
 * @param {'blunder_radar' | 'opening_survival' | 'skills_lab'} trackId
 * @param {{ openingTier?: 'under_1000' | '1000_to_1400' | null }} [options]
 */
export function getDrillsByTrack(trackId, { openingTier } = {}) {
  const allowedTypes = TRACK_TYPE_MAP[trackId];
  if (!allowedTypes) return [];
  const tierFilter = resolveOpeningTierFilter(openingTier);
  return MVP_DRILLS.filter((drill) => {
    if (drill.track ? drill.track !== trackId : !allowedTypes.includes(drill.type)) {
      return false;
    }
    if (drill.type === 'opening' && tierFilter) {
      return drill.tier === tierFilter;
    }
    return true;
  });
}

/**
 * Look up a single starter drill by ID.
 *
 * @param {string} id
 */
export function getDrillById(id) {
  return MVP_DRILLS.find((drill) => drill.id === id) || null;
}

/**
 * Return starter drill pools grouped by step type, ready for `createDailySession()`.
 * When `openingTier` is provided, the `opening` pool filters cleanly to that tier.
 *
 * @param {{ openingTier?: 'under_1000' | '1000_to_1400' | null }} [options]
 */
export function getStarterDrillPools({ openingTier } = {}) {
  return {
    cct: getDrillsByType('cct'),
    reflex: getDrillsByType('reflex'),
    opening: getDrillsByType('opening', { openingTier }),
    endgame: getDrillsByType('endgame'),
  };
}

export default MVP_DRILLS;
