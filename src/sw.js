/**
 * ChessNuts offline-first service worker (CN-015).
 *
 * Zero-dependency classic worker script (no import/export) so it can be
 * registered with the default `type: 'classic'` in every modern browser.
 * - install: pre-caches the app shell (HTML, manifest, JS/CSS modules,
 *   locale dictionaries, and mascot/stage/piece/icon PNGs).
 * - activate: deletes outdated `chessnuts-pwa-*` caches.
 * - fetch: same-origin GET requests use instant-boot Stale-While-Revalidate
 *   (return cached response immediately and refresh cache in background via
 *   `event.waitUntil`, with clean offline navigation fallback); cross-origin
 *   requests (e.g. Google Fonts) go to the network.
 */

const CACHE_PREFIX = 'chessnuts-pwa-';
const CACHE_NAME = 'chessnuts-pwa-v18';

const PRECACHE_URLS = [
  // App shell
  './index.html',
  './manifest.webmanifest',
  './app.js',

  // Theme
  './theme/index.js',
  './theme/palette.js',
  './theme/theme.js',
  './theme/tokens.css',

  // Logic modules
  './i18n/index.js',
  './state/profileStore.js',
  './audio/sfxEngine.js',
  './chess/boardController.js',
  './chess/pgnParser.js',
  './chess/sparringBot.js',
  './chess/blunderScanner.js',
  './chess/blunderWorker.js',
  './integrations/chessComApi.js',
  './integrations/careerAnalyzer.js',
  './drills/cctEngine.js',
  './drills/dailySession.js',
  './drills/mistakeQueue.js',
  './drills/openingLineRunner.js',
  './drills/readinessEngine.js',
  './gamification/progressionEngine.js',
  './sync/gistSync.js',
  './data/mvpDrills.js',
  './data/openingLibrary.js',
  './data/capablancaStudies.js',
  './data/tacticsPack.js',
  './data/middlegamePack.js',

  // Components (JS)
  './components/index.js',
  './components/domUtils.js',
  './components/BottomTabBar.js',
  './components/CareerAnalyzerView.js',
  './components/CctRadarBar.js',
  './components/ChessBoard.js',
  './components/HomeHeroCard.js',
  './components/MascotCoachBar.js',
  './components/OakProfileView.js',
  './components/OnboardingFlow.js',
  './components/OpeningCourseView.js',
  './components/OpeningsLibraryView.js',
  './components/ReviewQueueView.js',
  './components/SessionCompleteModal.js',
  './components/SessionProgressBar.js',
  './components/SettingsDrawer.js',
  './components/SosCoachView.js',
  './components/SparringControls.js',
  './components/TrainHub.js',

  // Components (CSS)
  './components/components.css',
  './components/AppShell.css',
  './components/BottomTabBar.css',
  './components/CareerAnalyzerView.css',
  './components/CctRadarBar.css',
  './components/ChessBoard.css',
  './components/HomeHeroCard.css',
  './components/MascotCoachBar.css',
  './components/OakProfileView.css',
  './components/OnboardingFlow.css',
  './components/OpeningCourseView.css',
  './components/OpeningsLibraryView.css',
  './components/ReviewQueueView.css',
  './components/SessionCompleteModal.css',
  './components/SessionProgressBar.css',
  './components/SettingsDrawer.css',
  './components/SosCoachView.css',
  './components/SparringControls.css',
  './components/TrainHub.css',

  // Locale dictionaries
  '../locales/en.json',
  '../locales/fr.json',

  // Brand, mascot, and icon images
  '../mobile/logo.png',
  '../mobile/coach_nutty.png',
  '../mobile/icon-192.png',
  '../mobile/icon-512.png',
  '../mobile/icon-maskable-512.png',

  // Growth stage images
  '../mobile/stage_1_acorn.png',
  '../mobile/stage_2_sprout.png',
  '../mobile/stage_3_sapling.png',
  '../mobile/stage_4_oak.png',

  // Wooden piece set
  '../mobile/pieces/wood/wk.png',
  '../mobile/pieces/wood/wq.png',
  '../mobile/pieces/wood/wr.png',
  '../mobile/pieces/wood/wb.png',
  '../mobile/pieces/wood/wn.png',
  '../mobile/pieces/wood/wp.png',
  '../mobile/pieces/wood/bk.png',
  '../mobile/pieces/wood/bq.png',
  '../mobile/pieces/wood/br.png',
  '../mobile/pieces/wood/bb.png',
  '../mobile/pieces/wood/bn.png',
  '../mobile/pieces/wood/bp.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch (_err) {
    return;
  }
  // Cross-origin requests (e.g. Google Fonts) are left to the network.
  if (url.origin !== self.location.origin) return;

  const isNavigate = request.mode === 'navigate';
  const matchOptions = isNavigate ? { ignoreSearch: true } : undefined;

  const updatePromise = fetch(request).then((response) => {
    if (response && response.ok && response.type === 'basic') {
      const copy = response.clone();
      return caches
        .open(CACHE_NAME)
        .then((cache) => cache.put(request, copy))
        .then(() => response)
        .catch(() => response);
    }
    return response;
  });

  // Stale-While-Revalidate: keep the worker alive for background cache refresh without failing offline.
  event.waitUntil(updatePromise.catch(() => {}));

  event.respondWith(
    caches.match(request, matchOptions).then((cached) => {
      if (cached) {
        return cached;
      }
      return updatePromise.catch((err) => {
        if (isNavigate) {
          return caches.match('./index.html').then((shell) => {
            if (shell) return shell;
            throw err;
          });
        }
        throw err;
      });
    })
  );
});
