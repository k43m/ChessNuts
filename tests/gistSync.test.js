import test from 'node:test';
import assert from 'node:assert/strict';

import {
  DEFAULT_SYNC_PROFILE,
  SYNC_CONFIG_STORAGE_KEY,
  sanitizeProfile,
  getGistFilename,
  loadSyncConfig,
  saveSyncConfig,
  mergeSnapshots,
  createGistSyncClient,
} from '../src/sync/gistSync.js';
import { createChessNutsApp } from '../src/app.js';

function createMemoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => {
      map.set(k, String(v));
    },
    removeItem: (k) => {
      map.delete(k);
    },
    dump: () => Object.fromEntries(map.entries()),
  };
}

function jsonResponse(body, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  };
}

test('sanitizeProfile defaults to HK43M and builds canonical Gist filename', () => {
  assert.equal(DEFAULT_SYNC_PROFILE, 'HK43M');
  assert.equal(sanitizeProfile(''), 'HK43M');
  assert.equal(sanitizeProfile('  HK43M !! '), 'HK43M');
  assert.equal(sanitizeProfile('Magnus_Carlsen-1'), 'Magnus_Carlsen-1');
  assert.equal(getGistFilename('HK43M'), 'chessnuts-progress-hk43m.json');
});

test('loadSyncConfig and saveSyncConfig persist under chessnuts_sync_config and read legacy snake_case keys', () => {
  const storage = createMemoryStorage({
    [SYNC_CONFIG_STORAGE_KEY]: JSON.stringify({
      token: 'ghp_legacy123',
      profile: 'HK43M',
      gist_id: 'abc123',
      last_sync: '2026-12-17T10:00:00Z',
      auto_sync: false,
    }),
  });

  const loaded = loadSyncConfig(storage);
  assert.equal(loaded.token, 'ghp_legacy123');
  assert.equal(loaded.profile, 'HK43M');
  assert.equal(loaded.gistId, 'abc123');
  assert.equal(loaded.lastSync, '2026-12-17T10:00:00Z');
  assert.equal(loaded.autoSync, false);

  // Changing profile resets cached gistId so the new profile discovers/creates its own Gist
  const updated = saveSyncConfig({ profile: 'OtherPlayer', autoSync: true }, storage);
  assert.equal(updated.profile, 'OtherPlayer');
  assert.equal(updated.gistId, '');
  assert.equal(updated.autoSync, true);
});

test('mergeSnapshots performs conflict-free bidirectional merge across all 4 ChessNuts stores', () => {
  const local = {
    updatedAt: '2026-12-17T12:00:00Z',
    locale: 'fr',
    profile: {
      onboardingCompleted: true,
      onboardingSkipped: false,
      skillBand: '800_to_1100',
      settings: { themeMode: 'dark', boardTheme: 'oakWood', sfxEnabled: true, voiceEnabled: false },
    },
    progression: {
      xp: 450,
      nutsBalance: 80,
      lifetimeNutsEarned: 120,
      streakCurrent: 4,
      streakBest: 6,
      lastActiveDate: '2026-12-17',
      streakFreezeCount: 1,
      questsDate: '2026-12-17',
      quests: [{ id: 'pins_puzzles', progress: 2, target: 3, rewardNuts: 25, claimed: false }],
      blunderJarLog: [{ date: '2026-12-17', count: 3 }],
      ownedItems: ['frame_classic', 'board_oak_wood'],
      equippedFrame: 'frame_classic',
      equippedBoardTheme: 'oakWood',
      unlockedAchievements: ['first_crack'],
      stats: {
        drillsCompleted: 12,
        sessionsCompleted: 3,
        flawlessSessions: 1,
        cctFullScans: 5,
        reflexHits: 4,
        fastestReflexMs: 1850,
        openingChaptersCompleted: 1,
        mistakesMastered: 2,
      },
    },
    mistakeQueue: [
      {
        id: 'drill_1',
        mistakeCount: 2,
        cleanStreak: 1,
        mastered: false,
        addedAt: '2026-12-16T10:00:00Z',
        lastReviewedAt: '2026-12-16T11:00:00Z',
      },
    ],
    openingProgress: {
      scotch_game: ['scotch_open_center'],
      nodes: { scotch_game: ['scotch_open_center::learn'] },
    },
  };

  const remote = {
    updatedAt: '2026-12-17T11:00:00Z',
    locale: 'en',
    profile: {
      onboardingCompleted: false,
      onboardingSkipped: true,
      skillBand: 'under_800',
      settings: { themeMode: 'light', boardTheme: 'woodland', sfxEnabled: false, voiceEnabled: false },
    },
    progression: {
      xp: 620,
      nutsBalance: 110,
      lifetimeNutsEarned: 200,
      streakCurrent: 3,
      streakBest: 9,
      lastActiveDate: '2026-12-16',
      streakFreezeCount: 2,
      questsDate: '2026-12-17',
      quests: [{ id: 'pins_puzzles', progress: 3, target: 3, rewardNuts: 25, claimed: true }],
      blunderJarLog: [
        { date: '2026-12-16', count: 4 },
        { date: '2026-12-17', count: 5 },
      ],
      ownedItems: ['frame_classic', 'frame_gold_glasses'],
      equippedFrame: 'frame_gold_glasses',
      equippedBoardTheme: 'woodland',
      unlockedAchievements: ['first_crack', 'reflex_ninja'],
      stats: {
        drillsCompleted: 18,
        sessionsCompleted: 2,
        flawlessSessions: 2,
        cctFullScans: 10,
        reflexHits: 2,
        fastestReflexMs: 1420,
        openingChaptersCompleted: 2,
        mistakesMastered: 5,
      },
    },
    mistakeQueue: [
      {
        id: 'drill_1',
        mistakeCount: 1,
        cleanStreak: 2,
        mastered: true,
        addedAt: '2026-12-15T09:00:00Z',
        lastReviewedAt: '2026-12-17T09:00:00Z',
      },
      {
        id: 'drill_2',
        mistakeCount: 1,
        cleanStreak: 0,
        mastered: false,
        addedAt: '2026-12-17T08:00:00Z',
        lastReviewedAt: null,
      },
    ],
    openingProgress: {
      scotch_game: ['scotch_kick_with_e5'],
      caro_kann: ['ck_advance'],
      nodes: { scotch_game: ['scotch_open_center::drill'] },
    },
  };

  const merged = mergeSnapshots(local, remote, {
    profile: 'HK43M',
    nowIso: '2026-12-17T12:05:00Z',
  });

  // Profile: onboarding OR, newer local settings kept
  assert.equal(merged.profile.onboardingCompleted, true);
  assert.equal(merged.profile.settings.themeMode, 'dark');
  assert.equal(merged.locale, 'fr');

  // Progression: max XP, max streakBest, latest lastActiveDate streakCurrent, union of items/badges
  assert.equal(merged.progression.xp, 620);
  assert.equal(merged.progression.lifetimeNutsEarned, 200);
  assert.equal(merged.progression.nutsBalance, 110);
  assert.equal(merged.progression.streakBest, 9);
  assert.equal(merged.progression.lastActiveDate, '2026-12-17');
  assert.equal(merged.progression.streakCurrent, 4);
  assert.equal(merged.progression.streakFreezeCount, 2);
  assert.deepEqual(merged.progression.ownedItems, ['board_oak_wood', 'frame_classic', 'frame_gold_glasses']);
  assert.deepEqual(merged.progression.unlockedAchievements, ['first_crack', 'reflex_ninja']);
  assert.equal(merged.progression.quests[0].progress, 3);
  assert.equal(merged.progression.quests[0].claimed, true);
  assert.deepEqual(merged.progression.blunderJarLog, [
    { date: '2026-12-16', count: 4 },
    { date: '2026-12-17', count: 5 },
  ]);
  assert.equal(merged.progression.stats.drillsCompleted, 18);
  assert.equal(merged.progression.stats.fastestReflexMs, 1420);

  // Mistake queue: drill_1 mastered from newer remote review, mistakeCount kept at max (2), drill_2 preserved
  assert.equal(merged.mistakeQueue.length, 2);
  const d1 = merged.mistakeQueue.find((m) => m.id === 'drill_1');
  assert.equal(d1.mastered, true);
  assert.equal(d1.mistakeCount, 2);
  assert.equal(d1.addedAt, '2026-12-15T09:00:00Z');

  // Opening progress: union of mastered lines and completed nodes
  assert.deepEqual(merged.openingProgress.scotch_game, ['scotch_kick_with_e5', 'scotch_open_center']);
  assert.deepEqual(merged.openingProgress.caro_kann, ['ck_advance']);
  assert.deepEqual(merged.openingProgress.nodes.scotch_game, [
    'scotch_open_center::drill',
    'scotch_open_center::learn',
  ]);
});

test('createGistSyncClient creates a secret Gist, discovers existing Gists, patches diffs, and handles errors', async () => {
  const storage = createMemoryStorage();
  const requests = [];
  let createdGistContent = null;

  const mockFetch = async (url, init = {}) => {
    const method = init.method || 'GET';
    requests.push({ method, url });

    if (method === 'GET' && url.includes('/gists?per_page=100')) {
      if (!createdGistContent) return jsonResponse([]);
      return jsonResponse([
        {
          id: 'gist_hk43m_1',
          files: { 'chessnuts-progress-hk43m.json': { filename: 'chessnuts-progress-hk43m.json' } },
        },
      ]);
    }
    if (method === 'POST' && url.endsWith('/gists')) {
      const body = JSON.parse(init.body);
      assert.equal(body.public, false);
      createdGistContent = body.files['chessnuts-progress-hk43m.json'].content;
      return jsonResponse({ id: 'gist_hk43m_1' }, 201);
    }
    if (method === 'GET' && url.endsWith('/gists/gist_hk43m_1')) {
      return jsonResponse({
        id: 'gist_hk43m_1',
        files: {
          'chessnuts-progress-hk43m.json': {
            content: createdGistContent,
            truncated: false,
          },
        },
      });
    }
    if (method === 'PATCH' && url.endsWith('/gists/gist_hk43m_1')) {
      const body = JSON.parse(init.body);
      createdGistContent = body.files['chessnuts-progress-hk43m.json'].content;
      return jsonResponse({ id: 'gist_hk43m_1' }, 200);
    }
    return jsonResponse({ message: 'Not Found' }, 404);
  };

  const client = createGistSyncClient({
    storage,
    fetchFn: mockFetch,
    now: () => Date.parse('2026-12-17T12:00:00Z'),
  });

  // Missing token fails cleanly
  const noTokenRes = await client.syncNow();
  assert.equal(noTokenRes.ok, false);
  assert.equal(noTokenRes.errorCode, 'missing_token');

  // Configure token with default profile HK43M and create secret Gist
  client.updateConfig({ token: 'ghp_test_token', profile: 'HK43M' });
  const createRes = await client.syncNow();
  assert.equal(createRes.ok, true);
  assert.equal(createRes.created, true);
  assert.equal(createRes.gistId, 'gist_hk43m_1');
  assert.equal(client.getConfig().gistId, 'gist_hk43m_1');

  // Second device with empty storage auto-discovers the existing Gist and does not PATCH unnecessarily
  const secondStorage = createMemoryStorage();
  const secondClient = createGistSyncClient({
    storage: secondStorage,
    fetchFn: mockFetch,
    now: () => Date.parse('2026-12-17T12:05:00Z'),
  });
  secondClient.updateConfig({ token: 'ghp_test_token', profile: 'HK43M' });
  const pullRes = await secondClient.syncNow();
  assert.equal(pullRes.ok, true);
  assert.equal(pullRes.created, false);
  assert.equal(pullRes.gistId, 'gist_hk43m_1');

  // Auth error (401) maps to auth_error
  const badAuthClient = createGistSyncClient({
    storage: createMemoryStorage(),
    fetchFn: async () => jsonResponse({ message: 'Bad credentials' }, 401),
  });
  badAuthClient.updateConfig({ token: 'ghp_bad', profile: 'HK43M' });
  const authRes = await badAuthClient.syncNow();
  assert.equal(authRes.ok, false);
  assert.equal(authRes.errorCode, 'auth_error');

  // Network error maps to network_error
  const offlineClient = createGistSyncClient({
    storage: createMemoryStorage(),
    fetchFn: async () => {
      throw new Error('ECONNREFUSED');
    },
  });
  offlineClient.updateConfig({ token: 'ghp_ok', profile: 'HK43M' });
  const offlineRes = await offlineClient.syncNow();
  assert.equal(offlineRes.ok, false);
  assert.equal(offlineRes.errorCode, 'network_error');

  assert.ok(requests.some((r) => r.method === 'POST'));
});

test('createChessNutsApp merges remote GitHub Gist progress into live stores via reload()', async () => {
  const storage = createMemoryStorage();
  const remoteSnapshot = {
    schema: 'chessnuts-pwa-v3',
    profileName: 'HK43M',
    updatedAt: '2026-12-17T11:30:00Z',
    locale: 'fr',
    profile: {
      onboardingCompleted: true,
      onboardingSkipped: false,
      skillBand: '800_to_1100',
      eloEstimate: 1000,
      openingTier: '1000_to_1400',
      openingTierManual: true,
      dailyGoalId: 'regular',
      dailyTargetMinutes: 5,
      dailyTargetExercises: 6,
      activeTab: 'today',
      settings: { themeMode: 'dark', boardTheme: 'oakWood', sfxEnabled: true, voiceEnabled: false },
    },
    progression: {
      xp: 520,
      nutsBalance: 95,
      lifetimeNutsEarned: 150,
      streakCurrent: 5,
      streakBest: 7,
      lastActiveDate: '2026-12-17',
      streakFreezeCount: 1,
      questsDate: '2026-12-17',
      quests: [],
      blunderJarLog: [{ date: '2026-12-17', count: 4 }],
      ownedItems: ['frame_classic', 'board_oak_wood'],
      equippedFrame: 'frame_classic',
      equippedBoardTheme: 'oakWood',
      unlockedAchievements: ['first_crack'],
      stats: { drillsCompleted: 14 },
    },
    mistakeQueue: [],
    openingProgress: {
      scotch_game: ['scotch_open_center'],
      nodes: { scotch_game: ['scotch_open_center::learn', 'scotch_open_center::drill'] },
    },
  };

  let remoteGistBody = JSON.stringify(remoteSnapshot);
  const mockFetch = async (url, init = {}) => {
    const method = init.method || 'GET';
    if (method === 'GET' && url.includes('/gists?per_page=100')) {
      return jsonResponse([
        {
          id: 'gist_live_hk43m',
          files: { 'chessnuts-progress-hk43m.json': { filename: 'chessnuts-progress-hk43m.json' } },
        },
      ]);
    }
    if (method === 'GET' && url.endsWith('/gists/gist_live_hk43m')) {
      return jsonResponse({
        id: 'gist_live_hk43m',
        files: { 'chessnuts-progress-hk43m.json': { content: remoteGistBody, truncated: false } },
      });
    }
    if (method === 'PATCH' && url.endsWith('/gists/gist_live_hk43m')) {
      const body = JSON.parse(init.body);
      remoteGistBody = body.files['chessnuts-progress-hk43m.json'].content;
      return jsonResponse({ id: 'gist_live_hk43m' }, 200);
    }
    return jsonResponse({}, 404);
  };

  const app = createChessNutsApp({
    document: null,
    window: null,
    storage,
    dictionaries: { en: {}, fr: {} },
    fetchFn: mockFetch,
    now: () => Date.parse('2026-12-17T12:00:00Z'),
  });

  app.gistSync.updateConfig({ token: 'ghp_live_token', profile: 'HK43M' });
  const syncRes = await app.gistSync.syncNow();
  assert.equal(syncRes.ok, true);

  // Live in-memory stores were automatically reloaded with remote HK43M progress
  assert.equal(app.profileStore.getState().onboardingCompleted, true);
  assert.equal(app.profileStore.getState().openingTier, '1000_to_1400');
  assert.equal(app.progressionEngine.getState().xp, 520);
  assert.equal(app.progressionEngine.getState().streakCurrent, 5);
  assert.equal(app.openingProgressStore.isLineMastered('scotch_game', 'scotch_open_center'), true);
  assert.equal(
    app.openingProgressStore.isNodeCompleted('scotch_game', 'scotch_open_center::drill'),
    true
  );

  app.destroy();
});
