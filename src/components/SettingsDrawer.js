import { boardThemes } from '../theme/theme.js';
import {
  createEl,
  defaultT,
  mountIfContainer,
} from './domUtils.js';

const BOARD_THEME_ORDER = Object.freeze(['woodland', 'oakWood', 'tealClub']);
const OPENING_TIER_ORDER = Object.freeze(['under_1000', '1000_to_1400']);

function normalizeOpeningTier(value) {
  return OPENING_TIER_ORDER.includes(value) ? value : 'under_1000';
}

/**
 * Create the slide-over SettingsDrawer component (Spec 00 Section 3.4).
 *
 * @param {object} [options]
 * @param {HTMLElement} [options.container]
 * @param {(key: string, params?: Record<string, string | number>) => string} [options.t]
 * @param {boolean} [options.open=false]
 * @param {'en' | 'fr'} [options.locale='en']
 * @param {'dark' | 'light'} [options.colorMode='dark']
 * @param {'woodland' | 'oakWood' | 'tealClub'} [options.boardTheme='woodland']
 * @param {string[]} [options.unlockedBoards=['woodland']]
 * @param {boolean} [options.sfxEnabled=true]
 * @param {boolean} [options.voiceEnabled=false]
 * @param {boolean} [options.unlockAll=false]
 * @param {boolean} [options.advancedExpanded=false]
 * @param {() => void} [options.onClose]
 * @param {(locale: 'en' | 'fr') => void} [options.onLocaleChange]
 * @param {(mode: 'dark' | 'light') => void} [options.onColorModeChange]
 * @param {(themeId: 'woodland' | 'oakWood' | 'tealClub') => void} [options.onBoardThemeChange]
 * @param {(enabled: boolean) => void} [options.onSfxToggle]
 * @param {(enabled: boolean) => void} [options.onVoiceToggle]
 * @param {() => void} [options.onConfigureVoice]
 * @param {() => void} [options.onOpenSync]
 * @param {{ profile?: string, token?: string, gistId?: string, lastSync?: string, autoSync?: boolean }} [options.syncConfig]
 * @param {{ syncing?: boolean, ok?: boolean | null, lastSync?: string, errorCode?: string | null, gistId?: string }} [options.syncStatus]
 * @param {(partial: { profile?: string, token?: string, autoSync?: boolean }) => void} [options.onSyncConfigChange]
 * @param {() => void} [options.onSyncNow]
 * @param {(enabled: boolean) => void} [options.onUnlockAllToggle]
 * @param {'under_1000' | '1000_to_1400'} [options.openingTier='under_1000']
 * @param {(tierId: 'under_1000' | '1000_to_1400') => void} [options.onOpeningTierChange]
 * @param {() => (boolean | { ok?: boolean } | void | Promise<boolean | { ok?: boolean } | void>)} [options.onExportBackup]
 * @param {(jsonText: string) => (boolean | { ok?: boolean } | Promise<boolean | { ok?: boolean }>)} [options.onImportBackup]
 */
export function createSettingsDrawer(options = {}) {
  const titleId = `cn-settings-title-${Math.random().toString(36).slice(2, 8)}`;

  const state = {
    t: typeof options.t === 'function' ? options.t : defaultT,
    open: Boolean(options.open),
    locale: options.locale === 'fr' ? 'fr' : 'en',
    colorMode: options.colorMode === 'light' ? 'light' : 'dark',
    boardTheme: boardThemes[options.boardTheme] ? options.boardTheme : 'woodland',
    unlockedBoards: Array.isArray(options.unlockedBoards)
      ? [...options.unlockedBoards]
      : ['woodland'],
    sfxEnabled: options.sfxEnabled !== undefined ? Boolean(options.sfxEnabled) : true,
    voiceEnabled: Boolean(options.voiceEnabled),
    unlockAll: Boolean(options.unlockAll),
    advancedExpanded: Boolean(options.advancedExpanded),
    syncExpanded: Boolean(options.syncExpanded),
    syncConfig: {
      profile: options.syncConfig?.profile || 'HK43M',
      token: options.syncConfig?.token || '',
      gistId: options.syncConfig?.gistId || '',
      lastSync: options.syncConfig?.lastSync || '',
      autoSync: options.syncConfig?.autoSync !== undefined ? Boolean(options.syncConfig.autoSync) : true,
    },
    syncStatus: {
      syncing: Boolean(options.syncStatus?.syncing),
      ok: options.syncStatus?.ok ?? null,
      lastSync: options.syncStatus?.lastSync || options.syncConfig?.lastSync || '',
      errorCode: options.syncStatus?.errorCode || null,
      gistId: options.syncStatus?.gistId || options.syncConfig?.gistId || '',
    },
    onClose: typeof options.onClose === 'function' ? options.onClose : () => {},
    onLocaleChange: typeof options.onLocaleChange === 'function' ? options.onLocaleChange : () => {},
    onColorModeChange:
      typeof options.onColorModeChange === 'function' ? options.onColorModeChange : () => {},
    onBoardThemeChange:
      typeof options.onBoardThemeChange === 'function' ? options.onBoardThemeChange : () => {},
    onSfxToggle: typeof options.onSfxToggle === 'function' ? options.onSfxToggle : () => {},
    onVoiceToggle: typeof options.onVoiceToggle === 'function' ? options.onVoiceToggle : () => {},
    onConfigureVoice:
      typeof options.onConfigureVoice === 'function' ? options.onConfigureVoice : () => {},
    onOpenSync: typeof options.onOpenSync === 'function' ? options.onOpenSync : () => {},
    onSyncConfigChange:
      typeof options.onSyncConfigChange === 'function' ? options.onSyncConfigChange : () => {},
    onSyncNow: typeof options.onSyncNow === 'function' ? options.onSyncNow : () => {},
    onUnlockAllToggle:
      typeof options.onUnlockAllToggle === 'function' ? options.onUnlockAllToggle : () => {},
    openingTier: normalizeOpeningTier(options.openingTier),
    onOpeningTierChange:
      typeof options.onOpeningTierChange === 'function' ? options.onOpeningTierChange : () => {},
    onExportBackup: typeof options.onExportBackup === 'function' ? options.onExportBackup : null,
    onImportBackup: typeof options.onImportBackup === 'function' ? options.onImportBackup : null,
    backupStatus: null,
  };

  const root = createEl('div', {
    className: 'cn-settings',
    attrs: { hidden: !state.open },
  });

  function onKeyDown(event) {
    if (!state.open) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      state.open = false;
      render();
      state.onClose();
    }
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', onKeyDown);
  }

  function isBoardUnlocked(themeId) {
    if (themeId === 'woodland' || state.unlockAll) return true;
    return state.unlockedBoards.includes(themeId);
  }

  function tWithFallback(key, fallbackEn, fallbackFr) {
    const resolved = state.t(key);
    if (resolved && resolved !== key && !resolved.startsWith('[missing:')) {
      return resolved;
    }
    return state.locale === 'fr' ? fallbackFr : fallbackEn;
  }

  function formatSyncStatusText() {
    if (state.syncStatus.syncing) {
      return tWithFallback('settings.sync.status_syncing', 'Syncing with GitHub Gist…', 'Synchronisation GitHub Gist…');
    }
    if (state.syncStatus.errorCode === 'missing_token') {
      return tWithFallback(
        'settings.sync.error_missing_token',
        'Add a GitHub token with "gist" scope to sync.',
        'Ajoutez un token GitHub (droit « gist ») pour synchroniser.'
      );
    }
    if (state.syncStatus.errorCode === 'auth_error') {
      return tWithFallback(
        'settings.sync.error_auth',
        'Invalid GitHub token or missing "gist" permission (401/403).',
        'Token GitHub invalide ou sans droit « gist » (401/403).'
      );
    }
    if (state.syncStatus.errorCode) {
      return tWithFallback(
        'settings.sync.error_network',
        'Could not reach GitHub Gist (offline?).',
        'Impossible de joindre GitHub Gist (hors ligne ?).'
      );
    }
    const last = state.syncStatus.lastSync || state.syncConfig.lastSync;
    if (last) {
      const formatted = last.replace('T', ' ').slice(0, 16) + ' UTC';
      const prefix = tWithFallback('settings.sync.status_synced', 'Last synced:', 'Dernière synchro :');
      return `${prefix} ${formatted}`;
    }
    return tWithFallback(
      'settings.sync.status_idle',
      'Private Gist sync keeps PC & mobile progress merged.',
      'Un Gist privé fusionne votre progression entre PC et mobile.'
    );
  }

  function buildSyncPanel() {
    const profileInput = createEl('input', {
      className: 'cn-settings__input',
      attrs: {
        type: 'text',
        value: state.syncConfig.profile || 'HK43M',
        placeholder: 'HK43M',
        autocomplete: 'username',
        'aria-label': tWithFallback(
          'settings.sync.profile_label',
          'Profile / Chess.com username',
          'Pseudo / compte Chess.com'
        ),
      },
      on: {
        change: (e) => {
          const val = e.target.value;
          state.syncConfig.profile = val;
          state.onSyncConfigChange({ profile: val });
        },
      },
    });

    const tokenInput = createEl('input', {
      className: 'cn-settings__input',
      attrs: {
        type: 'password',
        value: state.syncConfig.token || '',
        placeholder: 'ghp_…',
        autocomplete: 'off',
        'aria-label': tWithFallback(
          'settings.sync.token_label',
          'GitHub Token (gist scope)',
          'Token GitHub (scope gist)'
        ),
      },
      on: {
        change: (e) => {
          const val = e.target.value;
          state.syncConfig.token = val;
          state.onSyncConfigChange({ token: val });
        },
      },
    });

    const statusClass = state.syncStatus.errorCode
      ? 'cn-settings__sync-status is-error'
      : state.syncStatus.ok === true
        ? 'cn-settings__sync-status is-ok'
        : 'cn-settings__sync-status';

    return createEl('div', { className: 'cn-settings__sync-panel', dataset: { panel: 'gist-sync' } }, [
      createEl('label', { className: 'cn-settings__field' }, [
        createEl('span', {
          className: 'cn-settings__field-label',
          text: tWithFallback(
            'settings.sync.profile_label',
            'Profile / Chess.com username',
            'Pseudo / compte Chess.com'
          ),
        }),
        profileInput,
      ]),
      createEl('label', { className: 'cn-settings__field' }, [
        createEl('span', {
          className: 'cn-settings__field-label',
          text: tWithFallback(
            'settings.sync.token_label',
            'GitHub Token (gist scope)',
            'Token GitHub (droit gist)'
          ),
        }),
        tokenInput,
      ]),
      buildToggleSwitch(
        tWithFallback('settings.sync.auto_label', 'Auto-sync progress', 'Synchro auto'),
        state.syncConfig.autoSync,
        'autoSync',
        (next) => {
          state.syncConfig.autoSync = next;
          state.onSyncConfigChange({ autoSync: next });
          render();
        }
      ),
      createEl('button', {
        type: 'button',
        className: 'cn-settings__sync-btn',
        dataset: { action: 'sync-now' },
        attrs: { disabled: state.syncStatus.syncing },
        text: state.syncStatus.syncing
          ? tWithFallback('settings.sync.btn_syncing', 'Syncing…', 'Synchronisation…')
          : tWithFallback('settings.sync.btn_sync_now', 'Sync now', 'Synchroniser maintenant'),
        on: {
          click: () => {
            state.syncConfig.profile = profileInput.value;
            state.syncConfig.token = tokenInput.value;
            state.onSyncConfigChange({
              profile: profileInput.value,
              token: tokenInput.value,
            });
            state.onSyncNow();
          },
        },
      }),
      createEl('p', {
        className: statusClass,
        attrs: { role: 'status', 'aria-live': 'polite' },
        text: formatSyncStatusText(),
      }),
    ]);
  }

  function readFileAsText(file) {
    if (file && typeof file.text === 'function') {
      return file.text();
    }
    return new Promise((resolve, reject) => {
      if (typeof FileReader === 'undefined') {
        reject(new Error('FileReader unavailable'));
        return;
      }
      const reader = new FileReader();
      reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
      reader.onerror = () => reject(reader.error || new Error('File read error'));
      reader.readAsText(file);
    });
  }

  function isBackupResultOk(result) {
    if (result === true) return true;
    if (result && typeof result === 'object' && 'ok' in result) return Boolean(result.ok);
    return false;
  }

  function buildBackupSection() {
    const fileInput = createEl('input', {
      className: 'cn-settings__file-input',
      attrs: {
        type: 'file',
        accept: '.json,application/json',
        hidden: true,
        tabindex: '-1',
        'aria-hidden': 'true',
      },
      on: {
        change: async (event) => {
          const inputEl = event.target;
          const file = inputEl && inputEl.files ? inputEl.files[0] : null;
          if (!file) return;
          try {
            const text = await readFileAsText(file);
            if (!state.onImportBackup) {
              state.backupStatus = { type: 'error', key: 'import_error' };
            } else {
              const res = await state.onImportBackup(text);
              state.backupStatus = isBackupResultOk(res)
                ? { type: 'ok', key: 'imported_ok' }
                : { type: 'error', key: 'import_error' };
            }
          } catch {
            state.backupStatus = { type: 'error', key: 'import_error' };
          } finally {
            if (inputEl) inputEl.value = '';
            render();
          }
        },
      },
    });

    const exportBtn = createEl(
      'button',
      {
        type: 'button',
        className: 'cn-settings__backup-btn is-export',
        dataset: { action: 'export-backup' },
        on: {
          click: async () => {
            try {
              const res = state.onExportBackup ? await state.onExportBackup() : true;
              const failed =
                res === false || (res && typeof res === 'object' && 'ok' in res && !res.ok);
              state.backupStatus = failed
                ? { type: 'error', key: 'import_error' }
                : { type: 'ok', key: 'exported_ok' };
            } catch {
              state.backupStatus = { type: 'error', key: 'import_error' };
            }
            render();
          },
        },
      },
      [
        createEl('span', { attrs: { 'aria-hidden': 'true' }, text: '⬇' }),
        createEl('span', {
          text: tWithFallback('settings.backup.export_cta', 'Export JSON', 'Exporter JSON'),
        }),
      ]
    );

    const importBtn = createEl(
      'button',
      {
        type: 'button',
        className: 'cn-settings__backup-btn is-import',
        dataset: { action: 'import-backup' },
        on: {
          click: () => {
            fileInput.click();
          },
        },
      },
      [
        createEl('span', { attrs: { 'aria-hidden': 'true' }, text: '⬆' }),
        createEl('span', {
          text: tWithFallback('settings.backup.import_cta', 'Import JSON', 'Importer JSON'),
        }),
      ]
    );

    const sectionChildren = [
      createEl('h3', {
        className: 'cn-settings__section-title',
        text: tWithFallback('settings.backup.title', 'Backup & Restore', 'Sauvegarde & Restauration'),
      }),
      createEl('p', {
        className: 'cn-settings__backup-desc',
        text: tWithFallback(
          'settings.backup.desc',
          'Download a JSON backup of your progress or restore it on any device.',
          'Téléchargez une sauvegarde JSON de votre progression ou restaurez-la sur un autre appareil.'
        ),
      }),
      createEl('div', { className: 'cn-settings__backup-actions' }, [exportBtn, importBtn]),
      fileInput,
    ];

    if (state.backupStatus) {
      const statusTextMap = {
        exported_ok: tWithFallback(
          'settings.backup.exported_ok',
          'Backup exported!',
          'Sauvegarde exportée !'
        ),
        imported_ok: tWithFallback(
          'settings.backup.imported_ok',
          'Progress restored!',
          'Progression restaurée !'
        ),
        import_error: tWithFallback(
          'settings.backup.import_error',
          'Invalid backup file.',
          'Fichier de sauvegarde invalide.'
        ),
      };
      sectionChildren.push(
        createEl('p', {
          className: `cn-settings__backup-status is-${state.backupStatus.type}`,
          attrs: { role: 'status', 'aria-live': 'polite' },
          text: statusTextMap[state.backupStatus.key] ?? '',
        })
      );
    }

    return createEl(
      'section',
      { className: 'cn-settings__section is-backup', dataset: { section: 'backup' } },
      sectionChildren
    );
  }

  function buildToggleSwitch(labelText, checked, datasetKey, onToggle) {
    return createEl('div', { className: 'cn-settings__switch-row' }, [
      createEl('span', { className: 'cn-settings__row-label', text: labelText }),
      createEl(
        'button',
        {
          type: 'button',
          className: `cn-settings__switch${checked ? ' is-on' : ''}`,
          dataset: { setting: datasetKey },
          attrs: {
            role: 'switch',
            'aria-checked': String(checked),
            'aria-label': labelText,
          },
          on: {
            click: () => onToggle(!checked),
          },
        },
        [createEl('span', { className: 'cn-settings__switch-thumb', attrs: { 'aria-hidden': 'true' } })]
      ),
    ]);
  }

  function render() {
    root.hidden = !state.open;
    root.classList.toggle('is-open', state.open);
    root.replaceChildren();

    if (!state.open) return;

    const t = state.t;

    const backdrop = createEl('div', {
      className: 'cn-settings__backdrop',
      on: {
        click: () => {
          state.open = false;
          render();
          state.onClose();
        },
      },
    });

    const header = createEl('header', { className: 'cn-settings__header' }, [
      createEl('h2', {
        id: titleId,
        className: 'cn-settings__title',
        text: t('settings.title'),
      }),
      createEl(
        'button',
        {
          type: 'button',
          className: 'cn-settings__close-btn',
          attrs: { 'aria-label': t('settings.close') },
          on: {
            click: () => {
              state.open = false;
              render();
              state.onClose();
            },
          },
        },
        [createEl('span', { attrs: { 'aria-hidden': 'true' }, text: '✕' })]
      ),
    ]);

    // 1. Language Section
    const languageSection = createEl('section', { className: 'cn-settings__section' }, [
      createEl('div', { className: 'cn-settings__inline-row' }, [
        createEl('span', {
          className: 'cn-settings__section-label',
          text: t('settings.language.label'),
        }),
        createEl(
          'div',
          {
            className: 'cn-settings__segmented',
            attrs: { role: 'group', 'aria-label': t('settings.language.label') },
          },
          ['en', 'fr'].map((code) =>
            createEl('button', {
              type: 'button',
              className: `cn-settings__seg-btn${state.locale === code ? ' is-active' : ''}`,
              dataset: { locale: code },
              attrs: { 'aria-pressed': String(state.locale === code) },
              text: code.toUpperCase(),
              on: {
                click: () => {
                  if (state.locale === code) return;
                  state.locale = code;
                  state.onLocaleChange(code);
                  render();
                },
              },
            })
          )
        ),
      ]),
    ]);

    // 1b. Opening Level Section (Opening Survival tier)
    const selectOpeningTier = (tierId, focusAfter) => {
      if (state.openingTier !== tierId) {
        state.openingTier = tierId;
        state.onOpeningTierChange(tierId);
        render();
      }
      if (focusAfter) {
        const next = root.querySelector(`.cn-settings__seg-btn[data-opening-tier="${tierId}"]`);
        if (next) next.focus();
      }
    };

    const openingTierSection = createEl('section', { className: 'cn-settings__section' }, [
      createEl('span', {
        className: 'cn-settings__section-label',
        text: t('settings.opening_tier.label'),
      }),
      createEl(
        'div',
        {
          className: 'cn-settings__segmented is-full is-tier',
          attrs: { role: 'radiogroup', 'aria-label': t('settings.opening_tier.label') },
        },
        OPENING_TIER_ORDER.map((tierId, index) => {
          const active = state.openingTier === tierId;
          return createEl('button', {
            type: 'button',
            className: `cn-settings__seg-btn is-tier${active ? ' is-active' : ''}`,
            dataset: { openingTier: tierId },
            attrs: {
              role: 'radio',
              'aria-checked': String(active),
              tabindex: active ? '0' : '-1',
            },
            text: t(`train_hub.opening_tier.${tierId}`),
            on: {
              click: () => selectOpeningTier(tierId, false),
              keydown: (event) => {
                const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
                if (!keys.includes(event.key)) return;
                event.preventDefault();
                const step = event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 1;
                const nextIndex =
                  (index + step + OPENING_TIER_ORDER.length) % OPENING_TIER_ORDER.length;
                selectOpeningTier(OPENING_TIER_ORDER[nextIndex], true);
              },
            },
          });
        })
      ),
    ]);

    // 2. Appearance Section (Color Mode + Board Themes)
    const modeToggle = createEl(
      'div',
      {
        className: 'cn-settings__segmented is-full',
        attrs: { role: 'group', 'aria-label': t('settings.appearance.title') },
      },
      [
        { id: 'dark', icon: '🌙', key: 'settings.appearance.mode_dark' },
        { id: 'light', icon: '☀️', key: 'settings.appearance.mode_light' },
      ].map((m) =>
        createEl(
          'button',
          {
            type: 'button',
            className: `cn-settings__seg-btn${state.colorMode === m.id ? ' is-active' : ''}`,
            dataset: { colorMode: m.id },
            attrs: { 'aria-pressed': String(state.colorMode === m.id) },
            on: {
              click: () => {
                if (state.colorMode === m.id) return;
                state.colorMode = m.id;
                state.onColorModeChange(m.id);
                render();
              },
            },
          },
          [
            createEl('span', { attrs: { 'aria-hidden': 'true' }, text: m.icon }),
            createEl('span', { text: t(m.key) }),
          ]
        )
      )
    );

    const boardCards = BOARD_THEME_ORDER.map((themeId) => {
      const themeObj = boardThemes[themeId];
      const unlocked = isBoardUnlocked(themeId);
      const active = state.boardTheme === themeId;

      const swatch = createEl('span', { className: 'cn-settings__swatch', attrs: { 'aria-hidden': 'true' } }, [
        createEl('span', { style: { background: themeObj.lightSquare } }),
        createEl('span', { style: { background: themeObj.darkSquare } }),
        createEl('span', { style: { background: themeObj.darkSquare } }),
        createEl('span', { style: { background: themeObj.lightSquare } }),
      ]);

      const cardChildren = [
        swatch,
        createEl('span', {
          className: 'cn-settings__board-name',
          text: t(themeObj.labelKey),
        }),
      ];

      if (!unlocked) {
        cardChildren.push(
          createEl('span', {
            className: 'cn-settings__lock-badge',
            attrs: { 'aria-hidden': 'true' },
            text: '🔒',
          })
        );
      }

      return createEl(
        'button',
        {
          type: 'button',
          className: `cn-settings__board-btn${active ? ' is-active' : ''}${
            unlocked ? '' : ' is-locked'
          }`,
          dataset: { boardTheme: themeId },
          disabled: !unlocked,
          attrs: {
            'aria-pressed': String(active),
            'aria-disabled': String(!unlocked),
          },
          on: {
            click: () => {
              if (!unlocked) return;
              state.boardTheme = themeId;
              state.onBoardThemeChange(themeId);
              render();
            },
          },
        },
        cardChildren
      );
    });

    const appearanceSection = createEl('section', { className: 'cn-settings__section' }, [
      createEl('h3', {
        className: 'cn-settings__section-title',
        text: t('settings.appearance.title'),
      }),
      modeToggle,
      createEl('div', { className: 'cn-settings__board-grid' }, boardCards),
    ]);

    // 3. Audio Section (SFX + Voice Coach + Configure Voice)
    const audioChildren = [
      buildToggleSwitch(t('settings.audio.sfx_label'), state.sfxEnabled, 'sfx', (next) => {
        state.sfxEnabled = next;
        state.onSfxToggle(next);
        render();
      }),
      buildToggleSwitch(t('settings.audio.voice_label'), state.voiceEnabled, 'voice', (next) => {
        state.voiceEnabled = next;
        state.onVoiceToggle(next);
        render();
      }),
      createEl(
        'button',
        {
          type: 'button',
          className: `cn-settings__action-row${state.voiceEnabled ? ' is-highlighted' : ''}`,
          dataset: { action: 'configure-voice' },
          on: { click: () => state.onConfigureVoice() },
        },
        [
          createEl('span', { text: t('settings.audio.voice_configure') }),
          createEl('span', { attrs: { 'aria-hidden': 'true' }, text: '›' }),
        ]
      ),
    ];

    const audioSection = createEl('section', { className: 'cn-settings__section' }, audioChildren);

    // 3b. Backup & Restore Section (1-tap JSON Export / Import)
    const backupSection = buildBackupSection();

    // 4. Collapsible Advanced Accordion
    const accordionTrigger = createEl(
      'button',
      {
        type: 'button',
        className: 'cn-settings__accordion-btn',
        dataset: { action: 'toggle-advanced' },
        attrs: { 'aria-expanded': String(state.advancedExpanded) },
        on: {
          click: () => {
            state.advancedExpanded = !state.advancedExpanded;
            render();
          },
        },
      },
      [
        createEl('span', { text: t('settings.advanced.title') }),
        createEl('span', {
          className: `cn-settings__chevron${state.advancedExpanded ? ' is-open' : ''}`,
          attrs: { 'aria-hidden': 'true' },
          text: '▾',
        }),
      ]
    );

    const advancedChildren = [accordionTrigger];
    if (state.advancedExpanded) {
      const accordionItems = [
        createEl(
          'button',
          {
            type: 'button',
            className: `cn-settings__action-row${state.syncExpanded ? ' is-highlighted' : ''}`,
            dataset: { action: 'open-sync' },
            attrs: { 'aria-expanded': String(state.syncExpanded) },
            on: {
              click: () => {
                state.syncExpanded = !state.syncExpanded;
                state.onOpenSync();
                render();
              },
            },
          },
          [
            createEl('span', { text: t('settings.advanced.sync_label') }),
            createEl('span', { attrs: { 'aria-hidden': 'true' }, text: state.syncExpanded ? '▾' : '›' }),
          ]
        ),
      ];
      if (state.syncExpanded) {
        accordionItems.push(buildSyncPanel());
      }
      accordionItems.push(
        buildToggleSwitch(
          t('settings.advanced.unlock_all_label'),
          state.unlockAll,
          'unlockAll',
          (next) => {
            state.unlockAll = next;
            state.onUnlockAllToggle(next);
            render();
          }
        )
      );
      advancedChildren.push(
        createEl('div', { className: 'cn-settings__accordion-body' }, accordionItems)
      );
    }

    const advancedSection = createEl(
      'section',
      { className: 'cn-settings__section is-advanced' },
      advancedChildren
    );

    const panel = createEl(
      'aside',
      {
        className: 'cn-settings__panel',
        attrs: {
          role: 'dialog',
          'aria-modal': 'true',
          'aria-labelledby': titleId,
        },
      },
      [
        header,
        createEl('div', { className: 'cn-settings__body' }, [
          languageSection,
          openingTierSection,
          appearanceSection,
          audioSection,
          backupSection,
          advancedSection,
        ]),
      ]
    );

    root.appendChild(backdrop);
    root.appendChild(panel);
  }

  function update(nextProps = {}) {
    if (typeof nextProps.t === 'function') state.t = nextProps.t;
    if (nextProps.open !== undefined) {
      state.open = Boolean(nextProps.open);
      if (!state.open) state.backupStatus = null;
    }
    if (nextProps.locale === 'en' || nextProps.locale === 'fr') state.locale = nextProps.locale;
    if (nextProps.colorMode === 'dark' || nextProps.colorMode === 'light') {
      state.colorMode = nextProps.colorMode;
    }
    if (nextProps.boardTheme && boardThemes[nextProps.boardTheme]) {
      state.boardTheme = nextProps.boardTheme;
    }
    if (Array.isArray(nextProps.unlockedBoards)) {
      state.unlockedBoards = [...nextProps.unlockedBoards];
    }
    if (nextProps.sfxEnabled !== undefined) state.sfxEnabled = Boolean(nextProps.sfxEnabled);
    if (nextProps.voiceEnabled !== undefined) state.voiceEnabled = Boolean(nextProps.voiceEnabled);
    if (nextProps.unlockAll !== undefined) state.unlockAll = Boolean(nextProps.unlockAll);
    if (nextProps.advancedExpanded !== undefined) {
      state.advancedExpanded = Boolean(nextProps.advancedExpanded);
    }
    if (nextProps.syncExpanded !== undefined) {
      state.syncExpanded = Boolean(nextProps.syncExpanded);
    }
    if (nextProps.syncConfig && typeof nextProps.syncConfig === 'object') {
      state.syncConfig = {
        ...state.syncConfig,
        ...nextProps.syncConfig,
      };
    }
    if (nextProps.syncStatus && typeof nextProps.syncStatus === 'object') {
      state.syncStatus = {
        ...state.syncStatus,
        ...nextProps.syncStatus,
      };
    }
    if (typeof nextProps.onClose === 'function') state.onClose = nextProps.onClose;
    if (typeof nextProps.onLocaleChange === 'function') state.onLocaleChange = nextProps.onLocaleChange;
    if (typeof nextProps.onColorModeChange === 'function') {
      state.onColorModeChange = nextProps.onColorModeChange;
    }
    if (typeof nextProps.onBoardThemeChange === 'function') {
      state.onBoardThemeChange = nextProps.onBoardThemeChange;
    }
    if (typeof nextProps.onSfxToggle === 'function') state.onSfxToggle = nextProps.onSfxToggle;
    if (typeof nextProps.onVoiceToggle === 'function') state.onVoiceToggle = nextProps.onVoiceToggle;
    if (typeof nextProps.onConfigureVoice === 'function') {
      state.onConfigureVoice = nextProps.onConfigureVoice;
    }
    if (typeof nextProps.onOpenSync === 'function') state.onOpenSync = nextProps.onOpenSync;
    if (typeof nextProps.onSyncConfigChange === 'function') {
      state.onSyncConfigChange = nextProps.onSyncConfigChange;
    }
    if (typeof nextProps.onSyncNow === 'function') state.onSyncNow = nextProps.onSyncNow;
    if (typeof nextProps.onUnlockAllToggle === 'function') {
      state.onUnlockAllToggle = nextProps.onUnlockAllToggle;
    }
    if (nextProps.openingTier !== undefined) {
      state.openingTier = normalizeOpeningTier(nextProps.openingTier);
    }
    if (typeof nextProps.onOpeningTierChange === 'function') {
      state.onOpeningTierChange = nextProps.onOpeningTierChange;
    }
    if (nextProps.onExportBackup !== undefined) {
      state.onExportBackup =
        typeof nextProps.onExportBackup === 'function' ? nextProps.onExportBackup : null;
    }
    if (nextProps.onImportBackup !== undefined) {
      state.onImportBackup =
        typeof nextProps.onImportBackup === 'function' ? nextProps.onImportBackup : null;
    }
    render();
  }

  function destroy() {
    if (typeof window !== 'undefined') {
      window.removeEventListener('keydown', onKeyDown);
    }
    root.remove();
  }

  render();
  mountIfContainer(root, options.container);

  return {
    element: root,
    update,
    destroy,
  };
}

export const SettingsDrawer = createSettingsDrawer;
export default createSettingsDrawer;
