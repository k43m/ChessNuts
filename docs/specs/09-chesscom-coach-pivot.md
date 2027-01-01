# Spec 09 — V4.0 Chess.com Coach & Real-Elo Progression Pivot

**Status:** READY FOR SPRINT EXECUTION  
**Tasks:** `CN-085` (Dev), `CN-086` (UI/UX), `CN-087` (Marketing)  
**Product Goal:** Refocus ChessNuts around **personal Chess.com Coaching** and **real Chess.com Elo progression** (rather than exercise-XP grinding), leveraging official **Chess.com Diamond `accuracies` (CAPS %)** and `game.url` deep-links — while preserving **100%** of existing courses, openings, drills, sparring, and gamification.

---

## 1. Navigation & Information Architecture (5 Tabs, Zero Content Removed)

Route IDs remain backwards-compatible (`'today'`, `'review'`, `'train'`, `'openings'`, `'oak'`), reordered and relabeled around Chess.com Coaching in `src/components/BottomTabBar.js`:

| Order | Route ID | Icon | EN Label (`nav.*`) | FR Label (`nav.*`) | Primary Role |
| :---: | :--- | :---: | :--- | :--- | :--- |
| 1 | `today` | `🐿️` | `Coach` | `Coach` | Live Chess.com Coach Briefing, Real-Elo Climb Bar, #1 Priority Prescription, Blitz Co-Pilot (Warmup + SOS) |
| 2 | `review` | `🔍` | `My Games` | `Parties` | 3-Sub-Tab Chess.com Hub (`My Games` feed + `Blunders SRS` + `360° Report`), keeps red SRS due badge |
| 3 | `train` | `🎯` | `Drills` | `Exercices` | Drills, Capablanca Academy, Middlegame Lab, 2-Move Calculation, Sparring Bot (100% preserved) |
| 4 | `openings` | `📖` | `Openings` | `Ouvertures` | 8 × 5-Chapter Chess.com Repertoire + Blind Mix-Up Quiz (100% preserved) |
| 5 | `oak` | `📈` | `Progress` | `Progrès` | Real Chess.com Elo Progression Dashboard, Diamond Accuracy Tracker, Elo Stage Ladder + Training Energy/Shop/Badges |

---

## 2. Backend & Data Contracts (`CN-085` — Dev)

### 2.1 `src/integrations/chessComApi.js`
1. **Preserve Diamond Accuracies, Ratings & Peaks:**
   - In `fetchChessComCompanion`: capture `rapidPeak` (`stats?.chess_rapid?.best?.rating ?? null`) and `blitzPeak` (`stats?.chess_blitz?.best?.rating ?? null`) alongside `rapid` and `blitz`.
   - Increase `MAX_CACHED_RECENT_GAMES` from `10` to `20`.
   - In `compactRecentGames`: preserve for each game:
     - `url`, `time_class`, `end_time`, `eco`, `pgn`,
     - `white: { username, result, rating }`,
     - `black: { username, result, rating }`,
     - `accuracies: { white, black } | null` (whenever numeric `0..100` values exist),
     - `openingName` and `recommendedCourseId` (from `normalizeOpeningFromGame(g)`).
   - In `buildScoutingReport`: compute `diamondAccuracy: { avg: number | null, count: number }` from the player's side of `game.accuracies` on recent games.
2. **Real Chess.com Elo Stage & Progression Helpers:**
   - Export `getStageForChessComElo(elo)`:
     - `< 800` → `{ id: 'acorn', order: 1, minElo: 0, nextElo: 800 }`
     - `< 1000` → `{ id: 'sprout', order: 2, minElo: 800, nextElo: 1000 }`
     - `< 1200` → `{ id: 'sapling', order: 3, minElo: 1000, nextElo: 1200 }`
     - `< 1400` → `{ id: 'mightyOak', order: 4, minElo: 1200, nextElo: 1400 }`
     - `>= 1400` → `{ id: 'mightyOak', order: 4, minElo: 1400, nextElo: 1600 }`
   - Export `computeChessComProgression({ snapshot, careerCache, preferredFormat = 'auto' })`:
     - Returns `null` if no linked `username` or neither `rapid` nor `blitz` rating exists.
     - Chooses `activeFormat`: explicit `'blitz' | 'rapid'` if rating exists; else format with more games in `careerCache` (`blitz` vs `rapid`), else whichever rating is non-null (`blitz` preferred if tied).
     - Returns:
       - `username`, `activeFormat`, `hasBothFormats`, `rating`, `rapid`, `blitz`, `rapidPeak`, `blitzPeak`, `peakRating`,
       - `stageId`, `stageMinElo`, `stageNextElo`, `stageProgressPct` (`0..100`), `pointsToNextRank`, `eloGoal`,
       - `eloDelta` (from `careerCache.progressions[activeFormat].kpis.eloDelta.delta` if available, else `snapshot.weeklyDelta`), `eloDeltaScope` (`'last20' | 'week'`),
       - `diamondAccuracy: { avg, count, last20Avg, last20Delta }`,
       - `last20Record: { games, wins, draws, losses, winRate, verdict } | null`,
       - `totalGamesAnalyzed`.

### 2.2 `src/integrations/careerAnalyzer.js`
- In `analyzeCareerGames`: compute `diamondAccuracy: { avg: number | null, count: number, whiteAvg: number | null, blackAvg: number | null }` across all games in the filtered slice that include numeric player-side `accuracies`.
- In `analyzeLast20Progression`: include `diamondAccuracy` in `kpis` (`recent`, `baseline`, `delta`, `higherIsBetter: true`, `status` with `>= 2.0` improved / `<= -2.0` regressed / `na` if `< 2` reviewed games in either slice).

### 2.3 `src/state/profileStore.js`
- Add `preferredEloFormat: 'auto' | 'blitz' | 'rapid'` (default `'auto'`) and `setPreferredEloFormat(fmt)` persisted in `chessnuts_profile`.

### 2.4 `src/app.js` & `src/sw.js`
- Wire `chessComProgression` and `topCoachPrescription` (`#1` actionable diagnostic from `careerAnalyzerState.cache` for the active format, or fallback to `scouting.topLeak`) into `HomeHeroCard` and `OakProfileView`.
- Wire `reviewSubTab` (`'games' | 'blunders' | 'analyzer'`) inside Tab 2 (`review`):
  - `openCareerAnalyzer()` navigates directly to `activeTab = 'review'` + `reviewSubTab = 'analyzer'` (so 360° Report lives natively inside `My Games` and also stays accessible from Home/Profile/Train!).
  - Implement `scanSingleChessComGame(game)` (runs `scanGamesForBlunders` on 1 game, enqueues blunders in `mistakeQueue`, caches result by `game.url`).
  - Implement `sparChessComGame(game)` (parses `game.pgn`, replays up to ply 16 or `Math.max(2, moves.length - 2)`, launches `startSparringSession` with the player's color).
- Bump `src/sw.js` cache name to `chessnuts-pwa-v19`.
- Add unit & integration tests covering all new V4.0 helpers and flows.

---

## 3. UI/UX Component Contracts (`CN-086` — UI/UX)

### 3.1 `BottomTabBar.js`
- Update `BOTTOM_TABS` order & glyphs:
  `today` (`🐿️`), `review` (`🔍`), `train` (`🎯`), `openings` (`📖`), `oak` (`📈`).

### 3.2 `HomeHeroCard.js` & `.css` (Coach-First Briefing)
- **Props added (all optional for full backwards compatibility):**
  - `chessComProgression` (object | null)
  - `topCoachPrescription` (`{ titleKey, bodyKey, actionKey, params, severity, targetType, targetId, openingName, winRate } | null`)
  - `onSelectEloFormat` (`(format: 'blitz' | 'rapid') => void`)
  - `onLaunchCoachPrescription` (`(prescription) => void`)
  - `onOpenGamesHub` (`(subTab?: 'games' | 'blunders' | 'analyzer') => void`)
- **Above-the-fold order:**
  1. Top bar (brand, streak, nuts, settings)
  2. Tilt Alert Banner (when active)
  3. **Hero Card:** When `chessComProgression` is provided, render **Real Chess.com Elo Progression** (stage avatar calibrated to real Elo, `@username`, Blitz/Rapid format toggle if `hasBothFormats`, big Live Elo + delta pill, **Real Elo Climb Progress Bar** `rating / stageNextElo` + `pointsToNextRank`, and **Diamond Accuracy pill** `💎 {avg}%` when `count > 0`, plus Coach Squirrel tip). When unlinked, fall back cleanly to classic stage + XP and surface the Chess.com Connect Card immediately below.
  4. **Coach's #1 Priority Prescription Card** (when `topCoachPrescription` exists): displays the `#1` real-game weakness with primary CTA **`🎯 Start Coach's Prescribed Session`**.
  5. **Blitz Co-Pilot Bar**: status pill (`🟢/🟠/🔴`), Adaptive/Deep Warmup toggle, Warmup CTA, SOS Tilt button.
  6. **Below the fold (all preserved):** Chess.com Companion & Scouting / `🔍 Scan Blunders` / `📊 360° Report`, Daily Workout CTA, Resume Last Course pill, Daily Quests, Quick Launch.

### 3.3 `ReviewQueueView.js` & `.css` (3-Sub-Tab `My Games` Hub)
- **Props added (optional, fully backwards-compatible):**
  - `gamesHub`: `{ enabled, activeSubTab: 'games' | 'blunders' | 'analyzer', username, recentGames, syncing, scanningGameUrl, scanResultsByUrl }`
  - `onSubTabChange`, `onScanSingleGame`, `onSparGame`, `onSyncGames`, `onMountAnalyzer`
- **Behavior:**
  - When `gamesHub?.enabled`, render an accessible 3-tab strip (`role="tablist"`): `My Games` | `Blunders (N)` | `360° Report`.
  - **`games` tab:** Shows recent Chess.com game cards (Opponent + rating, Color dot, W/D/L pill, Blitz/Rapid badge, Opening name, **`💎 {acc}%`** Diamond Accuracy badge when available) with 3 instant 44px buttons: **`💎 Diamond`** (external link to `game.url`), **`🔍 Scan`** (single-game blunder scan + inline status), **`⚔️ Spar`** (replay position vs bot).
  - **`blunders` tab:** Renders the existing Revenge Queue list or empty state.
  - **`analyzer` tab:** Provides a dedicated mount host calling `onMountAnalyzer(hostEl)`.

### 3.4 `OakProfileView.js` & `.css` (Real Chess.com Elo Progress Hub)
- **Props added (optional):**
  - `chessComProgression`, `onSelectEloFormat`, `onOpenCareerAnalyzer`, `onConnectChessCom`
- **Behavior on `growth` (Progress) tab:**
  - When `chessComProgression` is present:
    - Top **Chess.com Real-Elo Dashboard Card**: Live Blitz & Rapid rating tiles (with Peak Elo + Last-20 Elo Delta), Real Elo Climb Progress Bar toward next rank, **Diamond Accuracy %** summary (`💎 {avg}%` + Last-20 delta), Last-20 W-D-L form pill, and **`📊 Open 360° Report`** CTA.
    - **Elo Rank Ladder (`buildStagesGallery`):** Unlocked by real Chess.com Elo (`chessComProgression.stageId`) instead of exercise XP when linked!
    - **Training Energy & Blunder Jar** tucked neatly below (showing Coach XP & weekly Blunder Jar as supporting training fuel).
  - When unlinked: shows a compact prompt to link Chess.com for real-Elo tracking, then classic Stage Gallery & Blunder Jar.
  - `shop` and `badges` sub-tabs remain 100% preserved.

### 3.5 `CareerAnalyzerView.js` & `.css`
- Support `embedded: boolean` (hides top standalone Back button when mounted inside `My Games` tab).
- Show **Diamond Accuracy (`💎 {avg}%`)** pill in Summary header when `report.diamondAccuracy?.count > 0`.
- Show **`diamondAccuracy`** KPI card in the Last-20 Progression grid when `progression.kpis.diamondAccuracy` has data.

---

## 4. Exact i18n Keys (`CN-087` — Marketing)

All keys must exist in both `locales/en.json` and `locales/fr.json` with 100% parity and 0 brand-safety violations:

- `nav.today` (`Coach` / `Coach`), `nav.review` (`My Games` / `Parties`), `nav.train` (`Drills` / `Exercices`), `nav.openings` (`Openings` / `Ouvertures`), `nav.oak` (`Progress` / `Progrès`)
- `coach.elo_climb_label` (`Chess.com Elo Climb` / `Progression Elo Chess.com`)
- `coach.points_to_rank` (`{pts} Elo to {stage}` / `{pts} Elo vers {stage}`)
- `coach.max_stage_reached` (`Mighty Oak tier reached!` / `Palier Grand Chêne atteint !`)
- `coach.diamond_accuracy_pill` (`💎 {pct}% Diamond` / `💎 {pct}% Diamant`)
- `coach.prescription_badge` (`🐿️ Coach's #1 Priority` / `🐿️ Priorité #1 du Coach`)
- `coach.prescription_cta` (`🎯 Start Coach's Session` / `🎯 Lancer la séance du Coach`)
- `coach.prescription_leak_title` (`Fix {opening} ({winRate}% wins)` / `Corriger {opening} ({winRate}% victoires)`)
- `coach.prescription_leak_body` (`Your recent Chess.com games show this opening is costing you Elo. Let's patch it now.` / `Tes dernières parties Chess.com montrent que cette ouverture te coûte de l'Elo. On la corrige maintenant.`)
- `coach.format_blitz` (`Blitz` / `Blitz`)
- `coach.format_rapid` (`Rapid` / `Rapide`)
- `coach.delta_last20` (`{delta} (Last 20)` / `{delta} (20 dern.)`)
- `coach.delta_week` (`{delta} this week` / `{delta} cette sem.`)
- `games_hub.tabs.games` (`My Games` / `Mes Parties`)
- `games_hub.tabs.blunders` (`Blunders` / `Gaffes`)
- `games_hub.tabs.analyzer` (`360° Report` / `Bilan 360°`)
- `games_hub.title` (`Chess.com Games` / `Parties Chess.com`)
- `games_hub.subtitle` (`Review your latest games, open Diamond Analysis, or turn blunders into drills.` / `Revois tes dernières parties, ouvre l'Analyse Diamant ou transforme tes gaffes en exercices.`)
- `games_hub.sync_cta` (`Refresh Games` / `Actualiser`)
- `games_hub.unlinked_title` (`Connect Chess.com to see your games` / `Connecte Chess.com pour voir tes parties`)
- `games_hub.unlinked_body` (`Link your username on the Coach tab to import your latest games, Diamond Accuracy scores, and 360° diagnostics.` / `Lie ton pseudo dans l'onglet Coach pour importer tes dernières parties, ta Précision Diamant et ton Bilan 360°.`)
- `games_hub.unlinked_cta` (`Go to Coach` / `Aller au Coach`)
- `games_hub.empty_games` (`No recent Blitz or Rapid games cached yet. Tap Refresh to sync.` / `Aucune partie Blitz ou Rapide en cache. Appuie sur Actualiser pour synchroniser.`)
- `games_hub.vs_opponent` (`vs {opponent}` / `contre {opponent}`)
- `games_hub.result_win` (`Win` / `Victoire`)
- `games_hub.result_draw` (`Draw` / `Nulle`)
- `games_hub.result_loss` (`Loss` / `Défaite`)
- `games_hub.diamond_acc` (`💎 {pct}%` / `💎 {pct}%`)
- `games_hub.btn_diamond` (`💎 Diamond` / `💎 Diamant`)
- `games_hub.btn_scan` (`🔍 Scan` / `🔍 Scanner`)
- `games_hub.btn_scanning` (`Scanning…` / `Analyse…`)
- `games_hub.btn_spar` (`⚔️ Spar` / `⚔️ Rejouer`)
- `games_hub.scan_found_one` (`1 blunder added to SRS!` / `1 gaffe ajoutée en SRS !`)
- `games_hub.scan_found_many` (`{count} blunders added to SRS!` / `{count} gaffes ajoutées en SRS !`)
- `games_hub.scan_clean` (`Clean game! 0 major blunders.` / `Partie propre ! 0 grosse gaffe.`)
- `games_hub.spar_title` (`Replay vs {opponent}` / `Rejouer contre {opponent}`)
- `oak.tabs.growth` (`Chess.com` / `Chess.com`) — *(or `Progress` / `Progrès`)*
- `oak.chesscom_progress.title` (`Chess.com Progression` / `Progression Chess.com`)
- `oak.chesscom_progress.peak_label` (`Peak {elo}` / `Record {elo}`)
- `oak.chesscom_progress.diamond_title` (`Diamond Accuracy` / `Précision Diamant`)
- `oak.chesscom_progress.diamond_sub` (`Avg across {count} reviewed games` / `Moyenne sur {count} parties analysées`)
- `oak.chesscom_progress.diamond_empty` (`Open a Game Review on Chess.com to sync your Diamond % here.` / `Ouvre un Bilan de partie sur Chess.com pour synchroniser ton % Diamant ici.`)
- `oak.chesscom_progress.last20_label` (`Last 20 Form` / `Forme (20 dern.)`)
- `oak.chesscom_progress.open_report_cta` (`📊 Open Full 360° Report` / `📊 Ouvrir le Bilan 360°`)
- `oak.chesscom_progress.unlinked_banner` (`Link your Chess.com account to track real Elo milestones & Diamond Accuracy.` / `Lie ton compte Chess.com pour suivre tes vrais paliers Elo et ta Précision Diamant.`)
- `oak.chesscom_progress.connect_cta` (`Connect Chess.com` / `Connecter Chess.com`)
- `oak.chesscom_progress.training_fuel_title` (`Training Energy & Drills` / `Énergie d'entraînement`)
- `oak.chesscom_progress.training_fuel_sub` (`{xp} Training XP · {nuts} Acorns earned` / `{xp} XP d'exercices · {nuts} Glands gagnés`)
- `oak.stages_elo_subtitle` (`Ranks unlock from your real Chess.com rating.` / `Les paliers se débloquent grâce à ton vrai Elo Chess.com.`)
- `analyzer.diamond_accuracy_summary` (`💎 {pct}% Diamond ({count})` / `💎 {pct}% Diamant ({count})`)
- `analyzer.progress_kpi_diamond` (`💎 Diamond Accuracy` / `💎 Précision Diamant`)
