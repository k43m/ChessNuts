import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  MVP_DRILLS,
  OPENING_TIERS,
  getDrillsByType,
  getDrillsByTrack,
  getDrillById,
  getStarterDrillPools,
} from '../src/data/mvpDrills.js';
import {
  parseFen,
  toFen,
  applyMoveToPosition,
  generateLegalMoves,
  isCheckmate,
  createBoardController,
} from '../src/chess/boardController.js';
import { resolvePath } from '../src/i18n/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function loadLocale(code) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, 'locales', `${code}.json`), 'utf8'));
}

test('MVP_DRILLS exposes all 66 V3.5 drills with two-tier opening filters and clean helpers', () => {
  assert.equal(MVP_DRILLS.length, 66);
  assert.deepEqual(OPENING_TIERS, ['under_1000', '1000_to_1400']);

  const expectedIds = [
    'cct_back_rank_mate',
    'cct_royal_fork',
    'cct_hanging_queen',
    'cct_pin_win_knight',
    'cct_skewer_rook',
    'cct_discovered_attack',
    'cct_cluttered_free_knight',
    'reflex_free_bishop',
    'reflex_mate_threat',
    'reflex_trapped_rook',
    'reflex_hanging_queen',
    'reflex_back_rank_drop',
    'reflex_free_knight',
    'open_u1000_stop_wayward_e5',
    'open_u1000_crush_scholars_mate',
    'open_u1000_defend_fried_liver',
    'open_u1000_punish_damiano',
    'open_u1000_crush_englund',
    'open_u1000_golden_castle',
    'open_1000_london_vs_c5',
    'open_1000_london_vs_qb6',
    'open_1000_carokann_advance_bf5',
    'open_1000_carokann_vs_hillbilly',
    'endgame_ladder_mate',
    'endgame_pawn_promote',
    'endgame_kq_mate',
    'endgame_king_escort',
    'endgame_avoid_stalemate',
    'capa_lazy_rook',
    'capa_smart_queen_trade',
    'capa_knight_outpost',
    'capa_seventh_rank',
    'capa_remove_defender',
    'capa_zwischenzug',
    'capa_prophylaxis_luft',
    'capa_rook_behind_pawn',
    'capa_rule_of_square',
    'capa_opposition',
    'black_cct_knight_fork',
    'black_cct_pin_win',
    'black_cct_back_rank',
    'black_cct_skewer_rook',
    'black_reflex_free_queen',
    'black_reflex_free_knight',
    'black_reflex_mate_threat',
    'black_endgame_promote_race',
    'black_endgame_king_active',
    'black_endgame_rook_cut',
    'mid_london_ne5_plan',
    'mid_castle_before_attack',
    'mid_connect_rooks_open_file',
    'mid_carokann_c5_break',
    'mid_carokann_trade_bad_bishop',
    'mid_spot_queen_mate_blitz',
    'blitz_m1_london_qf6',
    'blitz_m1_back_rank_clutter',
    'blitz_m1_black_qg2',
    'blitz_m1_black_back_rank',
    'blitz_hang_free_queen',
    'blitz_hang_free_knight',
    'blitz_hang_black_free_rook',
    'blitz_hang_black_free_bishop',
    'blitz_save_queen_attack',
    'blitz_stop_enemy_mate_w',
    'blitz_save_black_knight',
    'blitz_stop_enemy_mate_b',
  ];

  assert.deepEqual(
    MVP_DRILLS.map((d) => d.id),
    expectedIds
  );

  // Verify all 10 V2.0 Wave 2 Black-side drills have orientation === 'black' and Black to move
  const blackWave2Ids = expectedIds.slice(38, 48);
  assert.equal(blackWave2Ids.length, 10);
  for (const id of blackWave2Ids) {
    const drill = getDrillById(id);
    assert.ok(drill, `Missing Black-side drill ${id}`);
    assert.equal(drill.orientation, 'black', `${id} must have orientation: 'black'`);
    assert.equal(parseFen(drill.fen).turn, 'b', `${id} must have Black to move`);
  }

  // Verify the 6 V3.3 Blitz Middlegame drills match exact orientation & turn + V3.5 Elo re-tag
  const v33Ids = expectedIds.slice(48, 54);
  assert.equal(v33Ids.length, 6);
  for (const id of v33Ids) {
    const drill = getDrillById(id);
    assert.ok(drill, `Missing V3.3 middlegame drill ${id}`);
    assert.equal(drill.type, 'cct');
    assert.equal(drill.track, 'skills_lab');
    const expectedTurn = drill.orientation === 'black' ? 'b' : 'w';
    assert.equal(parseFen(drill.fen).turn, expectedTurn, `${id} FEN turn must match orientation`);
  }
  assert.equal(getDrillById('mid_carokann_trade_bad_bishop').eloBand, 1250);

  // Verify all 12 V3.5 Cluttered-Middlegame Survival drills (6 White + 6 Black, 22-25 pieces, blunder_radar)
  const v35Ids = expectedIds.slice(54);
  assert.equal(v35Ids.length, 12);
  let v35White = 0;
  let v35Black = 0;
  for (const id of v35Ids) {
    const drill = getDrillById(id);
    assert.ok(drill, `Missing V3.5 cluttered drill ${id}`);
    assert.equal(drill.type, 'cct');
    assert.equal(drill.track, 'blunder_radar');
    assert.ok(drill.eloBand >= 650 && drill.eloBand <= 900, `${id} eloBand must be 650..900`);
    const parsed = parseFen(drill.fen);
    const expectedTurn = drill.orientation === 'black' ? 'b' : 'w';
    assert.equal(parsed.turn, expectedTurn, `${id} FEN turn must match orientation`);
    if (drill.orientation === 'white') v35White += 1;
    else v35Black += 1;
    const pieceCount = parsed.board.flat().filter(Boolean).length;
    assert.ok(pieceCount >= 22 && pieceCount <= 25, `${id} must have 22..25 pieces (got ${pieceCount})`);
  }
  assert.equal(v35White, 6);
  assert.equal(v35Black, 6);

  // V1.0 bug fixes: mate-in-1 and royal fork drills have no bogus safeAlts
  assert.deepEqual(getDrillById('cct_royal_fork').safeAlts, []);
  assert.deepEqual(getDrillById('cct_back_rank_mate').safeAlts, []);
  assert.deepEqual(getDrillById('endgame_ladder_mate').safeAlts, []);

  assert.equal(getDrillsByType('cct').length, 36);
  assert.equal(getDrillsByType('reflex').length, 9);
  assert.equal(getDrillsByType('opening').length, 10);
  assert.equal(getDrillsByType('opening', { openingTier: 'under_1000' }).length, 6);
  assert.equal(getDrillsByType('opening', { openingTier: '1000_to_1400' }).length, 4);
  assert.equal(getDrillsByType('endgame').length, 11);

  assert.equal(getDrillsByTrack('blunder_radar').length, 35);
  assert.equal(getDrillsByTrack('opening_survival').length, 10);
  assert.equal(getDrillsByTrack('opening_survival', { openingTier: 'under_1000' }).length, 6);
  assert.equal(getDrillsByTrack('opening_survival', { openingTier: '1000_to_1400' }).length, 4);
  assert.equal(getDrillsByTrack('skills_lab').length, 21);

  assert.equal(getDrillById('cct_royal_fork').id, 'cct_royal_fork');
  assert.equal(getDrillById('capa_opposition').id, 'capa_opposition');
  assert.equal(getDrillById('black_cct_knight_fork').id, 'black_cct_knight_fork');
  assert.equal(getDrillById('mid_london_ne5_plan').id, 'mid_london_ne5_plan');
  assert.equal(getDrillById('blitz_m1_london_qf6').id, 'blitz_m1_london_qf6');
  assert.equal(getDrillById('nonexistent'), null);

  const allPools = getStarterDrillPools();
  assert.equal(allPools.cct.length, 36);
  assert.equal(allPools.reflex.length, 9);
  assert.equal(allPools.opening.length, 10);
  assert.equal(allPools.endgame.length, 11);

  const u1000Pools = getStarterDrillPools({ openingTier: 'under_1000' });
  assert.equal(u1000Pools.opening.length, 6);
  assert.ok(u1000Pools.opening.every((d) => d.tier === 'under_1000'));

  const clubPools = getStarterDrillPools({ openingTier: '1000_to_1400' });
  assert.equal(clubPools.opening.length, 4);
  assert.ok(clubPools.opening.every((d) => d.tier === '1000_to_1400'));
});

test('all 66 drills have valid FENs, legal bestMoves, legal safeAlts, and exact preFen -> fen transitions for reflex & opening drills', () => {
  for (const drill of MVP_DRILLS) {
    // 1. Valid FEN parseable & round-trippable
    const parsed = parseFen(drill.fen);
    assert.ok(parsed, `Drill ${drill.id} must have a valid FEN`);

    const legalUcis = new Set(generateLegalMoves(parsed).map((m) => m.uci));
    assert.ok(legalUcis.size > 0, `Drill ${drill.id} must have at least 1 legal move`);

    // 2. Every bestMove must be strictly legal
    assert.ok(Array.isArray(drill.bestMoves) && drill.bestMoves.length > 0, `Drill ${drill.id} requires bestMoves`);
    for (const bestUci of drill.bestMoves) {
      assert.equal(
        legalUcis.has(bestUci),
        true,
        `Best move "${bestUci}" is illegal in drill ${drill.id} (FEN: ${drill.fen})`
      );
    }

    // 3. Every safeAlt must be strictly legal
    for (const altUci of drill.safeAlts || []) {
      assert.equal(
        legalUcis.has(altUci),
        true,
        `Safe alt "${altUci}" is illegal in drill ${drill.id} (FEN: ${drill.fen})`
      );
    }

    // 4. Reflex & Opening drills must have legal opponentMove transitioning preFen -> exact fen
    if (drill.type === 'reflex' || drill.type === 'opening') {
      assert.ok(drill.preFen, `${drill.type} drill ${drill.id} requires preFen`);
      assert.ok(drill.opponentMove, `${drill.type} drill ${drill.id} requires opponentMove`);
      if (drill.type === 'reflex') {
        assert.ok(drill.targetSquare, `Reflex drill ${drill.id} requires targetSquare`);
      }
      if (drill.type === 'opening') {
        assert.equal(
          OPENING_TIERS.includes(drill.tier),
          true,
          `Opening drill ${drill.id} requires valid tier`
        );
      }

      const prePos = parseFen(drill.preFen);
      const preMoves = generateLegalMoves(prePos, { square: drill.opponentMove.from });
      const matched = preMoves.find((m) => m.to === drill.opponentMove.to);
      assert.ok(
        matched,
        `${drill.type} drill ${drill.id} opponentMove ${drill.opponentMove.from}->${drill.opponentMove.to} is illegal in preFen`
      );
      const computedPostFen = toFen(applyMoveToPosition(prePos, matched));
      assert.equal(
        drill.fen,
        computedPostFen,
        `${drill.type} drill ${drill.id} fen must match post-move FEN exactly`
      );
    }
  }

  // Spot-check key tactical outcomes: checkmate drills actually deliver checkmate!
  for (const mateId of [
    'cct_back_rank_mate',
    'endgame_ladder_mate',
    'endgame_kq_mate',
    'endgame_avoid_stalemate',
    'reflex_mate_threat',
    'reflex_back_rank_drop',
    'black_cct_back_rank',
    'mid_spot_queen_mate_blitz',
    'blitz_m1_london_qf6',
    'blitz_m1_back_rank_clutter',
    'blitz_m1_black_qg2',
    'blitz_m1_black_back_rank',
  ]) {
    const drill = getDrillById(mateId);
    const board = createBoardController({ fen: drill.fen });
    const res = board.makeMove(drill.bestMoves[0]);
    assert.equal(res.ok, true, `${mateId} winning move must succeed`);
    assert.equal(res.isCheckmate, true, `${mateId} winning move must deliver checkmate`);
  }

  // Spot-check promotion drills promote cleanly to Queen (White & Black)
  for (const promoCheck of [
    { id: 'endgame_pawn_promote', from: 'e7', to: 'e8' },
    { id: 'black_endgame_promote_race', from: 'b2', to: 'b1' },
  ]) {
    const promoDrill = getDrillById(promoCheck.id);
    const promoBoard = createBoardController({ fen: promoDrill.fen });
    assert.equal(promoBoard.isPromotionMove(promoCheck.from, promoCheck.to), true);
    const promoRes = promoBoard.makeMove(promoDrill.bestMoves[0]);
    assert.equal(promoRes.ok, true);
    assert.equal(promoRes.isPromotion, true);
  }
});

test('Anti-Mate-in-1 Guard: no drill bestMove or safeAlt allows an opponent checkmate-in-1 reply', () => {
  for (const drill of MVP_DRILLS) {
    const pos = parseFen(drill.fen);
    const legalMoves = generateLegalMoves(pos);
    for (const candidateUci of [...(drill.bestMoves || []), ...(drill.safeAlts || [])]) {
      const move = legalMoves.find((m) => m.uci === candidateUci);
      assert.ok(move, `Move "${candidateUci}" must be legal in ${drill.id}`);
      const afterMove = applyMoveToPosition(pos, move);
      const opponentLegalMoves = generateLegalMoves(afterMove);
      const mateInOne = opponentLegalMoves.find((oppMove) =>
        isCheckmate(applyMoveToPosition(afterMove, oppMove))
      );
      assert.equal(
        Boolean(mateInOne),
        false,
        `Drill ${drill.id} move "${candidateUci}" walks into checkmate-in-1 (${mateInOne?.uci})!`
      );
    }
  }
});

test('all 66 drill i18n keys exist in both locales/en.json and locales/fr.json', () => {
  const en = loadLocale('en');
  const fr = loadLocale('fr');

  const keyFields = ['titleKey', 'promptKey', 'hintKey', 'explainBestKey', 'explainBlunderKey'];

  for (const drill of MVP_DRILLS) {
    for (const field of keyFields) {
      const i18nKey = drill[field];
      assert.equal(typeof i18nKey, 'string', `${drill.id}.${field} must be a string`);

      const enVal = resolvePath(en, i18nKey);
      const frVal = resolvePath(fr, i18nKey);
      assert.equal(
        typeof enVal === 'string' && enVal.trim().length > 0,
        true,
        `Missing EN locale key "${i18nKey}" for drill ${drill.id}`
      );
      assert.equal(
        typeof frVal === 'string' && frVal.trim().length > 0,
        true,
        `Missing FR locale key "${i18nKey}" for drill ${drill.id}`
      );
    }
  }
});
