/**
 * ChessNuts Bidirectional Private GitHub Gist Sync Engine
 *
 * Zero-dependency vanilla ESM sync client for cross-device progress sync
 * (PC <-> mobile PWA) using a private GitHub Gist keyed by player profile
 * (e.g. Chess.com handle `HK43M`).
 *
 * Synchronizes all 4 ChessNuts stores with conflict-free smart merging:
 *  - `chessnuts_profile` (onboarding, skill band, opening tier, settings)
 *  - `chessnuts_progression` (XP, nuts, streaks, shields, quests, shop, badges, blunder jar)
 *  - `chessnuts_mistake_queue` (spaced-repetition mistake entries)
 *  - `chessnuts_opening_progress` (mastered opening lines & completed course nodes)
 */

import { STORAGE_KEYS } from '../state/profileStore.js';
import { PROGRESSION_STORAGE_KEY } from '../gamification/progressionEngine.js';
import { MISTAKE_QUEUE_STORAGE_KEY } from '../drills/mistakeQueue.js';
import { OPENING_PROGRESS_STORAGE_KEY } from '../drills/openingLineRunner.js';
import { LOCALE_STORAGE_KEY } from '../i18n/index.js';

export const DEFAULT_SYNC_PROFILE = 'HK43M';
export const GITHUB_API_BASE = 'https://api.github.com';
export const SYNC_CONFIG_STORAGE_KEY = STORAGE_KEYS.SYNC_CONFIG;
export const SYNC_SNAPSHOT_SCHEMA = 'chessnuts-pwa-v3';

function getGlobalStorage() {
  try {
    if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
      return globalThis.localStorage;
    }
  } catch {
    // Ignore storage access errors in restricted privacy contexts.
  }
  return null;
}

function getGlobalFetch() {
  if (typeof globalThis !== 'undefined' && typeof globalThis.fetch === 'function') {
    return globalThis.fetch.bind(globalThis);
  }
  return null;
}

/**
 * Sanitize a player profile / Chess.com username for safe Gist filenames.
 *
 * @param {string | null | undefined} profile
 * @returns {string}
 */
export function sanitizeProfile(profile) {
  const cleaned = String(profile ?? '')
    .trim()
    .replace(/[^A-Za-z0-9_-]+/g, '');
  return cleaned || DEFAULT_SYNC_PROFILE;
}

/**
 * Build the canonical private Gist filename for a player profile.
 *
 * @param {string} profile
 * @returns {string}
 */
export function getGistFilename(profile) {
  return `chessnuts-progress-${sanitizeProfile(profile).toLowerCase()}.json`;
}

function buildGithubHeaders(token) {
  return {
    Authorization: `Bearer ${String(token || '').trim()}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'Content-Type': 'application/json',
  };
}

/**
 * Load persisted GitHub Gist sync configuration from storage.
 * Accepts both camelCase and legacy snake_case keys (`gist_id`, `last_sync`, `auto_sync`).
 *
 * @param {Pick<Storage, 'getItem'> | null} [storage]
 */
export function loadSyncConfig(storage = undefined) {
  const resolved = storage === undefined ? getGlobalStorage() : storage;
  const base = {
    token: '',
    profile: DEFAULT_SYNC_PROFILE,
    gistId: '',
    lastSync: '',
    autoSync: true,
  };

  if (!resolved || typeof resolved.getItem !== 'function') {
    return base;
  }

  try {
    const raw = resolved.getItem(SYNC_CONFIG_STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return base;

    return {
      token: typeof parsed.token === 'string' ? parsed.token.trim() : '',
      profile: sanitizeProfile(parsed.profile),
      gistId:
        typeof parsed.gistId === 'string'
          ? parsed.gistId.trim()
          : typeof parsed.gist_id === 'string'
            ? parsed.gist_id.trim()
            : '',
      lastSync:
        typeof parsed.lastSync === 'string'
          ? parsed.lastSync.trim()
          : typeof parsed.last_sync === 'string'
            ? parsed.last_sync.trim()
            : '',
      autoSync:
        parsed.autoSync !== undefined
          ? Boolean(parsed.autoSync)
          : parsed.auto_sync !== undefined
            ? Boolean(parsed.auto_sync)
            : true,
    };
  } catch {
    return base;
  }
}

/**
 * Save normalized GitHub Gist sync configuration to storage.
 *
 * @param {Partial<ReturnType<typeof loadSyncConfig>>} config
 * @param {Pick<Storage, 'getItem' | 'setItem'> | null} [storage]
 */
export function saveSyncConfig(config = {}, storage = undefined) {
  const resolved = storage === undefined ? getGlobalStorage() : storage;
  const current = loadSyncConfig(resolved);
  const nextProfile =
    config.profile !== undefined ? sanitizeProfile(config.profile) : current.profile;
  const profileChanged = nextProfile.toLowerCase() !== current.profile.toLowerCase();

  const next = {
    token: config.token !== undefined ? String(config.token || '').trim() : current.token,
    profile: nextProfile,
    gistId:
      config.gistId !== undefined
        ? String(config.gistId || '').trim()
        : profileChanged
          ? ''
          : current.gistId,
    lastSync:
      config.lastSync !== undefined ? String(config.lastSync || '').trim() : current.lastSync,
    autoSync: config.autoSync !== undefined ? Boolean(config.autoSync) : current.autoSync,
  };

  if (resolved && typeof resolved.setItem === 'function') {
    try {
      resolved.setItem(SYNC_CONFIG_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota / privacy errors.
    }
  }

  return next;
}

function safeParseJson(raw, fallback) {
  if (typeof raw !== 'string' || !raw.trim()) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return parsed === null || parsed === undefined ? fallback : parsed;
  } catch {
    return fallback;
  }
}

/**
 * Read a complete ChessNuts local state snapshot from storage.
 *
 * @param {Pick<Storage, 'getItem'> | null} [storage]
 * @param {string} [profile]
 * @param {string} [updatedAt]
 */
export function readLocalSnapshot(
  storage = undefined,
  profile = DEFAULT_SYNC_PROFILE,
  updatedAt = new Date().toISOString()
) {
  const resolved = storage === undefined ? getGlobalStorage() : storage;
  if (!resolved || typeof resolved.getItem !== 'function') {
    return {
      schema: SYNC_SNAPSHOT_SCHEMA,
      profileName: sanitizeProfile(profile),
      updatedAt,
      locale: null,
      profile: null,
      progression: null,
      mistakeQueue: [],
      openingProgress: { nodes: {} },
    };
  }

  const profileData = safeParseJson(resolved.getItem(STORAGE_KEYS.PROFILE), null);
  const progressionData = safeParseJson(resolved.getItem(PROGRESSION_STORAGE_KEY), null);
  const mistakeQueueData = safeParseJson(resolved.getItem(MISTAKE_QUEUE_STORAGE_KEY), []);
  const openingProgressData = safeParseJson(resolved.getItem(OPENING_PROGRESS_STORAGE_KEY), {
    nodes: {},
  });
  const localeRaw = resolved.getItem(LOCALE_STORAGE_KEY);
  const locale = localeRaw === 'en' || localeRaw === 'fr' ? localeRaw : null;

  return {
    schema: SYNC_SNAPSHOT_SCHEMA,
    profileName: sanitizeProfile(profile),
    updatedAt,
    locale,
    profile: profileData && typeof profileData === 'object' ? profileData : null,
    progression: progressionData && typeof progressionData === 'object' ? progressionData : null,
    mistakeQueue: Array.isArray(mistakeQueueData) ? mistakeQueueData : [],
    openingProgress:
      openingProgressData && typeof openingProgressData === 'object'
        ? openingProgressData
        : { nodes: {} },
  };
}

/**
 * Persist a merged ChessNuts snapshot back into local storage.
 *
 * @param {ReturnType<typeof readLocalSnapshot>} snapshot
 * @param {Pick<Storage, 'setItem'> | null} [storage]
 */
export function writeLocalSnapshot(snapshot, storage = undefined) {
  const resolved = storage === undefined ? getGlobalStorage() : storage;
  if (!resolved || typeof resolved.setItem !== 'function' || !snapshot) {
    return;
  }

  try {
    if (snapshot.profile && typeof snapshot.profile === 'object') {
      resolved.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(snapshot.profile));
      if (snapshot.profile.settings?.themeMode) {
        resolved.setItem(STORAGE_KEYS.THEME_MODE, snapshot.profile.settings.themeMode);
      }
      if (snapshot.profile.settings?.boardTheme) {
        resolved.setItem(STORAGE_KEYS.BOARD_THEME, snapshot.profile.settings.boardTheme);
      }
    }
    if (snapshot.progression && typeof snapshot.progression === 'object') {
      resolved.setItem(PROGRESSION_STORAGE_KEY, JSON.stringify(snapshot.progression));
    }
    if (Array.isArray(snapshot.mistakeQueue)) {
      resolved.setItem(MISTAKE_QUEUE_STORAGE_KEY, JSON.stringify(snapshot.mistakeQueue));
    }
    if (snapshot.openingProgress && typeof snapshot.openingProgress === 'object') {
      resolved.setItem(OPENING_PROGRESS_STORAGE_KEY, JSON.stringify(snapshot.openingProgress));
    }
    if (snapshot.locale === 'en' || snapshot.locale === 'fr') {
      resolved.setItem(LOCALE_STORAGE_KEY, snapshot.locale);
    }
  } catch {
    // Ignore storage quota / privacy errors.
  }
}

function mergeStringArrays(...lists) {
  const set = new Set();
  for (const list of lists) {
    if (!Array.isArray(list)) continue;
    for (const item of list) {
      if (typeof item === 'string' && item.length > 0) {
        set.add(item);
      }
    }
  }
  return Array.from(set).sort();
}

function mergeProfile(localProfile, remoteProfile, localUpdatedAt, remoteUpdatedAt) {
  if (!localProfile && !remoteProfile) return null;
  if (!localProfile) return { ...remoteProfile };
  if (!remoteProfile) return { ...localProfile };

  const remoteNewer = String(remoteUpdatedAt || '') > String(localUpdatedAt || '');
  const primary = remoteNewer ? remoteProfile : localProfile;
  const secondary = remoteNewer ? localProfile : remoteProfile;

  return {
    ...secondary,
    ...primary,
    onboardingCompleted: Boolean(
      localProfile.onboardingCompleted || remoteProfile.onboardingCompleted
    ),
    onboardingSkipped:
      Boolean(localProfile.onboardingCompleted || remoteProfile.onboardingCompleted)
        ? false
        : Boolean(localProfile.onboardingSkipped || remoteProfile.onboardingSkipped),
    settings: {
      ...(secondary.settings || {}),
      ...(primary.settings || {}),
    },
  };
}

function mergeBlunderJarLog(localLog, remoteLog) {
  const byDate = new Map();
  for (const list of [localLog, remoteLog]) {
    if (!Array.isArray(list)) continue;
    for (const entry of list) {
      if (!entry || typeof entry.date !== 'string') continue;
      const count = Math.max(0, Number(entry.count) || 0);
      if (count <= 0) continue;
      const prev = byDate.get(entry.date) || 0;
      byDate.set(entry.date, Math.max(prev, count));
    }
  }
  return Array.from(byDate.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, count]) => ({ date, count }));
}

function mergeQuests(localProg, remoteProg) {
  const localDate = String(localProg.questsDate || '');
  const remoteDate = String(remoteProg.questsDate || '');

  if (localDate > remoteDate) {
    return {
      questsDate: localDate,
      quests: Array.isArray(localProg.quests) ? localProg.quests : [],
    };
  }
  if (remoteDate > localDate) {
    return {
      questsDate: remoteDate,
      quests: Array.isArray(remoteProg.quests) ? remoteProg.quests : [],
    };
  }

  const localList = Array.isArray(localProg.quests) ? localProg.quests : [];
  const remoteList = Array.isArray(remoteProg.quests) ? remoteProg.quests : [];
  const byId = new Map();

  for (const q of [...localList, ...remoteList]) {
    if (!q || typeof q.id !== 'string') continue;
    const prev = byId.get(q.id);
    if (!prev) {
      byId.set(q.id, { ...q });
    } else {
      byId.set(q.id, {
        ...prev,
        ...q,
        progress: Math.max(Number(prev.progress) || 0, Number(q.progress) || 0),
        claimed: Boolean(prev.claimed || q.claimed),
      });
    }
  }

  return {
    questsDate: localDate || remoteDate || null,
    quests: Array.from(byId.values()),
  };
}

function mergeStats(localStats = {}, remoteStats = {}) {
  const minNullablePositive = (a, b) => {
    const validA = typeof a === 'number' && a > 0;
    const validB = typeof b === 'number' && b > 0;
    if (validA && validB) return Math.min(a, b);
    if (validA) return a;
    if (validB) return b;
    return null;
  };

  return {
    drillsCompleted: Math.max(
      Number(localStats.drillsCompleted) || 0,
      Number(remoteStats.drillsCompleted) || 0
    ),
    sessionsCompleted: Math.max(
      Number(localStats.sessionsCompleted) || 0,
      Number(remoteStats.sessionsCompleted) || 0
    ),
    flawlessSessions: Math.max(
      Number(localStats.flawlessSessions) || 0,
      Number(remoteStats.flawlessSessions) || 0
    ),
    cctFullScans: Math.max(
      Number(localStats.cctFullScans) || 0,
      Number(remoteStats.cctFullScans) || 0
    ),
    reflexHits: Math.max(
      Number(localStats.reflexHits) || 0,
      Number(remoteStats.reflexHits) || 0
    ),
    fastestReflexMs: minNullablePositive(localStats.fastestReflexMs, remoteStats.fastestReflexMs),
    openingChaptersCompleted: Math.max(
      Number(localStats.openingChaptersCompleted) || 0,
      Number(remoteStats.openingChaptersCompleted) || 0
    ),
    mistakesMastered: Math.max(
      Number(localStats.mistakesMastered) || 0,
      Number(remoteStats.mistakesMastered) || 0
    ),
  };
}

function mergeProgression(localProg, remoteProg) {
  if (!localProg && !remoteProg) return null;
  if (!localProg) return { ...remoteProg };
  if (!remoteProg) return { ...localProg };

  const localLifetime = Number(localProg.lifetimeNutsEarned) || 0;
  const remoteLifetime = Number(remoteProg.lifetimeNutsEarned) || 0;
  const nutsBalance =
    localLifetime > remoteLifetime
      ? Number(localProg.nutsBalance) || 0
      : remoteLifetime > localLifetime
        ? Number(remoteProg.nutsBalance) || 0
        : Math.max(Number(localProg.nutsBalance) || 0, Number(remoteProg.nutsBalance) || 0);

  const localDate = String(localProg.lastActiveDate || '');
  const remoteDate = String(remoteProg.lastActiveDate || '');
  let lastActiveDate = localDate || remoteDate || null;
  let streakCurrent = Math.max(
    Number(localProg.streakCurrent) || 0,
    Number(remoteProg.streakCurrent) || 0
  );
  if (localDate && remoteDate && localDate !== remoteDate) {
    if (localDate > remoteDate) {
      lastActiveDate = localDate;
      streakCurrent = Number(localProg.streakCurrent) || 0;
    } else {
      lastActiveDate = remoteDate;
      streakCurrent = Number(remoteProg.streakCurrent) || 0;
    }
  }

  const ownedItems = mergeStringArrays(['frame_classic'], localProg.ownedItems, remoteProg.ownedItems);
  const unlockedAchievements = mergeStringArrays(
    localProg.unlockedAchievements,
    remoteProg.unlockedAchievements
  );
  const mergedQuests = mergeQuests(localProg, remoteProg);

  return {
    xp: Math.max(Number(localProg.xp) || 0, Number(remoteProg.xp) || 0),
    nutsBalance,
    lifetimeNutsEarned: Math.max(localLifetime, remoteLifetime),
    streakCurrent,
    streakBest: Math.max(
      Number(localProg.streakBest) || 0,
      Number(remoteProg.streakBest) || 0
    ),
    lastActiveDate,
    streakFreezeCount: Math.min(
      2,
      Math.max(
        Number(localProg.streakFreezeCount) || 0,
        Number(remoteProg.streakFreezeCount) || 0
      )
    ),
    shieldSavedBanner: localProg.shieldSavedBanner || remoteProg.shieldSavedBanner || null,
    questsDate: mergedQuests.questsDate,
    quests: mergedQuests.quests,
    blunderJarLog: mergeBlunderJarLog(localProg.blunderJarLog, remoteProg.blunderJarLog),
    ownedItems,
    equippedFrame:
      localProg.equippedFrame && ownedItems.includes(localProg.equippedFrame)
        ? localProg.equippedFrame
        : remoteProg.equippedFrame && ownedItems.includes(remoteProg.equippedFrame)
          ? remoteProg.equippedFrame
          : 'frame_classic',
    equippedBoardTheme: localProg.equippedBoardTheme || remoteProg.equippedBoardTheme || 'woodland',
    unlockedAchievements,
    stats: mergeStats(localProg.stats, remoteProg.stats),
  };
}

function mistakeActivityTimestamp(entry) {
  const reviewed = typeof entry?.lastReviewedAt === 'string' ? entry.lastReviewedAt : '';
  const added = typeof entry?.addedAt === 'string' ? entry.addedAt : '';
  return reviewed > added ? reviewed : added;
}

function mergeMistakeQueues(localQueue, remoteQueue) {
  const byId = new Map();
  const ingest = (list) => {
    if (!Array.isArray(list)) return;
    for (const item of list) {
      if (!item || typeof item.id !== 'string' || !item.id) continue;
      const existing = byId.get(item.id);
      if (!existing) {
        byId.set(item.id, { ...item });
        continue;
      }

      const tsExisting = mistakeActivityTimestamp(existing);
      const tsIncoming = mistakeActivityTimestamp(item);
      const newer = tsIncoming > tsExisting ? item : existing;
      const older = tsIncoming > tsExisting ? existing : item;
      const sameTs = tsIncoming === tsExisting;

      const addedAt =
        existing.addedAt && item.addedAt
          ? existing.addedAt < item.addedAt
            ? existing.addedAt
            : item.addedAt
          : existing.addedAt || item.addedAt || null;

      byId.set(item.id, {
        ...older,
        ...newer,
        addedAt,
        mistakeCount: Math.max(
          Number(existing.mistakeCount) || 1,
          Number(item.mistakeCount) || 1
        ),
        cleanStreak: sameTs
          ? Math.max(Number(existing.cleanStreak) || 0, Number(item.cleanStreak) || 0)
          : Number(newer.cleanStreak) || 0,
        mastered: sameTs ? Boolean(existing.mastered || item.mastered) : Boolean(newer.mastered),
      });
    }
  };

  ingest(localQueue);
  ingest(remoteQueue);

  return Array.from(byId.values()).sort((a, b) => String(a.id).localeCompare(String(b.id)));
}

function mergeOpeningProgress(localProgress, remoteProgress) {
  const result = {};
  const nodes = {};

  const openingIds = new Set();
  for (const src of [localProgress, remoteProgress]) {
    if (!src || typeof src !== 'object') continue;
    for (const key of Object.keys(src)) {
      if (key !== 'nodes' && Array.isArray(src[key])) {
        openingIds.add(key);
      }
    }
  }

  for (const openingId of Array.from(openingIds).sort()) {
    result[openingId] = mergeStringArrays(localProgress?.[openingId], remoteProgress?.[openingId]);
  }

  const nodeOpeningIds = new Set();
  for (const src of [localProgress?.nodes, remoteProgress?.nodes]) {
    if (!src || typeof src !== 'object') continue;
    for (const key of Object.keys(src)) {
      if (Array.isArray(src[key])) {
        nodeOpeningIds.add(key);
      }
    }
  }

  for (const openingId of Array.from(nodeOpeningIds).sort()) {
    nodes[openingId] = mergeStringArrays(
      localProgress?.nodes?.[openingId],
      remoteProgress?.nodes?.[openingId]
    );
  }

  result.nodes = nodes;
  return result;
}

/**
 * Conflict-free bidirectional merge of two ChessNuts snapshots.
 *
 * @param {ReturnType<typeof readLocalSnapshot> | null} localSnapshot
 * @param {ReturnType<typeof readLocalSnapshot> | null} remoteSnapshot
 * @param {{ profile?: string, nowIso?: string }} [options]
 */
export function mergeSnapshots(
  localSnapshot,
  remoteSnapshot,
  { profile = DEFAULT_SYNC_PROFILE, nowIso = new Date().toISOString() } = {}
) {
  const local = localSnapshot && typeof localSnapshot === 'object' ? localSnapshot : {};
  const remote = remoteSnapshot && typeof remoteSnapshot === 'object' ? remoteSnapshot : {};

  return {
    schema: SYNC_SNAPSHOT_SCHEMA,
    profileName: sanitizeProfile(profile || local.profileName || remote.profileName),
    updatedAt: nowIso,
    locale: local.locale || remote.locale || null,
    profile: mergeProfile(local.profile, remote.profile, local.updatedAt, remote.updatedAt),
    progression: mergeProgression(local.progression, remote.progression),
    mistakeQueue: mergeMistakeQueues(local.mistakeQueue, remote.mistakeQueue),
    openingProgress: mergeOpeningProgress(local.openingProgress, remote.openingProgress),
  };
}

function stableSyncPayloadFingerprint(snapshot) {
  if (!snapshot || typeof snapshot !== 'object') return '';
  return JSON.stringify({
    schema: snapshot.schema || SYNC_SNAPSHOT_SCHEMA,
    profileName: snapshot.profileName || DEFAULT_SYNC_PROFILE,
    locale: snapshot.locale || null,
    profile: snapshot.profile || null,
    progression: snapshot.progression || null,
    mistakeQueue: Array.isArray(snapshot.mistakeQueue) ? snapshot.mistakeQueue : [],
    openingProgress: snapshot.openingProgress || { nodes: {} },
  });
}

async function extractGistFileJson(gistObj, filename, headers, fetchFn) {
  const files = gistObj?.files;
  if (!files || typeof files !== 'object') return null;
  const entry = files[filename];
  if (!entry) return null;

  if (entry.truncated && entry.raw_url) {
    const rawResp = await fetchFn(entry.raw_url, { headers });
    if (!rawResp.ok) {
      const err = new Error(`GitHub raw Gist error (HTTP ${rawResp.status})`);
      err.status = rawResp.status;
      throw err;
    }
    return rawResp.json();
  }

  return safeParseJson(entry.content, null);
}

async function findOrCreateGist({ token, profile, gistId, initialSnapshot, fetchFn }) {
  const headers = buildGithubHeaders(token);
  const cleanProfile = sanitizeProfile(profile);
  const filename = getGistFilename(cleanProfile);

  // 1. Direct lookup using cached gistId
  if (gistId) {
    const resp = await fetchFn(`${GITHUB_API_BASE}/gists/${encodeURIComponent(gistId)}`, {
      method: 'GET',
      headers,
    });
    if (resp.ok) {
      const gistObj = await resp.json();
      const remoteData = await extractGistFileJson(gistObj, filename, headers, fetchFn);
      if (remoteData !== null) {
        return { gistId: gistObj.id, remoteSnapshot: remoteData, created: false };
      }
      // Existing gist found, but file for this profile isn't there yet
      return { gistId: gistObj.id, remoteSnapshot: null, created: false };
    }
    if (resp.status === 401 || resp.status === 403) {
      const err = new Error(`GitHub auth failed (HTTP ${resp.status})`);
      err.status = resp.status;
      throw err;
    }
  }

  // 2. Auto-discover among the authenticated user's gists
  const listResp = await fetchFn(`${GITHUB_API_BASE}/gists?per_page=100`, {
    method: 'GET',
    headers,
  });
  if (!listResp.ok) {
    const err = new Error(`GitHub Gist list failed (HTTP ${listResp.status})`);
    err.status = listResp.status;
    throw err;
  }
  const summaries = await listResp.json();
  if (Array.isArray(summaries)) {
    const match = summaries.find((item) => item?.files && Object.prototype.hasOwnProperty.call(item.files, filename));
    if (match && match.id) {
      const fullResp = await fetchFn(`${GITHUB_API_BASE}/gists/${encodeURIComponent(match.id)}`, {
        method: 'GET',
        headers,
      });
      if (!fullResp.ok) {
        const err = new Error(`GitHub Gist fetch failed (HTTP ${fullResp.status})`);
        err.status = fullResp.status;
        throw err;
      }
      const gistObj = await fullResp.json();
      const remoteData = await extractGistFileJson(gistObj, filename, headers, fetchFn);
      return { gistId: gistObj.id, remoteSnapshot: remoteData, created: false };
    }
  }

  // 3. Create a brand-new secret Gist
  const createResp = await fetchFn(`${GITHUB_API_BASE}/gists`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      description: `ChessNuts Sync (${cleanProfile})`,
      public: false,
      files: {
        [filename]: {
          content: JSON.stringify(initialSnapshot, null, 2),
        },
      },
    }),
  });
  if (!createResp.ok) {
    const err = new Error(`GitHub Gist create failed (HTTP ${createResp.status})`);
    err.status = createResp.status;
    throw err;
  }
  const created = await createResp.json();
  return { gistId: created.id, remoteSnapshot: initialSnapshot, created: true };
}

/**
 * Create a reactive ChessNuts GitHub Gist Sync client.
 *
 * @param {object} [options]
 * @param {Pick<Storage, 'getItem' | 'setItem'> | null} [options.storage]
 * @param {typeof fetch | null} [options.fetchFn]
 * @param {() => Date | number} [options.now]
 * @param {(merged: ReturnType<typeof mergeSnapshots>) => void} [options.onMerged]
 * @param {number} [options.debounceMs=2500]
 */
export function createGistSyncClient({
  storage = undefined,
  fetchFn = undefined,
  now = () => Date.now(),
  onMerged = null,
  debounceMs = 2500,
} = {}) {
  const resolvedStorage = storage === undefined ? getGlobalStorage() : storage;
  const resolvedFetch = fetchFn === undefined ? getGlobalFetch() : fetchFn;

  let config = loadSyncConfig(resolvedStorage);
  let status = {
    syncing: false,
    ok: null,
    lastSync: config.lastSync || '',
    error: null,
    errorCode: null,
    gistId: config.gistId || '',
    profile: config.profile,
  };
  let inFlightPromise = null;
  let debounceTimer = null;
  const listeners = new Set();

  function getNowIso() {
    const raw = now();
    const d = raw instanceof Date ? raw : new Date(raw);
    return d.toISOString();
  }

  function getConfig() {
    return Object.freeze({ ...config });
  }

  function getStatus() {
    return Object.freeze({ ...status });
  }

  function notify() {
    const snap = getStatus();
    for (const listener of Array.from(listeners)) {
      listener(snap);
    }
  }

  function updateConfig(partial = {}) {
    config = saveSyncConfig(partial, resolvedStorage);
    status = {
      ...status,
      profile: config.profile,
      gistId: config.gistId,
      lastSync: config.lastSync || status.lastSync,
    };
    notify();
    return getConfig();
  }

  function isConfigured() {
    return Boolean(config.token);
  }

  /**
   * Pull remote Gist, smart-merge with local storage, persist locally,
   * notify live stores, and push merged snapshot back if changed.
   */
  async function syncNow() {
    if (inFlightPromise) {
      return inFlightPromise;
    }

    config = loadSyncConfig(resolvedStorage);
    if (!config.token) {
      status = {
        ...status,
        syncing: false,
        ok: false,
        error: 'missing_token',
        errorCode: 'missing_token',
      };
      notify();
      return { ok: false, errorCode: 'missing_token', error: 'missing_token' };
    }

    if (typeof resolvedFetch !== 'function') {
      status = {
        ...status,
        syncing: false,
        ok: false,
        error: 'network_unavailable',
        errorCode: 'network_unavailable',
      };
      notify();
      return { ok: false, errorCode: 'network_unavailable', error: 'network_unavailable' };
    }

    status = {
      ...status,
      syncing: true,
      error: null,
      errorCode: null,
      profile: config.profile,
    };
    notify();

    inFlightPromise = (async () => {
      try {
        const nowIso = getNowIso();
        const localSnapshot = readLocalSnapshot(resolvedStorage, config.profile, nowIso);

        const { gistId, remoteSnapshot, created } = await findOrCreateGist({
          token: config.token,
          profile: config.profile,
          gistId: config.gistId,
          initialSnapshot: localSnapshot,
          fetchFn: resolvedFetch,
        });

        const merged = mergeSnapshots(localSnapshot, remoteSnapshot, {
          profile: config.profile,
          nowIso,
        });

        const localChanged =
          stableSyncPayloadFingerprint(localSnapshot) !== stableSyncPayloadFingerprint(merged);
        writeLocalSnapshot(merged, resolvedStorage);
        if (localChanged && typeof onMerged === 'function') {
          onMerged(merged);
        }

        let updatedRemote = false;
        const remoteNeedsPatch =
          !created &&
          (!remoteSnapshot ||
            stableSyncPayloadFingerprint(remoteSnapshot) !== stableSyncPayloadFingerprint(merged));

        if (remoteNeedsPatch) {
          const filename = getGistFilename(config.profile);
          const patchResp = await resolvedFetch(
            `${GITHUB_API_BASE}/gists/${encodeURIComponent(gistId)}`,
            {
              method: 'PATCH',
              headers: buildGithubHeaders(config.token),
              body: JSON.stringify({
                files: {
                  [filename]: {
                    content: JSON.stringify(merged, null, 2),
                  },
                },
              }),
            }
          );
          if (!patchResp.ok) {
            const err = new Error(`GitHub Gist update failed (HTTP ${patchResp.status})`);
            err.status = patchResp.status;
            throw err;
          }
          updatedRemote = true;
        }

        config = saveSyncConfig(
          {
            token: config.token,
            profile: config.profile,
            gistId,
            lastSync: nowIso,
            autoSync: config.autoSync,
          },
          resolvedStorage
        );

        status = {
          syncing: false,
          ok: true,
          lastSync: nowIso,
          error: null,
          errorCode: null,
          gistId,
          profile: config.profile,
        };
        notify();

        return {
          ok: true,
          gistId,
          lastSync: nowIso,
          created,
          updatedRemote,
          localChanged,
          merged,
        };
      } catch (err) {
        const httpStatus = err && typeof err.status === 'number' ? err.status : null;
        const errorCode =
          httpStatus === 401 || httpStatus === 403
            ? 'auth_error'
            : httpStatus
              ? `http_${httpStatus}`
              : 'network_error';
        status = {
          ...status,
          syncing: false,
          ok: false,
          error: errorCode,
          errorCode,
        };
        notify();
        return { ok: false, errorCode, error: err?.message || errorCode };
      } finally {
        inFlightPromise = null;
      }
    })();

    return inFlightPromise;
  }

  /**
   * Schedule a debounced non-blocking background sync when configured and autoSync is on.
   */
  function scheduleAutoSync() {
    if (!config.token || !config.autoSync) return false;
    if (debounceTimer !== null) {
      clearTimeout(debounceTimer);
    }
    debounceTimer = setTimeout(() => {
      debounceTimer = null;
      syncNow().catch(() => {});
    }, Math.max(0, Number(debounceMs) || 0));
    return true;
  }

  function subscribe(listener) {
    if (typeof listener !== 'function') return () => {};
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }

  function dispose() {
    if (debounceTimer !== null) {
      clearTimeout(debounceTimer);
      debounceTimer = null;
    }
    listeners.clear();
  }

  return Object.freeze({
    getConfig,
    updateConfig,
    getStatus,
    isConfigured,
    syncNow,
    scheduleAutoSync,
    subscribe,
    dispose,
  });
}

export default createGistSyncClient;
