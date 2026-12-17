/**
 * ChessNuts Zero-Dependency SAN / PGN Parser & Opening Normalizer (V3.1 / V3.2)
 *
 * Pure vanilla ESM module for parsing Chess.com PGN headers, stripping comments,
 * variations, NAGs, and move numbers, resolving SAN tokens into UCI moves via
 * `boardController.js`, and mapping game openings to ChessNuts courses.
 */

import { createBoardController } from './boardController.js';

const RESULT_MARKERS = new Set(['1-0', '0-1', '1/2-1/2', '*']);

/**
 * Known ChessNuts opening course matchers (ordered from most specific to general).
 */
const COURSE_MATCHERS = Object.freeze([
  Object.freeze({
    courseId: 'fried_liver_shield',
    patterns: [/fried[\s-]*liver/i, /traxler/i, /knight[\s-]*attack/i, /polerio/i],
    ecoPrefixes: ['C57'],
  }),
  Object.freeze({
    courseId: 'anti_scholars_defense',
    patterns: [/scholar/i, /wayward[\s-]*queen/i, /parham/i, /napoleon/i, /danvers/i],
    ecoPrefixes: [],
  }),
  Object.freeze({
    courseId: 'scotch_game',
    patterns: [/scotch/i],
    ecoPrefixes: ['C45'],
  }),
  Object.freeze({
    courseId: 'caro_kann',
    patterns: [/caro[\s-]*kann/i],
    ecoPrefixes: ['B10', 'B11', 'B12', 'B13', 'B14', 'B15', 'B16', 'B17', 'B18', 'B19'],
  }),
  Object.freeze({
    courseId: 'london_system',
    patterns: [/london/i],
    ecoPrefixes: [],
  }),
  Object.freeze({
    courseId: 'kings_indian_defense',
    patterns: [/king'?s[\s-]*indian/i, /kings[\s-]*indian/i],
    ecoPrefixes: [
      'E60', 'E61', 'E62', 'E63', 'E64', 'E65', 'E66', 'E67', 'E68', 'E69',
      'E70', 'E71', 'E72', 'E73', 'E74', 'E75', 'E76', 'E77', 'E78', 'E79',
      'E80', 'E81', 'E82', 'E83', 'E84', 'E85', 'E86', 'E87', 'E88', 'E89',
      'E90', 'E91', 'E92', 'E93', 'E94', 'E95', 'E96', 'E97', 'E98', 'E99',
    ],
  }),
  Object.freeze({
    courseId: 'queens_gambit_slav',
    patterns: [/\bslav\b/i, /queen'?s[\s-]*gambit/i, /queens[\s-]*gambit/i],
    ecoPrefixes: [
      'D10', 'D11', 'D12', 'D13', 'D14', 'D15', 'D16', 'D17', 'D18', 'D19',
      'D30', 'D31', 'D32', 'D33', 'D34', 'D35', 'D36', 'D37', 'D38', 'D39',
      'D40', 'D41', 'D42', 'D43', 'D44', 'D45', 'D46', 'D47', 'D48', 'D49',
      'D50', 'D51', 'D52', 'D53', 'D54', 'D55', 'D56', 'D57', 'D58', 'D59',
      'D60', 'D61', 'D62', 'D63', 'D64', 'D65', 'D66', 'D67', 'D68', 'D69',
    ],
  }),
  Object.freeze({
    courseId: 'italian_starter',
    patterns: [/italian/i, /giuoco/i, /two[\s-]*knights/i, /evans[\s-]*gambit/i, /hungarian[\s-]*defense/i, /damiano/i],
    ecoPrefixes: ['C50', 'C51', 'C52', 'C53', 'C54', 'C55', 'C56', 'C58', 'C59'],
  }),
]);

/**
 * Parse `[Key "Value"]` PGN header tags into a plain key-value object.
 *
 * @param {string} pgn
 * @returns {Record<string, string>}
 */
export function parsePgnTags(pgn) {
  const tags = {};
  if (typeof pgn !== 'string' || !pgn.trim()) {
    return tags;
  }

  const tagRegex = /^\s*\[([A-Za-z0-9_]+)\s+"((?:\\.|[^"\\])*)"\]\s*$/gm;
  let match;
  while ((match = tagRegex.exec(pgn)) !== null) {
    const key = match[1];
    const value = match[2].replace(/\\(["\\])/g, '$1');
    tags[key] = value;
  }

  return tags;
}

/**
 * Strip PGN headers, `{...}` comments, `;...` line comments, nested `(...)`
 * variations, move numbers (`1.`, `1...`), NAGs (`$1`), and result markers,
 * returning a clean array of SAN move tokens.
 *
 * @param {string} pgn
 * @returns {string[]}
 */
export function extractPgnMoves(pgn) {
  if (typeof pgn !== 'string' || !pgn.trim()) {
    return [];
  }

  // Remove tag-pair header lines first
  const withoutHeaders = pgn.replace(/^\s*\[[A-Za-z0-9_]+\s+"(?:\\.|[^"\\])*"\]\s*$/gm, ' ');

  // Scan character-by-character to strip {...} comments, ; line comments, and nested (...) variations
  let cleaned = '';
  let inBrace = false;
  let inLineComment = false;
  let parenDepth = 0;

  for (let i = 0; i < withoutHeaders.length; i += 1) {
    const ch = withoutHeaders[i];

    if (inLineComment) {
      if (ch === '\n' || ch === '\r') {
        inLineComment = false;
        cleaned += ' ';
      }
      continue;
    }

    if (inBrace) {
      if (ch === '}') {
        inBrace = false;
        cleaned += ' ';
      }
      continue;
    }

    if (ch === ';') {
      inLineComment = true;
      cleaned += ' ';
      continue;
    }

    if (ch === '{') {
      inBrace = true;
      cleaned += ' ';
      continue;
    }

    if (ch === '(') {
      parenDepth += 1;
      cleaned += ' ';
      continue;
    }

    if (ch === ')') {
      if (parenDepth > 0) parenDepth -= 1;
      cleaned += ' ';
      continue;
    }

    if (parenDepth === 0) {
      cleaned += ch;
    }
  }

  const rawTokens = cleaned.trim().split(/\s+/).filter(Boolean);
  const moves = [];

  for (let token of rawTokens) {
    // Strip attached move-number prefixes like "1.e4" or "12...Nf6"
    token = token.replace(/^\d+\.+/, '');
    if (!token) continue;
    // Skip standalone ellipsis, NAGs ($1, $14), and game result markers
    if (/^\.+$/.test(token)) continue;
    if (/^\$\d+$/.test(token)) continue;
    if (RESULT_MARKERS.has(token)) continue;
    if (token === 'e.p.') continue;

    moves.push(token);
  }

  return moves;
}

/**
 * Resolve a SAN move string against a FEN position using `boardController.js`.
 *
 * Supports pawn pushes/captures, piece moves, file/rank/full disambiguation,
 * kingside/queenside castling (`O-O`, `O-O-O`, `0-0`, `0-0-0`), promotions
 * (`e8=Q+`, `exd8=N`), and check/mate/annotation suffixes (`+`, `#`, `!`, `?`).
 *
 * @param {string} fen
 * @param {string} san
 * @returns {{ from: string, to: string, promotion: string | null, uci: string } | null}
 */
export function sanToUci(fen, san) {
  if (typeof fen !== 'string' || typeof san !== 'string') {
    return null;
  }

  const trimmed = san.trim();
  if (!trimmed) return null;

  let legalMoves;
  try {
    legalMoves = createBoardController({ fen }).getLegalMoves();
  } catch {
    return null;
  }

  if (!Array.isArray(legalMoves) || legalMoves.length === 0) {
    return null;
  }

  // Strip trailing check/mate/annotation glyphs and optional "e.p." suffix
  const clean = trimmed
    .replace(/\s*e\.p\.$/i, '')
    .replace(/[+#!?]+$/g, '')
    .trim();

  if (!clean) return null;

  // Castling
  if (/^[O0]-[O0]-[O0]$/i.test(clean)) {
    const castleMove = legalMoves.find((m) => m.isCastle === 'Q' || m.isCastle === 'q');
    if (!castleMove) return null;
    return {
      from: castleMove.from,
      to: castleMove.to,
      promotion: null,
      uci: castleMove.uci,
    };
  }

  if (/^[O0]-[O0]$/i.test(clean)) {
    const castleMove = legalMoves.find((m) => m.isCastle === 'K' || m.isCastle === 'k');
    if (!castleMove) return null;
    return {
      from: castleMove.from,
      to: castleMove.to,
      promotion: null,
      uci: castleMove.uci,
    };
  }

  // Standard SAN pattern: [Piece][fromFile][fromRank][x][toSquare][=Promo]
  const match = clean.match(/^([NBRQK])?([a-h])?([1-8])?(x)?([a-h][1-8])(?:=?([NBRQnbrq]))?$/);
  if (!match) {
    return null;
  }

  const [, pieceRaw, fromFile, fromRank, captureMark, toSquare, promoRaw] = match;
  const pieceType = pieceRaw ? pieceRaw.toLowerCase() : 'p';
  const promotion = promoRaw ? promoRaw.toLowerCase() : null;
  const isCapture = Boolean(captureMark);

  const candidates = legalMoves.filter((move) => {
    if (move.piece !== pieceType) return false;
    if (move.to !== toSquare) return false;
    if ((move.promotion || null) !== promotion) return false;
    if (fromFile && move.from[0] !== fromFile) return false;
    if (fromRank && move.from[1] !== fromRank) return false;
    if (isCapture && !move.isCapture) return false;
    if (!isCapture && move.isCapture) return false;
    return true;
  });

  if (candidates.length !== 1) {
    return null;
  }

  const chosen = candidates[0];
  return {
    from: chosen.from,
    to: chosen.to,
    promotion: chosen.promotion || null,
    uci: chosen.uci,
  };
}

/**
 * Convert a Chess.com opening URL (`https://www.chess.com/openings/...`) into
 * a human-readable opening name, stripping trailing move-sequence tokens.
 *
 * @param {string} url
 * @returns {string}
 */
function parseOpeningNameFromUrl(url) {
  if (typeof url !== 'string' || !url.trim()) return '';
  const cleanUrl = url.trim().split(/[?#]/)[0];
  const idx = cleanUrl.toLowerCase().indexOf('/openings/');
  const slug = idx >= 0 ? cleanUrl.slice(idx + '/openings/'.length) : cleanUrl;
  let decoded = slug;
  try {
    decoded = decodeURIComponent(slug);
  } catch {
    // Keep raw slug on malformed URI escape
  }

  const rawParts = decoded.replace(/^\/+|\/+$/g, '').split('-').filter(Boolean);
  const nameParts = [];
  for (const part of rawParts) {
    // Stop as soon as move notation begins (e.g. "3...Bc5", "4.c3", "2.Nf3")
    if (/^\d+\./.test(part)) {
      break;
    }
    nameParts.push(part);
  }

  let name = nameParts.join(' ').trim();
  if (!name) return '';

  // Restore standard punctuation for well-known opening names
  name = name
    .replace(/\bCaro Kann\b/gi, 'Caro-Kann')
    .replace(/\bKings Indian\b/gi, "King's Indian")
    .replace(/\bQueens Gambit\b/gi, "Queen's Gambit")
    .replace(/\bScholars Mate\b/gi, "Scholar's Mate")
    .replace(/\bKings Gambit\b/gi, "King's Gambit")
    .replace(/\bQueens Pawn\b/gi, "Queen's Pawn")
    .replace(/\bKings Pawn\b/gi, "King's Pawn");

  return name;
}

/**
 * Match an opening name and/or ECO code against our 8 ChessNuts opening courses.
 *
 * @param {string} openingName
 * @param {string | null} ecoCode
 * @returns {string | null}
 */
function matchRecommendedCourse(openingName, ecoCode) {
  const text = typeof openingName === 'string' ? openingName : '';
  const normalizedEco = typeof ecoCode === 'string' ? ecoCode.trim().toUpperCase() : '';

  for (const matcher of COURSE_MATCHERS) {
    if (text && matcher.patterns.some((re) => re.test(text))) {
      return matcher.courseId;
    }
  }

  if (normalizedEco) {
    for (const matcher of COURSE_MATCHERS) {
      if (matcher.ecoPrefixes.includes(normalizedEco)) {
        return matcher.courseId;
      }
    }
  }

  return null;
}

/**
 * Inspect a Chess.com game object (`game.eco` URL, `game.pgn` `[ECOUrl]` /
 * `[Opening]` / `[ECO]`) and return normalized opening metadata plus a mapped
 * ChessNuts `recommendedCourseId` (or `null`).
 *
 * @param {object} game
 * @returns {{ openingName: string, ecoCode: string | null, recommendedCourseId: string | null }}
 */
export function normalizeOpeningFromGame(game) {
  if (!game || typeof game !== 'object') {
    return { openingName: 'Unknown Opening', ecoCode: null, recommendedCourseId: null };
  }

  const tags = typeof game.pgn === 'string' ? parsePgnTags(game.pgn) : {};

  let ecoCode = null;
  if (typeof tags.ECO === 'string' && /^[A-E]\d{2}$/i.test(tags.ECO.trim())) {
    ecoCode = tags.ECO.trim().toUpperCase();
  } else if (typeof game.eco === 'string' && /^[A-E]\d{2}$/i.test(game.eco.trim())) {
    ecoCode = game.eco.trim().toUpperCase();
  }

  const ecoUrl =
    (typeof game.eco === 'string' && /^https?:\/\//i.test(game.eco.trim()) && game.eco.trim()) ||
    (typeof tags.ECOUrl === 'string' && tags.ECOUrl.trim()) ||
    (typeof game.ecoUrl === 'string' && game.ecoUrl.trim()) ||
    '';

  let openingName = '';
  if (typeof tags.Opening === 'string' && tags.Opening.trim()) {
    openingName = tags.Opening.trim();
  } else if (ecoUrl) {
    openingName = parseOpeningNameFromUrl(ecoUrl);
  } else if (typeof game.opening === 'string' && game.opening.trim()) {
    openingName = game.opening.trim();
  } else if (ecoCode) {
    openingName = `ECO ${ecoCode}`;
  } else {
    openingName = 'Unknown Opening';
  }

  // Also test the raw URL slug in case Opening tag is generic (e.g. "Italian Game") while URL specifies "Fried Liver"
  const matchSource = ecoUrl ? `${openingName} ${parseOpeningNameFromUrl(ecoUrl)}` : openingName;
  const recommendedCourseId = matchRecommendedCourse(matchSource, ecoCode);

  return {
    openingName,
    ecoCode,
    recommendedCourseId,
  };
}

export default {
  parsePgnTags,
  extractPgnMoves,
  sanToUci,
  normalizeOpeningFromGame,
};
