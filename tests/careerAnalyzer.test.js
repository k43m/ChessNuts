import test from 'node:test';
import assert from 'node:assert/strict';

import {
  CAREER_CACHE_KEY,
  parsePgnClocks,
  parseBaseTimeSec,
  buildWeeklyRoutine,
  analyzeCareerGames,
  analyzeLast20Progression,
  evaluateCoachDiagnostics,
  fetchFullChessComHistory,
  saveCareerCache,
  loadCareerCache,
} from '../src/integrations/careerAnalyzer.js';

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

function formatClock(totalSeconds) {
  const clamped = Math.max(0, totalSeconds);
  const h = Math.floor(clamped / 3600);
  const m = Math.floor((clamped % 3600) / 60);
  const s = (clamped % 60).toFixed(1).replace(/\.0$/, '');
  const mm = String(m).padStart(2, '0');
  const ss = s.includes('.') ? s.padStart(4, '0') : s.padStart(2, '0');
  return `${h}:${mm}:${ss}`;
}

/**
 * Helper to synthesize a valid Chess.com-style PGN with exact move count,
 * castling move number, and per-phase clock spends for the hero player.
 */
function buildSyntheticPgn({
  fullMoves = 34,
  heroColor = 'white',
  castleMove = null,
  baseSec = 300,
  spent1to10 = 45,
  spent11to20 = 95,
  spent21to30 = 70,
  endClockSec = null,
  result = '1-0',
} = {}) {
  const tokens = [];
  let heroClock = baseSec;
  let oppClock = baseSec;

  for (let m = 1; m <= fullMoves; m += 1) {
    let moveSpend = 3;
    if (m <= 10) moveSpend = spent1to10 / Math.min(10, fullMoves);
    else if (m <= 20) moveSpend = spent11to20 / Math.min(10, Math.max(1, fullMoves - 10));
    else if (m <= 30) moveSpend = spent21to30 / Math.min(10, Math.max(1, fullMoves - 20));
    else moveSpend = 2;

    heroClock = Math.max(1, heroClock - moveSpend);
    if (m === fullMoves && endClockSec !== null) {
      heroClock = endClockSec;
    }
    oppClock = Math.max(10, oppClock - 4);

    const whiteSan = heroColor === 'white' && castleMove === m ? 'O-O' : m === 1 ? 'd4' : 'Nf3';
    const blackSan = heroColor === 'black' && castleMove === m ? 'O-O' : m === 1 ? 'c6' : 'Nf6';
    const wClk = formatClock(heroColor === 'white' ? heroClock : oppClock);
    const bClk = formatClock(heroColor === 'black' ? heroClock : oppClock);

    tokens.push(`${m}. ${whiteSan} {[%clk ${wClk}]} ${m}... ${blackSan} {[%clk ${bClk}]}`);
  }

  return `[Event "Live Chess"]\n[Result "${result}"]\n\n${tokens.join(' ')} ${result}`;
}

test('parsePgnClocks parses H:MM:SS, H:MM:SS.d, and MM:SS timestamps into seconds', () => {
  const pgn = [
    '[Event "Live Chess"]',
    '1. d4 {[%clk 0:04:59.5]} 1... d5 {[%clk 0:05:00]}',
    '2. Bf4 {[%clk 0:04:55.2]} 2... Nf6 {[%clk 04:52.0]}',
    '3. e3 {[%clk 1:01:05]} 3... c5 {[%clk 0:00:09.4]}',
  ].join('\n');

  assert.deepEqual(parsePgnClocks(pgn), [299.5, 300, 295.2, 292, 3665, 9.4]);
  assert.deepEqual(parsePgnClocks('1. e4 e5 2. Nf3 Nc6 1-0'), []);
  assert.deepEqual(parsePgnClocks(''), []);
  assert.deepEqual(parsePgnClocks(null), []);
});

test('analyzeCareerGames filters by timeFilter (all/blitz/rapid) and computes clock burn, castling hygiene, lossPhase, timeTrouble & White/Black openings', () => {
  const hero = 'hk43m';
  const games = [];

  // 6 Blitz 5+0 White London games (2 wins, 4 losses: 3 endgame 35+ moves w/ <30s, 1 earlyMid 14 moves timeout)
  // 4 castled late (move 11), 2 never castled -> 67% castled, avg castle move 11.0
  for (let i = 0; i < 6; i += 1) {
    const isWin = i < 2;
    const isTimeout = i === 2;
    const fullMoves = i === 2 ? 14 : 36;
    const castleMove = i < 4 ? 11 : null;
    const endClockSec = isWin ? 85 : 12;
    games.push({
      time_class: 'blitz',
      time_control: '300',
      eco: 'https://www.chess.com/openings/London-System-2...d5-3.Bf4',
      white: { username: 'HK43M', result: isWin ? 'win' : isTimeout ? 'timeout' : 'checkmated' },
      black: { username: `opp_w_${i}`, result: isWin ? 'resigned' : 'win' },
      pgn: buildSyntheticPgn({
        fullMoves,
        heroColor: 'white',
        castleMove,
        baseSec: 300,
        spent1to10: 45,
        spent11to20: 95,
        spent21to30: 70,
        endClockSec,
        result: isWin ? '1-0' : '0-1',
      }),
    });
  }

  // 4 Blitz 5+0 Black Caro-Kann games (3 wins, 1 lateMid 25-move loss w/ 60s left)
  // All 4 castled on move 10
  for (let i = 0; i < 4; i += 1) {
    const isWin = i < 3;
    games.push({
      time_class: 'blitz',
      time_control: '300',
      eco: 'https://www.chess.com/openings/Caro-Kann-Defense-Advance-Variation',
      white: { username: `opp_b_${i}`, result: isWin ? 'resigned' : 'win' },
      black: { username: hero, result: isWin ? 'win' : 'resigned' },
      pgn: buildSyntheticPgn({
        fullMoves: 25,
        heroColor: 'black',
        castleMove: 10,
        baseSec: 300,
        spent1to10: 40,
        spent11to20: 90,
        spent21to30: 60,
        endClockSec: 60,
        result: isWin ? '0-1' : '1-0',
      }),
    });
  }

  // 2 Rapid 10+0 games (1 win as White Scotch, 1 draw as Black Italian) + 1 Bullet + 1 Daily (ignored)
  games.push({
    time_class: 'rapid',
    time_control: '600',
    eco: 'https://www.chess.com/openings/Scotch-Game-3...exd4',
    white: { username: hero, result: 'win' },
    black: { username: 'rapid_opp', result: 'checkmated' },
    pgn: buildSyntheticPgn({
      fullMoves: 22,
      heroColor: 'white',
      castleMove: 7,
      baseSec: 600,
      spent1to10: 50,
      spent11to20: 120,
      spent21to30: 20,
      result: '1-0',
    }),
  });
  games.push({
    time_class: 'rapid',
    time_control: '600',
    eco: 'https://www.chess.com/openings/Italian-Game-3...Bc5',
    white: { username: 'rapid_opp_2', result: 'agreed' },
    black: { username: hero, result: 'agreed' },
    pgn: buildSyntheticPgn({
      fullMoves: 8, // < 10 moves -> excluded from castling eligibleGames
      heroColor: 'black',
      castleMove: null,
      baseSec: 600,
      spent1to10: 30,
      result: '1/2-1/2',
    }),
  });
  games.push({
    time_class: 'bullet',
    time_control: '60',
    eco: 'https://www.chess.com/openings/London-System',
    white: { username: hero, result: 'win' },
    black: { username: 'bullet_opp', result: 'timeout' },
    pgn: '1. d4 d5 2. Bf4 1-0',
  });
  games.push({
    time_class: 'daily',
    time_control: '1/86400',
    eco: 'https://www.chess.com/openings/London-System',
    white: { username: hero, result: 'win' },
    black: { username: 'daily_opp', result: 'resigned' },
    pgn: '1. d4 d5 1-0',
  });

  // 1. All time filter -> 10 blitz + 2 rapid + 1 bullet = 13 (daily ignored)
  const allReport = analyzeCareerGames('HK43M', games, { timeFilter: 'all' });
  assert.equal(allReport.gamesAnalyzed, 13);
  assert.equal(allReport.timeFilter, 'all');

  // 2. Rapid filter -> only 2 rapid games
  const rapidReport = analyzeCareerGames('HK43M', games, { timeFilter: 'rapid' });
  assert.equal(rapidReport.gamesAnalyzed, 2);
  assert.equal(rapidReport.wins, 1);
  assert.equal(rapidReport.draws, 1);
  assert.equal(rapidReport.losses, 0);
  assert.equal(rapidReport.castling.eligibleGames, 1); // 8-move draw excluded
  assert.equal(rapidReport.castling.castleRatePct, 100);
  assert.equal(rapidReport.castling.avgCastleMove, 7);

  // 3. Blitz filter -> exact 10 Blitz games
  const blitz = analyzeCareerGames('HK43M', games, { timeFilter: 'blitz' });
  assert.equal(blitz.gamesAnalyzed, 10);
  assert.equal(blitz.wins, 5);
  assert.equal(blitz.draws, 0);
  assert.equal(blitz.losses, 5);
  assert.equal(blitz.winRate, 50);

  // White vs Black breakdown
  assert.equal(blitz.white.games, 6);
  assert.equal(blitz.white.wins, 2);
  assert.equal(blitz.white.winPct, 33);
  assert.equal(blitz.black.games, 4);
  assert.equal(blitz.black.wins, 3);
  assert.equal(blitz.black.winPct, 75);

  // Timeout & low-time losses (<30s)
  assert.equal(blitz.timeoutLosses, 1);
  assert.equal(blitz.timeoutLossPct, 20);
  assert.equal(blitz.timeTrouble.lowTimeLosses, 4); // 4 London losses ended at 12s
  assert.equal(blitz.timeTrouble.lowTimeLossPct, 80);

  // Loss phase breakdown: 0 opening, 1 earlyMid (14m), 1 lateMid (25m), 3 endgame (36m)
  assert.deepEqual(blitz.lossPhase, {
    opening: 0,
    earlyMid: 1,
    lateMid: 1,
    endgame: 3,
  });

  // Castling hygiene: 10 eligible, 8 castled (4 at move 11, 4 at move 10 -> avg 10.5), 2 not castled
  assert.equal(blitz.castling.eligibleGames, 10);
  assert.equal(blitz.castling.castledGames, 8);
  assert.equal(blitz.castling.notCastledGames, 2);
  assert.equal(blitz.castling.castleRatePct, 80);
  assert.equal(blitz.castling.avgCastleMove, 10.5);
  assert.equal(blitz.castling.winRateCastledPct, 63); // 5/8
  assert.equal(blitz.castling.winRateNotCastledPct, 0); // 0/2

  // Clock burn (%-normalized & seconds)
  assert.equal(blitz.clockBurn.gamesWithClocks, 10);
  assert.equal(blitz.clockBurn.mixedTimeControls, false);
  assert.ok(blitz.clockBurn.moves1to10AvgSec >= 40 && blitz.clockBurn.moves1to10AvgSec <= 46);
  assert.ok(blitz.clockBurn.moves11to20AvgSec >= 90 && blitz.clockBurn.moves11to20AvgSec <= 96);
  assert.ok(blitz.clockBurn.moves21to30AvgSec >= 65 && blitz.clockBurn.moves21to30AvgSec <= 75);
  assert.ok(blitz.clockBurn.moves1to10AvgPct >= 13 && blitz.clockBurn.moves1to10AvgPct <= 16);
  assert.ok(blitz.clockBurn.moves11to20AvgPct >= 30 && blitz.clockBurn.moves11to20AvgPct <= 33);
  assert.ok(blitz.clockBurn.moves21to30AvgPct >= 21 && blitz.clockBurn.moves21to30AvgPct <= 25);
  assert.equal(allReport.clockBurn.mixedTimeControls, true);

  // Top White & Black openings with recommendedCourseId
  assert.equal(blitz.topWhiteOpenings.length, 1);
  assert.equal(blitz.topWhiteOpenings[0].openingName, 'London System');
  assert.equal(blitz.topWhiteOpenings[0].games, 6);
  assert.equal(blitz.topWhiteOpenings[0].winPct, 33);
  assert.equal(blitz.topWhiteOpenings[0].recommendedCourseId, 'london_system');

  assert.equal(blitz.topBlackOpenings.length, 1);
  assert.ok(blitz.topBlackOpenings[0].openingName.includes('Caro-Kann'));
  assert.equal(blitz.topBlackOpenings[0].games, 4);
  assert.equal(blitz.topBlackOpenings[0].winPct, 75);
  assert.equal(blitz.topBlackOpenings[0].recommendedCourseId, 'caro_kann');

  // Diagnostics are priority-ranked descending, with positive strength last (priorityRank: null)
  // Note: time_trouble_flagging requires >= 6 losses (blitz has 5 here, so guarded cleanly)
  const diagIds = blitz.diagnostics.map((d) => d.ruleId);
  for (const expectedId of [
    'middlegame_clock_freeze',
    'late_or_missed_castling',
    'endgame_scramble_collapse',
    'white_opening_conversion',
    'strong_opening_foundation',
    'tilt_requeue_spiral',
    'checkmate_blindness',
  ]) {
    assert.ok(diagIds.includes(expectedId), `Expected diagnostic ${expectedId} to fire`);
  }
  assert.equal(diagIds.includes('time_trouble_flagging'), false);
  // Dynamic weeklyRoutine contains top 3 actionable diagnostics (never positive cards)
  assert.equal(blitz.weeklyRoutine.length, 3);
  assert.deepEqual(
    blitz.weeklyRoutine.map((r) => r.ruleId),
    blitz.diagnostics.filter((d) => d.severity !== 'positive').slice(0, 3).map((d) => d.ruleId)
  );
  const actionable = blitz.diagnostics.filter((d) => d.severity !== 'positive');
  const strengths = blitz.diagnostics.filter((d) => d.severity === 'positive');
  assert.equal(strengths.length, 1);
  assert.equal(strengths[0].ruleId, 'strong_opening_foundation');
  assert.equal(strengths[0].priorityRank, null);
  assert.equal(strengths[0].priorityScore, 10);
  assert.equal(blitz.diagnostics[blitz.diagnostics.length - 1].ruleId, 'strong_opening_foundation');
  for (let i = 0; i < actionable.length; i += 1) {
    assert.equal(actionable[i].priorityRank, i + 1);
    assert.equal(actionable[i].offAppKey, `analyzer.advice.${actionable[i].ruleId}.off_app`);
    assert.ok(typeof actionable[i].category === 'string' && actionable[i].category.length > 0);
    if (i > 0) {
      assert.ok(actionable[i - 1].priorityScore >= actionable[i].priorityScore);
    }
  }
});

test('evaluateCoachDiagnostics enforces V3.3 + V3.4 thresholds, sample guards, priorityScore ranking, category, priorityRank, and offAppKey', () => {
  // 1. Sample size below 5 -> zero diagnostics fire
  const tinyReport = {
    losses: 4,
    timeoutLossPct: 75,
    white: { games: 4, winPct: 75 },
    black: { games: 4, winPct: 25 },
    clockBurn: { gamesWithClocks: 4, moves1to10AvgSec: 30, moves11to20AvgSec: 120 },
    castling: { eligibleGames: 4, castleRatePct: 25, avgCastleMove: 14 },
    timeTrouble: { lowTimeLosses: 4, lowTimeLossPct: 100 },
    lossPhase: { opening: 2, earlyMid: 1, lateMid: 0, endgame: 1 },
    tilt: { requeueWindowSec: 900, tiltLosses: 3, tiltLossPct: 75, maxLossStreak: 4 },
    terminations: {
      checkmatedLosses: 2,
      checkmatedPct: 50,
      resignedLosses: 2,
      earlyResignLosses: 2,
      earlyResignPct: 50,
      abandonedLosses: 2,
    },
    topWhiteOpenings: [{ openingName: 'London System', games: 4, winPct: 25, recommendedCourseId: 'london_system' }],
    topBlackOpenings: [{ openingName: 'Caro-Kann Defense', games: 4, winPct: 25, recommendedCourseId: 'caro_kann' }],
  };
  assert.deepEqual(evaluateCoachDiagnostics(tinyReport), []);

  // 2. Healthy stats (above thresholds) -> only strong_opening_foundation fires with priorityRank: null
  const healthyReport = {
    losses: 10,
    timeoutLossPct: 10,
    white: { games: 12, winPct: 58 },
    black: { games: 10, winPct: 50 },
    clockBurn: { gamesWithClocks: 20, moves1to10AvgSec: 40, moves11to20AvgSec: 55 },
    castling: { eligibleGames: 20, castleRatePct: 85, avgCastleMove: 7.5 },
    timeTrouble: { lowTimeLosses: 1, lowTimeLossPct: 10 },
    lossPhase: { opening: 1, earlyMid: 4, lateMid: 3, endgame: 2 },
    tilt: { requeueWindowSec: 900, tiltLosses: 1, tiltLossPct: 10, maxLossStreak: 2 },
    terminations: {
      checkmatedLosses: 2,
      checkmatedPct: 20,
      resignedLosses: 5,
      earlyResignLosses: 1,
      earlyResignPct: 10,
      abandonedLosses: 0,
    },
    topWhiteOpenings: [{ openingName: 'London System', games: 12, winPct: 58, recommendedCourseId: 'london_system' }],
    topBlackOpenings: [{ openingName: 'Caro-Kann Defense', games: 10, winPct: 50, recommendedCourseId: 'caro_kann' }],
  };
  const healthyDiag = evaluateCoachDiagnostics(healthyReport);
  assert.equal(healthyDiag.length, 1);
  assert.equal(healthyDiag[0].ruleId, 'strong_opening_foundation');
  assert.equal(healthyDiag[0].category, 'opening');
  assert.equal(healthyDiag[0].severity, 'positive');
  assert.equal(healthyDiag[0].priorityScore, 10);
  assert.equal(healthyDiag[0].priorityRank, null);
  assert.equal(healthyDiag[0].titleKey, 'analyzer.advice.strong_opening_foundation.title');
  assert.equal(healthyDiag[0].bodyKey, 'analyzer.advice.strong_opening_foundation.body');
  assert.equal(healthyDiag[0].actionKey, 'analyzer.advice.strong_opening_foundation.action');
  assert.equal(healthyDiag[0].offAppKey, 'analyzer.advice.strong_opening_foundation.off_app');
  assert.equal(healthyDiag[0].targetType, 'course');
  assert.equal(healthyDiag[0].targetId, 'middlegame_lab');
  assert.deepEqual(healthyDiag[0].params, { openingLossPct: 10 });

  // 3. All 5 new V3.4 rules fire with exact priorityScore, category, targetType, targetId, and params
  const allNewLeaksReport = {
    losses: 10,
    timeoutLossPct: 10,
    white: { games: 10, winPct: 65 },
    black: { games: 10, winPct: 35 }, // < 45 and gap 30 >= 15 -> score = clamp(48 + 8 + 10.5) = 67
    clockBurn: { gamesWithClocks: 10, moves1to10AvgSec: 40, moves11to20AvgSec: 50 },
    castling: { eligibleGames: 10, castleRatePct: 90, avgCastleMove: 7.0 },
    timeTrouble: { lowTimeLosses: 1, lowTimeLossPct: 10 },
    lossPhase: { opening: 3, earlyMid: 3, lateMid: 2, endgame: 2 }, // 30% opening -> early_opening_blunders (score = clamp(68 + 12*1.1) = 81)
    tilt: { requeueWindowSec: 900, tiltLosses: 4, tiltLossPct: 40, maxLossStreak: 5 }, // score = clamp(70 + 16 + 8) = 94
    terminations: {
      checkmatedLosses: 5,
      checkmatedPct: 50, // score = clamp(66 + 22*0.9) = 86
      resignedLosses: 3,
      earlyResignLosses: 3,
      earlyResignPct: 30, // score = clamp(44 + 3.5 + 4) = 52
      abandonedLosses: 2,
    },
    topWhiteOpenings: [{ openingName: 'London System', games: 10, winPct: 65, recommendedCourseId: 'london_system' }],
    topBlackOpenings: [{ openingName: "King's Indian Defense", games: 10, winPct: 35, recommendedCourseId: 'kings_indian_defense' }],
  };
  const newDiag = evaluateCoachDiagnostics(allNewLeaksReport);
  assert.deepEqual(
    newDiag.map((d) => ({
      ruleId: d.ruleId,
      category: d.category,
      priorityScore: d.priorityScore,
      priorityRank: d.priorityRank,
      targetType: d.targetType,
      targetId: d.targetId,
    })),
    [
      {
        ruleId: 'tilt_requeue_spiral',
        category: 'psychology',
        priorityScore: 94,
        priorityRank: 1,
        targetType: 'track',
        targetId: 'blunder_radar',
      },
      {
        ruleId: 'checkmate_blindness',
        category: 'tactics',
        priorityScore: 86,
        priorityRank: 2,
        targetType: 'course',
        targetId: 'tactics_calc',
      },
      {
        ruleId: 'early_opening_blunders',
        category: 'opening',
        priorityScore: 81,
        priorityRank: 3,
        targetType: 'tab',
        targetId: 'openings',
      },
      {
        ruleId: 'color_imbalance_black',
        category: 'color',
        priorityScore: 67,
        priorityRank: 4,
        targetType: 'course',
        targetId: 'kings_indian_defense',
      },
      {
        ruleId: 'early_resign_abandon',
        category: 'psychology',
        priorityScore: 52,
        priorityRank: 5,
        targetType: 'sparring',
        targetId: 'sparring_bot',
      },
    ]
  );
  // Mutual exclusion: strong_opening_foundation must NOT fire alongside early_opening_blunders
  assert.equal(newDiag.some((d) => d.ruleId === 'strong_opening_foundation'), false);

  // Fallback targetId for color_imbalance_black when topBlackOpening has no recommendedCourseId -> 'caro_kann'
  const fallbackBlackReport = {
    ...allNewLeaksReport,
    topBlackOpenings: [{ openingName: 'Unmapped Black Opening', games: 10, winPct: 35, recommendedCourseId: null }],
  };
  const colorCard = evaluateCoachDiagnostics(fallbackBlackReport).find(
    (d) => d.ruleId === 'color_imbalance_black'
  );
  assert.equal(colorCard.targetId, 'caro_kann');
  assert.deepEqual(colorCard.params, { blackWinPct: 35, whiteWinPct: 65, blackGames: 10 });

  // 4. Ratio trigger on middlegame_clock_freeze + fallback recommendedCourseId on white_opening_conversion
  const ratioReport = {
    losses: 10,
    timeoutLossPct: 18, // exact boundary >= 18 fires time_trouble_flagging (score 62)
    white: { games: 6, winPct: 45 },
    black: { games: 4, winPct: 50 },
    clockBurn: { gamesWithClocks: 5, moves1to10AvgSec: 30, moves11to20AvgSec: 55 }, // 55 > 51 -> score = clamp(68 + (55/30 - 1.7)*12) = 70
    castling: { eligibleGames: 5, castleRatePct: 79, avgCastleMove: 8.0 }, // score = clamp(64 + 0.7) = 65
    timeTrouble: { lowTimeLosses: 1, lowTimeLossPct: 10 },
    lossPhase: { opening: 2, earlyMid: 2, lateMid: 2, endgame: 4 }, // opening 20% -> early_opening_blunders (70), endgame 40% -> 50
    topWhiteOpenings: [{ openingName: 'Vienna Game', games: 6, winPct: 45, recommendedCourseId: null }], // score 49
  };
  const ratioDiag = evaluateCoachDiagnostics(ratioReport);
  // middlegame_clock_freeze (70, canonical 1) beats early_opening_blunders (70, canonical 9) on tie-breaker!
  assert.deepEqual(
    ratioDiag.map((d) => d.ruleId),
    [
      'middlegame_clock_freeze',
      'early_opening_blunders',
      'late_or_missed_castling',
      'time_trouble_flagging',
      'endgame_scramble_collapse',
      'white_opening_conversion',
    ]
  );
  const whiteRule = ratioDiag.find((d) => d.ruleId === 'white_opening_conversion');
  assert.equal(whiteRule.targetId, 'middlegame_lab');
  assert.deepEqual(whiteRule.params, { openingName: 'Vienna Game', games: 6, winPct: 45 });
});

test('analyzeCareerGames sorts games chronologically by end_time and computes tilt (<= 900s + maxLossStreak) and terminations', () => {
  const hero = 'tilt_tester';
  const baseTime = 1700000000;

  // Deliberately shuffle input order to prove chronological sorting by end_time!
  const games = [
    // #5 (end_time +3200): loss (abandoned) -> >900s after #4 (+1400) so NOT tilt, breaks nothing (streak 1 after win? Wait #4 is win)
    {
      time_class: 'blitz',
      time_control: '300',
      end_time: baseTime + 3200,
      white: { username: hero, result: 'abandoned', rating: 820 },
      black: { username: 'opp5', result: 'win' },
      pgn: buildSyntheticPgn({ fullMoves: 6, heroColor: 'white', result: '0-1' }),
    },
    // #2 (end_time +400): loss (resigned move 15 -> earlyResign), 400s after #1 loss -> TILT #1! (streak 2)
    {
      time_class: 'blitz',
      time_control: '300',
      end_time: baseTime + 400,
      white: { username: hero, result: 'resigned', rating: 840 },
      black: { username: 'opp2', result: 'win' },
      pgn: buildSyntheticPgn({ fullMoves: 15, heroColor: 'white', result: '0-1' }),
    },
    // #4 (end_time +1400): win -> resets streak
    {
      time_class: 'blitz',
      time_control: '300',
      end_time: baseTime + 1400,
      white: { username: hero, result: 'win', rating: 850 },
      black: { username: 'opp4', result: 'resigned' },
      pgn: buildSyntheticPgn({ fullMoves: 24, heroColor: 'white', result: '1-0' }),
    },
    // #1 (end_time +0): loss (checkmated move 26) -> streak 1
    {
      time_class: 'blitz',
      time_control: '300',
      end_time: baseTime,
      white: { username: hero, result: 'checkmated', rating: 850 },
      black: { username: 'opp1', result: 'win' },
      pgn: buildSyntheticPgn({ fullMoves: 26, heroColor: 'white', result: '0-1' }),
    },
    // #3 (end_time +1300): loss (resigned move 25 -> NOT early resign), 900s exact boundary after #2 -> TILT #2! (streak 3)
    {
      time_class: 'blitz',
      time_control: '300',
      end_time: baseTime + 1300,
      white: { username: hero, result: 'resigned', rating: 830 },
      black: { username: 'opp3', result: 'win' },
      pgn: buildSyntheticPgn({ fullMoves: 25, heroColor: 'white', result: '0-1' }),
    },
    // #6 (end_time +4200): loss (abandoned), 1000s after #5 (> 900s) -> NOT tilt, streak 2
    {
      time_class: 'blitz',
      time_control: '300',
      end_time: baseTime + 4200,
      white: { username: hero, result: 'abandoned', rating: 810 },
      black: { username: 'opp6', result: 'win' },
      pgn: buildSyntheticPgn({ fullMoves: 8, heroColor: 'white', result: '0-1' }),
    },
    // #7 (end_time +4700): loss (checkmated move 18), 500s after #6 -> TILT #3! (streak 3)
    {
      time_class: 'blitz',
      time_control: '300',
      end_time: baseTime + 4700,
      white: { username: hero, result: 'checkmated', rating: 800 },
      black: { username: 'opp7', result: 'win' },
      pgn: buildSyntheticPgn({ fullMoves: 18, heroColor: 'white', result: '0-1' }),
    },
    // #8 (end_time +5100): loss (resigned move 12 -> earlyResign), 400s after #7 -> TILT #4! (streak 4)
    {
      time_class: 'blitz',
      time_control: '300',
      end_time: baseTime + 5100,
      white: { username: hero, result: 'resigned', rating: 790 },
      black: { username: 'opp8', result: 'win' },
      pgn: buildSyntheticPgn({ fullMoves: 12, heroColor: 'white', result: '0-1' }),
    },
  ];

  const report = analyzeCareerGames(hero, games, { timeFilter: 'blitz' });
  assert.equal(report.gamesAnalyzed, 8);
  assert.equal(report.losses, 7);

  // Tilt: 4 tilt losses (#2, #3, #7, #8) out of 7 losses = 57%, longest loss streak = 4 (#5..#8)
  assert.deepEqual(report.tilt, {
    requeueWindowSec: 900,
    tiltLosses: 4,
    tiltLossPct: 57,
    maxLossStreak: 4,
  });

  // Terminations: 2 checkmated (29%), 3 resigned (2 early <=20m = 29%), 2 abandoned
  assert.deepEqual(report.terminations, {
    checkmatedLosses: 2,
    checkmatedPct: 29,
    resignedLosses: 3,
    earlyResignLosses: 2,
    earlyResignPct: 29,
    abandonedLosses: 2,
  });

  const ids = report.diagnostics.map((d) => d.ruleId);
  assert.ok(ids.includes('tilt_requeue_spiral'));
  assert.ok(ids.includes('checkmate_blindness'));
  assert.ok(ids.includes('early_resign_abandon'));
});

test('analyzeLast20Progression computes improving, warning, steady, insufficient_baseline, colorDipAlert & dominant time_class Elo guard', () => {
  const hero = 'hk43m';
  const baseTs = 1700100000;

  function makeBatch(count, startIndex, config) {
    const out = [];
    for (let i = 0; i < count; i += 1) {
      const idx = startIndex + i;
      const isWhite = config.whitePattern ? config.whitePattern(i) : i % 2 === 0;
      const isWin = config.winPattern(i, isWhite);
      const rating =
        typeof config.ratingFn === 'function' ? config.ratingFn(i) : config.rating || 700;
      const tc = typeof config.timeClassFn === 'function' ? config.timeClassFn(i) : 'blitz';
      const baseSec = tc === 'rapid' ? 600 : 300;
      const castleMove = config.castlePattern(i) ? 7 : null;
      const lowTime = !isWin && config.lowTimePattern(i);
      const spent11to20 = config.midSec ?? 80;

      out.push({
        time_class: tc,
        time_control: String(baseSec),
        end_time: baseTs + idx * 1800,
        eco: isWhite
          ? 'https://www.chess.com/openings/London-System'
          : 'https://www.chess.com/openings/Caro-Kann-Defense',
        white: {
          username: isWhite ? hero : `opp_${idx}`,
          result: isWhite ? (isWin ? 'win' : 'resigned') : isWin ? 'resigned' : 'win',
          rating: isWhite ? rating : 700,
        },
        black: {
          username: isWhite ? `opp_${idx}` : hero,
          result: isWhite ? (isWin ? 'resigned' : 'win') : isWin ? 'win' : 'resigned',
          rating: isWhite ? 700 : rating,
        },
        pgn: buildSyntheticPgn({
          fullMoves: 26,
          heroColor: isWhite ? 'white' : 'black',
          castleMove,
          baseSec,
          spent1to10: 35,
          spent11to20,
          spent21to30: 40,
          endClockSec: lowTime ? 10 : 80,
          result: isWhite ? (isWin ? '1-0' : '0-1') : isWin ? '0-1' : '1-0',
        }),
      });
    }
    return out;
  }

  // 1. Insufficient baseline (< 25 games with default recentCount=20, minBaselineGames=5)
  const shortGames = makeBatch(18, 0, {
    winPattern: (i) => i % 2 === 0,
    castlePattern: () => true,
    lowTimePattern: () => false,
    ratingFn: (i) => 700 + i * 2,
  });
  const insuff = analyzeLast20Progression(hero, shortGames, { timeFilter: 'blitz' });
  assert.equal(insuff.hasBaseline, false);
  assert.equal(insuff.verdict, 'insufficient_baseline');
  assert.equal(insuff.recentGamesCount, 18);
  assert.equal(insuff.baselineGamesCount, 0);
  assert.equal(insuff.gamesNeededForBaseline, 7);
  assert.equal(insuff.baselineReport, null);
  assert.equal(insuff.recentReport.gamesAnalyzed, 18);

  // 2. Improving verdict (baseline weak -> recent 20 strong across Elo, winRate, clock, castling, lowTime, colors)
  // Both batches have >= 6 losses so lowTimeLoss KPI is statistically valid under V3.5 >= 6 guard!
  const weakBaseline = makeBatch(20, 0, {
    winPattern: (i) => i % 4 === 0, // 25% win rate (15 losses)
    castlePattern: (i) => i < 8, // 40% castle rate
    lowTimePattern: () => true, // 100% low-time losses
    midSec: 110,
    rating: 650,
  });
  const strongRecent = makeBatch(20, 20, {
    winPattern: (i) => i < 14, // 70% win rate (6 losses)
    castlePattern: () => true, // 100% castle rate
    lowTimePattern: () => false, // 0% low-time losses
    midSec: 65,
    ratingFn: (i) => 660 + i * 3, // +57 Elo
  });
  const improving = analyzeLast20Progression(hero, [...weakBaseline, ...strongRecent], {
    timeFilter: 'blitz',
  });
  assert.equal(improving.hasBaseline, true);
  assert.equal(improving.verdict, 'improving');
  assert.ok(improving.score >= 5);
  assert.equal(improving.improvedCount, 6);
  assert.equal(improving.regressedCount, 0);
  assert.equal(improving.kpis.eloDelta.status, 'improved');
  assert.equal(improving.kpis.clockMid11to20.status, 'improved');
  assert.equal(improving.kpis.clockMid11to20.higherIsBetter, false);
  assert.equal(improving.kpis.lowTimeLoss.status, 'improved');
  assert.equal(improving.kpis.lowTimeLoss.higherIsBetter, false);
  assert.equal(improving.colorDipAlert, null);
  assert.equal(improving.recentReport.gamesAnalyzed, 20);
  assert.equal(improving.baselineReport.gamesAnalyzed, 20);

  // 3. Warning verdict (strong baseline -> slumping recent 20, >= 6 losses in both windows)
  const slumpingRecent = makeBatch(20, 20, {
    winPattern: (i) => i % 5 === 0, // 20% win rate (16 losses)
    castlePattern: (i) => i < 6, // 30% castle rate
    lowTimePattern: () => true, // 100% low-time losses
    midSec: 120,
    ratingFn: (i) => 750 - i * 3, // -57 Elo
  });
  const strongBaseline = makeBatch(20, 0, {
    winPattern: (i) => i < 14, // 70% win rate (6 losses)
    castlePattern: () => true, // 100% castle rate
    lowTimePattern: () => false, // 0% low-time losses
    midSec: 60,
    rating: 750,
  });
  const warning = analyzeLast20Progression(hero, [...strongBaseline, ...slumpingRecent], {
    timeFilter: 'blitz',
  });
  assert.equal(warning.hasBaseline, true);
  assert.equal(warning.verdict, 'warning');
  assert.ok(warning.score <= -5);
  assert.equal(warning.regressedCount, 6);

  // 4. Steady verdict + sudden Black colorDipAlert hidden by White surge (HK43M pattern!)
  //    Baseline: White 50%, Black 50% (overall 50%). Recent: White 80% (+30%), Black 20% (-30%) (overall 50%!).
  const balancedBaseline = makeBatch(20, 0, {
    winPattern: (i, isWhite) => (isWhite ? i < 10 : i < 10), // 5W/5L each -> 50% W, 50% B
    castlePattern: () => true,
    lowTimePattern: () => false,
    midSec: 70,
    rating: 700,
  });
  const splitRecent = makeBatch(20, 20, {
    winPattern: (i, isWhite) => (isWhite ? i < 16 : i < 4), // 8/10 W (80%), 2/10 B (20%)
    castlePattern: () => true,
    lowTimePattern: () => false,
    midSec: 70,
    rating: 700,
  });
  const steadySplit = analyzeLast20Progression(hero, [...balancedBaseline, ...splitRecent], {
    timeFilter: 'blitz',
  });
  assert.equal(steadySplit.hasBaseline, true);
  assert.equal(steadySplit.verdict, 'steady');
  assert.equal(steadySplit.score, 0);
  assert.equal(steadySplit.kpis.whiteWin.status, 'improved');
  assert.equal(steadySplit.kpis.whiteWin.delta, 30);
  assert.equal(steadySplit.kpis.blackWin.status, 'regressed');
  assert.equal(steadySplit.kpis.blackWin.delta, -30);
  assert.deepEqual(steadySplit.kpis.colorBalance, { status: 'steady', score: 0 });
  assert.deepEqual(steadySplit.colorDipAlert, {
    side: 'black',
    delta: -30,
    otherSide: 'white',
    otherDelta: 30,
  });

  // 5. Dominant time_class guard under timeFilter === 'all' prevents fake Rapid(900) - Blitz(610) swing!
  const mixedBaseline = makeBatch(10, 0, {
    winPattern: (i) => i % 2 === 0,
    castlePattern: () => true,
    lowTimePattern: () => false,
    midSec: 70,
    rating: 600,
  });
  const mixedRecent = makeBatch(20, 10, {
    winPattern: (i) => i % 2 === 0,
    castlePattern: () => true,
    lowTimePattern: () => false,
    midSec: 70,
    // 16 Blitz games (610 -> 630 = +20) mixed with 4 Rapid games at 900!
    timeClassFn: (i) => (i === 0 || i === 5 || i === 12 || i === 19 ? 'rapid' : 'blitz'),
    ratingFn: (i) =>
      i === 0 || i === 5 || i === 12 || i === 19 ? 900 : 610 + Math.round((i / 18) * 20),
  });
  const mixedProg = analyzeLast20Progression(hero, [...mixedBaseline, ...mixedRecent], {
    timeFilter: 'all',
  });
  assert.equal(mixedProg.eloTimeClass, 'blitz');
  assert.ok(
    mixedProg.kpis.eloDelta.delta >= 15 && mixedProg.kpis.eloDelta.delta <= 25,
    `Expected clean Blitz Elo delta around +20 (not polluted by 900 Rapid), got ${mixedProg.kpis.eloDelta.delta}`
  );
  assert.equal(mixedProg.kpis.eloDelta.status, 'improved');
});

test('fetchFullChessComHistory loops up to maxArchives with onProgress and handles 404/network errors', async () => {
  const archiveUrls = [
    'https://api.chess.com/pub/player/hk43m/games/2026/08',
    'https://api.chess.com/pub/player/hk43m/games/2026/09',
    'https://api.chess.com/pub/player/hk43m/games/2026/10',
    'https://api.chess.com/pub/player/hk43m/games/2026/11',
  ];
  const fetchedUrls = [];
  const progressEvents = [];

  const mockFetch = async (url) => {
    fetchedUrls.push(url);
    if (url.endsWith('/player/ghost_user/games/archives')) {
      return { ok: false, status: 404, json: async () => ({}) };
    }
    if (url.endsWith('/player/hk43m/games/archives')) {
      return { ok: true, status: 200, json: async () => ({ archives: archiveUrls }) };
    }
    const month = url.slice(-2);
    return {
      ok: true,
      status: 200,
      json: async () => ({ games: [{ id: `g_${month}_1` }, { id: `g_${month}_2` }] }),
    };
  };

  // 1. Multi-month fetch capped at latest 2 archives
  const okRes = await fetchFullChessComHistory('HK43M', {
    maxArchives: 2,
    fetchFn: mockFetch,
    onProgress: (p) => progressEvents.push(p),
  });
  assert.equal(okRes.ok, true);
  assert.equal(okRes.username, 'hk43m');
  assert.equal(okRes.archivesFetched, 2);
  assert.equal(okRes.totalArchives, 4);
  assert.equal(okRes.games.length, 4);
  assert.deepEqual(progressEvents, [
    { current: 1, total: 2 },
    { current: 2, total: 2 },
  ]);
  assert.deepEqual(fetchedUrls.slice(1), archiveUrls.slice(-2));

  // 2. 404 not_found
  const res404 = await fetchFullChessComHistory('ghost_user', { fetchFn: mockFetch });
  assert.deepEqual(res404, { ok: false, errorCode: 'not_found' });

  // 3. Network error
  const resNet = await fetchFullChessComHistory('hk43m', {
    fetchFn: async () => {
      throw new Error('offline');
    },
  });
  assert.deepEqual(resNet, { ok: false, errorCode: 'network' });
});

test('saveCareerCache and loadCareerCache persist compact compiled summaries under CAREER_CACHE_KEY', () => {
  const storage = createMemoryStorage();
  assert.equal(CAREER_CACHE_KEY, 'chessnuts_career_analyzer');
  assert.equal(loadCareerCache(storage), null);

  const payload = {
    username: 'hk43m',
    fetchedAt: '2026-12-31T09:00:00.000Z',
    archivesFetched: 6,
    totalArchives: 6,
    reports: {
      all: analyzeCareerGames('hk43m', [], { timeFilter: 'all' }),
      blitz: analyzeCareerGames('hk43m', [], { timeFilter: 'blitz' }),
      rapid: analyzeCareerGames('hk43m', [], { timeFilter: 'rapid' }),
    },
    progressions: {
      all: analyzeLast20Progression('hk43m', [], { timeFilter: 'all' }),
      blitz: analyzeLast20Progression('hk43m', [], { timeFilter: 'blitz' }),
      rapid: analyzeLast20Progression('hk43m', [], { timeFilter: 'rapid' }),
    },
  };

  assert.equal(saveCareerCache(payload, storage), true);
  assert.ok(storage.getItem(CAREER_CACHE_KEY));
  const loaded = loadCareerCache(storage);
  assert.equal(loaded.username, 'hk43m');
  assert.equal(loaded.archivesFetched, 6);
  assert.equal(loaded.reports.blitz.timeFilter, 'blitz');
  assert.equal(loaded.reports.rapid.timeFilter, 'rapid');
  assert.equal(loaded.progressions.all.verdict, 'insufficient_baseline');
  assert.equal(loaded.progressions.blitz.verdict, 'insufficient_baseline');
  assert.equal(loaded.progressions.rapid.verdict, 'insufficient_baseline');
});

test('CN-079 V3.5: %-normalized clock burn, mixedTimeControls guard, adaptive lowTime threshold, stricter >=8/>=6 guards, 2 new rules, <900 rebalance & dynamic weeklyRoutine', () => {
  const hero = 'hk43m';

  // 1. parseBaseTimeSec + %-normalized lowTime threshold (< min(30, baseSec * 0.12))
  //    For 1+0 Bullet (baseSec=60), threshold is 7.2s: loss at 15s left is NOT low time, loss at 5s left IS!
  assert.equal(parseBaseTimeSec({ time_control: '180+2' }), 180);
  assert.equal(parseBaseTimeSec({ time_control: '600' }), 600);

  const bulletGames = [
    {
      time_class: 'bullet',
      time_control: '60',
      end_time: 1700300000,
      white: { username: hero, result: 'checkmated', rating: 700 },
      black: { username: 'b1', result: 'win' },
      pgn: buildSyntheticPgn({ fullMoves: 15, heroColor: 'white', baseSec: 60, spent1to10: 20, spent11to20: 15, endClockSec: 15, result: '0-1' }),
    },
    {
      time_class: 'bullet',
      time_control: '60',
      end_time: 1700300500,
      white: { username: hero, result: 'checkmated', rating: 695 },
      black: { username: 'b2', result: 'win' },
      pgn: buildSyntheticPgn({ fullMoves: 15, heroColor: 'white', baseSec: 60, spent1to10: 20, spent11to20: 25, endClockSec: 5, result: '0-1' }),
    },
  ];
  const bulletReport = analyzeCareerGames(hero, bulletGames, { timeFilter: 'all' });
  assert.equal(bulletReport.timeTrouble.lowTimeLosses, 1, 'Only the 5s-left bullet loss (< 7.2s) should count as low-time');
  assert.equal(bulletReport.clockBurn.mixedTimeControls, false);

  // 2. Mixed time controls (5+0 + 10+0) sets mixedTimeControls: true and skips middlegame_clock_freeze!
  const mixedGames = [];
  for (let i = 0; i < 6; i += 1) {
    const isRapid = i >= 3;
    const baseSec = isRapid ? 600 : 300;
    mixedGames.push({
      time_class: isRapid ? 'rapid' : 'blitz',
      time_control: String(baseSec),
      end_time: 1700400000 + i * 1800,
      white: { username: hero, result: 'resigned', rating: isRapid ? 901 : 613 },
      black: { username: `m_${i}`, result: 'win' },
      pgn: buildSyntheticPgn({
        fullMoves: 24,
        heroColor: 'white',
        baseSec,
        spent1to10: baseSec * 0.1,
        spent11to20: baseSec * 0.35,
        spent21to30: baseSec * 0.15,
        result: '0-1',
      }),
    });
  }
  const mixedReport = analyzeCareerGames(hero, mixedGames, { timeFilter: 'all' });
  assert.equal(mixedReport.clockBurn.mixedTimeControls, true);
  assert.equal(mixedReport.clockBurn.moves11to20AvgPct, 35);
  assert.equal(
    mixedReport.diagnostics.some((d) => d.ruleId === 'middlegame_clock_freeze'),
    false,
    'middlegame_clock_freeze must be skipped when mixedTimeControls === true'
  );

  // 3. Stricter >=8 (color_imbalance_black) & >=6 (time_trouble_flagging) guards in evaluateCoachDiagnostics
  const borderlineReport = {
    losses: 5, // < 6 -> blocks time_trouble_flagging
    timeoutLossPct: 40,
    white: { games: 10, winPct: 70 },
    black: { games: 7, winPct: 20 }, // < 8 -> blocks color_imbalance_black
    clockBurn: { gamesWithClocks: 10, moves1to10AvgPct: 12, moves11to20AvgPct: 32, mixedTimeControls: false },
    castling: { eligibleGames: 10, castleRatePct: 90, avgCastleMove: 7 },
    timeTrouble: { lowTimeLosses: 4, lowTimeLossPct: 80 },
    lossPhase: { opening: 1, earlyMid: 2, lateMid: 2, endgame: 0 },
  };
  const borderDiag = evaluateCoachDiagnostics(borderlineReport);
  assert.equal(borderDiag.some((d) => d.ruleId === 'time_trouble_flagging'), false);
  assert.equal(borderDiag.some((d) => d.ruleId === 'color_imbalance_black'), false);
  assert.equal(borderDiag.some((d) => d.ruleId === 'middlegame_clock_freeze'), true);

  const passedGuardDiag = evaluateCoachDiagnostics({
    ...borderlineReport,
    losses: 6,
    black: { games: 8, winPct: 20 },
  });
  assert.equal(passedGuardDiag.some((d) => d.ruleId === 'time_trouble_flagging'), true);
  assert.equal(passedGuardDiag.some((d) => d.ruleId === 'color_imbalance_black'), true);

  // 4. Stricter >=8 colorDipAlert & >=6 lowTimeLoss guards in analyzeLast20Progression
  const makeSmallSplit = (count, offset, whiteWinFn, blackWinFn, lossLowTime) => {
    const arr = [];
    for (let i = 0; i < count; i += 1) {
      // Only 6 Black games out of 20 (< 8!) -> should suppress colorDipAlert
      const isWhite = i < 14;
      const isWin = isWhite ? whiteWinFn(i) : blackWinFn(i - 14);
      arr.push({
        time_class: 'blitz',
        time_control: '300',
        end_time: 1700500000 + (offset + i) * 1800,
        white: { username: isWhite ? hero : `o_${offset + i}`, result: isWhite ? (isWin ? 'win' : 'resigned') : (isWin ? 'resigned' : 'win'), rating: 700 },
        black: { username: isWhite ? `o_${offset + i}` : hero, result: isWhite ? (isWin ? 'resigned' : 'win') : (isWin ? 'win' : 'resigned'), rating: 700 },
        pgn: buildSyntheticPgn({
          fullMoves: 24,
          heroColor: isWhite ? 'white' : 'black',
          castleMove: 7,
          baseSec: 300,
          endClockSec: !isWin && lossLowTime ? 10 : 80,
          result: isWhite ? (isWin ? '1-0' : '0-1') : (isWin ? '0-1' : '1-0'),
        }),
      });
    }
    return arr;
  };
  const guardBase = makeSmallSplit(20, 0, () => true, () => true, false); // 0 losses (< 6)
  const guardRecent = makeSmallSplit(20, 20, () => true, () => false, true); // 6 Black losses (only 6 Black games < 8!)
  const guardProg = analyzeLast20Progression(hero, [...guardBase, ...guardRecent], { timeFilter: 'blitz' });
  assert.equal(guardProg.colorDipAlert, null, 'colorDipAlert must NOT fire with only 6 Black games (< 8)');
  assert.equal(guardProg.kpis.lowTimeLoss.status, 'na', 'lowTimeLoss KPI must be na when baseline has < 6 losses');

  // 5. Two new V3.5 rules (hanging_pieces_missed_tactics + blitz_vs_rapid_gap) + <900 Elo priority rebalance + dynamic weeklyRoutine
  const under900Report = {
    timeFilter: 'blitz',
    latestRating: 613,
    losses: 10,
    timeoutLossPct: 10,
    white: { games: 10, winPct: 50 },
    black: { games: 10, winPct: 50 },
    clockBurn: { gamesWithClocks: 10, moves1to10AvgPct: 12, moves11to20AvgPct: 38, moves1to10AvgSec: 36, moves11to20AvgSec: 114, mixedTimeControls: false },
    castling: { eligibleGames: 10, castleRatePct: 60, avgCastleMove: 11 },
    timeTrouble: { lowTimeLosses: 1, lowTimeLossPct: 10 },
    lossPhase: { opening: 1, earlyMid: 4, lateMid: 3, endgame: 2 },
    tilt: { requeueWindowSec: 900, tiltLosses: 3, tiltLossPct: 30, maxLossStreak: 4 },
    terminations: { checkmatedLosses: 4, checkmatedPct: 40, resignedLosses: 4, earlyResignLosses: 1, earlyResignPct: 10, abandonedLosses: 0 },
  };
  const v35Diag = evaluateCoachDiagnostics(under900Report, {
    rapidElo: 901,
    blitzElo: 613,
    blunderSummary: { total: 4, missedMates: 1, hangingPieces: 2, tacticalDrops: 1 },
  });

  // Priority #1: hanging_pieces_missed_tactics (96) -> tab/review
  assert.equal(v35Diag[0].ruleId, 'hanging_pieces_missed_tactics');
  assert.equal(v35Diag[0].priorityScore, 96);
  assert.equal(v35Diag[0].priorityRank, 1);
  assert.equal(v35Diag[0].targetType, 'tab');
  assert.equal(v35Diag[0].targetId, 'review');
  assert.deepEqual(v35Diag[0].params, { total: 4, missedMates: 1, hangingPieces: 2 });

  // blitz_vs_rapid_gap (88) -> sparring/sparring_bot
  const gapRule = v35Diag.find((d) => d.ruleId === 'blitz_vs_rapid_gap');
  assert.ok(gapRule);
  assert.equal(gapRule.priorityScore, 88);
  assert.equal(gapRule.targetType, 'sparring');
  assert.equal(gapRule.targetId, 'sparring_bot');
  assert.deepEqual(gapRule.params, { rapidElo: 901, blitzElo: 613, gap: 288 });

  // <900 rebalance: checkmate_blindness (base 78) & tilt_requeue_spiral (base 76) BOTH outrank middlegame_clock_freeze (capped at 72)!
  const mateRule = v35Diag.find((d) => d.ruleId === 'checkmate_blindness');
  const tiltRule = v35Diag.find((d) => d.ruleId === 'tilt_requeue_spiral');
  const clockRule = v35Diag.find((d) => d.ruleId === 'middlegame_clock_freeze');
  const castleRule = v35Diag.find((d) => d.ruleId === 'late_or_missed_castling');
  assert.ok(mateRule.priorityScore >= 78);
  assert.ok(tiltRule.priorityScore >= 76);
  assert.ok(clockRule.priorityScore <= 72);
  assert.ok(mateRule.priorityRank < clockRule.priorityRank);
  assert.ok(tiltRule.priorityRank < clockRule.priorityRank);
  // <900 late_or_missed_castling routes to track/blunder_radar instead of middlegame_lab!
  assert.equal(castleRule.targetType, 'track');
  assert.equal(castleRule.targetId, 'blunder_radar');

  // Dynamic weeklyRoutine picks top 3 actionable rules with exact schema
  const routine = buildWeeklyRoutine(v35Diag);
  assert.equal(routine.length, 3);
  assert.equal(routine[0].ruleId, 'hanging_pieces_missed_tactics');
  assert.ok(routine.every((item) => item.titleKey && item.bodyKey && item.actionKey && item.offAppKey && item.targetType && item.targetId));

  // Verify blitz_vs_rapid_gap does NOT fire when gap < 150, and hanging_pieces_missed_tactics does NOT fire when missedMates=0 && hangingPieces=1
  const noNewRules = evaluateCoachDiagnostics(under900Report, {
    rapidElo: 900,
    blitzElo: 760, // gap = 140 < 150
    blunderSummary: { total: 2, missedMates: 0, hangingPieces: 1, tacticalDrops: 1 },
  });
  assert.equal(noNewRules.some((d) => d.ruleId === 'blitz_vs_rapid_gap'), false);
  assert.equal(noNewRules.some((d) => d.ruleId === 'hanging_pieces_missed_tactics'), false);
});

test('CN-085 V4.0: analyzeCareerGames computes diamondAccuracy (overall/White/Black) & analyzeLast20Progression tracks diamondAccuracy KPI', () => {
  const hero = 'diamond_hero';
  const baseTs = 1700900000;

  // Build 26 games: 6 baseline games (avg ~70% Diamond) + 20 recent games (avg ~80% Diamond)
  const games = [];
  for (let i = 0; i < 26; i += 1) {
    const isWhite = i % 2 === 0;
    const isRecent = i >= 6;
    // Give baseline 4 games with accuracies (White 72, Black 68 -> avg 70.0)
    // Give recent 6 games with accuracies (White 84, Black 76 -> avg 80.0)
    let accuracies;
    if (!isRecent && i < 4) {
      accuracies = isWhite ? { white: 72.0, black: 60.0 } : { white: 60.0, black: 68.0 };
    } else if (isRecent && i >= 20) {
      accuracies = isWhite ? { white: 84.0, black: 55.0 } : { white: 55.0, black: 76.0 };
    }

    games.push({
      time_class: 'blitz',
      time_control: '300',
      end_time: baseTs + i * 1800,
      white: { username: isWhite ? hero : `opp_${i}`, result: 'win', rating: 800 },
      black: { username: isWhite ? `opp_${i}` : hero, result: 'resigned', rating: 800 },
      accuracies,
      pgn: '1. d4 d5 2. Bf4 Nf6 1-0',
    });
  }

  const fullReport = analyzeCareerGames(hero, games, { timeFilter: 'blitz' });
  // 10 games with accuracy: 5 White (72, 72, 84, 84, 84 -> avg 79.2), 5 Black (68, 68, 76, 76, 76 -> avg 72.8), overall 76.0
  assert.deepEqual(fullReport.diamondAccuracy, {
    avg: 76,
    count: 10,
    whiteAvg: 79.2,
    blackAvg: 72.8,
  });

  const prog = analyzeLast20Progression(hero, games, { timeFilter: 'blitz' });
  assert.equal(prog.hasBaseline, true);
  assert.equal(prog.kpis.diamondAccuracy.recent, 80);
  assert.equal(prog.kpis.diamondAccuracy.baseline, 70);
  assert.equal(prog.kpis.diamondAccuracy.delta, 10);
  assert.equal(prog.kpis.diamondAccuracy.higherIsBetter, true);
  assert.equal(prog.kpis.diamondAccuracy.status, 'improved');
  assert.ok(prog.improvedCount >= 1);

  // Guard: < 2 reviewed games in either slice yields status 'na'
  const sparseGames = games.map((g, idx) => ({
    ...g,
    accuracies: idx === 0 || idx === 25 ? { white: 80, black: 80 } : undefined,
  }));
  const sparseProg = analyzeLast20Progression(hero, sparseGames, { timeFilter: 'blitz' });
  assert.equal(sparseProg.kpis.diamondAccuracy.status, 'na');
  assert.equal(sparseProg.kpis.diamondAccuracy.delta, null);
});
