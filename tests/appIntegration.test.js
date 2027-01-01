import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { createChessNutsApp } from '../src/app.js';
import { getStarterDrillPools, getDrillById } from '../src/data/mvpDrills.js';
import { createDailySession } from '../src/drills/dailySession.js';
import { createCctDrill } from '../src/drills/cctEngine.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function loadDictionaries() {
  return {
    en: JSON.parse(fs.readFileSync(path.join(ROOT, 'locales', 'en.json'), 'utf8')),
    fr: JSON.parse(fs.readFileSync(path.join(ROOT, 'locales', 'fr.json'), 'utf8')),
  };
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

test('createChessNutsApp boots cleanly in headless Node environment and wires all engines', async () => {
  const storage = createMemoryStorage();
  const dictionaries = loadDictionaries();

  const app = createChessNutsApp({
    document: null,
    window: null,
    // Node >= 21 exposes a global navigator using the host OS locale; pin it out.
    navigator: null,
    storage,
    dictionaries,
  });

  await app.start();

  assert.equal(app.i18n.getLocale(), 'en');
  assert.equal(app.i18n.t('app.name'), 'ChessNuts');
  assert.equal(app.profileStore.getState().onboardingCompleted, false);
  assert.equal(app.progressionEngine.getState().stage.id, 'acorn');
  assert.equal(app.mistakeQueue.getUnmasteredCount(), 0);

  // Switching locale updates i18n cleanly
  app.i18n.setLocale('fr');
  assert.equal(app.i18n.getLocale(), 'fr');
  assert.equal(app.i18n.t('nav.oak'), 'Progrès');

  app.destroy();
});

test('createDailySession integrates seamlessly with getStarterDrillPools()', () => {
  const pools = getStarterDrillPools();
  const session = createDailySession({
    dailyGoalId: 'regular',
    eloBand: 800,
    mistakeQueue: [],
    openingPool: pools.opening,
    drillPools: pools,
  });

  const state = session.getState();
  assert.equal(state.totalCount, 6);
  for (const item of state.items) {
    assert.ok(item.payload, `Session step ${item.id} should be populated from starter drill pools`);
    assert.ok(item.payload.fen, `Session step ${item.id} must carry a valid FEN`);
  }
});

test('end-to-end headless player loop: onboarding -> blunder -> mistake queue -> 3x clean review mastery -> stage-up & shop unlock', async () => {
  let day = new Date(2026, 11, 1, 12, 0, 0);
  const storage = createMemoryStorage();
  const dictionaries = loadDictionaries();

  const app = createChessNutsApp({
    document: null,
    window: null,
    storage,
    dictionaries,
    now: () => day,
  });
  await app.start();

  // 1. Complete onboarding
  app.profileStore.completeOnboarding({ skillBand: 'under_800', dailyGoalId: 'casual' });
  assert.equal(app.profileStore.getState().onboardingCompleted, true);
  assert.equal(app.profileStore.getState().eloEstimate, 800);

  // 2. Play first C.C.T. drill and make a blunder -> logs automatically to mistakeQueue
  const backRankDrill = getDrillById('cct_back_rank_mate');
  const cct = createCctDrill({
    fen: backRankDrill.fen,
    bestMoves: backRankDrill.bestMoves,
    safeAlts: backRankDrill.safeAlts,
    eloBand: app.profileStore.getState().eloEstimate,
    onMistake: (mistake) => {
      app.mistakeQueue.recordMistake({
        ...backRankDrill,
        wrongMove: mistake.playedMove,
      });
    },
  });

  const blunderRes = cct.evaluateDrillMove({ from: 'e1', to: 'e2' });
  assert.equal(blunderRes.classification, 'blunder');
  assert.equal(app.mistakeQueue.getUnmasteredCount(), 1);

  // Retry cleanly and finish drill
  const retryRes = cct.evaluateDrillMove({ from: 'e1', to: 'e8' });
  assert.equal(retryRes.solved, true);
  app.progressionEngine.recordDrillReward({ firstTry: false, mode: 'cct' });

  // 3. Review queued mistake cleanly 3 times across expanding SRS intervals (1d -> 3d -> mastered)
  const review1 = app.mistakeQueue.recordReviewOutcome(backRankDrill.id, { cleanFirstTry: true });
  assert.equal(review1.mastered, false);
  assert.equal(review1.cleanStreak, 1);
  assert.equal(review1.dueDate, '2026-12-02');

  day = new Date(2026, 11, 2, 12, 0, 0);
  assert.equal(app.mistakeQueue.getDueItems().length, 1);

  const review2 = app.mistakeQueue.recordReviewOutcome(backRankDrill.id, { cleanFirstTry: true });
  assert.equal(review2.mastered, false);
  assert.equal(review2.cleanStreak, 2);
  assert.equal(review2.dueDate, '2026-12-05');

  day = new Date(2026, 11, 5, 12, 0, 0);
  assert.equal(app.mistakeQueue.getDueItems().length, 1);

  const review3 = app.mistakeQueue.recordReviewOutcome(backRankDrill.id, { cleanFirstTry: true });
  assert.equal(review3.mastered, true);
  assert.equal(review3.dueDate, null);
  assert.equal(app.mistakeQueue.getUnmasteredCount(), 0);
  app.progressionEngine.recordMistakeMastered();

  // 4. Advance progression past 350 XP into Sprout and earn enough Nuts to buy & equip board_oak_wood (75 Nuts)
  const levelUp = app.progressionEngine.recordSessionComplete({
    flawless: true,
    bonusXp: 300,
    bonusNuts: 60,
  });
  assert.equal(levelUp.leveledUp, true);
  assert.equal(levelUp.stageAfter.id, 'sprout');

  const buyRes = app.progressionEngine.buyItem('board_oak_wood');
  assert.equal(buyRes.ok, true);

  const equipRes = app.progressionEngine.equipItem('board_oak_wood');
  assert.equal(equipRes.ok, true);
  assert.equal(equipRes.equippedBoardTheme, 'oakWood');

  app.profileStore.setBoardTheme(equipRes.equippedBoardTheme);
  assert.equal(app.profileStore.getState().settings.boardTheme, 'oakWood');

  // 5. Launch daily workout session controller cleanly
  app.startDailyWorkout();
  assert.ok(app.getActiveSession());
  assert.equal(app.getActiveSession().runner.getState().totalCount, 4);

  // 6. Opening Survival track & Daily Workout respect openingTier toggle
  app.profileStore.setOpeningTier('under_1000');
  app.startTrackSession('opening_survival');
  const u1000Session = app.getActiveSession().runner.getState();
  assert.equal(u1000Session.totalCount, 6);
  assert.ok(u1000Session.items.every((item) => item.payload.tier === 'under_1000'));
  assert.ok(u1000Session.items.every((item) => item.payload.preFen && item.payload.opponentMove));

  app.profileStore.setOpeningTier('1000_to_1400');
  app.startTrackSession('opening_survival');
  const clubSession = app.getActiveSession().runner.getState();
  assert.equal(clubSession.totalCount, 4);
  assert.ok(clubSession.items.every((item) => item.payload.tier === '1000_to_1400'));

  // 7. Launch multi-move opening line session via startOpeningLine()
  const openingSession = app.startOpeningLine('italian_starter', 'italian_punish_damiano');
  assert.ok(openingSession);
  assert.equal(openingSession.runner.getState().totalPlayerSteps, 5);
  assert.deepEqual(openingSession.runner.getState().lastMove, { from: 'f7', to: 'f6' });

  // 8. Launch Capablanca Classic Study via startOpeningLine('capablanca_classics', ...)
  const capaSession = app.startOpeningLine('capablanca_classics', 'capa_study_tartakower_king', {
    mode: 'drill',
    nodeId: 'capablanca_classics:capa_study_tartakower_king:drill',
  });
  assert.ok(capaSession);
  assert.equal(capaSession.opening.id, 'capablanca_classics');
  assert.equal(capaSession.line.id, 'capa_study_tartakower_king');
  assert.equal(capaSession.runner.getState().totalPlayerSteps, 5);

  // 9. Opening Capablanca Classics via startTrackSession('capablanca_classics') switches to train course view cleanly
  app.startTrackSession('capablanca_classics');
  assert.equal(app.profileStore.getState().activeTab, 'train');
  assert.equal(app.getActiveSession(), null);
  assert.equal(app.getActiveOpeningSession(), null);

  // 10. Launch 2-Move Calculation Pack via startOpeningLine('tactics_calc', ...) & startTrackSession('tactics_calc')
  const tacticsSession = app.startOpeningLine('tactics_calc', 'calc_black_deflect_fork', {
    mode: 'drill',
    nodeId: 'tactics_calc:calc_black_deflect_fork:drill',
  });
  assert.ok(tacticsSession);
  assert.equal(tacticsSession.opening.id, 'tactics_calc');
  assert.equal(tacticsSession.line.id, 'calc_black_deflect_fork');
  assert.equal(tacticsSession.runner.getState().orientation, 'black');
  assert.equal(tacticsSession.runner.getState().totalPlayerSteps, 2);

  app.startTrackSession('tactics_calc');
  assert.equal(app.profileStore.getState().activeTab, 'train');
  assert.equal(app.profileStore.getState().lastCourseId, 'tactics_calc');
  assert.equal(app.getActiveSession(), null);
  assert.equal(app.getActiveOpeningSession(), null);

  app.destroy();
});

// ---------------------------------------------------------------------------
// CN-015 — PWA packaging (manifest + service worker)
// ---------------------------------------------------------------------------

function extractPrecacheUrls(swSource) {
  const match = swSource.match(/const\s+PRECACHE_URLS\s*=\s*\[([\s\S]*?)\];/);
  assert.ok(match, 'PRECACHE_URLS array must be declared in src/sw.js');
  return [...match[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
}

function listFilesRecursive(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? listFilesRecursive(full) : [full];
  });
}

test('PWA manifest parses, uses brand colors, has no legacy strings, and icons exist', () => {
  const manifestPath = path.join(ROOT, 'src', 'manifest.webmanifest');
  const raw = fs.readFileSync(manifestPath, 'utf8');
  const manifest = JSON.parse(raw);

  assert.equal(manifest.short_name, 'ChessNuts');
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.start_url, './index.html');
  assert.equal(manifest.scope, './');
  assert.equal(manifest.background_color, '#120E0B');
  assert.equal(manifest.theme_color, '#120E0B');
  for (const legacy of ['ChessAnal', 'HK43M', 'Gland Pion']) {
    assert.ok(!raw.includes(legacy), `manifest must not contain legacy string "${legacy}"`);
  }

  assert.ok(Array.isArray(manifest.icons) && manifest.icons.length >= 3);
  assert.ok(manifest.icons.some((icon) => icon.purpose === 'maskable'));
  for (const icon of manifest.icons) {
    const iconPath = path.resolve(path.dirname(manifestPath), icon.src);
    assert.ok(fs.existsSync(iconPath), `manifest icon missing on disk: ${icon.src}`);
  }
});

test('service worker passes syntax check and every pre-cached URL exists on disk', async () => {
  const vm = await import('node:vm');
  const swPath = path.join(ROOT, 'src', 'sw.js');
  const swSource = fs.readFileSync(swPath, 'utf8');

  // Classic-script parse (service workers register as classic scripts by default).
  assert.doesNotThrow(() => new vm.Script(swSource, { filename: 'sw.js' }));
  assert.match(swSource, /const\s+CACHE_NAME\s*=\s*'chessnuts-pwa-v\d+'/);

  const urls = extractPrecacheUrls(swSource);
  assert.ok(urls.length > 0);
  assert.equal(new Set(urls).size, urls.length, 'pre-cache list must not contain duplicates');
  for (const url of urls) {
    assert.ok(!/^[a-z]+:\/\//i.test(url), `pre-cache URL must be relative: ${url}`);
    const filePath = path.resolve(path.dirname(swPath), url);
    assert.ok(fs.existsSync(filePath), `pre-cached file missing on disk: ${url}`);
  }

  // Every JS/CSS module under src/ (except the worker itself) must be pre-cached.
  const srcDir = path.join(ROOT, 'src');
  const resolved = new Set(urls.map((url) => path.resolve(srcDir, url)));
  const modules = listFilesRecursive(srcDir).filter(
    (file) => /\.(js|css)$/.test(file) && path.resolve(file) !== path.resolve(swPath)
  );
  for (const file of modules) {
    assert.ok(resolved.has(path.resolve(file)), `module not pre-cached: ${path.relative(srcDir, file)}`);
  }
});

test('registerServiceWorker only registers over http(s) and swallows errors', async () => {
  const { registerServiceWorker } = await import('../src/app.js');
  const calls = [];
  const okNav = { serviceWorker: { register: (url) => (calls.push(url), Promise.resolve({})) } };

  assert.equal(registerServiceWorker({ navigator: {}, location: { protocol: 'https:' } }), null);
  assert.equal(registerServiceWorker({ navigator: okNav, location: { protocol: 'file:' } }), null);
  await registerServiceWorker({ navigator: okNav, location: { protocol: 'https:' } });
  assert.deepEqual(calls, ['./sw.js']);

  const failingNav = { serviceWorker: { register: () => Promise.reject(new Error('blocked')) } };
  assert.equal(await registerServiceWorker({ navigator: failingNav, location: { protocol: 'http:' } }), null);
  const throwingNav = { serviceWorker: { register: () => { throw new Error('sync'); } } };
  assert.equal(registerServiceWorker({ navigator: throwingNav, location: { protocol: 'http:' } }), null);
});

test('src/index.html links the PWA manifest', () => {
  const html = fs.readFileSync(path.join(ROOT, 'src', 'index.html'), 'utf8');
  assert.match(
    html,
    /<link[^>]+rel=["']manifest["'][^>]+href=["']\.\/manifest\.webmanifest["']|<link[^>]+href=["']\.\/manifest\.webmanifest["'][^>]+rel=["']manifest["']/,
    'src/index.html must contain <link rel="manifest" href="./manifest.webmanifest">'
  );
});

test('desktop horizontal stability: AppShell reserves scrollbar-gutter and drill view mounts centered stack + controls', () => {
  const appShellCss = fs.readFileSync(path.join(ROOT, 'src', 'components', 'AppShell.css'), 'utf8');
  assert.match(appShellCss, /scrollbar-gutter:\s*stable/, 'AppShell.css must reserve scrollbar-gutter on html to prevent horizontal board jumps');
  assert.match(appShellCss, /overflow-x:\s*clip/, 'AppShell.css must use overflow-x: clip instead of overflow-x: hidden so scrollbar-gutter remains active');

  const appJs = fs.readFileSync(path.join(ROOT, 'src', 'app.js'), 'utf8');
  assert.equal(appJs.includes('cn-drill-screen cn-drill-view'), true);
  assert.equal(appJs.includes('cn-drill-screen__stack'), true);
  assert.equal(appJs.includes('cn-drill-actions cn-drill-controls'), true);

  const coachBarCss = fs.readFileSync(path.join(ROOT, 'src', 'components', 'MascotCoachBar.css'), 'utf8');
  assert.match(coachBarCss, /\.cn-coach-bar__bubble\s*\{[\s\S]*?height:\s*118px;/, 'MascotCoachBar bubble must lock a fixed height so the chessboard never shifts vertically on errors');
});

test('CN-049: in-place board updates (no DOM teardown), Chess.com opponent pacing, and sw.js cache bump', async () => {
  const appJs = fs.readFileSync(path.join(ROOT, 'src', 'app.js'), 'utf8');
  assert.match(appJs, /function\s+syncOpeningLineView\s*\(/, 'src/app.js must define syncOpeningLineView');
  assert.match(appJs, /function\s+syncActiveDrillBoard\s*\(/, 'src/app.js must define syncActiveDrillBoard');
  assert.match(appJs, /session\.boardComponent\.update\(/, 'syncOpeningLineView must update boardComponent in place');
  assert.match(appJs, /session\.coachBarComponent\.update\(/, 'syncOpeningLineView must update coachBarComponent in place');
  assert.match(appJs, /session\.hudComponent\.update\(/, 'syncOpeningLineView must update hudComponent in place');
  assert.match(appJs, /const\s+delay\s*=\s*280\s*\+\s*idx\s*\*\s*320/, 'leading opponent glide must use 280ms + idx * 320ms pacing');
  assert.match(appJs, /const\s+delay\s*=\s*340\s*\+\s*idx\s*\*\s*320/, 'opponent replies must use 340ms + idx * 320ms pacing');

  const swSource = fs.readFileSync(path.join(ROOT, 'src', 'sw.js'), 'utf8');
  const cacheMatch = swSource.match(/const\s+CACHE_NAME\s*=\s*'chessnuts-pwa-v(\d+)'/);
  assert.ok(cacheMatch && Number(cacheMatch[1]) >= 9, 'src/sw.js must bump CACHE_NAME to chessnuts-pwa-v9 or higher');

  // Verify headless Node with fake timers runs leading opponent glide and openingPreAnimating cleanly
  const queuedTimers = [];
  let nextTimerId = 1;
  const fakeWin = {
    setTimeout(fn, ms) {
      const id = nextTimerId++;
      queuedTimers.push({ id, fn, ms, cleared: false });
      return id;
    },
    clearTimeout(id) {
      const entry = queuedTimers.find((t) => t.id === id);
      if (entry) entry.cleared = true;
    },
  };

  const app = createChessNutsApp({
    document: null,
    window: fakeWin,
    navigator: null,
    storage: createMemoryStorage(),
    dictionaries: loadDictionaries(),
  });
  await app.start();

  // 1. Opening line with leading opponent step schedules 280ms glide and resolves cleanly without DOM
  const openingSession = app.startOpeningLine('italian_starter', 'italian_punish_damiano');
  assert.ok(openingSession);
  assert.equal(openingSession.animating, true);
  const openingTimers = queuedTimers.filter((t) => !t.cleared);
  assert.ok(openingTimers.length >= 1, 'leading opponent move should schedule animation timer');
  assert.equal(openingTimers[0].ms, 280);
  for (const t of openingTimers) {
    if (!t.cleared) t.fn();
  }
  assert.equal(openingSession.animating, false);
  assert.equal(openingSession.displayFen, openingSession.runner.getState().fen);

  // 2. Opening Survival drill schedules 280ms openingPreAnimating glide and resolves cleanly without DOM
  queuedTimers.length = 0;
  app.profileStore.setOpeningTier('under_1000');
  app.startTrackSession('opening_survival');
  const active = app.getActiveSession();
  assert.ok(active && active.stepRuntime);
  assert.equal(active.stepRuntime.openingPreAnimating, true);
  assert.equal(queuedTimers.length, 1);
  assert.equal(queuedTimers[0].ms, 280);
  queuedTimers[0].fn();
  assert.equal(active.stepRuntime.openingPreAnimating, false);

  app.destroy();
});

test('CN-050: SWR v10 service worker, deferred SW reload, persisted recentDrillIds & lastCourseId, haptics, and JSON backup/restore', async () => {
  // 1. Verify sw.js v19 uses Stale-While-Revalidate with event.waitUntil
  const swSource = fs.readFileSync(path.join(ROOT, 'src', 'sw.js'), 'utf8');
  assert.match(swSource, /const\s+CACHE_NAME\s*=\s*'chessnuts-pwa-v19'/);
  assert.match(swSource, /event\.waitUntil\(/);

  // 2. Verify deferred SW reload, haptics, persist(), recentDrillIds, lastCourseId & JSON backup/restore
  const map = new Map();
  const storage = {
    get length() {
      return map.size;
    },
    key(i) {
      return Array.from(map.keys())[i] ?? null;
    },
    getItem(k) {
      return map.has(k) ? map.get(k) : null;
    },
    setItem(k, v) {
      map.set(k, String(v));
    },
  };

  const vibrated = [];
  let persistCalled = false;
  let reloadCount = 0;
  const fakeNav = {
    vibrate(pattern) {
      vibrated.push(pattern);
      return true;
    },
    storage: {
      persist() {
        persistCalled = true;
        return Promise.resolve(true);
      },
    },
  };
  const fakeWin = {
    location: {
      reload() {
        reloadCount += 1;
      },
    },
  };

  const app = createChessNutsApp({
    document: null,
    window: fakeWin,
    navigator: fakeNav,
    storage,
    dictionaries: loadDictionaries(),
  });
  await app.start();

  assert.equal(persistCalled, true, 'start() should request best-effort navigator.storage.persist()');

  // Haptics respect sfxEnabled
  assert.equal(app.triggerHaptic(18), true);
  assert.deepEqual(vibrated, [18]);
  app.profileStore.setSfxEnabled(false);
  assert.equal(app.triggerHaptic([24, 40, 32]), false);
  assert.deepEqual(vibrated, [18]);
  app.profileStore.setSfxEnabled(true);

  // Start daily workout -> persists recentDrillIds under chessnuts_recent_drills (capped <= 20)
  app.startDailyWorkout();
  const savedRecent = JSON.parse(storage.getItem('chessnuts_recent_drills'));
  assert.ok(Array.isArray(savedRecent) && savedRecent.length > 0 && savedRecent.length <= 20);

  // SW update during active session must defer reload (never interrupt active drill!)
  const swRes = app.handleSwUpdateReady();
  assert.equal(swRes.deferred, true);
  assert.equal(app.isPendingSwReload(), true);
  assert.equal(reloadCount, 0);

  // Opening a course updates lastCourseId in profileStore
  app.startTrackSession('capablanca_classics');
  assert.equal(app.profileStore.getState().lastCourseId, 'capablanca_classics');
  // Returning to idle tab flushes pending SW reload safely
  assert.equal(reloadCount, 1);
  assert.equal(app.isPendingSwReload(), false);

  // Export JSON backup and restore into a fresh app/storage
  app.progressionEngine.recordDrillReward({ firstTry: true, mode: 'cct' });
  const backupJson = app.exportBackupJson();
  const parsedBackup = JSON.parse(backupJson);
  assert.equal(parsedBackup.app, 'ChessNuts');
  assert.equal(parsedBackup.version, 1);
  assert.ok(parsedBackup.exportedAt);
  assert.ok(parsedBackup.data.chessnuts_profile);
  assert.ok(parsedBackup.data.chessnuts_progression);

  const freshMap = new Map();
  const freshStorage = {
    get length() {
      return freshMap.size;
    },
    key(i) {
      return Array.from(freshMap.keys())[i] ?? null;
    },
    getItem(k) {
      return freshMap.has(k) ? freshMap.get(k) : null;
    },
    setItem(k, v) {
      freshMap.set(k, String(v));
    },
  };
  const freshApp = createChessNutsApp({
    document: null,
    window: null,
    navigator: null,
    storage: freshStorage,
    dictionaries: loadDictionaries(),
  });
  await freshApp.start();

  // Rejects invalid JSON and invalid schema cleanly
  assert.equal(freshApp.importBackupJson('{bad json').ok, false);
  assert.equal(freshApp.importBackupJson(JSON.stringify({ app: 'Other', data: {} })).ok, false);

  // Restores valid backup and re-hydrates state
  const restoreRes = freshApp.importBackupJson(backupJson);
  assert.equal(restoreRes.ok, true);
  assert.ok(restoreRes.restoredKeys.includes('chessnuts_profile'));
  assert.equal(freshApp.profileStore.getState().lastCourseId, 'capablanca_classics');
  assert.equal(
    freshApp.progressionEngine.getState().xp,
    app.progressionEngine.getState().xp
  );

  app.destroy();
  freshApp.destroy();
});

test('Wave 3B: Sparring Arena play, blunder detection, takeback, and Blind Opening Mix-Up Quiz', async () => {
  const storage = createMemoryStorage();
  const dictionaries = loadDictionaries();
  const app = createChessNutsApp({
    document: null,
    window: null,
    navigator: null,
    storage,
    dictionaries,
  });
  await app.start();

  // 1. Launch Sparring Arena via TrainHub trackId 'sparring_bot'
  app.startTrackSession('sparring_bot');
  const sparring = app.getActiveSparringSession();
  assert.ok(sparring, 'sparring_bot track should start an activeSparringSession');
  assert.equal(sparring.level, 'squirrel_1050');
  assert.equal(sparring.playerSide, 'white');
  assert.equal(sparring.moveCount, 0);

  // 2. Make a legal opening move -> bot replies synchronously in headless mode
  const initialFen = sparring.fen;
  const moveRes = app.handleSparringPlayerMove({ from: 'e2', to: 'e4' });
  assert.equal(moveRes.ok, true);
  assert.equal(sparring.moveCount, 1);
  assert.equal(sparring.history.length, 1);
  assert.notEqual(sparring.fen, initialFen);

  // 3. Takeback restores the exact player turn FEN cleanly
  app.handleSparringTakeback();
  assert.equal(sparring.fen, initialFen);
  assert.equal(sparring.history.length, 0);
  assert.equal(sparring.moveCount, 0);

  // 4. Launch Blind Opening Mix-Up Quiz -> 6 opening drills with +35 bonusNuts
  const blindSession = app.startBlindOpeningQuiz();
  assert.ok(blindSession, 'startBlindOpeningQuiz should create an activeSession');
  assert.equal(blindSession.bonusNuts, 35);
  const blindState = blindSession.runner.getState();
  assert.equal(blindState.totalCount, 6);
  for (const item of blindState.items) {
    assert.equal(item.type, 'opening');
    assert.equal(item.payload.titleKey, 'openings.blind_quiz_mystery');
  }

  app.destroy();
});

test('CN-064 V3.1: Chess.com Companion sync + Elo calibration, 90s Warmup session, equippedFrame wiring, and sw.js v19', async () => {
  const swSource = fs.readFileSync(path.join(ROOT, 'src', 'sw.js'), 'utf8');
  assert.match(swSource, /const\s+CACHE_NAME\s*=\s*'chessnuts-pwa-v19'/);
  assert.ok(swSource.includes("'./chess/pgnParser.js'"), 'sw.js must precache pgnParser.js');
  assert.ok(swSource.includes("'./integrations/chessComApi.js'"), 'sw.js must precache chessComApi.js');

  const appJs = fs.readFileSync(path.join(ROOT, 'src', 'app.js'), 'utf8');
  assert.match(appJs, /equippedFrame:\s*progressionEngine\.getState\(\)\.equippedFrame/);
  assert.match(appJs, /onSyncChessCom:/);
  assert.match(appJs, /onUnlinkChessCom:/);
  assert.match(appJs, /onStartWarmup:/);
  assert.match(appJs, /onTrainScoutLeak:/);

  const storage = createMemoryStorage();
  const dictionaries = loadDictionaries();
  const mockFetch = async (url) => {
    if (url.endsWith('/stats')) {
      return {
        ok: true,
        status: 200,
        json: async () => ({
          chess_rapid: { last: { rating: 1120 } },
          chess_blitz: { last: { rating: 980 } },
        }),
      };
    }
    if (url.endsWith('/games/archives')) {
      return {
        ok: true,
        status: 200,
        json: async () => ({
          archives: ['https://api.chess.com/pub/player/nutty_club/games/2026/12'],
        }),
      };
    }
    return {
      ok: true,
      status: 200,
      json: async () => ({
        games: [
          {
            time_class: 'rapid',
            end_time: 1700000100,
            eco: 'https://www.chess.com/openings/Caro-Kann-Defense-Advance-Variation',
            white: { username: 'rival', result: 'win' },
            black: { username: 'nutty_club', result: 'timeout' },
          },
          {
            time_class: 'rapid',
            end_time: 1700000200,
            eco: 'https://www.chess.com/openings/Caro-Kann-Defense-Classical-Variation',
            white: { username: 'rival', result: 'win' },
            black: { username: 'nutty_club', result: 'resigned' },
          },
        ],
      }),
    };
  };

  const app = createChessNutsApp({
    document: null,
    window: null,
    navigator: null,
    storage,
    dictionaries,
    fetchFn: mockFetch,
  });
  await app.start();

  // 1. Default profile starts with chessComUsername = null & under_1000 tier
  assert.equal(app.profileStore.getState().chessComUsername, null);
  assert.equal(app.profileStore.getState().openingTier, 'under_1000');

  // 2. Sync Chess.com -> persists username, auto-calibrates eloEstimate (1120) & openingTier (1000_to_1400)
  const syncRes = await app.syncChessCom('Nutty_Club');
  assert.equal(syncRes.ok, true);
  assert.equal(app.profileStore.getState().chessComUsername, 'nutty_club');
  assert.equal(app.profileStore.getState().eloEstimate, 1120);
  assert.equal(app.profileStore.getState().openingTier, '1000_to_1400');
  assert.equal(app.getChessComState().rapid, 1120);
  assert.equal(app.getChessComState().scouting.topLeak.recommendedCourseId, 'caro_kann');

  // 2b. Manual openingTier override is respected on subsequent Chess.com calibration
  app.profileStore.setOpeningTier('under_1000');
  app.profileStore.setEloEstimate(1300);
  assert.equal(app.profileStore.getState().eloEstimate, 1300);
  assert.equal(app.profileStore.getState().openingTier, 'under_1000');

  // 3. Train scout leak navigates directly to the recommended course
  app.trainScoutLeak('caro_kann');
  assert.equal(app.profileStore.getState().activeTab, 'openings');
  assert.equal(app.profileStore.getState().lastCourseId, 'caro_kann');

  // 4. Unlink Chess.com clears username and cache
  app.unlinkChessCom();
  assert.equal(app.profileStore.getState().chessComUsername, null);
  assert.equal(app.getChessComState().snapshot, null);

  // 5. startWarmupSession launches a 6-step Phase 1 Adaptive Readiness Warmup flagged isWarmup: true
  const warmup = app.startWarmupSession({ random: () => 0.25 });
  assert.ok(warmup, 'startWarmupSession should create an activeSession');
  assert.equal(warmup.isWarmup, true);
  const warmupState = warmup.runner.getState();
  assert.equal(warmupState.totalCount, 6);
  assert.deepEqual(
    warmupState.items.map((item) => item.warmupCategory),
    ['reflex', 'mate', 'free_piece', 'safety', 'reflex', 'cct']
  );

  app.destroy();
});

test('CN-067 V3.2: Blunder Scanner wiring, recentGames cache, parameterized i18n, onSparItem, Match-Grade Sparring scrub/hint, and sw.js v19', async () => {
  const swSource = fs.readFileSync(path.join(ROOT, 'src', 'sw.js'), 'utf8');
  assert.match(swSource, /const\s+CACHE_NAME\s*=\s*'chessnuts-pwa-v19'/);
  assert.ok(swSource.includes("'./chess/blunderScanner.js'"), 'sw.js must precache blunderScanner.js');
  assert.ok(swSource.includes("'./chess/blunderWorker.js'"), 'sw.js must precache blunderWorker.js');

  const appJs = fs.readFileSync(path.join(ROOT, 'src', 'app.js'), 'utf8');
  assert.match(appJs, /onScanChessComBlunders:/);
  assert.match(appJs, /onSparItem:/);
  assert.match(appJs, /checkSquare:/);
  assert.match(appJs, /allowPreselect:/);

  const storage = createMemoryStorage();
  const dictionaries = loadDictionaries();
  const blunderPgn = [
    '[White "acorn_scanner"]',
    '[Black "TacticRival"]',
    '[ECO "C50"]',
    '[ECOUrl "https://www.chess.com/openings/Italian-Game"]',
    '1. e4 e5 2. Nc3 Nc6 3. Bc4 Nf6 4. d3 Bc5 5. Qg4 Nxg4 6. Nf3 O-O 0-1',
  ].join('\n');

  const mockFetch = async (url) => {
    if (url.endsWith('/stats')) {
      return {
        ok: true,
        status: 200,
        json: async () => ({ chess_rapid: { last: { rating: 960 } } }),
      };
    }
    if (url.endsWith('/games/archives')) {
      return {
        ok: true,
        status: 200,
        json: async () => ({
          archives: ['https://api.chess.com/pub/player/acorn_scanner/games/2026/12'],
        }),
      };
    }
    return {
      ok: true,
      status: 200,
      json: async () => ({
        games: [
          {
            url: 'https://www.chess.com/game/live/777888',
            time_class: 'rapid',
            end_time: 1700000300,
            eco: 'https://www.chess.com/openings/Italian-Game',
            white: { username: 'acorn_scanner', result: 'resigned' },
            black: { username: 'TacticRival', result: 'win' },
            pgn: blunderPgn,
          },
        ],
      }),
    };
  };

  const app = createChessNutsApp({
    document: null,
    window: null,
    navigator: null,
    storage,
    dictionaries,
    fetchFn: mockFetch,
  });
  await app.start();

  // 1. Sync caches compact recentGames offline
  const syncRes = await app.syncChessCom('acorn_scanner');
  assert.equal(syncRes.ok, true);
  assert.equal(syncRes.snapshot.recentGames.length, 1);
  assert.equal(syncRes.snapshot.recentGames[0].url, 'https://www.chess.com/game/live/777888');
  assert.ok(syncRes.snapshot.recentGames[0].pgn.includes('5. Qg4'));

  // 2. Scan blunders (headless fallback) -> injects into mistakeQueue and sets lastScanResult
  const scanRes = await app.scanChessComBlunders();
  assert.equal(scanRes.ok, true);
  assert.ok(scanRes.count >= 1);
  assert.deepEqual(app.getChessComState().lastScanResult, { count: scanRes.count });
  assert.equal(app.getChessComState().scanningBlunders, false);

  const queued = app.mistakeQueue.getAll().find((item) => item.source === 'chesscom');
  assert.ok(queued, 'Scanned Chess.com blunder must be stored in mistakeQueue');
  assert.equal(queued.meta.opponent, 'TacticRival');
  assert.equal(queued.meta.playedSan, 'Qg4');

  // 3. Starting a Revenge session on the Chess.com blunder interpolates meta into coachMessage
  app.startRevengeSession(queued.id);
  const revenge = app.getActiveSession();
  assert.ok(revenge && revenge.stepRuntime);
  assert.ok(
    revenge.stepRuntime.coachMessage.includes('TacticRival') &&
      revenge.stepRuntime.coachMessage.includes('Qg4'),
    `Expected parameterized coach prompt with opponent & playedSan, got: ${revenge.stepRuntime.coachMessage}`
  );

  // 4. sparReviewItem opens Sparring Arena from item.fen with item.orientation
  const sparFromMistake = app.sparReviewItem(queued);
  assert.ok(sparFromMistake);
  assert.equal(sparFromMistake.fen, queued.fen);
  assert.equal(sparFromMistake.playerSide, queued.orientation);
  assert.equal(sparFromMistake.snapshots.length, 1);
  assert.equal(sparFromMistake.viewPly, 0);

  // 5. Match-Grade Sparring: Hint draws green 'best' arrow, Eval Bar toggles, moves record SAN & snapshots, scrub works, Takeback trims snapshots
  const hint = app.handleSparringHint();
  assert.ok(hint && hint.from && hint.to && hint.san);
  assert.equal(sparFromMistake.arrows.length, 1);
  assert.equal(sparFromMistake.arrows[0].type, 'best');

  assert.equal(sparFromMistake.showEvalBar, false);
  assert.equal(app.handleSparringToggleEvalBar(), true);
  assert.equal(sparFromMistake.showEvalBar, true);

  const moveRes = app.handleSparringPlayerMove({ from: 'g1', to: 'f3' });
  assert.equal(moveRes.ok, true);
  assert.equal(sparFromMistake.moveHistorySan[0], 'Nf3');
  assert.ok(sparFromMistake.snapshots.length >= 2);
  assert.equal(sparFromMistake.viewPly, sparFromMistake.snapshots.length - 1);

  // Scrub back to ply 0 (start of sparring) and back to live
  assert.equal(app.handleSparringScrubPly(0), 0);
  assert.equal(sparFromMistake.viewPly, 0);
  // Moves are blocked while scrubbing historical plies
  assert.equal(app.handleSparringPlayerMove({ from: 'e1', to: 'g1' }).ok, false);
  assert.equal(app.handleSparringScrubPly(99), sparFromMistake.snapshots.length - 1);

  // Takeback trims snapshots and moveHistorySan cleanly back to ply 0
  app.handleSparringTakeback();
  assert.equal(sparFromMistake.snapshots.length, 1);
  assert.equal(sparFromMistake.moveHistorySan.length, 0);
  assert.equal(sparFromMistake.viewPly, 0);

  app.destroy();
});

test('CN-071 V3.3: Full-History Career Analyzer, middlegame_lab course routing, target launches, and sw.js v19', async () => {
  const swSource = fs.readFileSync(path.join(ROOT, 'src', 'sw.js'), 'utf8');
  assert.match(swSource, /const\s+CACHE_NAME\s*=\s*'chessnuts-pwa-v19'/);
  assert.ok(swSource.includes("'./integrations/careerAnalyzer.js'"), 'sw.js must precache careerAnalyzer.js');
  assert.ok(swSource.includes("'./data/middlegamePack.js'"), 'sw.js must precache middlegamePack.js');
  assert.ok(swSource.includes("'./components/CareerAnalyzerView.js'"), 'sw.js must precache CareerAnalyzerView.js');
  assert.ok(swSource.includes("'./components/CareerAnalyzerView.css'"), 'sw.js must precache CareerAnalyzerView.css');

  const appJs = fs.readFileSync(path.join(ROOT, 'src', 'app.js'), 'utf8');
  assert.match(appJs, /onOpenCareerAnalyzer:/);
  assert.match(appJs, /middlegame_lab:\s*MIDDLEGAME_LAB_COURSE\.lines\.length/);
  assert.match(appJs, /Components\.createCareerAnalyzerView/);

  const storage = createMemoryStorage();
  const dictionaries = loadDictionaries();
  const mockFetch = async (url) => {
    if (url.endsWith('/games/archives')) {
      return {
        ok: true,
        status: 200,
        json: async () => ({
          archives: [
            'https://api.chess.com/pub/player/hk43m/games/2026/11',
            'https://api.chess.com/pub/player/hk43m/games/2026/12',
          ],
        }),
      };
    }
    return {
      ok: true,
      status: 200,
      json: async () => ({
        games: [
          {
            time_class: 'blitz',
            time_control: '300',
            eco: 'https://www.chess.com/openings/London-System',
            white: { username: 'hk43m', result: 'timeout' },
            black: { username: 'rival_blitz', result: 'win' },
            pgn: '1. d4 {[%clk 0:04:55]} 1... d5 {[%clk 0:04:58]} 2. Bf4 {[%clk 0:00:15]} 2... Nf6 {[%clk 0:04:50]} 0-1',
          },
          {
            time_class: 'rapid',
            time_control: '600',
            eco: 'https://www.chess.com/openings/Caro-Kann-Defense',
            white: { username: 'rival_rapid', result: 'resigned' },
            black: { username: 'hk43m', result: 'win' },
            pgn: '1. e4 {[%clk 0:09:55]} 1... c6 {[%clk 0:09:58]} 0-1',
          },
        ],
      }),
    };
  };

  const app = createChessNutsApp({
    document: null,
    window: null,
    navigator: null,
    storage,
    dictionaries,
    fetchFn: mockFetch,
  });
  await app.start();

  // 1. Open Career Analyzer via TrainHub trackId 'career_analyzer' -> defaults username cleanly to '' (no hardcoded 'HK43M')
  app.startTrackSession('career_analyzer');
  const openedState = app.getCareerAnalyzerState();
  assert.equal(openedState.open, true);
  assert.equal(openedState.username, '');
  assert.equal(openedState.timeFilter, 'all');

  // 2. Analyze full history -> fetches both archives, caches all/blitz/rapid, syncs chessComUsername
  const res = await app.analyzeCareerHistory('HK43M');
  assert.equal(res.ok, true);
  assert.equal(app.profileStore.getState().chessComUsername, 'hk43m');
  assert.equal(app.getCareerAnalyzerState().archivesFetched, 2);
  assert.equal(app.getCareerAnalyzerState().report.gamesAnalyzed, 4);
  assert.ok(storage.getItem('chessnuts_career_analyzer'));

  // 3. Instant timeFilter switch between 'blitz', 'rapid', and 'all'
  app.setCareerTimeFilter('blitz');
  assert.equal(app.getCareerAnalyzerState().timeFilter, 'blitz');
  assert.equal(app.getCareerAnalyzerState().report.gamesAnalyzed, 2);

  app.setCareerTimeFilter('rapid');
  assert.equal(app.getCareerAnalyzerState().timeFilter, 'rapid');
  assert.equal(app.getCareerAnalyzerState().report.gamesAnalyzed, 2);

  // 4. Target CTA launches exact course or track in 1 tap
  app.handleCareerTargetSelect({ targetType: 'course', targetId: 'middlegame_lab' });
  assert.equal(app.getCareerAnalyzerState().open, false);
  assert.equal(app.profileStore.getState().activeTab, 'train');
  assert.equal(app.profileStore.getState().lastCourseId, 'middlegame_lab');

  app.handleCareerTargetSelect({ targetType: 'course', targetId: 'london_system' });
  assert.equal(app.profileStore.getState().activeTab, 'openings');
  assert.equal(app.profileStore.getState().lastCourseId, 'london_system');

  app.handleCareerTargetSelect({ targetType: 'track', targetId: 'blunder_radar' });
  assert.ok(app.getActiveSession(), 'blunder_radar target should start a drill session');

  // 5. Launch middlegame_lab study directly via startOpeningLine (per-line orientation + 5 steps)
  const midSession = app.startOpeningLine('middlegame_lab', 'mid_study_carokann_plan', {
    mode: 'drill',
    nodeId: 'middlegame_lab:mid_study_carokann_plan:drill',
  });
  assert.ok(midSession);
  assert.equal(midSession.opening.id, 'middlegame_lab');
  assert.equal(midSession.line.id, 'mid_study_carokann_plan');
  assert.equal(midSession.runner.getState().orientation, 'black');
  assert.equal(midSession.runner.getState().totalPlayerSteps, 5);
  assert.equal(app.profileStore.getState().lastCourseId, 'middlegame_lab');

  // 6. Launch middlegame_lab via TrainHub trackId -> switches to train course view
  app.startTrackSession('middlegame_lab');
  assert.equal(app.profileStore.getState().activeTab, 'train');
  assert.equal(app.profileStore.getState().lastCourseId, 'middlegame_lab');
  assert.equal(app.getActiveSession(), null);
  assert.equal(app.getActiveOpeningSession(), null);

  app.destroy();
});

test('CN-075 V3.4: Last-20 scope switch, persisted progressions cache, tab/sparring target launches, and sw.js v19', async () => {
  const swSource = fs.readFileSync(path.join(ROOT, 'src', 'sw.js'), 'utf8');
  assert.match(swSource, /const\s+CACHE_NAME\s*=\s*'chessnuts-pwa-v19'/);

  const appJs = fs.readFileSync(path.join(ROOT, 'src', 'app.js'), 'utf8');
  assert.match(appJs, /scopeFilter:\s*analyzerState\.scopeFilter/);
  assert.match(appJs, /progression:\s*analyzerState\.progression/);
  assert.match(appJs, /onScopeFilterChange:/);

  const storage = createMemoryStorage();
  const dictionaries = loadDictionaries();

  // Build 26 chronological Blitz games so Last-20 vs Baseline (6 earlier games) activates cleanly
  const games = [];
  const baseTs = 1700200000;
  for (let i = 0; i < 26; i += 1) {
    const isWin = i >= 6;
    games.push({
      time_class: 'blitz',
      time_control: '300',
      end_time: baseTs + i * 1800,
      eco: 'https://www.chess.com/openings/London-System',
      white: { username: 'hk43m', result: isWin ? 'win' : 'resigned', rating: 650 + i * 3 },
      black: { username: `opp_${i}`, result: isWin ? 'resigned' : 'win', rating: 650 },
      pgn: '1. d4 {[%clk 0:04:55]} 1... d5 {[%clk 0:04:58]} 2. Bf4 {[%clk 0:04:45]} 2... Nf6 {[%clk 0:04:50]} 1-0',
    });
  }

  const mockFetch = async (url) => {
    if (url.endsWith('/games/archives')) {
      return {
        ok: true,
        status: 200,
        json: async () => ({
          archives: ['https://api.chess.com/pub/player/hk43m/games/2026/12'],
        }),
      };
    }
    return {
      ok: true,
      status: 200,
      json: async () => ({ games }),
    };
  };

  const app = createChessNutsApp({
    document: null,
    window: null,
    navigator: null,
    storage,
    dictionaries,
    fetchFn: mockFetch,
  });
  await app.start();

  app.openCareerAnalyzer();
  assert.equal(app.getCareerAnalyzerState().scopeFilter, 'full');

  const res = await app.analyzeCareerHistory('HK43M');
  assert.equal(res.ok, true);
  assert.ok(res.cache.progressions.all);
  assert.ok(res.cache.progressions.blitz);
  assert.ok(res.cache.progressions.rapid);

  // Persisted offline cache includes progressions alongside reports
  const cached = JSON.parse(storage.getItem('chessnuts_career_analyzer'));
  assert.equal(cached.progressions.blitz.hasBaseline, true);
  assert.equal(cached.progressions.blitz.recentGamesCount, 20);
  assert.equal(cached.progressions.blitz.baselineGamesCount, 6);

  // Full history scope -> 26 games; switching to 'last20' swaps active report to recentReport (20 games)
  assert.equal(app.getCareerAnalyzerState().report.gamesAnalyzed, 26);
  app.setCareerScopeFilter('last20');
  assert.equal(app.getCareerAnalyzerState().scopeFilter, 'last20');
  assert.equal(app.getCareerAnalyzerState().report.gamesAnalyzed, 20);
  assert.equal(app.getCareerAnalyzerState().progression.recentGamesCount, 20);
  app.setCareerScopeFilter('full');
  assert.equal(app.getCareerAnalyzerState().report.gamesAnalyzed, 26);

  // targetType === 'tab' -> closes analyzer and switches activeTab to 'openings'
  app.openCareerAnalyzer();
  app.handleCareerTargetSelect({ targetType: 'tab', targetId: 'openings' });
  assert.equal(app.getCareerAnalyzerState().open, false);
  assert.equal(app.profileStore.getState().activeTab, 'openings');
  assert.equal(app.getActiveSession(), null);
  assert.equal(app.getActiveSparringSession(), null);

  // targetType === 'sparring' -> closes analyzer and starts Sparring Bot session
  app.openCareerAnalyzer();
  app.handleCareerTargetSelect({ targetType: 'sparring', targetId: 'sparring_bot' });
  assert.equal(app.getCareerAnalyzerState().open, false);
  const sparring = app.getActiveSparringSession();
  assert.ok(sparring, 'sparring target must launch an activeSparringSession');
  assert.equal(sparring.level, 'squirrel_1050');
  assert.equal(sparring.playerSide, 'white');

  app.destroy();
});

test('CN-079 V3.5: Sparring clock (Off/3+2/5+0 + timeout + cleanup), Analyzer blunder scan integration, middlegamePack eloRange & sw.js v19', async () => {
  const swSource = fs.readFileSync(path.join(ROOT, 'src', 'sw.js'), 'utf8');
  assert.match(swSource, /const\s+CACHE_NAME\s*=\s*'chessnuts-pwa-v19'/);

  const { MIDDLEGAME_LAB_COURSE } = await import('../src/data/middlegamePack.js');
  assert.equal(MIDDLEGAME_LAB_COURSE.eloRange, '800–1400');

  const appJs = fs.readFileSync(path.join(ROOT, 'src', 'app.js'), 'utf8');
  assert.match(appJs, /onScanBlunders:/);
  assert.match(appJs, /onClockPresetChange/);
  assert.match(appJs, /playerTimeMs:/);
  assert.match(appJs, /botTimeMs:/);
  assert.match(appJs, /activeTurn:/);

  // Fake window timer harness to verify 1000ms interval start & cleanup cleanly
  const intervals = new Map();
  let nextIntervalId = 1;
  const fakeWin = {
    setInterval(fn, ms) {
      const id = nextIntervalId++;
      intervals.set(id, { fn, ms, cleared: false });
      return id;
    },
    clearInterval(id) {
      const entry = intervals.get(id);
      if (entry) entry.cleared = true;
    },
  };

  const hangingQueenPgn = [
    '[White "hk43m"]',
    '[Black "TacticOpponent"]',
    '[ECO "C50"]',
    '[ECOUrl "https://www.chess.com/openings/Italian-Game"]',
    '1. e4 e5 2. Nc3 Nc6 3. Bc4 Nf6 4. d3 Bc5 5. Qg4 Nxg4 6. Nf3 O-O 0-1',
  ].join('\n');

  const mockFetch = async (url) => {
    if (url.endsWith('/stats')) {
      return {
        ok: true,
        status: 200,
        json: async () => ({
          chess_rapid: { last: { rating: 901 } },
          chess_blitz: { last: { rating: 613 } },
        }),
      };
    }
    if (url.endsWith('/games/archives')) {
      return {
        ok: true,
        status: 200,
        json: async () => ({
          archives: ['https://api.chess.com/pub/player/hk43m/games/2026/12'],
        }),
      };
    }
    return {
      ok: true,
      status: 200,
      json: async () => ({
        games: [
          {
            url: 'https://www.chess.com/game/live/555001',
            time_class: 'blitz',
            time_control: '300',
            end_time: 1700600100,
            eco: 'https://www.chess.com/openings/Italian-Game',
            white: { username: 'hk43m', result: 'resigned', rating: 613 },
            black: { username: 'TacticOpponent', result: 'win', rating: 620 },
            pgn: hangingQueenPgn,
          },
          {
            url: 'https://www.chess.com/game/live/555002',
            time_class: 'blitz',
            time_control: '300',
            end_time: 1700600500,
            eco: 'https://www.chess.com/openings/Italian-Game',
            white: { username: 'hk43m', result: 'resigned', rating: 610 },
            black: { username: 'TacticOpponent2', result: 'win', rating: 620 },
            pgn: hangingQueenPgn,
          },
        ],
      }),
    };
  };

  const storage = createMemoryStorage();
  const app = createChessNutsApp({
    document: null,
    window: fakeWin,
    navigator: null,
    storage,
    dictionaries: loadDictionaries(),
    fetchFn: mockFetch,
  });
  await app.start();

  // 1. Sync Chess.com ratings (Rapid 901 / Blitz 613) + analyze full history -> blitz_vs_rapid_gap fires live!
  await app.syncChessCom('HK43M');
  app.openCareerAnalyzer();
  const analysisRes = await app.analyzeCareerHistory('HK43M');
  assert.equal(analysisRes.ok, true);
  assert.equal(app.getCareerAnalyzerState().canScanBlunders, true);
  assert.equal(app.getCareerAnalyzerState().fetchedGamesCount, 2);
  assert.ok(
    analysisRes.report.diagnostics.some((d) => d.ruleId === 'blitz_vs_rapid_gap'),
    'blitz_vs_rapid_gap must fire live when Rapid(901) - Blitz(613) >= 150'
  );

  // 2. Run Analyzer Blunder Scan -> detects hanging-Queen blunders, summarizes motifs, injects into mistakeQueue, and triggers hanging_pieces_missed_tactics!
  const scanRes = await app.scanCareerBlunders({ forceSync: true });
  assert.equal(scanRes.ok, true);
  assert.ok(scanRes.count >= 2);
  assert.ok(scanRes.summary.hangingPieces >= 2);
  assert.equal(app.getCareerAnalyzerState().scanningBlunders, false);
  assert.deepEqual(app.getCareerAnalyzerState().blunderSummary, scanRes.summary);
  assert.ok(
    app.mistakeQueue.getAll().filter((m) => m.source === 'chesscom').length >= 2,
    'Analyzer blunder scan must inject scanned blunders into mistakeQueue'
  );

  const refreshedReport = app.getCareerAnalyzerState().report;
  assert.equal(
    refreshedReport.diagnostics[0].ruleId,
    'hanging_pieces_missed_tactics',
    'hanging_pieces_missed_tactics must become Priority #1 after scanning >=2 hanging pieces'
  );
  assert.equal(refreshedReport.weeklyRoutine[0].ruleId, 'hanging_pieces_missed_tactics');

  // 3. Target tab/review closes analyzer and switches cleanly to Mistake Review tab
  app.handleCareerTargetSelect({ targetType: 'tab', targetId: 'review' });
  assert.equal(app.getCareerAnalyzerState().open, false);
  assert.equal(app.profileStore.getState().activeTab, 'review');

  // 4. Sparring Clock: Off -> 3+2 -> tick -> move (+2s increment) -> 5+0 -> player timeout & bot timeout (+40 nuts)
  const spar = app.startSparringSession({ playerSide: 'white', level: 'squirrel_1050' });
  assert.equal(spar.clockPreset, 'off');
  assert.equal(spar.playerTimeMs, 0);
  assert.equal(spar.clockIntervalId, null);

  // Switch to 3+2 -> 180000ms each + 1000ms interval active
  assert.equal(app.handleSparringClockPresetChange('3+2'), '3+2');
  assert.equal(spar.playerTimeMs, 180000);
  assert.equal(spar.botTimeMs, 180000);
  assert.ok(spar.clockIntervalId !== null);
  const firstIntervalId = spar.clockIntervalId;
  assert.equal(intervals.get(firstIntervalId).ms, 1000);

  // Tick once on player turn -> -1000ms from player clock
  intervals.get(firstIntervalId).fn();
  assert.equal(spar.playerTimeMs, 179000);
  assert.equal(spar.botTimeMs, 180000);

  // Make a legal move in 3+2 -> player gets +2000ms increment (and headless bot replies & gets +2000ms increment!)
  const moveRes = app.handleSparringPlayerMove({ from: 'e2', to: 'e4' });
  assert.equal(moveRes.ok, true);
  assert.equal(spar.playerTimeMs, 181000);
  assert.equal(spar.botTimeMs, 182000);

  // Switch to 5+0 -> old interval cleared, new 300000ms clock started, 0 increment on moves
  assert.equal(app.handleSparringClockPresetChange('5+0'), '5+0');
  assert.equal(intervals.get(firstIntervalId).cleared, true);
  assert.equal(spar.playerTimeMs, 300000);
  assert.equal(spar.botTimeMs, 300000);
  const secondIntervalId = spar.clockIntervalId;
  assert.ok(secondIntervalId !== null && secondIntervalId !== firstIntervalId);

  // Player timeout triggers sparring.loss_timeout and cleans up interval
  spar.playerTimeMs = 1000;
  intervals.get(secondIntervalId).fn();
  assert.equal(spar.playerTimeMs, 0);
  assert.equal(spar.gameOver, 'loss');
  assert.equal(spar.clockIntervalId, null);
  assert.equal(intervals.get(secondIntervalId).cleared, true);

  // Bot timeout triggers sparring.win_timeout + awards +40 nuts!
  const nutsBefore = app.progressionEngine.getState().nutsBalance;
  const botFlagSpar = app.startSparringSession({
    // Position where it's Black's (bot's) turn? Start as White after 1.e4 or just flip fen turn for direct tick test
    fen: 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 1',
    playerSide: 'white',
    level: 'squirrel_1050',
    clockPreset: '5+0',
  });
  // Force bot turn on fen without moving so tickSparringClock deducts from botTimeMs
  botFlagSpar.fen = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';
  botFlagSpar.botTimeMs = 1000;
  const botIntervalId = botFlagSpar.clockIntervalId;
  intervals.get(botIntervalId).fn();
  assert.equal(botFlagSpar.botTimeMs, 0);
  assert.equal(botFlagSpar.gameOver, 'win');
  assert.equal(botFlagSpar.clockIntervalId, null);
  assert.equal(intervals.get(botIntervalId).cleared, true);
  assert.equal(app.progressionEngine.getState().nutsBalance - nutsBefore, 40);

  app.destroy();
});

test('CN-082 V3.6: ?user= invite param, empty default analyzer username, adaptive 6->10 warmup, SOS cooldown + retest lock, and sw.js v19', async () => {
  // 1. Verify sw.js v19 precaches readinessEngine.js & SosCoachView.{js,css}
  const swSource = fs.readFileSync(path.join(ROOT, 'src', 'sw.js'), 'utf8');
  assert.match(swSource, /const\s+CACHE_NAME\s*=\s*'chessnuts-pwa-v19'/);
  assert.ok(swSource.includes("'./drills/readinessEngine.js'"), 'sw.js must precache readinessEngine.js');
  assert.ok(swSource.includes("'./components/SosCoachView.js'"), 'sw.js must precache SosCoachView.js');
  assert.ok(swSource.includes("'./components/SosCoachView.css'"), 'sw.js must precache SosCoachView.css');

  // 2. Clean fresh app without ?user= has empty default Career Analyzer username (never 'HK43M')
  const cleanApp = createChessNutsApp({
    document: null,
    window: { location: { search: '' } },
    navigator: null,
    storage: createMemoryStorage(),
    dictionaries: loadDictionaries(),
  });
  await cleanApp.start();
  assert.equal(cleanApp.getCareerAnalyzerState().username, '');
  cleanApp.openCareerAnalyzer();
  assert.equal(cleanApp.getCareerAnalyzerState().username, '');
  cleanApp.destroy();

  // 3. ?user=Friend_Beta! URL invite param auto-sanitizes, sets chessComUsername, and triggers syncChessCom
  let clockMs = 1_700_800_000_000;
  const fetchedUrls = [];
  const intervals = new Map();
  let nextIntId = 1;
  const fakeWin = {
    location: { search: '?user=Friend_Beta!' },
    setInterval(fn, ms) {
      const id = nextIntId++;
      intervals.set(id, { fn, ms, cleared: false });
      return id;
    },
    clearInterval(id) {
      const entry = intervals.get(id);
      if (entry) entry.cleared = true;
    },
  };
  const mockFetch = async (url) => {
    fetchedUrls.push(url);
    if (url.endsWith('/stats')) {
      return {
        ok: true,
        status: 200,
        json: async () => ({
          chess_rapid: { last: { rating: 880 } },
          chess_blitz: { last: { rating: 720 } },
        }),
      };
    }
    if (url.endsWith('/games/archives')) {
      return { ok: true, status: 200, json: async () => ({ archives: [] }) };
    }
    return { ok: true, status: 200, json: async () => ({ games: [] }) };
  };

  const storage = createMemoryStorage();
  const app = createChessNutsApp({
    document: null,
    window: fakeWin,
    navigator: null,
    storage,
    dictionaries: loadDictionaries(),
    fetchFn: mockFetch,
    now: () => clockMs,
  });
  await app.start();
  assert.equal(app.profileStore.getState().chessComUsername, 'friend_beta');
  assert.equal(app.getCareerAnalyzerState().username, 'friend_beta');
  assert.ok(
    fetchedUrls.some((u) => u.includes('/player/friend_beta/stats')),
    '?user= invite must trigger syncChessCom(handle)'
  );

  // 4. Adaptive 6 -> 10 Warmup Extension: 4/6 in Phase 1 appends 4 targeted Phase 2 drills, shows phase2_banner, and upgrades to GREEN on 4/4 fast Phase 2
  const warmup = app.startWarmupSession('adaptive', { random: () => 0.25 });
  assert.equal(warmup.runner.getState().totalCount, 6);

  // Complete Phase 1: 4 clean, 2 misses (mate + safety)
  for (let i = 0; i < 6; i += 1) {
    const clean = i !== 1 && i !== 3;
    app.advanceActiveStep({
      passed: clean,
      firstTry: clean,
      blunders: clean ? 0 : 1,
      decisionMs: 5000,
    });
  }

  // Session extended mid-flight to 10 drills without losing progress
  assert.ok(app.getActiveSession(), 'Warmup should extend to Phase 2 instead of finishing');
  assert.equal(app.getActiveSession().runner.getState().totalCount, 10);
  assert.equal(app.getActiveSession().runner.getState().completedCount, 6);
  assert.equal(app.getActiveSession().warmupMeta.extendedToPhase2, true);
  assert.ok(
    app.getActiveSession().stepRuntime.coachMessage.includes(app.i18n.t('copilot.phase2_banner')),
    'Step 7 coach bar must display copilot.phase2_banner'
  );

  // Complete Phase 2: 4/4 clean & fast -> upgrades verdict to GREEN and persists copilotState
  for (let i = 0; i < 4; i += 1) {
    app.advanceActiveStep({ passed: true, firstTry: true, blunders: 0, decisionMs: 4500 });
  }
  assert.equal(app.getActiveSession(), null);
  const victory = app.getActiveVictoryModal();
  assert.ok(victory && victory.readiness);
  assert.equal(victory.readiness.verdict, 'green');
  assert.equal(victory.readiness.extendedToPhase2, true);
  assert.equal(victory.readiness.upgradedInPhase2, true);
  assert.equal(app.getCopilotState().lastVerdict, 'green');
  assert.ok(storage.getItem('chessnuts_copilot_state'));

  // 5. SOS Coach: 15-min Cool-Down timer + +15 nuts reward
  const sosOpened = app.openSosCoach();
  assert.equal(sosOpened.open, true);
  const cdStarted = app.startSosCooldown();
  assert.equal(cdStarted.cooldownRunning, true);
  assert.equal(cdStarted.cooldownReadyToClaim, false);
  assert.ok(intervals.size >= 1, 'Cool-Down must start a 1000ms ticker');

  // Cannot claim before 15 minutes pass
  assert.equal(app.claimSosCooldownReward().ok, false);

  // Advance clock by 15 minutes -> claim +15 nuts once
  clockMs += 15 * 60 * 1000;
  const nutsBeforeCooldown = app.progressionEngine.getState().nutsBalance;
  const claimRes = app.claimSosCooldownReward();
  assert.equal(claimRes.ok, true);
  assert.equal(claimRes.rewardNuts, 15);
  assert.equal(app.progressionEngine.getState().nutsBalance - nutsBeforeCooldown, 15);
  assert.equal(app.claimSosCooldownReward().ok, false, 'Double claim must be blocked');

  // 6. SOS Branch 2: Zero-risk Revenge falls back to Sparring Bot when no due mistakes exist
  const revengeFallback = app.startSosRevenge();
  assert.equal(revengeFallback.mode, 'sparring');
  assert.ok(app.getActiveSparringSession());

  // 7. SOS Branch 3: Strict 3/3 Re-Test (hintsDisabled: true) -> fail locks 10 min; after 10 min, 3/3 fast pass unlocks GREEN
  app.openSosCoach();
  const retestStart = app.startSosRetest({ random: () => 0.1 });
  assert.equal(retestStart.ok, true);
  assert.equal(app.getActiveSession().hintsDisabled, true);
  assert.equal(app.getActiveSession().runner.getState().totalCount, 3);

  // Fail step 2 -> sets lastVerdict='red' and retestLockedUntil = now + 10min
  app.advanceActiveStep({ passed: true, firstTry: true, blunders: 0, decisionMs: 2000 });
  app.advanceActiveStep({ passed: false, firstTry: false, blunders: 1, decisionMs: 7000 });
  app.advanceActiveStep({ passed: true, firstTry: true, blunders: 0, decisionMs: 6000 });

  assert.equal(app.getActiveVictoryModal().readiness.verdict, 'red');
  assert.equal(app.getCopilotState().lastVerdict, 'red');
  assert.equal(app.getCopilotState().retestLockedUntil, clockMs + 10 * 60 * 1000);

  // Immediate retry is locked
  const lockedAttempt = app.startSosRetest();
  assert.equal(lockedAttempt.ok, false);
  assert.equal(lockedAttempt.locked, true);
  assert.equal(app.getSosCoachState().retestLockedMins, 10);

  // Advance clock 10 minutes -> re-test unlocks; pass 3/3 fast -> lastVerdict='green'!
  clockMs += 10 * 60 * 1000 + 1000;
  const retryStart = app.startSosRetest({ random: () => 0.3 });
  assert.equal(retryStart.ok, true);
  app.advanceActiveStep({ passed: true, firstTry: true, blunders: 0, decisionMs: 1800 });
  app.advanceActiveStep({ passed: true, firstTry: true, blunders: 0, decisionMs: 6000 });
  app.advanceActiveStep({ passed: true, firstTry: true, blunders: 0, decisionMs: 7000 });

  assert.equal(app.getActiveVictoryModal().readiness.verdict, 'green');
  assert.equal(app.getCopilotState().lastVerdict, 'green');
  assert.equal(app.getCopilotState().retestLockedUntil, null);

  app.destroy();
});

test('CN-085 V4.0: Coach Pivot, Real-Elo progression, preferredEloFormat, My Games Hub, single-game scan & spar, and sw.js v19', async () => {
  const swSource = fs.readFileSync(path.join(ROOT, 'src', 'sw.js'), 'utf8');
  assert.match(swSource, /const\s+CACHE_NAME\s*=\s*'chessnuts-pwa-v19'/);

  const appJs = fs.readFileSync(path.join(ROOT, 'src', 'app.js'), 'utf8');
  assert.match(appJs, /chessComProgression/);
  assert.match(appJs, /topCoachPrescription/);
  assert.match(appJs, /onSelectEloFormat:/);
  assert.match(appJs, /onLaunchCoachPrescription:/);
  assert.match(appJs, /onOpenGamesHub:/);
  assert.match(appJs, /onMountAnalyzer:/);
  assert.match(appJs, /embedded:\s*Boolean\(embedded\)/);

  const storage = createMemoryStorage();
  const dictionaries = loadDictionaries();
  const gamePgn = [
    '[White "coach_pivot_user"]',
    '[Black "BlunderRival"]',
    '[ECO "C50"]',
    '[ECOUrl "https://www.chess.com/openings/Italian-Game"]',
    '1. e4 e5 2. Nc3 Nc6 3. Bc4 Nf6 4. d3 Bc5 5. Qg4 Nxg4 6. Nf3 O-O 0-1',
  ].join('\n');

  const mockFetch = async (url) => {
    if (url.endsWith('/stats')) {
      return {
        ok: true,
        status: 200,
        json: async () => ({
          chess_rapid: { last: { rating: 1050 }, best: { rating: 1120 } },
          chess_blitz: { last: { rating: 860 }, best: { rating: 910 } },
        }),
      };
    }
    if (url.endsWith('/games/archives')) {
      return {
        ok: true,
        status: 200,
        json: async () => ({
          archives: ['https://api.chess.com/pub/player/coach_pivot_user/games/2026/12'],
        }),
      };
    }
    return {
      ok: true,
      status: 200,
      json: async () => ({
        games: [
          {
            url: 'https://www.chess.com/game/live/990001',
            time_class: 'blitz',
            end_time: 1700990100,
            eco: 'https://www.chess.com/openings/Italian-Game',
            white: { username: 'coach_pivot_user', result: 'resigned', rating: 860 },
            black: { username: 'BlunderRival', result: 'win', rating: 875 },
            accuracies: { white: 71.4, black: 84.2 },
            pgn: gamePgn,
          },
          {
            url: 'https://www.chess.com/game/live/990002',
            time_class: 'blitz',
            end_time: 1700990200,
            eco: 'https://www.chess.com/openings/Italian-Game',
            white: { username: 'coach_pivot_user', result: 'timeout', rating: 855 },
            black: { username: 'BlunderRival2', result: 'win', rating: 880 },
            accuracies: { white: 75.6, black: 81.0 },
            pgn: gamePgn,
          },
        ],
      }),
    };
  };

  const app = createChessNutsApp({
    document: null,
    window: null,
    navigator: null,
    storage,
    dictionaries,
    fetchFn: mockFetch,
  });
  await app.start();

  // 1. Before link: progression is null, preferredEloFormat defaults to 'auto'
  assert.equal(app.getChessComProgression(), null);
  assert.equal(app.profileStore.getState().preferredEloFormat, 'auto');
  assert.equal(app.getReviewSubTab(), 'games');

  // 2. Sync Chess.com -> progression activates with peaks, Diamond accuracy & topCoachPrescription fallback to scouting.topLeak
  await app.syncChessCom('coach_pivot_user');
  const progAuto = app.getChessComProgression();
  assert.ok(progAuto);
  assert.equal(progAuto.activeFormat, 'blitz');
  assert.equal(progAuto.rating, 860);
  assert.equal(progAuto.peakRating, 910);
  assert.equal(progAuto.stageId, 'sprout');
  assert.equal(progAuto.diamondAccuracy.avg, 73.5);
  assert.equal(progAuto.diamondAccuracy.count, 2);

  // Switch preferred format to 'rapid' and verify persistence
  app.selectEloFormat('rapid');
  assert.equal(app.profileStore.getState().preferredEloFormat, 'rapid');
  assert.equal(app.getChessComProgression().activeFormat, 'rapid');
  assert.equal(app.getChessComProgression().rating, 1050);
  assert.equal(app.getChessComProgression().stageId, 'sapling');
  const persistedProfile = JSON.parse(storage.getItem('chessnuts_profile'));
  assert.equal(persistedProfile.preferredEloFormat, 'rapid');

  // Invalid format ignored
  app.profileStore.setPreferredEloFormat('bullet_invalid');
  assert.equal(app.profileStore.getState().preferredEloFormat, 'rapid');

  // topCoachPrescription falls back to scouting.topLeak before full career analysis
  const prescription = app.getTopCoachPrescription();
  assert.ok(prescription);
  assert.equal(prescription.ruleId, 'scouting_top_leak');
  assert.equal(prescription.targetType, 'course');
  assert.equal(prescription.targetId, 'italian_starter');

  // Launching prescription navigates straight to the target course
  app.launchCoachPrescription(prescription);
  assert.equal(app.profileStore.getState().activeTab, 'openings');
  assert.equal(app.profileStore.getState().lastCourseId, 'italian_starter');

  // 3. openCareerAnalyzer routes cleanly into Tab 2 ('review') sub-tab 'analyzer', and closeCareerAnalyzer exits it
  const openedAnalyzer = app.openCareerAnalyzer();
  assert.equal(openedAnalyzer.open, true);
  assert.equal(app.profileStore.getState().activeTab, 'review');
  assert.equal(app.getReviewSubTab(), 'analyzer');

  app.closeCareerAnalyzer();
  assert.equal(app.getCareerAnalyzerState().open, false);
  assert.equal(app.getReviewSubTab(), 'games');

  // 4. Single-game blunder scan enqueues blunders and caches count by game.url
  const firstGame = app.getChessComState().recentGames[0];
  assert.ok(firstGame && firstGame.url);
  const singleScan = app.scanSingleChessComGame(firstGame);
  assert.equal(singleScan.ok, true);
  assert.ok(singleScan.count >= 1);
  assert.deepEqual(app.getGameScanState().scanResultsByUrl[firstGame.url], {
    count: singleScan.count,
  });
  assert.equal(app.getGameScanState().scanningGameUrl, null);
  assert.ok(app.mistakeQueue.getUnmasteredCount() >= 1);

  // 5. sparChessComGame replays PGN moves (up to min(16, max(2, moves.length - 2))) and launches Sparring Bot with player's color
  const sparSession = app.sparChessComGame(firstGame);
  assert.ok(sparSession);
  assert.equal(sparSession.playerSide, 'white');
  assert.equal(sparSession.titleKey, 'games_hub.spar_title');
  assert.equal(sparSession.titleParams.opponent, firstGame.black.username);
  assert.notEqual(sparSession.fen, 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');

  app.destroy();
});
