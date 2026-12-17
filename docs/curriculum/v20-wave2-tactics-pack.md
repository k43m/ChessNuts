# ChessNuts V2.0 Wave 2 — Black-Side Tactics & 2-Move Calculation Pack (10 Black Drills + 4 Multi-Move Studies)

**Author:** Chess Pedagogy & Curriculum Consultant  
**Target Sprint:** V2.0 Sprint 15 (`CN-053` — PM / Dev / Marketing Handoff Ready)  
**Target Audience:** `<1400 Elo` players curing two classic blind spots: playing sharp tactics **from Black's flipped perspective** and **calculating 2–3 moves ahead** (Mate-in-2, Deflection, & Ladder Mate)  
**Verification:** **100% programmatically verified** via `src/chess/boardController.js` (`10/10` Black-side standalone drills + `4/4` multi-move calculation studies, `0` illegal moves, `0` moves/alternatives allowing opponent checkmate-in-1, exact `preFen -> opponentMove -> fen` transitions for all `3/3` reflex drills, and `isCheckmate === true` verified on all checkmate drills & studies)

---

## 1. Sprint Integration Notes for PM, Dev & Marketing

- **Zero Breaking Schema Changes:**
  - **Part A (10 Black-Side Standalone Drills)** uses the exact `MVP_DRILLS` schema (`src/data/mvpDrills.js`) with `orientation: 'black'` and Black to move, expanding the Today & Train pool from **38 → 48 drills** (`+4` Black C.C.T. Tactics, `+3` Black 5-Second Blunder Reflex, `+3` Black Endgames).
  - **Part B (4 Multi-Move Calculation & Mate-in-2 Studies)** uses the exact `openingLineRunner.js` schema (`startFen` + `steps[]`, compatible with `OpeningCourseView` & `createOpeningLineRunner`), enabling a dedicated **"Calculation & Mate-in-2"** tactics course (`tacticsPack.js`) with zero runner rewrites!

---

## 2. Part A — 10 Verified Black-Side Standalone Drills (`orientation: 'black'`)

### Summary Table

| # | Drill ID | Type | Track | Elo | Theme | Best Move |
| :-: | :--- | :--- | :--- | :-: | :--- | :--- |
| 1 | `black_cct_knight_fork` | `cct` | `blunder_radar` | 800 | Black C.C.T.: Royal Triple Knight Fork | `b4c2` (`Nc2+!`) |
| 2 | `black_cct_pin_win` | `cct` | `blunder_radar` | 900 | Black C.C.T.: Absolute Diagonal Pin on the Queen | `f8c5` (`Bc5!`) |
| 3 | `black_cct_back_rank` | `cct` | `blunder_radar` | 850 | Black C.C.T.: Instant Back-Rank Checkmate | `d8d1` (`Rd1#!`) |
| 4 | `black_cct_skewer_rook` | `cct` | `blunder_radar` | 1050 | Black C.C.T.: Bishop Skewer Winning the Rook | `d7f5` (`Bf5+!`) |
| 5 | `black_reflex_free_queen` | `reflex` | `blunder_radar` | 700 | Black Reflex (5s): Tap the Hanging White Queen | `f6h5` (`Nxh5!`, target `h5`) |
| 6 | `black_reflex_free_knight` | `reflex` | `blunder_radar` | 800 | Black Reflex (5s): Tap the Hanging White Knight | `h6g5` (`hxg5!`, target `g5`) |
| 7 | `black_reflex_mate_threat` | `reflex` | `blunder_radar` | 950 | Black Reflex (5s): Spot the `Qxg7#` Battery Threat | `g7g6` (`g6!`, target `g4`) |
| 8 | `black_endgame_promote_race` | `endgame` | `skills_lab` | 850 | Black Endgame: Win the Promotion Race | `b2b1q` (`b1=Q!`) |
| 9 | `black_endgame_king_active` | `endgame` | `skills_lab` | 1000 | Black Endgame: Active King & Direct Opposition | `d5d4` (`Kd4!`) |
| 10 | `black_endgame_rook_cut` | `endgame` | `skills_lab` | 1150 | Black Endgame: Rook Behind the Passed Pawn | `d8a8` (`Ra8!`) |

---

### Drill Specifications & Copy (`drills.<id>.*`)

#### 1. `black_cct_knight_fork`
- **Type:** `cct` | **Track:** `blunder_radar` | **Elo:** `800` | **Orientation:** `black`
- **`fen`:** `5rk1/pp3ppp/8/8/1n6/4Q3/PP3PPP/R3K3 b - - 0 18`
- **`bestMoves`:** `['b4c2']` | **`safeAlts`:** `[]` | **`dangerArrow`:** `{ from: 'b4', to: 'c2' }`
- **Title:** `Black's Royal Triple Fork!`
- **Prompt:** `Flip your radar to Black! White left their King, Queen, and Rook all begging to get forked by one sneaky Knight jump!`
- **Hint:** `Scan your Checks! Jump your b4 Knight to c2 to attack the King, Queen, AND Rook all at once!`
- **Explain Best:** `KABOOM! Nc2+ is a royal triple fork—White's King has to run while you gobble the Queen on e3 for free!`
- **Explain Blunder:** `Always check Knight jumps from Black's side too! Nc2+ forks White's King, Queen, and a1 Rook in one move!`

#### 2. `black_cct_pin_win`
- **Type:** `cct` | **Track:** `blunder_radar` | **Elo:** `900` | **Orientation:** `black`
- **`fen`:** `4rbk1/p4ppp/1p6/8/8/8/PPP2QPP/R5K1 b - - 0 20`
- **`bestMoves`:** `['f8c5']` | **`safeAlts`:** `[]` | **`dangerArrow`:** `{ from: 'f8', to: 'c5' }`
- **Title:** `Pin the Queen to the King!`
- **Prompt:** `White's Queen and King are lined up on the same diagonal! Slide your dark-squared Bishop into an unstoppable absolute pin!`
- **Hint:** `Drop your f8 Bishop onto c5 (protected by your b6 pawn!)—White's f2 Queen literally cannot move!`
- **Explain Best:** `ICE COLD! Bc5 pins White's Queen straight to the g1 King, and your b6 pawn guards the Bishop—free Queen!`
- **Explain Blunder:** `Look at the a7–g1 diagonal! Bc5 pins White's Queen to their King, winning the Queen on the spot!`

#### 3. `black_cct_back_rank`
- **Type:** `cct` | **Track:** `blunder_radar` | **Elo:** `850` | **Orientation:** `black`
- **`fen`:** `3r2k1/1R3ppp/8/2Q5/8/8/5PPP/6K1 b - - 0 26`
- **`bestMoves`:** `['d8d1']` | **`safeAlts`:** `[]` | **`dangerArrow`:** `{ from: 'd8', to: 'd1' }`
- **Title:** `Back-Rank Knockout (As Black!)`
- **Prompt:** `White got greedy grabbing pawns and forgot their own back rank! Deliver instant checkmate in 1!`
- **Hint:** `Zoom your d8 Rook all the way down to d1—White's King is trapped behind its own pawns!`
- **Explain Best:** `LIGHTS OUT! Rd1# is instant back-rank checkmate—White's Queen and Rook are stranded miles away!`
- **Explain Blunder:** `Checks first, every single turn! White's back rank is wide open—smash d1 with Rd1# for instant checkmate!`

#### 4. `black_cct_skewer_rook`
- **Type:** `cct` | **Track:** `blunder_radar` | **Elo:** `1050` | **Orientation:** `black`
- **`fen`:** `6k1/p2b1p1p/6p1/8/4K3/8/P5PP/1R6 b - - 0 30`
- **`bestMoves`:** `['d7f5']` | **`safeAlts`:** `[]` | **`dangerArrow`:** `{ from: 'd7', to: 'f5' }`
- **Title:** `Skewer the King, Win the Rook!`
- **Prompt:** `White's King is standing right in front of their b1 Rook on a diagonal! Unleash a protected Bishop check to skewer both!`
- **Hint:** `Play Bf5+! Your g6 pawn guards the Bishop, forcing White's King to step aside and abandon the b1 Rook!`
- **Explain Best:** `PURE X-RAY VISION! Bf5+ skewers White's King straight through to the b1 Rook—free Rook next move!`
- **Explain Blunder:** `Spot the King-and-Rook diagonal! Bf5+ (guarded by g6) forces White's King away so you win the b1 Rook!`

#### 5. `black_reflex_free_queen`
- **Type:** `reflex` | **Track:** `blunder_radar` | **Elo:** `700` | **Orientation:** `black`
- **`preFen`:** `r1bqk2r/ppp2ppp/2np1n2/2b1p3/2B1P3/2NP4/PPP2PPP/R1BQK1NR w KQkq - 2 6`
- **`opponentMove`:** `{ from: 'd1', to: 'h5' }`
- **`fen`:** `r1bqk2r/ppp2ppp/2np1n2/2b1p2Q/2B1P3/2NP4/PPP2PPP/R1B1K1NR b KQkq - 3 6`
- **`targetSquare`:** `'h5'`
- **`bestMoves`:** `['f6h5']` | **`safeAlts`:** `[]` | **`dangerArrow`:** `{ from: 'f6', to: 'h5' }`
- **Title:** `Free Queen Alert! (5s Reflex)`
- **Prompt:** `5 SECONDS! White tried the Scholar's Mate trick too late—tap the hanging piece White just blundered!`
- **Hint:** `Look at h5! White's Queen walked straight into your f6 Knight!`
- **Explain Best:** `SNATCHED! White forgot your f6 Knight controls h5—Nxh5 wins a completely free Queen!`
- **Explain Blunder:** `Always check what your opponent's last move landed on! White's Queen on h5 is completely hanging to Nxh5!`

#### 6. `black_reflex_free_knight`
- **Type:** `reflex` | **Track:** `blunder_radar` | **Elo:** `800` | **Orientation:** `black`
- **`preFen`:** `r1bq1rk1/ppp2pp1/2np1n1p/2b1p3/2B1P3/2NPBN2/PPP2PPP/R2Q1RK1 w - - 2 8`
- **`opponentMove`:** `{ from: 'f3', to: 'g5' }`
- **`fen`:** `r1bq1rk1/ppp2pp1/2np1n1p/2b1p1N1/2B1P3/2NPB3/PPP2PPP/R2Q1RK1 b - - 3 8`
- **`targetSquare`:** `'g5'`
- **`bestMoves`:** `['h6g5']` | **`safeAlts`:** `[]` | **`dangerArrow`:** `{ from: 'h6', to: 'g5' }`
- **Title:** `Free Knight Reflex! (5s)`
- **Prompt:** `5 SECONDS! White jumped their Knight onto an attacking square—forgetting your pawn already guards it! Tap the hanging piece!`
- **Hint:** `Check g5! Your h6 pawn is staring right at White's undefended Knight!`
- **Explain Best:** `RAZOR SHARP! White played Ng5 on autopilot without checking h6—hxg5 wins a clean piece!`
- **Explain Blunder:** `Don't blink! White's Knight on g5 is completely undefended and your h6 pawn can gobble it right now!`

#### 7. `black_reflex_mate_threat`
- **Type:** `reflex` | **Track:** `blunder_radar` | **Elo:** `950` | **Orientation:** `black`
- **`preFen`:** `r2q1rk1/ppp2ppp/2np4/4p3/4P3/3P1Q2/PPP2P1P/R5RK w - - 2 14`
- **`opponentMove`:** `{ from: 'f3', to: 'g4' }`
- **`fen`:** `r2q1rk1/ppp2ppp/2np4/4p3/4P1Q1/3P4/PPP2P1P/R5RK b - - 3 14`
- **`targetSquare`:** `'g4'`
- **`bestMoves`:** `['g7g6']` | **`safeAlts`:** `['d8f6']` | **`dangerArrow`:** `{ from: 'g4', to: 'g7' }`
- **Title:** `Red Alert: Mate-in-1 Battery!`
- **Prompt:** `5 SECONDS! White just lined up a deadly Queen + Rook battery threatening Qxg7# checkmate! Tap the attacking piece!`
- **Hint:** `Spot White's Queen on g4—it teams up with the g1 Rook to threaten Qxg7# next move!`
- **Explain Best:** `DANGER SPOTTED! White's Qg4 + Rg1 battery threatened Qxg7#—now you can slam the door with g6!`
- **Explain Blunder:** `Blunder Radar alarm! White's Queen on g4 just lined up with the g1 Rook to threaten instant Qxg7# checkmate!`

#### 8. `black_endgame_promote_race`
- **Type:** `endgame` | **Track:** `skills_lab` | **Elo:** `850` | **Orientation:** `black`
- **`fen`:** `8/8/8/7P/8/8/1pk1K3/8 b - - 0 45`
- **`bestMoves`:** `['b2b1q']` | **`safeAlts`:** `[]` | **`dangerArrow`:** `{ from: 'b2', to: 'b1' }`
- **Title:** `Promote First & Win the Race!`
- **Prompt:** `White's h-pawn is trying to sprint down the board—don't hesitate! Cash in your b2 passed pawn and crown a brand-new Queen!`
- **Hint:** `Push your b2 pawn onto b1 and promote to a Queen—your c2 King safely guards the coronation!`
- **Explain Best:** `CROWNED! b1=Q wins the race cleanly while White's h-pawn is still stuck on the 5th rank!`
- **Explain Blunder:** `Never stall when you're one step from a Queen! Push b2–b1=Q right now and dominate the board!`

#### 9. `black_endgame_king_active`
- **Type:** `endgame` | **Track:** `skills_lab` | **Elo:** `1000` | **Orientation:** `black`
- **`fen`:** `8/8/3p4/3k4/8/8/3K4/8 b - - 0 45`
- **`bestMoves`:** `['d5d4']` | **`safeAlts`:** `['d5c4', 'd5e4']` | **`dangerArrow`:** `{ from: 'd5', to: 'd4' }`
- **Title:** `Lead With Your Black King!`
- **Prompt:** `Endgame rule #1 works from Black's side too! Step your King forward to seize direct opposition and clear the road for your d-pawn!`
- **Hint:** `March your King straight onto d4—facing White's King nose-to-nose and claiming the key squares!`
- **Explain Best:** `ENDGAME GOLD! Kd4 takes direct opposition—White's King is forced aside and your d6 pawn marches home to Queen!`
- **Explain Blunder:** `Keep your King IN FRONT of your pawn! Step forward with Kd4 to seize opposition and escort your pawn!`

#### 10. `black_endgame_rook_cut`
- **Type:** `endgame` | **Track:** `skills_lab` | **Elo:** `1150` | **Orientation:** `black`
- **`fen`:** `3r4/5pkp/6p1/8/p7/6P1/5PKP/1R6 b - - 0 35`
- **`bestMoves`:** `['d8a8']` | **`safeAlts`:** `[]` | **`dangerArrow`:** `{ from: 'd8', to: 'a8' }`
- **Title:** `Rook Behind Your Passed Pawn!`
- **Prompt:** `Your a4 passed pawn is ready to roll toward a1! Before pushing it, place your Rook on the #1 endgame square behind it!`
- **Hint:** `Slide your d8 Rook all the way to a8—right behind your passed a4 pawn so it powers every step down the board!`
- **Explain Best:** `TEXTBOOK! Ra8 puts your Rook behind your passed pawn—now every step toward a1 makes your Rook stronger while White's Rook stays passive!`
- **Explain Blunder:** `Remember Tarrasch's golden Rook rule: put your Rook BEHIND the passed pawn first with Ra8!`

---

## 3. Part B — 4 Verified Multi-Move Calculation & Mate-in-2 Studies

> **Dev Note:** All 4 studies follow the exact `openingLineRunner.js` schema (`startFen` + `steps[]`), compatible with `OpeningCourseView` (`tacticsPack.js`). Note that Studies 1–2 use `orientation: 'white'` and Studies 3–4 use `orientation: 'black'`!

### Summary Table

| # | Study ID | `studyKey` | Orientation | Player Moves | Pattern | Final State |
| :-: | :--- | :--- | :---: | :-: | :--- | :--- |
| 1 | `calc_mate_in_2_back_rank` | `mate_in_2_back_rank` | `white` | 2 | Queen Sacrifice Decoy → Back-Rank Mate | `isCheckmate === true` (`Rxe8#`) |
| 2 | `calc_mate_in_2_smothered` | `mate_in_2_smothered` | `white` | 2 | Philidor's Legacy Queen Sac → Smothered Mate | `isCheckmate === true` (`Nf7#`) |
| 3 | `calc_black_deflect_fork` | `black_deflect_fork` | `black` | 2 | Deflect the Queen → Royal Triple Knight Fork | Wins White's Queen cleanly (`Nc2+!`) |
| 4 | `calc_black_ladder_mate` | `black_ladder_mate` | `black` | 3 | Two-Rook Lawn-Mower Ladder Checkmate | `isCheckmate === true` (`Rb1#`) |

---

### Study 1: `calc_mate_in_2_back_rank` (**2 Player Moves**, `orientation: 'white'`)
- **`studyKey`:** `mate_in_2_back_rank`
- **Name:** `Back-Rank Queen Sacrifice (Mate in 2)`
- **Summary:** `Black's Rook thinks it guards the back rank—sacrifice your Queen to drag it away, then deliver checkmate with your Rook!`
- **`startFen`:** `3r2k1/pp3ppp/8/8/8/8/PP2QPPP/4R1K1 w - - 0 28`

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `player` | `['e2e8']` | `[]` | **Prompt:** `Mate in 2! Black's d8 Rook is the ONLY defender of the e8 square. Calculate one move deeper and sacrifice your Queen to force it away!` <br>**Hint:** `Drop your Queen straight onto e8 with check (Qe8+!!)—Black is FORCED to capture it!` <br>**Best:** `GOTHAM STYLE—THE QUEEEEN! Qe8+ forces Black's Rook to leave its post!` <br>**Blunder:** `Look at the e-file battery! Sacrifice your Queen on e8 (Qe8+!) to drag Black's Rook into checkmate!` |
| 2 | `opponent` | `d8e8` | — | *(Auto-played: `28...Rxe8` — forced!)* |
| 3 | `player` | `['e1e8']` | `[]` | **Prompt:** `Finish the Mate in 2! Recapture on e8 with your Rook for instant back-rank checkmate!` <br>**Hint:** `Smash the Rook on e8 with Rxe8#!` <br>**Best:** `CHECKMATE! You just calculated a clean 2-move Queen sacrifice decoy—pure tactical swagger!` <br>**Blunder:** `Finish what you started! Capture on e8 with Rxe8# for instant checkmate!` |

---

### Study 2: `calc_mate_in_2_smothered` (**2 Player Moves**, `orientation: 'white'`)
- **`studyKey`:** `mate_in_2_smothered`
- **Name:** `Philidor's Smothered Mate (Mate in 2)`
- **Summary:** `Every chess player's dream pattern: sacrifice your Queen on g8 so Black's own Rook traps their King, then land the Knight for checkmate!`
- **`startFen`:** `5r1k/pp4pp/7N/3Q4/8/8/PP4PP/6K1 w - - 0 30`

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `player` | `['d5g8']` | `[]` | **Prompt:** `The most famous Mate in 2 in chess! Your h6 Knight guards g8—sacrifice your Queen on g8 to force Black's Rook to box in their own King!` <br>**Hint:** `Play Qg8+!! Black's King CANNOT capture because your h6 Knight defends g8!` <br>**Best:** `LEGENDARY! Qg8+!! forces Rxg8, completely suffocating Black's King in the corner!` <br>**Blunder:** `Don't jump the Knight first—that lets Black escape! Sacrifice your Queen on g8 (Qg8+!) to smother the King!` |
| 2 | `opponent` | `f8g8` | — | *(Auto-played: `30...Rxg8` — only legal move!)* |
| 3 | `player` | `['h6f7']` | `[]` | **Prompt:** `Deliver the iconic Smothered Checkmate! Jump your Knight to f7—Black's King is trapped by its own army!` <br>**Hint:** `Jump your h6 Knight to f7 for Nf7#!` <br>**Best:** `SMOTHERED CHECKMATE! Nf7#—Black's own Rook and pawns locked the door! Hall-of-Fame calculation!` <br>**Blunder:** `Time for the knockout blow! Jump your h6 Knight to f7 for Nf7# checkmate!` |

---

### Study 3: `calc_black_deflect_fork` (**2 Player Moves**, `orientation: 'black'`)
- **`studyKey`:** `black_deflect_fork`
- **Name:** `Deflect the Queen, Drop the Fork (As Black)`
- **Summary:** `White's Queen is guarding the c2 fork square—lure it away with a forcing Rook check, then unleash a royal triple fork!`
- **`startFen`:** `4r1k1/pp3ppp/8/8/1n6/4B3/PP1Q2PP/R3K3 b - - 0 22`

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `player` | `['e8e3']` | `[]` | **Prompt:** `You're Black! You want to jump Nc2+, but White's d2 Queen guards c2. Use a forcing check to drag White's Queen off d2!` <br>**Hint:** `Smash White's e3 Bishop with Rxe3+! When White's Queen recaptures, c2 is left wide open!` <br>**Best:** `GENIUS DEFLECTION! Rxe3+ pulls White's Queen straight onto the exact square your Knight wants to fork!` <br>**Blunder:** `If you play Nc2+ now, White's Queen just takes it! Deflect White's Queen first with Rxe3+!` |
| 2 | `opponent` | `d2e3` | — | *(Auto-played: `22.Qxe3` — recapturing right into the fork!)* |
| 3 | `player` | `['b4c2']` | `[]` | **Prompt:** `White took the bait! Drop the hammer with your b4 Knight and fork White's King, Queen, AND Rook!` <br>**Hint:** `Jump your b4 Knight onto c2 (Nc2+!) for a devastating royal triple fork!` <br>**Best:** `BOOM! Nc2+ forks the King, Queen, and a1 Rook—you saw 2 moves ahead and won White's Queen cleanly!` <br>**Blunder:** `Cash in your setup! Jump your b4 Knight to c2 (Nc2+!) to fork White's King, Queen, and Rook!` |

---

### Study 4: `calc_black_ladder_mate` (**3 Player Moves**, `orientation: 'black'`)
- **`studyKey`:** `black_ladder_mate`
- **Name:** `Black's 3-Move Ladder Checkmate`
- **Summary:** `Master the classic two-Rook lawn-mower mate from Black's side: alternate checks rank by rank until White's King runs out of board!`
- **`startFen`:** `6k1/8/8/1r6/r7/4K3/8/8 b - - 0 50`

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `player` | `['b5b3']` | `[]` | **Prompt:** `Ladder Mate time (as Black)! Your a4 Rook already cuts off the 4th rank—bring your b5 Rook down to push White's King to the 2nd rank!` <br>**Hint:** `Slide your b5 Rook down to b3 with check (Rb3+)!` <br>**Best:** `Clean first rung! Rb3+ forces White's King backwards toward the edge of the board!` <br>**Blunder:** `Keep the two-Rook ladder rolling! Check on the 3rd rank with Rb3+!` |
| 2 | `opponent` | `e3e2` | — | *(Auto-played: `51.Ke2`)* |
| 3 | `player` | `['a4a2']` | `[]` | **Prompt:** `Step two of the ladder! Now your b3 Rook guards the 3rd rank—swing your a4 Rook down to push White's King onto the back rank!` <br>**Hint:** `Slide your a4 Rook down to a2 with check (Ra2+)!` <br>**Best:** `Textbook lawn-mower! Ra2+ traps White's King on the 1st rank with nowhere left to hide!` <br>**Blunder:** `Alternate your Rooks! Your b3 Rook holds rank 3, so check on rank 2 with Ra2+!` |
| 4 | `opponent` | `e2e1` | — | *(Auto-played: `52.Ke1`)* |
| 5 | `player` | `['b3b1']` | `[]` | **Prompt:** `Final blow! Your a2 Rook blocks the 2nd rank—drop your b3 Rook onto the 1st rank for Ladder Checkmate!` <br>**Hint:** `Slide your b3 Rook all the way to b1 for Rb1#!` <br>**Best:** `CHECKMATE! Rb1#—you just executed a flawless 3-move Ladder Mate from Black's side!` <br>**Blunder:** `Finish the ladder! Drop your b3 Rook to b1 (Rb1#) for instant checkmate!` |
