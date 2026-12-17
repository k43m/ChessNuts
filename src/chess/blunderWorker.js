/**
 * ChessNuts Personal Blunder Scanner ESM Web Worker (CN-067 — V3.2)
 *
 * Runs `scanGamesForBlunders` off the UI main thread and streams per-game
 * progress events back to `src/app.js`.
 */

import { scanGamesForBlunders } from './blunderScanner.js';

self.onmessage = (event) => {
  try {
    const payload = event && event.data && typeof event.data === 'object' ? event.data : {};
    const { username, games, options = {} } = payload;

    const blunders = scanGamesForBlunders(username, games, {
      ...options,
      onProgress: ({ current, total }) => {
        self.postMessage({ type: 'progress', current, total });
      },
    });

    self.postMessage({ type: 'done', blunders });
  } catch (err) {
    self.postMessage({
      type: 'error',
      message: err && err.message ? String(err.message) : 'Blunder scan failed',
    });
  }
};
