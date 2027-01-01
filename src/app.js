/**
 * ChessNuts Unified App Shell Controller (Spec 05)
 *
 * Zero-dependency vanilla ESM controller wiring i18n, profileStore, sfxEngine,
 * progressionEngine, mistakeQueue, boardController, cctEngine, dailySession,
 * starter drills, and all UI components into a complete playable bilingual app.
 */

import { createI18n } from './i18n/index.js';
import { createProfileStore } from './state/profileStore.js';
import { createSfxEngine } from './audio/sfxEngine.js';
import {
  INITIAL_FEN,
  createBoardController,
  generateLegalMoves,
  parseFen,
  applyMoveToPosition,
  toFen,
  isCheckmate,
  isStalemate,
} from './chess/boardController.js';
import {
  SPARRING_LEVELS,
  evaluatePosition,
  pickBotMove,
  evaluatePlayerMoveDelta,
  getLineEndingFen,
  moveToSan,
  computeMaterialSummary,
  findKingCheckSquare,
} from './chess/sparringBot.js';
import {
  scanGamesForBlunders,
  summarizeBlunderScan,
} from './chess/blunderScanner.js';
import { extractPgnMoves, sanToUci } from './chess/pgnParser.js';
import { createCctDrill } from './drills/cctEngine.js';
import {
  createDailySession,
  createBlunderReflexSession,
} from './drills/dailySession.js';
import {
  COPILOT_STORAGE_KEY,
  COOLDOWN_DURATION_MS,
  RETEST_LOCK_MS,
  COOLDOWN_REWARD_NUTS,
  detectRecentChessComTilt,
  buildWarmupPhase1Drills,
  buildWarmupPhase2Drills,
  buildSosRetestDrills,
  evaluateWarmupPhase1,
  evaluateWarmupFinal,
  evaluateSosRetest,
  loadCopilotState,
  saveCopilotState,
} from './drills/readinessEngine.js';
import { createMistakeQueue } from './drills/mistakeQueue.js';
import {
  SHOP_ITEMS,
  STREAK_MILESTONES,
  createProgressionEngine,
  getStageForXp,
  toLocalDateKey,
} from './gamification/progressionEngine.js';
import {
  MVP_DRILLS,
  getDrillsByTrack,
  getDrillsByType,
  getDrillById,
  getStarterDrillPools,
} from './data/mvpDrills.js';
import {
  OPENING_LIBRARY,
  getOpenings,
  getOpeningById,
  getLineById,
  getOpeningCourse,
} from './data/openingLibrary.js';
import { CAPABLANCA_COURSE_OPENING } from './data/capablancaStudies.js';
import { TACTICS_CALCULATION_COURSE } from './data/tacticsPack.js';
import { MIDDLEGAME_LAB_COURSE } from './data/middlegamePack.js';
import {
  createOpeningLineRunner,
  createOpeningProgressStore,
} from './drills/openingLineRunner.js';
import { createGistSyncClient } from './sync/gistSync.js';
import {
  CHESSCOM_CACHE_KEY,
  sanitizeUsername,
  computeChessComProgression,
  fetchChessComCompanion,
  loadChessComCache,
  clearChessComCache,
} from './integrations/chessComApi.js';
import {
  CAREER_CACHE_KEY,
  analyzeCareerGames,
  analyzeLast20Progression,
  evaluateCoachDiagnostics,
  buildWeeklyRoutine,
  fetchFullChessComHistory,
  saveCareerCache,
  loadCareerCache,
} from './integrations/careerAnalyzer.js';
import { applyThemeToDocument } from './theme/theme.js';
import * as Components from './components/index.js';

const QUEST_ICONS = Object.freeze({
  pins_puzzles: '🎯',
  blunder_reflex: '⚡',
  opening_survival: '📖',
  endgame_finish: '♟️',
  review_revenge: '🔁',
  cct_master: '🔍',
  clean_streak_3: '🔥',
  opening_chapter: '📚',
  capablanca_clinic: '👑',
  black_side_warrior: '♚',
  calculation_spark: '💡',
  daily_complete: '🏆',
});

function isTrainCourseId(courseId) {
  return (
    courseId === CAPABLANCA_COURSE_OPENING.id ||
    courseId === TACTICS_CALCULATION_COURSE.id ||
    courseId === MIDDLEGAME_LAB_COURSE.id
  );
}

const BOARD_THEME_SHOP_MAP = Object.freeze({
  board_oak_wood: 'oakWood',
  board_teal_club: 'tealClub',
});

const SPARRING_CLOCK_PRESETS = Object.freeze({
  off: Object.freeze({ baseMs: 0, incMs: 0 }),
  '3+2': Object.freeze({ baseMs: 180000, incMs: 2000 }),
  '5+0': Object.freeze({ baseMs: 300000, incMs: 0 }),
});

function normalizeClockPreset(preset) {
  return preset === '3+2' || preset === '5+0' ? preset : 'off';
}

const RECENT_DRILLS_STORAGE_KEY = 'chessnuts_recent_drills';
const RECENT_DRILLS_MAX = 20;
const BACKUP_KNOWN_KEYS = Object.freeze([
  'chessnuts_profile',
  'chessnuts_theme_mode',
  'chessnuts_board_theme',
  'chessnuts_migration_v1',
  'chessnuts_opening_history',
  'chessnuts_sync_config',
  'chessnuts_voice_settings',
  'chessnuts_locale',
  'chessnuts_progression',
  'chessnuts_mistake_queue',
  'chessnuts_opening_progress',
  'chessnuts_recent_drills',
  COPILOT_STORAGE_KEY,
  CHESSCOM_CACHE_KEY,
  CAREER_CACHE_KEY,
]);

function resolveAppStorage(storageOption) {
  if (storageOption !== undefined) return storageOption;
  try {
    if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
      return globalThis.localStorage;
    }
  } catch {
    // Ignore storage access errors in restricted privacy contexts.
  }
  return null;
}

function mapArrowsForBoard(arrows = []) {
  return arrows.map((arrow) => ({
    from: arrow.from,
    to: arrow.to,
    type: arrow.type || arrow.kind || arrow.color || 'hint',
  }));
}

function mapQuestsForHome(quests = []) {
  return quests.map((q) => ({
    id: q.id,
    icon: QUEST_ICONS[q.id] || '🌰',
    titleKey: q.titleKey,
    current: q.progress,
    target: q.target,
    reward: q.rewardNuts,
    claimed: Boolean(q.claimed),
  }));
}

function getUnlockedBoardThemes(ownedItems = [], unlockAll = false) {
  if (unlockAll) return ['woodland', 'oakWood', 'tealClub'];
  const unlocked = ['woodland'];
  for (const [shopId, themeId] of Object.entries(BOARD_THEME_SHOP_MAP)) {
    if (ownedItems.includes(shopId)) {
      unlocked.push(themeId);
    }
  }
  return unlocked;
}

function normalizeUrlBase(base) {
  if (typeof base !== 'string' || !base) return './';
  return base.endsWith('/') ? base : `${base}/`;
}

/**
 * Build a 6-step Blind Opening Mix-Up Quiz drill list from 6 distinct lines
 * across the user's current `openingTier` in `OPENING_LIBRARY`, hiding the
 * opening name (`titleKey: 'openings.blind_quiz_mystery'`).
 *
 * @param {{ openingTier?: string, count?: number, random?: () => number }} [options]
 */
export function buildBlindOpeningQuizDrills({
  openingTier = 'under_1000',
  count = 6,
  random = Math.random,
} = {}) {
  const tierOpenings = getOpenings({ openingTier });
  const sourceOpenings = tierOpenings.length > 0 ? tierOpenings : OPENING_LIBRARY;

  const lineEntries = [];
  for (const opening of sourceOpenings) {
    for (const line of opening.lines || []) {
      lineEntries.push({ opening, line });
    }
  }

  // Fallback to full library if tier has fewer lines than requested
  if (lineEntries.length < count) {
    const seen = new Set(lineEntries.map((e) => e.line.id));
    for (const opening of OPENING_LIBRARY) {
      for (const line of opening.lines || []) {
        if (!seen.has(line.id)) {
          seen.add(line.id);
          lineEntries.push({ opening, line });
        }
      }
    }
  }

  // Fisher-Yates shuffle
  const shuffled = [...lineEntries];
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const r = Math.max(0, Math.min(0.9999999, Number(random()) || 0));
    const j = Math.floor(r * (i + 1));
    const tmp = shuffled[i];
    shuffled[i] = shuffled[j];
    shuffled[j] = tmp;
  }

  const drills = [];
  for (const { opening, line } of shuffled) {
    if (drills.length >= count) break;

    const controller = createBoardController({ fen: line.startFen || INITIAL_FEN });
    const playerSnapshots = [];
    let lastOppPreFen = null;
    let lastOppMove = null;
    let playerStepNum = 0;

    for (const step of line.steps || []) {
      if (step.actor === 'opponent' && step.move) {
        const preFen = controller.getFen();
        const res = controller.makeMove(step.move);
        if (!res.ok) break;
        lastOppPreFen = preFen;
        lastOppMove = { from: res.move.from, to: res.move.to };
      } else if (step.actor === 'player' && Array.isArray(step.bestMoves) && step.bestMoves.length > 0) {
        playerStepNum += 1;
        playerSnapshots.push({
          stepNum: playerStepNum,
          fen: controller.getFen(),
          preFen: lastOppPreFen,
          opponentMove: lastOppMove,
          step,
        });
        const res = controller.makeMove(step.bestMoves[0]);
        if (!res.ok) break;
        lastOppPreFen = null;
        lastOppMove = null;
      }
    }

    if (playerSnapshots.length === 0) continue;
    // Prefer a mid-line step (index >= 1) when available so the position has real opening character
    const pool = playerSnapshots.length > 1 ? playerSnapshots.slice(1) : playerSnapshots;
    const r = Math.max(0, Math.min(0.9999999, Number(random()) || 0));
    const picked = pool[Math.floor(r * pool.length)];

    drills.push({
      id: `blind_quiz_${line.id}_step_${picked.stepNum}`,
      type: 'opening',
      tier: opening.tier,
      eloBand: opening.tier === '1000_to_1400' ? 1200 : 850,
      fen: picked.fen,
      preFen: picked.preFen || null,
      opponentMove: picked.opponentMove || null,
      orientation: line.orientation || opening.side || 'white',
      bestMoves: [...picked.step.bestMoves],
      safeAlts: [...(picked.step.safeAlts || [])],
      titleKey: 'openings.blind_quiz_mystery',
      promptKey: picked.step.promptKey || 'openings.blind_quiz_prompt',
      hintKey: picked.step.hintKey || '',
      explainBestKey: picked.step.explainBestKey || '',
      explainBlunderKey: picked.step.explainBlunderKey || '',
    });
  }

  return drills;
}

/**
 * Create a ChessNuts application controller instance.
 *
 * @param {object} [options]
 * @param {Document | null} [options.document]
 * @param {Window | null} [options.window]
 * @param {{ language?: string, languages?: readonly string[] } | null} [options.navigator]
 * @param {Storage | null} [options.storage]
 * @param {Record<string, Record<string, unknown>>} [options.dictionaries]
 * @param {typeof fetch} [options.fetchFn]
 * @param {() => Date | number} [options.now]
 * @param {string} [options.assetBasePath='../mobile/']
 * @param {string} [options.localeBasePath='../locales/']
 */
export function createChessNutsApp({
  document: docOption = undefined,
  window: winOption = undefined,
  navigator: navOption = undefined,
  storage = undefined,
  dictionaries = null,
  fetchFn = undefined,
  now = () => Date.now(),
  assetBasePath = '../mobile/',
  localeBasePath = '../locales/',
} = {}) {
  const doc = docOption === undefined && typeof document !== 'undefined' ? document : docOption;
  const win = winOption === undefined && typeof window !== 'undefined' ? window : winOption;
  const nav =
    navOption !== undefined
      ? navOption
      : win && win.navigator
        ? win.navigator
        : typeof navigator !== 'undefined'
          ? navigator
          : null;
  const resolvedFetch =
    typeof fetchFn === 'function'
      ? fetchFn
      : typeof globalThis !== 'undefined' && typeof globalThis.fetch === 'function'
        ? globalThis.fetch.bind(globalThis)
        : null;

  const i18n = createI18n({
    dictionaries: dictionaries || {},
    storage,
    document: doc,
    navigator: nav,
  });
  const profileStore = createProfileStore({ storage });
  const sfxEngine = createSfxEngine({
    enabled: profileStore.getState().settings.sfxEnabled,
  });
  const progressionEngine = createProgressionEngine({ storage, now });
  const mistakeQueue = createMistakeQueue({ storage, now });
  const openingProgressStore = createOpeningProgressStore({ storage });
  let applyingRemoteSync = false;
  const gistSync = createGistSyncClient({
    storage,
    fetchFn: resolvedFetch,
    now,
    onMerged: () => {
      applyingRemoteSync = true;
      try {
        profileStore.reload();
        progressionEngine.reload();
        mistakeQueue.reload();
        openingProgressStore.reload();
        chessComState = {
          ...chessComState,
          snapshot: loadChessComCache(resolvedStorage),
        };
        careerAnalyzerState = {
          ...careerAnalyzerState,
          cache: loadCareerCache(resolvedStorage),
        };
        copilotState = loadCopilotState(resolvedStorage);
        syncTheme();
      } finally {
        applyingRemoteSync = false;
      }
      if (mounted) {
        render();
      }
    },
  });

  const resolvedAssetBase = normalizeUrlBase(assetBasePath);
  const resolvedLocaleBase = normalizeUrlBase(localeBasePath);

  const resolvedStorage = resolveAppStorage(storage);

  function loadRecentDrillIds() {
    if (!resolvedStorage || typeof resolvedStorage.getItem !== 'function') {
      return [];
    }
    try {
      const raw = resolvedStorage.getItem(RECENT_DRILLS_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter((id) => typeof id === 'string' && id.trim().length > 0)
        .slice(-RECENT_DRILLS_MAX);
    } catch {
      return [];
    }
  }

  function saveRecentDrillIds(ids) {
    const capped = Array.isArray(ids)
      ? ids.filter((id) => typeof id === 'string' && id.trim().length > 0).slice(-RECENT_DRILLS_MAX)
      : [];
    if (!resolvedStorage || typeof resolvedStorage.setItem !== 'function') {
      return capped;
    }
    try {
      resolvedStorage.setItem(RECENT_DRILLS_STORAGE_KEY, JSON.stringify(capped));
    } catch {
      // Ignore storage write quota errors.
    }
    return capped;
  }

  function triggerHaptic(pattern) {
    try {
      if (!profileStore.getState().settings.sfxEnabled) return false;
      if (nav && typeof nav.vibrate === 'function') {
        return Boolean(nav.vibrate(pattern));
      }
    } catch {
      // Ignore unsupported or restricted vibration APIs.
    }
    return false;
  }

  function collectChessNutsStorageData() {
    const data = {};
    if (!resolvedStorage || typeof resolvedStorage.getItem !== 'function') {
      return data;
    }
    const keys = new Set();
    try {
      if (typeof resolvedStorage.length === 'number' && typeof resolvedStorage.key === 'function') {
        for (let i = 0; i < resolvedStorage.length; i += 1) {
          const k = resolvedStorage.key(i);
          if (typeof k === 'string' && k.startsWith('chessnuts_')) {
            keys.add(k);
          }
        }
      }
    } catch {
      // Fall back to known keys below.
    }
    for (const knownKey of BACKUP_KNOWN_KEYS) {
      keys.add(knownKey);
    }
    for (const k of keys) {
      try {
        const val = resolvedStorage.getItem(k);
        if (val !== null && val !== undefined) {
          data[k] = String(val);
        }
      } catch {
        // Ignore individual key read errors.
      }
    }
    return data;
  }

  function exportBackupJson() {
    const nowRaw = now();
    const exportedAt = (nowRaw instanceof Date ? nowRaw : new Date(nowRaw)).toISOString();
    const payload = {
      app: 'ChessNuts',
      version: 1,
      exportedAt,
      data: collectChessNutsStorageData(),
    };
    return JSON.stringify(payload, null, 2);
  }

  function downloadBackupFile(jsonText) {
    if (!doc || !win || typeof Blob === 'undefined' || !win.URL || typeof win.URL.createObjectURL !== 'function') {
      return false;
    }
    try {
      const dateStr = toLocalDateKey(now());
      const blob = new Blob([jsonText], { type: 'application/json' });
      const url = win.URL.createObjectURL(blob);
      const a = doc.createElement('a');
      a.href = url;
      a.download = `chessnuts-backup-${dateStr}.json`;
      if (doc.body) {
        doc.body.appendChild(a);
        a.click();
        a.remove();
      } else {
        a.click();
      }
      if (typeof win.URL.revokeObjectURL === 'function') {
        win.URL.revokeObjectURL(url);
      }
      return true;
    } catch {
      return false;
    }
  }

  function importBackupJson(rawText) {
    if (!resolvedStorage || typeof resolvedStorage.setItem !== 'function') {
      return { ok: false, error: 'no_storage', restoredKeys: [] };
    }
    let parsed;
    try {
      parsed = typeof rawText === 'string' ? JSON.parse(rawText) : rawText;
    } catch {
      return { ok: false, error: 'invalid_json', restoredKeys: [] };
    }
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      parsed.app !== 'ChessNuts' ||
      !parsed.data ||
      typeof parsed.data !== 'object' ||
      Array.isArray(parsed.data)
    ) {
      return { ok: false, error: 'invalid_backup_format', restoredKeys: [] };
    }

    const restoredKeys = [];
    for (const [key, value] of Object.entries(parsed.data)) {
      if (typeof key !== 'string' || !key.startsWith('chessnuts_')) continue;
      if (value === null || value === undefined) continue;
      try {
        resolvedStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
        restoredKeys.push(key);
      } catch {
        // Ignore individual storage write failures.
      }
    }

    applyingRemoteSync = true;
    try {
      profileStore.reload();
      progressionEngine.reload();
      mistakeQueue.reload();
      openingProgressStore.reload();
      recentDrillIds = loadRecentDrillIds();
      chessComState = {
        loading: false,
        errorCode: null,
        snapshot: loadChessComCache(resolvedStorage),
        scanningBlunders: false,
        scanCurrent: 0,
        scanTotal: 0,
        lastScanResult: null,
      };
      scanningGameUrl = null;
      scanResultsByUrl = {};
      const restoredCareerCache = loadCareerCache(resolvedStorage);
      careerAnalyzerState = {
        ...careerAnalyzerState,
        loading: false,
        errorCode: null,
        progress: { current: 0, total: 0 },
        cache: restoredCareerCache,
        fetchedGamesByFilter: { all: [], blitz: [], rapid: [] },
        blunderSummary: restoredCareerCache?.blunderSummary || null,
        scanningBlunders: false,
        scanProgress: { current: 0, total: 0 },
        username:
          profileStore.getState().chessComUsername ||
          restoredCareerCache?.username ||
          '',
      };
      copilotState = loadCopilotState(resolvedStorage);
      const restoredLocale = resolvedStorage.getItem('chessnuts_locale');
      if (restoredLocale === 'en' || restoredLocale === 'fr') {
        i18n.setLocale(restoredLocale, { persist: false });
      }
      sfxEngine.setEnabled(profileStore.getState().settings.sfxEnabled);
      syncTheme();
    } finally {
      applyingRemoteSync = false;
    }

    if (mounted) {
      render();
    }
    return { ok: true, restoredKeys };
  }

  // Runtime UI state
  let mounted = false;
  let unlockAll = false;
  let settingsOpen = false;
  let dailyCompletedToday = false;
  let openingSideFilter = 'all';
  let activeCourseOpeningId = null;
  let activeCareerAnalyzer = false;
  let activeSosCoach = false;
  let reviewSubTab = null;
  let scanningGameUrl = null;
  let scanResultsByUrl = {};
  let recentDrillIds = loadRecentDrillIds();
  let copilotState = loadCopilotState(resolvedStorage);
  let sosCooldownInterval = null;
  let activeSosViewComponent = null;
  const initialCareerCache = loadCareerCache(resolvedStorage);
  let careerAnalyzerState = {
    username:
      profileStore.getState().chessComUsername ||
      initialCareerCache?.username ||
      '',
    timeFilter: 'all',
    scopeFilter: 'full',
    loading: false,
    progress: { current: 0, total: 0 },
    errorCode: null,
    cache: initialCareerCache,
    fetchedGamesByFilter: { all: [], blitz: [], rapid: [] },
    blunderSummary: initialCareerCache?.blunderSummary || null,
    scanningBlunders: false,
    scanProgress: { current: 0, total: 0 },
  };
  let chessComState = {
    loading: false,
    errorCode: null,
    snapshot: loadChessComCache(resolvedStorage),
    scanningBlunders: false,
    scanCurrent: 0,
    scanTotal: 0,
    lastScanResult: null,
  };
  let activeBlunderWorker = null;
  let activeAnalyzerBlunderWorker = null;
  let pendingSwReload = false;
  let lastReactionIndex = { blunder: -1, brilliant: -1, thinking: -1 };
  let activeSession = null;
  let activeOpeningSession = null;
  let activeSparringSession = null;
  let activeVictoryModal = null;
  let activeReflexInterval = null;
  let activeReflexAutoTimer = null;
  const pendingAnimTimers = new Set();

  // Mounted DOM layer references
  let rootEl = null;
  let mainViewEl = null;
  let bottomNavEl = null;
  let modalLayerEl = null;
  let drawerLayerEl = null;

  // Mounted component instances for clean teardown
  let currentMainComponents = [];
  let activeBoardComponent = null;
  let bottomTabComponent = null;
  let settingsDrawerComponent = null;
  let victoryModalComponent = null;
  const unsubscribers = [];

  function clearPendingAnimations() {
    const clearFn =
      win && typeof win.clearTimeout === 'function' ? win.clearTimeout.bind(win) : clearTimeout;
    for (const id of pendingAnimTimers) {
      clearFn(id);
    }
    pendingAnimTimers.clear();
  }

  function scheduleAnim(fn, ms) {
    if (!win || typeof win.setTimeout !== 'function') {
      return null;
    }
    const id = win.setTimeout(() => {
      pendingAnimTimers.delete(id);
      fn();
    }, ms);
    pendingAnimTimers.add(id);
    return id;
  }

  function clearSparringClock(session = activeSparringSession) {
    if (!session || session.clockIntervalId === null || session.clockIntervalId === undefined) {
      return;
    }
    const clearIntFn =
      win && typeof win.clearInterval === 'function' ? win.clearInterval.bind(win) : clearInterval;
    try {
      clearIntFn(session.clockIntervalId);
    } catch {
      // Ignore clearInterval errors in headless contexts.
    }
    session.clockIntervalId = null;
  }

  function clearSosCooldownTimer() {
    if (sosCooldownInterval === null || sosCooldownInterval === undefined) return;
    const clearIntFn =
      win && typeof win.clearInterval === 'function' ? win.clearInterval.bind(win) : clearInterval;
    try {
      clearIntFn(sosCooldownInterval);
    } catch {
      // Ignore clearInterval errors in headless contexts.
    }
    sosCooldownInterval = null;
  }

  function clearTimers() {
    clearPendingAnimations();
    clearSparringClock();
    clearSosCooldownTimer();
    if (activeReflexInterval !== null) {
      clearInterval(activeReflexInterval);
      activeReflexInterval = null;
    }
    if (activeReflexAutoTimer !== null) {
      clearTimeout(activeReflexAutoTimer);
      activeReflexAutoTimer = null;
    }
  }

  function destroyMainComponents() {
    for (const comp of currentMainComponents) {
      if (comp && typeof comp.destroy === 'function') {
        comp.destroy();
      }
    }
    currentMainComponents = [];
    activeBoardComponent = null;
    activeSosViewComponent = null;
    if (mainViewEl) {
      mainViewEl.replaceChildren();
    }
  }

  function syncTheme() {
    const { settings } = profileStore.getState();
    applyThemeToDocument({
      mode: settings.themeMode,
      board: settings.boardTheme,
      target: doc && doc.documentElement ? doc.documentElement : null,
    });
  }

  function ensureShellLayers() {
    if (!doc) return false;
    rootEl = doc.getElementById('cn-app-root');
    if (!rootEl) return false;

    const getOrCreateLayer = (id, className) => {
      let el = doc.getElementById(id);
      if (!el) {
        el = doc.createElement('div');
        el.id = id;
        el.className = className;
        rootEl.appendChild(el);
      }
      return el;
    };

    mainViewEl = getOrCreateLayer('cn-main-view', 'cn-app-main');
    bottomNavEl = getOrCreateLayer('cn-bottom-nav', 'cn-app-nav');
    modalLayerEl = getOrCreateLayer('cn-modal-layer', 'cn-app-modals');
    drawerLayerEl = getOrCreateLayer('cn-drawer-layer', 'cn-app-drawers');
    return true;
  }

  async function loadDictionariesIfNeeded() {
    if (dictionaries && Object.keys(dictionaries).length > 0) {
      return;
    }
    if (!resolvedFetch) return;

    const loaded = {};
    for (const code of ['en', 'fr']) {
      try {
        const res = await resolvedFetch(`${resolvedLocaleBase}${code}.json`);
        if (res && res.ok) {
          loaded[code] = await res.json();
        }
      } catch {
        // Ignore offline/fetch failure; fallback keys remain safe.
      }
    }
    if (Object.keys(loaded).length > 0) {
      i18n.registerDictionaries(loaded);
      i18n.setLocale(i18n.getLocale(), { persist: false });
    }
  }

  function pickCoachLine(poolKey, categoryKey) {
    const pick = i18n.pickReaction(poolKey, lastReactionIndex[categoryKey] ?? -1);
    lastReactionIndex[categoryKey] = pick.index;
    return pick.text;
  }

  /**
   * Build a custom session wrapper around a curated list of drills
   * (used for First Guided Drill, Train Hub tracks, and Revenge sessions).
   */
  function createCustomDrillSession(drillList, { isRevenge = false, isFirstGuided = false, dailyGoalId = 'casual' } = {}) {
    const items = drillList.map((drill, idx) => ({
      id: drill.id,
      stepIndex: idx,
      type: isRevenge ? 'revenge' : drill.type,
      drillType: drill.type,
      labelKey: isRevenge ? 'session.step_types.revenge' : `session.step_types.${drill.type}`,
      eloBand: drill.eloBand || profileStore.getState().eloEstimate,
      fromMistakeQueue: isRevenge,
      payload: { ...drill },
    }));

    let currentIndex = 0;
    let completedCount = 0;
    let passedCount = 0;
    let cleanCount = 0;
    let firstTryStreak = 0;
    let bestStreak = 0;
    let totalBlunders = 0;
    let totalXp = 0;
    let totalNuts = 0;
    let piecesSaved = 0;

    return {
      isRevenge,
      isFirstGuided,
      isDailyWorkout: false,
      getState() {
        const totalCount = items.length;
        const isComplete = completedCount >= totalCount;
        return {
          dailyGoalId,
          items,
          totalCount,
          currentIndex,
          currentStep: isComplete ? null : items[currentIndex],
          completedCount,
          passedCount,
          accuracy: completedCount === 0 ? 100 : Math.round((cleanCount / completedCount) * 100),
          firstTryStreak,
          bestStreak,
          totalBlunders,
          totalXp,
          totalNuts,
          piecesSaved,
          progressPercent: totalCount === 0 ? 100 : Math.round((completedCount / totalCount) * 100),
          needsQuitConfirm: completedCount > 0 && !isComplete,
          isComplete,
        };
      },
      recordStepResult({ passed = true, firstTry = true, blunders = 0, xp = 0, nuts = 0, piecesSaved: saved = 0 } = {}) {
        if (completedCount >= items.length) {
          return { state: this.getState(), summary: this.getSummary() };
        }
        completedCount += 1;
        if (passed) passedCount += 1;
        if (passed && firstTry && blunders === 0) cleanCount += 1;
        if (passed && firstTry) {
          firstTryStreak += 1;
          if (firstTryStreak > bestStreak) bestStreak = firstTryStreak;
        } else {
          firstTryStreak = 0;
        }
        totalBlunders += blunders;
        totalXp += xp;
        totalNuts += nuts;
        piecesSaved += saved;
        currentIndex += 1;
        const state = this.getState();
        return { state, summary: state.isComplete ? this.getSummary() : null };
      },
      getSummary() {
        const totalSteps = items.length;
        const flawless = completedCount >= totalSteps && totalBlunders === 0 && passedCount === totalSteps;
        return {
          dailyGoalId,
          totalSteps,
          completedCount,
          passedCount,
          accuracy: completedCount === 0 ? 100 : Math.round((cleanCount / completedCount) * 100),
          flawless,
          titleKey: flawless ? 'victory.title_flawless' : 'victory.title_great',
          firstTryStreak,
          bestStreak,
          totalBlunders,
          xpEarned: totalXp,
          nutsEarned: totalNuts,
          piecesSaved,
          isComplete: completedCount >= totalSteps,
        };
      },
    };
  }

  /**
   * Prepare active runtime context for the current step of `activeSession`.
   */
  function initStepRuntime() {
    clearTimers();
    if (!activeSession) return;
    const sessionState = activeSession.runner.getState();
    const step = sessionState.currentStep;
    if (!step) return;

    const rawDrill = step.payload || getDrillsByType(step.type === 'revenge' ? 'cct' : step.type)[0] || MVP_DRILLS[0];
    const drillType = rawDrill.type || (step.type === 'reflex' ? 'reflex' : 'cct');
    const isReflex = drillType === 'reflex' && Boolean(rawDrill.preFen && rawDrill.opponentMove);

    if (isReflex) {
      const reflexSession = createBlunderReflexSession({
        rounds: [
          {
            id: rawDrill.id,
            fenBefore: rawDrill.preFen,
            fenAfter: rawDrill.fen,
            opponentMove: rawDrill.opponentMove,
            targetSquare: rawDrill.targetSquare,
          },
        ],
        timerMs: 5000,
        now,
      });

      const phase2BannerPrefix =
        activeSession.warmupMeta && activeSession.warmupMeta.pendingPhase2Banner
          ? tWithFallback(
              'copilot.phase2_banner',
              'Still warming up! Adding 4 targeted drills to wake up your radar…'
            )
          : '';
      if (activeSession.warmupMeta && activeSession.warmupMeta.pendingPhase2Banner) {
        activeSession.warmupMeta.pendingPhase2Banner = false;
      }
      const reflexPrompt = i18n.t(rawDrill.promptKey || 'reflex.ready_prompt', rawDrill.meta || {});
      activeSession.stepRuntime = {
        mode: 'reflex',
        drill: rawDrill,
        step,
        reflexSession,
        fen: rawDrill.preFen,
        lastMove: null,
        selectedSquare: null,
        arrows: [],
        highlights: [],
        cctBadges: [],
        coachState: phase2BannerPrefix ? 'thinking' : 'idle',
        coachMessage: phase2BannerPrefix ? `${phase2BannerPrefix} ${reflexPrompt}`.trim() : reflexPrompt,
        stepDone: false,
        stepResult: null,
      };
      return;
    }

    const boardController = createBoardController({ fen: rawDrill.fen });
    const cctDrill = createCctDrill({
      fen: rawDrill.fen,
      bestMoves: rawDrill.bestMoves || [],
      safeAlts: rawDrill.safeAlts || [],
      eloBand: profileStore.getState().eloEstimate,
      onMistake: (mistake) => {
        mistakeQueue.recordMistake({
          id: rawDrill.id,
          drillId: rawDrill.id,
          source: rawDrill.source || 'drill',
          type: drillType,
          tier: rawDrill.tier || null,
          fen: rawDrill.fen,
          preFen: rawDrill.preFen || null,
          opponentMove: rawDrill.opponentMove || null,
          orientation: rawDrill.orientation || 'white',
          bestMoves: rawDrill.bestMoves || [],
          safeAlts: rawDrill.safeAlts || [],
          titleKey: rawDrill.titleKey || '',
          promptKey: rawDrill.promptKey || '',
          hintKey: rawDrill.hintKey || '',
          explainBestKey: rawDrill.explainBestKey || '',
          explainBlunderKey: rawDrill.explainBlunderKey || '',
          wrongMove: mistake.playedMove,
          meta: rawDrill.meta || null,
        });
      },
    });

    const initialCoachMessage = activeSession.runner.isFirstGuided
      ? i18n.t('onboarding.first_move_tip.coach_prompt')
      : i18n.t(rawDrill.promptKey || 'cct.prompt', rawDrill.meta || {});

    const phase2BannerPrefix =
      activeSession.warmupMeta && activeSession.warmupMeta.pendingPhase2Banner
        ? tWithFallback(
            'copilot.phase2_banner',
            'Still warming up! Adding 4 targeted drills to wake up your radar…'
          )
        : '';
    if (activeSession.warmupMeta && activeSession.warmupMeta.pendingPhase2Banner) {
      activeSession.warmupMeta.pendingPhase2Banner = false;
    }

    const hasOpeningPreAnim =
      drillType === 'opening' &&
      Boolean(rawDrill.preFen && rawDrill.opponentMove) &&
      Boolean(win && typeof win.setTimeout === 'function');

    const stepRt = {
      mode: 'move',
      drill: rawDrill,
      drillType,
      step,
      boardController,
      cctDrill,
      selectedSquare: null,
      legalTargets: [],
      arrows: [],
      highlights: [],
      cctBadges: [],
      activeCctCategory: null,
      coachState: phase2BannerPrefix ? 'thinking' : 'idle',
      coachMessage: phase2BannerPrefix
        ? `${phase2BannerPrefix} ${initialCoachMessage}`.trim()
        : initialCoachMessage,
      stepDone: false,
      stepResult: null,
      openingPlayed: drillType === 'opening',
      openingPreAnimating: hasOpeningPreAnim,
      animateLastMove: false,
    };
    activeSession.stepRuntime = stepRt;

    if (hasOpeningPreAnim) {
      scheduleAnim(() => {
        if (!activeSession || activeSession.stepRuntime !== stepRt) return;
        stepRt.openingPreAnimating = false;
        stepRt.animateLastMove = true;
        sfxEngine.playMove();
        syncActiveDrillBoard();
        stepRt.animateLastMove = false;
      }, 280);
    }
  }

  function recordSessionProgressRewards(targetSession, rewardResult) {
    if (!targetSession || !rewardResult || typeof rewardResult !== 'object') return;
    if (Array.isArray(rewardResult.newlyUnlockedAchievements)) {
      if (!Array.isArray(targetSession.unlockedBadges)) {
        targetSession.unlockedBadges = [];
      }
      for (const id of rewardResult.newlyUnlockedAchievements) {
        if (typeof id === 'string' && !targetSession.unlockedBadges.includes(id)) {
          targetSession.unlockedBadges.push(id);
        }
      }
    }
    if (rewardResult.streakMilestone) {
      targetSession.streakMilestone = rewardResult.streakMilestone;
    }
  }

  function getNowMs() {
    const raw = now();
    return raw instanceof Date ? raw.getTime() : Number(raw) || Date.now();
  }

  function updateCopilotState(partial) {
    copilotState = saveCopilotState({ ...copilotState, ...partial }, resolvedStorage);
    return copilotState;
  }

  function getLiveTiltState() {
    const profile = profileStore.getState();
    const snap = chessComState.snapshot;
    const username = profile.chessComUsername || snap?.username || '';
    const recentGames = Array.isArray(snap?.recentGames) ? snap.recentGames : [];
    return detectRecentChessComTilt(username, recentGames, getNowMs());
  }

  function getEffectiveCopilotStatus(tiltState = getLiveTiltState()) {
    if (tiltState && tiltState.severity === 'red') return 'red';
    const nowMs = getNowMs();
    const VERDICT_TTL_MS = 4 * 60 * 60 * 1000;
    const hasFreshVerdict =
      (copilotState.lastVerdict === 'green' ||
        copilotState.lastVerdict === 'amber' ||
        copilotState.lastVerdict === 'red') &&
      (!copilotState.lastVerdictAt || nowMs - copilotState.lastVerdictAt <= VERDICT_TTL_MS);
    if (hasFreshVerdict) {
      if (copilotState.lastVerdict === 'green' && tiltState && tiltState.severity === 'amber') {
        return 'amber';
      }
      return copilotState.lastVerdict;
    }
    if (tiltState && tiltState.severity === 'amber') return 'amber';
    return null;
  }

  function setWarmupMode(nextMode) {
    const normalized = nextMode === 'deep' ? 'deep' : 'adaptive';
    updateCopilotState({ warmupMode: normalized });
    render();
    return copilotState.warmupMode;
  }

  function getSosCoachState() {
    const nowMs = getNowMs();
    const tiltState = getLiveTiltState();
    const cooldownEndsAt = copilotState.cooldownEndsAt || null;
    const cooldownRemainingMs = cooldownEndsAt
      ? Math.max(0, cooldownEndsAt - nowMs)
      : COOLDOWN_DURATION_MS;
    const cooldownRunning = Boolean(cooldownEndsAt && cooldownEndsAt > nowMs);
    const cooldownReadyToClaim = Boolean(
      cooldownEndsAt && cooldownEndsAt <= nowMs && !copilotState.cooldownClaimed
    );
    const retestLockedUntil = copilotState.retestLockedUntil || null;
    const retestLockRemainingMs = retestLockedUntil ? Math.max(0, retestLockedUntil - nowMs) : 0;
    const retestLockedMins =
      retestLockRemainingMs > 0 ? Math.ceil(retestLockRemainingMs / 60000) : 0;
    const unmasteredMistakes = mistakeQueue.getUnmasteredCount();
    const dueMistakesCount = mistakeQueue.getDueItems().length;

    return {
      open: activeSosCoach,
      lastVerdict: copilotState.lastVerdict,
      lastVerdictAt: copilotState.lastVerdictAt,
      warmupMode: copilotState.warmupMode,
      tiltState,
      cooldownEndsAt,
      cooldownRemainingMs,
      cooldownRunning,
      cooldownReadyToClaim,
      cooldownClaimed: Boolean(copilotState.cooldownClaimed),
      cooldownRewardNuts: COOLDOWN_REWARD_NUTS,
      retestLockedUntil,
      retestLockRemainingMs,
      retestLockedMins,
      retestLocked: retestLockRemainingMs > 0,
      dueMistakesCount,
      hasReviewMistakes: unmasteredMistakes > 0,
    };
  }

  function syncSosCoachView() {
    if (!activeSosCoach) return;
    if (activeSosViewComponent && typeof activeSosViewComponent.update === 'function') {
      const sos = getSosCoachState();
      activeSosViewComponent.update({
        t: i18n.t,
        tiltState: sos.tiltState,
        cooldownRemainingMs: sos.cooldownRemainingMs,
        cooldownRunning: sos.cooldownRunning,
        cooldownReadyToClaim: sos.cooldownReadyToClaim,
        cooldownClaimed: sos.cooldownClaimed,
        retestLockedMins: sos.retestLockedMins,
        hasReviewMistakes: sos.hasReviewMistakes,
      });
    }
  }

  function tickSosCooldown() {
    if (!activeSosCoach) {
      clearSosCooldownTimer();
      return;
    }
    const sos = getSosCoachState();
    if (!sos.cooldownRunning) {
      clearSosCooldownTimer();
    }
    syncSosCoachView();
  }

  function startSosCooldownTicker() {
    clearSosCooldownTimer();
    const nowMs = getNowMs();
    if (!copilotState.cooldownEndsAt || copilotState.cooldownEndsAt <= nowMs) {
      return;
    }
    if (win && typeof win.setInterval === 'function') {
      sosCooldownInterval = win.setInterval(() => {
        tickSosCooldown();
      }, 1000);
    }
  }

  function openSosCoach() {
    clearTimers();
    activeSession = null;
    activeOpeningSession = null;
    activeSparringSession = null;
    activeCareerAnalyzer = false;
    activeCourseOpeningId = null;
    activeSosCoach = true;
    render();
    if (copilotState.cooldownEndsAt && copilotState.cooldownEndsAt > getNowMs()) {
      startSosCooldownTicker();
    }
    return getSosCoachState();
  }

  function closeSosCoach() {
    clearSosCooldownTimer();
    activeSosCoach = false;
    render();
  }

  function startSosCooldown() {
    const endsAt = getNowMs() + COOLDOWN_DURATION_MS;
    updateCopilotState({
      cooldownEndsAt: endsAt,
      cooldownClaimed: false,
    });
    startSosCooldownTicker();
    if (activeSosCoach && activeSosViewComponent) {
      syncSosCoachView();
    } else if (activeSosCoach) {
      render();
    }
    return getSosCoachState();
  }

  function claimSosCooldownReward() {
    const nowMs = getNowMs();
    if (!copilotState.cooldownEndsAt || copilotState.cooldownEndsAt > nowMs) {
      return { ok: false, reason: 'cooldown_not_finished', state: getSosCoachState() };
    }
    if (copilotState.cooldownClaimed) {
      return { ok: false, reason: 'already_claimed', state: getSosCoachState() };
    }
    clearSosCooldownTimer();
    progressionEngine.recordBonusReward({ nutsDelta: COOLDOWN_REWARD_NUTS });
    updateCopilotState({ cooldownClaimed: true });
    sfxEngine.playBrilliant();
    triggerHaptic([20, 30, 45]);
    if (activeSosCoach && activeSosViewComponent) {
      syncSosCoachView();
    } else {
      render();
    }
    return { ok: true, rewardNuts: COOLDOWN_REWARD_NUTS, state: getSosCoachState() };
  }

  function startSosRevenge() {
    clearSosCooldownTimer();
    activeSosCoach = false;
    const due = mistakeQueue.getDueItems();
    if (due.length > 0) {
      startRevengeSession(due[0].id);
      return { mode: 'revenge', drillId: due[0].id, session: activeSession };
    }
    const sparring = startSparringSession({
      fen: INITIAL_FEN,
      playerSide: 'white',
      level: 'squirrel_1050',
    });
    return { mode: 'sparring', session: sparring };
  }

  function startSosRetest({ random = Math.random } = {}) {
    const nowMs = getNowMs();
    if (copilotState.retestLockedUntil && copilotState.retestLockedUntil > nowMs) {
      return {
        ok: false,
        locked: true,
        remainingMs: copilotState.retestLockedUntil - nowMs,
      };
    }
    clearSosCooldownTimer();
    activeSosCoach = false;
    const profile = profileStore.getState();
    const drills = buildSosRetestDrills(MVP_DRILLS, { random });
    const runner = createDailySession({
      dailyGoalId: 'warmup',
      eloBand: profile.eloEstimate,
      customDrills: drills,
      now,
    });
    startSessionWithRunner(runner, {
      isDailyWorkout: false,
      isWarmup: false,
      isSosRetest: true,
      hintsDisabled: true,
    });
    return { ok: true, locked: false, session: activeSession };
  }

  function startSessionWithRunner(
    runner,
    {
      isDailyWorkout = false,
      isWarmup = false,
      isSosRetest = false,
      hintsDisabled = false,
      warmupMeta = null,
      bonusNuts = 0,
    } = {}
  ) {
    clearTimers();
    activeCareerAnalyzer = false;
    activeSosCoach = false;
    activeOpeningSession = null;
    activeSparringSession = null;
    const progBefore = progressionEngine.getState();
    activeSession = {
      runner,
      isDailyWorkout,
      isWarmup: Boolean(isWarmup),
      isSosRetest: Boolean(isSosRetest),
      hintsDisabled: Boolean(hintsDisabled),
      warmupMeta: warmupMeta ? { ...warmupMeta } : null,
      bonusNuts: Math.max(0, Number(bonusNuts) || 0),
      xpBefore: progBefore.xp,
      stageBefore: progBefore.stage.id,
      sessionNutsEarned: 0,
      openingCompletedInSession: false,
      unlockedBadges: [],
      streakMilestone: null,
      stepRuntime: null,
    };
    initStepRuntime();
    render();
  }

  function startDailyWorkout() {
    const profile = profileStore.getState();
    const dueMistakes = mistakeQueue.getDueItems();
    const pools = getStarterDrillPools({ openingTier: profile.openingTier });
    const runner = createDailySession({
      dailyGoalId: profile.dailyGoalId,
      eloBand: profile.eloEstimate,
      mistakeQueue: dueMistakes,
      openingPool: pools.opening,
      drillPools: pools,
      now,
      random: Math.random,
      recentDrillIds,
    });
    const pickedIds = runner
      .getState()
      .items.filter((item) => !item.fromMistakeQueue && item.id)
      .map((item) => item.id);
    if (pickedIds.length > 0) {
      recentDrillIds = saveRecentDrillIds([...recentDrillIds, ...pickedIds]);
    }
    startSessionWithRunner(runner, { isDailyWorkout: true });
  }

  function startWarmupSession(modeOrOptions = undefined, extraOptions = {}) {
    let modeArg = null;
    let randomFn = Math.random;
    if (typeof modeOrOptions === 'string') {
      modeArg = modeOrOptions;
      if (extraOptions && typeof extraOptions.random === 'function') {
        randomFn = extraOptions.random;
      }
    } else if (modeOrOptions && typeof modeOrOptions === 'object') {
      modeArg = modeOrOptions.mode || null;
      if (typeof modeOrOptions.random === 'function') {
        randomFn = modeOrOptions.random;
      }
    }

    const resolvedMode =
      modeArg === 'deep' || modeArg === 'adaptive'
        ? modeArg
        : copilotState.warmupMode === 'deep'
          ? 'deep'
          : 'adaptive';
    if (resolvedMode !== copilotState.warmupMode) {
      updateCopilotState({ warmupMode: resolvedMode });
    }

    const profile = profileStore.getState();
    const phase1Drills = buildWarmupPhase1Drills(MVP_DRILLS, {
      openingTier: profile.openingTier,
      random: randomFn,
    });
    const runner = createDailySession({
      dailyGoalId: 'warmup',
      eloBand: profile.eloEstimate,
      customDrills: phase1Drills,
      now,
    });
    const pickedIds = phase1Drills.map((d) => d.id).filter(Boolean);
    if (pickedIds.length > 0) {
      recentDrillIds = saveRecentDrillIds([...recentDrillIds, ...pickedIds]);
    }
    startSessionWithRunner(runner, {
      isDailyWorkout: false,
      isWarmup: true,
      warmupMeta: {
        mode: resolvedMode,
        extendedToPhase2: false,
        random: randomFn,
        usedIds: [...pickedIds],
        pendingPhase2Banner: false,
      },
    });
    return activeSession;
  }

  function getChessComProp() {
    const profile = profileStore.getState();
    const snap = chessComState.snapshot;
    return {
      username: profile.chessComUsername || snap?.username || null,
      syncing: Boolean(chessComState.loading),
      loading: Boolean(chessComState.loading),
      errorCode: chessComState.errorCode || null,
      rapid: snap?.rapid ?? null,
      blitz: snap?.blitz ?? null,
      rapidPeak: snap?.rapidPeak ?? null,
      blitzPeak: snap?.blitzPeak ?? null,
      baselineRating: snap?.baselineRating ?? null,
      weeklyDelta: snap?.weeklyDelta ?? 0,
      eloGoal: snap?.eloGoal ?? null,
      scouting: snap?.scouting ?? null,
      recentGames: Array.isArray(snap?.recentGames) ? snap.recentGames : [],
      fetchedAt: snap?.fetchedAt ?? null,
      snapshot: snap || null,
      scanningBlunders: Boolean(chessComState.scanningBlunders),
      scanCurrent: chessComState.scanCurrent || 0,
      scanTotal: chessComState.scanTotal || 0,
      lastScanResult: chessComState.lastScanResult || null,
    };
  }

  function getChessComProgression() {
    const profile = profileStore.getState();
    return computeChessComProgression({
      snapshot: chessComState.snapshot,
      careerCache: careerAnalyzerState.cache,
      preferredFormat: profile.preferredEloFormat || 'auto',
    });
  }

  function getTopCoachPrescription(progression = getChessComProgression()) {
    const cache = careerAnalyzerState.cache;
    const progUser = progression?.username || sanitizeUsername(profileStore.getState().chessComUsername || '');
    const cacheUser = sanitizeUsername(cache?.username || '');
    const cacheMatches = Boolean(cache && (!progUser || !cacheUser || cacheUser === progUser));

    if (cacheMatches && cache.reports) {
      const formatKey = progression?.activeFormat;
      const candidateReports = [
        formatKey ? cache.reports[formatKey] : null,
        cache.reports.all,
      ].filter(Boolean);

      for (const rep of candidateReports) {
        const diags = Array.isArray(rep?.diagnostics) ? rep.diagnostics : [];
        const top = diags.find((d) => d && typeof d === 'object' && d.severity !== 'positive');
        if (top) {
          return {
            ruleId: top.ruleId || null,
            titleKey: top.titleKey,
            bodyKey: top.bodyKey,
            actionKey: top.actionKey,
            params: top.params && typeof top.params === 'object' ? { ...top.params } : {},
            severity: top.severity || 'medium',
            targetType: top.targetType || null,
            targetId: top.targetId || null,
            openingName: top.params?.openingName || null,
            winRate: top.params?.winPct ?? null,
          };
        }
      }
    }

    const topLeak = chessComState.snapshot?.scouting?.topLeak || null;
    if (topLeak && topLeak.openingName) {
      return {
        ruleId: 'scouting_top_leak',
        titleKey: 'coach.prescription_leak_title',
        bodyKey: 'coach.prescription_leak_body',
        actionKey: 'coach.prescription_cta',
        params: {
          opening: topLeak.openingName,
          winRate: topLeak.winRate,
        },
        severity: 'medium',
        targetType: topLeak.recommendedCourseId ? 'course' : 'tab',
        targetId: topLeak.recommendedCourseId || 'openings',
        openingName: topLeak.openingName,
        winRate: topLeak.winRate,
      };
    }

    return null;
  }

  function selectEloFormat(format) {
    profileStore.setPreferredEloFormat(format);
    render();
    return getChessComProgression();
  }

  function launchCoachPrescription(prescription = getTopCoachPrescription()) {
    sfxEngine.unlock();
    if (!prescription || typeof prescription !== 'object') {
      startDailyWorkout();
      return;
    }
    handleCareerTargetSelect({
      targetType: prescription.targetType,
      targetId: prescription.targetId,
    });
  }

  function getDefaultReviewSubTab() {
    const profile = profileStore.getState();
    const snap = chessComState.snapshot;
    const isLinked = Boolean(profile.chessComUsername || snap?.username);
    const hasRecentGames = Array.isArray(snap?.recentGames) && snap.recentGames.length > 0;
    if (isLinked && hasRecentGames) {
      return 'games';
    }
    if (mistakeQueue.getUnmasteredCount() > 0) {
      return 'blunders';
    }
    return 'games';
  }

  function getEffectiveReviewSubTab() {
    if (reviewSubTab === 'games' || reviewSubTab === 'blunders' || reviewSubTab === 'analyzer') {
      return reviewSubTab;
    }
    return getDefaultReviewSubTab();
  }

  function setReviewSubTab(subTab) {
    if (subTab !== 'games' && subTab !== 'blunders' && subTab !== 'analyzer') {
      return getEffectiveReviewSubTab();
    }
    reviewSubTab = subTab;
    activeCareerAnalyzer = false;
    render();
    return reviewSubTab;
  }

  function openGamesHub(subTab = null) {
    clearTimers();
    activeSession = null;
    activeOpeningSession = null;
    activeSparringSession = null;
    activeCourseOpeningId = null;
    activeSosCoach = false;
    activeCareerAnalyzer = false;
    if (subTab === 'games' || subTab === 'blunders' || subTab === 'analyzer') {
      reviewSubTab = subTab;
    } else {
      reviewSubTab = getDefaultReviewSubTab();
    }
    profileStore.setActiveTab('review');
    render();
    return reviewSubTab;
  }

  function scanSingleChessComGame(game) {
    if (!game || typeof game !== 'object') {
      return { ok: false, count: 0, blunders: [], error: 'invalid_game' };
    }
    const profile = profileStore.getState();
    const snap = chessComState.snapshot;
    const username = sanitizeUsername(
      profile.chessComUsername || snap?.username || game.white?.username || ''
    );
    if (!username) {
      return { ok: false, count: 0, blunders: [], error: 'no_username' };
    }

    const gameKey = typeof game.url === 'string' && game.url ? game.url : '__single__';
    scanningGameUrl = gameKey;
    render();

    const blunders = scanGamesForBlunders(username, [game], {
      maxGames: 1,
      maxBlunders: 3,
    });
    for (const blunder of blunders) {
      mistakeQueue.recordMistake(blunder);
    }

    if (typeof game.url === 'string' && game.url) {
      scanResultsByUrl[game.url] = { count: blunders.length };
    }
    scanningGameUrl = null;
    render();

    return { ok: true, count: blunders.length, blunders };
  }

  function sparChessComGame(game) {
    if (!game || typeof game !== 'object') return null;
    const profile = profileStore.getState();
    const snap = chessComState.snapshot;
    const user = sanitizeUsername(profile.chessComUsername || snap?.username || '');
    const whiteUser = sanitizeUsername(game.white?.username || '');
    const blackUser = sanitizeUsername(game.black?.username || '');
    const isBlack = Boolean(user && blackUser === user && whiteUser !== user);
    const playerSide = isBlack ? 'black' : 'white';
    const opponent = isBlack
      ? game.white?.username || 'Opponent'
      : game.black?.username || 'Opponent';

    const moves = extractPgnMoves(typeof game.pgn === 'string' ? game.pgn : '');
    const controller = createBoardController({ fen: INITIAL_FEN });
    const targetPly =
      moves.length > 0 ? Math.min(moves.length, Math.min(16, Math.max(2, moves.length - 2))) : 0;

    for (let i = 0; i < targetPly; i += 1) {
      const fen = controller.getFen();
      const parsed = sanToUci(fen, moves[i]);
      if (parsed) {
        const res = controller.makeMove(parsed);
        if (!res.ok) break;
      } else {
        const cleanTarget = moves[i].replace(/[+#!?]+$/g, '');
        const match = controller.getLegalMoves().find((m) => {
          const mSan = moveToSan(fen, m);
          return mSan && mSan.replace(/[+#!?]+$/g, '') === cleanTarget;
        });
        if (!match) break;
        const res = controller.makeMove(match);
        if (!res.ok) break;
      }
    }

    sfxEngine.unlock();
    return startSparringSession({
      fen: controller.getFen(),
      playerSide,
      level: 'squirrel_1050',
      titleKey: 'games_hub.spar_title',
      titleParams: { opponent },
    });
  }

  function terminateBlunderWorker() {
    if (activeBlunderWorker && typeof activeBlunderWorker.terminate === 'function') {
      try {
        activeBlunderWorker.terminate();
      } catch {
        // Ignore worker termination errors.
      }
    }
    activeBlunderWorker = null;
  }

  function terminateAnalyzerBlunderWorker() {
    if (
      activeAnalyzerBlunderWorker &&
      typeof activeAnalyzerBlunderWorker.terminate === 'function'
    ) {
      try {
        activeAnalyzerBlunderWorker.terminate();
      } catch {
        // Ignore worker termination errors.
      }
    }
    activeAnalyzerBlunderWorker = null;
  }

  function finalizeBlunderScanResults(blunders) {
    const list = Array.isArray(blunders) ? blunders : [];
    for (const blunder of list) {
      mistakeQueue.recordMistake(blunder);
    }
    chessComState = {
      ...chessComState,
      scanningBlunders: false,
      lastScanResult: { count: list.length },
    };
    render();
    return { ok: true, count: list.length, blunders: list };
  }

  async function scanChessComBlunders(options = {}) {
    const profile = profileStore.getState();
    const snap = chessComState.snapshot;
    const username = sanitizeUsername(
      options.username !== undefined && options.username !== null
        ? String(options.username)
        : profile.chessComUsername || snap?.username || ''
    );
    if (!username) {
      chessComState = {
        ...chessComState,
        scanningBlunders: false,
        lastScanResult: { count: 0 },
      };
      render();
      return { ok: false, count: 0, blunders: [], error: 'no_username' };
    }

    let games = Array.isArray(options.games)
      ? options.games
      : Array.isArray(snap?.recentGames)
        ? snap.recentGames
        : [];

    if (games.length === 0 && resolvedFetch && !options.skipSync) {
      await syncChessCom(username);
      const refreshed = chessComState.snapshot;
      games = Array.isArray(refreshed?.recentGames) ? refreshed.recentGames : [];
    }

    const scanOptions = {
      maxGames: options.maxGames ?? 8,
      maxBlunders: options.maxBlunders ?? 6,
      dropThresholdCp: options.dropThresholdCp ?? 260,
    };

    if (games.length === 0) {
      return finalizeBlunderScanResults([]);
    }

    terminateBlunderWorker();
    const initialTotal = Math.min(games.length, scanOptions.maxGames);
    chessComState = {
      ...chessComState,
      scanningBlunders: true,
      scanCurrent: 0,
      scanTotal: initialTotal,
      lastScanResult: null,
    };
    render();

    const runSyncFallback = () => {
      const blunders = scanGamesForBlunders(username, games, {
        ...scanOptions,
        onProgress: ({ current, total }) => {
          chessComState = {
            ...chessComState,
            scanningBlunders: true,
            scanCurrent: current,
            scanTotal: total,
          };
          render();
        },
      });
      return finalizeBlunderScanResults(blunders);
    };

    const WorkerCtor =
      options.WorkerCtor !== undefined
        ? options.WorkerCtor
        : typeof Worker === 'function'
          ? Worker
          : null;

    if (typeof WorkerCtor === 'function' && !options.forceSync) {
      return new Promise((resolve) => {
        let settled = false;
        let worker;
        try {
          worker = new WorkerCtor(new URL('./chess/blunderWorker.js', import.meta.url), {
            type: 'module',
          });
        } catch {
          resolve(runSyncFallback());
          return;
        }

        activeBlunderWorker = worker;

        worker.onmessage = (event) => {
          if (settled) return;
          const msg = event && event.data ? event.data : {};
          if (msg.type === 'progress') {
            chessComState = {
              ...chessComState,
              scanningBlunders: true,
              scanCurrent: Number(msg.current) || 0,
              scanTotal: Number(msg.total) || initialTotal,
            };
            render();
            return;
          }
          if (msg.type === 'done') {
            settled = true;
            terminateBlunderWorker();
            resolve(finalizeBlunderScanResults(msg.blunders));
            return;
          }
          if (msg.type === 'error') {
            settled = true;
            terminateBlunderWorker();
            resolve(runSyncFallback());
          }
        };

        worker.onerror = () => {
          if (settled) return;
          settled = true;
          terminateBlunderWorker();
          resolve(runSyncFallback());
        };

        try {
          worker.postMessage({ username, games, options: scanOptions });
        } catch {
          settled = true;
          terminateBlunderWorker();
          resolve(runSyncFallback());
        }
      });
    }

    return runSyncFallback();
  }

  async function syncChessCom(rawUsername) {
    const user = sanitizeUsername(
      rawUsername !== undefined && rawUsername !== null
        ? String(rawUsername)
        : profileStore.getState().chessComUsername || ''
    );
    if (!user) {
      chessComState = {
        ...chessComState,
        loading: false,
        errorCode: 'not_found',
      };
      render();
      return { ok: false, errorCode: 'not_found', snapshot: null, cached: false };
    }

    chessComState = {
      ...chessComState,
      loading: true,
      errorCode: null,
    };
    render();

    const res = await fetchChessComCompanion(user, {
      fetchFn: resolvedFetch,
      storage: resolvedStorage,
      now,
    });

    if (res.ok && res.snapshot) {
      profileStore.setChessComUsername(res.snapshot.username);
      const liveRating = res.snapshot.rapid ?? res.snapshot.blitz ?? null;
      if (typeof liveRating === 'number' && Number.isFinite(liveRating) && liveRating > 0) {
        profileStore.setEloEstimate(liveRating);
      }
      chessComState = {
        ...chessComState,
        loading: false,
        errorCode: null,
        snapshot: res.snapshot,
      };
    } else if (res.errorCode === 'not_found') {
      chessComState = {
        ...chessComState,
        loading: false,
        errorCode: 'not_found',
        snapshot: chessComState.snapshot,
      };
    } else {
      chessComState = {
        ...chessComState,
        loading: false,
        errorCode: res.errorCode || 'network',
        snapshot: res.snapshot || chessComState.snapshot,
      };
    }

    render();
    return res;
  }

  function unlinkChessCom() {
    terminateBlunderWorker();
    profileStore.setChessComUsername(null);
    clearChessComCache(resolvedStorage);
    chessComState = {
      loading: false,
      errorCode: null,
      snapshot: null,
      scanningBlunders: false,
      scanCurrent: 0,
      scanTotal: 0,
      lastScanResult: null,
    };
    scanningGameUrl = null;
    scanResultsByUrl = {};
    render();
  }

  function sliceLatestAnalyzerGames(username, games, filter, limit = 15) {
    const user = sanitizeUsername(username || '');
    if (!user || !Array.isArray(games) || games.length === 0) return [];
    const eligible = [];
    for (let i = 0; i < games.length; i += 1) {
      const g = games[i];
      if (!g || typeof g !== 'object') continue;
      if (typeof g.pgn !== 'string' || !g.pgn.trim()) continue;
      const tc = String(g.time_class || '').trim().toLowerCase();
      if (filter === 'blitz' && tc !== 'blitz') continue;
      if (filter === 'rapid' && tc !== 'rapid') continue;
      if (filter === 'all' && tc !== 'blitz' && tc !== 'rapid') continue;
      const wUser = sanitizeUsername(g.white?.username || '');
      const bUser = sanitizeUsername(g.black?.username || '');
      if (wUser !== user && bUser !== user) continue;
      eligible.push({ game: g, idx: i, endTime: Number(g.end_time) || 0 });
    }
    if (eligible.length === 0) return [];
    const hasTs = eligible.some((e) => e.endTime > 0);
    if (hasTs) {
      eligible.sort((a, b) => (b.endTime !== a.endTime ? b.endTime - a.endTime : b.idx - a.idx));
      return eligible.slice(0, limit).map((e) => e.game);
    }
    return eligible.slice(-limit).reverse().map((e) => e.game);
  }

  function resolveAnalyzerRatingContext(username, games = []) {
    const user = sanitizeUsername(username || '');
    const snap = chessComState.snapshot;
    const snapMatches =
      snap && (!snap.username || !user || sanitizeUsername(snap.username) === user);
    let rapidElo =
      snapMatches && Number(snap.rapid) > 0 && Number.isFinite(Number(snap.rapid))
        ? Math.round(Number(snap.rapid))
        : null;
    let blitzElo =
      snapMatches && Number(snap.blitz) > 0 && Number.isFinite(Number(snap.blitz))
        ? Math.round(Number(snap.blitz))
        : null;

    if ((!rapidElo || !blitzElo) && user && Array.isArray(games) && games.length > 0) {
      const sorted = [...games].sort(
        (a, b) => (Number(b?.end_time) || 0) - (Number(a?.end_time) || 0)
      );
      for (const g of sorted) {
        const tc = String(g?.time_class || '').trim().toLowerCase();
        if (tc !== 'rapid' && tc !== 'blitz') continue;
        const isW = sanitizeUsername(g?.white?.username || '') === user;
        const isB = sanitizeUsername(g?.black?.username || '') === user;
        if (!isW && !isB) continue;
        const rating = Number(isW ? g?.white?.rating : g?.black?.rating);
        if (!Number.isFinite(rating) || rating <= 0) continue;
        if (tc === 'rapid' && !rapidElo) rapidElo = Math.round(rating);
        if (tc === 'blitz' && !blitzElo) blitzElo = Math.round(rating);
        if (rapidElo && blitzElo) break;
      }
    }

    return { rapidElo, blitzElo };
  }

  function getAnalyzerGamesForCurrentFilter() {
    const filter = careerAnalyzerState.timeFilter;
    const byFilter = careerAnalyzerState.fetchedGamesByFilter || {};
    if (Array.isArray(byFilter[filter]) && byFilter[filter].length > 0) {
      return byFilter[filter];
    }
    if (Array.isArray(byFilter.all) && byFilter.all.length > 0) {
      return byFilter.all;
    }
    const snap = chessComState.snapshot;
    if (Array.isArray(snap?.recentGames) && snap.recentGames.length > 0) {
      return snap.recentGames.slice(0, 15);
    }
    return [];
  }

  function refreshCareerDiagnosticsWithBlunderSummary(summary) {
    const cache = careerAnalyzerState.cache;
    if (!cache || typeof cache !== 'object') return;
    const ratingContext =
      cache.ratingContext || resolveAnalyzerRatingContext(cache.username);
    const applyToReport = (rep) => {
      if (!rep || typeof rep !== 'object' || !(rep.gamesAnalyzed > 0)) return;
      rep.ratingContext = ratingContext;
      rep.blunderSummary = summary;
      rep.diagnostics = evaluateCoachDiagnostics(rep, {
        ratingContext,
        blunderSummary: summary,
      });
      rep.weeklyRoutine = buildWeeklyRoutine(rep.diagnostics);
    };

    for (const f of ['all', 'blitz', 'rapid']) {
      if (cache.reports && cache.reports[f]) {
        applyToReport(cache.reports[f]);
      }
      if (cache.progressions && cache.progressions[f] && cache.progressions[f].recentReport) {
        applyToReport(cache.progressions[f].recentReport);
      }
    }
    cache.blunderSummary = summary;
    saveCareerCache(cache, resolvedStorage);
  }

  function finalizeAnalyzerBlunderScan(blunders, totalScanned) {
    const list = Array.isArray(blunders) ? blunders : [];
    for (const blunder of list) {
      mistakeQueue.recordMistake(blunder);
    }
    const summary = summarizeBlunderScan(list);
    careerAnalyzerState = {
      ...careerAnalyzerState,
      blunderSummary: summary,
      scanningBlunders: false,
      scanProgress: {
        current: totalScanned,
        total: totalScanned,
      },
    };
    refreshCareerDiagnosticsWithBlunderSummary(summary);
    render();
    return { ok: true, count: list.length, blunders: list, summary };
  }

  async function scanCareerBlunders(options = {}) {
    const profile = profileStore.getState();
    const cache = careerAnalyzerState.cache;
    const username = sanitizeUsername(
      options.username !== undefined && options.username !== null
        ? String(options.username)
        : cache?.username || profile.chessComUsername || careerAnalyzerState.username || ''
    );
    if (!username) {
      careerAnalyzerState = {
        ...careerAnalyzerState,
        scanningBlunders: false,
      };
      render();
      return {
        ok: false,
        count: 0,
        blunders: [],
        summary: { total: 0, missedMates: 0, hangingPieces: 0, tacticalDrops: 0 },
        error: 'no_username',
      };
    }

    const sourceGames = Array.isArray(options.games)
      ? options.games
      : getAnalyzerGamesForCurrentFilter();
    const scanOptions = {
      maxGames: Math.min(15, Math.max(1, Math.trunc(Number(options.maxGames) || 15))),
      maxBlunders: Math.max(1, Math.trunc(Number(options.maxBlunders) || 10)),
      dropThresholdCp: Math.max(50, Number(options.dropThresholdCp) || 260),
    };

    if (sourceGames.length === 0) {
      return finalizeAnalyzerBlunderScan([], 0);
    }

    terminateAnalyzerBlunderWorker();
    const initialTotal = Math.min(sourceGames.length, scanOptions.maxGames);
    careerAnalyzerState = {
      ...careerAnalyzerState,
      scanningBlunders: true,
      scanProgress: { current: 0, total: initialTotal },
    };
    render();

    const runSyncFallback = () => {
      let lastTotal = initialTotal;
      const blunders = scanGamesForBlunders(username, sourceGames, {
        ...scanOptions,
        onProgress: ({ current, total }) => {
          lastTotal = total;
          careerAnalyzerState = {
            ...careerAnalyzerState,
            scanningBlunders: true,
            scanProgress: { current, total },
          };
          render();
        },
      });
      return finalizeAnalyzerBlunderScan(blunders, lastTotal);
    };

    const WorkerCtor =
      options.WorkerCtor !== undefined
        ? options.WorkerCtor
        : typeof Worker === 'function'
          ? Worker
          : null;

    if (typeof WorkerCtor === 'function' && !options.forceSync) {
      return new Promise((resolve) => {
        let settled = false;
        let lastTotal = initialTotal;
        let worker;
        try {
          worker = new WorkerCtor(new URL('./chess/blunderWorker.js', import.meta.url), {
            type: 'module',
          });
        } catch {
          resolve(runSyncFallback());
          return;
        }

        activeAnalyzerBlunderWorker = worker;

        worker.onmessage = (event) => {
          if (settled) return;
          const msg = event && event.data ? event.data : {};
          if (msg.type === 'progress') {
            lastTotal = Number(msg.total) || initialTotal;
            careerAnalyzerState = {
              ...careerAnalyzerState,
              scanningBlunders: true,
              scanProgress: {
                current: Number(msg.current) || 0,
                total: lastTotal,
              },
            };
            render();
            return;
          }
          if (msg.type === 'done') {
            settled = true;
            terminateAnalyzerBlunderWorker();
            resolve(finalizeAnalyzerBlunderScan(msg.blunders, lastTotal));
            return;
          }
          if (msg.type === 'error') {
            settled = true;
            terminateAnalyzerBlunderWorker();
            resolve(runSyncFallback());
          }
        };

        worker.onerror = () => {
          if (settled) return;
          settled = true;
          terminateAnalyzerBlunderWorker();
          resolve(runSyncFallback());
        };

        try {
          worker.postMessage({ username, games: sourceGames, options: scanOptions });
        } catch {
          settled = true;
          terminateAnalyzerBlunderWorker();
          resolve(runSyncFallback());
        }
      });
    }

    return runSyncFallback();
  }

  function getCareerAnalyzerState() {
    const profile = profileStore.getState();
    const cache = careerAnalyzerState.cache || null;
    const timeFilter = careerAnalyzerState.timeFilter;
    const scopeFilter = careerAnalyzerState.scopeFilter === 'last20' ? 'last20' : 'full';
    const fullReport =
      cache && cache.reports && cache.reports[timeFilter]
        ? cache.reports[timeFilter]
        : null;
    const currentProgression =
      cache && cache.progressions && cache.progressions[timeFilter]
        ? cache.progressions[timeFilter]
        : null;
    const activeReport =
      scopeFilter === 'last20' && currentProgression?.recentReport
        ? currentProgression.recentReport
        : fullReport;
    const scannableGames = getAnalyzerGamesForCurrentFilter();
    const isAnalyzerOpen = Boolean(
      activeCareerAnalyzer ||
        (profile.activeTab === 'review' &&
          reviewSubTab === 'analyzer' &&
          !activeSession &&
          !activeOpeningSession &&
          !activeSparringSession &&
          !activeSosCoach)
    );
    return {
      open: isAnalyzerOpen,
      username: profile.chessComUsername || careerAnalyzerState.username || '',
      timeFilter,
      scopeFilter,
      loading: Boolean(careerAnalyzerState.loading),
      progress: { ...careerAnalyzerState.progress },
      errorCode: careerAnalyzerState.errorCode || null,
      cache,
      report: activeReport,
      fullReport,
      reports: cache?.reports || null,
      progression: currentProgression,
      progressions: cache?.progressions || null,
      blunderSummary: careerAnalyzerState.blunderSummary || cache?.blunderSummary || null,
      scanningBlunders: Boolean(careerAnalyzerState.scanningBlunders),
      scanProgress: { ...careerAnalyzerState.scanProgress },
      fetchedGamesCount: scannableGames.length,
      canScanBlunders: scannableGames.length > 0,
      archivesFetched: cache?.archivesFetched ?? 0,
      totalArchives: cache?.totalArchives ?? 0,
      totalGamesFetched: cache?.totalGamesFetched ?? 0,
      fetchedAt: cache?.fetchedAt ?? null,
    };
  }

  function openCareerAnalyzer() {
    clearTimers();
    activeSession = null;
    activeOpeningSession = null;
    activeSparringSession = null;
    activeCourseOpeningId = null;
    activeSosCoach = false;
    activeCareerAnalyzer = false;
    reviewSubTab = 'analyzer';
    const savedUser = profileStore.getState().chessComUsername;
    if (savedUser) {
      careerAnalyzerState = {
        ...careerAnalyzerState,
        username: savedUser,
      };
    }
    profileStore.setActiveTab('review');
    render();
    return getCareerAnalyzerState();
  }

  function closeCareerAnalyzer() {
    activeCareerAnalyzer = false;
    if (reviewSubTab === 'analyzer') {
      reviewSubTab = getDefaultReviewSubTab();
    }
    render();
  }

  function setCareerTimeFilter(filter) {
    const normalized = filter === 'blitz' || filter === 'rapid' ? filter : 'all';
    careerAnalyzerState = {
      ...careerAnalyzerState,
      timeFilter: normalized,
    };
    render();
    return getCareerAnalyzerState();
  }

  function setCareerScopeFilter(scope) {
    const normalized = scope === 'last20' ? 'last20' : 'full';
    careerAnalyzerState = {
      ...careerAnalyzerState,
      scopeFilter: normalized,
    };
    render();
    return getCareerAnalyzerState();
  }

  async function analyzeCareerHistory(rawUsername, { maxArchives = 12 } = {}) {
    const fallbackUser =
      profileStore.getState().chessComUsername || careerAnalyzerState.username || '';
    const raw =
      rawUsername !== undefined && rawUsername !== null && String(rawUsername).trim()
        ? String(rawUsername)
        : fallbackUser;
    const user = sanitizeUsername(raw);
    if (!user) {
      careerAnalyzerState = {
        ...careerAnalyzerState,
        loading: false,
        errorCode: 'not_found',
      };
      render();
      return { ok: false, errorCode: 'not_found', cache: careerAnalyzerState.cache, report: null };
    }

    careerAnalyzerState = {
      ...careerAnalyzerState,
      username: raw.trim() || user,
      loading: true,
      errorCode: null,
      progress: { current: 0, total: 0 },
    };
    render();

    const res = await fetchFullChessComHistory(user, {
      maxArchives,
      fetchFn: resolvedFetch,
      onProgress: ({ current, total }) => {
        careerAnalyzerState = {
          ...careerAnalyzerState,
          loading: true,
          progress: { current, total },
        };
        render();
      },
    });

    if (!res.ok) {
      careerAnalyzerState = {
        ...careerAnalyzerState,
        loading: false,
        errorCode: res.errorCode || 'network',
      };
      render();
      return {
        ok: false,
        errorCode: res.errorCode || 'network',
        cache: careerAnalyzerState.cache,
        report: careerAnalyzerState.cache?.reports?.[careerAnalyzerState.timeFilter] || null,
      };
    }

    const nowRaw = now();
    const nowMs = nowRaw instanceof Date ? nowRaw.getTime() : Number(nowRaw) || Date.now();
    const fetchedAt = new Date(nowMs).toISOString();
    const rawGames = Array.isArray(res.games) ? res.games : [];

    const ratingContext = resolveAnalyzerRatingContext(res.username, rawGames);
    const sameCachedUser =
      careerAnalyzerState.cache &&
      sanitizeUsername(careerAnalyzerState.cache.username || '') === res.username;
    const activeBlunderSummary = sameCachedUser ? careerAnalyzerState.blunderSummary : null;

    const fetchedGamesByFilter = {
      all: sliceLatestAnalyzerGames(res.username, rawGames, 'all', 15),
      blitz: sliceLatestAnalyzerGames(res.username, rawGames, 'blitz', 15),
      rapid: sliceLatestAnalyzerGames(res.username, rawGames, 'rapid', 15),
    };

    const compiled = {
      username: res.username,
      fetchedAt,
      archivesFetched: res.archivesFetched,
      totalArchives: res.totalArchives,
      totalGamesFetched: rawGames.length,
      ratingContext,
      blunderSummary: activeBlunderSummary,
      reports: {
        all: analyzeCareerGames(res.username, rawGames, {
          timeFilter: 'all',
          ratingContext,
          blunderSummary: activeBlunderSummary,
        }),
        blitz: analyzeCareerGames(res.username, rawGames, {
          timeFilter: 'blitz',
          ratingContext,
          blunderSummary: activeBlunderSummary,
        }),
        rapid: analyzeCareerGames(res.username, rawGames, {
          timeFilter: 'rapid',
          ratingContext,
          blunderSummary: activeBlunderSummary,
        }),
      },
      progressions: {
        all: analyzeLast20Progression(res.username, rawGames, {
          timeFilter: 'all',
          ratingContext,
          blunderSummary: activeBlunderSummary,
        }),
        blitz: analyzeLast20Progression(res.username, rawGames, {
          timeFilter: 'blitz',
          ratingContext,
          blunderSummary: activeBlunderSummary,
        }),
        rapid: analyzeLast20Progression(res.username, rawGames, {
          timeFilter: 'rapid',
          ratingContext,
          blunderSummary: activeBlunderSummary,
        }),
      },
    };

    saveCareerCache(compiled, resolvedStorage);
    profileStore.setChessComUsername(res.username);

    careerAnalyzerState = {
      ...careerAnalyzerState,
      username: res.username,
      loading: false,
      errorCode: null,
      progress: { current: res.archivesFetched, total: res.archivesFetched },
      cache: compiled,
      fetchedGamesByFilter,
      blunderSummary: activeBlunderSummary,
      scanningBlunders: false,
      scanProgress: { current: 0, total: 0 },
    };
    render();

    const currentState = getCareerAnalyzerState();
    return {
      ok: true,
      errorCode: null,
      cache: compiled,
      report: currentState.report || compiled.reports.all,
      progression: currentState.progression || compiled.progressions.all,
    };
  }

  function handleCareerTargetSelect(target = {}) {
    const targetType = target?.targetType || null;
    const targetId = target?.targetId || null;
    sfxEngine.unlock();
    clearTimers();
    activeCareerAnalyzer = false;
    activeSosCoach = false;
    activeSession = null;
    activeOpeningSession = null;
    activeSparringSession = null;

    if (targetType === 'tab') {
      activeCourseOpeningId = null;
      const nextTab = targetId || 'openings';
      if (nextTab === 'review') {
        reviewSubTab = 'blunders';
      }
      profileStore.setActiveTab(nextTab);
      render();
      return;
    }

    if (targetType === 'sparring') {
      if (reviewSubTab === 'analyzer') {
        reviewSubTab = null;
      }
      startSparringSession({ fen: INITIAL_FEN, playerSide: 'white', level: 'squirrel_1050' });
      return;
    }

    if (targetType === 'track' && targetId) {
      if (reviewSubTab === 'analyzer') {
        reviewSubTab = null;
      }
      startTrackSession(targetId);
      return;
    }

    if (targetId && resolveCourseOpeningById(targetId)) {
      activeCourseOpeningId = targetId;
      profileStore.setLastCourseId(targetId);
      profileStore.setActiveTab(isTrainCourseId(targetId) ? 'train' : 'openings');
      render();
      return;
    }

    if (targetId) {
      startTrackSession(targetId);
      return;
    }

    render();
  }

  function trainScoutLeak(courseId) {
    sfxEngine.unlock();
    clearTimers();
    activeCareerAnalyzer = false;
    activeSosCoach = false;
    activeSession = null;
    activeOpeningSession = null;
    activeSparringSession = null;
    if (courseId && resolveCourseOpeningById(courseId)) {
      activeCourseOpeningId = courseId;
      profileStore.setLastCourseId(courseId);
      profileStore.setActiveTab(isTrainCourseId(courseId) ? 'train' : 'openings');
      render();
      return;
    }
    activeCourseOpeningId = null;
    profileStore.setActiveTab('openings');
    render();
  }

  function resolveCourseOpeningById(openingId) {
    if (openingId === CAPABLANCA_COURSE_OPENING.id) {
      return CAPABLANCA_COURSE_OPENING;
    }
    if (openingId === TACTICS_CALCULATION_COURSE.id) {
      return TACTICS_CALCULATION_COURSE;
    }
    if (openingId === MIDDLEGAME_LAB_COURSE.id) {
      return MIDDLEGAME_LAB_COURSE;
    }
    return getOpeningById(openingId);
  }

  function resolveLastCourse(courseId) {
    if (!courseId) return null;
    const opening = resolveCourseOpeningById(courseId);
    if (!opening) return null;
    const course = getOpeningCourse(opening);
    const completedSet = new Set(openingProgressStore.getCompletedNodes(opening.id));
    let totalNodes = 0;
    let completedNodes = 0;
    for (const ch of course?.chapters || []) {
      for (const st of ch?.studies || []) {
        for (const n of st?.nodes || []) {
          if (n && n.id) {
            totalNodes += 1;
            if (completedSet.has(n.id)) completedNodes += 1;
          }
        }
      }
    }
    const progressPct = totalNodes > 0 ? Math.round((completedNodes / totalNodes) * 100) : 0;
    return {
      id: opening.id,
      titleKey: opening.titleKey,
      progressPct,
    };
  }

  function handleSwUpdateReady() {
    if (activeSession || activeOpeningSession || activeSparringSession) {
      pendingSwReload = true;
      return { deferred: true };
    }
    if (win && win.location && typeof win.location.reload === 'function') {
      pendingSwReload = false;
      win.location.reload();
      return { deferred: false, reloaded: true };
    }
    return { deferred: false, reloaded: false };
  }

  function flushPendingSwReloadIfIdle() {
    if (!pendingSwReload) return false;
    if (activeSession || activeOpeningSession || activeSparringSession || activeVictoryModal) return false;
    pendingSwReload = false;
    if (win && win.location && typeof win.location.reload === 'function') {
      win.location.reload();
      return true;
    }
    return false;
  }

  function resolveCourseLineById(openingId, lineId) {
    if (openingId === CAPABLANCA_COURSE_OPENING.id) {
      const line = CAPABLANCA_COURSE_OPENING.lines.find((item) => item.id === lineId) || null;
      return line ? { opening: CAPABLANCA_COURSE_OPENING, line } : null;
    }
    if (openingId === TACTICS_CALCULATION_COURSE.id) {
      const line = TACTICS_CALCULATION_COURSE.lines.find((item) => item.id === lineId) || null;
      return line ? { opening: TACTICS_CALCULATION_COURSE, line } : null;
    }
    if (openingId === MIDDLEGAME_LAB_COURSE.id) {
      const line = MIDDLEGAME_LAB_COURSE.lines.find((item) => item.id === lineId) || null;
      return line ? { opening: MIDDLEGAME_LAB_COURSE, line } : null;
    }
    return getLineById(openingId, lineId);
  }

  function startTrackSession(trackId) {
    if (trackId === 'career_analyzer') {
      openCareerAnalyzer();
      return;
    }
    if (trackId === 'sparring_bot') {
      startSparringSession({ fen: INITIAL_FEN, playerSide: 'white', level: 'squirrel_1050' });
      return;
    }
    if (isTrainCourseId(trackId)) {
      clearTimers();
      activeCareerAnalyzer = false;
      activeSession = null;
      activeOpeningSession = null;
      activeSparringSession = null;
      activeCourseOpeningId = trackId;
      profileStore.setLastCourseId(trackId);
      profileStore.setActiveTab('train');
      render();
      return;
    }
    const profile = profileStore.getState();
    const drills = getDrillsByTrack(trackId, { openingTier: profile.openingTier });
    const list = drills.length > 0 ? drills : [MVP_DRILLS[0]];
    const runner = createCustomDrillSession(list, {
      dailyGoalId: profile.dailyGoalId,
    });
    startSessionWithRunner(runner, { isDailyWorkout: false });
  }

  function tWithFallback(key, fallback, params) {
    const val = i18n.t(key, params);
    return val && val !== key ? val : fallback;
  }

  function startBlindOpeningQuiz({ random = Math.random } = {}) {
    const profile = profileStore.getState();
    const drills = buildBlindOpeningQuizDrills({
      openingTier: profile.openingTier,
      count: 6,
      random,
    });
    const list = drills.length > 0 ? drills : [MVP_DRILLS[0]];
    const runner = createCustomDrillSession(list, {
      dailyGoalId: 'regular',
    });
    startSessionWithRunner(runner, { isDailyWorkout: false, bonusNuts: 35 });
    return activeSession;
  }

  function getSparringDisplayState(session) {
    const snapshots = Array.isArray(session.snapshots) ? session.snapshots : [];
    const maxPly = Math.max(0, snapshots.length - 1);
    const viewPly = Math.max(0, Math.min(Number(session.viewPly ?? maxPly) || 0, maxPly));
    const snap = snapshots[viewPly] || {
      fen: session.fen,
      lastMove: session.lastMove,
      evalCp: 0,
    };
    const isScrubbing = viewPly < maxPly;
    const material = computeMaterialSummary(snap.fen, session.playerSide);
    const checkSquare = findKingCheckSquare(snap.fen);
    return {
      displayFen: snap.fen,
      displayLastMove: snap.lastMove || null,
      evalCp: typeof snap.evalCp === 'number' ? snap.evalCp : 0,
      viewPly,
      maxPly,
      isScrubbing,
      checkSquare,
      capturedByPlayer: material.capturedByPlayer,
      capturedByBot: material.capturedByBot,
      materialDiff: material.materialDiff,
    };
  }

  function getSparringActiveTurn(session) {
    if (!session || session.gameOver) return null;
    try {
      const pos = parseFen(session.fen);
      const playerColor = session.playerSide === 'black' ? 'b' : 'w';
      return pos.turn === playerColor ? 'player' : 'bot';
    } catch {
      return session.botThinking ? 'bot' : 'player';
    }
  }

  function tickSparringClock(session = activeSparringSession) {
    if (
      !session ||
      activeSparringSession !== session ||
      session.gameOver ||
      session.clockPreset === 'off'
    ) {
      clearSparringClock(session);
      return null;
    }

    const activeTurn = getSparringActiveTurn(session);
    if (activeTurn === 'player') {
      session.playerTimeMs = Math.max(0, (Number(session.playerTimeMs) || 0) - 1000);
      if (session.playerTimeMs <= 0) {
        clearSparringClock(session);
        clearPendingAnimations();
        session.gameOver = 'loss';
        session.botThinking = false;
        session.coachState = 'shocked';
        session.coachMessage = tWithFallback(
          'sparring.loss_timeout',
          'Time is up! Practice fast C.C.T. scans and try again!'
        );
        sfxEngine.playBlunder();
        triggerHaptic([24, 40, 32]);
        syncSparringView(session);
        return 'loss_timeout';
      }
    } else if (activeTurn === 'bot') {
      session.botTimeMs = Math.max(0, (Number(session.botTimeMs) || 0) - 1000);
      if (session.botTimeMs <= 0) {
        clearSparringClock(session);
        clearPendingAnimations();
        session.gameOver = 'win';
        session.botThinking = false;
        session.coachState = 'happy';
        session.coachMessage = tWithFallback(
          'sparring.win_timeout',
          'Time! The bot flagged — you win! +40 🌰'
        );
        progressionEngine.recordSessionComplete({ flawless: false, bonusNuts: 10 });
        sfxEngine.playSessionComplete();
        triggerHaptic([20, 30, 45]);
        syncSparringView(session);
        return 'win_timeout';
      }
    }

    syncSparringView(session);
    return 'tick';
  }

  function startSparringClock(session) {
    clearSparringClock(session);
    if (!session || session.gameOver || session.clockPreset === 'off') {
      return;
    }
    if (win && typeof win.setInterval === 'function') {
      session.clockIntervalId = win.setInterval(() => {
        tickSparringClock(session);
      }, 1000);
    }
  }

  function handleSparringClockPresetChange(session, nextPreset) {
    if (!session || activeSparringSession !== session) return 'off';
    const normalized = normalizeClockPreset(nextPreset);
    const presetCfg = SPARRING_CLOCK_PRESETS[normalized];
    clearSparringClock(session);
    session.clockPreset = normalized;
    session.playerTimeMs = presetCfg.baseMs;
    session.botTimeMs = presetCfg.baseMs;
    if (normalized !== 'off' && !session.gameOver) {
      startSparringClock(session);
    }
    syncSparringView(session);
    return normalized;
  }

  function startSparringSession({
    fen = INITIAL_FEN,
    playerSide = 'white',
    level = 'squirrel_1050',
    clockPreset = 'off',
    titleKey = null,
    titleParams = null,
    returnToCourseId = null,
  } = {}) {
    clearTimers();
    activeCareerAnalyzer = false;
    activeSosCoach = false;
    activeSession = null;
    activeOpeningSession = null;

    const resolvedLevel = SPARRING_LEVELS.includes(level) ? level : 'squirrel_1050';
    const resolvedSide = playerSide === 'black' || playerSide === 'b' ? 'black' : 'white';
    const resolvedClockPreset = normalizeClockPreset(clockPreset);
    const clockCfg = SPARRING_CLOCK_PRESETS[resolvedClockPreset];
    const playerColor = resolvedSide === 'black' ? 'b' : 'w';
    const startFen = typeof fen === 'string' && fen.trim() ? fen : INITIAL_FEN;
    const pos = parseFen(startFen);
    const initialEvalCp = evaluatePosition(pos);

    const session = {
      startFen,
      fen: startFen,
      history: [],
      moveHistorySan: [],
      snapshots: [{ fen: startFen, lastMove: null, evalCp: initialEvalCp }],
      viewPly: 0,
      showEvalBar: false,
      playerSide: resolvedSide,
      level: resolvedLevel,
      clockPreset: resolvedClockPreset,
      playerTimeMs: clockCfg.baseMs,
      botTimeMs: clockCfg.baseMs,
      clockIntervalId: null,
      moveCount: 0,
      gameOver: null,
      botThinking: false,
      selectedSquare: null,
      legalTargets: [],
      lastMove: null,
      animateLastMove: false,
      arrows: [],
      highlights: [],
      titleKey: titleKey || 'sparring.title',
      titleParams: titleParams && typeof titleParams === 'object' ? { ...titleParams } : null,
      returnToCourseId,
      coachState: 'idle',
      coachMessage: tWithFallback(
        'sparring.your_turn',
        'Time to spar! Check Checks, Captures & Threats before every move.'
      ),
      boardComponent: null,
      coachBarComponent: null,
      controlsComponent: null,
      moveBadgeEl: null,
    };
    activeSparringSession = session;

    render();
    startSparringClock(session);

    // If the starting tabiya has the bot to move, schedule its reply automatically
    if (!isCheckmate(pos) && !isStalemate(pos) && pos.turn !== playerColor) {
      scheduleBotSparringMove(session);
    }

    return session;
  }

  function handleSparringScrubPly(session, targetPly) {
    if (!session || activeSparringSession !== session) return null;
    const maxPly = Math.max(0, (session.snapshots?.length || 1) - 1);
    const nextPly = Math.max(0, Math.min(Math.trunc(Number(targetPly) || 0), maxPly));
    session.viewPly = nextPly;
    session.selectedSquare = null;
    session.legalTargets = [];
    session.arrows = [];
    session.animateLastMove = false;
    syncSparringView(session);
    return nextPly;
  }

  function handleSparringToggleEvalBar(session) {
    if (!session || activeSparringSession !== session) return false;
    session.showEvalBar = !session.showEvalBar;
    syncSparringView(session);
    return session.showEvalBar;
  }

  function handleSparringHint(session) {
    if (!session || activeSparringSession !== session) return null;
    if (session.gameOver || session.botThinking) return null;
    const maxPly = Math.max(0, (session.snapshots?.length || 1) - 1);
    session.viewPly = maxPly;
    const best = pickBotMove(session.fen, 'oak_1350', { random: () => 0.5 });
    if (!best) return null;
    const san = moveToSan(session.fen, best) || best.uci;
    session.arrows = [{ from: best.from, to: best.to, type: 'best' }];
    session.coachState = 'thinking';
    session.coachMessage = tWithFallback(
      'sparring.hint_msg',
      `Coach hint: try ${san}!`,
      { move: san }
    );
    syncSparringView(session);
    return { ...best, san };
  }

  function syncSparringView(session) {
    if (!session || activeSparringSession !== session) return;
    if (!isComponentMounted(session.boardComponent)) {
      render();
      return;
    }

    const profile = profileStore.getState();
    const disp = getSparringDisplayState(session);

    session.boardComponent.update({
      fen: disp.displayFen,
      orientation: session.playerSide,
      selectedSquare: disp.isScrubbing ? null : session.selectedSquare,
      lastMove: disp.displayLastMove,
      animateLastMove: !disp.isScrubbing && Boolean(session.animateLastMove),
      legalTargets: disp.isScrubbing ? [] : session.legalTargets,
      arrows: mapArrowsForBoard(disp.isScrubbing ? [] : session.arrows),
      highlights: disp.isScrubbing ? [] : session.highlights,
      checkSquare: disp.checkSquare,
      disabled: Boolean(session.gameOver) || session.botThinking || disp.isScrubbing,
      allowPreselect: Boolean(session.botThinking && !session.gameOver && !disp.isScrubbing),
    });

    if (session.coachBarComponent && typeof session.coachBarComponent.update === 'function') {
      session.coachBarComponent.update({
        state: session.coachState,
        message: session.coachMessage,
        ttsEnabled: profile.settings.voiceEnabled,
        equippedFrame: progressionEngine.getState().equippedFrame,
      });
    }

    if (session.controlsComponent && typeof session.controlsComponent.update === 'function') {
      session.controlsComponent.update({
        level: session.level,
        levels: SPARRING_LEVELS,
        playerSide: session.playerSide,
        clockPreset: session.clockPreset,
        playerTimeMs: session.playerTimeMs,
        botTimeMs: session.botTimeMs,
        activeTurn: getSparringActiveTurn(session),
        canTakeback: session.history.length > 0 && !session.botThinking,
        moveCount: session.moveCount,
        moveHistorySan: [...session.moveHistorySan],
        viewPly: disp.viewPly,
        totalPlies: disp.maxPly,
        isScrubbing: disp.isScrubbing,
        showEvalBar: Boolean(session.showEvalBar),
        evalCp: disp.evalCp,
        capturedByPlayer: disp.capturedByPlayer,
        capturedByBot: disp.capturedByBot,
        materialDiff: disp.materialDiff,
        gameOver: session.gameOver,
        disabled: session.botThinking,
      });
    }

    if (session.moveBadgeEl) {
      session.moveBadgeEl.textContent = tWithFallback(
        'sparring.moves_count',
        `Move ${session.moveCount}`,
        { count: session.moveCount }
      );
    }
  }

  function executeBotSparringMove(session) {
    if (!session || activeSparringSession !== session || session.gameOver) return;
    const fenBeforeBot = session.fen;
    const botMove = pickBotMove(fenBeforeBot, session.level);
    session.botThinking = false;

    if (!botMove) {
      clearSparringClock(session);
      const pos = parseFen(fenBeforeBot);
      if (isCheckmate(pos)) {
        session.gameOver = 'win';
        session.coachState = 'happy';
        session.coachMessage = tWithFallback('sparring.win_checkmate', 'Checkmate! You crushed the bot! +40 🌰');
        progressionEngine.recordSessionComplete({ flawless: false, bonusNuts: 10 });
        sfxEngine.playSessionComplete();
        triggerHaptic([20, 30, 45]);
      } else {
        session.gameOver = 'draw';
        session.coachState = 'thinking';
        session.coachMessage = tWithFallback('sparring.draw_stalemate', 'Stalemate! A hard-fought draw! +15 🌰');
        progressionEngine.recordDrillReward({ firstTry: true, allCctScanned: true, mode: 'cct' });
        sfxEngine.playMove();
      }
      syncSparringView(session);
      return;
    }

    const botSan = moveToSan(fenBeforeBot, botMove) || botMove.uci;
    const controller = createBoardController({ fen: fenBeforeBot });
    const botRes = controller.makeMove(botMove);
    if (!botRes.ok) {
      syncSparringView(session);
      return;
    }

    const botLastMove = { from: botRes.move.from, to: botRes.move.to };
    const botEvalCp = typeof botMove.evalCp === 'number' ? botMove.evalCp : evaluatePosition(botRes.fen);
    session.moveHistorySan.push(botSan);
    session.snapshots.push({ fen: botRes.fen, lastMove: botLastMove, evalCp: botEvalCp });
    session.viewPly = session.snapshots.length - 1;
    session.fen = botRes.fen;
    session.lastMove = botLastMove;
    session.animateLastMove = true;
    session.selectedSquare = null;
    session.legalTargets = [];
    session.arrows = [];

    if (botRes.isCheckmate) {
      clearSparringClock(session);
      session.gameOver = 'loss';
      session.coachState = 'shocked';
      session.coachMessage = tWithFallback(
        'sparring.loss_checkmate',
        'Checkmate! Hit Takeback or New Game to strike back!'
      );
      sfxEngine.playBlunder();
      triggerHaptic([24, 40, 32]);
    } else if (botRes.isStalemate) {
      clearSparringClock(session);
      session.gameOver = 'draw';
      session.coachState = 'thinking';
      session.coachMessage = tWithFallback('sparring.draw_stalemate', 'Stalemate! A hard-fought draw! +15 🌰');
      progressionEngine.recordDrillReward({ firstTry: true, allCctScanned: true, mode: 'cct' });
      sfxEngine.playMove();
    } else {
      const incMs = SPARRING_CLOCK_PRESETS[session.clockPreset]?.incMs || 0;
      if (incMs > 0) {
        session.botTimeMs = (Number(session.botTimeMs) || 0) + incMs;
      }
      if (botRes.isCheck) {
        sfxEngine.playCheck();
      } else if (botRes.isCapture) {
        sfxEngine.playCapture();
      } else {
        sfxEngine.playMove();
      }
    }

    syncSparringView(session);
    session.animateLastMove = false;
  }

  function scheduleBotSparringMove(session) {
    if (!session || activeSparringSession !== session || session.gameOver) return;
    session.botThinking = true;
    syncSparringView(session);

    if (win && typeof win.setTimeout === 'function') {
      scheduleAnim(() => {
        if (activeSparringSession !== session) return;
        executeBotSparringMove(session);
      }, 340);
    } else {
      executeBotSparringMove(session);
    }
  }

  function handleSparringTakeback(session) {
    if (!session || activeSparringSession !== session) return;
    if (session.history.length === 0) return;
    clearPendingAnimations();
    const prev = session.history.pop();
    const snapLen = Math.max(1, Number(prev.snapshotLength) || 1);
    session.snapshots = session.snapshots.slice(0, snapLen);
    session.moveHistorySan = session.moveHistorySan.slice(0, Math.max(0, snapLen - 1));
    session.viewPly = session.snapshots.length - 1;
    session.fen = prev.fen;
    session.lastMove = prev.lastMove || null;
    session.moveCount = Math.max(0, session.moveCount - 1);
    session.gameOver = null;
    session.botThinking = false;
    session.selectedSquare = null;
    session.legalTargets = [];
    session.arrows = [];
    session.highlights = [];
    session.animateLastMove = false;
    session.coachState = 'thinking';
    session.coachMessage = tWithFallback(
      'sparring.takeback_msg',
      'Takeback! Scan Checks, Captures & Threats and try a stronger move.'
    );
    sfxEngine.playMove();
    syncSparringView(session);
  }

  function handleSparringPlayerMove({ from, to, promotion }) {
    if (!activeSparringSession || activeSparringSession.gameOver || activeSparringSession.botThinking) {
      return { ok: false };
    }
    const session = activeSparringSession;
    const maxPly = Math.max(0, (session.snapshots?.length || 1) - 1);
    if (session.viewPly < maxPly) {
      return { ok: false };
    }
    const fenBefore = session.fen;
    const prevLastMove = session.lastMove ? { ...session.lastMove } : null;
    const prevSnapshotLength = session.snapshots.length;
    const playerSan = moveToSan(fenBefore, { from, to, promotion });
    const controller = createBoardController({ fen: fenBefore });
    const moveRes = controller.makeMove({ from, to, promotion });

    if (!moveRes.ok) {
      session.selectedSquare = null;
      session.legalTargets = [];
      syncSparringView(session);
      return { ok: false };
    }

    const playerLastMove = { from: moveRes.move.from, to: moveRes.move.to };
    const evalAfterPlayer = evaluatePosition(moveRes.fen);
    session.history.push({
      fen: fenBefore,
      lastMove: prevLastMove,
      snapshotLength: prevSnapshotLength,
    });
    session.moveHistorySan.push(playerSan || moveRes.move.uci);
    session.snapshots.push({
      fen: moveRes.fen,
      lastMove: playerLastMove,
      evalCp: evalAfterPlayer,
    });
    session.viewPly = session.snapshots.length - 1;
    session.fen = moveRes.fen;
    session.lastMove = playerLastMove;
    session.moveCount += 1;
    session.selectedSquare = null;
    session.legalTargets = [];
    session.arrows = [];
    session.animateLastMove = true;

    if (moveRes.isCheckmate) {
      clearSparringClock(session);
      session.gameOver = 'win';
      session.highlights = [{ square: to, type: 'brilliant' }];
      session.coachState = 'happy';
      session.coachMessage = tWithFallback('sparring.win_checkmate', 'Checkmate! You won! +40 🌰');
      progressionEngine.recordSessionComplete({ flawless: false, bonusNuts: 10 });
      sfxEngine.playSessionComplete();
      triggerHaptic([20, 30, 45]);
      syncSparringView(session);
      session.animateLastMove = false;
      return { ok: true, gameOver: 'win' };
    }

    if (moveRes.isStalemate) {
      clearSparringClock(session);
      session.gameOver = 'draw';
      session.highlights = [];
      session.coachState = 'thinking';
      session.coachMessage = tWithFallback('sparring.draw_stalemate', 'Stalemate! Draw game! +15 🌰');
      progressionEngine.recordDrillReward({ firstTry: true, allCctScanned: true, mode: 'cct' });
      sfxEngine.playMove();
      syncSparringView(session);
      session.animateLastMove = false;
      return { ok: true, gameOver: 'draw' };
    }

    const incMs = SPARRING_CLOCK_PRESETS[session.clockPreset]?.incMs || 0;
    if (incMs > 0) {
      session.playerTimeMs = (Number(session.playerTimeMs) || 0) + incMs;
    }

    const delta = evaluatePlayerMoveDelta(fenBefore, moveRes.fen, session.playerSide);
    if (delta.isBlunder) {
      session.coachState = 'shocked';
      session.coachMessage = tWithFallback(
        'sparring.blunder_warn',
        'Whoa! Watch out — that move drops material! Try Takeback to spot why.',
        { drop: delta.dropCp }
      );
      session.highlights = [{ square: to, type: 'blunder' }];
      sfxEngine.playBlunder();
      triggerHaptic([24, 40, 32]);
    } else {
      session.coachState = 'happy';
      session.coachMessage = tWithFallback(
        'sparring.good_move',
        'Solid move! Stay alert for the bot reply.'
      );
      session.highlights = [];
      if (moveRes.isCheck) {
        sfxEngine.playCheck();
      } else if (moveRes.isCapture) {
        sfxEngine.playCapture();
      } else {
        sfxEngine.playMove();
      }
      triggerHaptic(18);
    }

    syncSparringView(session);
    session.animateLastMove = false;

    scheduleBotSparringMove(session);
    return { ok: true, delta };
  }

  function renderActiveSparringView() {
    renderBottomNav(false);
    if (!activeSparringSession || !doc) return;

    const session = activeSparringSession;
    const profile = profileStore.getState();

    const shell = doc.createElement('section');
    shell.className = 'cn-drill-view cn-sparring-view';
    mainViewEl.appendChild(shell);

    const headerSlot = doc.createElement('div');
    headerSlot.className = 'cn-opening-line-meta cn-sparring-header';
    const coachSlot = doc.createElement('div');
    const boardSlot = doc.createElement('div');
    boardSlot.className = 'cn-drill-board-wrap';
    const controlsSlot = doc.createElement('div');
    controlsSlot.className = 'cn-drill-controls cn-sparring-controls-slot';

    shell.appendChild(headerSlot);
    shell.appendChild(coachSlot);
    shell.appendChild(boardSlot);
    shell.appendChild(controlsSlot);

    const hasSparringControls = typeof Components.createSparringControls === 'function';
    session.moveBadgeEl = null;

    if (!hasSparringControls) {
      const backBtn = doc.createElement('button');
      backBtn.type = 'button';
      backBtn.className = 'cn-btn cn-btn--secondary cn-sparring-back-btn';
      backBtn.textContent = `← ${tWithFallback('sparring.back', 'Back')}`;
      backBtn.addEventListener('click', () => {
        clearSparringClock(session);
        clearPendingAnimations();
        const returnCourse = session.returnToCourseId;
        activeSparringSession = null;
        if (returnCourse) {
          activeCourseOpeningId = returnCourse;
          profileStore.setActiveTab(isTrainCourseId(returnCourse) ? 'train' : 'openings');
        }
        render();
      });

      const titleEl = doc.createElement('span');
      titleEl.className = 'cn-opening-line-meta__title';
      titleEl.textContent = tWithFallback(session.titleKey, 'Sparring Bot', session.titleParams || {});

      const moveBadge = doc.createElement('span');
      moveBadge.className = 'cn-opening-line-meta__step';
      moveBadge.textContent = tWithFallback(
        'sparring.moves_count',
        `Move ${session.moveCount}`,
        { count: session.moveCount }
      );
      session.moveBadgeEl = moveBadge;

      headerSlot.appendChild(backBtn);
      headerSlot.appendChild(titleEl);
      headerSlot.appendChild(moveBadge);
    }

    const coachBar = Components.createMascotCoachBar({
      container: coachSlot,
      t: i18n.t,
      state: session.coachState,
      message: session.coachMessage,
      ttsEnabled: profile.settings.voiceEnabled,
      equippedFrame: progressionEngine.getState().equippedFrame,
      assetBasePath: resolvedAssetBase,
    });
    session.coachBarComponent = coachBar;
    currentMainComponents.push(coachBar);

    const disp = getSparringDisplayState(session);

    const board = Components.createChessBoard({
      container: boardSlot,
      t: i18n.t,
      fen: disp.displayFen,
      orientation: session.playerSide,
      boardTheme: profile.settings.boardTheme,
      selectedSquare: disp.isScrubbing ? null : session.selectedSquare,
      lastMove: disp.displayLastMove,
      animateLastMove: !disp.isScrubbing && Boolean(session.animateLastMove),
      legalTargets: disp.isScrubbing ? [] : session.legalTargets,
      arrows: mapArrowsForBoard(disp.isScrubbing ? [] : session.arrows),
      cctBadges: [],
      highlights: disp.isScrubbing ? [] : session.highlights,
      checkSquare: disp.checkSquare,
      disabled: Boolean(session.gameOver) || session.botThinking || disp.isScrubbing,
      allowPreselect: Boolean(session.botThinking && !session.gameOver && !disp.isScrubbing),
      allowFreeMove: false,
      assetBasePath: resolvedAssetBase,
      onSquareSelect: (square) => {
        const currentDisp = getSparringDisplayState(session);
        if (session.gameOver || session.botThinking || currentDisp.isScrubbing) return;
        session.selectedSquare = square;
        if (square) {
          const ctrl = createBoardController({ fen: session.fen });
          const moves = ctrl.getLegalMoves(square);
          session.legalTargets = moves.map((m) => ({
            square: m.to,
            isCapture: m.isCapture,
            isPromotion: m.isPromotion,
          }));
        } else {
          session.legalTargets = [];
        }
        board.update({
          selectedSquare: session.selectedSquare,
          legalTargets: session.legalTargets,
        });
      },
      onMove: ({ from, to, promotion }) => {
        const currentDisp = getSparringDisplayState(session);
        if (session.gameOver || session.botThinking || currentDisp.isScrubbing) return;
        handleSparringPlayerMove({ from, to, promotion });
      },
    });
    session.boardComponent = board;
    activeBoardComponent = board;
    currentMainComponents.push(board);

    const onLevelChange = (nextLevel) => {
      if (!SPARRING_LEVELS.includes(nextLevel)) return;
      session.level = nextLevel;
      syncSparringView(session);
    };
    const onSideChange = (nextSide) => {
      const normalized = nextSide === 'black' || nextSide === 'b' ? 'black' : 'white';
      startSparringSession({
        fen: session.startFen,
        playerSide: normalized,
        level: session.level,
        clockPreset: session.clockPreset,
        titleKey: session.titleKey,
        titleParams: session.titleParams,
        returnToCourseId: session.returnToCourseId,
      });
    };
    const onTakeback = () => {
      handleSparringTakeback(session);
    };
    const onNewGame = () => {
      startSparringSession({
        fen: session.startFen,
        playerSide: session.playerSide,
        level: session.level,
        clockPreset: session.clockPreset,
        titleKey: session.titleKey,
        titleParams: session.titleParams,
        returnToCourseId: session.returnToCourseId,
      });
    };
    const onBack = () => {
      clearSparringClock(session);
      clearPendingAnimations();
      const returnCourse = session.returnToCourseId;
      activeSparringSession = null;
      if (returnCourse) {
        activeCourseOpeningId = returnCourse;
        profileStore.setActiveTab(isTrainCourseId(returnCourse) ? 'train' : 'openings');
      }
      render();
    };
    const onScrubPly = (ply) => handleSparringScrubPly(session, ply);
    const onToggleEvalBar = () => handleSparringToggleEvalBar(session);
    const onHint = () => handleSparringHint(session);
    const onClockPresetChange = (preset) => handleSparringClockPresetChange(session, preset);

    if (hasSparringControls) {
      const controls = Components.createSparringControls({
        topContainer: headerSlot,
        bottomContainer: controlsSlot,
        t: i18n.t,
        level: session.level,
        levels: SPARRING_LEVELS,
        playerSide: session.playerSide,
        clockPreset: session.clockPreset,
        playerTimeMs: session.playerTimeMs,
        botTimeMs: session.botTimeMs,
        activeTurn: getSparringActiveTurn(session),
        canTakeback: session.history.length > 0 && !session.botThinking,
        moveCount: session.moveCount,
        moveHistorySan: [...session.moveHistorySan],
        viewPly: disp.viewPly,
        totalPlies: disp.maxPly,
        isScrubbing: disp.isScrubbing,
        showEvalBar: Boolean(session.showEvalBar),
        evalCp: disp.evalCp,
        capturedByPlayer: disp.capturedByPlayer,
        capturedByBot: disp.capturedByBot,
        materialDiff: disp.materialDiff,
        gameOver: session.gameOver,
        disabled: session.botThinking,
        onLevelChange,
        onSideChange,
        onTakeback,
        onNewGame,
        onBack,
        onScrubPly,
        onToggleEvalBar,
        onHint,
        onClockPresetChange,
      });
      session.controlsComponent = controls;
      currentMainComponents.push(controls);
    } else {
      // Clean fallback toolbar if SparringControls component is not yet registered
      const takebackBtn = doc.createElement('button');
      takebackBtn.type = 'button';
      takebackBtn.className = 'cn-btn cn-btn--secondary cn-drill-btn';
      takebackBtn.textContent = tWithFallback('sparring.takeback', 'Takeback');
      takebackBtn.disabled = session.history.length === 0 || session.botThinking;
      takebackBtn.addEventListener('click', onTakeback);

      const newGameBtn = doc.createElement('button');
      newGameBtn.type = 'button';
      newGameBtn.className = 'cn-btn cn-btn--primary cn-drill-btn';
      newGameBtn.textContent = tWithFallback('sparring.new_game', 'New Game');
      newGameBtn.addEventListener('click', onNewGame);

      controlsSlot.appendChild(takebackBtn);
      controlsSlot.appendChild(newGameBtn);

      const fallbackComp = {
        update(nextProps = {}) {
          takebackBtn.disabled = !nextProps.canTakeback;
        },
        destroy() {
          controlsSlot.replaceChildren();
        },
      };
      session.controlsComponent = fallbackComp;
      currentMainComponents.push(fallbackComp);
    }
  }

  function startRevengeSession(singleItemOrId = null) {
    const singleItemId =
      typeof singleItemOrId === 'string'
        ? singleItemOrId
        : singleItemOrId && typeof singleItemOrId === 'object'
          ? singleItemOrId.id
          : null;
    const items = mistakeQueue.getUnmasteredItems();
    const selected = singleItemId
      ? items.filter((item) => item.id === singleItemId)
      : items.slice(0, 5);
    if (selected.length === 0) {
      profileStore.setActiveTab('train');
      render();
      return;
    }
    const hydratedDrills = selected.map((entry) => {
      const starter = getDrillById(entry.drillId);
      return starter ? { ...starter, ...entry } : entry;
    });
    const runner = createCustomDrillSession(hydratedDrills, { isRevenge: true });
    startSessionWithRunner(runner, { isDailyWorkout: false });
  }

  function startFirstGuidedDrill() {
    const firstDrill = getDrillById('cct_back_rank_mate') || MVP_DRILLS[0];
    const runner = createCustomDrillSession([firstDrill], { isFirstGuided: true });
    startSessionWithRunner(runner, { isFirstGuided: true, isDailyWorkout: false });
  }

  function formatOpeningPrompt(mode, promptKey) {
    const prompt = promptKey ? i18n.t(promptKey) : '';
    if (mode === 'learn') {
      const banner = i18n.t('openings.course.mode_learn_banner');
      return banner && prompt ? `${banner} ${prompt}` : banner || prompt;
    }
    return prompt;
  }

  function startOpeningLine(
    openingId,
    lineId = null,
    { mode = 'drill', nodeId = null, hasChest = false } = {}
  ) {
    const opening = resolveCourseOpeningById(openingId);
    if (!opening || !Array.isArray(opening.lines) || opening.lines.length === 0) {
      return null;
    }
    profileStore.setLastCourseId(opening.id);
    let line = null;
    if (lineId) {
      line = resolveCourseLineById(openingId, lineId)?.line || null;
    }
    if (!line) {
      line =
        opening.lines.find((item) => !openingProgressStore.isLineMastered(opening.id, item.id)) ||
        opening.lines[0];
    }

    clearTimers();
    activeCareerAnalyzer = false;
    activeSosCoach = false;
    activeSession = null;
    activeSparringSession = null;
    const runner = createOpeningLineRunner({ opening, line, mode });
    const progBefore = progressionEngine.getState();
    const initialState = runner.getState();
    const resolvedMode = initialState.mode;
    const leadingSteps = initialState.leadingOpponentSteps || [];
    const shouldAnimateLeading =
      leadingSteps.length > 0 && Boolean(win && typeof win.setTimeout === 'function');

    const session = {
      opening,
      line,
      mode: resolvedMode,
      nodeId,
      hasChest: Boolean(hasChest),
      runner,
      xpBefore: progBefore.xp,
      stageBefore: progBefore.stage.id,
      sessionNutsEarned: 0,
      unlockedBadges: [],
      streakMilestone: null,
      selectedSquare: null,
      legalTargets: [],
      arrows: [],
      highlights: [],
      coachState: 'idle',
      coachMessage: initialState.currentStep
        ? formatOpeningPrompt(resolvedMode, initialState.currentStep.promptKey)
        : '',
      stepHadBlunder: false,
      blunderCount: 0,
      lineDone: initialState.completed,
      animating: shouldAnimateLeading,
      displayFen: shouldAnimateLeading ? initialState.initialPreFen : initialState.fen,
      displayLastMove: shouldAnimateLeading ? null : initialState.lastMove,
      animateLastMove: false,
      boardComponent: null,
      coachBarComponent: null,
      hudComponent: null,
      stepBadgeEl: null,
      hintBtnEl: null,
    };
    activeOpeningSession = session;

    render();

    if (shouldAnimateLeading) {
      leadingSteps.forEach((step, idx) => {
        const delay = 280 + idx * 320;
        const isLast = idx === leadingSteps.length - 1;
        scheduleAnim(() => {
          if (activeOpeningSession !== session) return;
          session.displayFen = step.fenAfter;
          session.displayLastMove = { from: step.from, to: step.to };
          session.animateLastMove = true;
          if (isLast) {
            session.animating = false;
          }
          if (step.isCapture) {
            sfxEngine.playCapture();
          } else {
            sfxEngine.playMove();
          }
          syncOpeningLineView(session);
          session.animateLastMove = false;
        }, delay);
      });
    }

    return activeOpeningSession;
  }

  function finishOpeningLineSession() {
    if (!activeOpeningSession) return;
    clearPendingAnimations();
    const completed = activeOpeningSession;
    activeOpeningSession = null;

    if (completed.nodeId) {
      openingProgressStore.markNodeCompleted(completed.opening.id, completed.nodeId, {
        lineId: completed.line.id,
        nodeType: completed.mode,
      });
    }
    if (completed.mode !== 'learn') {
      openingProgressStore.markLineMastered(completed.opening.id, completed.line.id);
    }

    const flawless = completed.blunderCount === 0;
    const totalSteps = Math.max(1, completed.runner.getState().totalPlayerSteps);
    const accuracyPct = Math.max(
      0,
      Math.round(((totalSteps - Math.min(totalSteps, completed.blunderCount)) / totalSteps) * 100)
    );

    const chestBonusNuts = completed.hasChest ? 40 : 0;
    const sessionReward = progressionEngine.recordSessionComplete({
      flawless,
      openingChapterCompleted: true,
      piecesSaved: 0,
      bonusNuts: chestBonusNuts,
      courseId: completed.opening.id,
    });
    recordSessionProgressRewards(completed, sessionReward);

    const milestoneBonusNuts = completed.streakMilestone ? completed.streakMilestone.rewardNuts : 0;
    const totalNutsShown =
      completed.sessionNutsEarned + sessionReward.nutsDelta + milestoneBonusNuts;
    const progAfter = sessionReward.state;
    const stageBeforeObj = getStageForXp(completed.xpBefore);
    const stageAfterObj = progAfter.stage;
    const leveledUp = stageAfterObj.order > stageBeforeObj.order;

    if (leveledUp) {
      sfxEngine.playLevelUp();
    } else {
      sfxEngine.playSessionComplete();
    }
    triggerHaptic([20, 30, 45]);

    const firstClaimable = progAfter.quests.find((q) => q.claimable) || null;
    const openingIdForBonus = completed.opening.id;

    // Resolve the immediate next course node (learn -> drill -> quiz -> next study)
    const course = getOpeningCourse(completed.opening);
    const completedNodesSet = new Set(openingProgressStore.getCompletedNodes(completed.opening.id));
    const orderedNodes = [];
    for (const ch of course?.chapters || []) {
      for (const st of ch?.studies || []) {
        for (const n of st?.nodes || []) {
          if (n && n.id) orderedNodes.push(n);
        }
      }
    }
    let nextCourseNode = null;
    if (completed.nodeId) {
      const idx = orderedNodes.findIndex((n) => n.id === completed.nodeId);
      if (idx >= 0 && idx + 1 < orderedNodes.length) {
        nextCourseNode = orderedNodes[idx + 1];
      }
    }
    if (!nextCourseNode) {
      nextCourseNode = orderedNodes.find((n) => !completedNodesSet.has(n.id)) || null;
    }

    activeVictoryModal = {
      open: true,
      isFlawless: flawless,
      accuracyPct,
      nutsEarned: totalNutsShown,
      streak: progAfter.streakCurrent,
      xpBefore: completed.xpBefore,
      xpAfter: progAfter.xp,
      xpStageMin: stageAfterObj.minXp,
      xpNextStage: stageAfterObj.nextXp || Math.max(stageAfterObj.minXp + 1, progAfter.xp),
      stageBefore: completed.stageBefore,
      stageAfter: stageAfterObj.id,
      openingIdForBonus,
      nextCourseNode,
      returnToOpeningCourseId: completed.opening.id,
      returnToTab: isTrainCourseId(completed.opening.id) ? 'train' : 'openings',
      unlockedBadges: Array.isArray(completed.unlockedBadges) ? [...completed.unlockedBadges] : [],
      streakMilestone: completed.streakMilestone || null,
      claimableQuest: firstClaimable
        ? {
            id: firstClaimable.id,
            titleKey: firstClaimable.titleKey,
            reward: firstClaimable.rewardNuts,
            claimed: firstClaimable.claimed,
          }
        : null,
    };

    render();
  }

  function finishActiveSession(summary) {
    clearTimers();
    const completedSession = activeSession;
    activeSession = null;

    if (completedSession && completedSession.isDailyWorkout) {
      dailyCompletedToday = true;
    }

    const sessionReward = progressionEngine.recordSessionComplete({
      flawless: Boolean(summary && summary.flawless),
      openingChapterCompleted: Boolean(completedSession && completedSession.openingCompletedInSession),
      piecesSaved: 0, // Individual steps already credited piecesSaved into Blunder Jar
      bonusNuts: (completedSession && completedSession.bonusNuts) || 0,
    });
    recordSessionProgressRewards(completedSession, sessionReward);

    const milestoneBonusNuts =
      completedSession && completedSession.streakMilestone
        ? completedSession.streakMilestone.rewardNuts
        : 0;
    const totalNutsShown =
      (completedSession ? completedSession.sessionNutsEarned : 0) +
      sessionReward.nutsDelta +
      milestoneBonusNuts;
    const progAfter = sessionReward.state;
    const xpBefore = completedSession ? completedSession.xpBefore : sessionReward.xpBefore;
    const stageBeforeId = completedSession ? completedSession.stageBefore : sessionReward.stageBefore.id;
    const stageBeforeObj = getStageForXp(xpBefore);
    const stageAfterObj = progAfter.stage;
    const leveledUp = stageAfterObj.order > stageBeforeObj.order;

    if (leveledUp) {
      sfxEngine.playLevelUp();
    } else {
      sfxEngine.playSessionComplete();
    }
    triggerHaptic([20, 30, 45]);

    const firstClaimable = progAfter.quests.find((q) => q.claimable) || null;
    const sessionResults =
      completedSession &&
      completedSession.runner &&
      typeof completedSession.runner.getResults === 'function'
        ? completedSession.runner.getResults()
        : summary && Array.isArray(summary.results)
          ? summary.results
          : [];

    let readiness = null;
    if (completedSession && completedSession.isWarmup) {
      const tiltState = getLiveTiltState();
      readiness = evaluateWarmupFinal(sessionResults, {
        extendedToPhase2: Boolean(completedSession.warmupMeta?.extendedToPhase2),
        mode: completedSession.warmupMeta?.mode || 'adaptive',
        tiltState,
      });
      updateCopilotState({
        lastVerdict: readiness.verdict,
        lastVerdictAt: getNowMs(),
      });
    } else if (completedSession && completedSession.isSosRetest) {
      const retestEval = evaluateSosRetest(sessionResults);
      const nowMs = getNowMs();
      if (retestEval.passed) {
        updateCopilotState({
          lastVerdict: 'green',
          lastVerdictAt: nowMs,
          retestLockedUntil: null,
        });
      } else {
        updateCopilotState({
          lastVerdict: 'red',
          lastVerdictAt: nowMs,
          retestLockedUntil: nowMs + RETEST_LOCK_MS,
        });
      }
      readiness = {
        verdict: retestEval.verdict,
        score: retestEval.passed ? 95 : Math.round((retestEval.cleanCount / 3) * 50),
        avgSec: retestEval.avgSec,
        cleanCount: retestEval.cleanCount,
        total: retestEval.total,
        extendedToPhase2: false,
        upgradedInPhase2: false,
        tiltVeto: false,
        isSosRetest: true,
        retestPassed: retestEval.passed,
        retestLockedUntil: retestEval.passed ? null : nowMs + RETEST_LOCK_MS,
        recentLosses45m: getLiveTiltState().recentLosses45m,
      };
    }

    activeVictoryModal = {
      open: true,
      isWarmup: Boolean(completedSession && (completedSession.isWarmup || completedSession.isSosRetest)),
      isSosRetest: Boolean(completedSession && completedSession.isSosRetest),
      readiness,
      isFlawless: Boolean(summary && summary.flawless),
      accuracyPct: summary ? summary.accuracy : 100,
      nutsEarned: totalNutsShown,
      streak: progAfter.streakCurrent,
      xpBefore,
      xpAfter: progAfter.xp,
      xpStageMin: stageAfterObj.minXp,
      xpNextStage: stageAfterObj.nextXp || Math.max(stageAfterObj.minXp + 1, progAfter.xp),
      stageBefore: stageBeforeId,
      stageAfter: stageAfterObj.id,
      unlockedBadges:
        completedSession && Array.isArray(completedSession.unlockedBadges)
          ? [...completedSession.unlockedBadges]
          : [],
      streakMilestone: completedSession ? completedSession.streakMilestone || null : null,
      claimableQuest: firstClaimable
        ? {
            id: firstClaimable.id,
            titleKey: firstClaimable.titleKey,
            reward: firstClaimable.rewardNuts,
            claimed: firstClaimable.claimed,
          }
        : null,
    };

    render();
  }

  function advanceActiveStep(overrideStepResult = undefined) {
    if (!activeSession) return;
    const stepResult =
      overrideStepResult !== undefined
        ? overrideStepResult
        : activeSession.stepRuntime?.stepResult;
    if (!stepResult) return;

    const { state, summary } = activeSession.runner.recordStepResult(stepResult);

    // Adaptive 6 -> 10 Phase 1 -> Phase 2 check
    if (
      activeSession.isWarmup &&
      activeSession.warmupMeta &&
      !activeSession.warmupMeta.extendedToPhase2 &&
      state.completedCount === 6
    ) {
      const tiltState = getLiveTiltState();
      const resultsSoFar =
        typeof activeSession.runner.getResults === 'function'
          ? activeSession.runner.getResults()
          : summary?.results || [];
      const p1Eval = evaluateWarmupPhase1(resultsSoFar, {
        mode: activeSession.warmupMeta.mode,
        tiltState,
      });

      if (p1Eval.action === 'extend_phase2' && typeof activeSession.runner.appendSteps === 'function') {
        const profile = profileStore.getState();
        const phase2Drills = buildWarmupPhase2Drills(
          MVP_DRILLS,
          resultsSoFar,
          activeSession.warmupMeta.usedIds,
          {
            openingTier: profile.openingTier,
            random: activeSession.warmupMeta.random,
          }
        );
        if (phase2Drills.length > 0) {
          activeSession.runner.appendSteps(phase2Drills);
          activeSession.warmupMeta.extendedToPhase2 = true;
          activeSession.warmupMeta.usedIds.push(...phase2Drills.map((d) => d.id));
          activeSession.warmupMeta.pendingPhase2Banner = true;
          initStepRuntime();
          render();
          return;
        }
      }
    }

    if (summary) {
      finishActiveSession(summary);
      return;
    }
    initStepRuntime();
    render();
  }

  function renderSettingsDrawer() {
    if (!drawerLayerEl || !Components.createSettingsDrawer) return;
    const profile = profileStore.getState();
    const prog = progressionEngine.getState();
    const unlockedBoards = getUnlockedBoardThemes(prog.ownedItems, unlockAll);

    const drawerProps = {
      t: i18n.t,
      open: settingsOpen,
      locale: i18n.getLocale(),
      colorMode: profile.settings.themeMode,
      boardTheme: profile.settings.boardTheme,
      unlockedBoards,
      openingTier: profile.openingTier,
      sfxEnabled: profile.settings.sfxEnabled,
      voiceEnabled: profile.settings.voiceEnabled,
      unlockAll,
      syncConfig: gistSync.getConfig(),
      syncStatus: gistSync.getStatus(),
      onSyncConfigChange: (partial) => {
        gistSync.updateConfig(partial);
        renderSettingsDrawer();
      },
      onSyncNow: () => {
        gistSync.syncNow().catch(() => {});
      },
      onClose: () => {
        settingsOpen = false;
        renderSettingsDrawer();
      },
      onLocaleChange: (nextLocale) => {
        i18n.setLocale(nextLocale);
      },
      onOpeningTierChange: (tier) => {
        profileStore.setOpeningTier(tier);
        render();
      },
      onColorModeChange: (mode) => {
        profileStore.setThemeMode(mode);
        syncTheme();
        render();
      },
      onBoardThemeChange: (boardTheme) => {
        profileStore.setBoardTheme(boardTheme);
        syncTheme();
        render();
      },
      onSfxToggle: (enabled) => {
        profileStore.setSfxEnabled(enabled);
        sfxEngine.setEnabled(enabled);
        if (enabled) sfxEngine.playMove();
        renderSettingsDrawer();
      },
      onVoiceToggle: (enabled) => {
        profileStore.setVoiceEnabled(enabled);
        renderSettingsDrawer();
      },
      onUnlockAllToggle: (enabled) => {
        unlockAll = Boolean(enabled);
        renderSettingsDrawer();
      },
      onExportBackup: () => {
        const json = exportBackupJson();
        downloadBackupFile(json);
        return json;
      },
      onImportBackup: (rawText) => importBackupJson(rawText),
    };

    if (!settingsDrawerComponent) {
      settingsDrawerComponent = Components.createSettingsDrawer({
        container: drawerLayerEl,
        ...drawerProps,
      });
    } else {
      settingsDrawerComponent.update(drawerProps);
    }
  }

  function renderVictoryModal() {
    if (!modalLayerEl || !Components.createSessionCompleteModal) return;

    if (!activeVictoryModal || !activeVictoryModal.open) {
      if (victoryModalComponent) {
        victoryModalComponent.destroy();
        victoryModalComponent = null;
      }
      modalLayerEl.replaceChildren();
      return;
    }

    const modalProps = {
      t: i18n.t,
      ...activeVictoryModal,
      assetBasePath: resolvedAssetBase,
      onClaimQuest: (questId) => {
        const res = progressionEngine.claimQuest(questId);
        if (res.ok) {
          sfxEngine.playBrilliant();
          if (activeVictoryModal && activeVictoryModal.claimableQuest?.id === questId) {
            activeVictoryModal.claimableQuest.claimed = true;
            activeVictoryModal.nutsEarned += res.rewardNuts;
          }
          render();
        }
      },
      onHome: () => {
        const courseId = activeVictoryModal && activeVictoryModal.returnToOpeningCourseId;
        const returnTab = (activeVictoryModal && activeVictoryModal.returnToTab) || 'openings';
        activeVictoryModal = null;
        if (courseId) {
          activeCourseOpeningId = courseId;
          profileStore.setActiveTab(returnTab);
        } else {
          profileStore.setActiveTab('today');
        }
        render();
      },
      onBonus: () => {
        const openingIdForBonus = activeVictoryModal && activeVictoryModal.openingIdForBonus;
        const nextNode = activeVictoryModal && activeVictoryModal.nextCourseNode;
        activeVictoryModal = null;
        if (openingIdForBonus && nextNode) {
          activeCourseOpeningId = openingIdForBonus;
          startOpeningLine(openingIdForBonus, nextNode.lineId, {
            mode: nextNode.type,
            nodeId: nextNode.id,
            hasChest: Boolean(nextNode.hasChest),
          });
        } else if (openingIdForBonus) {
          activeCourseOpeningId = openingIdForBonus;
          startOpeningLine(openingIdForBonus);
        } else {
          startDailyWorkout();
        }
      },
      onSparSafe: () => {
        activeVictoryModal = null;
        sfxEngine.unlock();
        startSparringSession({ fen: INITIAL_FEN, playerSide: 'white', level: 'squirrel_1050' });
      },
      onFixBlunder: () => {
        activeVictoryModal = null;
        sfxEngine.unlock();
        const unmastered = mistakeQueue.getUnmasteredItems();
        if (unmastered.length > 0) {
          startRevengeSession(unmastered[0].id);
        } else {
          startTrackSession('blunder_radar');
        }
      },
      onOpenSosCoach: () => {
        activeVictoryModal = null;
        sfxEngine.unlock();
        openSosCoach();
      },
      onClose: () => {
        const courseId = activeVictoryModal && activeVictoryModal.returnToOpeningCourseId;
        const returnTab = (activeVictoryModal && activeVictoryModal.returnToTab) || 'openings';
        activeVictoryModal = null;
        if (courseId) {
          activeCourseOpeningId = courseId;
          profileStore.setActiveTab(returnTab);
        }
        render();
      },
    };

    if (!victoryModalComponent) {
      victoryModalComponent = Components.createSessionCompleteModal({
        container: modalLayerEl,
        ...modalProps,
      });
    } else {
      victoryModalComponent.update(modalProps);
    }
  }

  function renderBottomNav(visible) {
    if (!bottomNavEl || !Components.createBottomTabBar) return;
    bottomNavEl.hidden = !visible;
    if (!visible) return;

    const props = {
      t: i18n.t,
      activeTab: profileStore.getState().activeTab,
      reviewCount: mistakeQueue.getUnmasteredCount(),
      onTabChange: (tabId) => {
        clearPendingAnimations();
        clearSosCooldownTimer();
        activeCareerAnalyzer = false;
        activeSosCoach = false;
        if (
          (tabId !== 'openings' && !isTrainCourseId(activeCourseOpeningId)) ||
          (tabId !== 'train' && isTrainCourseId(activeCourseOpeningId))
        ) {
          activeCourseOpeningId = null;
        }
        profileStore.setActiveTab(tabId);
        render();
      },
    };

    if (!bottomTabComponent) {
      bottomTabComponent = Components.createBottomTabBar({
        container: bottomNavEl,
        ...props,
      });
    } else {
      bottomTabComponent.update(props);
    }
  }

  function renderOnboardingView() {
    renderBottomNav(false);
    const profile = profileStore.getState();
    const onboarding = Components.createOnboardingFlow({
      container: mainViewEl,
      t: i18n.t,
      locale: i18n.getLocale(),
      initialDailyGoalId: profile.dailyGoalId,
      assetBasePath: resolvedAssetBase,
      onLocaleChange: (nextLocale) => {
        i18n.setLocale(nextLocale);
      },
      onSkip: () => {
        profileStore.skipOnboarding();
        profileStore.setActiveTab('today');
        render();
      },
      onComplete: ({ skillBand, dailyGoalId }) => {
        profileStore.completeOnboarding({ skillBand, dailyGoalId });
        startFirstGuidedDrill();
      },
    });
    currentMainComponents.push(onboarding);
  }

  function computeContextualCoachGreeting(prog, profile) {
    const translateIfPresent = (key, params) => {
      const val = i18n.t(key, params);
      return val && val !== key ? val : null;
    };

    const dueCount = mistakeQueue.getDueItems().length;
    if (dueCount > 0) {
      const msg = translateIfPresent('home.contextual.review_due', { count: dueCount });
      if (msg) return msg;
    }

    const nextMilestone = STREAK_MILESTONES.find(
      (m) =>
        m.days === prog.streakCurrent + 1 &&
        !(prog.claimedStreakMilestones || []).includes(m.days)
    );
    if (nextMilestone) {
      const msg = translateIfPresent('home.contextual.milestone_soon', {
        days: nextMilestone.days,
        reward: nextMilestone.rewardNuts,
      });
      if (msg) return msg;
    }

    if (prog.streakCurrent >= 3) {
      const msg = translateIfPresent('home.contextual.streak_hot', { count: prog.streakCurrent });
      if (msg) return msg;
    }

    const lastCourse = resolveLastCourse(profile.lastCourseId);
    if (lastCourse && lastCourse.progressPct < 100) {
      const msg = translateIfPresent('home.contextual.course_progress', {
        course: i18n.t(lastCourse.titleKey),
        pct: lastCourse.progressPct,
      });
      if (msg) return msg;
    }

    return null;
  }

  function renderTodayView() {
    renderBottomNav(true);
    const profile = profileStore.getState();
    const prog = progressionEngine.getState();

    // Acorn Shield Streak Saved Banner
    if (prog.shieldSavedBanner && doc) {
      const banner = doc.createElement('div');
      banner.className = 'cn-shield-banner';
      banner.setAttribute('role', 'status');

      const text = doc.createElement('span');
      text.className = 'cn-shield-banner__text';
      text.textContent = i18n.t(prog.shieldSavedBanner.messageKey, {
        count: prog.shieldSavedBanner.streakCount,
      });

      const dismissBtn = doc.createElement('button');
      dismissBtn.type = 'button';
      dismissBtn.className = 'cn-shield-banner__dismiss';
      dismissBtn.textContent = '×';
      dismissBtn.setAttribute('aria-label', i18n.t('board.continue'));
      dismissBtn.addEventListener('click', () => {
        progressionEngine.dismissShieldBanner();
        render();
      });

      banner.appendChild(text);
      banner.appendChild(dismissBtn);
      mainViewEl.appendChild(banner);
    }

    const liveTiltState = getLiveTiltState();
    const chessComProgression = getChessComProgression();
    const topCoachPrescription = getTopCoachPrescription(chessComProgression);
    const hero = Components.createHomeHeroCard({
      container: mainViewEl,
      t: i18n.t,
      tArray: i18n.tArray,
      stageId: prog.stage.id,
      eloRange: i18n.t(prog.stage.eloRangeKey),
      xp: prog.xp,
      xpStageMin: prog.stage.minXp,
      xpNextStage: prog.stage.nextXp || Math.max(prog.stage.minXp + 1, prog.xp),
      streak: prog.streakCurrent,
      nutsBalance: prog.nutsBalance,
      equippedFrame: prog.equippedFrame,
      dailyTargetMinutes: profile.dailyTargetMinutes,
      dailyCompleted: dailyCompletedToday,
      coachGreeting: computeContextualCoachGreeting(prog, profile),
      quests: mapQuestsForHome(prog.quests),
      lastCourse: resolveLastCourse(profile.lastCourseId),
      chessCom: getChessComProp(),
      chessComProgression,
      topCoachPrescription,
      copilotStatus: getEffectiveCopilotStatus(liveTiltState),
      warmupMode: copilotState.warmupMode,
      tiltAlert: liveTiltState,
      assetBasePath: resolvedAssetBase,
      onOpenSettings: () => {
        settingsOpen = true;
        renderSettingsDrawer();
      },
      onSelectEloFormat: (format) => {
        selectEloFormat(format);
      },
      onLaunchCoachPrescription: (prescription) => {
        launchCoachPrescription(prescription || topCoachPrescription);
      },
      onOpenGamesHub: (subTab) => {
        sfxEngine.unlock();
        openGamesHub(subTab);
      },
      onStartSession: () => {
        sfxEngine.unlock();
        startDailyWorkout();
      },
      onWarmupModeChange: (nextMode) => {
        setWarmupMode(nextMode);
      },
      onStartWarmup: (mode) => {
        sfxEngine.unlock();
        startWarmupSession(mode);
      },
      onOpenSosCoach: () => {
        sfxEngine.unlock();
        openSosCoach();
      },
      onSyncChessCom: (username) => syncChessCom(username),
      onUnlinkChessCom: () => unlinkChessCom(),
      onTrainScoutLeak: (courseId) => trainScoutLeak(courseId),
      onScanChessComBlunders: () => scanChessComBlunders(),
      onOpenCareerAnalyzer: () => {
        sfxEngine.unlock();
        openCareerAnalyzer();
      },
      onResumeCourse: (courseId) => {
        const targetId = courseId || profileStore.getState().lastCourseId;
        if (!targetId) return;
        sfxEngine.unlock();
        clearTimers();
        activeSession = null;
        activeOpeningSession = null;
        activeCourseOpeningId = targetId;
        profileStore.setLastCourseId(targetId);
        profileStore.setActiveTab(isTrainCourseId(targetId) ? 'train' : 'openings');
        render();
      },
      onClaimQuest: (questId) => {
        const res = progressionEngine.claimQuest(questId);
        if (res.ok) {
          sfxEngine.playBrilliant();
          render();
        }
      },
      onQuickLaunch: (modeId) => {
        sfxEngine.unlock();
        if (modeId === 'opening') {
          startTrackSession('opening_survival');
        } else {
          startTrackSession('blunder_radar');
        }
      },
    });
    currentMainComponents.push(hero);
  }

  function renderTrainView() {
    renderBottomNav(true);
    const profile = profileStore.getState();

    if (
      isTrainCourseId(activeCourseOpeningId) &&
      typeof Components.createOpeningCourseView === 'function'
    ) {
      const opening = resolveCourseOpeningById(activeCourseOpeningId);
      const course = getOpeningCourse(opening);
      const completedNodeIds = openingProgressStore.getCompletedNodes(opening.id);
      const courseView = Components.createOpeningCourseView({
        container: mainViewEl,
        t: i18n.t,
        opening,
        course,
        completedNodeIds,
        unlockAll: Boolean(unlockAll || profile.settings.unlockAll),
        onBack: () => {
          activeCourseOpeningId = null;
          render();
        },
        onSelectNode: ({ openingId, lineId, mode, nodeId, hasChest }) => {
          sfxEngine.unlock();
          startOpeningLine(openingId || opening.id, lineId, { mode, nodeId, hasChest });
        },
        onSparStudy: ({ openingId, lineId }) => {
          sfxEngine.unlock();
          const resolved = resolveCourseLineById(openingId || opening.id, lineId);
          if (!resolved) return;
          const endFen = getLineEndingFen(resolved.line);
          startSparringSession({
            fen: endFen,
            playerSide: resolved.line.orientation || resolved.opening.side || 'white',
            level: 'squirrel_1050',
            titleKey: resolved.line.nameKey,
            returnToCourseId: resolved.opening.id,
          });
        },
      });
      currentMainComponents.push(courseView);
      return;
    }

    if (typeof Components.createTrainHub === 'function') {
      const hub = Components.createTrainHub({
        container: mainViewEl,
        t: i18n.t,
        openingTier: profile.openingTier,
        counts: {
          blunder_radar: getDrillsByTrack('blunder_radar').length,
          opening_survival: getDrillsByTrack('opening_survival', {
            openingTier: profile.openingTier,
          }).length,
          skills_lab: getDrillsByTrack('skills_lab').length,
          capablanca_classics: CAPABLANCA_COURSE_OPENING.lines.length,
          tactics_calc: TACTICS_CALCULATION_COURSE.lines.length,
          middlegame_lab: MIDDLEGAME_LAB_COURSE.lines.length,
        },
        onOpeningTierChange: (tier) => {
          profileStore.setOpeningTier(tier);
          render();
        },
        onSelectTrack: (trackId) => {
          sfxEngine.unlock();
          if (trackId === 'career_analyzer') {
            openCareerAnalyzer();
            return;
          }
          if (isTrainCourseId(trackId)) {
            activeCourseOpeningId = trackId;
            profileStore.setLastCourseId(trackId);
            render();
            return;
          }
          startTrackSession(trackId);
        },
      });
      currentMainComponents.push(hub);
    }
  }

  function renderOpeningsView() {
    renderBottomNav(true);
    const profile = profileStore.getState();

    if (activeCourseOpeningId && typeof Components.createOpeningCourseView === 'function') {
      const opening = getOpeningById(activeCourseOpeningId);
      if (opening) {
        const course = getOpeningCourse(opening);
        const completedNodeIds = openingProgressStore.getCompletedNodes(opening.id);
        const courseView = Components.createOpeningCourseView({
          container: mainViewEl,
          t: i18n.t,
          opening,
          course,
          completedNodeIds,
          unlockAll: Boolean(unlockAll || profile.settings.unlockAll),
          onBack: () => {
            activeCourseOpeningId = null;
            render();
          },
          onSelectNode: ({ openingId, lineId, mode, nodeId, hasChest }) => {
            sfxEngine.unlock();
            startOpeningLine(openingId || opening.id, lineId, { mode, nodeId, hasChest });
          },
          onSparStudy: ({ openingId, lineId }) => {
            sfxEngine.unlock();
            const resolved = resolveCourseLineById(openingId || opening.id, lineId);
            if (!resolved) return;
            const endFen = getLineEndingFen(resolved.line);
            startSparringSession({
              fen: endFen,
              playerSide: resolved.line.orientation || resolved.opening.side || 'white',
              level: 'squirrel_1050',
              titleKey: resolved.line.nameKey,
              returnToCourseId: resolved.opening.id,
            });
          },
        });
        currentMainComponents.push(courseView);
        return;
      }
      activeCourseOpeningId = null;
    }

    if (typeof Components.createOpeningsLibraryView === 'function') {
      const openings = getOpenings({
        openingTier: profile.openingTier,
        side: openingSideFilter,
      });
      const masteryMap = openingProgressStore.getMasteryMap(OPENING_LIBRARY);
      const view = Components.createOpeningsLibraryView({
        container: mainViewEl,
        t: i18n.t,
        openingTier: profile.openingTier,
        sideFilter: openingSideFilter,
        openings,
        masteryMap,
        onTierChange: (tier) => {
          profileStore.setOpeningTier(tier);
          render();
        },
        onSideFilterChange: (side) => {
          openingSideFilter = side || 'all';
          render();
        },
        onPracticeOpening: (openingId) => {
          sfxEngine.unlock();
          activeCourseOpeningId = openingId;
          profileStore.setLastCourseId(openingId);
          render();
        },
        onPracticeLine: (openingId, lineId) => {
          sfxEngine.unlock();
          activeCourseOpeningId = openingId;
          profileStore.setLastCourseId(openingId);
          startOpeningLine(openingId, lineId, { mode: 'drill' });
        },
        onStartBlindQuiz: () => {
          sfxEngine.unlock();
          startBlindOpeningQuiz();
        },
      });
      currentMainComponents.push(view);
    }
  }

  function isComponentMounted(comp) {
    if (!comp || typeof comp.update !== 'function') return false;
    if (comp.element && 'isConnected' in comp.element) {
      return Boolean(comp.element.isConnected);
    }
    return Boolean(doc);
  }

  function syncOpeningLineView(session) {
    if (!session || activeOpeningSession !== session) return;
    if (!isComponentMounted(session.boardComponent)) {
      render();
      return;
    }

    const state = session.runner.getState();
    const profile = profileStore.getState();
    const progressPct =
      state.totalPlayerSteps === 0
        ? 100
        : Math.round((state.currentPlayerStepIndex / state.totalPlayerSteps) * 100);
    const displayMoveNum = Math.min(state.currentPlayerStepIndex + 1, state.totalPlayerSteps);

    const boardArrows =
      session.arrows.length > 0
        ? session.arrows
        : session.mode === 'learn' && state.guidedArrow && !session.animating && !session.lineDone
          ? [state.guidedArrow]
          : [];

    const openingDisplayFen = session.displayFen || state.fen;
    session.boardComponent.update({
      fen: openingDisplayFen,
      orientation: state.orientation,
      selectedSquare: session.selectedSquare,
      lastMove: session.displayLastMove !== undefined ? session.displayLastMove : state.lastMove,
      animateLastMove: Boolean(session.animateLastMove),
      legalTargets: session.legalTargets,
      arrows: mapArrowsForBoard(boardArrows),
      highlights: session.highlights,
      checkSquare: findKingCheckSquare(openingDisplayFen),
      disabled: session.lineDone || session.animating,
    });

    if (session.coachBarComponent && typeof session.coachBarComponent.update === 'function') {
      session.coachBarComponent.update({
        state: session.coachState,
        message: session.coachMessage,
        ttsEnabled: profile.settings.voiceEnabled,
        equippedFrame: progressionEngine.getState().equippedFrame,
      });
    }

    if (session.hudComponent && typeof session.hudComponent.update === 'function') {
      session.hudComponent.update({
        currentStep: state.currentPlayerStepIndex,
        totalSteps: state.totalPlayerSteps,
        progressPct,
        combo: session.blunderCount === 0 ? state.currentPlayerStepIndex : 0,
        needsQuitConfirm: state.currentPlayerStepIndex > 0 && !state.completed,
      });
    }

    if (session.stepBadgeEl) {
      session.stepBadgeEl.textContent = i18n.t('openings.step_counter', {
        current: displayMoveNum,
        total: state.totalPlayerSteps,
      });
    }

    if (session.hintBtnEl) {
      session.hintBtnEl.hidden = Boolean(session.lineDone);
    }
  }

  function handleOpeningMoveAttempt({ from, to, promotion }, boardComponent) {
    if (!activeOpeningSession || activeOpeningSession.lineDone || activeOpeningSession.animating) {
      return;
    }
    const session = activeOpeningSession;
    const stateBefore = session.runner.getState();
    const stepBefore = stateBefore.currentStep;
    const res = session.runner.submitPlayerMove({ from, to, promotion });

    if (!res.ok) {
      session.selectedSquare = null;
      session.legalTargets = [];
      syncOpeningLineView(session);
      return;
    }

    if (res.outcome === 'best') {
      if (res.playerMove && res.playerMove.isCapture) {
        sfxEngine.playCapture();
      } else if (res.isCheck) {
        sfxEngine.playCheck();
      } else {
        sfxEngine.playMove();
      }
      sfxEngine.playBrilliant();
      triggerHaptic(18);

      const firstTry = !session.stepHadBlunder;
      const drillReward = progressionEngine.recordDrillReward({
        firstTry,
        mode: 'opening',
        piecesSaved: firstTry ? 1 : 0,
        orientation: stateBefore.orientation,
        courseId: session.opening.id,
      });
      session.sessionNutsEarned += drillReward.nutsDelta;
      recordSessionProgressRewards(session, drillReward);
      session.stepHadBlunder = false;
      session.selectedSquare = null;
      session.legalTargets = [];
      session.arrows = [];
      session.highlights = [{ square: to, type: 'brilliant' }];
      session.coachState = 'happy';
      session.coachMessage = res.explainKey ? i18n.t(res.explainKey) : '';

      const replies = Array.isArray(res.opponentReplies) ? res.opponentReplies : [];
      const canAnimate = Boolean(win && typeof win.setTimeout === 'function');

      if (!canAnimate) {
        session.displayFen = res.state.fen;
        session.displayLastMove = res.state.lastMove;
        session.animating = false;
        if (res.completed) {
          session.lineDone = true;
          finishOpeningLineSession();
          return;
        }
        const bestText = res.explainKey ? i18n.t(res.explainKey) : '';
        const nextPrompt =
          res.nextStep && res.nextStep.promptKey ? i18n.t(res.nextStep.promptKey) : '';
        session.coachMessage =
          bestText && nextPrompt ? `${bestText} ${nextPrompt}` : bestText || nextPrompt;
        syncOpeningLineView(session);
        return;
      }

      // Immediately update player's move in place and lock input during reply/completion beat
      session.displayFen = res.playerMove ? res.playerMove.fenAfter : res.state.fen;
      session.displayLastMove = res.playerMove
        ? { from: res.playerMove.from, to: res.playerMove.to }
        : { from, to };
      session.animateLastMove = true;
      session.animating = replies.length > 0 || res.completed;
      if (res.completed) {
        session.lineDone = true;
      }

      syncOpeningLineView(session);
      session.animateLastMove = false;
      if (session.boardComponent) {
        session.boardComponent.triggerBrilliantFeedback(to, drillReward.nutsDelta);
      } else if (boardComponent) {
        boardComponent.triggerBrilliantFeedback(to, drillReward.nutsDelta);
      }

      if (replies.length > 0) {
        replies.forEach((reply, idx) => {
          const delay = 340 + idx * 320;
          const isLastReply = idx === replies.length - 1;
          scheduleAnim(() => {
            if (activeOpeningSession !== session) return;
            session.displayFen = reply.fenAfter;
            session.displayLastMove = { from: reply.from, to: reply.to };
            session.animateLastMove = true;
            session.highlights = [];
            if (reply.isCapture) {
              sfxEngine.playCapture();
            } else {
              sfxEngine.playMove();
            }
            if (isLastReply && !res.completed) {
              session.animating = false;
              session.coachState = 'idle';
              if (res.nextStep && res.nextStep.promptKey) {
                session.coachMessage = formatOpeningPrompt(session.mode, res.nextStep.promptKey);
              }
            }
            syncOpeningLineView(session);
            session.animateLastMove = false;
          }, delay);
        });

        if (res.completed) {
          const finishDelay = 340 + (replies.length - 1) * 320 + 450;
          scheduleAnim(() => {
            if (activeOpeningSession !== session) return;
            finishOpeningLineSession();
          }, finishDelay);
        }
        return;
      }

      if (res.completed) {
        scheduleAnim(() => {
          if (activeOpeningSession !== session) return;
          finishOpeningLineSession();
        }, 450);
      }
      return;
    }

    if (res.outcome === 'good_alt') {
      sfxEngine.playMove();
      session.coachState = 'thinking';
      session.coachMessage = res.explainKey
        ? i18n.t(res.explainKey)
        : pickCoachLine('mascot.reactions.thinking', 'thinking');
      session.selectedSquare = null;
      session.legalTargets = [];
      syncOpeningLineView(session);
      return;
    }

    // Blunder -> instant retry + green hint arrow + log to mistakeQueue
    sfxEngine.playBlunder();
    triggerHaptic([24, 40, 32]);
    session.blunderCount += 1;
    session.stepHadBlunder = true;

    if (stepBefore) {
      mistakeQueue.recordMistake({
        id: `${session.line.id}_step_${stateBefore.currentPlayerStepIndex + 1}`,
        drillId: `${session.line.id}_step_${stateBefore.currentPlayerStepIndex + 1}`,
        type: 'opening',
        tier: session.opening.tier,
        fen: stateBefore.fen,
        orientation: stateBefore.orientation,
        bestMoves: stepBefore.bestMoves || [],
        safeAlts: stepBefore.safeAlts || [],
        titleKey: session.line.nameKey,
        promptKey: stepBefore.promptKey || '',
        hintKey: stepBefore.hintKey || '',
        explainBestKey: stepBefore.explainBestKey || '',
        explainBlunderKey: stepBefore.explainBlunderKey || '',
        wrongMove: res.playedMove || `${from}${to}`,
      });
    }

    const roast = pickCoachLine('mascot.reactions.blunder', 'blunder');
    const explain = res.explainKey ? i18n.t(res.explainKey) : '';
    session.coachState = 'shocked';
    session.coachMessage = explain ? `${roast} ${explain}` : roast;
    session.arrows = res.hintArrow ? [{ ...res.hintArrow, type: 'best' }] : [];
    session.highlights = [{ square: to, type: 'blunder' }];
    session.selectedSquare = null;
    session.legalTargets = [];
    syncOpeningLineView(session);
    const targetBoard = session.boardComponent || boardComponent;
    if (targetBoard) {
      if (typeof targetBoard.animateBlunderMove === 'function') {
        targetBoard.animateBlunderMove(from, to, { holdMs: 650 });
      } else if (typeof targetBoard.triggerBlunderFeedback === 'function') {
        targetBoard.triggerBlunderFeedback(to);
      }
    }
  }

  function renderActiveOpeningLineView() {
    renderBottomNav(false);
    if (!activeOpeningSession || !doc) return;

    const session = activeOpeningSession;
    const state = session.runner.getState();
    const profile = profileStore.getState();

    const shell = doc.createElement('section');
    shell.className = 'cn-drill-view cn-opening-line-view';
    mainViewEl.appendChild(shell);

    const hudSlot = doc.createElement('div');
    const metaSlot = doc.createElement('div');
    metaSlot.className = 'cn-opening-line-meta';
    const coachSlot = doc.createElement('div');
    const boardSlot = doc.createElement('div');
    const controlsSlot = doc.createElement('div');
    controlsSlot.className = 'cn-drill-controls';

    shell.appendChild(hudSlot);
    shell.appendChild(metaSlot);
    shell.appendChild(coachSlot);
    shell.appendChild(boardSlot);
    shell.appendChild(controlsSlot);

    const progressPct =
      state.totalPlayerSteps === 0
        ? 100
        : Math.round((state.currentPlayerStepIndex / state.totalPlayerSteps) * 100);
    const displayMoveNum = Math.min(state.currentPlayerStepIndex + 1, state.totalPlayerSteps);

    const hud = Components.createSessionProgressBar({
      container: hudSlot,
      t: i18n.t,
      currentStep: state.currentPlayerStepIndex,
      totalSteps: state.totalPlayerSteps,
      progressPct,
      stepType: 'opening',
      combo: session.blunderCount === 0 ? state.currentPlayerStepIndex : 0,
      needsQuitConfirm: state.currentPlayerStepIndex > 0 && !state.completed,
      onQuit: () => {
        clearPendingAnimations();
        activeOpeningSession = null;
        render();
      },
    });
    session.hudComponent = hud;
    currentMainComponents.push(hud);

    const lineTitle = doc.createElement('span');
    lineTitle.className = 'cn-opening-line-meta__title';
    lineTitle.textContent = i18n.t(session.line.nameKey);
    const stepBadge = doc.createElement('span');
    stepBadge.className = 'cn-opening-line-meta__step';
    stepBadge.textContent = i18n.t('openings.step_counter', {
      current: displayMoveNum,
      total: state.totalPlayerSteps,
    });
    session.stepBadgeEl = stepBadge;
    metaSlot.appendChild(lineTitle);
    metaSlot.appendChild(stepBadge);

    const coachBar = Components.createMascotCoachBar({
      container: coachSlot,
      t: i18n.t,
      state: session.coachState,
      message: session.coachMessage,
      ttsEnabled: profile.settings.voiceEnabled,
      equippedFrame: progressionEngine.getState().equippedFrame,
      assetBasePath: resolvedAssetBase,
    });
    session.coachBarComponent = coachBar;
    currentMainComponents.push(coachBar);

    const boardArrows =
      session.arrows.length > 0
        ? session.arrows
        : session.mode === 'learn' && state.guidedArrow && !session.animating && !session.lineDone
          ? [state.guidedArrow]
          : [];

    const openingRenderFen = session.displayFen || state.fen;
    const board = Components.createChessBoard({
      container: boardSlot,
      t: i18n.t,
      fen: openingRenderFen,
      orientation: state.orientation,
      boardTheme: profile.settings.boardTheme,
      selectedSquare: session.selectedSquare,
      lastMove: session.displayLastMove !== undefined ? session.displayLastMove : state.lastMove,
      animateLastMove: Boolean(session.animateLastMove),
      legalTargets: session.legalTargets,
      arrows: mapArrowsForBoard(boardArrows),
      cctBadges: [],
      highlights: session.highlights,
      checkSquare: findKingCheckSquare(openingRenderFen),
      disabled: session.lineDone || session.animating,
      allowFreeMove: false,
      assetBasePath: resolvedAssetBase,
      onSquareSelect: (square) => {
        if (session.lineDone || session.animating) return;
        session.selectedSquare = square;
        if (square) {
          const moves = session.runner.getLegalMoves(square);
          session.legalTargets = moves.map((m) => ({
            square: m.to,
            isCapture: m.isCapture,
            isPromotion: m.isPromotion,
          }));
        } else {
          session.legalTargets = [];
        }
        board.update({
          selectedSquare: session.selectedSquare,
          legalTargets: session.legalTargets,
        });
      },
      onMove: ({ from, to, promotion }) => {
        if (session.lineDone || session.animating) return;
        handleOpeningMoveAttempt({ from, to, promotion }, board);
      },
    });
    session.boardComponent = board;
    currentMainComponents.push(board);

    session.hintBtnEl = null;
    if (!session.lineDone && session.mode !== 'quiz') {
      const hintBtn = doc.createElement('button');
      hintBtn.type = 'button';
      hintBtn.className = 'cn-btn cn-btn--secondary cn-drill-btn';
      hintBtn.textContent = i18n.t('board.hint');
      hintBtn.addEventListener('click', () => {
        if (session.lineDone || session.animating) return;
        const currentState = session.runner.getState();
        const hintArrow = session.runner.getHintArrow();
        session.arrows = hintArrow ? [{ ...hintArrow, type: 'best' }] : [];
        session.coachState = 'thinking';
        session.coachMessage = currentState.currentStep?.hintKey
          ? i18n.t(currentState.currentStep.hintKey)
          : pickCoachLine('mascot.reactions.thinking', 'thinking');
        syncOpeningLineView(session);
      });
      session.hintBtnEl = hintBtn;
      controlsSlot.appendChild(hintBtn);
    }
  }

  function renderOakView() {
    renderBottomNav(true);
    if (typeof Components.createOakProfileView === 'function') {
      const prog = progressionEngine.getState();
      const oakView = Components.createOakProfileView({
        container: mainViewEl,
        t: i18n.t,
        state: prog,
        shopItems: SHOP_ITEMS,
        achievements: prog.achievements,
        blunderJarTarget: prog.blunderJarTarget,
        blunderJarReward: prog.blunderJarReward,
        blunderJarClaimable: prog.blunderJarClaimable,
        blunderJarClaimedThisWeek: prog.blunderJarClaimedThisWeek,
        chessComProgression: getChessComProgression(),
        assetBasePath: resolvedAssetBase,
        onSelectEloFormat: (format) => {
          selectEloFormat(format);
        },
        onOpenCareerAnalyzer: () => {
          sfxEngine.unlock();
          openCareerAnalyzer();
        },
        onConnectChessCom: () => {
          profileStore.setActiveTab('today');
          render();
        },
        onClaimBlunderJar: () => {
          const res = progressionEngine.claimBlunderJarReward();
          if (res.ok) {
            sfxEngine.playLevelUp();
            triggerHaptic([20, 30, 45]);
            render();
          }
        },
        onBuyItem: (itemId) => {
          const res = progressionEngine.buyItem(itemId);
          if (res.ok) {
            sfxEngine.playBrilliant();
          } else {
            sfxEngine.playBlunder();
          }
          render();
        },
        onEquipItem: (itemId) => {
          const res = progressionEngine.equipItem(itemId);
          if (res.ok) {
            if (res.item && res.item.category === 'board_theme' && res.equippedBoardTheme) {
              profileStore.setBoardTheme(res.equippedBoardTheme);
              syncTheme();
            }
            sfxEngine.playMove();
            render();
          }
        },
      });
      currentMainComponents.push(oakView);
    }
  }

  function sparReviewItem(item) {
    if (!item || typeof item !== 'object' || !item.fen) return null;
    sfxEngine.unlock();
    return startSparringSession({
      fen: item.fen,
      playerSide: item.orientation === 'black' ? 'black' : 'white',
      level: 'squirrel_1050',
      titleKey: item.titleKey || 'sparring.title',
      titleParams: item.meta || null,
    });
  }

  function renderReviewView() {
    renderBottomNav(true);
    if (typeof Components.createReviewQueueView === 'function') {
      const todayKey = toLocalDateKey(now());
      const items = mistakeQueue.getUnmasteredItems().map((item) => ({
        ...item,
        isDue: !item.dueDate || item.dueDate <= todayKey,
      }));
      const profile = profileStore.getState();
      const snap = chessComState.snapshot;
      const activeSubTab = getEffectiveReviewSubTab();
      const gamesHub = {
        enabled: true,
        activeSubTab,
        username: profile.chessComUsername || snap?.username || null,
        recentGames: Array.isArray(snap?.recentGames) ? snap.recentGames : [],
        syncing: Boolean(chessComState.loading),
        scanningGameUrl,
        scanResultsByUrl: { ...scanResultsByUrl },
      };

      const reviewView = Components.createReviewQueueView({
        container: mainViewEl,
        t: i18n.t,
        items,
        gamesHub,
        assetBasePath: resolvedAssetBase,
        onSubTabChange: (nextSubTab) => {
          setReviewSubTab(nextSubTab);
        },
        onScanSingleGame: (game) => {
          sfxEngine.unlock();
          return scanSingleChessComGame(game);
        },
        onSparGame: (game) => {
          return sparChessComGame(game);
        },
        onSyncGames: () => {
          sfxEngine.unlock();
          return syncChessCom();
        },
        onGoCoach: () => {
          profileStore.setActiveTab('today');
          render();
        },
        onMountAnalyzer: (hostEl) => {
          if (!hostEl) return;
          mountCareerAnalyzerInto(hostEl, { embedded: true });
        },
        onStartRevenge: () => {
          sfxEngine.unlock();
          startRevengeSession();
        },
        onRetryItem: (itemOrId) => {
          sfxEngine.unlock();
          startRevengeSession(itemOrId);
        },
        onSparItem: (item) => {
          sparReviewItem(item);
        },
        onGoTrain: () => {
          profileStore.setActiveTab('train');
          render();
        },
      });
      currentMainComponents.push(reviewView);
    }
  }

  function renderDrillControls(controlsSlot, rt, hud, board) {
    if (!controlsSlot || !doc) return;
    controlsSlot.replaceChildren();
    const reflexStateNow = rt.mode === 'reflex' ? rt.reflexSession.getState() : null;

    if (rt.mode === 'reflex' && reflexStateNow.status === 'preRound') {
      const startBtn = doc.createElement('button');
      startBtn.type = 'button';
      startBtn.className = 'cn-reflex-start-btn cn-btn cn-btn--primary cn-drill-btn cn-drill-btn--primary';
      startBtn.textContent = i18n.t('reflex.cta_start');
      startBtn.addEventListener('click', () => {
        sfxEngine.unlock();
        launchReflexRound(hud, board);
      });
      controlsSlot.appendChild(startBtn);
    } else if (rt.mode === 'move' && !rt.stepDone && !(activeSession && activeSession.hintsDisabled)) {
      const hintBtn = doc.createElement('button');
      hintBtn.type = 'button';
      hintBtn.className = 'cn-btn cn-btn--secondary cn-drill-btn cn-drill-btn--hint';
      hintBtn.textContent = i18n.t('board.hint');
      hintBtn.addEventListener('click', () => {
        const hint = rt.cctDrill.requestHint();
        rt.arrows = hint.arrows;
        rt.coachState = 'thinking';
        rt.coachMessage = rt.drill.hintKey
          ? i18n.t(rt.drill.hintKey, rt.drill.meta || {})
          : pickCoachLine('mascot.reactions.thinking', 'thinking');
        syncActiveDrillBoard();
      });
      controlsSlot.appendChild(hintBtn);
    }

    if (rt.stepDone) {
      const nextBtn = doc.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'cn-btn cn-btn--primary cn-drill-btn cn-drill-btn--next';
      nextBtn.textContent = i18n.t('board.next');
      nextBtn.addEventListener('click', () => {
        advanceActiveStep();
      });
      controlsSlot.appendChild(nextBtn);
    }
  }

  function syncActiveDrillBoard() {
    if (!activeSession || !activeSession.stepRuntime) return;
    const board = activeSession.boardComponent || activeBoardComponent;
    if (!isComponentMounted(board)) {
      render();
      return;
    }

    const sessionState = activeSession.runner.getState();
    const rt = activeSession.stepRuntime;
    const profile = profileStore.getState();
    const reflexStateNow = rt.mode === 'reflex' ? rt.reflexSession.getState() : null;

    const currentFen =
      rt.mode === 'reflex'
        ? rt.fen
        : rt.openingPreAnimating && rt.drill.preFen
          ? rt.drill.preFen
          : rt.boardController.getFen();
    const boardLastMove =
      rt.mode === 'reflex'
        ? rt.lastMove
        : rt.openingPreAnimating
          ? null
          : rt.boardController.getState().lastMove ||
            (rt.drillType === 'opening' && rt.drill.preFen && rt.drill.opponentMove
              ? rt.drill.opponentMove
              : null);

    board.update({
      fen: currentFen,
      orientation: rt.drill.orientation || 'white',
      selectedSquare: rt.selectedSquare,
      lastMove: boardLastMove,
      animateLastMove: Boolean(rt.animateLastMove),
      legalTargets: rt.mode === 'move' ? rt.legalTargets : [],
      arrows: mapArrowsForBoard(rt.arrows),
      cctBadges: rt.cctBadges,
      highlights: rt.highlights,
      checkSquare: findKingCheckSquare(currentFen),
      disabled:
        rt.stepDone ||
        Boolean(rt.openingPreAnimating) ||
        (rt.mode === 'reflex' && reflexStateNow.status !== 'playing'),
    });

    if (activeSession.coachBarComponent && typeof activeSession.coachBarComponent.update === 'function') {
      activeSession.coachBarComponent.update({
        state: rt.coachState,
        message: rt.coachMessage,
        ttsEnabled: profile.settings.voiceEnabled,
        equippedFrame: progressionEngine.getState().equippedFrame,
      });
    }

    if (activeSession.hudComponent && typeof activeSession.hudComponent.update === 'function') {
      activeSession.hudComponent.update({
        currentStep: sessionState.completedCount,
        totalSteps: sessionState.totalCount,
        progressPct: sessionState.progressPercent,
        combo: sessionState.firstTryStreak,
        needsQuitConfirm: sessionState.needsQuitConfirm,
        reflexTimer:
          reflexStateNow && reflexStateNow.status === 'playing'
            ? {
                active: true,
                remainingMs: reflexStateNow.remainingMs,
                totalMs: reflexStateNow.timerMs,
              }
            : null,
      });
    }

    if (
      rt.mode === 'move' &&
      activeSession.cctBarComponent &&
      typeof activeSession.cctBarComponent.update === 'function'
    ) {
      const drillState = rt.cctDrill.getState();
      activeSession.cctBarComponent.update({
        scanned: drillState.scanned,
        counts: {
          checks: drillState.analysis.summary.checkCount,
          captures: drillState.analysis.summary.captureCount,
          threats: drillState.analysis.summary.threatCount,
        },
        activeCategory: rt.activeCctCategory,
        showGuidedHint: drillState.guided,
        disabled: rt.stepDone,
      });
    }

    if (activeSession.controlsSlotEl) {
      renderDrillControls(activeSession.controlsSlotEl, rt, activeSession.hudComponent, board);
    }
  }

  function renderActiveDrillView() {
    renderBottomNav(false);
    if (!activeSession || !activeSession.stepRuntime || !doc) return;

    const sessionState = activeSession.runner.getState();
    const rt = activeSession.stepRuntime;
    const profile = profileStore.getState();

    const shell = doc.createElement('section');
    shell.className = 'cn-drill-screen cn-drill-view';
    mainViewEl.appendChild(shell);

    const stack = doc.createElement('div');
    stack.className = 'cn-drill-screen__stack';
    shell.appendChild(stack);

    const hudSlot = doc.createElement('div');
    const coachSlot = doc.createElement('div');
    const cctSlot = doc.createElement('div');
    const boardSlot = doc.createElement('div');
    boardSlot.className = 'cn-drill-board-wrap';
    const controlsSlot = doc.createElement('div');
    controlsSlot.className = 'cn-drill-actions cn-drill-controls';

    stack.appendChild(hudSlot);
    stack.appendChild(coachSlot);
    if (rt.mode === 'move') {
      stack.appendChild(cctSlot);
    }
    stack.appendChild(boardSlot);
    stack.appendChild(controlsSlot);

    // 1. Session Progress Bar (with live 5s reflex timer if active)
    const reflexStateNow = rt.mode === 'reflex' ? rt.reflexSession.getState() : null;
    const hud = Components.createSessionProgressBar({
      container: hudSlot,
      t: i18n.t,
      currentStep: sessionState.completedCount,
      totalSteps: sessionState.totalCount,
      progressPct: sessionState.progressPercent,
      stepType: rt.step.type,
      combo: sessionState.firstTryStreak,
      needsQuitConfirm: sessionState.needsQuitConfirm,
      reflexTimer:
        reflexStateNow && reflexStateNow.status === 'playing'
          ? {
              active: true,
              remainingMs: reflexStateNow.remainingMs,
              totalMs: reflexStateNow.timerMs,
            }
          : null,
      onQuit: () => {
        clearTimers();
        activeSession = null;
        render();
      },
    });
    activeSession.hudComponent = hud;
    currentMainComponents.push(hud);

    // 2. Live Coach Squirrel Dialogue Bar
    const coachBar = Components.createMascotCoachBar({
      container: coachSlot,
      t: i18n.t,
      state: rt.coachState,
      message: rt.coachMessage,
      ttsEnabled: profile.settings.voiceEnabled,
      equippedFrame: progressionEngine.getState().equippedFrame,
      assetBasePath: resolvedAssetBase,
    });
    activeSession.coachBarComponent = coachBar;
    currentMainComponents.push(coachBar);

    // 3. C.C.T. Radar Bar (for move drills)
    let cctBar = null;
    if (rt.mode === 'move') {
      const drillState = rt.cctDrill.getState();
      cctBar = Components.createCctRadarBar({
        container: cctSlot,
        t: i18n.t,
        scanned: drillState.scanned,
        counts: {
          checks: drillState.analysis.summary.checkCount,
          captures: drillState.analysis.summary.captureCount,
          threats: drillState.analysis.summary.threatCount,
        },
        activeCategory: rt.activeCctCategory,
        showGuidedHint: drillState.guided,
        disabled: rt.stepDone,
        onToggleChip: (category) => {
          sfxEngine.playMove();
          const scan = rt.cctDrill.scanChip(category);
          rt.activeCctCategory = category;
          const badgeCat =
            category === 'checks' ? 'check' : category === 'captures' ? 'capture' : 'threat';
          rt.cctBadges = scan.spotlightSquares.map((sq) => ({ square: sq, category: badgeCat }));
          rt.coachState = 'thinking';
          rt.coachMessage = i18n.t(scan.hintKey);
          syncActiveDrillBoard();
        },
      });
      currentMainComponents.push(cctBar);
    }
    activeSession.cctBarComponent = cctBar;

    // 4. Unified ChessBoard
    const currentFen =
      rt.mode === 'reflex'
        ? rt.fen
        : rt.openingPreAnimating && rt.drill.preFen
          ? rt.drill.preFen
          : rt.boardController.getFen();
    const boardLastMove =
      rt.mode === 'reflex'
        ? rt.lastMove
        : rt.openingPreAnimating
          ? null
          : rt.boardController.getState().lastMove ||
            (rt.drillType === 'opening' && rt.drill.preFen && rt.drill.opponentMove
              ? rt.drill.opponentMove
              : null);
    const board = Components.createChessBoard({
      container: boardSlot,
      t: i18n.t,
      fen: currentFen,
      orientation: rt.drill.orientation || 'white',
      boardTheme: profile.settings.boardTheme,
      selectedSquare: rt.selectedSquare,
      lastMove: boardLastMove,
      animateLastMove: Boolean(rt.animateLastMove),
      legalTargets: rt.mode === 'move' ? rt.legalTargets : [],
      arrows: mapArrowsForBoard(rt.arrows),
      cctBadges: rt.cctBadges,
      highlights: rt.highlights,
      checkSquare: findKingCheckSquare(currentFen),
      disabled:
        rt.stepDone ||
        Boolean(rt.openingPreAnimating) ||
        (rt.mode === 'reflex' && reflexStateNow.status !== 'playing'),
      allowFreeMove: false,
      assetBasePath: resolvedAssetBase,
      onSquareSelect: (square) => {
        if (rt.stepDone) return;
        if (rt.mode === 'reflex') {
          if (!square || rt.reflexSession.getState().status !== 'playing') return;
          clearTimers();
          const outcome = rt.reflexSession.submitSquare(square);
          handleReflexOutcome(outcome, board);
          return;
        }

        // Move drill square selection -> compute legal targets
        rt.selectedSquare = square;
        if (square) {
          const moves = rt.boardController.getLegalMoves(square);
          rt.legalTargets = moves.map((m) => ({
            square: m.to,
            isCapture: m.isCapture,
            isPromotion: m.isPromotion,
          }));
        } else {
          rt.legalTargets = [];
        }
        board.update({
          selectedSquare: rt.selectedSquare,
          legalTargets: rt.legalTargets,
        });
      },
      onMove: ({ from, to, promotion }) => {
        if (rt.stepDone || rt.mode !== 'move') return;
        handleMoveAttempt({ from, to, promotion }, board);
      },
    });
    activeSession.boardComponent = board;
    activeSession.controlsSlotEl = controlsSlot;
    currentMainComponents.push(board);
    activeBoardComponent = board;

    // 5. Controls Bar (Start 5s Timer / Hint / Next)
    renderDrillControls(controlsSlot, rt, hud, board);
  }

  function launchReflexRound(hud, board) {
    if (!activeSession || !activeSession.stepRuntime) return;
    const rt = activeSession.stepRuntime;
    if (rt.mode !== 'reflex') return;

    // Apply opponent blunder move to reveal post-move position
    const prePos = parseFen(rt.drill.preFen);
    const legal = generateLegalMoves(prePos, { square: rt.drill.opponentMove.from });
    const oppMove = legal.find((m) => m.to === rt.drill.opponentMove.to);
    if (oppMove) {
      rt.fen = toFen(applyMoveToPosition(prePos, oppMove));
      rt.lastMove = { from: oppMove.from, to: oppMove.to };
    } else {
      rt.fen = rt.drill.fen;
      rt.lastMove = rt.drill.opponentMove;
    }

    sfxEngine.playMove();
    rt.reflexSession.startRound();
    rt.coachState = 'thinking';
    rt.coachMessage = i18n.t(rt.drill.promptKey || 'reflex.ready_prompt', rt.drill.meta || {});
    rt.animateLastMove = true;
    syncActiveDrillBoard();
    rt.animateLastMove = false;

    // 50ms countdown ticker
    activeReflexInterval = setInterval(() => {
      if (!activeSession || !activeSession.stepRuntime || activeSession.stepRuntime !== rt) {
        clearTimers();
        return;
      }
      const nextState = rt.reflexSession.tick();
      if (nextState.status === 'timeout') {
        clearTimers();
        handleReflexOutcome(nextState, null);
      } else {
        // Lightweight HUD timer bar update
        const hudEl = activeSession.hudComponent || currentMainComponents[0];
        if (hudEl && typeof hudEl.update === 'function') {
          hudEl.update({
            reflexTimer: {
              active: true,
              remainingMs: nextState.remainingMs,
              totalMs: nextState.timerMs,
            },
          });
        }
      }
    }, 50);
  }

  function handleReflexOutcome(outcome, boardComponent) {
    if (!activeSession || !activeSession.stepRuntime) return;
    const rt = activeSession.stepRuntime;
    const targetSq = rt.drill.targetSquare;

    if (outcome.status === 'hit') {
      sfxEngine.playBrilliant();
      triggerHaptic(18);
      const reward = progressionEngine.recordReflexHit({
        reactionMs: outcome.reactionMs,
        orientation: rt.drill.orientation || 'white',
      });
      activeSession.sessionNutsEarned += reward.nutsDelta;
      recordSessionProgressRewards(activeSession, reward);

      if (rt.step.fromMistakeQueue) {
        const rev = mistakeQueue.recordReviewOutcome(rt.drill.id, { cleanFirstTry: true });
        if (rev.mastered) {
          const masteryReward = progressionEngine.recordMistakeMastered({ piecesSaved: 0 });
          activeSession.sessionNutsEarned += masteryReward.nutsDelta;
          recordSessionProgressRewards(activeSession, masteryReward);
        }
      }

      rt.coachState = 'happy';
      rt.coachMessage = i18n.t('reflex.hit_banner', { seconds: outcome.reactionSeconds });
      rt.highlights = targetSq ? [{ square: targetSq, type: 'brilliant' }] : [];
      rt.stepDone = true;
      rt.stepResult = {
        passed: true,
        firstTry: true,
        blunders: 0,
        timedOut: false,
        decisionMs: typeof outcome.reactionMs === 'number' ? outcome.reactionMs : undefined,
        xp: reward.xpDelta,
        nuts: reward.nutsDelta,
        piecesSaved: 1,
      };
      syncActiveDrillBoard();
      const targetBoard = activeSession.boardComponent || activeBoardComponent || boardComponent;
      if (targetBoard && targetSq) {
        targetBoard.triggerBrilliantFeedback(targetSq, reward.nutsDelta);
      }
      return;
    } else {
      sfxEngine.playBlunder();
      triggerHaptic([24, 40, 32]);
      mistakeQueue.recordMistake({
        id: rt.drill.id,
        drillId: rt.drill.id,
        source: rt.drill.source || 'drill',
        type: 'reflex',
        fen: rt.drill.fen,
        preFen: rt.drill.preFen,
        opponentMove: rt.drill.opponentMove,
        orientation: rt.drill.orientation || 'white',
        bestMoves: rt.drill.bestMoves || [],
        targetSquare: targetSq,
        titleKey: rt.drill.titleKey || '',
        promptKey: rt.drill.promptKey || '',
        hintKey: rt.drill.hintKey || '',
        explainBestKey: rt.drill.explainBestKey || '',
        explainBlunderKey: rt.drill.explainBlunderKey || '',
        wrongMove: outcome.status === 'timeout' ? 'timeout' : 'miss',
        meta: rt.drill.meta || null,
      });
      if (rt.step.fromMistakeQueue) {
        mistakeQueue.recordReviewOutcome(rt.drill.id, { cleanFirstTry: false });
      }

      rt.coachState = 'shocked';
      const bannerText = i18n.t(
        outcome.status === 'timeout' ? 'reflex.timeout_banner' : 'reflex.miss_banner'
      );
      const explain = rt.drill.explainBlunderKey
        ? i18n.t(rt.drill.explainBlunderKey, rt.drill.meta || {})
        : '';
      rt.coachMessage = explain || bannerText;
      rt.highlights = targetSq ? [{ square: targetSq, type: 'best' }] : [];
      rt.stepDone = true;
      rt.stepResult = {
        passed: false,
        firstTry: false,
        blunders: 1,
        timedOut: outcome.status === 'timeout',
        decisionMs: typeof outcome.reactionMs === 'number' ? outcome.reactionMs : undefined,
        xp: 0,
        nuts: 0,
        piecesSaved: 0,
      };
      syncActiveDrillBoard();
      const targetBoard = activeSession.boardComponent || activeBoardComponent || boardComponent;
      if (targetBoard && targetSq) {
        targetBoard.triggerBlunderFeedback(targetSq);
      }
      return;
    }
  }

  function handleMoveAttempt({ from, to, promotion }, boardComponent) {
    if (!activeSession || !activeSession.stepRuntime) return;
    const rt = activeSession.stepRuntime;
    const evaluation = rt.cctDrill.evaluateDrillMove({ from, to, promotion });

    if (!evaluation.ok) {
      rt.selectedSquare = null;
      rt.legalTargets = [];
      syncActiveDrillBoard();
      return;
    }

    if (evaluation.solved) {
      const moveOutcome = rt.boardController.makeMove({ from, to, promotion });
      if (moveOutcome.isCheckmate || evaluation.firstTry) {
        sfxEngine.playBrilliant();
      } else if (moveOutcome.isCheck) {
        sfxEngine.playCheck();
      } else if (moveOutcome.isCapture) {
        sfxEngine.playCapture();
      } else {
        sfxEngine.playMove();
      }
      triggerHaptic(18);

      const drillReward = progressionEngine.recordDrillReward({
        firstTry: evaluation.firstTry,
        allCctScanned: evaluation.allScanned,
        mode: rt.drillType,
        piecesSaved: evaluation.firstTry ? 1 : 0,
        orientation: rt.drill.orientation || 'white',
      });
      activeSession.sessionNutsEarned += drillReward.nutsDelta;
      recordSessionProgressRewards(activeSession, drillReward);
      if (rt.drillType === 'opening') {
        activeSession.openingCompletedInSession = true;
      }

      if (rt.step.fromMistakeQueue) {
        const rev = mistakeQueue.recordReviewOutcome(rt.drill.id, {
          cleanFirstTry: evaluation.firstTry,
        });
        if (rev.mastered) {
          const masteryReward = progressionEngine.recordMistakeMastered({ piecesSaved: 0 });
          activeSession.sessionNutsEarned += masteryReward.nutsDelta;
          recordSessionProgressRewards(activeSession, masteryReward);
        }
      }

      const explain = rt.drill.explainBestKey
        ? i18n.t(rt.drill.explainBestKey, rt.drill.meta || {})
        : '';
      rt.coachState = 'happy';
      rt.coachMessage = explain || pickCoachLine('mascot.reactions.brilliant', 'brilliant');
      rt.arrows = evaluation.arrows;
      rt.highlights = [{ square: to, type: 'brilliant' }];
      rt.selectedSquare = null;
      rt.legalTargets = [];
      rt.stepDone = true;
      rt.stepResult = {
        passed: true,
        firstTry: evaluation.firstTry,
        blunders: rt.cctDrill.getState().blunderCount,
        xp: drillReward.xpDelta,
        nuts: drillReward.nutsDelta,
        piecesSaved: evaluation.firstTry ? 1 : 0,
      };

      rt.animateLastMove = true;
      syncActiveDrillBoard();
      rt.animateLastMove = false;
      const targetBoard = activeSession.boardComponent || activeBoardComponent || boardComponent;
      if (targetBoard) {
        targetBoard.triggerBrilliantFeedback(to, drillReward.nutsDelta);
      }
      return;
    }

    if (evaluation.classification === 'good_alt') {
      sfxEngine.playMove();
      rt.coachState = 'thinking';
      rt.coachMessage = rt.drill.hintKey
        ? i18n.t(rt.drill.hintKey, rt.drill.meta || {})
        : pickCoachLine('mascot.reactions.thinking', 'thinking');
      rt.selectedSquare = null;
      rt.legalTargets = [];
      syncActiveDrillBoard();
      return;
    }

    // Blunder -> instant retry + danger/correction arrows + mistake already recorded via onMistake
    sfxEngine.playBlunder();
    triggerHaptic([24, 40, 32]);
    if (rt.step.fromMistakeQueue) {
      mistakeQueue.recordReviewOutcome(rt.drill.id, { cleanFirstTry: false });
    }
    const explain = rt.drill.explainBlunderKey
      ? i18n.t(rt.drill.explainBlunderKey, rt.drill.meta || {})
      : '';
    rt.coachState = 'shocked';
    rt.coachMessage = explain || pickCoachLine('mascot.reactions.blunder', 'blunder');
    rt.arrows = evaluation.arrows;
    rt.highlights = [{ square: to, type: 'blunder' }];
    rt.selectedSquare = null;
    rt.legalTargets = [];
    syncActiveDrillBoard();
    const targetBoard = activeSession.boardComponent || activeBoardComponent || boardComponent;
    if (targetBoard) {
      if (typeof targetBoard.animateBlunderMove === 'function') {
        const threatArrow =
          evaluation.refutationArrow ||
          (evaluation.arrows || []).find(
            (a) =>
              (a.kind === 'threat' || a.kind === 'blunder') &&
              (a.from !== from || a.to !== to)
          ) ||
          null;
        const refutation = threatArrow
          ? { from: threatArrow.from, to: threatArrow.to }
          : null;
        targetBoard.animateBlunderMove(from, to, { holdMs: 550, refutation });
      } else if (typeof targetBoard.triggerBlunderFeedback === 'function') {
        targetBoard.triggerBlunderFeedback(to);
      }
    }
  }

  function mountCareerAnalyzerInto(hostEl, { embedded = false } = {}) {
    if (!hostEl) return null;
    const analyzerState = getCareerAnalyzerState();

    if (typeof Components.createCareerAnalyzerView === 'function') {
      const reportWithMeta = analyzerState.report
        ? {
            ...analyzerState.report,
            archivesFetched: analyzerState.archivesFetched,
            monthsAnalyzed: analyzerState.archivesFetched,
          }
        : null;
      const view = Components.createCareerAnalyzerView({
        container: hostEl,
        embedded: Boolean(embedded),
        t: i18n.t,
        username: analyzerState.username,
        timeFilter: analyzerState.timeFilter,
        scopeFilter: analyzerState.scopeFilter,
        analyzing: analyzerState.loading,
        loading: analyzerState.loading,
        progress: analyzerState.progress,
        errorCode: analyzerState.errorCode,
        report: reportWithMeta,
        reports: analyzerState.reports,
        progression: analyzerState.progression,
        progressions: analyzerState.progressions,
        blunderSummary: analyzerState.blunderSummary,
        scanningBlunders: analyzerState.scanningBlunders,
        scanProgress: analyzerState.scanProgress,
        canScanBlunders: analyzerState.canScanBlunders,
        archivesFetched: analyzerState.archivesFetched,
        totalArchives: analyzerState.totalArchives,
        totalGamesFetched: analyzerState.totalGamesFetched,
        fetchedAt: analyzerState.fetchedAt,
        assetBasePath: resolvedAssetBase,
        onAnalyze: (username) => analyzeCareerHistory(username),
        onScanBlunders: () => scanCareerBlunders(),
        onTimeFilterChange: (filter) => setCareerTimeFilter(filter),
        onScopeFilterChange: (scope) => setCareerScopeFilter(scope),
        onSelectTarget: (target) => handleCareerTargetSelect(target),
        onBack: () => closeCareerAnalyzer(),
      });
      currentMainComponents.push(view);
      return view;
    }

    if (!doc) return null;
    const fallback = doc.createElement('section');
    fallback.className = 'cn-career-analyzer-fallback';
    const backBtn = doc.createElement('button');
    backBtn.type = 'button';
    backBtn.className = 'cn-btn cn-btn--secondary';
    backBtn.textContent = tWithFallback('analyzer.back', 'Back');
    backBtn.addEventListener('click', () => closeCareerAnalyzer());
    fallback.appendChild(backBtn);
    hostEl.appendChild(fallback);
    return null;
  }

  function renderCareerAnalyzerView() {
    renderBottomNav(false);
    mountCareerAnalyzerInto(mainViewEl, { embedded: false });
  }

  function renderSosCoachView() {
    renderBottomNav(false);
    const sos = getSosCoachState();

    if (typeof Components.createSosCoachView === 'function') {
      const view = Components.createSosCoachView({
        container: mainViewEl,
        t: i18n.t,
        tiltState: sos.tiltState,
        cooldownRemainingMs: sos.cooldownRemainingMs,
        cooldownRunning: sos.cooldownRunning,
        cooldownReadyToClaim: sos.cooldownReadyToClaim,
        cooldownClaimed: sos.cooldownClaimed,
        retestLockedMins: sos.retestLockedMins,
        hasReviewMistakes: sos.hasReviewMistakes,
        onBack: () => closeSosCoach(),
        onStartCooldown: () => {
          sfxEngine.unlock();
          startSosCooldown();
        },
        onClaimCooldown: () => {
          sfxEngine.unlock();
          claimSosCooldownReward();
        },
        onFixBlunder: () => {
          sfxEngine.unlock();
          startSosRevenge();
        },
        onPlaySparring: () => {
          sfxEngine.unlock();
          clearSosCooldownTimer();
          activeSosCoach = false;
          startSparringSession({ fen: INITIAL_FEN, playerSide: 'white', level: 'squirrel_1050' });
        },
        onStartRetest: () => {
          sfxEngine.unlock();
          startSosRetest();
        },
      });
      activeSosViewComponent = view;
      currentMainComponents.push(view);
      return;
    }

    if (!doc || !mainViewEl) return;
    const fallback = doc.createElement('section');
    fallback.className = 'cn-sos-coach-fallback';
    const backBtn = doc.createElement('button');
    backBtn.type = 'button';
    backBtn.className = 'cn-btn cn-btn--secondary';
    backBtn.textContent = tWithFallback('copilot.sos_back', 'Back');
    backBtn.addEventListener('click', () => closeSosCoach());
    fallback.appendChild(backBtn);
    mainViewEl.appendChild(fallback);
  }

  function render() {
    if (flushPendingSwReloadIfIdle()) return;
    if (!mounted || !mainViewEl) return;
    syncTheme();
    destroyMainComponents();

    const profile = profileStore.getState();

    if (activeSparringSession) {
      renderActiveSparringView();
    } else if (activeOpeningSession) {
      renderActiveOpeningLineView();
    } else if (activeSession) {
      renderActiveDrillView();
    } else if (activeSosCoach) {
      renderSosCoachView();
    } else if (activeCareerAnalyzer) {
      renderCareerAnalyzerView();
    } else if (!profile.onboardingCompleted) {
      renderOnboardingView();
    } else if (profile.activeTab === 'train') {
      renderTrainView();
    } else if (profile.activeTab === 'openings') {
      renderOpeningsView();
    } else if (profile.activeTab === 'oak') {
      renderOakView();
    } else if (profile.activeTab === 'review') {
      renderReviewView();
    } else {
      renderTodayView();
    }

    renderVictoryModal();
    renderSettingsDrawer();
  }

  async function start() {
    await loadDictionariesIfNeeded();
    syncTheme();

    // Best-effort persistent storage request so Android/Chrome won't evict offline progress.
    try {
      if (nav && nav.storage && typeof nav.storage.persist === 'function') {
        Promise.resolve(nav.storage.persist()).catch(() => {});
      }
    } catch {
      // Ignore storage persistence errors.
    }

    // Read ?user=<handle> friend beta invite URL param
    let inviteHandle = '';
    try {
      const search = win && win.location && typeof win.location.search === 'string'
        ? win.location.search
        : '';
      if (search) {
        const params = new URLSearchParams(search);
        const rawHandle = params.get('user');
        if (rawHandle) {
          inviteHandle = sanitizeUsername(rawHandle);
          if (inviteHandle) {
            profileStore.setChessComUsername(inviteHandle);
            careerAnalyzerState = {
              ...careerAnalyzerState,
              username: inviteHandle,
            };
          }
        }
      }
    } catch {
      // Ignore URL parsing failures in non-browser contexts.
    }

    if (ensureShellLayers()) {
      mounted = true;
      const triggerAutoSync = () => {
        if (!applyingRemoteSync) {
          gistSync.scheduleAutoSync();
        }
      };
      unsubscribers.push(
        i18n.onLocaleChange(() => {
          render();
          triggerAutoSync();
        }),
        profileStore.subscribe(triggerAutoSync),
        progressionEngine.subscribe(triggerAutoSync),
        openingProgressStore.subscribe(triggerAutoSync),
        mistakeQueue.subscribe(() => {
          if (bottomTabComponent) {
            bottomTabComponent.update({ reviewCount: mistakeQueue.getUnmasteredCount() });
          }
          triggerAutoSync();
        }),
        gistSync.subscribe(() => {
          if (settingsOpen) {
            renderSettingsDrawer();
          }
        })
      );
      render();
    }

    if (inviteHandle) {
      syncChessCom(inviteHandle).catch(() => {});
    }

    if (gistSync.isConfigured() && gistSync.getConfig().autoSync) {
      gistSync.syncNow().catch(() => {});
    }

    return api;
  }

  function destroy() {
    clearTimers();
    terminateBlunderWorker();
    terminateAnalyzerBlunderWorker();
    destroyMainComponents();
    if (bottomTabComponent) {
      bottomTabComponent.destroy();
      bottomTabComponent = null;
    }
    if (settingsDrawerComponent) {
      settingsDrawerComponent.destroy();
      settingsDrawerComponent = null;
    }
    if (victoryModalComponent) {
      victoryModalComponent.destroy();
      victoryModalComponent = null;
    }
    while (unsubscribers.length > 0) {
      const unsub = unsubscribers.pop();
      if (typeof unsub === 'function') unsub();
    }
    sfxEngine.dispose();
    gistSync.dispose();
    mounted = false;
  }

  const api = Object.freeze({
    start,
    destroy,
    render,
    startDailyWorkout,
    startWarmupSession,
    startTrackSession,
    startRevengeSession,
    startFirstGuidedDrill,
    startOpeningLine,
    startSparringSession,
    startBlindOpeningQuiz,
    advanceActiveStep,
    getCopilotState: () => ({ ...copilotState }),
    setWarmupMode,
    getTiltState: () => getLiveTiltState(),
    getEffectiveCopilotStatus: () => getEffectiveCopilotStatus(),
    openSosCoach,
    closeSosCoach,
    getSosCoachState,
    startSosCooldown,
    claimSosCooldownReward,
    startSosRevenge,
    startSosRetest,
    syncChessCom,
    unlinkChessCom,
    trainScoutLeak,
    scanChessComBlunders,
    openCareerAnalyzer,
    closeCareerAnalyzer,
    analyzeCareerHistory,
    scanCareerBlunders,
    setCareerTimeFilter,
    setCareerScopeFilter,
    handleCareerTargetSelect,
    getCareerAnalyzerState,
    sparReviewItem,
    getChessComState: () => getChessComProp(),
    getChessComProgression,
    getTopCoachPrescription,
    selectEloFormat,
    launchCoachPrescription,
    openGamesHub,
    setReviewSubTab,
    getReviewSubTab: () => getEffectiveReviewSubTab(),
    scanSingleChessComGame,
    sparChessComGame,
    getGameScanState: () => ({
      scanningGameUrl,
      scanResultsByUrl: { ...scanResultsByUrl },
    }),
    getActiveVictoryModal: () => activeVictoryModal,
    openSettings: () => {
      settingsOpen = true;
      renderSettingsDrawer();
    },
    closeSettings: () => {
      settingsOpen = false;
      renderSettingsDrawer();
    },
    getActiveSession: () => activeSession,
    getActiveOpeningSession: () => activeOpeningSession,
    getActiveSparringSession: () => activeSparringSession,
    handleSparringPlayerMove,
    handleSparringTakeback: () => handleSparringTakeback(activeSparringSession),
    handleSparringScrubPly: (ply) => handleSparringScrubPly(activeSparringSession, ply),
    handleSparringToggleEvalBar: () => handleSparringToggleEvalBar(activeSparringSession),
    handleSparringHint: () => handleSparringHint(activeSparringSession),
    handleSparringClockPresetChange: (preset) =>
      handleSparringClockPresetChange(activeSparringSession, preset),
    tickSparringClock: () => tickSparringClock(activeSparringSession),
    exportBackupJson,
    importBackupJson,
    triggerHaptic,
    handleSwUpdateReady,
    isPendingSwReload: () => pendingSwReload,
    i18n,
    profileStore,
    sfxEngine,
    progressionEngine,
    mistakeQueue,
    openingProgressStore,
    gistSync,
  });

  return api;
}

/**
 * Registers the offline-first service worker (./sw.js) when supported.
 * Only runs over http(s) and never throws, so headless/file:// contexts are safe.
 * @param {object} [env]
 * @returns {Promise<unknown>|null}
 */
export function registerServiceWorker(env = {}) {
  try {
    const nav = env.navigator ?? (typeof navigator !== 'undefined' ? navigator : null);
    const loc = env.location ?? (typeof location !== 'undefined' ? location : null);
    if (!nav || !nav.serviceWorker || typeof nav.serviceWorker.register !== 'function') return null;
    if (!loc || (loc.protocol !== 'http:' && loc.protocol !== 'https:')) return null;

    if (
      typeof nav.serviceWorker.addEventListener === 'function' &&
      (typeof env.onControllerChange === 'function' || typeof env.isSessionActive === 'function')
    ) {
      let swReloading = false;
      const hadController = Boolean(nav.serviceWorker.controller);
      nav.serviceWorker.addEventListener('controllerchange', () => {
        if (!hadController || swReloading) return;
        swReloading = true;
        if (typeof env.onControllerChange === 'function') {
          env.onControllerChange();
          return;
        }
        if (typeof env.isSessionActive === 'function' && env.isSessionActive()) {
          return;
        }
        if (loc && typeof loc.reload === 'function') {
          loc.reload();
        }
      });
    }

    return Promise.resolve(nav.serviceWorker.register('./sw.js'))
      .then((reg) => {
        if (reg && typeof reg.update === 'function') {
          Promise.resolve(reg.update()).catch(() => {});
        }
        return reg;
      })
      .catch(() => null);
  } catch (_err) {
    return null;
  }
}

// Browser auto-boot when mounted in src/index.html (#cn-app-root present)
if (typeof document !== 'undefined') {
  const autoBoot = () => {
    const root = document.getElementById('cn-app-root');
    if (root && !root.dataset.cnBooted) {
      root.dataset.cnBooted = 'true';
      const app = createChessNutsApp();
      app.start();
      registerServiceWorker({
        onControllerChange: () => app.handleSwUpdateReady(),
      });
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', autoBoot, { once: true });
  } else {
    autoBoot();
  }
}

export default createChessNutsApp;
