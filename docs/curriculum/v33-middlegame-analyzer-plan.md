# ChessNuts V3.3 — Full-History Career Analyzer Diagnostic Rules & Blitz 5-Min Middlegame Strategy Lab

**Author:** Chess Pedagogy & Curriculum Consultant  
**Target Sprint:** V3.3 Sprint 20 (`CN-070` — PM / Dev / UI / Marketing Handoff Ready)  
**Target Audience:** `<1400 Elo` Blitz & Rapid players whose openings are already solid (`<15%` opening losses) but who freeze in the middlegame, castle late, blunder under clock pressure, and collapse in Move 33+ scrambles  
**Real-Player Baseline (`HK43M`, 121 Chess.com 5+0 Blitz games: `61W–7D–53L`, Blitz `613` [peak `671`], Rapid `901`):**
- **Opening (Moves 1–10):** Solid — only `3/53` losses (`5.6%`), `45s` average clock spent, `1/25` blunders (`London System` 35 games / `46%` win rate as White; `Caro-Kann` 38 games / `52–57%` win rate as Black).
- **Middlegame Cliff (Moves 11–32):** `22/25` blunders (**88%**) occur in moves 11–32; averages **95.2s** on moves 11–20 (`2.1×` opening spend) and **71.2s** on moves 21–30 searching for a plan, driving `26%` low-time losses (`<30s` left, `13/53` timeouts) and `25/53` losses in Move 33+ scrambles.
- **Castling Hygiene:** Average castle move is `11.3` (too late!) and `25%` of games (`30/118`) never castled (`53%` win rate castled vs `43%` uncastled — a `-10%` leak).
- **Blitz Tactical Blind Spots:** Missed instant Queen mates (`Qf6#`, `cxd8=Q#`) and forcing captures (`Qxa1+`, `Qxf7+`) under time trouble.

**Verification:** **100% programmatically verified** directly from this Markdown specification via `src/chess/boardController.js` (`6/6` standalone Blitz Middlegame drills + `4/4` multi-move Middlegame Plan studies, `0` illegal moves, `0` `bestMoves` or `safeAlts` allowing opponent mate-in-1, and `isCheckmate === true` verified on `mid_spot_queen_mate_blitz`).

---

## Section 1 — Automated Career Analyzer Diagnostic Rules (`src/integrations/careerAnalyzer.js`)

### 1.1 Rule Evaluation Contract (Dev Handoff)

`evaluateCoachDiagnostics(report)` inspects the aggregated metrics produced by `src/integrations/careerAnalyzer.js` and returns an ordered array of matched diagnostic cards sorted by severity (`high` → `medium` → `positive`), preserving the rule priority order below within each tier.

Each emitted diagnostic object follows this exact contract:
```js
{
  ruleId: string,           // e.g. 'middlegame_clock_freeze'
  severity: 'high' | 'medium' | 'positive',
  titleKey: `analyzer.advice.${ruleId}.title`,
  bodyKey: `analyzer.advice.${ruleId}.body`,
  actionKey: `analyzer.advice.${ruleId}.action`,
  targetType: 'course' | 'track',
  targetId: string,         // e.g. 'middlegame_lab' | 'blunder_radar' | 'capablanca_classics' | 'london_system'
  params: Record<string, string | number>, // interpolation values for i18n copy
}
```

### 1.2 The 6 Data-Driven Diagnostic Rules

| Priority | `ruleId` | Exact Trigger Threshold (with Minimum Sample Guard) | Severity | Recommended Target (`targetType` / `targetId`) | i18n Prefix |
| :-: | :--- | :--- | :---: | :--- | :--- |
| 1 | `middlegame_clock_freeze` | `clockBurn.gamesWithClocks >= 5` **AND** (`clockBurn.moves11to20AvgSec > 75` **OR** (`clockBurn.moves1to10AvgSec > 0` **AND** `clockBurn.moves11to20AvgSec > clockBurn.moves1to10AvgSec * 1.7`)) | `high` | `course` / `middlegame_lab` | `analyzer.advice.middlegame_clock_freeze.*` |
| 2 | `late_or_missed_castling` | `castling.eligibleGames >= 5` **AND** (`castling.castleRatePct < 80` **OR** (`castling.avgCastleMove !== null` **AND** `castling.avgCastleMove > 9.5`)) | `high` | `course` / `middlegame_lab` | `analyzer.advice.late_or_missed_castling.*` |
| 3 | `time_trouble_flagging` | `losses >= 5` **AND** (`timeTrouble.lowTimeLossPct >= 20` **OR** `timeoutLossPct >= 18`) | `high` | `track` / `blunder_radar` | `analyzer.advice.time_trouble_flagging.*` |
| 4 | `endgame_scramble_collapse` | `losses >= 5` **AND** `(lossPhase.endgame / losses) >= 0.35` *(endgame = moves `33+`)* | `medium` | `course` / `capablanca_classics` | `analyzer.advice.endgame_scramble_collapse.*` |
| 5 | `white_opening_conversion` | `topWhiteOpening !== null` **AND** `topWhiteOpening.games >= 5` **AND** `topWhiteOpening.winPct < 50` | `medium` | `course` / `topWhiteOpening.recommendedCourseId \|\| 'middlegame_lab'` | `analyzer.advice.white_opening_conversion.*` |
| 6 | `strong_opening_foundation` | `losses >= 5` **AND** `(lossPhase.opening / losses) < 0.15` *(opening = moves `1–10`)* | `positive` | `course` / `middlegame_lab` | `analyzer.advice.strong_opening_foundation.*` |

> **Baseline Sanity Check (`HK43M` 121-game Blitz 5+0 dataset):**
> 1. `middlegame_clock_freeze` → **FIRES (`high`)**: `95.2s > 75s` and `95.2 / 45.0 = 2.12× > 1.7×` → CTA: `middlegame_lab`.
> 2. `late_or_missed_castling` → **FIRES (`high`)**: `75% < 80%` and avg move `11.3 > 9.5` → CTA: `middlegame_lab`.
> 3. `time_trouble_flagging` → **FIRES (`high`)**: `26% >= 20%` low-time losses and `24.5% (13/53) >= 18%` timeouts → CTA: `blunder_radar`.
> 4. `endgame_scramble_collapse` → **FIRES (`medium`)**: `25/53 = 47.2% >= 35%` Move 33+ losses → CTA: `capablanca_classics`.
> 5. `white_opening_conversion` → **FIRES (`medium`)**: Top White opening `London System` (`35` games, `46% < 50%`) → CTA: `london_system`.
> 6. `strong_opening_foundation` → **FIRES (`positive`)**: `3/53 = 5.6% < 15%` Move 1–10 losses → CTA: `middlegame_lab`.

---

### 1.3 Bilingual Source Copy for Coach Advice (`locales/en.json` Handoff)

All copy follows Coach Squirrel ("Master Nutty") voice: energetic, practical, zero raw engine numbers, and clear next-step CTAs.

1. **`analyzer.advice.middlegame_clock_freeze`** (`severity: 'high'`, target: `middlegame_lab`)
   - **`title`:** `Middlegame Clock Freeze (Moves 11–20)`
   - **`body`:** `You spend an average of {midSec}s on moves 11–20 (vs {openSec}s in the opening). Your opening ends, your plan disappears, and the clock bleeds out! Memorize 3 automatic 5-second middlegame plans so you never freeze at move 12.`
   - **`action`:** `Train Blitz Middlegame Plans`
   - *Params:* `{ midSec, openSec }`

2. **`analyzer.advice.late_or_missed_castling`** (`severity: 'high'`, target: `middlegame_lab`)
   - **`title`:** `King Safety Leak: Castle Faster!`
   - **`body`:** `You only castle in {castleRate}% of games (average move {avgCastleMove}). Leaving your King in the center past move 9 invites cheap tactics and burns extra time defending! Make "Castle Before Move 9" an automatic reflex.`
   - **`action`:** `Fix King Safety & Plans`
   - *Params:* `{ castleRate, avgCastleMove }`

3. **`analyzer.advice.time_trouble_flagging`** (`severity: 'high'`, target: `blunder_radar`)
   - **`title`:** `Blitz Time Trouble & Flagging`
   - **`body`:** `{lowTimePct}% of your losses happen under 30 seconds (with {timeoutPct}% lost on time). Stop hunting for "perfect" moves in 5-minute Blitz—train instant 5-second Blunder Radar scans to play safe, forcing moves fast!`
   - **`action`:** `Run 5s Blunder Reflex`
   - *Params:* `{ lowTimePct, timeoutPct }`

4. **`analyzer.advice.endgame_scramble_collapse`** (`severity: 'medium'`, target: `capablanca_classics`)
   - **`title`:** `Move 33+ Endgame Scramble Leak`
   - **`body`:** `{endgameLossPct}% of your losses happen after move 32. When Queens come off and the clock ticks down, simple rules beat deep calculation: trade down when ahead, activate your King, and put Rooks behind passed pawns!`
   - **`action`:** `Master Capablanca Endgames`
   - *Params:* `{ endgameLossPct }`

5. **`analyzer.advice.white_opening_conversion`** (`severity: 'medium'`, target: `topWhiteOpening.recommendedCourseId || 'middlegame_lab'`)
   - **`title`:** `White Transition Leak ({openingName})`
   - **`body`:** `You reach playable positions in the {openingName} ({games} games), but your {winPct}% win rate shows you stall right after development. Drill the exact Move 10–15 attack plan so your White advantage turns into real wins!`
   - **`action`:** `Drill {openingName} Plans`
   - *Params:* `{ openingName, games, winPct }`

6. **`analyzer.advice.strong_opening_foundation`** (`severity: 'positive'`, target: `middlegame_lab`)
   - **`title`:** `Rock-Solid Opening Foundation!`
   - **`body`:** `Only {openingLossPct}% of your losses happen in moves 1–10—you are NOT losing in the opening! Stop wasting study time memorizing new Move-4 traps and put 80% of your energy into fast middlegame plans and C.C.T. tactics.`
   - **`action`:** `Focus 80% on Middlegames`
   - *Params:* `{ openingLossPct }`

---

### 1.4 The 3-Step Weekly Blitz 5-Min Training Routine (For Solid-Opening / Middlegame-Cliff Players)

Designed specifically for players who already survive moves 1–10 (`<15%` opening losses) and need to jump from `600 → 1000+` in 5+0 Blitz **without adding opening theory**:

| Step | Cadence & Time | ChessNuts Module | Exact Blitz Habit Built | Target Metric Shift |
| :-: | :--- | :--- | :--- | :--- |
| **Step 1: Zero-Freeze Plan Reps** | **Mon / Wed / Fri** (`6 min`) | **Blitz Middlegame Strategy Lab** (`middlegame_lab` — 4 studies + 6 drills) | Apply the **5-Second Blitz Plan Checklist** at Move 10: **(1)** Am I castled? **(2)** What is my worst piece? **(3)** Where is my signature pawn break (`Ne5+f4` in London / `...c5!` in Caro-Kann)? | Cut Moves 11–20 clock burn from `95s` → **`<60s`**; raise castling rate to **`85%+`** before Move 9. |
| **Step 2: 5-Second Tactical Reflexes** | **Daily Pre-Game** (`3 min`) | **90s Warmup** + **Blunder Radar (`blunder_radar`)** + **Mistake Review Queue** | Force a 1-second **C.C.T. scan (Checks → Captures → Threats)** before touching a piece so instant mates (`Qh7#`, `Qf6#`) and free captures never slip by under 60 seconds. | Cut Moves 11–32 blunders in half; drop low-time (`<30s`) losses below **`15%`**. |
| **Step 3: Zero-Panic Endgame Conversion** | **Tue / Thu / Sun** (`5 min`) | **Capablanca Classics** (`capablanca_classics`) + **1 Sparring Bot Game** (`750–1050 Elo`) | Practice the **Up-Material Blitz Formula**: trade Queens cleanly, activate your Rook to the open file/2nd rank, walk your King to the center, and convert with `30s+` left on the clock. | Cut Move 33+ scramble losses from `47%` → **`<30%`**. |

> **Coach Squirrel's Golden 80/20 Blitz Rule:** *"Your openings already pass the exam. Spend 0 minutes hunting new openings this week—spend 100% of your 10 minutes/day on Castling by Move 9, 5-second Middlegame Plans, and C.C.T. Reflexes!"*

---

## Section 2 — 6 Verified Blitz 5-Min Middlegame Strategy Drills (Part A — Exact `MVP_DRILLS` Schema)

> **Dev Note:** All 6 drills strictly match the `MVP_DRILLS` schema (`src/data/mvpDrills.js`) with `type: 'cct'`, `track: 'skills_lab'`, Elo `700–950` (`650–1150` band), expanding the drill pool from **48 → 54 drills**. Every drill teaches an **instant 5-second Blitz middlegame heuristic** (zero deep calculation required).  
> *Side distribution across the 10-item Blitz Middlegame Lab:* 6 standalone drills (`4 White + 2 Black` matching exact requested specs) + 4 multi-move studies (`2 White + 2 Black`) = **`6 White + 4 Black`**.

### Summary Table

| # | Drill ID | Type | Track | Elo | Side | 5-Second Blitz Heuristic | Best Move |
| :-: | :--- | :--- | :--- | :-: | :---: | :--- | :--- |
| 1 | `mid_london_ne5_plan` | `cct` | `skills_lab` | 800 | `white` | London Blueprint: Plant `Ne5!` instead of drifting | `f3e5` (`Ne5!`) |
| 2 | `mid_castle_before_attack` | `cct` | `skills_lab` | 700 | `white` | King Safety Hygiene: Castle (`O-O`) before attacking | `e1g1` (`O-O!`) |
| 3 | `mid_connect_rooks_open_file` | `cct` | `skills_lab` | 850 | `white` | "Worst Piece" Rule: Claim the open d-file with `Rad1!` | `a1d1` (`Rad1!`) |
| 4 | `mid_carokann_c5_break` | `cct` | `skills_lab` | 900 | `black` | Caro-Kann Counterattack: Smash `d4` with `...c5!` | `c6c5` (`...c5!`) |
| 5 | `mid_carokann_trade_bad_bishop` | `cct` | `skills_lab` | 950 | `black` | Kill White's Attack: Trade your bad bishop with `...Bb5!` | `d7b5` (`...Bb5!`) |
| 6 | `mid_spot_queen_mate_blitz` | `cct` | `skills_lab` | 750 | `white` | Blitz C.C.T. Killer Instinct: Spot instant `Qxh7#` (`isCheckmate === true`) | `e4h7` (`Qxh7#!`) |

---

### Drill Specifications & Copy (`drills.<id>.*`)

#### 1. `mid_london_ne5_plan`
- **Type:** `cct` | **Track:** `skills_lab` | **Elo:** `800` | **Orientation:** `white`
- **`fen`:** `r2q1rk1/pb3ppp/1pnbpn2/2pp4/3P4/2PBPNB1/PP1N1PPP/R2Q1RK1 w - - 2 10`
- **`bestMoves`:** `['f3e5']` | **`safeAlts`:** `['d1e2', 'f1e1']` | **`dangerArrow`:** `{ from: 'f3', to: 'e5' }`
- **Title:** `London Autopilot: Plant Ne5!`
- **Prompt:** `Move 10 in the London—DO NOT FREEZE on the clock! Your setup is finished, so drop your Knight onto the #1 London outpost square right now!`
- **Hint:** `Jump your f3 Knight straight to e5! Notice Black cannot even play Nxe5 because dxe5 would fork their d6 Bishop and f6 Knight!`
- **Explain Best:** `INSTANT PLAN! Ne5 claims a monster central outpost in 2 seconds flat, wakes up your kingside attack, and sets up f4 next!`
- **Explain Blunder:** `Never burn 30 seconds drifting in the London! When development is done, jump straight into the e5 outpost with Ne5!`

#### 2. `mid_castle_before_attack`
- **Type:** `cct` | **Track:** `skills_lab` | **Elo:** `700` | **Orientation:** `white`
- **`fen`:** `r1bqr1k1/pp3ppp/2nbpn2/3p4/3P4/2PB1NB1/PP1N1PPP/R2QK2R w KQ - 2 10`
- **`bestMoves`:** `['e1g1']` | **`safeAlts`:** `['d3e2']` | **`dangerArrow`:** `{ from: 'e1', to: 'g1' }`
- **Title:** `Castle First, Attack Second!`
- **Prompt:** `Black already castled and lined their Rook up on the e-file right at your King! Follow Blitz Rule #1 and get your King safe BEFORE launching an attack!`
- **Hint:** `Castle kingside right now (O-O)! Slide your e1 King to g1 to escape the e-file and connect your Rooks!`
- **Explain Best:** `TEXTBOOK KING SAFETY! Castling before move 10 saves you from e-file ambushes and brings your h1 Rook straight into the fight!`
- **Explain Blunder:** `Leaving your King on e1 across from Black's e8 Rook is pure danger! Tuck your King away with O-O before doing anything fancy!`

#### 3. `mid_connect_rooks_open_file`
- **Type:** `cct` | **Track:** `skills_lab` | **Elo:** `850` | **Orientation:** `white`
- **`fen`:** `r4rk1/pp2qppp/2n1bn2/2p1p1B1/2B1P3/2P2N2/PP2QPPP/R3R1K1 w - - 2 14`
- **`bestMoves`:** `['a1d1']` | **`safeAlts`:** `['c4e6', 'h2h3']` | **`dangerArrow`:** `{ from: 'a1', to: 'd1' }`
- **Title:** `Worst Piece Rule: Seize the d-File!`
- **Prompt:** `No immediate tactic? Use the 3-second Blitz shortcut: find your laziest piece and slide it onto the wide-open central file!`
- **Hint:** `Look at your sleeping a1 Rook! Swing it onto d1 (Rad1!) to claim the open d-file and connect both Rooks!`
- **Explain Best:** `ZERO HESITATION! Rad1 activates your worst piece in one click and takes control of the open d-file highway!`
- **Explain Blunder:** `When you don't know what to play in Blitz, wake up your worst piece! Your a1 Rook is snoozing—slide it to the open d-file with Rad1!`

#### 4. `mid_carokann_c5_break`
- **Type:** `cct` | **Track:** `skills_lab` | **Elo:** `900` | **Orientation:** `black`
- **`fen`:** `r2q1rk1/pp1nbppp/2p1p1n1/3pPb2/3P4/2P2N2/PP2BPPP/R1BQRNK1 b - - 4 10`
- **`bestMoves`:** `['c6c5']` | **`safeAlts`:** `['a8c8', 'f7f6']` | **`dangerArrow`:** `{ from: 'c6', to: 'c5' }`
- **Title:** `Caro-Kann Counterstrike: ...c5!`
- **Prompt:** `You're safely castled in the Caro-Kann, and White built a big c3–d4–e5 pawn wall. Don't shuffle passively—launch the #1 Caro-Kann pawn break!`
- **Hint:** `Push your c6 pawn to c5 (...c5!) to smash straight into the base of White's d4 pawn chain!`
- **Explain Best:** `BOOM! ...c5! is the heartbeat of every Caro-Kann middlegame—you attack d4, open the c-file for your Rook, and never get cramped!`
- **Explain Blunder:** `Never sit still against White's pawn chain! Strike d4 immediately with the signature Caro-Kann break ...c5!`

#### 5. `mid_carokann_trade_bad_bishop`
- **Type:** `cct` | **Track:** `skills_lab` | **Elo:** `950` | **Orientation:** `black`
- **`fen`:** `r2q1rk1/1p1bbppp/p3pn2/3p4/3P4/P1PBBN2/1PQ2PPP/R3R1K1 b - - 0 14`
- **`bestMoves`:** `['d7b5']` | **`safeAlts`:** `['a8c8', 'h7h6']` | **`dangerArrow`:** `{ from: 'd7', to: 'b5' }`
- **Title:** `Trade Your Bad Bishop Off!`
- **Prompt:** `White lined up a scary Qc2 + Bd3 battery aimed at your King, while your d7 Bishop is stuck behind your own pawns. Neutralize their attack in ONE smart move!`
- **Hint:** `Slide your trapped d7 Bishop to b5 (...Bb5!)—protected by your a6 pawn, it forces off White's dangerous d3 Bishop!`
- **Explain Best:** `GRANDMASTER STRATEGY! ...Bb5! swaps your worst piece for White's #1 attacking Bishop AND opens the a-file for your Rook after Bxb5 axb5!`
- **Explain Blunder:** `Don't let White build a kingside attack while your d7 Bishop rots! Play ...Bb5! to trade off White's dangerous d3 Bishop cleanly!`

#### 6. `mid_spot_queen_mate_blitz`
- **Type:** `cct` | **Track:** `skills_lab` | **Elo:** `750` | **Orientation:** `white`
- **`fen`:** `r4rk1/ppq1bppp/2n1p3/2pn4/3PQ3/2PB1N2/PP3PPP/R1B2RK1 w - - 0 14`
- **`bestMoves`:** `['e4h7']` | **`safeAlts`:** `[]` | **`dangerArrow`:** `{ from: 'e4', to: 'h7' }`
- **Title:** `Blitz Killer Instinct: Checks First!`
- **Prompt:** `10 seconds on the clock! Black's c5 and b7 pawns look free, BUT stop and scan your CHECKS first—Black's Knight just abandoned their King!`
- **Hint:** `Ignore the hanging pawns! Your d3 Bishop and e4 Queen form a deadly battery—smash h7 with Qxh7# for INSTANT CHECKMATE!`
- **Explain Best:** `CHECKMATE ON THE SPOT! Qxh7# ends the game immediately—that's why C.C.T. (Checks BEFORE Captures) wins hundreds of Blitz Elo!`
- **Explain Blunder:** `Tunnel vision alert! Never grab a random pawn when you have checkmate in 1—your d3 Bishop guards h7, so Qxh7# wins right now!`

---

## Section 3 — 4 Verified Multi-Move Middlegame Plan Studies (Part B — Exact `openingLineRunner.js` Schema for `src/data/middlegamePack.js`)

> **Dev Note:** All 4 studies follow the exact `openingLineRunner.js` / `tacticsPack.js` / `capablancaStudies.js` course schema (`id: 'middlegame_lab'`, 2 Chapters × 2 Studies = 4 multi-move studies, **5 player moves each = 20 verified interactive steps**), with per-line `orientation` (`white` in Ch.1, `black` in Ch.2), `nameKey`, `summaryKey`, `startFen`, and `steps[]`. Zero runner changes needed!

### Course Metadata (`src/data/middlegamePack.js`)
- **`id`:** `'middlegame_lab'`
- **`side`:** `'white'` *(per-line `orientation` overrides to `'black'` for Chapter 2 studies)*
- **`tier`:** `'under_1000'`
- **`eco`:** `'MG'`
- **`eloRange`:** `'650–1200'`
- **`titleKey`:** `'middlegame_pack.course.title'` → `Blitz Middlegame Strategy Lab`
- **`taglineKey`:** `'middlegame_pack.course.tagline'` → `Never freeze at Move 12 again—4 autopilot 5-move middlegame blueprints!`
- **Chapters:**
  - `1`: `'middlegame_pack.course.chapter_1'` → `Chapter 1: London & White Middlegame Plans`
  - `2`: `'middlegame_pack.course.chapter_2'` → `Chapter 2: Caro-Kann & Black Middlegame Plans`
- **i18n Step Key Pattern:** `middlegame_pack.studies.<studyKey>.{name, summary, stepN.{prompt, hint, best, blunder}}`

### Summary Table

| # | Study ID | `studyKey` | Chapter | Orientation | Player Moves | 5-Move Blitz Blueprint |
| :-: | :--- | :--- | :-: | :---: | :-: | :--- |
| 1 | `mid_study_london_plan` | `london_plan` | 1 | `white` | 5 | `Ne5!` → `f4!` → `Bc2!` → `Bh4!` → `Rf3!` (London Kingside Storm) |
| 2 | `mid_study_center_break` | `center_break` | 1 | `white` | 5 | `O-O!` → `Re1!` → `Qd2!` → `Re2!` → `Rae1!` (Castle & Double Rooks) |
| 3 | `mid_study_carokann_plan` | `carokann_plan` | 2 | `black` | 5 | `...c5!` → `...Bg4!` → `...Bxf3!` → `...cxd4!` → `...Rc8!` (Caro-Kann Counterattack) |
| 4 | `mid_study_blitz_simplify` | `blitz_simplify` | 2 | `black` | 5 | `...Qxd4!` → `...Re2!` → `...Rd2!` → `...Rxd4!` → `...Kf8!` (Zero-Panic Conversion) |

---

### Chapter 1: London & White Middlegame Plans

#### Study 1: `mid_study_london_plan` (**5 Player Moves**, `orientation: 'white'`, Chapter 1)
- **`studyKey`:** `london_plan`
- **Name:** `The 5-Move London Attack Blueprint`
- **Summary:** `Zero clock-freeze at Move 12! Execute the exact London middlegame autopilot—plant Ne5, cement it with f4, keep your Bishop aimed at h7, and launch the signature Rf3 Rook lift!`
- **`startFen`:** `r2q1rk1/pb3ppp/1pnbpn2/2pp4/3P4/2PBPNB1/PP1N1PPP/R2Q1RK1 w - - 2 10`

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `player` | `['f3e5']` | `['d1e2']` | **Prompt:** `Step 1 of the London Blueprint! Development is done—jump your Knight into the powerhouse central outpost right now!` <br>**Hint:** `Play Ne5! It claims the center, threatens the kingside, and Black cannot capture with Nxe5 because dxe5 forks d6 and f6!` <br>**Best:** `BOOM! Ne5! is the #1 London middlegame move—play it in 2 seconds flat every time!` <br>**Blunder:** `Don't stall on Move 10! Jump straight onto the dream London outpost with Ne5!` |
| 2 | `opponent` | `d8c7` | — | *(Auto-played: `10...Qc7` — Black adds pressure on e5)* |
| 3 | `player` | `['f2f4']` | `['d2f3']` | **Prompt:** `Step 2: Black eyes your e5 Knight! Cement it with concrete AND open the f-file for your Rook in one crisp pawn push!` <br>**Hint:** `Push f4! Your e5 Knight becomes an unshakable monster and your f1 Rook wakes up!` <br>**Best:** `SOLID GOLD! f4 locks in your e5 Knight and starts the London kingside avalanche!` <br>**Blunder:** `Never retreat your e5 Knight when you can supercharge it! Back it up with f4!` |
| 4 | `opponent` | `c5c4` | — | *(Auto-played: `11...c4` — Black kicks the d3 Bishop on the queenside)* |
| 5 | `player` | `['d3c2']` | `['d3e2']` | **Prompt:** `Step 3: Black pushed c4 to kick your light-squared Bishop. Retreat it to the exact square that keeps laser focus on Black's h7 King!` <br>**Hint:** `Tuck your Bishop back to c2 (Bc2!)—it stays on the deadly b1–h7 diagonal!` <br>**Best:** `CLEAN! Bc2 dodges the pawn while keeping your sniper locked straight onto h7!` <br>**Blunder:** `Save your Bishop without abandoning the attack! Slide back to c2 to keep aiming at h7!` |
| 6 | `opponent` | `b6b5` | — | *(Auto-played: `12...b5` — Black wastes time pushing queenside pawns)* |
| 7 | `player` | `['g3h4']` | `['d1f3']` | **Prompt:** `Step 4: Black's f6 Knight is the ONLY defender guarding h7. Swing your dark-squared Bishop out to pressure it immediately!` <br>**Hint:** `Play Bh4! It attacks Black's f6 defender and clears the g-file/3rd rank for your heavy pieces!` <br>**Best:** `RELENTLESS! Bh4 puts Black's f6 defender under fire and sets up a crushing kingside raid!` <br>**Blunder:** `Target the defender of Black's King! Slide your g3 Bishop to h4 to pressure f6!` |
| 8 | `opponent` | `d6e7` | — | *(Auto-played: `13...Be7` — Black retreats passively to guard f6)* |
| 9 | `player` | `['f1f3']` | `['d1f3']` | **Prompt:** `Step 5 — The Signature London Rook Lift! Your f-file is open—lift your Rook to the 3rd rank so it can swing straight to h3 next!` <br>**Hint:** `Lift your f1 Rook to f3 (Rf3!)—next move Rh3 turns your kingside attack into a Blitz knockout!` <br>**Best:** `LONDON MASTERCLASS! Ne5 → f4 → Bc2 → Bh4 → Rf3! Five automatic moves, zero clock freeze, unstoppable kingside attack!` <br>**Blunder:** `Use the open f-file you just created! Lift your Rook to f3 (Rf3!) to swing into the attack on h3!` |

---

#### Study 2: `mid_study_center_break` (**5 Player Moves**, `orientation: 'white'`, Chapter 1)
- **`studyKey`:** `center_break`
- **Name:** `Castle, Connect & Double Rooks`
- **Summary:** `Turn any open-center middlegame into Blitz autopilot: castle early, seize the open e-file, connect your Rooks, and double them up to dominate the board!`
- **`startFen`:** `r1bq1rk1/p1p1bppp/5n2/3p2B1/8/2NB4/PPP2PPP/R2QK2R w KQ - 2 10`

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `player` | `['e1g1']` | `[]` | **Prompt:** `Step 1: The e-file is wide open and Black already castled! Fix your King safety right now before doing anything else!` <br>**Hint:** `Castle kingside (O-O!)—get your King off the open e-file and bring your h1 Rook to life!` <br>**Best:** `SPEEDY SAFETY! O-O tucks your King behind three healthy pawns and readies Re1!` <br>**Blunder:** `Never leave your King sitting on an open central file! Castle immediately with O-O!` |
| 2 | `opponent` | `c7c6` | — | *(Auto-played: `10...c6` — Black reinforces the d5 pawn)* |
| 3 | `player` | `['f1e1']` | `['d1d2']` | **Prompt:** `Step 2: Rooks belong on open files! Seize the open e-file with your Rook and put instant pressure on Black's e7 Bishop!` <br>**Hint:** `Slide your f1 Rook to e1 (Re1!) to own the only open central highway!` <br>**Best:** `TEXTBOOK! Re1 grabs the open e-file in one second—now Black's pieces feel the squeeze!` <br>**Blunder:** `Spot the wide-open e-file! Put your Rook on it right now with Re1!` |
| 4 | `opponent` | `c8e6` | — | *(Auto-played: `11...Be6` — Black develops to shield the e-file)* |
| 5 | `player` | `['d1d2']` | `['d1f3']` | **Prompt:** `Step 3: Connect your Rooks! Step your Queen gently off the back rank so your a1 Rook can join the central party!` <br>**Hint:** `Play Qd2! It safely connects both Rooks, backs up your g5 Bishop, and avoids any ...Bg4 forks!` <br>**Best:** `SMOOTH! Qd2 connects your Rooks cleanly without walking into a single trick!` <br>**Blunder:** `Your a1 Rook is still trapped in the corner! Step your Queen to d2 (Qd2!) to connect your Rooks!` |
| 6 | `opponent` | `d8d7` | — | *(Auto-played: `12...Qd7` — Black also connects their Rooks)* |
| 7 | `player` | `['e1e2']` | `['a1d1']` | **Prompt:** `Step 4: One Rook on an open file is good—TWO Rooks are unstoppable! Lift your e1 Rook one square up to clear e1 for its twin!` <br>**Hint:** `Play Re2! You make room on e1 so your a1 Rook can slide right behind it next move!` <br>**Best:** `PRO-LEVEL PLAN! Re2 sets up the famous doubled-Rook battery on the open e-file!` <br>**Blunder:** `Think in batteries! Lift your Rook to e2 (Re2!) so both Rooks can stack on the e-file!` |
| 8 | `opponent` | `f8e8` | — | *(Auto-played: `13...Rfe8` — Black tries to contest the e-file)* |
| 9 | `player` | `['a1e1']` | `[]` | **Prompt:** `Step 5: Complete the battery! Bring your last sleeping piece onto the open e-file and own the center!` <br>**Hint:** `Slide your a1 Rook straight to e1 (Rae1!) to double Rooks on the open file!` <br>**Best:** `COMPLETE DOMINATION! O-O → Re1 → Qd2 → Re2 → Rae1! Every single piece is active and you didn't waste 5 seconds thinking!` <br>**Blunder:** `Finish the double-Rook battery! Bring your last Rook into the game with Rae1!` |

---

### Chapter 2: Caro-Kann & Black Middlegame Plans

#### Study 3: `mid_study_carokann_plan` (**5 Player Moves**, `orientation: 'black'`, Chapter 2)
- **`studyKey`:** `carokann_plan`
- **Name:** `The 5-Move Caro-Kann Counterattack`
- **Summary:** `Never play passive Caro-Kann middlegames! Launch ...c5 to crack White's d4 chain, trade off the defender of d4, rip open the c-file, and invade with ...Rc8!`
- **`startFen`:** `r2q1rk1/pp1nbppp/2p1p1n1/3pPb2/3P4/2P2N2/PP2BPPP/R1BQRNK1 b - - 4 10`

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `player` | `['c6c5']` | `['a8c8']` | **Prompt:** `Step 1 of the Caro-Kann Blueprint! You're castled and solid—now attack the base of White's d4–e5 pawn chain right away!` <br>**Hint:** `Push ...c5! Every strong Caro-Kann player plays ...c5 to challenge White's center!` <br>**Best:** `BULLSEYE! ...c5! immediately pressures d4 and opens doors for your entire queenside!` <br>**Blunder:** `Don't drift passively in the Caro-Kann! Strike White's d4 pawn chain with ...c5!` |
| 2 | `opponent` | `f1g3` | — | *(Auto-played: `11.Ng3` — White attacks your f5 Bishop!)* |
| 3 | `player` | `['f5g4']` | `['f5e4']` | **Prompt:** `Step 2 — Blunder Radar! White's Knight just attacked your f5 Bishop! Save it actively by pinning/pressuring the Knight guarding d4!` <br>**Hint:** `Slide your f5 Bishop to g4 (...Bg4!)—safe from the g3 Knight and aiming straight at White's f3 Knight!` <br>**Best:** `SHARP! ...Bg4 saves your Bishop AND targets White's f3 Knight—the key defender of d4!` <br>**Blunder:** `Watch out—White's g3 Knight is attacking your f5 Bishop! Save it actively with ...Bg4!` |
| 4 | `opponent` | `h2h3` | — | *(Auto-played: `12.h3` — White kicks your g4 Bishop)* |
| 5 | `player` | `['g4f3']` | `[]` | **Prompt:** `Step 3: White kicked your Bishop! Trade it off cleanly to eliminate the Knight defending White's d4 center!` <br>**Hint:** `Capture on f3 (...Bxf3!)—removing White's central defender in one clean swap!` <br>**Best:** `CLEAN TRADE! ...Bxf3 removes the Knight guarding d4 and gives your pieces tons of breathing room!` <br>**Blunder:** `Don't retreat passively when you can destroy White's d4 defender! Capture with ...Bxf3!` |
| 6 | `opponent` | `e2f3` | — | *(Auto-played: `13.Bxf3` — White recaptures with the Bishop)* |
| 7 | `player` | `['c5d4']` | `['a8c8']` | **Prompt:** `Step 4: Time to open the highway! Capture on d4 to crack open the c-file for your sleeping a8 Rook!` <br>**Hint:** `Take White's d4 pawn (...cxd4!) so the c-file opens wide for your Rook!` <br>**Best:** `CRACKED OPEN! ...cxd4 creates a crystal-clear open c-file straight into White's camp!` <br>**Blunder:** `Follow through on your ...c5 break! Capture ...cxd4 to rip open the c-file!` |
| 8 | `opponent` | `c3d4` | — | *(Auto-played: `14.cxd4` — White recaptures on d4)* |
| 9 | `player` | `['a8c8']` | `['d8b6']` | **Prompt:** `Step 5: Claim your prize! Bring your sleeping a8 Rook straight onto the brand-new open c-file!` <br>**Hint:** `Slide your a8 Rook to c8 (...Rc8!) to dominate the open c-file!` <br>**Best:** `CARO-KANN PERFECTION! ...c5 → ...Bg4 → ...Bxf3 → ...cxd4 → ...Rc8! Fast, logical, zero clock panic!` <br>**Blunder:** `Put your Rook on the open highway you just built! Activate it with ...Rc8!` |

---

#### Study 4: `mid_study_blitz_simplify` (**5 Player Moves**, `orientation: 'black'`, Chapter 2)
- **`studyKey`:** `blitz_simplify`
- **Name:** `Up a Piece in Blitz: Zero-Panic Conversion`
- **Summary:** `When you're ahead in Blitz, stop playing fancy! Trade Queens immediately to kill all enemy counterplay, invade the 2nd rank, scoop weak pawns, and walk your King in!`
- **`startFen`:** `4r1k1/pp3pp1/1qp2n1p/8/3Q4/2P5/PP3PPP/5RK1 b - - 0 26`

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `player` | `['b6d4']` | `[]` | **Prompt:** `Step 1: You're up a FULL KNIGHT with under a minute on the clock! Follow the #1 Blitz conversion rule—kill ALL of White's counterplay right now!` <br>**Hint:** `Trade Queens immediately with ...Qxd4! No enemy Queen means zero surprise checkmates!` <br>**Best:** `ICE IN YOUR VEINS! ...Qxd4 wipes White's Queen off the board—your extra Knight is now an effortless win!` <br>**Blunder:** `Never keep Queens on the board when you're up a full piece in Blitz! Trade them right now with ...Qxd4!` |
| 2 | `opponent` | `c3d4` | — | *(Auto-played: `27.cxd4` — White recaptures, leaving an isolated d4 pawn)* |
| 3 | `player` | `['e8e2']` | `['e8d8']` | **Prompt:** `Step 2: Queens are gone! Activate your Rook immediately—drop it onto the 2nd rank to attack White's b2 pawn and tie White down!` <br>**Hint:** `Zoom your e8 Rook down to e2 (...Re2!)—pigs on the 2nd rank win Blitz endgames on autopilot!` <br>**Best:** `TEXTBOOK! ...Re2 invades the 2nd rank and forces White's Rook into miserable defense!` <br>**Blunder:** `Put your Rook to work on the open file! Invade White's 2nd rank with ...Re2!` |
| 4 | `opponent` | `f1b1` | — | *(Auto-played: `28.Rb1` — White passively defends b2)* |
| 5 | `player` | `['e2d2']` | `['f6d5']` | **Prompt:** `Step 3: White's Rook is glued to b2—now swing your active Rook sideways to attack White's weak, undefended d4 pawn!` <br>**Hint:** `Slide your Rook one square left to d2 (...Rd2!) to target the isolated d4 pawn!` <br>**Best:** `SURGICAL! ...Rd2 attacks the helpless d4 pawn while White's Rook is stuck babysitting b2!` <br>**Blunder:** `Pick on White's weakest target! Slide to d2 (...Rd2!) to attack the isolated d4 pawn!` |
| 6 | `opponent` | `g1f1` | — | *(Auto-played: `29.Kf1` — White's King finally starts moving)* |
| 7 | `player` | `['d2d4']` | `[]` | **Prompt:** `Step 4: Cash in cleanly! Scoop up the undefended d4 pawn with zero risk!` <br>**Hint:** `Capture on d4 (...Rxd4!)—a completely free central pawn!` <br>**Best:** `CLEAN HARVEST! ...Rxd4 puts you up a Knight AND a pawn with zero counterplay for White!` <br>**Blunder:** `Don't ignore free material! Scoop the undefended d4 pawn with ...Rxd4!` |
| 8 | `opponent` | `f1e2` | — | *(Auto-played: `30.Ke2` — White brings their King closer)* |
| 9 | `player` | `['g8f8']` | `['f6d5', 'd4d7']` | **Prompt:** `Step 5 — Endgame Golden Rule: Activate your King! Step off the back rank toward the center so your King helps escort your pawns home!` <br>**Hint:** `Step your King toward the center with ...Kf8! Your King is a fighter in the endgame!` <br>**Best:** `ZERO-PANIC CONVERSION! ...Qxd4 → ...Re2 → ...Rd2 → ...Rxd4 → ...Kf8! That's how you stop losing Move 33+ Blitz scrambles forever!` <br>**Blunder:** `Don't leave your King snoozing in the corner during the endgame! Walk it toward the center with ...Kf8!` |
