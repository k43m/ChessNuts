# ChessNuts — Project Status & MVP Roadmap

**Last Updated:** 2026-12-17  
**Current Phase:** V3.1 Complete (`CN-001`–`CN-066` DONE, 102/102 tests PASS — Chess.com Companion Hub + SAN/PGN Parser + Scouting Report + 90s Warmup + Real Prestige Cosmetics Live)  
**Target Audience:** Chess players rated under 1400 Elo  
**Product Vision:** Fun, stress-free, bite-sized chess learning (Duolingo meets Chessly), guiding **Acorn Pawn ("The Rookie")** from blundering pieces to becoming a **Mighty Oak (1400+ Elo)** alongside witty mentor **Coach Squirrel ("Master Nutty")**.

---

## 1. Team Ownership & Guardrails

To enable parallel execution without merge conflicts, every contributor operates strictly within their assigned paths:

| Role | Owned Paths | Primary Responsibility |
| :--- | :--- | :--- |
| **Product Manager (PM)** | `docs/` (`docs/STATUS.md`, `docs/specs/`) | Roadmap, feature specs, user stories, acceptance criteria, i18n key definitions |
| **Chess Consultant** | `docs/curriculum/`, `docs/specs/` (chess content) | <1400 Elo pedagogy, verified FEN/PGN drills, opening tiers, plain-English explanations |
| **Lead Developer (Dev)** | `src/` (logic), `tests/` | Chess engine integration, move validation, C.C.T. drills, blunder detection, puzzle state |
| **UI/UX Designer (UI/UX)** | `src/components/`, `src/theme/` | Warm wood / forest green / teal visual system, mobile-first components, mascot reactions |
| **Copywriter & ASO (Marketing)** | `locales/en.json`, `locales/fr.json`, `docs/marketing/` | Mascot dialogue, onboarding copy, badges, EN/FR parity, App Store Optimization |

> **Global Rules:** All code, specs, docs, and i18n keys are strictly in **English**. Never hardcode user-facing copy in components; `locales/en.json` is the source of truth mirrored in `locales/fr.json`.

---

## 2. MVP Roadmap

### Milestone 0 — Foundation & Architecture Setup
*Goal: Establish the clean modular foundation, design tokens, and i18n pipeline.*
- [x] Initialize team roles (`.agents/`) and project status (`docs/STATUS.md`) — *PM*
- [ ] Confirm target runtime/stack for `src/` (Web/PWA vs. React Native vs. Streamlit migration) — *PM / User*
- [x] Author architecture & i18n foundation spec (`docs/specs/00-foundation-i18n.md`) — *PM*
- [x] Scaffold core chess state, engine adapter, and i18n key resolver (`src/`, `tests/`) — *Dev* *(i18n resolver, profileStore, sfxEngine & unit tests done; boardController queued in Sprint 2)*
- [x] Define ChessNuts color palette, typography, and mascot reaction tokens (`src/theme/`) — *UI/UX*
- [x] Initialize base key structure in `locales/en.json` and `locales/fr.json` — *Marketing*

### Milestone 1 — Core Loop: Onboarding & Interactive Board
*Goal: Deliver a joyful first-run experience and responsive mobile-first chessboard.*
- [x] Spec onboarding flow & Coach Squirrel intro (`docs/specs/01-onboarding.md`) — *PM*
- [x] Spec interactive chessboard & reaction states (`docs/specs/02-interactive-board.md`) — *PM*
- [x] Implement legal move validation, board state machine, and hint arrows — *Dev*
- [x] Build mobile-first chessboard with large touch targets and Coach Squirrel states (`happy`, `shocked`, `thinking`) — *UI/UX*
- [x] Write witty onboarding dialogues, welcome prompts, and tutorial tooltips (EN + FR) — *Marketing*

### Milestone 2 — Anti-Blunder Core: C.C.T. Drills & Blunder Radar
*Goal: Build ChessNuts' signature under-1400 skill builders.*
- [x] Spec C.C.T. (Checks, Captures, Threats) bite-sized drill mechanic (`docs/specs/03-cct-drills.md`) — *PM*
- [ ] Spec Blunder Radar & instant feedback retry loop (`docs/specs/04-blunder-radar.md`) — *PM*
- [x] Implement C.C.T. candidate move tagging, blunder threshold evaluation, and drill scoring — *Dev*
- [x] Build C.C.T. drill HUD, blunder alert banner, and animated correction arrows — *UI/UX*
- [x] Write playful blunder roasts, encouragement lines, and C.C.T. prompt copy (EN + FR) — *Marketing*

### Milestone 3 — Bite-Sized Lessons & Under-1400 Opening Survival
*Goal: Provide structured daily lessons and practical opening survival drills.*
- [x] Spec Micro-Lesson Path & Puzzle Progression (`docs/specs/05-lessons-path.md`) — *PM*
- [x] Spec Under-1400 Opening Survival & Mistake Review Queue (`docs/specs/06-opening-survival.md`) — *PM*
- [x] Implement puzzle runner, <1400 weighted opponent responses, and spaced-repetition mistake queue — *Dev* *(starter 10-drill pack + Mistake Review Queue + unified `src/app.js`)*
- [x] Build Duolingo-style winding lesson map, session progress bar, and mistake review cards — *UI/UX* *(`TrainHub`, `SessionProgressBar`, `ReviewQueueView`, playable `src/index.html`)*
- [x] Write lesson titles, bite-sized tactical tips, and opening flavor text (EN + FR) — *Marketing*

### Milestone 4 — Gamification: Acorn-to-Oak Progression & Streaks
*Goal: Drive habit formation with stress-free motivation and charm.*
- [x] Spec Acorn-to-Oak Growth Stages, XP, Streaks & Badges (`docs/specs/07-progression-gamification.md`) — *PM*
- [x] Implement XP/Acorn economy, daily streak tracker, stage unlock logic (Acorn → Sprout → Sapling → Mighty Oak), and badge triggers — *Dev*
- [x] Build Growth Stage showcase, streak flame/acorn animations, and badge unlock modals — *UI/UX* *(`OakProfileView`, `SessionCompleteModal`)*
- [x] Craft pun-filled badge names, rank titles, and streak celebration messages (EN + FR) — *Marketing*

### Milestone 5 — Polish, Localization QA & Launch Prep
*Goal: Ship a rock-solid, bilingual MVP ready for under-1400 players.*
- [x] Full EN/FR localization audit (zero hardcoded strings, 100% key parity) — *Marketing / Dev* *(297 paths, 100% parity, 0 brand-safety violations)*
- [x] End-to-end gameplay, mobile viewport, and offline/PWA verification — *Dev / UI/UX* *(Live Chrome DevTools QA PASS on 360px & 1280px, 3 polish fixes applied, `src/manifest.webmanifest` + 73-asset offline `src/sw.js` verified by automated tests)*
- [x] Produce App Store / Play Store listing, tagline, keywords, and launch copy (`docs/marketing/`) — *Marketing*
- [x] MVP Release Sign-off — *PM* *(61/61 tests PASS, 0 failures — ready to publish)*

---

## 3. Active Sprint Backlog

| ID | Task | Owner | Status | Spec / Reference |
| :--- | :--- | :--- | :--- | :--- |
| `CN-001` | Initialize `docs/STATUS.md` with MVP Roadmap | PM | `DONE` | `docs/STATUS.md` |
| `CN-002` | Confirm target `src/` tech stack & repo migration plan | PM / User | `TODO` | Open Question #1 |
| `CN-003` | Draft `00-foundation-i18n.md` spec (i18n schema, theme binding & brand-safety) | PM | `DONE` | `docs/specs/00-foundation-i18n.md` |
| `CN-004` | Draft `01-onboarding.md`, `02-interactive-board.md`, `03-cct-drills.md`, `07-progression-gamification.md` | PM | `DONE` | `docs/specs/` |
| `CN-005` | Implement `src/i18n/`, `src/state/profileStore.js`, `src/audio/sfxEngine.js`, and unit tests | Dev | `DONE` | `docs/specs/00`, `01`, `02` |
| `CN-006` | Build `OnboardingFlow`, `HomeHeroCard`, `BottomTabBar`, and `MascotCoachBar` components | UI/UX | `DONE` | `docs/specs/01`, `02` |
| `CN-007` | Add remaining `settings.*`, `nav.*`, `home.*`, `cct.*`, `session.*`, `victory.*`, `shop.*` keys (EN + FR) | Marketing | `DONE` | `docs/specs/00`–`07` |
| `CN-008` | Sync `mobile/theme/tokens.css` mirror + implement `boardController.js`, `cctEngine.js`, `dailySession.js`, `progressionEngine.js` & tests | Dev | `DONE` | `docs/specs/02`, `03`, `07` |
| `CN-009` | Build `ChessBoard`, `CctRadarBar`, `SessionProgressBar`, `SessionCompleteModal`, `SettingsDrawer` components | UI/UX | `DONE` | `docs/specs/00`, `02`, `03`, `07` |
| `CN-010` | Draft App Store / Play Store ASO copy & launch assets in `docs/marketing/` | Marketing | `DONE` | `docs/marketing/` (Milestone 5) |
| `CN-011` | Draft Milestone 3 specs (`05-lessons-path.md`, `06-opening-survival.md`) & Mistake Queue contract | PM | `DONE` | `docs/specs/05`, `06` |
| `CN-012` | Implement `mistakeQueue.js`, starter `mvpDrills.js`, unified `src/app.js` shell controller & integration tests | Dev | `DONE` | `docs/specs/00`–`07` |
| `CN-013` | Build `TrainHub`, `OakProfileView` (Blunder Jar + `OakShop` + Badges), `ReviewQueueView` & playable `src/index.html` shell | UI/UX | `DONE` | `docs/specs/03`, `05`, `06`, `07` |
| `CN-014` | Add bilingual drill explanations/tips (`drills.*`, `oak.*`, `review.*`) & run full EN/FR localization QA pass | Marketing | `DONE` | `locales/` (Milestone 5) |
| `CN-015` | Live browser visual QA (360px mobile + desktop), 3 QA polish fixes & offline PWA packaging (`manifest.webmanifest`, `sw.js`, `index.html`) | All Teams | `DONE` | Milestone 5 |
| `CN-016` | V1.1 Chess Curriculum Upgrade: fix 3 v1.0 `mvpDrills.js` chess bugs, add `openingTier` (`under_1000` / `1000_to_1400`) to `profileStore`, integrate 10 verified V1.1 opening drills + anti-blunder `safeAlt` tests | Dev | `DONE` | `docs/curriculum/opening-strategy-audit.md` |
| `CN-017` | Add user-selectable 2-tier Opening Switcher (`<1000 Elo` vs `1000–1400 Elo`) in `TrainHub` & `SettingsDrawer` | UI/UX | `DONE` | `docs/curriculum/opening-strategy-audit.md` |
| `CN-018` | Add bilingual EN/FR copy for the 10 V1.1 opening drills + tier selector labels in `locales/{en,fr}.json` | Marketing | `DONE` | `docs/curriculum/opening-strategy-audit.md` |
| `CN-019` | Author verified 6-opening multi-move curriculum (`docs/curriculum/openings-library.md`) | Chess Consultant | `DONE` | `docs/curriculum/openings-library.md` |
| `CN-020` | Implement `openingLibrary.js`, `openingLineRunner.js`, 5th tab routing in `profileStore`/`app.js`, `sw.js` update & tests | Dev | `DONE` | `docs/specs/08-openings-library-tab.md` |
| `CN-021` | Upgrade `BottomTabBar` to 5 mobile-safe tabs + build `OpeningsLibraryView` component | UI/UX | `DONE` | `docs/specs/08-openings-library-tab.md` |
| `CN-022` | Add `nav.openings` and full EN/FR `openings.*` library copy in `locales/{en,fr}.json` | Marketing | `DONE` | `docs/specs/08-openings-library-tab.md` |
| `CN-023` | Add `learn`/`drill`/`quiz` modes + `getOpeningCourse` + node mastery store + `OpeningCourseView` wiring in `app.js`, `sw.js` & tests | Dev | `DONE` | `docs/curriculum/chessly-method-analysis.md` |
| `CN-024` | Build Chessly-style `OpeningCourseView` (Chapters, collapsible Studies, winding 3D diamond path, `YOU ARE HERE`, `🎁` Chest) | UI/UX | `DONE` | `docs/curriculum/chessly-method-analysis.md` |
| `CN-025` | Add `openings.course.*` EN/FR keys for Chapters, Studies, Learn/Drill/Quiz modes & Acorn Chest in `locales/{en,fr}.json` | Marketing | `DONE` | `docs/curriculum/chessly-method-analysis.md` |
| `CN-026` | Upgrade all 7 openings / 14 lines in `docs/curriculum/openings-library.md` to 5–7 player moves (Line 1 from Move 1), 100% verified via `boardController.js` | Chess Consultant | `DONE` | `docs/curriculum/lesson-depth-recommendations.md` |
| `CN-027` | Update `src/data/openingLibrary.js` and `tests/openingLibrary.test.js` with all 14 deepened V1.4 lines | Dev | `DONE` | `docs/curriculum/openings-library.md` |
| `CN-028` | Update `locales/en.json` and `locales/fr.json` with all expanded V1.4 step keys at 100% EN/FR parity | Marketing | `DONE` | `docs/curriculum/openings-library.md` |
| `CN-029` | Design & verify +10 Today drills (C.C.T./Reflex/Endgame) + 7 Chapter-2 opening lines (1 per opening) | Chess Consultant | `DONE` | `docs/curriculum/` |
| `CN-030` | Upgrade `ChessBoard.js`/`.css` to Chess.com-grade Web Animations API overlay glide + blunder preview & bounce-back (`✕`) | UI/UX | `DONE` | `src/components/ChessBoard.js` |
| `CN-031` | Integrate +10 Today drills, 2-Chapter `getOpeningCourse` (+7 Ch.2 lines), daily shuffle, and blunder bounce-back wiring in `app.js` + tests | Dev | `DONE` | `docs/curriculum/` |
| `CN-032` | Add bilingual EN/FR copy for +10 Today drills & 7 Chapter-2 lines + Chapter 2 titles in `locales/{en,fr}.json` | Marketing | `DONE` | `docs/curriculum/` |
| `CN-033` | Design & verify V1.6 Scotch 5-Chapter Pilot (+7 lines) + Capablanca Mastery Pack (10 drills + 2 classic studies) | Chess Consultant | `DONE` | `docs/curriculum/v16-scotch-5chapters.md`, `v16-capablanca-pack.md` |
| `CN-034` | V1.6 Dev: Upgrade `scotch_game` to 5 Chapters (10 lines) in `openingLibrary.js`, add +10 Capablanca drills to `mvpDrills.js` (38 total), & wire 2 Capablanca Classic Studies + tests | Dev | `DONE` | `docs/curriculum/v16-scotch-5chapters.md`, `v16-capablanca-pack.md` |
| `CN-035` | V1.6 UI/UX: Support 5-Chapter `<` `>` carousel in `OpeningCourseView` + add "Capablanca Classics" entry card in `TrainHub` | UI/UX | `DONE` | `docs/curriculum/v16-capablanca-pack.md` |
| `CN-036` | V1.6 Marketing: Add bilingual EN/FR copy for 7 Scotch Ch.1–5 lines, 10 Capablanca drills & 2 Classic Studies in `locales/{en,fr}.json` | Marketing | `DONE` | `docs/curriculum/v16-scotch-5chapters.md`, `v16-capablanca-pack.md` |
| `CN-037` | Design & verify V1.7 London System 5-Chapter Mastery Course (+7 verified 5-move lines) | Chess Consultant | `DONE` | `docs/curriculum/v17-london-5chapters.md` |
| `CN-038` | Design & verify V1.7 Caro-Kann Defense 5-Chapter Mastery Course (+7 verified 5-move lines) | Chess Consultant | `DONE` | `docs/curriculum/v17-carokann-5chapters.md` |
| `CN-039` | V1.7 Dev: Upgrade `london_system` & `caro_kann` to 5 Chapters (10 lines each) in `openingLibrary.js` + tests | Dev | `DONE` | `docs/curriculum/v17-london-5chapters.md`, `v17-carokann-5chapters.md` |
| `CN-040` | V1.7 Marketing: Add bilingual EN/FR copy for 14 new London & Caro-Kann lines + 10 chapter titles in `locales/{en,fr}.json` | Marketing | `DONE` | `docs/curriculum/v17-london-5chapters.md`, `v17-carokann-5chapters.md` |
| `CN-041` | Design & verify V1.8 King's Indian Defense (`kings_indian_defense`) 5-Chapter Mastery Course (10 verified lines / 51 moves) | Chess Consultant | `DONE` | `docs/curriculum/v18-kings-indian-5chapters.md` |
| `CN-042` | V1.8 Dev: Add `kings_indian_defense` (5 Chapters / 10 lines / 51 moves) to `openingLibrary.js`, bump `sw.js` & update tests | Dev | `DONE` | `docs/curriculum/v18-kings-indian-5chapters.md` |
| `CN-043` | V1.8 Marketing: Add bilingual EN/FR copy for `kings_indian_defense` (item, 5 chapters, 10 lines) in `locales/{en,fr}.json` | Marketing | `DONE` | `docs/curriculum/v18-kings-indian-5chapters.md` |
| `CN-044` | Design & verify V1.9 Play Like Capablanca 5-Chapter Academy (philosophy texts + 8 new verified 5-move studies -> 10 total) | Chess Consultant | `DONE` | `docs/curriculum/v19-capablanca-5chapters.md` |
| `CN-045` | V1.9 Dev: Expand `capablancaStudies.js` to 5 Chapters / 10 Studies + philosophy metadata in `getOpeningCourse`, bump `sw.js` & tests | Dev | `DONE` | `docs/curriculum/v19-capablanca-5chapters.md` |
| `CN-046` | V1.9 UI/UX: Add Course Philosophy intro card, Chapter Philosophy Lesson card (quote, explanation, 3 rules) & Study blurbs to `OpeningCourseView` | UI/UX | `DONE` | `docs/curriculum/v19-capablanca-5chapters.md` |
| `CN-047` | V1.9 Marketing: Add rich EN/FR Capablanca philosophy texts, 5 chapter lessons, 10 study blurbs & 8 new studies in `locales/{en,fr}.json` | Marketing | `DONE` | `docs/curriculum/v19-capablanca-5chapters.md` |
| `CN-048` | V1.10 UI/UX: Upgrade `ChessBoard.js`/`.css` with zero-flicker in-place square updates, distance-adaptive Chess.com glide + lift shadow, captured-piece impact fade & mount-glide support | UI/UX | `DONE` | `src/components/ChessBoard.js` |
| `CN-049` | V1.10 Dev: Update `src/app.js` to call `board.update()` in-place on player/opponent moves (no DOM teardown), tune Chess.com opponent pacing, bump `sw.js` & add animation tests | Dev | `DONE` | `src/app.js` |
| `CN-050` | V2.0 Wave 1 Dev: SWR instant-boot `sw.js` (`v10`), safe deferred SW reload, `dueDate` bugfix in `dailySession.js`, expanding `1d->3d->7d` SRS in `mistakeQueue.js`, persisted `recentDrillIds`/`lastCourseId`, Android haptics & JSON backup/restore + tests | Dev | `DONE` | `src/sw.js`, `src/app.js`, `src/drills/` |
| `CN-051` | V2.0 Wave 1 UI/UX: Zero-scroll mobile play viewport (`MascotCoachBar` compact tap-to-expand + 1-row `SessionProgressBar`), play-first `OpeningCourseView` (`Continue Next Step` + collapsible lessons), de-bloated `OpeningsLibraryView`, `Resume Last Course` pill & Backup UI in `SettingsDrawer` | UI/UX | `DONE` | `src/components/` |
| `CN-052` | V2.0 Wave 1 Marketing: Add bilingual EN/FR keys for `home.resume_course_*`, `openings.course.continue_next_cta`/`chapter_lesson_*`, and `settings.backup.*` in `locales/{en,fr}.json` | Marketing | `DONE` | `locales/{en,fr}.json` |
| `CN-053` | Design & verify V2.0 Wave 2 Black-side drills (+10) & 2-Move Calculation / Mate-in-2 studies (+4) | Chess Consultant | `DONE` | `docs/curriculum/v20-wave2-tactics-pack.md` |
| `CN-054` | V2.0 Wave 2 Dev: Integrate +10 Black drills (`48` total), `tacticsPack.js` (4 studies), adaptive Elo weighting, 12 rotating quests, streak milestones, Crack the Blunder Jar, 4 new shop items, contextual Coach, refutation wiring & `sw.js` `v11` + tests | Dev | `DONE` | `docs/curriculum/v20-wave2-tactics-pack.md` |
| `CN-055` | V2.0 Wave 2 UI/UX: 2-actor animated blunder refutation in `ChessBoard.js`/`.css`, 3 sub-tabs + Crack the Blunder Jar in `OakProfileView`, badge reveal in `SessionCompleteModal`, & Calculation Pack card in `TrainHub` | UI/UX | `DONE` | `docs/curriculum/v20-wave2-tactics-pack.md` |
| `CN-056` | V2.0 Wave 2 Marketing: Add bilingual EN/FR copy for +10 Black drills, 4 Calculation studies, 9 new quests, streak milestones, Blunder Jar chest, 4 shop items, contextual greetings & `OakProfileView` tabs in `locales/{en,fr}.json` | Marketing | `DONE` | `docs/curriculum/v20-wave2-tactics-pack.md` |
| `CN-057` | Design & verify V2.0 Wave 3A Italian Game & Slav Defense 5-Chapter Courses (+14 verified 5-move lines) | Chess Consultant | `DONE` | `docs/curriculum/v20-italian-slav-5chapters.md` |
| `CN-058` | Design & verify V2.0 Wave 3A Anti-Scholar's & Fried Liver Shield 5-Chapter Courses (+14 verified 5-move lines) | Chess Consultant | `DONE` | `docs/curriculum/v20-antischolar-friedliver-5chapters.md` |
| `CN-059` | V2.0 Wave 3A Dev: Upgrade Italian, Anti-Scholar's, Fried Liver & Slav to 5 Chapters (10 lines each -> 80 lines / 408 moves) + tests | Dev | `DONE` | `docs/curriculum/v20-*-5chapters.md` |
| `CN-060` | V2.0 Wave 3A Marketing: Add bilingual EN/FR copy for 28 new lines + 20 chapter titles in `locales/{en,fr}.json` | Marketing | `DONE` | `docs/curriculum/v20-*-5chapters.md` |
| `CN-061` | V2.0 Wave 3B Dev: Build offline `<1400` Sparring Bot (`src/chess/sparringBot.js`, 750/1050/1350 Elo + Blunder Radar + Takeback) & Blind Opening Mix-Up Quiz in `src/app.js`, `sw.js` `v12` + tests | Dev | `DONE` | Wave 3B |
| `CN-062` | V2.0 Wave 3B UI/UX: Add Sparring Bot card (`TrainHub`), "Spar This Position" (`OpeningCourseView`), `SparringControls`, & "Blind Opening Mix-Up" button (`OpeningsLibraryView`) | UI/UX | `DONE` | Wave 3B |
| `CN-063` | V2.0 Wave 3B Marketing: Add bilingual EN/FR copy for `<1400` Sparring Bot & Blind Opening Mix-Up Quiz in `locales/{en,fr}.json` | Marketing | `DONE` | Wave 3B |
| `CN-064` | V3.1 Dev: Build SAN/PGN parser (`pgnParser.js`), Chess.com PubAPI client & Scouting Report (`chessComApi.js`), 90s Warmup mode, live Elo calibration, `sw.js` `v13` + tests | Dev | `DONE` | V3.1 Chess.com Companion |
| `CN-065` | V3.1 UI/UX: Chess.com Companion & Scouting Report card + 90s Warmup CTA (`HomeHeroCard`), `achievements.items.*` fix & Warmup Chess.com launch (`SessionCompleteModal`), real visuals for all 4 prestige cosmetics (`HomeHeroCard`, `OakProfileView`, `MascotCoachBar`) | UI/UX | `DONE` | V3.1 Chess.com Companion |
| `CN-066` | V3.1 Marketing: Add bilingual EN/FR `chesscom.*` Companion, Scouting Report & 90s Warmup keys in `locales/{en,fr}.json` | Marketing | `DONE` | V3.1 Chess.com Companion |

---

## 4. Specifications Index (`docs/specs/`)

| Spec File | Status | Summary |
| :--- | :--- | :--- |
| [`docs/specs/00-foundation-i18n.md`](specs/00-foundation-i18n.md) | `READY` | i18n resolver & parity tests, Fredoka/Nunito + wood/forest/teal theme activation, brand-safety cleanup, Settings drawer |
| [`docs/specs/01-onboarding.md`](specs/01-onboarding.md) | `READY` | 4-step first-run onboarding flow, Living Home Hero ("Today" screen), and simplified 4-tab mobile bottom navigation |
| [`docs/specs/02-interactive-board.md`](specs/02-interactive-board.md) | `READY` | Unified drag+tap chessboard, live Coach Squirrel dialogue bar (`idle`/`thinking`/`happy`/`shocked`), Web Audio SFX & juice |
| [`docs/specs/03-cct-drills.md`](specs/03-cct-drills.md) | `READY` | One-tap 3-minute Daily Workout playlist, interactive C.C.T. scan chips, 5s Blunder Reflex polish, and 3-card Train Hub |
| [`docs/specs/05-lessons-path.md`](specs/05-lessons-path.md) | `READY` | Starter 10-drill bilingual pack (`mvpDrills.js`), 3-card Train Hub, My Oak hub, and playable `src/index.html` + `src/app.js` shell contract |
| [`docs/specs/06-opening-survival.md`](specs/06-opening-survival.md) | `READY` | Under-1400 Opening Survival & spaced-repetition Mistake Review Queue (`mistakeQueue.js`, Revenge Session, live badge count) |
| [`docs/specs/07-progression-gamification.md`](specs/07-progression-gamification.md) | `READY` | Acorn-to-Oak growth stages, Session Victory celebration modal, Daily Nut-Quests, Acorn Shield streak freeze, visual cosmetics shop |
| [`docs/specs/08-openings-library-tab.md`](specs/08-openings-library-tab.md) | `READY` | Dedicated 5th bottom tab (`Openings`), Elo-calibrated 6-opening library (`<1000` vs `1000–1400`), multi-move guided line runner & mastery tracking |

---

## 5. Open Decisions & Risks

1. **Target `src/` Tech Stack:** The repository currently contains an existing Streamlit prototype (`app.py`, `blunder_radar.py`, `opening_trainer.py`, etc.) and a standalone web PWA (`mobile/`). Before Dev and UI/UX scaffold `src/` and `tests/`, we should confirm the target framework for ChessNuts MVP (e.g., React/Vite TypeScript PWA, React Native/Expo, or Python/Streamlit) and whether existing assets/data (`mobile/stage_*.png`, `opening_library.json`) will be reused.
2. **Engine Execution on Mobile:** Confirm whether Stockfish runs client-side (e.g., `stockfish.wasm` in browser/PWA) or via a backend/local service for blunder detection and puzzles.

---

## 6. Activity Log

- **2026-12-09 (PM):** Read `.agents/00-context.md` and `.agents/manager.md`. Initialized `docs/STATUS.md` with team boundaries, 6-milestone MVP roadmap, active backlog, and open architecture questions.
- **2026-12-09 (Marketing):** Initialized base i18n schema in `locales/en.json` and mirrored it with 100% key parity in `locales/fr.json`, including full initial onboarding copy (`welcome`, `meet_the_team`, `skill_check`, `goal_setup`, `core_promise`, `first_move_tip`) and 10 Coach Squirrel ("Master Nutty" / "Maître Noisette") reaction lines each for blunders and brilliant moves.
- **2026-12-09 (PM):** Completed attractiveness & UX audit of the existing PWA and Streamlit prototypes, and authored 5 actionable feature specs in `docs/specs/` (`00-foundation-i18n.md`, `01-onboarding.md`, `02-interactive-board.md`, `03-cct-drills.md`, `07-progression-gamification.md`) with parallel team contracts and required i18n keys. Updated sprint backlog (`CN-005`–`CN-007`) and specs index.
- **2026-12-09 (PM):** Launched parallel sprint execution across Dev (`CN-005`), UI/UX (`CN-006`), and Marketing (`CN-007`).
- **2026-12-09 (Marketing — CN-007):** Completed all remaining i18n keys across Specs 00–07 in `locales/en.json` and `locales/fr.json` (`223` leaf strings, `4` reaction pools, `12` `{placeholder}` tokens, 100% EN/FR parity, all `14` `src/theme/theme.js` keys covered, 0 brand-safety violations).
- **2026-12-09 (Dev — CN-005):** Implemented `src/i18n/index.js`, `src/state/profileStore.js` (with lossless `chessanal-*` → `chessnuts_*` storage migration), `src/audio/sfxEngine.js`, and unit test suites (`tests/i18n.test.js`, `tests/profileStore.test.js`, `tests/sfxEngine.test.js` — 21/21 passing).
- **2026-12-09 (UI/UX — CN-006):** Built mobile-first ESM components `OnboardingFlow`, `HomeHeroCard`, `BottomTabBar`, and `MascotCoachBar` in `src/components/` with Fredoka/Nunito font imports and mascot tokens in `src/theme/tokens.css`.
- **2026-12-09 (PM):** Verified cross-team integration (`node --test tests/`: 26/27 passing; 1 expected failure on `mobile/theme/tokens.css` mirror parity after UI/UX updated `src/theme/tokens.css`, logged under `CN-008`). Marked `CN-005`–`CN-007` `DONE` and queued Sprint 2 (`CN-008`–`CN-010`).
- **2026-12-09 (PM):** Launched Sprint 2 parallel execution across Dev (`CN-008`), UI/UX (`CN-009`), and Marketing (`CN-010`).
- **2026-12-09 (Marketing — CN-010):** Delivered bilingual ASO & launch assets in `docs/marketing/` (`app-store-listing.md`, `screenshot-storyboard.md`, `launch-kit.md`) with 100% Apple App Store & Google Play character-limit verification and zero brand-safety violations.
- **2026-12-09 (Dev — CN-008):** Synced `mobile/theme/tokens.css` mirror and implemented zero-dependency `src/chess/boardController.js`, `src/drills/cctEngine.js`, `src/drills/dailySession.js`, `src/gamification/progressionEngine.js` + 21 new unit tests across 4 test suites.
- **2026-12-09 (UI/UX — CN-009):** Built `ChessBoard` (tap + drag-and-drop + promotion popover + SVG arrows + juice), `CctRadarBar`, `SessionProgressBar` (with 5s Reflex countdown), `SessionCompleteModal`, and `SettingsDrawer` in `src/components/`, and aligned `HomeHeroCard.js` `{reward}` interpolation.
- **2026-12-09 (PM):** Verified full test suite (`node --test tests/`: **48/48 PASS, 0 FAIL**). Marked `CN-008`–`CN-010` `DONE`, updated Milestone 1/2/4/5 progress, and queued Sprint 3 (`CN-011`–`CN-014`) for full playable app integration.
- **2026-12-09 (PM — CN-011):** Authored `docs/specs/05-lessons-path.md` and `docs/specs/06-opening-survival.md` defining the 10-drill bilingual starter pack, Mistake Review Queue spaced-repetition rules, and playable app shell integration contract. Launched Sprint 3 across Dev (`CN-012`), UI/UX (`CN-013`), and Marketing (`CN-014`).
- **2026-12-09 (Marketing — CN-014):** Added 69 new keys (`drills.*` for all 10 drills, `oak.*`, `train_hub.*`, `review.*`) in `locales/en.json` and `locales/fr.json` (`292` total leaf strings, `16` `{placeholder}` tokens, 100% EN/FR parity, 0 brand-safety violations).
- **2026-12-09 (UI/UX — CN-013):** Built `TrainHub`, `OakProfileView`, `ReviewQueueView`, `AppShell.css`, and the playable `src/index.html` entry shell.
- **2026-12-09 (Dev — CN-012):** Implemented `src/drills/mistakeQueue.js`, `src/data/mvpDrills.js` (10 legally verified drills), unified `src/app.js` controller, and 9 new unit & integration tests (`tests/mistakeQueue.test.js`, `tests/mvpDrills.test.js`, `tests/appIntegration.test.js`).
- **2026-12-09 (PM):** Verified full test suite (`node --test tests/`: **57/57 PASS, 0 FAIL**). Marked `CN-011`–`CN-014` `DONE` and queued `CN-015` (Live browser QA & PWA launch prep).
- **2026-12-09 (QA — Chrome DevTools):** Completed full live visual & interactive QA at `360×780` and `1280×800` on `http://127.0.0.1:4173/src/index.html` — **PASS WITH MINOR ISSUES** (0 console errors/warnings, 100% HTTP 200 across all assets & locales, 0px horizontal overflow, all interactive flows verified). Logged 3 minor polish items (`CctRadarBar` chip label fit at 360px, `blunder_jar.subtitle` singular/plural at count=1, `SettingsDrawer` close `aria-label`).
- **2026-12-10 (All Teams — CN-015):** Applied all 3 QA polish fixes (`CctRadarBar.css` `@media (max-width: 390px)`, `SettingsDrawer.js` `settings.close`, count-neutral `blunder_jar.subtitle` in `locales/{en,fr}.json` — 297 paths at 100% parity) and completed offline PWA packaging (`src/manifest.webmanifest`, 73-asset offline-first `src/sw.js`, `registerServiceWorker()` in `src/app.js`, PWA `<head>` tags in `src/index.html`, plus Node 21+ `navigator` portability fix in `createChessNutsApp`).
- **2026-12-10 (PM):** Verified full test suite (`node --test tests/`: **61/61 PASS, 0 FAIL** in 252ms). Marked `CN-015` `DONE` and signed off **ChessNuts MVP v1.0**.
- **2026-12-10 (Chess Consultant):** Audited v1.0 `MVP_DRILLS` from an 800-Elo perspective and authored `docs/curriculum/opening-strategy-audit.md` — caught 3 real chess/pedagogical bugs (`cct_royal_fork` `safeAlt` walking into `Qe1#`, `reflex_mate_threat` player-side mismatch, missed-mate `safeAlts`) and delivered a user-selectable 2-tier opening curriculum (`<1000 Elo` Anti-Chaos vs `1000–1400 Elo` Club Repertoire) with 10 programmatically verified V1.1 opening drills. Queued V1.1 Sprint 4 (`CN-016`–`CN-018`).
- **2026-12-10 (All Teams — V1.1 Sprint 4):** Shipped `CN-016` (fixed v1.0 `safeAlts` bugs, integrated 10 verified two-tier opening drills in `src/data/mvpDrills.js`, added `openingTier` to `profileStore.js` + `src/app.js`, added automated Anti-Mate-in-1 `safeAlts` test guard), `CN-017` (accessible 2-pill Opening Tier switcher in `TrainHub` & `SettingsDrawer`), and `CN-018` (+54 EN/FR keys in `locales/{en,fr}.json` — 351 paths at 100% parity). Verified `node --test tests/`: **63/63 PASS, 0 FAIL**.
- **2026-12-10 (All Teams — V1.2 Sprint 5):** Shipped dedicated 5th bottom tab (`📖 Openings` / `Ouvertures`) with an Elo-calibrated Opening Library and multi-move line trainer (`CN-019`–`CN-022`): `docs/specs/08-openings-library-tab.md`, `docs/curriculum/openings-library.md` (6 openings, 12 multi-move lines, 31 verified player steps), `src/data/openingLibrary.js`, `src/drills/openingLineRunner.js`, `src/components/OpeningsLibraryView.js`, 5-tab `BottomTabBar.js`, `src/sw.js` (`chessnuts-pwa-v2`), and +160 bilingual keys in `locales/{en,fr}.json` (480 total paths at 100% parity). Verified `node --test tests/`: **69/69 PASS, 0 FAIL**.
- **2026-12-10 (Chess Consultant, Dev & Marketing):** Added **The Scotch Game / L'Écossaise** (`scotch_game`, `under_1000`, White, ECO `C45`) with 2 verified multi-move lines (`scotch_open_center` [3 moves], `scotch_kick_with_e5` [2 moves]) to `docs/curriculum/openings-library.md`, `src/data/openingLibrary.js`, `locales/{en,fr}.json` (504 total paths at 100% parity), and `tests/openingLibrary.test.js` (now **7 openings / 14 lines / 36 player steps**, balancing `<1000` to 2 White + 2 Black). Verified `node --test tests/`: **69/69 PASS, 0 FAIL**.
- **2026-12-10 (UI/UX & Dev — Dynamic Move Animations):** Added smooth FLIP piece-slide animations (`220ms`, castling Rook glide, drag-drop double-slide guard, `prefers-reduced-motion` support) in `src/components/ChessBoard.js`/`.css` and 2-phase paced player → opponent turn choreography (`initialPreFen` → leading opponent slide → player move slide → `420ms` beat → opponent reply slide → unlock / victory modal) in `src/drills/openingLineRunner.js` & `src/app.js`. Verified `node --test tests/`: **70/70 PASS, 0 FAIL**.
- **2026-12-10 (All Teams — V1.3 Sprint 6 Chessly-Lite Course Path):** Shipped `CN-023`–`CN-025`: `docs/curriculum/chessly-method-analysis.md`, `getOpeningCourse` in `src/data/openingLibrary.js`, `learn` (auto green coaching arrow) / `drill` / `quiz` (`+40 🌰` Acorn Chest, zero hints) modes + node-level persistence in `src/drills/openingLineRunner.js`, Chessly-inspired `src/components/OpeningCourseView.js`/`.css` (Chapters, collapsible Studies, winding 3D isometric diamond path, glowing `YOU ARE HERE` pill, `🎁` chest), `src/sw.js` (`chessnuts-pwa-v3`), and 13 new EN/FR `openings.course.*` keys in `locales/{en,fr}.json` (517 total paths at 100% parity). Verified `node --test tests/`: **73/73 PASS, 0 FAIL**.
- **2026-12-10 (All Teams — V1.4 Sprint 7 Full 5–6 Move Opening Depth):** Deepened all **7 openings / 14 lines** from 36 to **77 interactive player moves** (`7` Move-1 core lines × 6 moves starting from `INITIAL_FEN` + `7` branch lines × 5 moves) across `docs/curriculum/openings-library.md`, `src/data/openingLibrary.js`, `locales/{en,fr}.json` (`682/682` paths at 100% EN/FR parity, 0 brand-safety issues), and `tests/openingLibrary.test.js` (100% legal + Anti-Mate-in-1 verified). Verified `node --test tests/`: **73/73 PASS, 0 FAIL**.
- **2026-12-10 (All Teams — V1.5 Sprint 8 Chess.com Animations, Expanded Today Pool & 2-Chapter Openings):** Shipped `CN-029`–`CN-032`: Web Animations API overlay piece glide (`240ms`) + `animateBlunderMove` glide → coral `✕` → hold → glide-back in `src/components/ChessBoard.js`/`.css` & `src/app.js`; +10 verified Today drills (`src/data/mvpDrills.js` → **28 total drills**) with anti-repeat shuffle in `src/drills/dailySession.js`; +7 verified 5-move Chapter-2 opening lines (`src/data/openingLibrary.js` → **7 openings / 14 Chapters / 21 lines / 112 player moves**) with 2-Chapter `<` `>` navigation in `getOpeningCourse`; and +198 EN/FR keys in `locales/{en,fr}.json` (`880/880` paths at 100% parity). Verified `node --test tests/`: **73/73 PASS, 0 FAIL**.
- **2026-12-11 (Chess Consultant):** Refreshed the 5-module <1400 Elo starter curriculum outline in `docs/curriculum/roadmap.md` to align with V1.5 live content (28 Today drills across Modules 1–4, 7-opening / 14-chapter 2-tier Opening Library, Chessly-style Learn → Drill → Quiz flow) and scoped Module 5 (Middlegame Plans) as the primary V1.6 expansion target.
- **2026-12-13 (Chess Consultant):** Authored `docs/curriculum/v2-curriculum-blueprint.md` — full 5-Chapter Mastery architecture for The Scotch Game and all 6 other openings, plus the 5-pillar **Capablanca Arsenal** (Endgame Academy, Themed Tactics & 2-Move Calculation, Positional Strategy Lab, Attack/Defense/Prophylaxis, and "Play Like Capablanca" interactive 5-move masterpieces).
- **2026-12-13 (Chess Consultant — CN-033):** Delivered & programmatically verified (`boardController.js`: 19/19 PASS, 0 illegal moves, 0 anti-mate-in-1 failures) two sprint-ready V1.6 curriculum specs for PM handoff: `docs/curriculum/v16-scotch-5chapters.md` (+7 verified 5-move Scotch lines upgrading `scotch_game` to **5 Chapters / 10 Lines / 51 player moves**) and `docs/curriculum/v16-capablanca-pack.md` (**+10 verified Capablanca strategy/tactics/endgame drills** + **2 interactive 5-move "Play Like Capablanca" classic game studies**). Queued V1.6 Sprint 9 tasks (`CN-034`–`CN-036`) in the Active Sprint Backlog.
- **2026-12-13 (All Teams — V1.6 Sprint 9 Scotch 5-Chapter Pilot & Capablanca Mastery Pack):** Shipped `CN-034` (`src/data/openingLibrary.js` upgraded `scotch_game` to 5 Chapters / 10 lines / 51 moves with dynamic `N`-chapter `getOpeningCourse` — 7 openings / 28 lines / 147 moves total; `src/data/mvpDrills.js` expanded to **38 drills** with +10 Capablanca strategy/tactics/endgame drills; new `src/data/capablancaStudies.js` with 2 verified 5-move Classic Studies wired into `src/app.js` and `src/sw.js` `chessnuts-pwa-v5`), `CN-035` (`OpeningCourseView` 5-chapter `<` `>` carousel + `1/N` counter + accessible `44px` jump pips with completion dots; `TrainHub` 4th royal-accent **"Capablanca Classics"** entry card), and `CN-036` (`+249` bilingual keys in `locales/{en,fr}.json` — `1,160` schema paths at 100% EN/FR parity, 0 brand-safety violations). Verified `node --test tests/`: **74/74 PASS, 0 FAIL**.
- **2026-12-13 (All Teams — V1.7 Sprint 10 London System & Caro-Kann 5-Chapter Mastery Courses):** Shipped `CN-037` (`docs/curriculum/v17-london-5chapters.md`, +7 verified 5-move lines), `CN-038` (`docs/curriculum/v17-carokann-5chapters.md`, +7 verified 5-move lines), `CN-039` (`src/data/openingLibrary.js` upgraded `london_system` and `caro_kann` to **5 Chapters / 10 lines / 51 player moves each** preserving all existing IDs — library now **7 openings / 42 lines / 217 player steps** with 3 full 5-chapter courses; `src/sw.js` bumped to `chessnuts-pwa-v6`; `tests/openingLibrary.test.js` updated), and `CN-040` (`+304` bilingual EN/FR keys in `locales/{en,fr}.json` — `1,464` schema paths at 100% parity, 0 brand-safety violations). Verified `node --test tests/`: **74/74 PASS, 0 FAIL**.
- **2026-12-13 (All Teams — V1.8 Sprint 11 King's Indian Defense 5-Chapter Mastery Course):** Shipped `CN-041` (`docs/curriculum/v18-kings-indian-5chapters.md`, 10 verified lines / 51 player moves against `1.d4`), `CN-042` (`src/data/openingLibrary.js` added `kings_indian_defense` under `1000_to_1400` Black ECO `E60` — library now **8 openings / 52 lines / 268 player steps** with 4 full 5-chapter courses: Scotch, London, Caro-Kann, King's Indian; `src/sw.js` bumped to `chessnuts-pwa-v7`; `tests/openingLibrary.test.js` updated), and `CN-043` (`+221` bilingual EN/FR keys in `locales/{en,fr}.json` — `1,685` schema paths at 100% parity, 0 brand-safety violations). Verified `node --test tests/`: **74/74 PASS, 0 FAIL**.
- **2026-12-13 (All Teams — V1.9 Sprint 12 Play Like Capablanca 5-Chapter Academy + Philosophy Lessons):** Shipped `CN-044` (`docs/curriculum/v19-capablanca-5chapters.md`, rich Capablanca philosophy intro, 5 chapter lessons with quotes/explanations/3 golden rules, 10 study blurbs, and 8 new verified 5-move studies), `CN-045` (`src/data/capablancaStudies.js` expanded to **5 Chapters / 10 Studies / 50 player moves** preserving existing IDs; `getOpeningCourse` philosophy pass-through; `src/sw.js` bumped to `chessnuts-pwa-v8`; `tests/openingLibrary.test.js` updated), `CN-046` (`OpeningCourseView.js`/`.css` upgraded with collapsible Course Philosophy intro card, Chapter Philosophy Lesson panel with quote + explanation + 3 numbered golden rules, and Study context blurbs), and `CN-047` (`+217` rich bilingual EN/FR keys in `locales/{en,fr}.json` — `1,902` schema paths at 100% parity, 0 brand-safety violations). Verified `node --test tests/`: **74/74 PASS, 0 FAIL**.
- **2026-12-15 (UI/UX & Dev — V1.10 Sprint 13 Chess.com-Grade Zero-Flicker Piece Motion):** Fixed the root cause of teleporting opponent moves (`src/app.js` previously tore down and recreated `ChessBoard` via full `render()` on every move). Shipped `CN-048` (`src/components/ChessBoard.js`/`.css`: zero-flicker in-place 64-square DOM reconciliation, distance-adaptive `155–240ms` Chess.com ease-out glide with mid-flight `scale(1.07)` lift shadow, captured-piece persistence until impact fade, mount-glide safety net, and polished `180ms/210ms` blunder bounce-back) and `CN-049` (`src/app.js`: in-place `syncOpeningLineView` & `syncActiveDrillBoard` updates across all player moves, leading opponent moves, opponent replies, and Reflex reveals; crisp `280ms`/`340ms`/`320ms` Chess.com opponent pacing; `src/sw.js` bumped to `chessnuts-pwa-v9`; new `tests/appIntegration.test.js` check). Verified `node --test tests/`: **75/75 PASS, 0 FAIL**.
- **2026-12-17 (All Teams — V2.0 Sprint 14 Wave 1 Android Ergonomics, Instant-Boot PWA & Real SRS):** Following a 4-agent product audit, shipped `CN-050` (`src/sw.js` `chessnuts-pwa-v10` Stale-While-Revalidate instant boot; safe deferred SW reload in `src/app.js`; fixed `dueDate` filtering bug in `src/drills/dailySession.js`; upgraded `src/drills/mistakeQueue.js` to 3-step expanding SRS `1d -> 3d -> 7d`; persisted `recentDrillIds` & `lastCourseId`; added Android `navigator.vibrate` micro-haptics & 1-tap JSON Backup/Restore + `storage.persist()`), `CN-051` (zero-scroll `360×640` play viewport with compact tap-to-expand `MascotCoachBar` + 1-row `SessionProgressBar`; play-first `OpeningCourseView` with `Continue Next Step` CTA + collapsible philosophy/chapter lessons; de-bloated `OpeningsLibraryView` cards; `Resume Last Course` pill on `HomeHeroCard`; Backup & Restore controls in `SettingsDrawer`), and `CN-052` (`+12` EN/FR keys at 100% parity). Verified `node --test tests/`: **82/82 PASS, 0 FAIL**.
- **2026-12-17 (All Teams — V2.0 Sprint 15 Wave 2 Animated Blunder Refutations, Black-Side & 2-Move Tactics & Day-30 Retention):** Shipped `CN-053` (`docs/curriculum/v20-wave2-tactics-pack.md`: +10 verified Black-side drills + 4 multi-move Calculation & Mate-in-2 studies), `CN-054` (`src/data/mvpDrills.js` expanded to **48 drills**; new `src/data/tacticsPack.js` with per-line orientation support in `openingLineRunner.js`; adaptive `±250` Elo weighting in `dailySession.js`; `progressionEngine.js` upgraded with 12 rotating daily quests, 3/7/14/30-day streak milestones, Crack the Blunder Jar weekly chest, and 4 prestige shop items; refutation arrow & contextual Coach greetings wired in `src/app.js`; `src/sw.js` `chessnuts-pwa-v11`), `CN-055` (2-actor animated blunder refutation in `ChessBoard.js`/`.css`; 3 accessible sub-tabs + Crack the Blunder Jar in `OakProfileView`; badge & streak milestone reveal in `SessionCompleteModal`; 5th `tactics_calc` card in `TrainHub`), and `CN-056` (`+128` EN/FR leaf keys → `2,042` schema paths at 100% parity). Verified `node --test tests/`: **85/85 PASS, 0 FAIL**.
- **2026-12-17 (All Teams — V2.0 Sprints 16–17 Wave 3 Full 5-Chapter Library, Offline `<1400` Sparring Bot & Blind Opening Mix-Up):** Shipped Wave 3A (`CN-057`–`CN-060`: upgraded `italian_starter`, `anti_scholars_defense`, `fried_liver_shield`, and `queens_gambit_slav` to full 5-Chapter courses via `docs/curriculum/v20-italian-slav-5chapters.md` & `v20-antischolar-friedliver-5chapters.md` — **ALL 8 openings now 5 Chapters / 10 lines / 51 moves = 80 lines / 408 verified player steps**; `+608` EN/FR keys) and Wave 3B (`CN-061`–`CN-063`: zero-dependency offline `<1400` Sparring Engine `src/chess/sparringBot.js` with 750/1050/1350 Elo tiers, live Blunder Radar & Takeback; `SparringControls` component; "⚔️ Spar This Position" in `OpeningCourseView`; "🤖 Sparring Bot" in `TrainHub`; "🎲 Blind Opening Mix-Up" 6-position mystery quiz in `OpeningsLibraryView`; `src/sw.js` `chessnuts-pwa-v12`; `+24` EN/FR keys → `2,643` schema paths at 100% parity; new `tests/sparringBot.test.js`). Verified `node --test tests/`: **94/94 PASS, 0 FAIL**.
- **2026-12-17 (All Teams — V3.1 Sprint 18 Chess.com Companion Hub, SAN/PGN Parser, Scouting Report, 90s Warmup & V2.0 Fixes):** Shipped `CN-064` (new zero-dependency `src/chess/pgnParser.js` & `src/integrations/chessComApi.js` for CORS-safe `/stats` + `/games/archives`, W/D/L & opening leak Scouting Report, offline cache, auto Elo/tier calibration, 3-step `warmup` session in `dailySession.js` & `src/app.js`, `src/sw.js` `chessnuts-pwa-v13`, 7 new tests in `tests/chessComApi.test.js`), `CN-065` (Chess.com Companion & Scouting Report card + 90s Warmup button in `HomeHeroCard`; fixed `badges.*` → `achievements.items.*` bug & added Warmup "Open Chess.com ♟️" launch in `SessionCompleteModal`; rendered all 4 Wave-2 prestige cosmetics visually across `HomeHeroCard`, `OakProfileView`, and `MascotCoachBar`), and `CN-066` (`+23` `chesscom.*` EN/FR keys → `2,697` schema paths at 100% parity). Verified `node --test tests/`: **102/102 PASS, 0 FAIL**.
