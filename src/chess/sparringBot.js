/**
 * ChessNuts Offline <1400 Elo Sparring Engine (CN-061 — V2.0 Wave 3B)
 *
 * Zero-dependency vanilla ESM chess bot built cleanly on `boardController.js`.
 * Supports 3 calibrated personality levels (`acorn_750`, `squirrel_1050`, `oak_1350`),
 * fast material + Piece-Square Table (PST) + king-safety evaluation, real-time
 * player blunder delta detection, and opening-line tabiya replay.
 */

import {
  INITIAL_FEN,
  createBoardController,
  parseFen,
  applyMoveToPosition,
  generateLegalMoves,
  isInCheck,
} from './boardController.js';

export const SPARRING_LEVELS = Object.freeze([
  'acorn_750',
  'squirrel_1050',
  'oak_1350',
]);

const MATE_SCORE = 30000;
const BLUNDER_THRESHOLD_CP = 250;

const PIECE_CP = Object.freeze({
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 0,
});

const MVV_VALUES = Object.freeze({
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
});

// Piece-Square Tables from White's perspective (row 0 = rank 8, row 7 = rank 1)
const PST_PAWN = Object.freeze([
  [0, 0, 0, 0, 0, 0, 0, 0],
  [50, 50, 50, 50, 50, 50, 50, 50],
  [10, 10, 20, 30, 30, 20, 10, 10],
  [5, 5, 10, 27, 27, 10, 5, 5],
  [0, 0, 0, 24, 24, 0, 0, 0],
  [5, -5, -10, 0, 0, -10, -5, 5],
  [5, 10, 10, -20, -20, 10, 10, 5],
  [0, 0, 0, 0, 0, 0, 0, 0],
]);

const PST_KNIGHT = Object.freeze([
  [-50, -40, -30, -30, -30, -30, -40, -50],
  [-40, -20, 0, 0, 0, 0, -20, -40],
  [-30, 0, 12, 16, 16, 12, 0, -30],
  [-30, 5, 16, 22, 22, 16, 5, -30],
  [-30, 0, 16, 22, 22, 16, 0, -30],
  [-30, 5, 12, 16, 16, 12, 5, -30],
  [-40, -20, 0, 5, 5, 0, -20, -40],
  [-50, -40, -30, -30, -30, -30, -40, -50],
]);

const PST_BISHOP = Object.freeze([
  [-20, -10, -10, -10, -10, -10, -10, -20],
  [-10, 0, 0, 0, 0, 0, 0, -10],
  [-10, 0, 6, 12, 12, 6, 0, -10],
  [-10, 6, 6, 12, 12, 6, 6, -10],
  [-10, 0, 10, 12, 12, 10, 0, -10],
  [-10, 10, 10, 10, 10, 10, 10, -10],
  [-10, 6, 0, 0, 0, 0, 6, -10],
  [-20, -10, -10, -10, -10, -10, -10, -20],
]);

const PST_ROOK = Object.freeze([
  [0, 0, 0, 0, 0, 0, 0, 0],
  [6, 12, 12, 12, 12, 12, 12, 6],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [0, 0, 0, 6, 6, 0, 0, 0],
]);

const PST_QUEEN = Object.freeze([
  [-20, -10, -10, -5, -5, -10, -10, -20],
  [-10, 0, 0, 0, 0, 0, 0, -10],
  [-10, 0, 5, 5, 5, 5, 0, -10],
  [-5, 0, 5, 5, 5, 5, 0, -5],
  [0, 0, 5, 5, 5, 5, 0, -5],
  [-10, 5, 5, 5, 5, 5, 0, -10],
  [-10, 0, 5, 0, 0, 0, 0, -10],
  [-20, -10, -10, -5, -5, -10, -10, -20],
]);

const PST_KING_MID = Object.freeze([
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-20, -30, -30, -40, -40, -30, -30, -20],
  [-10, -20, -20, -20, -20, -20, -20, -10],
  [20, 20, 0, 0, 0, 0, 20, 20],
  [20, 30, 10, 0, 0, 10, 30, 20],
]);

const PST_KING_END = Object.freeze([
  [-50, -40, -30, -20, -20, -30, -40, -50],
  [-30, -20, -10, 0, 0, -10, -20, -30],
  [-30, -10, 20, 30, 30, 20, -10, -30],
  [-30, -10, 30, 40, 40, 30, -10, -30],
  [-30, -10, 30, 40, 40, 30, -10, -30],
  [-30, -10, 20, 30, 30, 20, -10, -30],
  [-30, -30, 0, 0, 0, 0, -30, -30],
  [-50, -30, -30, -30, -30, -30, -30, -50],
]);

const CENTER_SQUARES = new Set(['d4', 'e4', 'd5', 'e5']);

function getPstBonus(type, color, row, col, isEndgame) {
  const r = color === 'w' ? row : 7 - row;
  switch (type) {
    case 'p':
      return PST_PAWN[r][col];
    case 'n':
      return PST_KNIGHT[r][col];
    case 'b':
      return PST_BISHOP[r][col];
    case 'r':
      return PST_ROOK[r][col];
    case 'q':
      return PST_QUEEN[r][col];
    case 'k':
      return isEndgame ? PST_KING_END[r][col] : PST_KING_MID[r][col];
    default:
      return 0;
  }
}

/**
 * Fast static evaluation of a parsed board position in centipawns from White's perspective.
 *
 * @param {ReturnType<typeof parseFen>} pos
 * @returns {number}
 */
function evaluateParsedPosition(pos) {
  const board = pos.board;
  let whiteQueens = 0;
  let blackQueens = 0;
  let whiteBishops = 0;
  let blackBishops = 0;
  let whiteKingCol = -1;
  let whiteKingRow = -1;
  let blackKingCol = -1;
  let blackKingRow = -1;

  for (let row = 0; row < 8; row += 1) {
    for (let col = 0; col < 8; col += 1) {
      const cell = board[row][col];
      if (!cell) continue;
      if (cell.type === 'q') {
        if (cell.color === 'w') whiteQueens += 1;
        else blackQueens += 1;
      } else if (cell.type === 'b') {
        if (cell.color === 'w') whiteBishops += 1;
        else blackBishops += 1;
      } else if (cell.type === 'k') {
        if (cell.color === 'w') {
          whiteKingRow = row;
          whiteKingCol = col;
        } else {
          blackKingRow = row;
          blackKingCol = col;
        }
      }
    }
  }

  const isEndgame = whiteQueens === 0 && blackQueens === 0;
  let score = 0;

  for (let row = 0; row < 8; row += 1) {
    for (let col = 0; col < 8; col += 1) {
      const cell = board[row][col];
      if (!cell) continue;
      const val = PIECE_CP[cell.type] + getPstBonus(cell.type, cell.color, row, col, isEndgame);
      if (cell.color === 'w') {
        score += val;
      } else {
        score -= val;
      }
    }
  }

  // Bishop pair bonus
  if (whiteBishops >= 2) score += 25;
  if (blackBishops >= 2) score -= 25;

  // King pawn-shield safety in middlegame
  if (!isEndgame) {
    if (whiteKingRow === 7 && (whiteKingCol >= 5 || whiteKingCol <= 2)) {
      const shieldCols = whiteKingCol >= 5 ? [5, 6, 7] : [0, 1, 2];
      for (const c of shieldCols) {
        const p = board[6][c];
        if (p && p.color === 'w' && p.type === 'p') score += 14;
      }
    }
    if (blackKingRow === 0 && (blackKingCol >= 5 || blackKingCol <= 2)) {
      const shieldCols = blackKingCol >= 5 ? [5, 6, 7] : [0, 1, 2];
      for (const c of shieldCols) {
        const p = board[1][c];
        if (p && p.color === 'b' && p.type === 'p') score -= 14;
      }
    }
  }

  return score;
}

/**
 * Evaluate a FEN (or parsed position) in centipawns from White's perspective.
 *
 * @param {string | ReturnType<typeof parseFen>} fenOrPos
 * @returns {number}
 */
export function evaluatePosition(fenOrPos) {
  const pos = typeof fenOrPos === 'string' ? parseFen(fenOrPos) : fenOrPos;
  return evaluateParsedPosition(pos);
}

/**
 * Score a legal move for MVV-LVA + promotion/castling/center move ordering.
 */
function scoreMoveForOrdering(move) {
  let score = 0;
  if (move.isCapture) {
    const victim = MVV_VALUES[move.captured] || 100;
    const attacker = MVV_VALUES[move.piece] || 100;
    score += 10000 + victim * 10 - attacker;
  }
  if (move.isPromotion) {
    score += move.promotion === 'q' ? 9000 : 4000;
  }
  if (move.isCastle) {
    score += 120;
  }
  if (CENTER_SQUARES.has(move.to)) {
    score += 40;
  }
  return score;
}

function orderMoves(moves) {
  if (moves.length <= 1) return moves;
  return [...moves].sort((a, b) => scoreMoveForOrdering(b) - scoreMoveForOrdering(a));
}

/**
 * Negamax with Alpha-Beta pruning and strict node budget.
 * Returns centipawn score from the side-to-move's perspective.
 */
function negamax(pos, depth, alpha, beta, ply, budget) {
  budget.nodes += 1;

  if (depth === 0 || budget.nodes >= budget.maxNodes) {
    const whiteCp = evaluateParsedPosition(pos);
    return pos.turn === 'w' ? whiteCp : -whiteCp;
  }

  const legal = generateLegalMoves(pos);
  if (legal.length === 0) {
    if (isInCheck(pos, pos.turn)) {
      return -MATE_SCORE + ply;
    }
    return 0; // Stalemate
  }

  const ordered = orderMoves(legal);
  let best = -Infinity;

  for (const move of ordered) {
    const nextPos = applyMoveToPosition(pos, move);
    const score = -negamax(nextPos, depth - 1, -beta, -alpha, ply + 1, budget);
    if (score > best) {
      best = score;
    }
    if (score > alpha) {
      alpha = score;
    }
    if (alpha >= beta || budget.nodes >= budget.maxNodes) {
      break;
    }
  }

  return best;
}

function pickWeightedIndex(count, weights, random) {
  const n = Math.min(count, weights.length);
  if (n <= 1) return 0;
  let total = 0;
  for (let i = 0; i < n; i += 1) {
    total += weights[i];
  }
  let roll = random() * total;
  for (let i = 0; i < n; i += 1) {
    roll -= weights[i];
    if (roll <= 0) return i;
  }
  return 0;
}

/**
 * Pick an offline sparring bot move calibrated to the requested Elo level.
 *
 * - `acorn_750`: 1-ply search + ±180cp human-like jitter / top-4 weighted pick
 * - `squirrel_1050`: 2-ply Alpha-Beta with MVV-LVA ordering + ±45cp variety
 * - `oak_1350`: 3-ply Alpha-Beta (4500 node cap) with MVV-LVA ordering
 *
 * @param {string} fen
 * @param {'acorn_750' | 'squirrel_1050' | 'oak_1350'} [level='squirrel_1050']
 * @param {{ random?: () => number }} [options]
 * @returns {{ from: string, to: string, promotion: string | null, uci: string, evalCp: number } | null}
 */
export function pickBotMove(fen, level = 'squirrel_1050', { random = Math.random } = {}) {
  const pos = parseFen(fen);
  const legal = generateLegalMoves(pos);
  if (legal.length === 0) return null;

  const resolvedLevel = SPARRING_LEVELS.includes(level) ? level : 'squirrel_1050';
  const ordered = orderMoves(legal);
  const sideSign = pos.turn === 'w' ? 1 : -1;

  if (resolvedLevel === 'acorn_750') {
    const scored = ordered.map((move) => {
      const nextPos = applyMoveToPosition(pos, move);
      const nextLegal = generateLegalMoves(nextPos);
      let sideCp;
      if (nextLegal.length === 0) {
        sideCp = isInCheck(nextPos, nextPos.turn) ? MATE_SCORE - 1 : 0;
      } else {
        const whiteCp = evaluateParsedPosition(nextPos);
        sideCp = whiteCp * sideSign;
      }
      const jitter = (random() * 2 - 1) * 180;
      return {
        move,
        sideCp,
        noisyCp: sideCp + jitter,
      };
    });

    scored.sort((a, b) => b.noisyCp - a.noisyCp);
    const chosenIdx = pickWeightedIndex(scored.length, [0.46, 0.26, 0.17, 0.11], random);
    const chosen = scored[chosenIdx];
    return {
      from: chosen.move.from,
      to: chosen.move.to,
      promotion: chosen.move.promotion || null,
      uci: chosen.move.uci,
      evalCp: Math.round(chosen.sideCp * sideSign),
    };
  }

  const depth = resolvedLevel === 'oak_1350' ? 3 : 2;
  const maxNodes = resolvedLevel === 'oak_1350' ? 4500 : 2200;
  const jitterAmplitude = resolvedLevel === 'oak_1350' ? 6 : 45;
  const budget = { nodes: 0, maxNodes };

  // Divide remaining budget gracefully across root moves if needed, while letting alpha-beta prune
  const scored = [];
  let alpha = -Infinity;
  const beta = Infinity;

  for (let i = 0; i < ordered.length; i += 1) {
    const move = ordered[i];
    const nextPos = applyMoveToPosition(pos, move);
    let sideCp;

    if (budget.nodes >= budget.maxNodes) {
      // Fallback to static evaluation if node budget exhausted
      const whiteCp = evaluateParsedPosition(nextPos);
      sideCp = whiteCp * sideSign;
    } else {
      // For squirrel_1050 we want accurate scores for top moves (for ±45cp variety),
      // so use a slightly widened window; for oak_1350 use tight alpha-beta.
      const searchAlpha = resolvedLevel === 'oak_1350' ? alpha : Math.max(-Infinity, alpha - 60);
      sideCp = -negamax(nextPos, depth - 1, -beta, -searchAlpha, 1, budget);
    }

    if (sideCp > alpha) {
      alpha = sideCp;
    }

    const jitter = jitterAmplitude > 0 ? (random() * 2 - 1) * jitterAmplitude : 0;
    scored.push({
      move,
      sideCp,
      noisyCp: sideCp + jitter,
    });
  }

  scored.sort((a, b) => b.noisyCp - a.noisyCp);
  const best = scored[0];
  return {
    from: best.move.from,
    to: best.move.to,
    promotion: best.move.promotion || null,
    uci: best.move.uci,
    evalCp: Math.round(best.sideCp * sideSign),
  };
}

/**
 * Evaluate whether a player's move was a blunder (`dropCp >= 250`) by comparing
 * same-horizon 2-ply evaluation before the move vs 1-ply opponent reply after the move.
 *
 * @param {string} fenBefore
 * @param {string} fenAfter
 * @param {'white' | 'black' | 'w' | 'b'} playerSide
 * @returns {{ isBlunder: boolean, dropCp: number }}
 */
export function evaluatePlayerMoveDelta(fenBefore, fenAfter, playerSide) {
  const posBefore = parseFen(fenBefore);
  const posAfter = parseFen(fenAfter);
  const sideColor =
    playerSide === 'b' || playerSide === 'black' ? 'b' : 'w';

  const budgetBefore = { nodes: 0, maxNodes: 2000 };
  const rawBefore = negamax(posBefore, 2, -Infinity, Infinity, 0, budgetBefore);
  const bestBeforeForPlayer = posBefore.turn === sideColor ? rawBefore : -rawBefore;

  const budgetAfter = { nodes: 0, maxNodes: 800 };
  const rawAfter = negamax(posAfter, 1, -Infinity, Infinity, 0, budgetAfter);
  const afterForPlayer = posAfter.turn === sideColor ? rawAfter : -rawAfter;

  const dropCp = Math.max(0, Math.round(bestBeforeForPlayer - afterForPlayer));
  return {
    isBlunder: dropCp >= BLUNDER_THRESHOLD_CP,
    dropCp,
  };
}

/**
 * Replay an opening line (`startFen` + all `steps`) using `createBoardController`
 * and return the ending FEN — ideal for "Spar This Position".
 *
 * @param {{ startFen?: string, steps?: Array<{ actor: string, move?: string, bestMoves?: string[] }> } | null} line
 * @returns {string}
 */
export function getLineEndingFen(line) {
  if (!line || typeof line !== 'object') return INITIAL_FEN;
  const startFen = typeof line.startFen === 'string' && line.startFen.trim()
    ? line.startFen
    : INITIAL_FEN;
  const controller = createBoardController({ fen: startFen });
  const steps = Array.isArray(line.steps) ? line.steps : [];

  for (const step of steps) {
    if (!step || typeof step !== 'object') continue;
    let moveUci = null;
    if (step.actor === 'opponent' && typeof step.move === 'string') {
      moveUci = step.move;
    } else if (step.actor === 'player' && Array.isArray(step.bestMoves) && step.bestMoves.length > 0) {
      moveUci = step.bestMoves[0];
    }
    if (!moveUci) continue;
    const res = controller.makeMove(moveUci);
    if (!res.ok) break;
  }

  return controller.getFen();
}

export default pickBotMove;
