# ChessNuts — Starter Curriculum Roadmap (<1400 Elo)

**Author:** Chess Pedagogy & Curriculum Consultant  
**Status:** Updated for V1.5 (Aligned with 28 Today Drills & 7-Opening / 14-Chapter Library)  
**Target Audience:** Beginners & Club Improvers (400–1400 Elo)  
**Pedagogical Style:** Practical, high-energy, anti-"hope chess" coaching (GothamChess style) — zero dry 20-move memorization, zero raw engine jargon (`+2.45`), 100% actionable habits that win real games under 1400 Elo.

---

## 1. Pedagogical Philosophy

Under 1400 Elo, players do **not** lose because they forgot move 14 of the Sicilian Najdorf. They lose because they hang pieces in one move, fall for 4-move opening cheese, miss simple forks and pins, stalemate winning endgames, or have no idea what to do once their pieces are developed.

Every lesson in ChessNuts follows four non-negotiable rules:

1. **Kill "Hope Chess" First:** Never play a move hoping your opponent won't see your threat. Always scan **Checks, Captures, and Threats (C.C.T.)** for *both* sides before moving.
2. **Plain English Over Engine Numbers:** Coach Squirrel ("Master Nutty") explains *why* a move works or fails in human terms (*"Your Knight was guarding the back rank — moving it turned off the security system!"*), never centipawn evaluations.
3. **Bite-Sized 3-Minute Reps (Learn → Drill → Quiz):** Every lesson uses 3–5 interactive drills (`cct`, `reflex`, `opening`, `endgame`) or Chessly-style guided opening studies (`Learn` with coaching arrows → `Drill` → `Quiz` with zero hints).
4. **Mistakes Become Fuel:** Every blunder bounces back cleanly and feeds the **Mistake Review Queue** ("Revenge Session") until solved cleanly twice in a row.

---

## 2. 5-Module Starter Curriculum Overview (Acorn → Mighty Oak)

| Module | Title | Target Elo | Growth Stage | Core Bottleneck Fixed | Live V1.5 Content Mapped |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Module 1** | **Stop Hanging Pieces: The Blunder Cure** | 400–750 | Acorn (Stage 1) | 1-move blunders, tunnel vision, missing opponent threats | 8 `reflex` + `cct` anchor drills (`blunder_radar`) |
| **Module 2** | **Opening Survival: Anti-Cheese & Solid Systems** | 600–1100 | Acorn → Sprout (Stage 1–2) | Falling for early traps & memorizing theory without ideas | 10 opening survival drills + 7-Opening / 14-Chapter Library (`<1000` & `1000–1400` tiers) |
| **Module 3** | **Tactical Vision: Win Material on Command** | 750–1150 | Sprout (Stage 2) | Missing 1–2 move forks, pins, skewers, discoveries & back-rank mates | 5 tactical `cct` anchor drills (`blunder_radar`) |
| **Module 4** | **Practical Endgames: Actually Win Won Games** | 900–1250 | Sapling (Stage 3) | Accidental stalemates, passive Kings, botched promotions | 5 `endgame` anchor drills (`skills_lab`) |
| **Module 5** | **Middlegame Plans: Breaking the 1400 Wall** | 1150–1400+ | Sapling → Mighty Oak (Stage 3–4) | "I developed my pieces… now what?", bad trades, aimless pawn pushes | Next expansion target (V1.6+ Middlegame Pack) |

---

## 3. Detailed 5-Module Starter Curriculum

---

### Module 1: Stop Hanging Pieces — The Blunder Cure
**Target Elo:** 400–750 | **Stage:** Acorn | **Goal:** Cut 1-move blunders in half in your first week.

- **The Bad Habit We Kill:** Playing moves on autopilot ("solitaire chess") without checking if a piece is undefended or if your opponent just threatened checkmate.
- **Coach Squirrel's Motto:** *"Before you touch a piece, check if it's free — and check if YOURS is free!"*
- **Live V1.5 Anchor Drills (`src/data/mvpDrills.js`):**
  - `cct_hanging_queen`, `cct_cluttered_free_knight`
  - `reflex_free_bishop`, `reflex_free_knight`, `reflex_hanging_queen`, `reflex_mate_threat`, `reflex_trapped_rook`, `reflex_back_rank_drop`

#### Lessons
1. **1.1 Free Candy & Basic Counting** (`reflex`, `cct`)
   - Spotting completely undefended pieces ("free candy") even in cluttered middlegames.
   - Counting attackers vs. defenders (2 attackers > 1 defender) and spotting "sniper bishops" on long diagonals.
2. **1.2 The C.C.T. Checklist** (`cct`)
   - Scanning **Checks → Captures → Threats** in order on every move.
   - Turning a messy board into 2–3 concrete candidate moves instead of guessing.
3. **1.3 "Wait — What Do They Want?"** (`reflex`, `cct`)
   - Reacting to your opponent's *last move* under 5-second reflex pressure.
   - Stopping 1-move checkmates (`f7`/`f2`, back-rank drops, Queen+Bishop batteries) and rescuing attacked pieces.
4. **1.4 Danger Levels & Safe Choices** (`cct`)
   - Recognizing when a bigger piece is under attack (don't save a pawn while your Queen is hanging!).
   - Choosing solid, blunder-free captures over "cute" moves that hang mate.
5. **Boss Trial — Blunder-Free Survival Gauntlet**
   - 5 mixed `reflex` (5-second) + `cct` drills. Pass condition: 0 hanging-piece blunders.

---

### Module 2: Opening Survival — Anti-Cheese & Solid Systems
**Target Elo:** 600–1100 | **Stage:** Acorn → Sprout | **Goal:** Reach move 10 safely every game with a clear plan and zero dry memorization.

- **The Bad Habit We Kill:** Bringing the Queen out on move 2, moving the same piece three times, forgetting to castle, or panicking against Scholar's Mate and Fried Liver traps.
- **Coach Squirrel's Motto:** *"Control the center, wake up your army, tuck the King in bed. Do that and you're already beating half the lobby."*
- **Live V1.5 Opening Library (`docs/curriculum/openings-library.md` & `v15-chapter2-openings.md` — 7 Openings / 14 Chapters / 21 Lines / 112 Moves):**
  - **Tier 1 (`<1000 Elo` — Anti-Chaos & Golden Principles):**
    - White: *Italian Game: Golden Principles* (`italian_starter`), *The Scotch Game* (`scotch_game`)
    - Black: *Anti-Scholar's Defense* (`anti_scholars_defense`), *Fried Liver Shield* (`fried_liver_shield`)
  - **Tier 2 (`1000–1400 Elo` — Club Repertoire Builder):**
    - White: *The London System* (`london_system`)
    - Black: *The Caro-Kann Defense* (`caro_kann`), *The Slav Defense* (`queens_gambit_slav`)

#### Lessons
1. **2.1 The 3 Golden Opening Rules** (`opening`)
   - Claim the center (`e4`/`d4`), develop Knights and Bishops once, castle early.
   - Punishing greedy flank pawns and "Never Play `f6`!" (`Damiano`) blunders.
2. **2.2 Anti-Cheese Boot Camp (`<1000` Tier)** (`opening`, `reflex`)
   - Shutting down the Wayward Queen / Scholar's Mate (`1.e4 e5 2.Qh5 Nc6 3.Bc4 g6!`) with tempo.
   - Surviving and counterattacking the Fried Liver (`Ng5`) without dropping the `f7` fork.
3. **2.3 White's Practical Weapons** (`opening` — Learn → Drill → Quiz)
   - `<1000`: Classical development in the **Italian Game** & open-center tactics in the **Scotch Game**.
   - `1000–1400`: The bulletproof **London System** pyramid (`d4`, `Bf4`, `e3`, `Nf3`, `c3`) and handling `...Qb6` safely.
4. **2.4 Black's Brick Walls** (`opening` — Learn → Drill → Quiz)
   - Against `1.e4`: The **Caro-Kann Defense** (`1...c6 2.d4 d5`) — solid, zero `f7` headaches, easy middlegame breaks.
   - Against `1.d4`: The **Slav Defense** (`1...d5 2.c4 c6`) — protecting `d5` without trapping the light-squared Bishop.
5. **Boss Trial — Opening Quiz & Acorn Chest**
   - Zero-hint `Quiz` mode across Tier-matched opening lines (`+40 🌰` Acorn Chest on completion).

---

### Module 3: Tactical Vision — Win Material on Command
**Target Elo:** 750–1150 | **Stage:** Sprout | **Goal:** Spot 1-to-2-move material-winning tactics instantly in live games.

- **The Bad Habit We Kill:** Playing slow, passive moves when a game-ending fork, pin, skewer, or back-rank mate is staring right at you.
- **Coach Squirrel's Motto:** *"Tactics aren't magic — they're just patterns you've seen before. And always PP on the PP: Put Pressure on the Pinned Piece!"*
- **Live V1.5 Anchor Drills (`src/data/mvpDrills.js`):**
  - `cct_royal_fork`, `cct_back_rank_mate`, `cct_pin_win_knight`, `cct_skewer_rook`, `cct_discovered_attack`

#### Lessons
1. **3.1 Forks & Royal Family Splits** (`cct`)
   - Knight forks (especially `c7`/`f7` and King+Queen "royal forks"), Queen double attacks, and sneaky pawn forks.
2. **3.2 Pins & Skewers ("PP on the PP")** (`cct`)
   - Absolute pins (against the King) vs. relative pins (against the Queen).
   - Piling onto a pinned piece with a *cheaper* attacker, plus X-ray skewers along open files and diagonals.
3. **3.3 Discovered Attacks & Double Checks** (`cct`)
   - Moving one piece to unleash a hidden Rook/Bishop sniper behind it.
   - Why a **double check** forces the King to move — making it the deadliest tactical weapon on the board.
4. **3.4 Overworked Defenders & Back-Rank Knockouts** (`cct`)
   - Spotting pieces doing two jobs at once and deflecting/removing the defender.
   - Delivering back-rank checkmates — and remembering to make *luft* (`h3`/`h6`) so it never happens to you.
5. **Boss Trial — Unlabeled Tactical Combo Sprint**
   - 6 unlabeled tactical drills (no motif hint upfront) to build genuine in-game pattern recognition.

---

### Module 4: Practical Endgames — Actually Win Won Games
**Target Elo:** 900–1250 | **Stage:** Sapling | **Goal:** Convert winning material cleanly with zero accidental stalemates.

- **The Bad Habit We Kill:** Being up a full Queen and accidentally stalemating, or hiding your King in the corner while your opponent's King gobbles all your pawns.
- **Coach Squirrel's Motto:** *"Up a Queen and you stalemated? Straight to the Blunder Jar. Let's fix that forever."*
- **Live V1.5 Anchor Drills (`src/data/mvpDrills.js`):**
  - `endgame_ladder_mate`, `endgame_kq_mate`, `endgame_avoid_stalemate`, `endgame_pawn_promote`, `endgame_king_escort`

#### Lessons
1. **4.1 Checkmate Without Stalemate** (`endgame`)
   - Two-Rook / Queen+Rook **Ladder Mate** (rolling the King cleanly to the edge).
   - Queen+King **Box Method** (shrink the box, leave the King 2 breathing squares, bring your King in — never stalemate!).
2. **4.2 The Solo Rook & King Mate** (`endgame`)
   - Cutting off the enemy King, using the "waiting move" to force opposition, and driving the King to the rim.
3. **4.3 The King Is a Fighting Piece** (`endgame`)
   - Activating your King immediately once Queens are traded off.
   - Leading *in front* of your passed pawn (`Kf6`/`Kd6`) to escort it safely to promotion.
4. **4.4 Pawn Endgame Cheat Codes** (`endgame`)
   - **Rule of the Square:** Instantly know if an enemy King can catch a passed pawn without counting every move.
   - **Basic Opposition:** Controlling the key squares right in front of your pawn.
5. **Boss Trial — Conversion Clinic**
   - 5 must-win endgame drills (Ladder Mate, Q+K anti-stalemate finish, R+K checkmate, King escort, Rule of the Square).

---

### Module 5: Middlegame Plans — Breaking the 1400 Wall
**Target Elo:** 1150–1400+ | **Stage:** Sapling → Mighty Oak | **Goal:** Always know what to do when there is no immediate tactic on the board.

- **The Bad Habit We Kill:** Finishing development and thinking *"Now what?"*, then pushing random flank pawns or launching fake attacks that blow up in your face.
- **Coach Squirrel's Motto:** *"No tactics? No problem. Find your laziest piece, put it to work, and poke their weakest pawn."*
- **Status:** Planned for **V1.6 Middlegame Expansion** (0 drills shipped yet — primary next content milestone).

#### Lessons
1. **5.1 Wake Up Your Laziest Piece** (`cct`, `opening`)
   - Sliding Rooks onto open or half-open files.
   - Planting Knights on protected central outposts where enemy pawns can never kick them.
2. **5.2 Target Practice: Weak Pawns & King Safety** (`cct`)
   - Spotting and piling up on backward, isolated, or doubled pawns.
   - Knowing when to launch a Kingside attack (stripped pawn shield / opposite-side castling) vs. when an attack is premature.
3. **5.3 Smart Trades vs. Bad Trades** (`cct`, `endgame`)
   - Simplifying (especially trading Queens) when up material to stroll into a won endgame.
   - Avoiding trades that activate your opponent's Rook or fix their broken pawn structure.
4. **5.4 The 1400 Full-Board Checklist** (`cct`, `reflex`, `endgame`)
   - Combining C.C.T. safety, tactical alertness, and a 1-sentence positional plan under game pressure.
5. **Boss Trial — "Mighty Oak" Graduation Exam**
   - 6-position full-spectrum gauntlet: 1 opening trap defense, 1 reflex blunder save, 2 multi-motif tactics, 1 middlegame plan choice, and 1 endgame conversion.

---

## 4. Content Production & Quality Standards

Before any module's drills are handed off from Pedagogy (`docs/curriculum/`) to Dev (`src/data/`) and Marketing (`locales/`), every drill must pass this checklist:

1. **Programmatic Verification (`boardController.js`):** Every FEN is legally valid, castling/en-passant rights are accurate, `preFen + opponentMove === fen` for `reflex` drills, and **zero** `bestMoves` or `safeAlts` allow checkmate in 1.
2. **Calibrated Distractors:** Blunder explanations directly address the *most likely* <1400 mistake in that position (taking a poisoned pawn, missing a back-rank mate, or stalemating).
3. **Zero Engine Jargon:** Explanations use concrete board logic (*"Forks the King and Rook"*, *"Freezes the Knight to its King"*) — never raw engine scores.
4. **Schema Readiness:** Every drill spec delivers the exact fields required by `docs/specs/05-lessons-path.md`:
   - `id`, `module`, `lesson`, `type`, `track`, `eloBand`, `orientation`, `fen`
   - `bestMoves` / `safeAlts` / `dangerArrow` (or `preFen` + `opponentMove` + `targetSquare` for `reflex`)
   - Draft English copy for `title`, `prompt`, `hint`, `explain_best`, and `explain_blunder` (ready for Marketing to localize into `locales/en.json` and `locales/fr.json`).

---

## 5. Recommended Next Steps (V1.6+)

1. **Author Module 5 Middlegame Pack (`docs/curriculum/module-05-middlegame-plans.md`):** Build 8–10 verified positional & smart-trade drills (`1150–1400 Elo`) — the only module in the 5-module curriculum with no live drills yet.
2. **Expand Module 3 Tactical Motifs (`docs/curriculum/module-03-tactics-pack.md`):** Add Overworked Defender, Deflection, Pawn Fork, and Double Check drills so Module 3 covers all 4 lessons before its Boss Trial.
3. **Wire Module Progression into `TrainHub`:** Group the 28+ drills into this 5-module Acorn → Mighty Oak path so players see clear mastery progression from 400 to 1400+ Elo.
