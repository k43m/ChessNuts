# ChessNuts V1.6 Pilot — The Scotch Game 5-Chapter Mastery Course (+7 Verified Lines)

**Author:** Chess Pedagogy & Curriculum Consultant  
**Target Sprint:** V1.6 Sprint 9 (PM Handoff Ready)  
**Opening ID:** `scotch_game` (`under_1000`, `white`, ECO `C45`)  
**Verification:** **100% programmatically verified** via `src/chess/boardController.js` (`7/7` new lines, `35/35` new player steps, `0` illegal moves, `0` `safeAlts` allowing checkmate in 1)  
**Total Scotch Course After V1.6:** **5 Chapters / 10 Lines / 51 Interactive Player Moves** *(3 existing live lines preserved with zero breaking ID changes + 7 brand-new 5-move lines)*

---

## 1. Full 5-Chapter Architecture (`getOpeningCourse('scotch_game')`)

> **Dev Note:** Preserve existing line IDs (`scotch_open_center`, `scotch_kick_with_e5`, `scotch_vs_passive_d6`) so zero saved user mastery is lost! Simply map the 10 lines across 5 chapters (2 studies per chapter) in `src/data/openingLibrary.js`.

| Chapter | Chapter Title (`openings.course.chapters.scotch_ch*`) | Line A (Study 1) | Line B (Study 2) | Core Mastery Goal |
| :-: | :--- | :--- | :--- | :--- |
| **Ch. 1** | `Ch. 1: The Classical 4...Bc5 Battle` | `scotch_open_center` *(live — 6m)* | `scotch_bc5_nxd4_queen` *(NEW — 5m)* | Rule `d4` with `Be3`+`c3` and punish premature trades with a central Queen |
| **Ch. 2** | `Ch. 2: The 4...Nf6 Counterattack` | `scotch_kick_with_e5` *(live — 5m)* | `scotch_nf6_ba6_squeeze` *(NEW — 5m)* | Wreck Black's `c`-pawns, seize space with `e5!`, and neutralize `...Ba6` pins |
| **Ch. 3** | `Ch. 3: Greedy Traps & Knockouts` | `scotch_punish_qh4` *(NEW — 5m)* | `scotch_vs_bb4_check` *(NEW — 5m)* | Punish `4...Qh4?!` with the crushing `Nb5!` fork trap & calmly crush `4...Bb4+` |
| **Ch. 4** | `Ch. 4: Passive & Weird Replies` | `scotch_vs_passive_d6` *(live — 5m)* | `scotch_vs_nxd4_trade` *(NEW — 5m)* | Punish `3...d6?!` for a free pawn & crush `4...Nxd4?!` with `O-O-O!` |
| **Ch. 5** | `Ch. 5: Scotch Plans & Endgames` | `scotch_kingside_majority` *(NEW — 5m)* | `scotch_endgame_c6_target` *(NEW — 5m)* | Master the **4-vs-3 kingside majority (`f4-f5!`)** & target Black's doubled `c6` pawns |

---

## 2. The 7 Brand-New Verified 5-Move Lines

---

### Ch. 1 (Line 1.2): `scotch_bc5_nxd4_queen` (**5 Player Moves**)
- **Name (`openings.lines.scotch_bc5_nxd4_queen.name`):** `Centralize Your Queen & Castle Long`
- **`startFen`:** `r1bqk1nr/pppp1ppp/2n5/2b5/3NP3/4B3/PPP2PPP/RN1QKB1R b KQkq - 2 5` *(after `1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4 Bc5 5.Be3`)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `opponent` | `c6d4` | — | *(Auto-played: `5...Nxd4?!` — impatient trade!)* |
| 2 | `player` | `['e3d4']` | `[]` | **Prompt:** `Black traded Knights early! Recapture with your Bishop so it attacks Black's c5 Bishop AND eyes g7.`<br>**Hint:** `Capture on d4 with your e3 Bishop!` <br>**Best:** `Clean! Bxd4 attacks Black's Bishop and forces another trade on your terms.`<br>**Blunder:** `Don't lose a piece—recapture cleanly on d4 with your e3 Bishop!` |
| 3 | `opponent` | `c5d4` | — | *(Auto-played: `6...Bxd4`)* |
| 4 | `player` | `['d1d4']` | `[]` | **Prompt:** `Recapture with your Queen! Now she sits like a boss in the dead center—and threatens Qxg7!` <br>**Hint:** `Capture the d4 Bishop with your Queen!` <br>**Best:** `Monster Queen! Qxd4 hits g7 immediately, and Black has NO c6 Knight left to kick her away!` <br>**Blunder:** `Take back the Bishop right away with Qxd4 and own the entire center!` |
| 5 | `opponent` | `g8f6` | — | *(Auto-played: `7...Nf6` — guarding `g7`)* |
| 6 | `player` | `['b1c3']` | `['e4e5', 'f1c4']` | **Prompt:** `Black saved g7 with Nf6. Keep your foot on the gas—develop your queenside Knight and clear the back rank!` <br>**Hint:** `Bring your b1 Knight out to c3!` <br>**Best:** `Textbook! Nc3 guards e4, controls d5, and clears the runway for O-O-O!` <br>**Blunder:** `Keep developing smoothly—bring your queenside Knight into the fight with Nc3!` |
| 7 | `opponent` | `d7d6` | — | *(Auto-played: `8...d6`)* |
| 8 | `player` | `['e1c1']` | `['f1c4', 'f2f3']` | **Prompt:** `Your queenside is wide open! Castle LONG to tuck your King away AND drop your Rook straight onto the open d-file!` <br>**Hint:** `Castle queenside with O-O-O!` <br>**Best:** `BOOM! O-O-O gives you a safe King, an instant d-file Rook, and a huge kingside attack coming!` <br>**Blunder:** `Activate your Rook and protect your King in one move—castle queenside with O-O-O!` |
| 9 | `opponent` | `e8g8` | — | *(Auto-played: `9...O-O`)* |
| 10 | `player` | `['f2f3']` | `['f1c4', 'f1e2']` | **Prompt:** `Lock down your e4 pawn and prepare a massive g4–h4 pawn storm against Black's castled King!` <br>**Hint:** `Push your f-pawn one square to f3—solid defense AND launchpad for g4!` <br>**Best:** `Pure Scotch power! f3 cements e4, stops ...Ng4, and sets up an unstoppable attack!` <br>**Blunder:** `Cement your e4 center and stop ...Ng4 cleanly with f3!` |

---

### Ch. 2 (Line 2.2): `scotch_nf6_ba6_squeeze` (**5 Player Moves**)
- **Name (`openings.lines.scotch_nf6_ba6_squeeze.name`):** `Defuse the ...Ba6 Pin & Squeeze Black`
- **`startFen`:** `r1b1kb1r/p1ppqppp/2p5/3nP3/2P5/8/PP2QPPP/RNB1KB1R b KQkq c3 0 8` *(after `1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4 Nf6 5.Nxc6 bxc6 6.e5 Qe7 7.Qe2 Nd5 8.c4`)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `opponent` | `c8a6` | — | *(Auto-played: `8...Ba6` — pinning your c4 pawn to Qe2!)* |
| 2 | `player` | `['b2b3']` | `['g2g3']` | **Prompt:** `Sneaky! Black pinned your c4 pawn to your Queen with Ba6! Anchor c4 solidly with a pawn so the pin does nothing.`<br>**Hint:** `Push your b-pawn one square to b3 to back up c4 like concrete!` <br>**Best:** `Ice cold! b3 locks down c4, breaks the pin's bite, and opens a sniper diagonal for Bb2!` <br>**Blunder:** `Don't ignore Ba6 attacking your pinned c4 pawn! Anchor it cleanly with b3!` |
| 3 | `opponent` | `g7g6` | — | *(Auto-played: `9...g6`)* |
| 4 | `player` | `['c1b2']` | `['g2g3', 'f2f4']` | **Prompt:** `Put that newly opened b2 square to work! Develop your dark-squared Bishop onto the monster long diagonal.`<br>**Hint:** `Slide your c1 Bishop to b2—aiming straight across the board!` <br>**Best:** `Sniper activated! Bb2 guards your center and threatens nasty discoveries down the diagonal!` <br>**Blunder:** `Claim the long diagonal right away—develop your Bishop to b2!` |
| 5 | `opponent` | `f8g7` | — | *(Auto-played: `10...Bg7`)* |
| 6 | `player` | `['b1d2']` | `['g2g3', 'e2e4']` | **Prompt:** `Bring your queenside Knight into the game smoothly without blocking your b2 Bishop!` <br>**Hint:** `Develop your b1 Knight to d2—flexible, active, and keeps Bb2's diagonal wide open!` <br>**Best:** `Club-level polish! Nd2 keeps your sniper Bishop open and prepares Ne4!` <br>**Blunder:** `Develop your b1 Knight to d2 so you don't block your awesome b2 Bishop!` |
| 7 | `opponent` | `e8g8` | — | *(Auto-played: `11...O-O`)* |
| 8 | `player` | `['g2g3']` | `['e1c1', 'e2e4']` | **Prompt:** `Prepare a cozy fianchetto garage for your light-squared Bishop so you can castle safely.`<br>**Hint:** `Push your g-pawn one square to g3!` <br>**Best:** `Smooth! g3 clears g2 for your Bishop and keeps Black's pieces completely locked out.`<br>**Blunder:** `Finish your kingside setup cleanly—push g3 so Bg2 and O-O come next!` |
| 9 | `opponent` | `f8e8` | — | *(Auto-played: `12...Rfe8`)* |
| 10 | `player` | `['f1g2']` | `['e1c1']` | **Prompt:** `Complete your double-Bishop clamp! Slide your Bishop to g2 and get ready to castle.`<br>**Hint:** `Develop your f1 Bishop to g2!` <br>**Best:** `Grandmaster structure! Both Bishops rule the diagonals, your e5 pawn cramps Black, and O-O is next!` <br>**Blunder:** `Put your light-squared Bishop on its powerhouse g2 square!` |

---

### Ch. 3 (Line 3.1): `scotch_punish_qh4` (**5 Player Moves**)
- **Name (`openings.lines.scotch_punish_qh4.name`):** `Punish Greedy 4...Qh4?! with the Nb5! Fork Trap`
- **`startFen`:** `r1bqkbnr/pppp1ppp/2n5/8/3NP3/8/PPP2PPP/RNBQKB1R b KQkq - 0 4` *(after `1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4`)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `opponent` | `d8h4` | — | *(Auto-played: `4...Qh4?!` — greedy Queen raid on e4!)* |
| 2 | `player` | `['b1c3']` | `['d4b5']` | **Prompt:** `Black threw their Queen to h4 attacking your e4 pawn! Stay ice cold—defend e4 while developing your Knight.`<br>**Hint:** `Develop your b1 Knight to c3 to guard e4 cleanly!` <br>**Best:** `Calm and lethal! Nc3 protects e4 and dares Black to get even greedier!` <br>**Blunder:** `Don't hang e4 or panic with g3—defend e4 solidly with Nc3!` |
| 3 | `opponent` | `f8b4` | — | *(Auto-played: `5...Bb4` — pinning c3 to grab e4!)* |
| 4 | `player` | `['f1e2']` | `['d4b5']` | **Prompt:** `Classic Scotch trap! Black pinned your Knight hoping to munch on e4—set the trap by developing your Bishop and offering the poisoned pawn!` <br>**Hint:** `Slide your f1 Bishop to e2—ready to castle and baiting 6...Qxe4??` <br>**Best:** `Genius bait! Be2 prepares O-O and dares Black to grab the poisoned e4 pawn!` <br>**Blunder:** `Don't play passive moves—develop Be2 to prepare castling and set up the killer Nb5! trap!` |
| 5 | `opponent` | `h4e4` | — | *(Auto-played: `6...Qxe4??` — Black took the poisoned pawn!)* |
| 6 | `player` | `['d4b5']` | `[]` | **Prompt:** `GOTCHA! Black got greedy and took e4—now unleash the signature Scotch knockout threatening Nxc7+ forking King and Rook!` <br>**Hint:** `Jump your d4 Knight to b5—aiming straight at Black's defenseless c7 square!` <br>**Best:** `BOOM! Nb5! Black's c7 square is on fire—watch them scramble to avoid losing their Rook!` <br>**Blunder:** `Punish the greedy Queen right now! Jump your d4 Knight to b5 to threaten Nxc7+!` |
| 7 | `opponent` | `b4c3` | — | *(Auto-played: `7...Bxc3+` — desperate check!)* |
| 8 | `player` | `['b2c3']` | `['b5c3']` | **Prompt:** `Recapture with your PAWN so your monster b5 Knight stays locked onto c7!` <br>**Hint:** `Take back on c3 with your b2 pawn—keeping Nb5 menacing c7!` <br>**Best:** `Ruthless! bxc3 keeps the Nxc7+ fork threat alive—Black now has to give up castling!` <br>**Blunder:** `Keep your b5 Knight on the attack! Recapture on c3 with your b2 pawn!` |
| 9 | `opponent` | `e8d8` | — | *(Auto-played: `8...Kd8` — forced to lose castling!)* |
| 10 | `player` | `['e1g1']` | `['c1e3']` | **Prompt:** `Black's King is stuck in the center forever! Tuck YOUR King into safety and unleash your Rooks next!` <br>**Hint:** `Castle kingside with O-O!` <br>**Best:** `Total Scotch carnage! Safe King, Bishop pair, huge lead in development, and Black's King is stranded on d8!` <br>**Blunder:** `Get your King safe and bring your Rook into the attack—castle kingside with O-O!` |

---

### Ch. 3 (Line 3.2): `scotch_vs_bb4_check` (**5 Player Moves**)
- **Name (`openings.lines.scotch_vs_bb4_check.name`):** `Shut Down Early 4...Bb4+?! Checks`
- **`startFen`:** `r1bqkbnr/pppp1ppp/2n5/8/3NP3/8/PPP2PPP/RNBQKB1R b KQkq - 0 4` *(after `1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4`)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `opponent` | `f8b4` | — | *(Auto-played: `4...Bb4+?!` — annoying early check!)* |
| 2 | `player` | `['c2c3']` | `['b1c3']` | **Prompt:** `Black threw an early Bishop check! Block the check AND kick that Bishop right back with a pawn.`<br>**Hint:** `Push your c-pawn one square to c3—blocks the check and attacks the Bishop!` <br>**Best:** `Clean tempo! c3 blocks the check, backs up your d4 Knight, and forces Black's Bishop to move again.`<br>**Blunder:** `Block the check with tempo—push c3 to kick Black's Bishop immediately!` |
| 3 | `opponent` | `b4c5` | — | *(Auto-played: `5...Bc5` — attacking d4)* |
| 4 | `player` | `['c1e3']` | `['d4c6']` | **Prompt:** `Black's Bishop retreated to c5 eyeing your d4 Knight. Back up d4 calmly while developing a Bishop!` <br>**Hint:** `Develop your c1 Bishop to e3 to guard d4 like a rock!` <br>**Best:** `Textbook! Be3 develops with purpose and cements your central Knight.`<br>**Blunder:** `Don't drop your d4 Knight—develop and defend it cleanly with Be3!` |
| 5 | `opponent` | `c5b6` | — | *(Auto-played: `6...Bb6`)* |
| 6 | `player` | `['f1c4']` | `['f1e2', 'b1d2']` | **Prompt:** `Now wake up your light-squared Bishop onto the active Italian diagonal—aiming straight at f7!` <br>**Hint:** `Slide your f1 Bishop to c4 so you're ready to castle next!` <br>**Best:** `Active and sharp! Bc4 controls the center and prepares O-O.`<br>**Blunder:** `Develop your light-squared Bishop actively to c4!` |
| 7 | `opponent` | `g8f6` | — | *(Auto-played: `7...Nf6` — attacking e4!)* |
| 8 | `player` | `['b1d2']` | `['d4c6', 'e1g1']` | **Prompt:** `Black's Knight just attacked your e4 pawn! Defend e4 solidly while developing your last minor piece.`<br>**Hint:** `Develop your b1 Knight to d2—it guards e4 cleanly and keeps c3 solid!` <br>**Best:** `Rock-solid! Nd2 guards e4 and finishes minor-piece development!` <br>**Blunder:** `Watch your e4 pawn! Defend it smoothly while developing with Nd2!` |
| 9 | `opponent` | `e8g8` | — | *(Auto-played: `8...O-O`)* |
| 10 | `player` | `['e1g1']` | `['d1c2', 'f2f3']` | **Prompt:** `Finish your development like a club pro—tuck your King safely into the corner!` <br>**Hint:** `Castle kingside with O-O!` <br>**Best:** `Dream Scotch position! Full center control, active Bishops, safe King, and Black wasted moves on Bb4+!` <br>**Blunder:** `Keep your King safe—castle kingside with O-O right now!` |

---

### Ch. 4 (Line 4.2): `scotch_vs_nxd4_trade` (**5 Player Moves**)
- **Name (`openings.lines.scotch_vs_nxd4_trade.name`):** `Punish Premature 4...Nxd4?! with O-O-O`
- **`startFen`:** `r1bqkbnr/pppp1ppp/2n5/8/3NP3/8/PPP2PPP/RNBQKB1R b KQkq - 0 4` *(after `1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4`)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `opponent` | `c6d4` | — | *(Auto-played: `4...Nxd4?!` — premature Knight trade!)* |
| 2 | `player` | `['d1d4']` | `[]` | **Prompt:** `Black traded their only developed piece for your Knight! Recapture with your Queen—nobody can kick her out of the center now!` <br>**Hint:** `Capture on d4 with your Queen!` <br>**Best:** `Boss move! Normally bringing the Queen out early is risky, but without Black's c6 Knight, she's untouchable on d4!` <br>**Blunder:** `Recapture the Knight immediately with Qxd4 to dominate the center!` |
| 3 | `opponent` | `d7d6` | — | *(Auto-played: `5...d6`)* |
| 4 | `player` | `['b1c3']` | `['f1c4', 'c1f4']` | **Prompt:** `Race ahead in development! Bring out your queenside Knight to support e4 and eye d5.`<br>**Hint:** `Develop your b1 Knight to c3!` <br>**Best:** `Clean and fast! Nc3 controls the center and clears your queenside for O-O-O.`<br>**Blunder:** `Keep developing fast—bring your Knight out to c3!` |
| 5 | `opponent` | `g8f6` | — | *(Auto-played: `6...Nf6`)* |
| 6 | `player` | `['c1f4']` | `['c1g5', 'f1c4']` | **Prompt:** `Wake up your dark-squared Bishop to eye Black's backward d6 pawn and clear the path for castling long!` <br>**Hint:** `Slide your c1 Bishop to f4!` <br>**Best:** `Sharp! Bf4 activates your Bishop, targets d6, and clears the queenside completely!` <br>**Blunder:** `Clear your queenside for O-O-O—develop your dark-squared Bishop to f4!` |
| 7 | `opponent` | `f8e7` | — | *(Auto-played: `7...Be7`)* |
| 8 | `player` | `['e1c1']` | `['f1c4', 'f2f3']` | **Prompt:** `Castle LONG! Your King gets safe AND your Rook lands straight on the open d-file staring at Black's d6 pawn!` <br>**Hint:** `Castle queenside with O-O-O!` <br>**Best:** `BOOM! O-O-O puts huge pressure down the d-file while Black is still cramped!` <br>**Blunder:** `Castle queenside with O-O-O to activate your Rook on the d-file immediately!` |
| 9 | `opponent` | `e8g8` | — | *(Auto-played: `8...O-O`)* |
| 10 | `player` | `['f2f3']` | `['f1c4', 'h2h3']` | **Prompt:** `Cement e4, stop ...Ng4, and prepare a devastating g4–h4 pawn storm against Black's castled King!` <br>**Hint:** `Push your f-pawn one square to f3!` <br>**Best:** `Unstoppable Scotch setup! Massive space, d-file control, and an easy kingside attack!` <br>**Blunder:** `Lock down e4 and launch your kingside plan with f3!` |

---

### Ch. 5 (Line 5.1): `scotch_kingside_majority` (**5 Player Moves**)
- **Name (`openings.lines.scotch_kingside_majority.name`):** `Roll the 4-vs-3 Kingside Majority (f4–f5!)`
- **`startFen`:** `r1b1k2r/ppp1nppp/3p2q1/2b1n3/3NP3/2P1B3/PP2BPPP/RN1Q1RK1 w kq - 2 10` *(Typical Scotch middlegame: White has 4 kingside pawns `e4,f2,g2,h2` vs Black's 3 `f7,g7,h7`)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `player` | `['f2f4']` | `['b1d2']` | **Prompt:** `This is the SOUL of the Scotch! You have a 4-vs-3 pawn majority on the kingside—push f4! to kick Black's Knight and launch the attack!` <br>**Hint:** `Push your f-pawn two squares to f4—gaining space with tempo on Black's e5 Knight!` <br>**Best:** `BOOM! f4! is the signature Scotch middlegame punch—kicking the Knight and mobilizing your kingside majority!` <br>**Blunder:** `Use your 4-vs-3 kingside majority! Push f4 to kick Black's Knight and seize space!` |
| 2 | `opponent` | `e5g4` | — | *(Auto-played: `10...Ng4` — attacking Be3)* |
| 3 | `player` | `['e2g4']` | `['e3c1']` | **Prompt:** `Black's Knight jumped to g4 attacking your e3 Bishop. Trade off their active Knight cleanly with your light-squared Bishop!` <br>**Hint:** `Capture the g4 Knight with your e2 Bishop!` <br>**Best:** `Smart Capablanca trade! Bxg4 eliminates Black's only active jumper and keeps your center solid.`<br>**Blunder:** `Don't let Black's Knight sit on g4 attacking Be3—capture it cleanly with Bxg4!` |
| 4 | `opponent` | `c8g4` | — | *(Auto-played: `11...Bxg4` — attacking your Queen!)* |
| 5 | `player` | `['d1d3']` | `['d1c2', 'd1d2']` | **Prompt:** `Black's Bishop attacked your Queen! Step her smoothly to d3 so she stays active and backs up your next pawn push.`<br>**Hint:** `Move your Queen up to d3—safe, active, and eyeing both wings!` <br>**Best:** `Smooth! Qd3 sidesteps the attack cleanly and gets ready to roll f5!` <br>**Blunder:** `Watch your Queen! Save her actively by stepping up to d3!` |
| 6 | `opponent` | `e8g8` | — | *(Auto-played: `12...O-O`)* |
| 7 | `player` | `['f4f5']` | `['b1d2']` | **Prompt:** `Black castled right into your storm! Push f5! to kick their Queen, choke their position, and open lines toward their King!` <br>**Hint:** `Push your f4 pawn forward to f5—hitting Black's Queen on g6!` <br>**Best:** `CRUSHING! f5! gains massive space with tempo and leaves Black suffocating!` <br>**Blunder:** `Keep rolling your kingside majority! Push f5 to attack Black's Queen with tempo!` |
| 8 | `opponent` | `g6f6` | — | *(Auto-played: `13...Qf6`)* |
| 9 | `player` | `['b1d2']` | `['h2h3']` | **Prompt:** `Bring your last sleeping piece into the fight! Develop your b1 Knight so your Rooks connect.`<br>**Hint:** `Develop your b1 Knight to d2!` <br>**Best:** `Scotch mastery unlocked! Connected Rooks, monster f5/e4 pawn roller, and a winning attack!` <br>**Blunder:** `Wake up your last sleeping piece—develop your b1 Knight to d2!` |

---

### Ch. 5 (Line 5.2): `scotch_endgame_c6_target` (**5 Player Moves**)
- **Name (`openings.lines.scotch_endgame_c6_target.name`):** `Endgame Essence: Freeze Black's Doubled c6 Pawns`
- **`startFen`:** `2r3k1/p1p2ppp/2p2n2/4p3/4P3/2N2P2/PPP3PP/3R2K1 w - - 0 18` *(Classic Scotch `4...Nf6 5.Nxc6 bxc6` endgame!)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `player` | `['g1f2']` | `['c3a4', 'd1d3']` | **Prompt:** `Queens are off—Capablanca's Golden Rule kicks in! Wake up your King immediately and march toward the center.`<br>**Hint:** `Step your King up to f2—in endgames, the King is a fighting piece!` <br>**Best:** `Grandmaster instinct! Kf2 activates your King right away before Black can organize.`<br>**Blunder:** `Don't leave your King snoozing in the corner—bring it into the endgame with Kf2!` |
| 2 | `opponent` | `g8f8` | — | *(Auto-played: `18...Kf8`)* |
| 3 | `player` | `['c3a4']` | `['f2e3']` | **Prompt:** `Look at Black's ruined doubled c6/c7 pawns from the Scotch! Reroute your Knight toward the monster c5 outpost to freeze them forever.`<br>**Hint:** `Hop your c3 Knight to a4—next stop: the unkickable c5 square!` <br>**Best:** `Brilliant plan! Na4 heads straight for c5 where Black's doubled pawns can never kick it!` <br>**Blunder:** `Target Black's doubled c-pawns! Reroute your Knight toward c5 via Na4!` |
| 4 | `opponent` | `f8e7` | — | *(Auto-played: `19...Ke7`)* |
| 5 | `player` | `['a4c5']` | `['f2e3']` | **Prompt:** `Land the plane! Plant your Knight on the dream c5 outpost to paralyze Black's entire queenside.`<br>**Hint:** `Jump your a4 Knight right into c5!` <br>**Best:** `PURE CAPABLANCA! Nc5 freezes c6 and c7 in place—Black's queenside is totally paralyzed!` <br>**Blunder:** `Claim that dream outpost right now—plant your Knight on c5!` |
| 6 | `opponent` | `c8b8` | — | *(Auto-played: `20...Rb8` — attacking b2)* |
| 7 | `player` | `['b2b3']` | `['c5d3']` | **Prompt:** `Black's Rook attacked your b2 pawn. Defend it calmly with a pawn so your Knight and Rook stay totally free!` <br>**Hint:** `Push your b-pawn one square to b3—solid and effortless!` <br>**Best:** `Ice cold! b3 guards b2 permanently without tying down a single piece.`<br>**Blunder:** `Watch b2! Defend it calmly with b3 so Black gets zero counterplay!` |
| 8 | `opponent` | `b8b5` | — | *(Auto-played: `21...Rb5` — attacking your c5 Knight)* |
| 9 | `player` | `['c5d3']` | `['c5a4']` | **Prompt:** `Black's Rook tried to kick your Knight! Retreat actively to d3—keeping an eye on e5, b4, and c5!` <br>**Hint:** `Step your c5 Knight back to d3—safe, centralized, and super flexible!` <br>**Best:** `Scotch Endgame Mastered! Active King, healthy pawns, and Black's doubled c-pawns are a permanent target!` <br>**Blunder:** `Don't hang your Knight to Rxb5! Retreat smoothly to d3!` |
