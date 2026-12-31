import test from 'node:test';
import assert from 'node:assert/strict';

import {
  INITIAL_FEN,
  createBoardController,
  parseFen,
  generateLegalMoves,
} from '../src/chess/boardController.js';
import {
  quiesce,
  evaluatePlayerMoveDelta,
  moveToSan,
  computeMaterialSummary,
  findKingCheckSquare,
} from '../src/chess/sparringBot.js';
import {
  scanGamesForBlunders,
  summarizeBlunderScan,
  classifyBlunderType,
} from '../src/chess/blunderScanner.js';

test('quiesce resolves recaptures so equal trades are NOT false-flagged as blunders', () => {
  // Position: White Ke1, Qd1, Nf3; Black Ke8, Nd4, Pe5, Pf7, Pg7, Ph7 (no Black Queen on d8).
  // After 1. Nxd4 (f3d4), Black recaptures 1...exd4 (e5d4), and White recaptures 2. Qxd4 (d1d4).
  // Without quiescence, depth-1 search after Nxd4 stops right after ...exd4 and thinks White lost a piece!
  const tradeFenBefore = '4k3/5ppp/8/4p3/3n4/5N2/5PPP/3QK3 w - - 0 1';
  const ctrl = createBoardController({ fen: tradeFenBefore });
  const captureRes = ctrl.makeMove('f3d4');
  assert.equal(captureRes.ok, true);

  const delta = evaluatePlayerMoveDelta(tradeFenBefore, captureRes.fen, 'white');
  assert.equal(
    delta.isBlunder,
    false,
    `Winning/equal trade Nxd4 -> exd4 -> Qxd4 must NOT be false-flagged as a blunder (dropCp=${delta.dropCp})`
  );

  // Also test quiesce() directly accepting a boardController instance:
  // After 1. Nxd4 exd4 (White to move, White Queen recaptures on d4 cleanly)
  const ctrlAfterRecapture = createBoardController({ fen: captureRes.fen });
  assert.equal(ctrlAfterRecapture.makeMove('e5d4').ok, true);
  const qScore = quiesce(ctrlAfterRecapture, -Infinity, Infinity, 3);
  assert.ok(
    qScore > 600,
    `quiesce() must see Qxd4 recapture giving White a decisive advantage (got ${qScore})`
  );
});

test('moveToSan produces crisp SAN for pushes, pieces, captures, disambiguation, castling, promotions, checks, and mates', () => {
  // Pawn push & Knight move
  assert.equal(moveToSan(INITIAL_FEN, 'e2e4'), 'e4');
  assert.equal(moveToSan(INITIAL_FEN, { from: 'g1', to: 'f3' }), 'Nf3');

  // Pawn capture (exd5)
  const scandinavianFen = 'rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq d6 0 2';
  assert.equal(moveToSan(scandinavianFen, 'e4d5'), 'exd5');

  // File disambiguation (Nbd2)
  const knightDisambigFen = '4k3/8/8/8/8/5N2/8/1N2K3 w - - 0 1';
  assert.equal(moveToSan(knightDisambigFen, 'b1d2'), 'Nbd2');
  assert.equal(moveToSan(knightDisambigFen, 'f3d2'), 'Nfd2');

  // Rank disambiguation (R1e2)
  const rookDisambigFen = '4R3/7k/8/8/8/8/8/4R2K w - - 0 1';
  assert.equal(moveToSan(rookDisambigFen, 'e1e2'), 'R1e2');

  // Kingside & Queenside castling
  const castleFen = 'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1';
  assert.equal(moveToSan(castleFen, 'e1g1'), 'O-O');
  assert.equal(moveToSan(castleFen, 'e1c1'), 'O-O-O');

  // Promotion with check (e8=Q+)
  const promoCheckFen = '7k/4P3/8/8/8/8/8/4K3 w - - 0 1';
  assert.equal(moveToSan(promoCheckFen, 'e7e8q'), 'e8=Q+');

  // Checkmate (Qh7#)
  const mateFen = '5rk1/5p2/5N2/8/8/8/7Q/4K3 w - - 0 1';
  assert.equal(moveToSan(mateFen, 'h2h7'), 'Qh7#');

  // Illegal move returns empty string
  assert.equal(moveToSan(INITIAL_FEN, 'e1e5'), '');
});

test('computeMaterialSummary computes captured pieces and materialDiff from either perspective', () => {
  const startSummary = computeMaterialSummary(INITIAL_FEN, 'white');
  assert.deepEqual(startSummary.capturedByPlayer, []);
  assert.deepEqual(startSummary.capturedByBot, []);
  assert.equal(startSummary.materialDiff, 0);

  // Black is missing Queen + 1 Pawn; White is missing 1 Knight (b1)
  // White material = 39 - 3 = 36; Black material = 39 - 10 = 29 -> White +7
  const midFen = 'rnb1kbnr/ppppppp1/8/8/8/8/PPPPPPPP/R1BQKBNR w KQkq - 0 1';
  const asWhite = computeMaterialSummary(midFen, 'white');
  assert.deepEqual(asWhite.capturedByPlayer, ['q', 'p']);
  assert.deepEqual(asWhite.capturedByBot, ['n']);
  assert.equal(asWhite.materialDiff, 7);

  const asBlack = computeMaterialSummary(midFen, 'black');
  assert.deepEqual(asBlack.capturedByPlayer, ['n']);
  assert.deepEqual(asBlack.capturedByBot, ['q', 'p']);
  assert.equal(asBlack.materialDiff, -7);
});

test('findKingCheckSquare returns the checked King square or null when safe', () => {
  assert.equal(findKingCheckSquare(INITIAL_FEN), null);

  // Black King on e8 checked by White Rook on e1
  const blackInCheckFen = '4k3/8/8/8/8/8/8/4R2K b - - 0 1';
  assert.equal(findKingCheckSquare(blackInCheckFen), 'e8');

  // White King on e1 checked by Black Queen on e4
  const whiteInCheckFen = '4k3/8/8/8/4q3/8/8/4K3 w - - 0 1';
  assert.equal(findKingCheckSquare(whiteInCheckFen), 'e1');
});

test('scanGamesForBlunders detects a real hanging-Queen blunder in a Chess.com Rapid PGN and formats queue entries', () => {
  // Clean 4-move opening, then on Move 5 White hangs the Queen with 5. Qg4?? (Black plays 5...Nxg4!)
  const hangingQueenPgn = [
    '[Event "Live Chess"]',
    '[Site "Chess.com"]',
    '[White "acorn_hero"]',
    '[Black "KnightCrusher"]',
    '[ECO "C50"]',
    '[ECOUrl "https://www.chess.com/openings/Italian-Game-Two-Knights-Defense"]',
    '[Result "0-1"]',
    '',
    '1. e4 e5 2. Nc3 Nc6 3. Bc4 Nf6 4. d3 Bc5 5. Qg4 Nxg4 6. Nf3 O-O 0-1',
  ].join('\n');

  // Bullet game should be ignored by Rapid/Blitz filter
  const bulletGame = {
    url: 'https://www.chess.com/game/live/999999',
    time_class: 'bullet',
    end_time: 1700000500,
    white: { username: 'acorn_hero', result: 'resigned' },
    black: { username: 'SpeedyBot', result: 'win' },
    eco: 'https://www.chess.com/openings/Italian-Game',
    pgn: hangingQueenPgn,
  };

  const rapidGame = {
    url: 'https://www.chess.com/game/live/123456789',
    time_class: 'rapid',
    end_time: 1700000200,
    white: { username: 'acorn_hero', result: 'resigned' },
    black: { username: 'KnightCrusher', result: 'win' },
    eco: 'https://www.chess.com/openings/Italian-Game-Two-Knights-Defense',
    pgn: hangingQueenPgn,
  };

  const progressEvents = [];
  const blunders = scanGamesForBlunders('Acorn_Hero', [bulletGame, rapidGame], {
    maxGames: 8,
    maxBlunders: 6,
    dropThresholdCp: 260,
    onProgress: (p) => progressEvents.push(p),
  });

  assert.deepEqual(progressEvents, [{ current: 1, total: 1 }]);
  assert.ok(blunders.length >= 1, 'Expected at least 1 blunder detected from hanging Queen on move 5');

  const queenBlunder = blunders.find((b) => b.meta && b.meta.moveNum === 5);
  assert.ok(queenBlunder, 'Expected move 5 Qg4?? blunder to be detected');
  assert.equal(queenBlunder.id, 'chesscom_123456789_m5');
  assert.equal(queenBlunder.source, 'chesscom');
  assert.equal(queenBlunder.type, 'cct');
  assert.equal(queenBlunder.orientation, 'white');
  assert.equal(queenBlunder.wrongMove, 'd1g4');
  assert.ok(Array.isArray(queenBlunder.bestMoves) && queenBlunder.bestMoves.length === 1);
  assert.notEqual(queenBlunder.bestMoves[0], 'd1g4');
  assert.ok(queenBlunder.preFen && queenBlunder.opponentMove);
  assert.deepEqual(queenBlunder.opponentMove, { from: 'f8', to: 'c5' });

  // Verify best move is legal in blunder FEN
  const legalUcis = new Set(generateLegalMoves(parseFen(queenBlunder.fen)).map((m) => m.uci));
  assert.ok(legalUcis.has(queenBlunder.bestMoves[0]), 'Suggested bestMove must be legal');

  // Verify i18n keys & metadata
  assert.equal(queenBlunder.titleKey, 'chesscom.blunder_title');
  assert.equal(queenBlunder.promptKey, 'chesscom.blunder_prompt');
  assert.equal(queenBlunder.hintKey, 'chesscom.blunder_hint');
  assert.equal(queenBlunder.explainBestKey, 'chesscom.blunder_explain_best');
  assert.equal(queenBlunder.explainBlunderKey, 'chesscom.blunder_explain_blunder');
  assert.equal(queenBlunder.meta.opponent, 'KnightCrusher');
  assert.equal(queenBlunder.meta.moveNum, 5);
  assert.equal(queenBlunder.meta.playedSan, 'Qg4');
  assert.ok(typeof queenBlunder.meta.bestSan === 'string' && queenBlunder.meta.bestSan.length >= 2);
  assert.ok(queenBlunder.meta.dropCp >= 700, `Dropping a Queen should have dropCp >= 700 (got ${queenBlunder.meta.dropCp})`);
  assert.equal(queenBlunder.meta.blunderType, 'hanging_piece');
  assert.equal(queenBlunder.meta.gameId, '123456789');
  assert.ok(queenBlunder.meta.openingName.includes('Italian Game'));

  // Moves after losing the Queen (already < -600cp) must NOT produce noisy follow-up blunders
  assert.equal(
    blunders.some((b) => b.meta.moveNum >= 6),
    false,
    'Should skip positions that were already completely lost (< -600cp)'
  );
});

test('classifyBlunderType and summarizeBlunderScan categorize missed_mate, hanging_piece, and tactical_drop motifs', () => {
  assert.equal(classifyBlunderType(15000), 'missed_mate');
  assert.equal(classifyBlunderType(10000), 'missed_mate');
  assert.equal(classifyBlunderType(9999), 'hanging_piece');
  assert.equal(classifyBlunderType(400), 'hanging_piece');
  assert.equal(classifyBlunderType(399), 'tactical_drop');
  assert.equal(classifyBlunderType(260), 'tactical_drop');

  assert.deepEqual(summarizeBlunderScan([]), {
    total: 0,
    missedMates: 0,
    hangingPieces: 0,
    tacticalDrops: 0,
  });

  const sample = [
    { id: 'b1', meta: { dropCp: 19900, blunderType: 'missed_mate' } },
    { id: 'b2', meta: { dropCp: 890, blunderType: 'hanging_piece' } },
    { id: 'b3', meta: { dropCp: 450, blunderType: 'hanging_piece' } },
    { id: 'b4', meta: { dropCp: 310, blunderType: 'tactical_drop' } },
    // Fallback classification when blunderType is omitted
    { id: 'b5', meta: { dropCp: 12000 } },
  ];

  assert.deepEqual(summarizeBlunderScan(sample), {
    total: 5,
    missedMates: 2,
    hangingPieces: 2,
    tacticalDrops: 1,
  });
});
