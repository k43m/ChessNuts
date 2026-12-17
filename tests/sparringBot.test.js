import test from 'node:test';
import assert from 'node:assert/strict';

import {
  INITIAL_FEN,
  createBoardController,
  generateLegalMoves,
  parseFen,
} from '../src/chess/boardController.js';
import {
  SPARRING_LEVELS,
  evaluatePosition,
  pickBotMove,
  evaluatePlayerMoveDelta,
  getLineEndingFen,
} from '../src/chess/sparringBot.js';
import { OPENING_LIBRARY } from '../src/data/openingLibrary.js';
import { buildBlindOpeningQuizDrills } from '../src/app.js';

function createDeterministicRandom(seed = 42) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

test('SPARRING_LEVELS exports the 3 calibrated Elo tiers', () => {
  assert.deepEqual(SPARRING_LEVELS, ['acorn_750', 'squirrel_1050', 'oak_1350']);
});

test('evaluatePosition returns symmetric 0 for starting position and positive for White extra Queen', () => {
  assert.equal(evaluatePosition(INITIAL_FEN), 0);
  // White has an extra Queen on d1 vs bare Black king + pawns
  const whiteAheadFen = 'rnb1kbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  assert.ok(evaluatePosition(whiteAheadFen) > 800, 'Extra White queen should evaluate > +800cp');
  const blackAheadFen = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNB1KBNR w KQkq - 0 1';
  assert.ok(evaluatePosition(blackAheadFen) < -800, 'Extra Black queen should evaluate < -800cp');
});

test('pickBotMove returns legal moves across all 3 levels and stays fast', () => {
  const fens = [
    INITIAL_FEN,
    'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3',
    'r1bq1rk1/ppp2ppp/2np1n2/2b1p3/2B1P3/2PP1N2/PP3PPP/RNBQ1RK1 w - - 0 6',
  ];

  for (const level of SPARRING_LEVELS) {
    for (const fen of fens) {
      const legalUcis = new Set(generateLegalMoves(fen).map((m) => m.uci));
      const t0 = performance.now();
      const move = pickBotMove(fen, level, { random: createDeterministicRandom(7) });
      const elapsedMs = performance.now() - t0;

      assert.ok(move, `Expected a move for level=${level} on ${fen}`);
      assert.ok(legalUcis.has(move.uci), `Bot move ${move.uci} must be legal (${level})`);
      assert.equal(typeof move.from, 'string');
      assert.equal(typeof move.to, 'string');
      assert.equal(typeof move.evalCp, 'number');
      assert.ok(
        elapsedMs < 150,
        `pickBotMove(${level}) took ${elapsedMs.toFixed(1)}ms, expected fast execution`
      );
    }
  }
});

test('pickBotMove at oak_1350 captures an undefended hanging Queen', () => {
  // White Queen hangs on e5, Black Knight on c6 can capture Nxe5!
  const fen = 'r1bqkbnr/pppp1ppp/2n5/4Q3/4P3/8/PPPP1PPP/RNB1KBNR b KQkq - 0 3';
  const move = pickBotMove(fen, 'oak_1350', { random: createDeterministicRandom(1) });
  assert.ok(move, 'Expected bot move');
  assert.equal(move.to, 'e5', `oak_1350 must capture the hanging Queen on e5 (played ${move.uci})`);
});

test('pickBotMove returns null cleanly on checkmate and stalemate positions', () => {
  // Fool's mate (White is checkmated)
  const checkmateFen = 'rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3';
  assert.equal(pickBotMove(checkmateFen, 'oak_1350'), null);
  assert.equal(pickBotMove(checkmateFen, 'acorn_750'), null);

  // Classic stalemate (Black king trapped on h8)
  const stalemateFen = '7k/5Q2/6K1/8/8/8/8/8 b - - 0 1';
  assert.equal(pickBotMove(stalemateFen, 'squirrel_1050'), null);
});

test('evaluatePlayerMoveDelta detects hanging a Queen as a blunder and solid moves as non-blunder', () => {
  // After 1. e4 e5 2. Nc3 Nf6, 3. Qh5?? hangs the Queen to 3...Nxh5!
  const fenBefore = 'rnbqkb1r/pppp1ppp/5n2/4p3/4P3/2N5/PPPP1PPP/R1BQKBNR w KQkq - 2 3';
  const ctrlBlunder = createBoardController({ fen: fenBefore });
  const blunderMove = ctrlBlunder.makeMove('d1h5');
  assert.equal(blunderMove.ok, true);

  const blunderDelta = evaluatePlayerMoveDelta(fenBefore, blunderMove.fen, 'white');
  assert.equal(blunderDelta.isBlunder, true, `Hanging Queen should be flagged as blunder (dropCp=${blunderDelta.dropCp})`);
  assert.ok(blunderDelta.dropCp >= 250, `Expected dropCp >= 250, got ${blunderDelta.dropCp}`);

  // Solid developing move 3. Nf3 should NOT be flagged as a blunder
  const ctrlSolid = createBoardController({ fen: fenBefore });
  const solidMove = ctrlSolid.makeMove('g1f3');
  assert.equal(solidMove.ok, true);

  const solidDelta = evaluatePlayerMoveDelta(fenBefore, solidMove.fen, 'white');
  assert.equal(solidDelta.isBlunder, false, `Solid Nf3 should not be a blunder (dropCp=${solidDelta.dropCp})`);
});

test('getLineEndingFen replays opening lines and produces valid FENs', () => {
  for (const opening of OPENING_LIBRARY) {
    const firstLine = opening.lines[0];
    const endFen = getLineEndingFen(firstLine);
    assert.equal(typeof endFen, 'string');
    assert.notEqual(endFen, firstLine.startFen, `Ending FEN for ${firstLine.id} should advance past startFen`);
    const parsed = parseFen(endFen);
    assert.ok(parsed && Array.isArray(parsed.board), `Ending FEN for ${firstLine.id} must be valid`);
  }
});

test('buildBlindOpeningQuizDrills builds 6 distinct valid opening drills with mystery titleKey', () => {
  for (const tier of ['under_1000', '1000_to_1400']) {
    const drills = buildBlindOpeningQuizDrills({
      openingTier: tier,
      count: 6,
      random: createDeterministicRandom(99),
    });

    assert.equal(drills.length, 6, `Expected 6 drills for tier=${tier}`);
    const ids = new Set(drills.map((d) => d.id));
    assert.equal(ids.size, 6, 'All 6 Blind Opening Mix-Up drills must be distinct');

    for (const drill of drills) {
      assert.equal(drill.type, 'opening');
      assert.equal(drill.titleKey, 'openings.blind_quiz_mystery');
      assert.ok(drill.fen && parseFen(drill.fen), `Drill ${drill.id} must have a valid FEN`);
      assert.ok(Array.isArray(drill.bestMoves) && drill.bestMoves.length > 0);
      const legalUcis = new Set(generateLegalMoves(drill.fen).map((m) => m.uci));
      assert.ok(
        legalUcis.has(drill.bestMoves[0]),
        `Best move ${drill.bestMoves[0]} must be legal in ${drill.id}`
      );
    }
  }
});
