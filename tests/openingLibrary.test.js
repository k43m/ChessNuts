import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  OPENING_LIBRARY,
  getOpenings,
  getOpeningById,
  getLineById,
  getOpeningCourse,
} from '../src/data/openingLibrary.js';
import {
  CAPABLANCA_COURSE_OPENING,
  getCapablancaStudyById,
} from '../src/data/capablancaStudies.js';
import {
  TACTICS_CALCULATION_COURSE,
  getTacticsStudyById,
} from '../src/data/tacticsPack.js';
import {
  MIDDLEGAME_LAB_COURSE,
  getMiddlegameStudyById,
} from '../src/data/middlegamePack.js';
import {
  OPENING_PROGRESS_STORAGE_KEY,
  createOpeningLineRunner,
  createOpeningProgressStore,
} from '../src/drills/openingLineRunner.js';
import {
  parseFen,
  applyMoveToPosition,
  generateLegalMoves,
  isCheckmate,
} from '../src/chess/boardController.js';
import { resolvePath } from '../src/i18n/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function loadLocale(code) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, 'locales', `${code}.json`), 'utf8'));
}

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem(k) {
      return map.has(k) ? map.get(k) : null;
    },
    setItem(k, v) {
      map.set(k, String(v));
    },
  };
}

test('OPENING_LIBRARY exposes 8 openings, 80 lines, and 408 player steps (ALL 8 openings × 5-Chapter / 10-Line / 51-Move courses)', () => {
  assert.equal(OPENING_LIBRARY.length, 8);

  const totalLines = OPENING_LIBRARY.reduce((sum, op) => sum + op.lines.length, 0);
  const totalPlayerSteps = OPENING_LIBRARY.reduce(
    (sum, op) =>
      sum +
      op.lines.reduce(
        (lSum, line) => lSum + line.steps.filter((s) => s.actor === 'player').length,
        0
      ),
    0
  );

  assert.equal(totalLines, 80);
  assert.equal(totalPlayerSteps, 408);

  for (const opening of OPENING_LIBRARY) {
    assert.equal(opening.lines.length, 10, `${opening.id} must have 10 lines`);
    const openingPlayerSteps = opening.lines.reduce(
      (sum, line) => sum + line.steps.filter((s) => s.actor === 'player').length,
      0
    );
    assert.equal(openingPlayerSteps, 51, `${opening.id} must have 51 player steps`);
  }

  assert.equal(getOpenings({ openingTier: 'under_1000' }).length, 4);
  assert.equal(getOpenings({ openingTier: '1000_to_1400' }).length, 4);
  assert.equal(getOpenings({ side: 'white' }).length, 3);
  assert.equal(getOpenings({ side: 'black' }).length, 5);
  assert.equal(getOpenings({ openingTier: 'under_1000', side: 'white' }).length, 2);
  assert.equal(getOpenings({ openingTier: 'under_1000', side: 'black' }).length, 2);
  assert.equal(getOpenings({ openingTier: '1000_to_1400', side: 'white' }).length, 1);
  assert.equal(getOpenings({ openingTier: '1000_to_1400', side: 'black' }).length, 3);

  const scotch = getOpeningById('scotch_game');
  assert.ok(scotch);
  assert.equal(scotch.eco, 'C45');
  assert.equal(scotch.tier, 'under_1000');
  assert.equal(scotch.side, 'white');
  assert.equal(scotch.lines.length, 10);
  const scotchPlayerSteps = scotch.lines.reduce(
    (sum, line) => sum + line.steps.filter((s) => s.actor === 'player').length,
    0
  );
  assert.equal(scotchPlayerSteps, 51);
  // Existing line IDs preserved with zero breaking changes
  assert.ok(getLineById('scotch_game', 'scotch_open_center'));
  assert.ok(getLineById('scotch_game', 'scotch_kick_with_e5'));
  assert.ok(getLineById('scotch_game', 'scotch_vs_passive_d6'));

  const london = getOpeningById('london_system');
  assert.ok(london);
  assert.equal(london.eco, 'D02');
  assert.equal(london.tier, '1000_to_1400');
  assert.equal(london.side, 'white');
  assert.equal(london.lines.length, 10);
  const londonPlayerSteps = london.lines.reduce(
    (sum, line) => sum + line.steps.filter((s) => s.actor === 'player').length,
    0
  );
  assert.equal(londonPlayerSteps, 51);
  assert.ok(getLineById('london_system', 'london_pyramid_vs_c5'));
  assert.ok(getLineById('london_system', 'london_shield_vs_qb6'));
  assert.ok(getLineById('london_system', 'london_vs_noob_nc6'));

  const caroKann = getOpeningById('caro_kann');
  assert.ok(caroKann);
  assert.equal(caroKann.eco, 'B12');
  assert.equal(caroKann.tier, '1000_to_1400');
  assert.equal(caroKann.side, 'black');
  assert.equal(caroKann.lines.length, 10);
  const caroKannPlayerSteps = caroKann.lines.reduce(
    (sum, line) => sum + line.steps.filter((s) => s.actor === 'player').length,
    0
  );
  assert.equal(caroKannPlayerSteps, 51);
  assert.ok(getLineById('caro_kann', 'caro_kann_advance_setup'));
  assert.ok(getLineById('caro_kann', 'caro_kann_exchange_plan'));
  assert.ok(getLineById('caro_kann', 'caro_kann_smash_hillbilly'));

  const kid = getOpeningById('kings_indian_defense');
  assert.ok(kid);
  assert.equal(kid.eco, 'E60');
  assert.equal(kid.tier, '1000_to_1400');
  assert.equal(kid.side, 'black');
  assert.equal(kid.eloRange, '1000–1400');
  assert.equal(kid.lines.length, 10);
  const kidPlayerSteps = kid.lines.reduce(
    (sum, line) => sum + line.steps.filter((s) => s.actor === 'player').length,
    0
  );
  assert.equal(kidPlayerSteps, 51);
  assert.ok(getLineById('kings_indian_defense', 'kid_core_setup'));
  assert.ok(getLineById('kings_indian_defense', 'kid_f5_kingside_storm'));
  assert.ok(getLineById('kings_indian_defense', 'kid_endgame_monster_bishop'));

  const italian = getOpeningById('italian_starter');
  assert.ok(italian);
  assert.equal(italian.eco, 'C50');
  assert.equal(italian.tier, 'under_1000');
  assert.equal(italian.side, 'white');
  assert.ok(getLineById('italian_starter', 'italian_castle_safe'));
  assert.ok(getLineById('italian_starter', 'italian_punish_damiano'));
  assert.ok(getLineById('italian_starter', 'italian_vs_early_qh4'));

  const scholars = getOpeningById('anti_scholars_defense');
  assert.ok(scholars);
  assert.equal(scholars.eco, 'C20');
  assert.equal(scholars.tier, 'under_1000');
  assert.equal(scholars.side, 'black');
  assert.ok(getLineById('anti_scholars_defense', 'scholars_three_move_shutdown'));
  assert.ok(getLineById('anti_scholars_defense', 'scholars_kick_and_develop'));
  assert.ok(getLineById('anti_scholars_defense', 'scholars_vs_bc4_qf3'));

  const friedLiver = getOpeningById('fried_liver_shield');
  assert.ok(friedLiver);
  assert.equal(friedLiver.eco, 'C57');
  assert.equal(friedLiver.tier, 'under_1000');
  assert.equal(friedLiver.side, 'black');
  assert.ok(getLineById('fried_liver_shield', 'fried_liver_na5_counter'));
  assert.ok(getLineById('fried_liver_shield', 'fried_liver_italian_solid'));
  assert.ok(getLineById('fried_liver_shield', 'fried_liver_vs_quiet_d3'));

  const slav = getOpeningById('queens_gambit_slav');
  assert.ok(slav);
  assert.equal(slav.eco, 'D10');
  assert.equal(slav.tier, '1000_to_1400');
  assert.equal(slav.side, 'black');
  assert.ok(getLineById('queens_gambit_slav', 'slav_solid_triangle'));
  assert.ok(getLineById('queens_gambit_slav', 'slav_exchange_bishop_free'));
  assert.ok(getLineById('queens_gambit_slav', 'slav_vs_quiet_e3'));

  assert.equal(getOpeningById('missing'), null);

  const lineLookup = getLineById('london_system', 'london_shield_vs_qb6');
  assert.ok(lineLookup);
  assert.equal(lineLookup.opening.id, 'london_system');
  assert.equal(lineLookup.line.id, 'london_shield_vs_qb6');
  assert.equal(getLineById('london_system', 'missing_line'), null);
});

test('all 80 opening lines pass full move-by-move legality and Anti-Mate-in-1 safeAlts verification', () => {
  for (const opening of OPENING_LIBRARY) {
    for (const line of opening.lines) {
      let pos = parseFen(line.startFen);
      assert.ok(pos, `Line ${line.id} must have a valid startFen`);

      for (let i = 0; i < line.steps.length; i += 1) {
        const step = line.steps[i];
        const legalMoves = generateLegalMoves(pos);
        const legalMap = new Map(legalMoves.map((m) => [m.uci, m]));

        if (step.actor === 'opponent') {
          const oppMove = legalMap.get(step.move);
          assert.ok(
            oppMove,
            `Illegal opponent move "${step.move}" in ${line.id} at step ${i}`
          );
          pos = applyMoveToPosition(pos, oppMove);
        } else {
          assert.ok(
            Array.isArray(step.bestMoves) && step.bestMoves.length > 0,
            `Player step ${i} in ${line.id} requires bestMoves`
          );

          for (const bestUci of step.bestMoves) {
            assert.ok(
              legalMap.has(bestUci),
              `Illegal bestMove "${bestUci}" in ${line.id} at step ${i}`
            );
          }

          // Anti-Mate-in-1 Guard on every safeAlt
          for (const altUci of step.safeAlts || []) {
            const altMove = legalMap.get(altUci);
            assert.ok(altMove, `Illegal safeAlt "${altUci}" in ${line.id} at step ${i}`);
            const afterAlt = applyMoveToPosition(pos, altMove);
            const opponentReplies = generateLegalMoves(afterAlt);
            const mateInOne = opponentReplies.find((reply) =>
              isCheckmate(applyMoveToPosition(afterAlt, reply))
            );
            assert.equal(
              Boolean(mateInOne),
              false,
              `Line ${line.id} step ${i} safeAlt "${altUci}" allows mate-in-1 (${mateInOne?.uci})`
            );
          }

          // Advance canonical bestMove[0] for subsequent steps in the line
          pos = applyMoveToPosition(pos, legalMap.get(step.bestMoves[0]));
        }
      }
    }
  }
});

test('createOpeningLineRunner handles opponent auto-play, good_alt, blunder, and multi-move completion', () => {
  const { opening, line } = getLineById('anti_scholars_defense', 'scholars_three_move_shutdown');
  const runner = createOpeningLineRunner({ opening, line });

  // Leading opponent move (1. e4) auto-played on init from INITIAL_FEN
  const initState = runner.getState();
  assert.equal(initState.orientation, 'black');
  assert.deepEqual(initState.lastMove, { from: 'e2', to: 'e4' });
  assert.equal(initState.currentPlayerStepIndex, 0);
  assert.equal(initState.totalPlayerSteps, 6);
  assert.equal(initState.completed, false);
  assert.equal(initState.hadBlunder, false);

  // 1. Play 1...e5 -> auto-plays 2. Qh5
  const step1Res = runner.submitPlayerMove({ from: 'e7', to: 'e5' });
  assert.equal(step1Res.outcome, 'best');
  assert.deepEqual(step1Res.lastMove, { from: 'd1', to: 'h5' });
  assert.equal(runner.getState().currentPlayerStepIndex, 1);

  // 2. safeAlt (2...d6) -> good_alt free retry, board stays on step 1
  const altRes = runner.submitPlayerMove({ from: 'd7', to: 'd6' });
  assert.equal(altRes.ok, true);
  assert.equal(altRes.outcome, 'good_alt');
  assert.equal(altRes.mascotState, 'thinking');
  assert.equal(runner.getState().currentPlayerStepIndex, 1);
  assert.equal(runner.getState().hadBlunder, false);

  // 3. blunder (2...g6?? hangs e5+h8) -> shocked + hint arrow to b8->c6
  const blunderRes = runner.submitPlayerMove({ from: 'g7', to: 'g6' });
  assert.equal(blunderRes.ok, true);
  assert.equal(blunderRes.outcome, 'blunder');
  assert.equal(blunderRes.mascotState, 'shocked');
  assert.deepEqual(blunderRes.hintArrow, { from: 'b8', to: 'c6' });
  assert.equal(blunderRes.explainKey, 'openings.lines.scholars_three_move_shutdown.step2_blunder');
  assert.equal(runner.getState().hadBlunder, true);
  assert.equal(runner.getState().currentPlayerStepIndex, 1);

  // 4. Play canonical 2...Nc6 -> auto-plays 3. Bc4
  const step2Res = runner.submitPlayerMove({ from: 'b8', to: 'c6' });
  assert.equal(step2Res.outcome, 'best');
  assert.equal(step2Res.mascotState, 'happy');
  assert.equal(step2Res.completed, false);
  assert.deepEqual(step2Res.lastMove, { from: 'f1', to: 'c4' });
  assert.equal(runner.getState().currentPlayerStepIndex, 2);

  // 5. Play canonical 3...g6 -> auto-plays 4. Qf3
  const step3Res = runner.submitPlayerMove({ from: 'g7', to: 'g6' });
  assert.equal(step3Res.outcome, 'best');
  assert.equal(step3Res.completed, false);
  assert.deepEqual(step3Res.lastMove, { from: 'h5', to: 'f3' });
  assert.equal(runner.getState().currentPlayerStepIndex, 3);

  // 6. Play canonical 4...Nf6 -> auto-plays 5. Ne2
  const step4Res = runner.submitPlayerMove({ from: 'g8', to: 'f6' });
  assert.equal(step4Res.outcome, 'best');
  assert.equal(step4Res.completed, false);
  assert.deepEqual(step4Res.lastMove, { from: 'g1', to: 'e2' });
  assert.equal(runner.getState().currentPlayerStepIndex, 4);

  // 7. Play canonical 5...Bg7 -> auto-plays 6. O-O
  const step5Res = runner.submitPlayerMove({ from: 'f8', to: 'g7' });
  assert.equal(step5Res.outcome, 'best');
  assert.equal(step5Res.completed, false);
  assert.deepEqual(step5Res.lastMove, { from: 'e1', to: 'g1' });
  assert.equal(runner.getState().currentPlayerStepIndex, 5);

  // 8. Play canonical 6...O-O -> line completes!
  const step6Res = runner.submitPlayerMove({ from: 'e8', to: 'g8' });
  assert.equal(step6Res.outcome, 'best');
  assert.equal(step6Res.mascotState, 'happy');
  assert.equal(step6Res.completed, true);
  assert.equal(step6Res.nextStep, null);
  assert.equal(runner.getState().completed, true);
  assert.equal(runner.getState().currentPlayerStepIndex, 6);
});

test('createOpeningLineRunner exposes accurate intermediate FENs for leadingOpponentSteps, playerMove, and opponentReplies', () => {
  const { opening, line } = getLineById('scotch_game', 'scotch_kick_with_e5');
  const runner = createOpeningLineRunner({ opening, line });

  const init = runner.getState();
  // Leading opponent move: 4...Nf6
  assert.equal(init.initialPreFen, line.startFen);
  assert.equal(init.leadingOpponentSteps.length, 1);
  assert.deepEqual(init.leadingOpponentSteps[0], {
    move: 'g8f6',
    from: 'g8',
    to: 'f6',
    fenAfter: init.fen,
    isCapture: false,
  });
  assert.notEqual(init.initialPreFen, init.fen);

  // Player captures 5. Nxc6 -> Black recaptures 5...bxc6
  const step1 = runner.submitPlayerMove({ from: 'd4', to: 'c6' });
  assert.equal(step1.outcome, 'best');
  assert.equal(step1.completed, false);
  assert.equal(step1.playerMove.from, 'd4');
  assert.equal(step1.playerMove.to, 'c6');
  assert.equal(step1.playerMove.isCapture, true);
  assert.ok(step1.playerMove.fenAfter);
  // Intermediate playerMove FEN must differ from both pre-move FEN and post-reply FEN
  assert.notEqual(step1.playerMove.fenAfter, init.fen);
  assert.notEqual(step1.playerMove.fenAfter, step1.state.fen);

  assert.equal(step1.opponentReplies.length, 1);
  assert.equal(step1.opponentReplies[0].move, 'b7c6');
  assert.equal(step1.opponentReplies[0].from, 'b7');
  assert.equal(step1.opponentReplies[0].to, 'c6');
  assert.equal(step1.opponentReplies[0].isCapture, true);
  assert.equal(step1.opponentReplies[0].fenAfter, step1.state.fen);

  // Remaining moves: 6. e5 Qe7 7. Qe2 Nd5 8. c4 Nb6 9. Nc3
  const step2 = runner.submitPlayerMove({ from: 'e4', to: 'e5' });
  assert.equal(step2.outcome, 'best');
  assert.equal(step2.completed, false);
  assert.equal(step2.opponentReplies.length, 1);
  assert.equal(step2.opponentReplies[0].move, 'd8e7');

  runner.submitPlayerMove({ from: 'd1', to: 'e2' });
  runner.submitPlayerMove({ from: 'c2', to: 'c4' });

  // Final player move: 9. Nc3 (no opponent reply)
  const step5 = runner.submitPlayerMove({ from: 'b1', to: 'c3' });
  assert.equal(step5.outcome, 'best');
  assert.equal(step5.completed, true);
  assert.equal(step5.opponentReplies.length, 0);
  assert.equal(step5.playerMove.fenAfter, step5.state.fen);
  assert.equal(step5.playerMove.isCapture, false);
});

test('createOpeningProgressStore tracks mastery, notifies subscribers, and persists under chessnuts_opening_progress', () => {
  const storage = createMemoryStorage();
  const store = createOpeningProgressStore({ storage });
  const italian = getOpeningById('italian_starter');

  let notifyCount = 0;
  const unsub = store.subscribe(() => {
    notifyCount += 1;
  });

  assert.equal(store.isLineMastered('italian_starter', 'italian_castle_safe'), false);
  assert.deepEqual(store.getOpeningMastery(italian), {
    masteredCount: 0,
    totalCount: 10,
    percent: 0,
    masteredLineIds: [],
  });

  assert.equal(store.markLineMastered('italian_starter', 'italian_castle_safe'), true);
  assert.equal(store.markLineMastered('italian_starter', 'italian_castle_safe'), false); // duplicate no-op
  assert.equal(notifyCount, 1);
  assert.equal(store.isLineMastered('italian_starter', 'italian_castle_safe'), true);
  assert.deepEqual(store.getOpeningMastery(italian), {
    masteredCount: 1,
    totalCount: 10,
    percent: 10,
    masteredLineIds: ['italian_castle_safe'],
  });

  assert.ok(storage.getItem(OPENING_PROGRESS_STORAGE_KEY));

  // Rehydrate from storage
  const reloaded = createOpeningProgressStore({ storage });
  assert.equal(reloaded.isLineMastered('italian_starter', 'italian_castle_safe'), true);
  const masteryMap = reloaded.getMasteryMap(OPENING_LIBRARY);
  assert.equal(masteryMap.italian_starter.percent, 10);
  assert.equal(masteryMap.caro_kann.percent, 0);

  unsub();
});

test('getOpeningCourse dynamically builds 5 chapters × 2 studies for ALL 8 openings', () => {
  const fiveChapterConfigs = {
    italian_starter: [
      'openings.course.chapters.italian_ch1',
      'openings.course.chapters.italian_ch2',
      'openings.course.chapters.italian_ch3',
      'openings.course.chapters.italian_ch4',
      'openings.course.chapters.italian_ch5',
    ],
    scotch_game: [
      'openings.course.chapters.scotch_ch1',
      'openings.course.chapters.scotch_ch2',
      'openings.course.chapters.scotch_ch3',
      'openings.course.chapters.scotch_ch4',
      'openings.course.chapters.scotch_ch5',
    ],
    anti_scholars_defense: [
      'openings.course.chapters.scholars_ch1',
      'openings.course.chapters.scholars_ch2',
      'openings.course.chapters.scholars_ch3',
      'openings.course.chapters.scholars_ch4',
      'openings.course.chapters.scholars_ch5',
    ],
    fried_liver_shield: [
      'openings.course.chapters.friedliver_ch1',
      'openings.course.chapters.friedliver_ch2',
      'openings.course.chapters.friedliver_ch3',
      'openings.course.chapters.friedliver_ch4',
      'openings.course.chapters.friedliver_ch5',
    ],
    london_system: [
      'openings.course.chapters.london_ch1',
      'openings.course.chapters.london_ch2',
      'openings.course.chapters.london_ch3',
      'openings.course.chapters.london_ch4',
      'openings.course.chapters.london_ch5',
    ],
    caro_kann: [
      'openings.course.chapters.carokann_ch1',
      'openings.course.chapters.carokann_ch2',
      'openings.course.chapters.carokann_ch3',
      'openings.course.chapters.carokann_ch4',
      'openings.course.chapters.carokann_ch5',
    ],
    queens_gambit_slav: [
      'openings.course.chapters.slav_ch1',
      'openings.course.chapters.slav_ch2',
      'openings.course.chapters.slav_ch3',
      'openings.course.chapters.slav_ch4',
      'openings.course.chapters.slav_ch5',
    ],
    kings_indian_defense: [
      'openings.course.chapters.kid_ch1',
      'openings.course.chapters.kid_ch2',
      'openings.course.chapters.kid_ch3',
      'openings.course.chapters.kid_ch4',
      'openings.course.chapters.kid_ch5',
    ],
  };

  for (const opening of OPENING_LIBRARY) {
    const course = getOpeningCourse(opening.id);
    assert.ok(course);
    assert.ok(fiveChapterConfigs[opening.id], `Missing config for ${opening.id}`);
    assert.equal(course.chapters.length, 5, `${opening.id} must have 5 chapters`);
    assert.deepEqual(
      course.chapters.map((c) => c.titleKey),
      fiveChapterConfigs[opening.id]
    );
    for (const ch of course.chapters) {
      assert.equal(ch.studies.length, 2, `${opening.id} chapter ${ch.number} must have 2 studies`);
    }
  }

  const italianCourse = getOpeningCourse('italian_starter');
  assert.deepEqual(
    italianCourse.chapters.map((ch) => ch.studies.map((s) => s.lineId)),
    [
      ['italian_castle_safe', 'italian_giuoco_d4_break'],
      ['italian_two_knights_d3', 'italian_fried_liver_intro'],
      ['italian_punish_damiano', 'italian_vs_early_qh4'],
      ['italian_vs_philidor_d6', 'italian_vs_hungarian_be7'],
      ['italian_knight_maneuver', 'italian_endgame_f5_target'],
    ]
  );

  const scholarsCourse = getOpeningCourse('anti_scholars_defense');
  assert.deepEqual(
    scholarsCourse.chapters.map((ch) => ch.studies.map((s) => s.lineId)),
    [
      ['scholars_three_move_shutdown', 'scholars_qh5_retreat_punish'],
      ['scholars_kick_and_develop', 'scholars_vs_bc4_qf3'],
      ['scholars_trap_greedy_queen', 'scholars_punish_ng5_trick'],
      ['scholars_vs_passive_qe2', 'scholars_vs_early_qg4'],
      ['scholars_nd4_d5_crush', 'scholars_endgame_lead'],
    ]
  );

  const friedLiverCourse = getOpeningCourse('fried_liver_shield');
  assert.deepEqual(
    friedLiverCourse.chapters.map((ch) => ch.studies.map((s) => s.lineId)),
    [
      ['fried_liver_na5_counter', 'fried_liver_polerio_e4'],
      ['fried_liver_italian_solid', 'fried_liver_vs_quiet_d3'],
      ['fried_liver_vs_bb5_bd7', 'fried_liver_vs_nxf7_bluff'],
      ['fried_liver_vs_four_knights', 'fried_liver_vs_slow_c3'],
      ['fried_liver_bishop_pair', 'fried_liver_endgame_activity'],
    ]
  );

  const slavCourse = getOpeningCourse('queens_gambit_slav');
  assert.deepEqual(
    slavCourse.chapters.map((ch) => ch.studies.map((s) => s.lineId)),
    [
      ['slav_solid_triangle', 'slav_dxc4_a4_bf5'],
      ['slav_exchange_bishop_free', 'slav_vs_quiet_e3'],
      ['slav_punish_e4_gambit', 'slav_vs_early_qb3'],
      ['slav_vs_london_bf4', 'slav_vs_colle_setup'],
      ['slav_e5_liberation', 'slav_endgame_c_file'],
    ]
  );

  const londonCourse = getOpeningCourse('london_system');
  assert.deepEqual(
    londonCourse.chapters.map((ch) => ch.studies.map((s) => s.lineId)),
    [
      ['london_pyramid_vs_c5', 'london_vs_bd6_bg3'],
      ['london_vs_kid_bh6', 'london_vs_kid_h4_storm'],
      ['london_shield_vs_qb6', 'london_punish_nh5'],
      ['london_vs_noob_nc6', 'london_vs_mirror_bf5'],
      ['london_ne5_attack', 'london_endgame_outpost'],
    ]
  );

  const caroCourse = getOpeningCourse('caro_kann');
  assert.deepEqual(
    caroCourse.chapters.map((ch) => ch.studies.map((s) => s.lineId)),
    [
      ['caro_kann_advance_setup', 'caro_kann_advance_c5_pressure'],
      ['caro_kann_exchange_plan', 'caro_kann_classical_bf5'],
      ['caro_kann_smash_hillbilly', 'caro_kann_two_knights_bg4'],
      ['caro_kann_vs_fantasy_f3', 'caro_kann_vs_panov_c4'],
      ['caro_kann_minority_attack', 'caro_kann_endgame_light_bishop'],
    ]
  );

  const kidCourse = getOpeningCourse('kings_indian_defense');
  assert.deepEqual(
    kidCourse.chapters.map((ch) => ch.studies.map((s) => s.lineId)),
    [
      ['kid_core_setup', 'kid_classical_d5_strike'],
      ['kid_vs_exchange_dxe5', 'kid_vs_four_pawns'],
      ['kid_vs_london_system', 'kid_vs_trompowsky_bg5'],
      ['kid_vs_samisch_f3', 'kid_vs_fianchetto_g3'],
      ['kid_f5_kingside_storm', 'kid_endgame_monster_bishop'],
    ]
  );

  const courseById = getOpeningCourse('scotch_game');
  assert.equal(courseById.openingId, 'scotch_game');

  const ch1 = courseById.chapters[0];
  assert.equal(ch1.id, 'scotch_game:ch1');
  assert.equal(ch1.number, 1);
  assert.equal(ch1.studies.length, 2);
  assert.deepEqual(
    ch1.studies.map((s) => s.lineId),
    ['scotch_open_center', 'scotch_bc5_nxd4_queen']
  );

  const study1 = ch1.studies[0];
  assert.equal(study1.id, 'scotch_game:scotch_open_center');
  assert.equal(study1.number, 1);
  assert.equal(study1.lineId, 'scotch_open_center');
  assert.equal(study1.nodes.length, 3);
  assert.deepEqual(
    study1.nodes.map((n) => ({ id: n.id, type: n.type, hasChest: n.hasChest })),
    [
      { id: 'scotch_game:scotch_open_center:learn', type: 'learn', hasChest: false },
      { id: 'scotch_game:scotch_open_center:drill', type: 'drill', hasChest: false },
      { id: 'scotch_game:scotch_open_center:quiz', type: 'quiz', hasChest: true },
    ]
  );

  assert.deepEqual(
    courseById.chapters[1].studies.map((s) => s.lineId),
    ['scotch_kick_with_e5', 'scotch_nf6_ba6_squeeze']
  );
  assert.deepEqual(
    courseById.chapters[2].studies.map((s) => s.lineId),
    ['scotch_punish_qh4', 'scotch_vs_bb4_check']
  );
  assert.deepEqual(
    courseById.chapters[3].studies.map((s) => s.lineId),
    ['scotch_vs_passive_d6', 'scotch_vs_nxd4_trade']
  );
  assert.deepEqual(
    courseById.chapters[4].studies.map((s) => s.lineId),
    ['scotch_kingside_majority', 'scotch_endgame_c6_target']
  );
  assert.equal(courseById.chapters[4].studies[1].nodes[2].hasChest, true);

  // Also accepts an opening object directly and returns null for unknown IDs
  const openingObj = getOpeningById('caro_kann');
  assert.equal(getOpeningCourse(openingObj).openingId, 'caro_kann');
  assert.equal(getOpeningCourse('nonexistent'), null);
});

test('CAPABLANCA_COURSE_OPENING exposes 5 Chapters, 10 verified 5-move Classic Studies (50 player moves) with philosophy metadata', () => {
  assert.equal(CAPABLANCA_COURSE_OPENING.id, 'capablanca_classics');
  assert.equal(CAPABLANCA_COURSE_OPENING.lines.length, 10);

  const expectedStudyIds = [
    'capa_study_tartakower_king',
    'capa_study_king_opposition',
    'capa_study_bad_bishop',
    'capa_study_wake_lazy_rook',
    'capa_study_queen_liquidation',
    'capa_study_queenside_majority',
    'capa_study_prophylaxis_shield',
    'capa_study_calm_defense',
    'capa_study_isolated_pawn_siege',
    'capa_study_villegas_attack',
  ];
  for (const id of expectedStudyIds) {
    assert.ok(getCapablancaStudyById(id), `Expected Capablanca study "${id}"`);
  }

  const course = getOpeningCourse(CAPABLANCA_COURSE_OPENING);
  assert.ok(course);
  assert.equal(course.openingId, 'capablanca_classics');
  assert.deepEqual(course.philosophy, {
    titleKey: 'capablanca.course.philosophy.title',
    bodyKey: 'capablanca.course.philosophy.body',
    pillarKeys: [
      'capablanca.course.philosophy.pillar_1',
      'capablanca.course.philosophy.pillar_2',
      'capablanca.course.philosophy.pillar_3',
      'capablanca.course.philosophy.pillar_4',
    ],
  });
  assert.equal(course.chapters.length, 5);
  assert.deepEqual(
    course.chapters.map((ch) => ch.titleKey),
    [
      'capablanca.chapters.ch1.title',
      'capablanca.chapters.ch2.title',
      'capablanca.chapters.ch3.title',
      'capablanca.chapters.ch4.title',
      'capablanca.chapters.ch5.title',
    ]
  );
  assert.deepEqual(
    course.chapters.map((ch) => ch.studies.map((s) => s.lineId)),
    [
      ['capa_study_tartakower_king', 'capa_study_king_opposition'],
      ['capa_study_bad_bishop', 'capa_study_wake_lazy_rook'],
      ['capa_study_queen_liquidation', 'capa_study_queenside_majority'],
      ['capa_study_prophylaxis_shield', 'capa_study_calm_defense'],
      ['capa_study_isolated_pawn_siege', 'capa_study_villegas_attack'],
    ]
  );

  for (const ch of course.chapters) {
    assert.equal(ch.studies.length, 2, `Capablanca chapter ${ch.number} must have 2 studies`);
    assert.deepEqual(ch.philosophy, {
      quoteKey: `capablanca.chapters.ch${ch.number}.quote`,
      explanationKey: `capablanca.chapters.ch${ch.number}.explanation`,
      ruleKeys: [
        `capablanca.chapters.ch${ch.number}.rule_1`,
        `capablanca.chapters.ch${ch.number}.rule_2`,
        `capablanca.chapters.ch${ch.number}.rule_3`,
      ],
    });
    for (const study of ch.studies) {
      assert.equal(
        typeof study.summaryKey === 'string' && study.summaryKey.endsWith('.summary'),
        true,
        `Study ${study.lineId} must expose summaryKey`
      );
    }
  }

  // Standard openings without philosophy metadata cleanly return null
  const scotchCourse = getOpeningCourse('scotch_game');
  assert.equal(scotchCourse.philosophy, null);
  assert.equal(scotchCourse.chapters[0].philosophy, null);
  assert.equal(scotchCourse.chapters[0].studies[0].summaryKey, null);

  let totalPlayerMoves = 0;
  for (const line of CAPABLANCA_COURSE_OPENING.lines) {
    let pos = parseFen(line.startFen);
    assert.ok(pos, `Study ${line.id} must have a valid startFen`);
    let playerMoves = 0;

    for (let i = 0; i < line.steps.length; i += 1) {
      const step = line.steps[i];
      const legalMoves = generateLegalMoves(pos);
      const legalMap = new Map(legalMoves.map((m) => [m.uci, m]));

      if (step.actor === 'opponent') {
        const oppMove = legalMap.get(step.move);
        assert.ok(oppMove, `Illegal opponent move "${step.move}" in ${line.id} at step ${i}`);
        pos = applyMoveToPosition(pos, oppMove);
      } else {
        playerMoves += 1;
        totalPlayerMoves += 1;
        for (const bestUci of step.bestMoves) {
          assert.ok(legalMap.has(bestUci), `Illegal bestMove "${bestUci}" in ${line.id} at step ${i}`);
        }
        for (const altUci of step.safeAlts || []) {
          const altMove = legalMap.get(altUci);
          assert.ok(altMove, `Illegal safeAlt "${altUci}" in ${line.id} at step ${i}`);
          const afterAlt = applyMoveToPosition(pos, altMove);
          const mateInOne = generateLegalMoves(afterAlt).find((reply) =>
            isCheckmate(applyMoveToPosition(afterAlt, reply))
          );
          assert.equal(
            Boolean(mateInOne),
            false,
            `Study ${line.id} step ${i} safeAlt "${altUci}" allows mate-in-1 (${mateInOne?.uci})`
          );
        }
        pos = applyMoveToPosition(pos, legalMap.get(step.bestMoves[0]));
      }
    }
    assert.equal(playerMoves, 5, `Study ${line.id} must have 5 player moves`);

    // End-to-end runner completion check
    const runner = createOpeningLineRunner({
      opening: CAPABLANCA_COURSE_OPENING,
      line,
      mode: 'drill',
    });
    assert.equal(runner.getState().totalPlayerSteps, 5);
    for (const step of line.steps) {
      if (step.actor === 'player') {
        const uci = step.bestMoves[0];
        const res = runner.submitPlayerMove({ from: uci.slice(0, 2), to: uci.slice(2, 4) });
        assert.equal(res.outcome, 'best');
      }
    }
    assert.equal(runner.getState().completed, true);
  }
  assert.equal(totalPlayerMoves, 50);
});

test('TACTICS_CALCULATION_COURSE exposes 4 verified multi-move calculation & Mate-in-2 studies with per-line orientation and checkmate verification', () => {
  assert.equal(TACTICS_CALCULATION_COURSE.id, 'tactics_calc');
  assert.equal(TACTICS_CALCULATION_COURSE.eco, '2M');
  assert.equal(TACTICS_CALCULATION_COURSE.lines.length, 4);

  const expectedMeta = [
    { id: 'calc_mate_in_2_back_rank', orientation: 'white', playerMoves: 2, endsInMate: true },
    { id: 'calc_mate_in_2_smothered', orientation: 'white', playerMoves: 2, endsInMate: true },
    { id: 'calc_black_deflect_fork', orientation: 'black', playerMoves: 2, endsInMate: false },
    { id: 'calc_black_ladder_mate', orientation: 'black', playerMoves: 3, endsInMate: true },
  ];

  const course = getOpeningCourse(TACTICS_CALCULATION_COURSE);
  assert.ok(course);
  assert.equal(course.openingId, 'tactics_calc');
  assert.equal(course.chapters.length, 1);
  assert.equal(course.chapters[0].titleKey, 'tactics_pack.course.chapter_1');
  assert.equal(course.chapters[0].studies.length, 4);

  for (const meta of expectedMeta) {
    const line = getTacticsStudyById(meta.id);
    assert.ok(line, `Missing tactics study "${meta.id}"`);
    assert.equal(line.orientation, meta.orientation);

    // Move-by-move legality + Anti-Mate-in-1 guard
    let pos = parseFen(line.startFen);
    assert.ok(pos);
    let playerMoves = 0;
    for (let i = 0; i < line.steps.length; i += 1) {
      const step = line.steps[i];
      const legalMoves = generateLegalMoves(pos);
      const legalMap = new Map(legalMoves.map((m) => [m.uci, m]));
      if (step.actor === 'opponent') {
        const oppMove = legalMap.get(step.move);
        assert.ok(oppMove, `Illegal opponent move "${step.move}" in ${line.id} at step ${i}`);
        pos = applyMoveToPosition(pos, oppMove);
      } else {
        playerMoves += 1;
        for (const bestUci of step.bestMoves) {
          assert.ok(legalMap.has(bestUci), `Illegal bestMove "${bestUci}" in ${line.id} at step ${i}`);
        }
        pos = applyMoveToPosition(pos, legalMap.get(step.bestMoves[0]));
      }
    }
    assert.equal(playerMoves, meta.playerMoves);
    if (meta.endsInMate) {
      assert.equal(isCheckmate(pos), true, `${line.id} must end in checkmate`);
    }

    // End-to-end runner check verifying line.orientation overrides course.side
    const runner = createOpeningLineRunner({
      opening: TACTICS_CALCULATION_COURSE,
      line,
      mode: 'drill',
    });
    assert.equal(runner.getState().orientation, meta.orientation);
    assert.equal(runner.getState().totalPlayerSteps, meta.playerMoves);
    let lastRes = null;
    for (const step of line.steps) {
      if (step.actor === 'player') {
        const uci = step.bestMoves[0];
        lastRes = runner.submitPlayerMove({ from: uci.slice(0, 2), to: uci.slice(2, 4) });
        assert.equal(lastRes.outcome, 'best');
      }
    }
    assert.equal(runner.getState().completed, true);
    if (meta.endsInMate) {
      assert.equal(lastRes.isCheckmate, true, `${line.id} final move must report isCheckmate === true`);
    }
  }
});

test('MIDDLEGAME_LAB_COURSE exposes 2 Chapters, 4 verified 5-move middlegame plan studies (20 player moves) with per-line orientation and Anti-Mate-in-1 guard', () => {
  assert.equal(MIDDLEGAME_LAB_COURSE.id, 'middlegame_lab');
  assert.equal(MIDDLEGAME_LAB_COURSE.eco, 'MID');
  assert.equal(MIDDLEGAME_LAB_COURSE.eloRange, '600–1300');
  assert.equal(MIDDLEGAME_LAB_COURSE.lines.length, 4);

  const course = getOpeningCourse(MIDDLEGAME_LAB_COURSE);
  assert.ok(course);
  assert.equal(course.openingId, 'middlegame_lab');
  assert.equal(course.chapters.length, 2);
  assert.deepEqual(
    course.chapters.map((ch) => ch.titleKey),
    ['middlegame_pack.course.chapter_1', 'middlegame_pack.course.chapter_2']
  );
  assert.deepEqual(
    course.chapters.map((ch) => ch.studies.map((s) => s.lineId)),
    [
      ['mid_study_london_plan', 'mid_study_center_break'],
      ['mid_study_carokann_plan', 'mid_study_blitz_simplify'],
    ]
  );

  const expectedMeta = [
    { id: 'mid_study_london_plan', chapter: 1, orientation: 'white' },
    { id: 'mid_study_center_break', chapter: 1, orientation: 'white' },
    { id: 'mid_study_carokann_plan', chapter: 2, orientation: 'black' },
    { id: 'mid_study_blitz_simplify', chapter: 2, orientation: 'black' },
  ];

  let totalPlayerMoves = 0;
  for (const meta of expectedMeta) {
    const line = getMiddlegameStudyById(meta.id);
    assert.ok(line, `Missing middlegame study "${meta.id}"`);
    assert.equal(line.chapter, meta.chapter);
    assert.equal(line.orientation, meta.orientation);
    assert.equal(typeof line.summaryKey, 'string');
    assert.ok(line.summaryKey.endsWith('.summary'));

    let pos = parseFen(line.startFen);
    assert.ok(pos, `Study ${line.id} must have a valid startFen`);
    let playerMoves = 0;

    for (let i = 0; i < line.steps.length; i += 1) {
      const step = line.steps[i];
      const legalMoves = generateLegalMoves(pos);
      const legalMap = new Map(legalMoves.map((m) => [m.uci, m]));

      if (step.actor === 'opponent') {
        const oppMove = legalMap.get(step.move);
        assert.ok(oppMove, `Illegal opponent move "${step.move}" in ${line.id} at step ${i}`);
        pos = applyMoveToPosition(pos, oppMove);
      } else {
        playerMoves += 1;
        totalPlayerMoves += 1;
        for (const bestUci of step.bestMoves) {
          assert.ok(legalMap.has(bestUci), `Illegal bestMove "${bestUci}" in ${line.id} at step ${i}`);
        }
        for (const altUci of step.safeAlts || []) {
          const altMove = legalMap.get(altUci);
          assert.ok(altMove, `Illegal safeAlt "${altUci}" in ${line.id} at step ${i}`);
          const afterAlt = applyMoveToPosition(pos, altMove);
          const mateInOne = generateLegalMoves(afterAlt).find((reply) =>
            isCheckmate(applyMoveToPosition(afterAlt, reply))
          );
          assert.equal(
            Boolean(mateInOne),
            false,
            `Study ${line.id} step ${i} safeAlt "${altUci}" allows mate-in-1 (${mateInOne?.uci})`
          );
        }
        pos = applyMoveToPosition(pos, legalMap.get(step.bestMoves[0]));
      }
    }
    assert.equal(playerMoves, 5, `Study ${line.id} must have 5 player moves`);

    // End-to-end runner completion check verifying per-line orientation
    const runner = createOpeningLineRunner({
      opening: MIDDLEGAME_LAB_COURSE,
      line,
      mode: 'drill',
    });
    assert.equal(runner.getState().orientation, meta.orientation);
    assert.equal(runner.getState().totalPlayerSteps, 5);
    for (const step of line.steps) {
      if (step.actor === 'player') {
        const uci = step.bestMoves[0];
        const res = runner.submitPlayerMove({ from: uci.slice(0, 2), to: uci.slice(2, 4) });
        assert.equal(res.outcome, 'best');
      }
    }
    assert.equal(runner.getState().completed, true);
  }
  assert.equal(totalPlayerMoves, 20);
});

test('createOpeningLineRunner exposes guidedArrow in learn mode and null in drill/quiz modes', () => {
  const { opening, line } = getLineById('scotch_game', 'scotch_kick_with_e5');

  const learnRunner = createOpeningLineRunner({ opening, line, mode: 'learn' });
  assert.equal(learnRunner.getState().mode, 'learn');
  assert.deepEqual(learnRunner.getState().guidedArrow, { from: 'd4', to: 'c6', color: 'hint' });

  // Advance step 1 -> guidedArrow updates to step 2 (e4 -> e5)
  learnRunner.submitPlayerMove({ from: 'd4', to: 'c6' });
  assert.deepEqual(learnRunner.getState().guidedArrow, { from: 'e4', to: 'e5', color: 'hint' });

  // Complete remaining steps -> guidedArrow becomes null
  learnRunner.submitPlayerMove({ from: 'e4', to: 'e5' });
  assert.deepEqual(learnRunner.getState().guidedArrow, { from: 'd1', to: 'e2', color: 'hint' });
  learnRunner.submitPlayerMove({ from: 'd1', to: 'e2' });
  learnRunner.submitPlayerMove({ from: 'c2', to: 'c4' });
  learnRunner.submitPlayerMove({ from: 'b1', to: 'c3' });
  assert.equal(learnRunner.getState().completed, true);
  assert.equal(learnRunner.getState().guidedArrow, null);

  const drillRunner = createOpeningLineRunner({ opening, line, mode: 'drill' });
  assert.equal(drillRunner.getState().mode, 'drill');
  assert.equal(drillRunner.getState().guidedArrow, null);

  const quizRunner = createOpeningLineRunner({ opening, line, mode: 'quiz' });
  assert.equal(quizRunner.getState().mode, 'quiz');
  assert.equal(quizRunner.getState().guidedArrow, null);
});

test('createOpeningProgressStore persists node completions and auto-masters lines on drill/quiz', () => {
  const storage = createMemoryStorage();
  const store = createOpeningProgressStore({ storage });

  const learnNodeId = 'scotch_game:scotch_open_center:learn';
  const drillNodeId = 'scotch_game:scotch_open_center:drill';
  const quizNodeId = 'scotch_game:scotch_open_center:quiz';

  // Completing Learn marks node completed without mastering the line yet
  assert.equal(
    store.markNodeCompleted('scotch_game', learnNodeId, {
      lineId: 'scotch_open_center',
      nodeType: 'learn',
    }),
    true
  );
  assert.equal(store.isNodeCompleted('scotch_game', learnNodeId), true);
  assert.deepEqual(store.getCompletedNodes('scotch_game'), [learnNodeId]);
  assert.equal(store.isLineMastered('scotch_game', 'scotch_open_center'), false);

  // Completing Drill marks node completed AND masters the line
  assert.equal(
    store.markNodeCompleted('scotch_game', drillNodeId, {
      lineId: 'scotch_open_center',
      nodeType: 'drill',
    }),
    true
  );
  assert.equal(store.isNodeCompleted('scotch_game', drillNodeId), true);
  assert.equal(store.isLineMastered('scotch_game', 'scotch_open_center'), true);

  // Completing Quiz marks node completed
  assert.equal(
    store.markNodeCompleted('scotch_game', quizNodeId, {
      lineId: 'scotch_open_center',
      nodeType: 'quiz',
    }),
    true
  );
  // Duplicate call is a no-op
  assert.equal(
    store.markNodeCompleted('scotch_game', quizNodeId, {
      lineId: 'scotch_open_center',
      nodeType: 'quiz',
    }),
    false
  );

  // Rehydrate from chessnuts_opening_progress
  const reloaded = createOpeningProgressStore({ storage });
  assert.deepEqual(reloaded.getCompletedNodes('scotch_game'), [
    learnNodeId,
    drillNodeId,
    quizNodeId,
  ]);
  assert.equal(reloaded.isLineMastered('scotch_game', 'scotch_open_center'), true);
});

test('all OPENING_LIBRARY, CAPABLANCA_COURSE_OPENING, TACTICS_CALCULATION_COURSE, and MIDDLEGAME_LAB_COURSE i18n keys exist in both locales/en.json and locales/fr.json', () => {
  const en = loadLocale('en');
  const fr = loadLocale('fr');

  const keysToCheck = [];
  for (const opening of [
    ...OPENING_LIBRARY,
    CAPABLANCA_COURSE_OPENING,
    TACTICS_CALCULATION_COURSE,
    MIDDLEGAME_LAB_COURSE,
  ]) {
    keysToCheck.push(opening.titleKey, opening.taglineKey);
    if (opening.philosophy) {
      keysToCheck.push(
        opening.philosophy.titleKey,
        opening.philosophy.bodyKey,
        ...(opening.philosophy.pillarKeys || [])
      );
    }
    if (opening.chapterTitleKeys) {
      for (const titleKey of Object.values(opening.chapterTitleKeys)) {
        keysToCheck.push(titleKey);
      }
    }
    if (opening.chapterPhilosophy) {
      for (const chPhil of Object.values(opening.chapterPhilosophy)) {
        keysToCheck.push(
          chPhil.quoteKey,
          chPhil.explanationKey,
          ...(chPhil.ruleKeys || [])
        );
      }
    }
    for (const line of opening.lines) {
      keysToCheck.push(line.nameKey);
      if (line.summaryKey) {
        keysToCheck.push(line.summaryKey);
      }
      for (const step of line.steps) {
        if (step.actor === 'player') {
          keysToCheck.push(
            step.promptKey,
            step.hintKey,
            step.explainBestKey,
            step.explainBlunderKey
          );
        }
      }
    }
  }

  for (const key of keysToCheck) {
    const enVal = resolvePath(en, key);
    const frVal = resolvePath(fr, key);
    assert.equal(
      typeof enVal === 'string' && enVal.trim().length > 0,
      true,
      `Missing EN locale key "${key}"`
    );
    assert.equal(
      typeof frVal === 'string' && frVal.trim().length > 0,
      true,
      `Missing FR locale key "${key}"`
    );
  }
});
