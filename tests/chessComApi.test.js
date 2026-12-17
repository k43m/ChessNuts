import test from 'node:test';
import assert from 'node:assert/strict';

import {
  parsePgnTags,
  extractPgnMoves,
  sanToUci,
  normalizeOpeningFromGame,
} from '../src/chess/pgnParser.js';
import {
  CHESSCOM_CACHE_KEY,
  sanitizeUsername,
  computeNextEloGoal,
  buildScoutingReport,
  fetchChessComCompanion,
  loadChessComCache,
  clearChessComCache,
} from '../src/integrations/chessComApi.js';
import { INITIAL_FEN } from '../src/chess/boardController.js';

function createMemoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem(k) {
      return map.has(k) ? map.get(k) : null;
    },
    setItem(k, v) {
      map.set(k, String(v));
    },
    removeItem(k) {
      map.delete(k);
    },
  };
}

// ---------------------------------------------------------------------------
// pgnParser.js — parsePgnTags, extractPgnMoves, sanToUci, normalizeOpeningFromGame
// ---------------------------------------------------------------------------

test('parsePgnTags extracts standard Chess.com PGN headers and unescapes quotes', () => {
  const pgn = [
    '[Event "Live Chess"]',
    '[Site "Chess.com"]',
    '[White "Acorn\\"Rookie\\""]',
    '[Black "CoachSquirrel"]',
    '[ECO "C50"]',
    '[ECOUrl "https://www.chess.com/openings/Italian-Game-3...Bc5"]',
    '[Result "1-0"]',
    '',
    '1. e4 e5 2. Nf3 Nc6 1-0',
  ].join('\r\n');

  const tags = parsePgnTags(pgn);
  assert.equal(tags.Event, 'Live Chess');
  assert.equal(tags.Site, 'Chess.com');
  assert.equal(tags.White, 'Acorn"Rookie"');
  assert.equal(tags.Black, 'CoachSquirrel');
  assert.equal(tags.ECO, 'C50');
  assert.equal(tags.ECOUrl, 'https://www.chess.com/openings/Italian-Game-3...Bc5');
  assert.equal(tags.Result, '1-0');

  assert.deepEqual(parsePgnTags(''), {});
  assert.deepEqual(parsePgnTags(null), {});
});

test('extractPgnMoves strips headers, clock comments, nested variations, move numbers, NAGs, and results', () => {
  const pgn = `
[Event "Live Chess"]
[Result "1-0"]

1. e4 {[%clk 0:09:58.1]} 1... e5 $1 (1... c5 2. Nf3 (2. c3 d5) d6)
2.Nf3 {[%clk 0:09:55.0] solid (parentheses inside comment)} Nc6 $2
3. Bc4 Bc5 ; inline comment ignored
4. O-O Nf6 1-0
`;

  const moves = extractPgnMoves(pgn);
  assert.deepEqual(moves, ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'O-O', 'Nf6']);

  // Also strips 0-1, 1/2-1/2, *
  assert.deepEqual(extractPgnMoves('1. d4 d5 2. Bf4 1/2-1/2'), ['d4', 'd5', 'Bf4']);
  assert.deepEqual(extractPgnMoves('1. e4 c6 *'), ['e4', 'c6']);
  assert.deepEqual(extractPgnMoves('1. e4 e5 0-1'), ['e4', 'e5']);
  assert.deepEqual(extractPgnMoves(''), []);
});

test('sanToUci resolves normal moves, captures, disambiguation, castling, and promotions', () => {
  // Normal pawn push & knight move
  assert.deepEqual(sanToUci(INITIAL_FEN, 'e4'), {
    from: 'e2',
    to: 'e4',
    promotion: null,
    uci: 'e2e4',
  });
  assert.deepEqual(sanToUci(INITIAL_FEN, 'Nf3'), {
    from: 'g1',
    to: 'f3',
    promotion: null,
    uci: 'g1f3',
  });

  // Pawn capture (exd5)
  const scandinavianFen = 'rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq d6 0 2';
  assert.deepEqual(sanToUci(scandinavianFen, 'exd5'), {
    from: 'e4',
    to: 'd5',
    promotion: null,
    uci: 'e4d5',
  });

  // En passant capture (exd6)
  const epFen = 'rnbqkbnr/ppp1pppp/8/3pP3/8/8/PPPP1PPP/RNBQKBNR w KQkq d6 0 3';
  assert.deepEqual(sanToUci(epFen, 'exd6'), {
    from: 'e5',
    to: 'd6',
    promotion: null,
    uci: 'e5d6',
  });

  // File disambiguation (Nbd2 when both b1 and f3 knights can reach d2)
  const knightDisambigFen = '4k3/8/8/8/8/5N2/8/1N2K3 w - - 0 1';
  assert.deepEqual(sanToUci(knightDisambigFen, 'Nbd2'), {
    from: 'b1',
    to: 'd2',
    promotion: null,
    uci: 'b1d2',
  });
  assert.deepEqual(sanToUci(knightDisambigFen, 'Nfd2'), {
    from: 'f3',
    to: 'd2',
    promotion: null,
    uci: 'f3d2',
  });

  // Rank disambiguation (R1e2 when both e1 and e8 rooks can reach e2)
  const rookDisambigFen = '4R2k/8/8/8/8/8/8/4R2K w - - 0 1';
  assert.deepEqual(sanToUci(rookDisambigFen, 'R1e2'), {
    from: 'e1',
    to: 'e2',
    promotion: null,
    uci: 'e1e2',
  });
  assert.deepEqual(sanToUci(rookDisambigFen, 'R8e2'), {
    from: 'e8',
    to: 'e2',
    promotion: null,
    uci: 'e8e2',
  });

  // Kingside & Queenside Castling (White and Black)
  const castleWhiteFen = 'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1';
  assert.deepEqual(sanToUci(castleWhiteFen, 'O-O'), {
    from: 'e1',
    to: 'g1',
    promotion: null,
    uci: 'e1g1',
  });
  assert.deepEqual(sanToUci(castleWhiteFen, 'O-O-O'), {
    from: 'e1',
    to: 'c1',
    promotion: null,
    uci: 'e1c1',
  });

  const castleBlackFen = 'r3k2r/8/8/8/8/8/8/R3K2R b KQkq - 0 1';
  assert.deepEqual(sanToUci(castleBlackFen, 'O-O'), {
    from: 'e8',
    to: 'g8',
    promotion: null,
    uci: 'e8g8',
  });
  assert.deepEqual(sanToUci(castleBlackFen, 'O-O-O'), {
    from: 'e8',
    to: 'c8',
    promotion: null,
    uci: 'e8c8',
  });

  // Promotion with check (e8=Q+) and underpromotion (e8=N)
  const promoFen = '7k/4P3/8/8/8/8/8/4K3 w - - 0 1';
  assert.deepEqual(sanToUci(promoFen, 'e8=Q+'), {
    from: 'e7',
    to: 'e8',
    promotion: 'q',
    uci: 'e7e8q',
  });
  assert.deepEqual(sanToUci(promoFen, 'e8=N'), {
    from: 'e7',
    to: 'e8',
    promotion: 'n',
    uci: 'e7e8n',
  });

  // Capture checkmate (Qxh7#)
  const mateFen = 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4';
  assert.deepEqual(sanToUci(mateFen, 'Qxf7#'), {
    from: 'h5',
    to: 'f7',
    promotion: null,
    uci: 'h5f7',
  });

  // Illegal or malformed SAN returns null
  assert.equal(sanToUci(INITIAL_FEN, 'Ke2'), null);
  assert.equal(sanToUci(INITIAL_FEN, 'not-a-move'), null);
  assert.equal(sanToUci('invalid fen', 'e4'), null);
});

test('normalizeOpeningFromGame maps all 8 ChessNuts courses and returns null for unmapped openings', () => {
  const cases = [
    {
      game: { eco: 'https://www.chess.com/openings/Scotch-Game-Classical-Variation-4...Bc5' },
      expectedCourse: 'scotch_game',
      expectedNameContains: 'Scotch Game',
    },
    {
      game: { eco: 'https://www.chess.com/openings/Italian-Game-Giuoco-Piano-Game-3...Bc5' },
      expectedCourse: 'italian_starter',
      expectedNameContains: 'Italian Game',
    },
    {
      game: { eco: 'https://www.chess.com/openings/London-System-2...d5-3.e3' },
      expectedCourse: 'london_system',
      expectedNameContains: 'London System',
    },
    {
      game: { eco: 'https://www.chess.com/openings/Caro-Kann-Defense-Advance-Variation-3...Bf5' },
      expectedCourse: 'caro_kann',
      expectedNameContains: 'Caro-Kann',
    },
    {
      game: { eco: 'https://www.chess.com/openings/Slav-Defense-Modern-Line-3.Nf3' },
      expectedCourse: 'queens_gambit_slav',
      expectedNameContains: 'Slav Defense',
    },
    {
      game: { eco: 'https://www.chess.com/openings/Kings-Indian-Defense-3.Nc3-Bg7' },
      expectedCourse: 'kings_indian_defense',
      expectedNameContains: "King's Indian",
    },
    {
      game: { eco: 'https://www.chess.com/openings/Wayward-Queen-Attack-2...Nc6' },
      expectedCourse: 'anti_scholars_defense',
      expectedNameContains: 'Wayward Queen',
    },
    {
      game: {
        eco: 'https://www.chess.com/openings/Italian-Game-Knight-Attack-Fried-Liver-Attack',
        pgn: '[ECO "C57"]\n1. e4 e5',
      },
      expectedCourse: 'fried_liver_shield',
      expectedNameContains: 'Fried Liver',
    },
    {
      game: {
        pgn: '[ECO "B20"]\n[Opening "Sicilian Defense"]\n1. e4 c5',
      },
      expectedCourse: null,
      expectedNameContains: 'Sicilian Defense',
    },
  ];

  for (const c of cases) {
    const res = normalizeOpeningFromGame(c.game);
    assert.equal(res.recommendedCourseId, c.expectedCourse, `Expected ${c.expectedCourse} for ${res.openingName}`);
    assert.ok(
      res.openingName.includes(c.expectedNameContains),
      `Expected "${res.openingName}" to include "${c.expectedNameContains}"`
    );
  }
});

// ---------------------------------------------------------------------------
// chessComApi.js — sanitizeUsername, computeNextEloGoal, buildScoutingReport, fetchChessComCompanion
// ---------------------------------------------------------------------------

test('sanitizeUsername cleans input and computeNextEloGoal hits all milestones', () => {
  assert.equal(sanitizeUsername('  Acorn_Pawn-42!@#  '), 'acorn_pawn-42');
  assert.equal(sanitizeUsername('   '), '');
  assert.equal(sanitizeUsername(null), '');

  assert.equal(computeNextEloGoal(450), 800);
  assert.equal(computeNextEloGoal(799), 800);
  assert.equal(computeNextEloGoal(800), 1000);
  assert.equal(computeNextEloGoal(999), 1000);
  assert.equal(computeNextEloGoal(1000), 1200);
  assert.equal(computeNextEloGoal(1199), 1200);
  assert.equal(computeNextEloGoal(1200), 1400);
  assert.equal(computeNextEloGoal(1399), 1400);
  assert.equal(computeNextEloGoal(1400), 1600);
  assert.equal(computeNextEloGoal(1850), 1600);
});

test('buildScoutingReport filters Rapid/Blitz (max 20), computes W/D/L, timeout %, and topLeak with course matching', () => {
  const makeGame = ({
    id,
    time_class = 'rapid',
    white = 'acorn',
    black = 'rival',
    whiteResult = 'win',
    blackResult = 'checkmated',
    eco = 'https://www.chess.com/openings/Italian-Game-3...Bc5',
    end_time = 1700000000 + id * 100,
  }) => ({
    time_class,
    end_time,
    eco,
    white: { username: white, result: whiteResult },
    black: { username: black, result: blackResult },
  });

  const games = [
    // Bullet & daily should be ignored
    makeGame({ id: 1, time_class: 'bullet', whiteResult: 'timeout', blackResult: 'win' }),
    makeGame({ id: 2, time_class: 'daily', whiteResult: 'resigned', blackResult: 'win' }),

    // 3 Italian games: 2 wins, 1 draw (67% win -> NOT a leak)
    makeGame({ id: 3, whiteResult: 'win', blackResult: 'resigned', eco: 'https://www.chess.com/openings/Italian-Game-3...Bc5' }),
    makeGame({ id: 4, whiteResult: 'win', blackResult: 'checkmated', eco: 'https://www.chess.com/openings/Italian-Game-3...Nf6' }),
    makeGame({ id: 5, whiteResult: 'repetition', blackResult: 'repetition', eco: 'https://www.chess.com/openings/Italian-Game-4.c3' }),

    // 3 Caro-Kann games as Black: 0 wins, 1 draw (stalemate), 2 losses (1 timeout, 1 checkmated) -> 0% win -> TOP LEAK
    makeGame({ id: 6, time_class: 'blitz', white: 'rival', black: 'acorn', whiteResult: 'win', blackResult: 'timeout', eco: 'https://www.chess.com/openings/Caro-Kann-Defense-2.d4' }),
    makeGame({ id: 7, time_class: 'blitz', white: 'rival', black: 'acorn', whiteResult: 'win', blackResult: 'checkmated', eco: 'https://www.chess.com/openings/Caro-Kann-Defense-3.e5' }),
    makeGame({ id: 8, time_class: 'rapid', white: 'rival', black: 'acorn', whiteResult: 'stalemate', blackResult: 'stalemate', eco: 'https://www.chess.com/openings/Caro-Kann-Defense-3.Nc3' }),

    // 2 London System games: 1 win, 1 timeout loss (50% win)
    makeGame({ id: 9, whiteResult: 'win', blackResult: 'resigned', eco: 'https://www.chess.com/openings/London-System-2...d5' }),
    makeGame({ id: 10, whiteResult: 'timeout', blackResult: 'win', eco: 'https://www.chess.com/openings/London-System-2...Nf6' }),
  ];

  const report = buildScoutingReport('Acorn', games);
  assert.equal(report.gamesAnalyzed, 8);
  assert.equal(report.wins, 3);
  assert.equal(report.draws, 2);
  assert.equal(report.losses, 3);
  assert.equal(report.timeoutLosses, 2);
  assert.equal(report.timeoutLossPct, 67); // 2 of 3 losses on time
  assert.ok(report.topLeak);
  assert.equal(report.topLeak.openingName, 'Caro-Kann Defense');
  assert.equal(report.topLeak.winRate, 0);
  assert.equal(report.topLeak.games, 3);
  assert.equal(report.topLeak.recommendedCourseId, 'caro_kann');

  // Verify 20-game cap keeps only the latest 20
  const manyGames = Array.from({ length: 30 }, (_, idx) =>
    makeGame({ id: idx + 1, whiteResult: 'win', blackResult: 'resigned' })
  );
  const capped = buildScoutingReport('acorn', manyGames);
  assert.equal(capped.gamesAnalyzed, 20);

  // Fallback to lowest overall when no opening meets >= 2 games and < 60% win rate
  const singleGameReport = buildScoutingReport('acorn', [
    makeGame({ id: 1, whiteResult: 'win', blackResult: 'resigned', eco: 'https://www.chess.com/openings/Scotch-Game' }),
  ]);
  assert.ok(singleGameReport.topLeak);
  assert.equal(singleGameReport.topLeak.openingName, 'Scotch Game');
  assert.equal(singleGameReport.topLeak.recommendedCourseId, 'scotch_game');
});

test('fetchChessComCompanion handles 200 sync + cache + weeklyDelta, 404 not_found, and offline cache fallback', async () => {
  const storage = createMemoryStorage();
  let rating = 910;

  const mockFetch = async (url) => {
    if (url.endsWith('/player/missing_user/stats')) {
      return { ok: false, status: 404, json: async () => ({ code: 0 }) };
    }
    if (url.endsWith('/player/acorn_hero/stats')) {
      return {
        ok: true,
        status: 200,
        json: async () => ({
          chess_rapid: { last: { rating } },
          chess_blitz: { last: { rating: 820 } },
        }),
      };
    }
    if (url.endsWith('/player/acorn_hero/games/archives')) {
      return {
        ok: true,
        status: 200,
        json: async () => ({
          archives: ['https://api.chess.com/pub/player/acorn_hero/games/2026/12'],
        }),
      };
    }
    if (url.endsWith('/games/2026/12')) {
      return {
        ok: true,
        status: 200,
        json: async () => ({
          games: [
            {
              time_class: 'rapid',
              end_time: 1700000100,
              eco: 'https://www.chess.com/openings/Scotch-Game-3...exd4',
              white: { username: 'acorn_hero', result: 'checkmated' },
              black: { username: 'opponent', result: 'win' },
            },
            {
              time_class: 'rapid',
              end_time: 1700000200,
              eco: 'https://www.chess.com/openings/Scotch-Game-4.Nxd4',
              white: { username: 'acorn_hero', result: 'timeout' },
              black: { username: 'opponent', result: 'win' },
            },
          ],
        }),
      };
    }
    throw new Error(`Unexpected URL ${url}`);
  };

  // 1. Happy path 200 sync
  const res1 = await fetchChessComCompanion('  Acorn_Hero! ', {
    fetchFn: mockFetch,
    storage,
    now: () => Date.UTC(2026, 11, 15, 10, 0, 0),
  });
  assert.equal(res1.ok, true);
  assert.equal(res1.errorCode, null);
  assert.equal(res1.snapshot.username, 'acorn_hero');
  assert.equal(res1.snapshot.rapid, 910);
  assert.equal(res1.snapshot.blitz, 820);
  assert.equal(res1.snapshot.baselineRating, 910);
  assert.equal(res1.snapshot.weeklyDelta, 0);
  assert.equal(res1.snapshot.eloGoal, 1000);
  assert.equal(res1.snapshot.scouting.gamesAnalyzed, 2);
  assert.equal(res1.snapshot.scouting.timeoutLossPct, 50);
  assert.equal(res1.snapshot.scouting.topLeak.recommendedCourseId, 'scotch_game');
  assert.ok(storage.getItem(CHESSCOM_CACHE_KEY), 'Snapshot must be persisted under CHESSCOM_CACHE_KEY');

  // 2. Second sync 2 days later with higher rating tracks weeklyDelta against baselineRating
  rating = 945;
  const res2 = await fetchChessComCompanion('acorn_hero', {
    fetchFn: mockFetch,
    storage,
    now: () => Date.UTC(2026, 11, 17, 10, 0, 0),
  });
  assert.equal(res2.ok, true);
  assert.equal(res2.snapshot.baselineRating, 910);
  assert.equal(res2.snapshot.weeklyDelta, 35);

  // 3. 404 player not found
  const res404 = await fetchChessComCompanion('missing_user', {
    fetchFn: mockFetch,
    storage,
  });
  assert.equal(res404.ok, false);
  assert.equal(res404.errorCode, 'not_found');

  // 4. Offline network error falls back to persisted cached snapshot
  const offlineFetch = async () => {
    throw new Error('Network offline');
  };
  const resOffline = await fetchChessComCompanion('acorn_hero', {
    fetchFn: offlineFetch,
    storage,
  });
  assert.equal(resOffline.ok, false);
  assert.equal(resOffline.errorCode, 'network');
  assert.equal(resOffline.cached, true);
  assert.equal(resOffline.snapshot.rapid, 945);
  assert.equal(resOffline.snapshot.weeklyDelta, 35);

  // 5. loadChessComCache & clearChessComCache
  assert.equal(loadChessComCache(storage).username, 'acorn_hero');
  clearChessComCache(storage);
  assert.equal(loadChessComCache(storage), null);
});
