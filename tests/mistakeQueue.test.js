import test from 'node:test';
import assert from 'node:assert/strict';

import {
  MISTAKE_QUEUE_STORAGE_KEY,
  SRS_INTERVAL_DAYS,
  MASTERY_CLEAN_STREAK_TARGET,
  createMistakeQueue,
  mistakeQueue,
} from '../src/drills/mistakeQueue.js';

function createMemoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem(key) {
      return map.has(key) ? map.get(key) : null;
    },
    setItem(key, value) {
      map.set(key, String(value));
    },
  };
}

function makeDate(isoDate) {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0);
}

test('records mistakes, bumps duplicates cleanly, and persists under chessnuts_mistake_queue', () => {
  const storage = createMemoryStorage();
  const queue = createMistakeQueue({ storage, now: () => makeDate('2026-12-01') });

  assert.equal(queue.getUnmasteredCount(), 0);
  assert.equal(typeof mistakeQueue.recordMistake, 'function');

  const first = queue.recordMistake({
    id: 'cct_back_rank_mate',
    drillId: 'cct_back_rank_mate',
    type: 'cct',
    fen: '6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1',
    bestMoves: ['e1e8'],
    wrongMove: 'e1e2',
  });

  assert.equal(first.mistakeCount, 1);
  assert.equal(first.cleanStreak, 0);
  assert.equal(first.mastered, false);
  assert.equal(first.dueDate, '2026-12-01');
  assert.equal(queue.getUnmasteredCount(), 1);
  assert.ok(storage.getItem(MISTAKE_QUEUE_STORAGE_KEY));

  // Recording same ID again increments mistakeCount without duplicating entry
  const bumped = queue.recordMistake({
    id: 'cct_back_rank_mate',
    wrongMove: 'e1e3',
  });
  assert.equal(bumped.mistakeCount, 2);
  assert.equal(bumped.wrongMove, 'e1e3');
  assert.equal(queue.getAll().length, 1);

  // Rehydrates cleanly from storage
  const reloaded = createMistakeQueue({ storage, now: () => makeDate('2026-12-01') });
  assert.equal(reloaded.getUnmasteredCount(), 1);
  assert.equal(reloaded.getAll()[0].mistakeCount, 2);
});

test('enforces 3-step expanding spaced-repetition mastery progression (0 -> 1 (+1d) -> 2 (+3d) -> 3 (mastered)) and reset on fail', () => {
  assert.deepEqual(SRS_INTERVAL_DAYS, [1, 3, 7]);
  assert.equal(MASTERY_CLEAN_STREAK_TARGET, 3);

  let today = makeDate('2026-12-01');
  const storage = createMemoryStorage();
  const queue = createMistakeQueue({ storage, now: () => today });

  queue.recordMistake({
    id: 'cct_royal_fork',
    fen: '4k3/5ppp/4q3/3N4/8/8/5PPP/6K1 w - - 0 1',
    bestMoves: ['d5c7'],
  });

  // First clean solve -> cleanStreak 1, due tomorrow (+1d: 2026-12-02), not yet mastered
  const solve1 = queue.recordReviewOutcome('cct_royal_fork', { cleanFirstTry: true });
  assert.equal(solve1.ok, true);
  assert.equal(solve1.cleanStreak, 1);
  assert.equal(solve1.mastered, false);
  assert.equal(solve1.dueDate, '2026-12-02');

  // Not due today anymore, but still unmastered and visible with includeUpcoming
  assert.equal(queue.getDueItems().length, 0);
  assert.equal(queue.getDueItems({ includeUpcoming: true }).length, 1);
  assert.equal(queue.getUnmasteredCount(), 1);

  // Advance to tomorrow (2026-12-02) -> item becomes due again
  today = makeDate('2026-12-02');
  assert.equal(queue.getDueItems().length, 1);

  // Failing resets cleanStreak to 0, bumps mistakeCount, keeps due today
  const failed = queue.recordReviewOutcome('cct_royal_fork', { cleanFirstTry: false });
  assert.equal(failed.cleanStreak, 0);
  assert.equal(failed.mastered, false);
  assert.equal(failed.entry.mistakeCount, 2);
  assert.equal(failed.dueDate, '2026-12-02');

  // Solve #1 cleanly -> cleanStreak 1, scheduled +1d (2026-12-03)
  const retry1 = queue.recordReviewOutcome('cct_royal_fork', { cleanFirstTry: true });
  assert.equal(retry1.cleanStreak, 1);
  assert.equal(retry1.mastered, false);
  assert.equal(retry1.dueDate, '2026-12-03');

  // Solve #2 cleanly on 2026-12-03 -> cleanStreak 2, scheduled +3d (2026-12-06)
  today = makeDate('2026-12-03');
  const retry2 = queue.recordReviewOutcome('cct_royal_fork', { cleanFirstTry: true });
  assert.equal(retry2.cleanStreak, 2);
  assert.equal(retry2.mastered, false);
  assert.equal(retry2.dueDate, '2026-12-06');
  assert.equal(queue.getDueItems().length, 0);
  assert.equal(queue.getUnmasteredCount(), 1);

  // Not due on 2026-12-05, becomes due on 2026-12-06
  today = makeDate('2026-12-05');
  assert.equal(queue.getDueItems().length, 0);
  today = makeDate('2026-12-06');
  assert.equal(queue.getDueItems().length, 1);

  // Solve #3 cleanly -> mastered with dueDate: null! Unmastered count drops to 0
  const retry3 = queue.recordReviewOutcome('cct_royal_fork', { cleanFirstTry: true });
  assert.equal(retry3.cleanStreak, 3);
  assert.equal(retry3.mastered, true);
  assert.equal(retry3.dueDate, null);
  assert.equal(queue.getUnmasteredCount(), 0);
  assert.equal(queue.getDueItems({ includeUpcoming: true }).length, 0);
});

test('sorts due items by dueDate ascending then mistakeCount descending, and supports subscribe/remove/clear', () => {
  let today = makeDate('2026-12-01');
  const storage = createMemoryStorage();
  const queue = createMistakeQueue({ storage, now: () => today });

  const events = [];
  const unsub = queue.subscribe((snap) => events.push(snap.unmasteredCount));

  queue.recordMistake({ id: 'a', fen: '6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1' });
  queue.recordMistake({ id: 'b', fen: '4k3/5ppp/8/3q4/8/5N2/5PPP/3R2K1 w - - 0 1' });
  queue.recordMistake({ id: 'b' }); // mistakeCount = 2

  // Both due 2026-12-01 -> 'b' (2 mistakes) comes before 'a' (1 mistake)
  assert.deepEqual(
    queue.getDueItems().map((i) => i.id),
    ['b', 'a']
  );

  // Move 'b' to due tomorrow -> 'a' (due 2026-12-01) comes first when includeUpcoming: true
  queue.recordReviewOutcome('b', { cleanFirstTry: true });
  assert.deepEqual(
    queue.getUnmasteredItems().map((i) => i.id),
    ['a', 'b']
  );

  assert.equal(queue.remove('a'), true);
  assert.equal(queue.remove('missing'), false);
  assert.equal(queue.getUnmasteredCount(), 1);

  queue.clear();
  assert.equal(queue.getAll().length, 0);

  unsub();
  assert.ok(events.length >= 4);
});

test('CN-067: persists optional source (default drill) and frozen meta across storage reloads', () => {
  const storage = createMemoryStorage();
  const queue = createMistakeQueue({ storage, now: () => makeDate('2026-12-17') });

  const defaultItem = queue.recordMistake({
    id: 'standard_drill_1',
    fen: '6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1',
    bestMoves: ['e1e8'],
  });
  assert.equal(defaultItem.source, 'drill');
  assert.equal(defaultItem.meta, null);

  const chessComItem = queue.recordMistake({
    id: 'chesscom_98765_m5',
    source: 'chesscom',
    type: 'cct',
    fen: 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQkq - 1 5',
    orientation: 'white',
    bestMoves: ['c2c3'],
    wrongMove: 'd1g4',
    titleKey: 'chesscom.blunder_title',
    meta: {
      opponent: 'KnightCrusher',
      moveNum: 5,
      playedSan: 'Qg4',
      bestSan: 'c3',
      dropCp: 890,
      openingName: 'Italian Game',
      gameId: '98765',
    },
  });

  assert.equal(chessComItem.source, 'chesscom');
  assert.equal(chessComItem.meta.opponent, 'KnightCrusher');
  assert.equal(chessComItem.meta.playedSan, 'Qg4');
  assert.equal(Object.isFrozen(chessComItem.meta), true, 'meta must be frozen in cloneEntry');

  // Rehydrate from storage and verify both source and meta survive intact
  const reloaded = createMistakeQueue({ storage, now: () => makeDate('2026-12-17') });
  const hydrated = reloaded.getAll().find((e) => e.id === 'chesscom_98765_m5');
  assert.ok(hydrated);
  assert.equal(hydrated.source, 'chesscom');
  assert.equal(hydrated.meta.dropCp, 890);
  assert.equal(Object.isFrozen(hydrated.meta), true);
});
