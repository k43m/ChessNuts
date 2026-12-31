/**
 * ChessNuts Personal Chess.com Blunder Scanner (CN-067 — V3.2)
 *
 * Zero-dependency vanilla ESM scanner that replays recent Chess.com Rapid/Blitz
 * PGNs up to move 40, evaluates each player turn (`moveNum >= 4`) with
 * quiescence-backed Alpha-Beta search, and extracts the biggest personal
 * blunders as playable `mistakeQueue` entries (`source: 'chesscom'`).
 */

import { createBoardController } from './boardController.js';
import {
  extractPgnMoves,
  parsePgnTags,
  sanToUci,
  normalizeOpeningFromGame,
} from './pgnParser.js';
import {
  pickBotMove,
  evaluateSearch,
  moveToSan,
} from './sparringBot.js';

const ALREADY_LOST_CP = -600;
const MAX_SCAN_MOVE_NUM = 40;
const MIN_SCAN_MOVE_NUM = 4;

/**
 * Classify a blunder centipawn drop into a pedagogical motif.
 *
 * @param {number} dropCp
 * @returns {'missed_mate' | 'hanging_piece' | 'tactical_drop'}
 */
export function classifyBlunderType(dropCp) {
  const drop = Number(dropCp) || 0;
  if (drop >= 10000) return 'missed_mate';
  if (drop >= 400) return 'hanging_piece';
  return 'tactical_drop';
}

/**
 * Summarize a list of scanned blunder entries by motif counts.
 *
 * @param {Array<object>} [blunders=[]]
 * @returns {{ total: number, missedMates: number, hangingPieces: number, tacticalDrops: number }}
 */
export function summarizeBlunderScan(blunders = []) {
  if (!Array.isArray(blunders) || blunders.length === 0) {
    return { total: 0, missedMates: 0, hangingPieces: 0, tacticalDrops: 0 };
  }

  let missedMates = 0;
  let hangingPieces = 0;
  let tacticalDrops = 0;

  for (const item of blunders) {
    if (!item || typeof item !== 'object') continue;
    const explicitType = item.meta?.blunderType || item.blunderType;
    const type =
      explicitType === 'missed_mate' ||
      explicitType === 'hanging_piece' ||
      explicitType === 'tactical_drop'
        ? explicitType
        : classifyBlunderType(item.meta?.dropCp ?? item.dropCp);

    if (type === 'missed_mate') missedMates += 1;
    else if (type === 'hanging_piece') hangingPieces += 1;
    else tacticalDrops += 1;
  }

  return {
    total: missedMates + hangingPieces + tacticalDrops,
    missedMates,
    hangingPieces,
    tacticalDrops,
  };
}

function normalizeHandle(raw) {
  if (typeof raw !== 'string') return '';
  return raw.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
}

function extractGameId(game, fallbackIndex) {
  if (typeof game.url === 'string' && game.url.trim()) {
    const clean = game.url.trim().split(/[?#]/)[0].replace(/\/+$/, '');
    const lastSeg = clean.split('/').pop();
    if (lastSeg) return lastSeg;
  }
  if (typeof game.uuid === 'string' && game.uuid.trim()) {
    return game.uuid.trim();
  }
  if (typeof game.end_time === 'number' && Number.isFinite(game.end_time)) {
    return String(Math.trunc(game.end_time));
  }
  return `game${fallbackIndex + 1}`;
}

function sanitizeGameId(rawId, fallbackIndex) {
  const safe = String(rawId || '').replace(/[^a-zA-Z0-9_-]/g, '');
  return safe || `game${fallbackIndex + 1}`;
}

/**
 * Scan a list of Chess.com games for personal blunders made by `username`.
 *
 * @param {string} username
 * @param {Array<object>} games
 * @param {object} [options]
 * @param {number} [options.maxGames=8]
 * @param {number} [options.maxBlunders=6]
 * @param {number} [options.dropThresholdCp=260]
 * @param {((progress: { current: number, total: number }) => void) | null} [options.onProgress=null]
 * @returns {Array<object>}
 */
export function scanGamesForBlunders(
  username,
  games = [],
  {
    maxGames = 8,
    maxBlunders = 6,
    dropThresholdCp = 260,
    onProgress = null,
  } = {}
) {
  const user = normalizeHandle(username);
  if (!user || !Array.isArray(games) || games.length === 0) {
    return [];
  }

  const limitGames = Math.max(1, Math.trunc(Number(maxGames) || 8));
  const limitBlunders = Math.max(1, Math.trunc(Number(maxBlunders) || 6));
  const threshold = Math.max(50, Number(dropThresholdCp) || 260);

  // Filter Rapid/Blitz games with non-empty PGN involving this player
  const eligible = [];
  for (const game of games) {
    if (!game || typeof game !== 'object') continue;
    const tc = String(game.time_class || '').trim().toLowerCase();
    if (tc !== 'rapid' && tc !== 'blitz') continue;
    if (typeof game.pgn !== 'string' || !game.pgn.trim()) continue;

    const tags = parsePgnTags(game.pgn);
    const whiteName = String(game.white?.username || tags.White || '').trim();
    const blackName = String(game.black?.username || tags.Black || '').trim();
    const whiteHandle = normalizeHandle(whiteName);
    const blackHandle = normalizeHandle(blackName);

    if (whiteHandle !== user && blackHandle !== user) continue;

    eligible.push({
      game,
      whiteName,
      blackName,
      isWhite: whiteHandle === user,
    });
  }

  if (eligible.length === 0) {
    return [];
  }

  const hasTimestamps = eligible.some(
    (item) => typeof item.game.end_time === 'number' && Number.isFinite(item.game.end_time)
  );
  const selected = hasTimestamps
    ? [...eligible]
        .sort((a, b) => (Number(b.game.end_time) || 0) - (Number(a.game.end_time) || 0))
        .slice(0, limitGames)
    : eligible.slice(-limitGames);

  const foundById = new Map();
  const total = selected.length;

  for (let gIdx = 0; gIdx < total; gIdx += 1) {
    const { game, whiteName, blackName, isWhite } = selected[gIdx];
    const playerColor = isWhite ? 'w' : 'b';
    const playerOrientation = isWhite ? 'white' : 'black';
    const playerSign = isWhite ? 1 : -1;
    const opponentName = (isWhite ? blackName : whiteName) || 'Opponent';
    const gameId = extractGameId(game, gIdx);
    const safeGameId = sanitizeGameId(gameId, gIdx);
    const { openingName } = normalizeOpeningFromGame(game);

    const sanMoves = extractPgnMoves(game.pgn);
    const controller = createBoardController();

    let lastOppPreFen = null;
    let lastOppMove = null;

    for (let ply = 0; ply < sanMoves.length; ply += 1) {
      const fenBefore = controller.getFen();
      const turnBefore = controller.getTurn();
      const fenParts = fenBefore.split(' ');
      const parsedFullmove = Number.parseInt(fenParts[5], 10);
      const moveNum =
        Number.isFinite(parsedFullmove) && parsedFullmove >= 1
          ? parsedFullmove
          : Math.floor(ply / 2) + 1;
      if (moveNum > MAX_SCAN_MOVE_NUM) break;

      const san = sanMoves[ply];
      const uciMove = sanToUci(fenBefore, san);
      if (!uciMove) break;

      const isPlayerTurn = turnBefore === playerColor;
      const moveRes = controller.makeMove(uciMove);
      if (!moveRes.ok) break;

      if (!isPlayerTurn) {
        lastOppPreFen = fenBefore;
        lastOppMove = { from: uciMove.from, to: uciMove.to };
        continue;
      }

      const prevOppPreFen = lastOppPreFen;
      const prevOppMove = lastOppMove;
      lastOppPreFen = null;
      lastOppMove = null;

      if (moveNum < MIN_SCAN_MOVE_NUM) continue;
      if (moveRes.isCheckmate) continue;

      const bestMove = pickBotMove(fenBefore, 'squirrel_1050', { random: () => 0.5 });
      if (!bestMove) continue;
      if (bestMove.uci === uciMove.uci) continue;

      const bestBeforeCp = playerSign * bestMove.evalCp;
      if (bestBeforeCp < ALREADY_LOST_CP) continue;

      const afterCp = moveRes.isStalemate
        ? 0
        : playerSign * evaluateSearch(moveRes.fen, 1, 1400);

      const dropCp = Math.round(bestBeforeCp - afterCp);
      if (dropCp < threshold) continue;

      const playedSan = moveToSan(fenBefore, uciMove) || san;
      const bestSan = moveToSan(fenBefore, bestMove) || bestMove.uci;
      const id = `chesscom_${safeGameId}_m${moveNum}`;

      const entry = {
        id,
        drillId: id,
        source: 'chesscom',
        type: 'cct',
        fen: fenBefore,
        preFen: prevOppPreFen,
        opponentMove: prevOppMove,
        orientation: playerOrientation,
        bestMoves: [bestMove.uci],
        safeAlts: [],
        wrongMove: uciMove.uci,
        titleKey: 'chesscom.blunder_title',
        promptKey: 'chesscom.blunder_prompt',
        hintKey: 'chesscom.blunder_hint',
        explainBestKey: 'chesscom.blunder_explain_best',
        explainBlunderKey: 'chesscom.blunder_explain_blunder',
        meta: {
          opponent: opponentName,
          moveNum,
          playedSan,
          bestSan,
          dropCp,
          blunderType: classifyBlunderType(dropCp),
          openingName,
          gameId: String(gameId),
        },
      };

      const prev = foundById.get(id);
      if (!prev || entry.meta.dropCp > prev.meta.dropCp) {
        foundById.set(id, entry);
      }
    }

    if (typeof onProgress === 'function') {
      try {
        onProgress({ current: gIdx + 1, total });
      } catch {
        // Ignore progress callback errors.
      }
    }
  }

  return Array.from(foundById.values())
    .sort((a, b) => b.meta.dropCp - a.meta.dropCp)
    .slice(0, limitBlunders);
}

export default scanGamesForBlunders;
