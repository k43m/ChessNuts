# ChessNuts V2.0 — The Italian Game & Slav Defense 5-Chapter Mastery Courses (+14 Verified Lines)

**Author:** Chess Pedagogy & Curriculum Consultant  
**Target Sprint:** V2.0 Sprint 16 (`CN-057` — Wave 3A, PM Handoff Ready)  
**Opening IDs:**
- `italian_starter` (`under_1000`, `white`, `600–1000`, ECO `C50`)
- `queens_gambit_slav` (`1000_to_1400`, `black`, `1000–1400`, ECO `D10`)  
**Verification:** **100% programmatically verified** via `src/chess/boardController.js` (`14/14` new lines, `70/70` new player steps, `0` illegal moves, `0` `bestMoves`/`safeAlts` allowing checkmate in 1)  
**Total Courses After V2.0:** **5 Chapters / 10 Lines / 51 Interactive Player Moves EACH** *(3 existing live lines preserved per opening with zero breaking ID changes + 7 brand-new 5-move lines each)*

---

# Part I — The Italian Game (`italian_starter`, White, `<1000`, ECO `C50`)

## 1. Full 5-Chapter Architecture (`getOpeningCourse('italian_starter')`)

> **Dev Note:** Preserve ALL 3 existing line IDs (`italian_castle_safe`, `italian_punish_damiano`, `italian_vs_early_qh4`) so zero saved user mastery is lost! Map the 10 lines across 5 chapters (`openings.course.chapters.italian_ch1..5`, 2 studies per chapter) in `src/data/openingLibrary.js`.

| Chapter | Chapter Title (`openings.course.chapters.italian_ch*`) | Line A (Study 1) | Line B (Study 2) | Core Mastery Goal |
| :-: | :--- | :--- | :--- | :--- |
| **Ch. 1** | `Ch. 1: Classical Italian & the d4! Strike` | `italian_castle_safe` *(live — 6m)* | `italian_giuoco_d4_break` *(NEW — 5m)* | Castle fast with Golden Principles, then unleash the classic Giuoco Piano `c3` + `d4!` central blast vs `...Bc5` |
| **Ch. 2** | `Ch. 2: The Two Knights (3...Nf6)` | `italian_two_knights_d3` *(NEW — 5m)* | `italian_fried_liver_intro` *(NEW — 5m)* | Master BOTH weapons against `3...Nf6`: rock-solid `4.d3` club setup AND the sharp `4.Ng5 d5 5.exd5 Na5 6.Bb5+!` attack |
| **Ch. 3** | `Ch. 3: Punishing Early Traps & Queen Raids` | `italian_punish_damiano` *(live — 5m)* | `italian_vs_early_qh4` *(live — 5m)* | Demolish the Damiano (`2...f6??`) with `Nxe5!` and neutralize greedy `2...Qh4` Scholar's attempts calmly |
| **Ch. 4** | `Ch. 4: Crushing Passive Defenses (2...d6 & 3...Be7)` | `italian_vs_philidor_d6` *(NEW — 5m)* | `italian_vs_hungarian_be7` *(NEW — 5m)* | Punish cramped Philidor (`2...d6`) and Hungarian (`3...Be7`) setups by ripping open the center with `d4!` |
| **Ch. 5** | `Ch. 5: Italian Plans & Endgames` | `italian_knight_maneuver` *(NEW — 5m)* | `italian_endgame_f5_target` *(NEW — 5m)* | Execute the legendary `Nbd2-f1-g3` kingside tour & convert a Capablanca-style Italian endgame via the `f5` target |

---

## 2. The 7 Brand-New Verified Italian Lines (`italian_starter`, White)

---

### Ch. 1 (Line 1.2): `italian_giuoco_d4_break` (**5 Player Moves**)
- **Name (`openings.lines.italian_giuoco_d4_break.name`):** `The Giuoco Piano c3 + d4! Center Strike`
- **`startFen`:** `r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3` *(after `1.e4 e5 2.Nf3 Nc6 3.Bc4`)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `opponent` | `f8c5` | — | *(Auto-played: `3...Bc5` — Black mirrors your Italian Bishop!)* |
| 2 | `player` | `['c2c3']` | `['d2d3', 'e1g1']` | **Prompt:** `Black copied your Bishop with Bc5! Don't play timidly—prepare to smash the center open with d4 by pushing c3 first.` <br>**Hint:** `Push your c-pawn one square to c3 to back up d4!` <br>**Best:** `Textbook Giuoco Piano! c3 prepares a massive d4 center strike AND gives your c4 Bishop an escape tunnel!` <br>**Blunder:** `Build your central battering ram first—push c3 to support d4!` |
| 3 | `opponent` | `g8f6` | — | *(Auto-played: `4...Nf6` — developing and eyeing e4!)* |
| 4 | `player` | `['d2d4']` | `['d2d3', 'e1g1']` | **Prompt:** `LAUNCH IT! Black's Bishop is sitting right on c5—blast the center open with d4! attacking BOTH e5 and their Bishop!` <br>**Hint:** `Push your d-pawn two squares to d4!` <br>**Best:** `BOOM! d4! hits Black's c5 Bishop with tempo and forces them to give up the center!` <br>**Blunder:** `You played c3 for a reason—strike the center right now with d4!` |
| 5 | `opponent` | `e5d4` | — | *(Auto-played: `5...exd4` — Black captures in the center)* |
| 6 | `player` | `['c3d4']` | `['e4e5']` | **Prompt:** `Recapture with your c-pawn to build a monster side-by-side center AND kick Black's c5 Bishop!` <br>**Hint:** `Take back on d4 with your c3 pawn!` <br>**Best:** `DREAM CENTER! Pawns on d4 and e4, and Black's Bishop has to run for its life!` <br>**Blunder:** `Recapture on d4 with your c-pawn—claim the full center with tempo!` |
| 7 | `opponent` | `c5b4` | — | *(Auto-played: `6...Bb4+` — desperate check to slow you down!)* |
| 8 | `player` | `['c1d2']` | `['b1c3', 'b1d2']` | **Prompt:** `Black threw in a check with Bb4+. Block cleanly with your dark-squared Bishop so you keep your Knight flexible and trade off their active piece!` <br>**Hint:** `Slide your c1 Bishop to d2 to block the check!` <br>**Best:** `Calm and clinical! Bd2 blocks the check and challenges Black's only developed Bishop!` <br>**Blunder:** `Stay legal and keep your center protected—block the check cleanly with Bd2!` |
| 9 | `opponent` | `b4d2` | — | *(Auto-played: `7...Bxd2+` — trading Bishops)* |
| 10 | `player` | `['b1d2']` | `['d1d2']` | **Prompt:** `Recapture with your Knight! Developing your b1 Knight with tempo keeps your Queen safe and guards e4 rock-solidly.` <br>**Hint:** `Take back on d2 with your b1 Knight!` <br>**Best:** `Giuoco Piano mastered! Huge d4+e4 center, fast development, and O-O is ready next!` <br>**Blunder:** `Recapture on d2 with your b1 Knight—free development while guarding e4!` |

---

### Ch. 2 (Line 2.1): `italian_two_knights_d3` (**5 Player Moves**)
- **Name (`openings.lines.italian_two_knights_d3.name`):** `Calm 4.d3 vs the Two Knights (3...Nf6)`
- **`startFen`:** `r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3` *(after `1.e4 e5 2.Nf3 Nc6 3.Bc4`)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `opponent` | `g8f6` | — | *(Auto-played: `3...Nf6` — Two Knights Defense attacking your e4 pawn!)* |
| 2 | `player` | `['d2d3']` | `['f3g5', 'b1c3']` | **Prompt:** `Black attacked your e4 pawn with Nf6! Skip the wild traps—guard e4 calmly with d3 and open your c1 Bishop.` <br>**Hint:** `Push your d-pawn one square to d3!` <br>**Best:** `Zero-stress club chess! d3 defends e4 solidly and keeps every piece under control.` <br>**Blunder:** `Don't hang your e4 pawn! Defend it cleanly and develop smoothly with d3!` |
| 3 | `opponent` | `f8c5` | — | *(Auto-played: `4...Bc5`)* |
| 4 | `player` | `['c2c3']` | `['e1g1', 'b1c3']` | **Prompt:** `Build your Italian fortress! Push c3 to support a future d4 push and create a safe retreat square for your c4 Bishop.` <br>**Hint:** `Push your c-pawn one square to c3!` <br>**Best:** `Pro habit! c3 prepares d4 and guarantees your Italian Bishop never gets trapped by ...Na5.` <br>**Blunder:** `Support your center and open the b3 escape square—push c3!` |
| 5 | `opponent` | `d7d6` | — | *(Auto-played: `5...d6`)* |
| 6 | `player` | `['e1g1']` | `['b1d2', 'c4b3']` | **Prompt:** `Your kingside is wide open! Follow Golden Principle #1 and castle your King to safety right now.` <br>**Hint:** `Castle kingside with O-O!` <br>**Best:** `King tucked away safe and sound—now your f1 Rook is ready to join the center!` <br>**Blunder:** `Never leave your King in the center when you can castle—play O-O!` |
| 7 | `opponent` | `e8g8` | — | *(Auto-played: `6...O-O`)* |
| 8 | `player` | `['f1e1']` | `['b1d2', 'h2h3']` | **Prompt:** `Overprotect your e4 pawn and clear the f1 square for a future Knight maneuver—slide your Rook to the e-file!` <br>**Hint:** `Move your f1 Rook one square to e1!` <br>**Best:** `Grandmaster polish! Re1 guards e4 like concrete and opens the famous Nbd2-f1-g3 highway!` <br>**Blunder:** `Bring your Rook to the center file—play Re1!` |
| 9 | `opponent` | `a7a6` | — | *(Auto-played: `7...a6` — preparing ...b5 or ...Ba7)* |
| 10 | `player` | `['c4b3']` | `['b1d2', 'a2a4']` | **Prompt:** `Black played a6 eyeing ...Na5 to hunt your prized Italian Bishop. Tuck it safely back to b3 before they even get the chance!` <br>**Hint:** `Retreat your c4 Bishop one square to b3!` <br>**Best:** `Two Knights neutralized! Your Bishop stays razor-sharp on the a2-g8 diagonal and your setup is rock-solid!` <br>**Blunder:** `Protect your Italian Bishop from ...Na5—tuck it smoothly back to b3!` |

---

### Ch. 2 (Line 2.2): `italian_fried_liver_intro` (**5 Player Moves**)
- **Name (`openings.lines.italian_fried_liver_intro.name`):** `The 4.Ng5 Fried Liver Attack (6.Bb5+!)`
- **`startFen`:** `r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3` *(after `1.e4 e5 2.Nf3 Nc6 3.Bc4`)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `opponent` | `g8f6` | — | *(Auto-played: `3...Nf6` — Two Knights Defense!)* |
| 2 | `player` | `['f3g5']` | `['d2d3', 'd2d4']` | **Prompt:** `Time to turn up the heat! Jump your Knight to g5 to team up with your c4 Bishop and double-attack Black's weak f7 pawn!` <br>**Hint:** `Leap your f3 Knight straight into g5!` <br>**Best:** `SPICY! Ng5 threatens Nxf7 forking Black's Queen and Rook—Black MUST know the exact defense!` <br>**Blunder:** `Go straight for Black's Achilles heel on f7—jump your Knight to g5!` |
| 3 | `opponent` | `d7d5` | — | *(Auto-played: `4...d5` — Black blocks your Bishop's diagonal!)* |
| 4 | `player` | `['e4d5']` | `[]` | **Prompt:** `Black threw their d-pawn in the way to block your Bishop. Grab that pawn immediately!` <br>**Hint:** `Capture on d5 with your e4 pawn!` <br>**Best:** `Snatched! If Black plays 5...Nxd5?? next, you get the famous Nxf7 Fried Liver sacrifice—let's see if they know the real reply!` <br>**Blunder:** `Don't let Black take on e4 or c4—capture their d5 pawn right now with exd5!` |
| 5 | `opponent` | `c6a5` | — | *(Auto-played: `5...Na5` — the real defense! Attacking your c4 Bishop!)* |
| 6 | `player` | `['c4b5']` | `['d2d3']` | **Prompt:** `Black dodged the trap with Na5, attacking your c4 Bishop! Save your Bishop WITH CHECK by firing it into b5!` <br>**Hint:** `Deliver check by sliding your c4 Bishop to b5!` <br>**Best:** `ICE COLD! Bb5+ saves your Bishop with tempo and forces Black to weaken their queenside!` <br>**Blunder:** `Don't lose your c4 Bishop to Nxc4! Save it with check using Bb5+!` |
| 7 | `opponent` | `c7c6` | — | *(Auto-played: `6...c6` — blocking the check and attacking your Bishop!)* |
| 8 | `player` | `['d5c6']` | `[]` | **Prompt:** `Black blocked with c6 trying to deflect you. Keep your extra pawn and shatter their queenside by taking on c6!` <br>**Hint:** `Capture the c6 pawn with your d5 pawn!` <br>**Best:** `CRUSHING! dxc6 wrecks Black's pawn structure and leaves you up a clean pawn!` <br>**Blunder:** `Don't drop your d5 pawn for nothing—capture on c6 immediately with dxc6!` |
| 9 | `opponent` | `b7c6` | — | *(Auto-played: `7...bxc6` — attacking your b5 Bishop!)* |
| 10 | `player` | `['b5e2']` | `['b5d3', 'd1f3']` | **Prompt:** `Your b5 Bishop is under attack! Tuck it safely home to e2—you are up a clean pawn with a rock-solid position!` <br>**Hint:** `Retreat your b5 Bishop safely to e2!` <br>**Best:** `Fried Liver theory nailed! You're up a healthy pawn, your King castles next, and Black's pawns are shattered!` <br>**Blunder:** `Save your b5 Bishop right now—retreat cleanly to e2!` |

---

### Ch. 4 (Line 4.1): `italian_vs_philidor_d6` (**5 Player Moves**)
- **Name (`openings.lines.italian_vs_philidor_d6.name`):** `Crushing the Philidor (2...d6) with 3.d4!`
- **`startFen`:** `rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2` *(after `1.e4 e5 2.Nf3`)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `opponent` | `d7d6` | — | *(Auto-played: `2...d6` — the passive Philidor Defense, locking in Black's f8 Bishop!)* |
| 2 | `player` | `['d2d4']` | `['f1c4', 'b1c3']` | **Prompt:** `Black played the cramped Philidor with d6! Punish their passivity immediately by blasting open the center with d4!` <br>**Hint:** `Push your d-pawn two squares to d4!` <br>**Best:** `RUTHLESS! d4! seizes the whole center immediately while Black's f8 Bishop is stuck in jail!` <br>**Blunder:** `Don't play sleepily against passive 2...d6—strike the center right away with d4!` |
| 3 | `opponent` | `e5d4` | — | *(Auto-played: `3...exd4` — Black surrenders their center pawn!)* |
| 4 | `player` | `['f3d4']` | `['d1d4']` | **Prompt:** `Black gave up the center! Recapture on d4 with your Knight so it dominates the middle of the board without exposing your Queen.` <br>**Hint:** `Capture on d4 with your f3 Knight!` <br>**Best:** `Monster central Knight! Nxd4 keeps your Queen safe and gives you huge space!` <br>**Blunder:** `Take back your pawn cleanly—jump your f3 Knight onto d4!` |
| 5 | `opponent` | `g8f6` | — | *(Auto-played: `4...Nf6` — attacking your e4 pawn!)* |
| 6 | `player` | `['b1c3']` | `['f2f3']` | **Prompt:** `Black's Knight is eyeing your e4 pawn! Defend e4 the active way—develop your queenside Knight to c3.` <br>**Hint:** `Bring your b1 Knight out to c3!` <br>**Best:** `Two birds, one stone! Nc3 guards e4 rock-solidly and puts another piece in the fight!` <br>**Blunder:** `Don't drop your e4 pawn! Defend it with development using Nc3!` |
| 7 | `opponent` | `f8e7` | — | *(Auto-played: `5...Be7` — cramped and passive!)* |
| 8 | `player` | `['f1c4']` | `['f1e2', 'c1f4']` | **Prompt:** `Look at Black's cramped setup—now unleash your Italian Bishop onto its dream diagonal aiming straight at f7!` <br>**Hint:** `Develop your f1 Bishop to c4!` <br>**Best:** `PURE ITALIAN FLOW! Bc4 eyes f7 and clears your kingside for immediate castling!` <br>**Blunder:** `Put your light-squared Bishop on its best attacking diagonal—play Bc4!` |
| 9 | `opponent` | `e8g8` | — | *(Auto-played: `6...O-O`)* |
| 10 | `player` | `['e1g1']` | `['c1f4', 'h2h3']` | **Prompt:** `Finish your opening like a pro! Castle your King to safety and enjoy a massive space advantage over the Philidor.` <br>**Hint:** `Castle kingside with O-O!` <br>**Best:** `Philidor crushed! Safe King, active pieces, huge central space, and zero weaknesses!` <br>**Blunder:** `Tuck your King safely away and connect your Rooks—castle with O-O!` |

---

### Ch. 4 (Line 4.2): `italian_vs_hungarian_be7` (**5 Player Moves**)
- **Name (`openings.lines.italian_vs_hungarian_be7.name`):** `Seizing the Full Center vs the Hungarian (3...Be7)`
- **`startFen`:** `r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3` *(after `1.e4 e5 2.Nf3 Nc6 3.Bc4`)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `opponent` | `f8e7` | — | *(Auto-played: `3...Be7` — the shy Hungarian Defense avoiding all tactics!)* |
| 2 | `player` | `['d2d4']` | `['e1g1', 'b1c3']` | **Prompt:** `Black tucked their Bishop passively on e7 instead of c5! That means nobody is eyeing d4—strike the center immediately with d4!` <br>**Hint:** `Push your d-pawn two squares to d4!` <br>**Best:** `INSTANT PUNISHMENT! Without ...Bc5, you don't even need c3—d4! grabs the center on the spot!` <br>**Blunder:** `Don't let Black play passively for free—claim the full center with d4!` |
| 3 | `opponent` | `e5d4` | — | *(Auto-played: `4...exd4` — surrendering the center)* |
| 4 | `player` | `['f3d4']` | `['c2c3']` | **Prompt:** `Recapture on d4 with your Knight! Your pieces are flying out while Black's pieces are tripping over each other.` <br>**Hint:** `Capture on d4 with your f3 Knight!` <br>**Best:** `Dominant center! Nxd4 puts your Knight in the middle of the board with tons of space!` <br>**Blunder:** `Take back on d4 immediately with Nxd4!` |
| 5 | `opponent` | `g8f6` | — | *(Auto-played: `5...Nf6` — hitting your e4 pawn)* |
| 6 | `player` | `['b1c3']` | `['d4c6']` | **Prompt:** `Black's Knight attacks e4. Defend it effortlessly by bringing your b1 Knight out to c3!` <br>**Hint:** `Develop your b1 Knight to c3!` <br>**Best:** `Effortless! Nc3 guards e4 and brings another piece into the center.` <br>**Blunder:** `Don't hang e4! Guard it with active development using Nc3!` |
| 7 | `opponent` | `e8g8` | — | *(Auto-played: `6...O-O`)* |
| 8 | `player` | `['e1g1']` | `['c1f4', 'h2h3']` | **Prompt:** `Time to lock in your advantage! Castle your King to safety before launching any attacks.` <br>**Hint:** `Castle kingside with O-O!` <br>**Best:** `Safe King, massive space, and all your pieces have wide-open lanes!` <br>**Blunder:** `Don't leave your King in the middle—castle safely with O-O!` |
| 9 | `opponent` | `d7d6` | — | *(Auto-played: `7...d6`)* |
| 10 | `player` | `['c1f4']` | `['f1e1', 'h2h3']` | **Prompt:** `Complete your development! Bring your last minor piece—the c1 Bishop—out to the active f4 square.` <br>**Hint:** `Develop your c1 Bishop to f4!` <br>**Best:** `Hungarian Defense demolished! Every White minor piece is developed, King is safe, and you own the board!` <br>**Blunder:** `Don't leave your c1 Bishop sleeping—activate it cleanly on f4!` |

---

### Ch. 5 (Line 5.1): `italian_knight_maneuver` (**5 Player Moves**)
- **Name (`openings.lines.italian_knight_maneuver.name`):** `The Classic Nbd2–f1–g3 Kingside Plan`
- **`startFen`:** `r1bq1rk1/bpp2ppp/p1np1n2/4p3/4P3/1BPP1N2/PP3PPP/RNBQR1K1 w - - 2 9` *(Classic Italian middlegame: `1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.c3 Nf6 5.d3 d6 6.O-O O-O 7.Re1 a6 8.Bb3 Ba7`)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `player` | `['b1d2']` | `['h2h3', 'c1e3']` | **Prompt:** `Your opening is done—now learn the #1 Grandmaster Italian middlegame plan! Start the famous Knight tour toward Black's King with Nbd2.` <br>**Hint:** `Develop your b1 Knight to d2—first stop on the highway to g3!` <br>**Best:** `CLASSIC ITALIAN! Nbd2 keeps c3 solid and begins the iconic d2–f1–g3 kingside maneuver!` <br>**Blunder:** `Start your queenside Knight's journey to the kingside—play Nbd2!` |
| 2 | `opponent` | `f8e8` | — | *(Auto-played: `9...Re8`)* |
| 3 | `player` | `['d2f1']` | `['h2h3', 'd2c4']` | **Prompt:** `Step 2 of the Grandmaster tour! Swing your d2 Knight into the empty f1 square that your Rook cleared earlier.` <br>**Hint:** `Move your d2 Knight to f1!` <br>**Best:** `SMOOTH AS SILK! Nf1 heads straight for g3 and f5—AND uncovers your c1 Bishop!` <br>**Blunder:** `Keep the famous Italian Knight tour rolling—slide your d2 Knight to f1!` |
| 4 | `opponent` | `h7h6` | — | *(Auto-played: `10...h6`)* |
| 5 | `player` | `['f1g3']` | `['c1e3', 'h2h3']` | **Prompt:** `Step 3—land on the kingside! Jump your f1 Knight to g3, eyeing the juicy f5 outpost right beside Black's King!` <br>**Hint:** `Leap your f1 Knight to g3!` <br>**Best:** `TEXTBOOK MANEUVER! Ng3 guards e4, stares at f5, and turns your Knight into a kingside attacker!` <br>**Blunder:** `Complete the Nbd2–f1–g3 maneuver—jump your Knight to g3!` |
| 6 | `opponent` | `c8e6` | — | *(Auto-played: `11...Be6` — challenging your prized Italian Bishop!)* |
| 7 | `player` | `['b3c2']` | `['b3e6', 'h2h3']` | **Prompt:** `Black wants to trade off your awesome Italian Bishop! Keep it alive by tucking it smoothly back to c2.` <br>**Hint:** `Retreat your b3 Bishop one square to c2!` <br>**Best:** `Pro patience! Bc2 saves your prized Bishop, backs up e4, and prepares to unleash d4!` <br>**Blunder:** `Keep your Italian Bishop alive and supporting e4—tuck it back to c2!` |
| 8 | `opponent` | `d8d7` | — | *(Auto-played: `12...Qd7`)* |
| 9 | `player` | `['d3d4']` | `['h2h3', 'c1e3']` | **Prompt:** `Every piece is in position—NOW strike! Push d4! to seize the center and open lines for both your Bishops and your g3 Knight!` <br>**Hint:** `Push your d3 pawn forward to d4!` <br>**Best:** `ITALIAN PLAN MASTERED! Nbd2–f1–g3 complete, Bishop saved on c2, and d4! blows the center wide open!` <br>**Blunder:** `Your pieces are primed—claim the center right now with d4!` |

---

### Ch. 5 (Line 5.2): `italian_endgame_f5_target` (**5 Player Moves**)
- **Name (`openings.lines.italian_endgame_f5_target.name`):** `Capablanca Endgame: Targeting f5 & Dominating the Center`
- **`startFen`:** `4rbk1/1pp2pp1/p2p3p/4p3/3PP3/2P2PNP/PP4P1/3R2K1 w - - 0 22` *(Capablanca-style Italian endgame: White's active Knight targeting the signature `f5` square vs Black's passive `f8` Bishop!)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `player` | `['g3f5']` | `['g1f2', 'd4e5']` | **Prompt:** `Queens are off—time for Capablanca's endgame magic! Plant your Knight on the signature Italian f5 target square right beside Black's King!` <br>**Hint:** `Jump your g3 Knight straight into f5!` <br>**Best:** `PURE CAPABLANCA! Nf5 paralyzes Black's kingside, eyes d6 and g7, and makes their f8 Bishop look miserable!` <br>**Blunder:** `Claim the monster Italian outpost right now—jump your Knight to f5!` |
| 2 | `opponent` | `g8h7` | — | *(Auto-played: `22...Kh7` — guarding g7)* |
| 3 | `player` | `['g1f2']` | `['g1f1', 'd4e5']` | **Prompt:** `Capablanca's #1 Endgame Rule: wake up your King! March your King toward the center before Black can untangle.` <br>**Hint:** `Step your g1 King up to f2!` <br>**Best:** `Grandmaster endgame instinct! In the endgame, your King is a fighting piece—Kf2 leads the charge!` <br>**Blunder:** `Don't leave your King snoozing on g1—activate it immediately with Kf2!` |
| 4 | `opponent` | `g7g6` | — | *(Auto-played: `23...g6` — kicking your f5 Knight, weakening the dark squares!)* |
| 5 | `player` | `['f5e3']` | `['f5g3']` | **Prompt:** `Black pushed g6 to kick your f5 Knight—leaving holes behind! Pivot smoothly to e3 aiming straight for the monster d5 outpost.` <br>**Hint:** `Retreat your f5 Knight to e3—next stop: d5!` <br>**Best:** `Brilliant reroute! Ne3 stays safe and eyes the dream d5 square right in the heart of Black's camp!` <br>**Blunder:** `Save your Knight from gxf5! Pivot cleanly toward d5 via Ne3!` |
| 6 | `opponent` | `e5d4` | — | *(Auto-played: `24...exd4` — trading in the center)* |
| 7 | `player` | `['c3d4']` | `['d1d4']` | **Prompt:** `Recapture with your c-pawn! Your f3 pawn already guards e4, so cxd4 builds a rock-solid center AND opens the c-file for your Rook!` <br>**Hint:** `Capture on d4 with your c3 pawn!` <br>**Best:** `Textbook structure! cxd4 gives you a massive d4+e4 pawn wall and a wide-open c-file!` <br>**Blunder:** `Recapture cleanly on d4 with cxd4 to keep your central pawn duo strong!` |
| 8 | `opponent` | `f8g7` | — | *(Auto-played: `25...Bg7` — finally activating the Bishop)* |
| 9 | `player` | `['e3d5']` | `['f2e2', 'd1c1']` | **Prompt:** `LAND THE OCTOPUS! Plant your Knight on the untouchable d5 outpost—attacking Black's c7 pawn and dominating the entire board!` <br>**Hint:** `Jump your e3 Knight right into d5!` <br>**Best:** `ITALIAN ENDGAME MASTERED! Active King, dominant center, and an unstoppable d5 Knight attacking c7!` <br>**Blunder:** `Seize the winning central outpost right now—plant your Knight on d5!` |

---

# Part II — The Slav Defense (`queens_gambit_slav`, Black, `1000–1400`, ECO `D10`)

## 3. Full 5-Chapter Architecture (`getOpeningCourse('queens_gambit_slav')`)

> **Dev Note:** Preserve ALL 3 existing line IDs (`slav_solid_triangle`, `slav_exchange_bishop_free`, `slav_vs_quiet_e3`) so zero saved user mastery is lost! Map the 10 lines across 5 chapters (`openings.course.chapters.slav_ch1..5`, 2 studies per chapter) in `src/data/openingLibrary.js`.

| Chapter | Chapter Title (`openings.course.chapters.slav_ch*`) | Line A (Study 1) | Line B (Study 2) | Core Mastery Goal |
| :-: | :--- | :--- | :--- | :--- |
| **Ch. 1** | `Ch. 1: The Slav Triangle & Main 4...dxc4` | `slav_solid_triangle` *(live — 6m)* | `slav_dxc4_a4_bf5` *(NEW — 5m)* | Build the unbreakable `c6-d5-e6` triangle AND master the Main Slav `4...dxc4 5.a4 Bf5!` freeing your Bishop |
| **Ch. 2** | `Ch. 2: Exchange Slav & Quiet 3.e3` | `slav_exchange_bishop_free` *(live — 5m)* | `slav_vs_quiet_e3` *(live — 5m)* | Equalize effortlessly against the symmetrical Exchange (`3.cxd5`) and quiet `3.e3` by activating `...Bf5!` |
| **Ch. 3** | `Ch. 3: Punishing 4.e4?! & Early Qb3` | `slav_punish_e4_gambit` *(NEW — 5m)* | `slav_vs_early_qb3` *(NEW — 5m)* | Snatch White's greedy `4.e4?!` gambit pawn safely and neutralize early `4.Qb3` raids with `...dxc4!` + `...Nb6!` |
| **Ch. 4** | `Ch. 4: Crushing the London & Colle` | `slav_vs_london_bf4` *(NEW — 5m)* | `slav_vs_colle_setup` *(NEW — 5m)* | Counter the London (`2.Bf4`) aggressively with `...c5!` + `...Qb6!` and free your Bishop effortlessly vs the Colle |
| **Ch. 5** | `Ch. 5: Slav Plans & Endgames` | `slav_e5_liberation` *(NEW — 5m)* | `slav_endgame_c_file` *(NEW — 5m)* | Unleash the signature `...dxc4!` + `...e5!` central break & convert a Capablanca-style Slav endgame on the open `c`-file |

---

## 4. The 7 Brand-New Verified Slav Lines (`queens_gambit_slav`, Black)

---

### Ch. 1 (Line 1.2): `slav_dxc4_a4_bf5` (**5 Player Moves**)
- **Name (`openings.lines.slav_dxc4_a4_bf5.name`):** `Main Slav: 4...dxc4 & 5...Bf5!`
- **`startFen`:** `rnbqkb1r/pp2pppp/2p2n2/3p4/2PP4/5N2/PP2PPPP/RNBQKB1R w KQkq - 2 4` *(after `1.d4 d5 2.c4 c6 3.Nf3 Nf6`)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `opponent` | `b1c3` | — | *(Auto-played: `4.Nc3` — the Main Line Queen's Gambit Slav!)* |
| 2 | `player` | `['d5c4']` | `['e7e6', 'a7a6']` | **Prompt:** `Here is the #1 Main Line Slav secret! Capture on c4 right now so you can free your c8 Bishop BEFORE ever playing ...e6!` <br>**Hint:** `Capture the c4 pawn with your d5 pawn!` <br>**Best:** `CLUB-LEVEL SLAV! dxc4 forces White to spend time winning the pawn back while your pieces fly out!` <br>**Blunder:** `Grab the c4 pawn right now—dxc4 is the key to freeing your light-squared Bishop!` |
| 3 | `opponent` | `a2a4` | — | *(Auto-played: `5.a4` — stopping ...b5 so White can recapture c4!)* |
| 4 | `player` | `['c8f5']` | `['c8g4']` | **Prompt:** `White stopped ...b5—now unleash the star of the Slav! Swing your light-squared Bishop OUTSIDE the pawn chain to f5!` <br>**Hint:** `Develop your c8 Bishop out to f5!` <br>**Best:** `SIGNATURE SLAV! Bf5! solves the #1 problem of 1...d5 openings—ZERO trapped Bishop!` <br>**Blunder:** `Don't trap your c8 Bishop inside—develop it actively to f5 right now!` |
| 5 | `opponent` | `e2e3` | — | *(Auto-played: `6.e3` — preparing Bxc4)* |
| 6 | `player` | `['e7e6']` | `['b8a6']` | **Prompt:** `NOW that your f5 Bishop is safely outside, lock in your unbreakable pawn chain with e6!` <br>**Hint:** `Push your e-pawn one square to e6!` <br>**Best:** `Rock-solid harmony! Your Bishop is active on f5, your center is ironclad, and f8 Bishop is ready to move!` <br>**Blunder:** `Build your solid central chain now that your Bishop is free—play e6!` |
| 7 | `opponent` | `f1c4` | — | *(Auto-played: `7.Bxc4` — White wins the c4 pawn back)* |
| 8 | `player` | `['f8b4']` | `['b8d7', 'f8e7']` | **Prompt:** `Develop your dark-squared Bishop with punch! Pin White's c3 Knight to their King on b4.` <br>**Hint:** `Slide your f8 Bishop out to b4!` <br>**Best:** `Active and annoying! Bb4 pins the c3 Knight and clears your kingside for castling!` <br>**Blunder:** `Develop your dark-squared Bishop actively—pin White's Knight with Bb4!` |
| 9 | `opponent` | `e1g1` | — | *(Auto-played: `8.O-O`)* |
| 10 | `player` | `['e8g8']` | `['b8d7']` | **Prompt:** `Tuck your King safely away! Both Bishops are active, your structure is spotless, and you're completely equal.` <br>**Hint:** `Castle kingside with O-O!` <br>**Best:** `Main Slav mastered! Safe King, active Bishops on f5 & b4, and zero weaknesses!` <br>**Blunder:** `Complete your kingside safety right now—castle with O-O!` |

---

### Ch. 3 (Line 3.1): `slav_punish_e4_gambit` (**5 Player Moves**)
- **Name (`openings.lines.slav_punish_e4_gambit.name`):** `Punish Premature 4.e4?! in the Slav`
- **`startFen`:** `rnbqkb1r/pp2pppp/2p2n2/3p4/2PP4/2N5/PP2PPPP/R1BQKBNR w KQkq - 2 4` *(after `1.d4 d5 2.c4 c6 3.Nc3 Nf6`)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `opponent` | `e2e4` | — | *(Auto-played: `4.e4?!` — greedy gambit! Attacking d5, but leaving e4 under-defended!)* |
| 2 | `player` | `['d5e4']` | `['f6e4']` | **Prompt:** `White got greedy with 4.e4?!—they forgot BOTH your d5 pawn and f6 Knight attack e4! Call their bluff and snatch the free pawn!` <br>**Hint:** `Capture on e4 with your d5 pawn!` <br>**Best:** `FREE ACORN! dxe4 grabs a clean central pawn—never be afraid of hope-chess gambits!` <br>**Blunder:** `Don't let White bully you in the center—take the free pawn with dxe4!` |
| 3 | `opponent` | `f2f3` | — | *(Auto-played: `5.f3` — White tries a wild Blackmar-style gambit!)* |
| 4 | `player` | `['e4f3']` | `['c8f5', 'e7e5']` | **Prompt:** `White wants to trap your e4 pawn with f3. Stay calm, chop it off with exf3, and keep your extra material!` <br>**Hint:** `Capture on f3 with your e4 pawn!` <br>**Best:** `Ice cold! exf3 keeps you up a clean pawn and forces White to prove they have any attack at all!` <br>**Blunder:** `Trade cleanly on f3 with exf3—keep your extra pawn and stay solid!` |
| 5 | `opponent` | `g1f3` | — | *(Auto-played: `6.Nxf3`)* |
| 6 | `player` | `['c8f5']` | `['c8g4', 'e7e6']` | **Prompt:** `Rule #1 when up a pawn: DEVELOP FAST! Bring your c8 Bishop out to f5 before closing the chain.` <br>**Hint:** `Develop your c8 Bishop actively to f5!` <br>**Best:** `Textbook anti-gambit defense! Bf5 develops outside the chain and controls the key e4 square!` <br>**Blunder:** `Develop your pieces fast when up material—get your Bishop out to f5!` |
| 7 | `opponent` | `f1d3` | — | *(Auto-played: `7.Bd3` — White tries to challenge your f5 Bishop!)* |
| 8 | `player` | `['f5d3']` | `['f5g6', 'e7e6']` | **Prompt:** `Rule #2 when up a pawn: TRADE ATTACKERS! Swap off White's dangerous light-squared Bishop right now!` <br>**Hint:** `Capture White's d3 Bishop with your f5 Bishop!` <br>**Best:** `RUTHLESS! Bxd3 kills White's attacking dreams and drags their Queen out early!` <br>**Blunder:** `When you're ahead in material, simplify—trade Bishops with Bxd3!` |
| 9 | `opponent` | `d1d3` | — | *(Auto-played: `8.Qxd3`)* |
| 10 | `player` | `['e7e6']` | `['b8d7']` | **Prompt:** `Lock the doors! Push e6 to cement your position, free your f8 Bishop, and prepare to castle cleanly up a full pawn!` <br>**Hint:** `Push your e-pawn one square to e6!` <br>**Best:** `Gambit crushed! You're up a clean pawn, White's attack is dead, and your King castles next!` <br>**Blunder:** `Consolidate your extra pawn and open your f8 Bishop—play e6!` |

---

### Ch. 3 (Line 3.2): `slav_vs_early_qb3` (**5 Player Moves**)
- **Name (`openings.lines.slav_vs_early_qb3.name`):** `Neutralizing Early 4.Qb3 Targeting b7`
- **`startFen`:** `rnbqkb1r/pp2pppp/2p2n2/3p4/2PP4/5N2/PP2PPPP/RNBQKB1R w KQkq - 2 4` *(after `1.d4 d5 2.c4 c6 3.Nf3 Nf6`)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `opponent` | `d1b3` | — | *(Auto-played: `4.Qb3` — early Queen raid eyeing b7 and stopping ...Bf5!)* |
| 2 | `player` | `['e7e6']` | `['d5c4']` | **Prompt:** `White brought their Queen out early to b3 staring at b7! Don't panic or blunder b7 with ...Bf5—back up d5 calmly with e6!` <br>**Hint:** `Push your e-pawn one square to e6!` <br>**Best:** `Ice cold! e6 keeps b7 defended by your c8 Bishop and builds the unbreakable Slav triangle!` <br>**Blunder:** `Never move your c8 Bishop while b7 is attacked! Stay solid with e6!` |
| 3 | `opponent` | `b1c3` | — | *(Auto-played: `5.Nc3`)* |
| 4 | `player` | `['b8d7']` | `['f8e7', 'd5c4']` | **Prompt:** `Keep developing smoothly! Bring your queenside Knight to d7—supporting both ...c5 and ...e5 while keeping c6 rock-solid.` <br>**Hint:** `Develop your b8 Knight to d7!` <br>**Best:** `Flexible and strong! Nbd7 never blocks your c-pawn and prepares a sneaky counter-punch!` <br>**Blunder:** `Develop calmly without blocking c6—bring your Knight to d7!` |
| 5 | `opponent` | `c1f4` | — | *(Auto-played: `6.Bf4` — White finishes developing)* |
| 6 | `player` | `['d5c4']` | `['f8e7', 'd8a5']` | **Prompt:** `NOW spring the trap on White's early Queen! Capture on c4 with tempo—forcing their b3 Queen to waste another move!` <br>**Hint:** `Capture the c4 pawn with your d5 pawn!` <br>**Best:** `GOTCHA! dxc4 hits the b3 Queen AND clears the d5 square for your Knight!` <br>**Blunder:** `Turn White's early Queen into a target—capture on c4 with dxc4!` |
| 7 | `opponent` | `b3c4` | — | *(Auto-played: `7.Qxc4` — recapturing)* |
| 8 | `player` | `['d7b6']` | `['f8e7', 'd8a5']` | **Prompt:** `Kick her AGAIN! Jump your d7 Knight to b6 attacking White's Queen with tempo on its way to the dream d5 outpost!` <br>**Hint:** `Leap your d7 Knight to b6—hitting the c4 Queen!` <br>**Best:** `TEMPO MACHINE! Nb6 kicks White's Queen around the board while heading straight for d5!` <br>**Blunder:** `Attack White's exposed Queen with tempo—jump your Knight to b6!` |
| 9 | `opponent` | `c4d3` | — | *(Auto-played: `8.Qd3` — retreating)* |
| 10 | `player` | `['b6d5']` | `['f8e7', 'f8b4']` | **Prompt:** `Land the knockout! Plant your Knight right on the monster d5 outpost—attacking White's f4 Bishop with tempo!` <br>**Hint:** `Jump your b6 Knight into the center on d5!` <br>**Best:** `Early Qb3 completely neutralized! Monster d5 Knight hitting f4, zero b7 worries, and super easy play!` <br>**Blunder:** `Claim the central outpost with tempo on f4—jump your Knight to d5!` |

---

### Ch. 4 (Line 4.1): `slav_vs_london_bf4` (**5 Player Moves**)
- **Name (`openings.lines.slav_vs_london_bf4.name`):** `Smash the London (2.Bf4) with ...c5! & ...Qb6!`
- **`startFen`:** `rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR w KQkq d6 0 2` *(after `1.d4 d5`)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `opponent` | `c1f4` | — | *(Auto-played: `2.Bf4` — the dreaded London System!)* |
| 2 | `player` | `['g8f6']` | `['c7c5', 'c8f5']` | **Prompt:** `White went for the London System! Stay flexible and develop your kingside Knight to f6 first—controlling e4 and keeping all options open.` <br>**Hint:** `Develop your g8 Knight to f6!` <br>**Best:** `Smart and flexible! Nf6 stops White from getting e4 for free and sets up our anti-London punch!` <br>**Blunder:** `Develop cleanly toward the center—bring your Knight out to f6!` |
| 3 | `opponent` | `e2e3` | — | *(Auto-played: `3.e3` — White is sleepwalking into their London pyramid!)* |
| 4 | `player` | `['c7c5']` | `['e7e6', 'c8f5']` | **Prompt:** `Wake White up! Since White didn't play c4, strike their d4 center immediately with c5! and open your Queen's diagonal!` <br>**Hint:** `Push your c-pawn two squares to c5!` <br>**Best:** `ANTI-LONDON GOLD! c5! challenges White's center right away and clears the runway for ...Qb6!` <br>**Blunder:** `Never let a London player sleepwalk—attack d4 right now with c5!` |
| 5 | `opponent` | `c2c3` | — | *(Auto-played: `4.c3` — completing the London pyramid)* |
| 6 | `player` | `['b8c6']` | `['e7e6', 'd8b6']` | **Prompt:** `Pile on the pressure! Develop your queenside Knight to c6—backing up c5 and aiming straight at d4 and e5.` <br>**Hint:** `Bring your b8 Knight out to c6!` <br>**Best:** `Active piece play! Nc6 puts maximum pressure on White's center before they can even blink!` <br>**Blunder:** `Keep developing with purpose—jump your b8 Knight to c6!` |
| 7 | `opponent` | `g1f3` | — | *(Auto-played: `5.Nf3`)* |
| 8 | `player` | `['d8b6']` | `['e7e6', 'c8f5']` | **Prompt:** `Here is the #1 London weakness: their c1 Bishop left home, so b2 is UNDEFENDED! Swing your Queen to b6 to hit b2 immediately!` <br>**Hint:** `Move your Queen out to b6—attacking the b2 pawn!` <br>**Best:** `BULLSEYE! Qb6 targets b2 immediately and forces White out of autopilot!` <br>**Blunder:** `Punish White's absent c1 Bishop—attack b2 right now with Qb6!` |
| 9 | `opponent` | `d1b3` | — | *(Auto-played: `6.Qb3` — White defends b2 and offers a Queen trade)* |
| 10 | `player` | `['c5c4']` | `['e7e6', 'c8f5']` | **Prompt:** `Don't trade Queens on White's terms—push c4! to kick their Queen, grab massive queenside space, and cramp their entire army!` <br>**Hint:** `Push your c5 pawn forward to c4!` <br>**Best:** `LONDON DISMANTLED! c4! kicks White's Queen and gives you a huge space advantage on the queenside!` <br>**Blunder:** `Gain space with tempo on White's Queen—push c4! right now!` |

---

### Ch. 4 (Line 4.2): `slav_vs_colle_setup` (**5 Player Moves**)
- **Name (`openings.lines.slav_vs_colle_setup.name`):** `Free Your Bishop vs the Quiet Colle (3.e3)`
- **`startFen`:** `rnbqkb1r/ppp1pppp/5n2/3p4/3P4/5N2/PPP1PPPP/RNBQKB1R w KQkq - 2 3` *(after `1.d4 d5 2.Nf3 Nf6`)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `opponent` | `e2e3` | — | *(Auto-played: `3.e3` — the quiet Colle System, locking in White's c1 Bishop!)* |
| 2 | `player` | `['c8f5']` | `['c7c5', 'e7e6']` | **Prompt:** `White played the sleepy Colle with 3.e3—no c4 pressure at all! That means your light-squared Bishop strolls out to f5 for FREE!` <br>**Hint:** `Develop your c8 Bishop straight to f5!` <br>**Best:** `EASY EQUALITY! White trapped their own c1 Bishop behind e3, while YOUR c8 Bishop is already a star on f5!` <br>**Blunder:** `Get your light-squared Bishop outside the pawn chain while you have a free tempo—play Bf5!` |
| 3 | `opponent` | `f1d3` | — | *(Auto-played: `4.Bd3` — challenging your f5 Bishop!)* |
| 4 | `player` | `['e7e6']` | `['f5d3', 'f5g6']` | **Prompt:** `White offered a Bishop trade on f5. Don't waste a tempo moving it—just play e6! If White takes on f5, ...exf5 strengthens your control of e4!` <br>**Hint:** `Push your e-pawn one square to e6!` <br>**Best:** `Pro technique! e6 locks down your structure, frees your f8 Bishop, and welcomes Bxf5 exf5!` <br>**Blunder:** `Back up your f5 Bishop and open your dark-squared Bishop—play e6!` |
| 5 | `opponent` | `e1g1` | — | *(Auto-played: `5.O-O`)* |
| 6 | `player` | `['b8d7']` | `['f8d6', 'f8e7']` | **Prompt:** `Keep developing smoothly! Bring your queenside Knight to d7—supporting e5 and keeping c6 ready whenever you want it.` <br>**Hint:** `Develop your b8 Knight to d7!` <br>**Best:** `Super harmonious! Nbd7 covers e5 and keeps your Slav structure rock-solid.` <br>**Blunder:** `Develop your queenside Knight smoothly—play Nbd7!` |
| 7 | `opponent` | `b2b3` | — | *(Auto-played: `6.b3` — Colle-Zukert fianchetto)* |
| 8 | `player` | `['f8d6']` | `['c7c6', 'f8e7']` | **Prompt:** `Put your dark-squared Bishop on its best attacking square! Aim straight at White's castled King on h2 via d6.` <br>**Hint:** `Slide your f8 Bishop out to d6!` <br>**Best:** `Power diagonal! Bd6 eyes h2, supports a future ...e5 break, and clears your back rank for O-O!` <br>**Blunder:** `Develop your dark-squared Bishop actively toward the kingside—play Bd6!` |
| 9 | `opponent` | `c1b2` | — | *(Auto-played: `7.Bb2`)* |
| 10 | `player` | `['e8g8']` | `['c7c6', 'd8e7']` | **Prompt:** `Complete your setup! Castle your King to safety—every single Black minor piece is active and White has zero attack.` <br>**Hint:** `Castle kingside with O-O!` <br>**Best:** `Colle neutralized! Safe King, active Bishops on f5 & d6, and ...c6 or ...Ne4 gives you a dream game!` <br>**Blunder:** `Tuck your King safely away right now—castle with O-O!` |

---

### Ch. 5 (Line 5.1): `slav_e5_liberation` (**5 Player Moves**)
- **Name (`openings.lines.slav_e5_liberation.name`):** `The Signature ...e5! Central Liberation Break`
- **`startFen`:** `r1bq1rk1/pp1n1ppp/2pbpn2/3p4/2PP4/2NBPN2/PP2QPPP/R1B2RK1 b - - 6 8` *(Classic Slav middlegame: `1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.Nc3 e6 5.e3 Nbd7 6.Bd3 Bd6 7.O-O O-O 8.Qe2`)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `player` | `['d5c4']` | `['f8e8', 'd8e7']` | **Prompt:** `Time for the #1 Slav middlegame plan! Before pushing ...e5, lure White's Bishop off d3 by capturing on c4 first!` <br>**Hint:** `Capture the c4 pawn with your d5 pawn!` <br>**Best:** `STEP 1 COMPLETE! dxc4 drags White's Bishop to c4 so your ...e5 break hits with maximum punch!` <br>**Blunder:** `Clear the center first so White can't lock it up—capture on c4 with dxc4!` |
| 2 | `opponent` | `d3c4` | — | *(Auto-played: `9.Bxc4`)* |
| 3 | `player` | `['e6e5']` | `['b7b5', 'f8e8']` | **Prompt:** `UNLEASH THE LIBERATION! Push e5! right now to blow open the center and set your c8 Bishop completely free!` <br>**Hint:** `Push your e6 pawn forward to e5!` <br>**Best:** `BOOM! The signature Slav ...e5! break—your c8 Bishop just escaped prison and your army is roaring!` <br>**Blunder:** `This is the entire point of your setup—strike the center right now with e5!` |
| 4 | `opponent` | `f1d1` | — | *(Auto-played: `10.Rd1` — lining up on the d-file)* |
| 5 | `player` | `['d8e7']` | `['d8c7', 'e5e4']` | **Prompt:** `White lined up their Rook against your Queen on the d-file. Step smoothly off the line to e7—backing up e5 and connecting your Rooks!` <br>**Hint:** `Move your Queen up one square to e7!` <br>**Best:** `Grandmaster calm! Qe7 sidesteps any d-file X-rays, protects e5, and prepares ...e4!` <br>**Blunder:** `Get your Queen off White's Rook file while supporting e5—play Qe7!` |
| 6 | `opponent` | `h2h3` | — | *(Auto-played: `11.h3`)* |
| 7 | `player` | `['e5e4']` | `['f8e8', 'b7b5']` | **Prompt:** `Seize the initiative! Push e4! to kick White's f3 Knight backward and claim huge kingside attacking space!` <br>**Hint:** `Push your e5 pawn forward to e4!` <br>**Best:** `SPACE GRAB! e4! sends White's Knight packing and aims your d6 Bishop straight at h2!` <br>**Blunder:** `Kick White's f3 Knight with tempo and grab kingside space—push e4!` |
| 8 | `opponent` | `f3d2` | — | *(Auto-played: `12.Nd2` — forced to retreat)* |
| 9 | `player` | `['d7b6']` | `['f8e8', 'b7b5']` | **Prompt:** `Keep the tempo flowing! Jump your d7 Knight to b6—attacking White's c4 Bishop AND opening the diagonal for your c8 Bishop!` <br>**Hint:** `Leap your d7 Knight to b6—hitting the c4 Bishop!` <br>**Best:** `Slav Liberation Mastered! Center seized, c4 Bishop harassed, and every Black piece is surging forward!` <br>**Blunder:** `Hit White's c4 Bishop with tempo while freeing your c8 Bishop—play Nb6!` |

---

### Ch. 5 (Line 5.2): `slav_endgame_c_file` (**5 Player Moves**)
- **Name (`openings.lines.slav_endgame_c_file.name`):** `Capablanca Endgame: Dominating the Open c-File`
- **`startFen`:** `2r3k1/pp3ppp/4pn2/3p4/3P4/4P3/PP1B1PPP/3R2K1 b - - 0 20` *(Capablanca-style Slav endgame: Black owns the open `c`-file and invades the 2nd rank!)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `player` | `['c8c2']` | `['g8f8', 'f6e4']` | **Prompt:** `Queens are off and you OWN the open c-file! Follow Capablanca's #1 Rook rule: invade the 2nd rank with Rc2!, attacking b2 AND d2!` <br>**Hint:** `Drop your c8 Rook all the way down to c2!` <br>**Best:** `PIG ON THE 7TH! Rc2! paralyzes White's army and puts immediate pressure on b2 and d2!` <br>**Blunder:** `Never waste an open file—invade the 2nd rank immediately with Rc2!` |
| 2 | `opponent` | `d2c3` | — | *(Auto-played: `21.Bc3` — blocking the c-file to save b2)* |
| 3 | `player` | `['f6e4']` | `['g8f8', 'h7h6']` | **Prompt:** `Now bring in the heavy artillery! Plant your Knight on the monster e4 outpost—double-attacking White's c3 Bishop AND their f2 pawn!` <br>**Hint:** `Jump your f6 Knight straight into e4!` <br>**Best:** `CAPABLANCA PRECISION! Ne4 forks c3 and f2, forcing White's Bishop off the c3 shield!` <br>**Blunder:** `Team up your Knight with your 2nd-rank Rook—jump straight into e4!` |
| 4 | `opponent` | `c3e1` | — | *(Auto-played: `22.Be1` — saving the Bishop and guarding f2, leaving b2 undefended!)* |
| 5 | `player` | `['c2b2']` | `['g8f8', 'e4d6']` | **Prompt:** `White's Bishop had to run—leaving b2 wide open! Gobble up that b2 pawn with your monster Rook!` <br>**Hint:** `Capture the b2 pawn with your c2 Rook!` <br>**Best:** `CASHED IN! Rxb2 wins a clean pawn and creates a future outside passed pawn on the queenside!` <br>**Blunder:** `Take the free b2 pawn right now with Rxb2!` |
| 6 | `opponent` | `a2a4` | — | *(Auto-played: `23.a4` — trying to save the a-pawn)* |
| 7 | `player` | `['g8f8']` | `['b7b6', 'e4d6']` | **Prompt:** `You're up a clean pawn—now apply Capablanca's Golden Rule! Wake up your King and march it toward the center.` <br>**Hint:** `Step your g8 King toward the center with Kf8!` <br>**Best:** `Grandmaster endgame technique! Kf8 brings your King into the fight so White gets zero counterplay.` <br>**Blunder:** `In endgames, the King is a fighting piece—activate it smoothly with Kf8!` |
| 8 | `opponent` | `f2f3` | — | *(Auto-played: `24.f3` — trying to kick your monster e4 Knight!)* |
| 9 | `player` | `['e4d6']` | `['e4f6']` | **Prompt:** `White kicked your e4 Knight with f3. Pivot cleanly to d6—eyeing the juicy c4 outpost and locking down the entire queenside!` <br>**Hint:** `Retreat your e4 Knight to d6—heading for c4!` <br>**Best:** `SLAV ENDGAME MASTERED! Up a clean pawn, monster Rook on b2, active King, and Nc4 coming next!` <br>**Blunder:** `Don't hang your Knight to fxe4! Pivot cleanly to d6 toward the c4 outpost!` |
