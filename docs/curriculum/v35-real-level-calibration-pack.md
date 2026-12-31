# ChessNuts V3.5 — Real-Level Calibration Pack (`600–950 Elo` Cluttered-Middlegame Survival Drills & Diagnostic Rules)

**Author:** Chess Pedagogy & Curriculum Consultant  
**Target Sprint:** V3.5 Sprint 22 (`CN-078` — Dev / UI / Marketing Handoff Ready)  
**Builds On:** [`v33-middlegame-analyzer-plan.md`](./v33-middlegame-analyzer-plan.md) & [`v34-360-weakness-progress-spec.md`](./v34-360-weakness-progress-spec.md)  
**Target Audience:** `600–950 Elo` Blitz & Rapid players who already know basic piece movement and openings, and lose the majority of their real games to **1-move tactical blindness on cluttered 20+ piece middlegame boards** (missed Mate-in-1s, leaving pieces hanging, missing undefended enemy pieces, and walking into simple mate batteries under 5+0 clock panic).

**Pedagogical Calibration Principle (Why V3.5 Exists):**
Empty 4-piece endgame boards make checkmates and hanging pieces artificially obvious. Real `600–950 Elo` Blitz games are messy 22-piece middlegames where board noise hides an instant `Qf6#`, an undefended Queen on `f4`, a corner Rook waiting for `...Qxa1+`, or a `Qh7#` battery. Every drill in Part A is engineered with **22–25 pieces on the board** inside authentic London, Caro-Kann, Italian, and Scotch pawn structures so players build **true real-game board vision**.

**Verification:** **100% programmatically verified** directly from this Markdown specification via `src/chess/boardController.js` (`12/12` drills, `22–25` pieces per board, `0` illegal moves, `0` `bestMoves` or `safeAlts` allowing an opponent checkmate-in-1 reply, `isCheckmate === true` confirmed on all `4/4` Mate-in-1 drills).

---

## Part A — 12 Brand-New Verified `600–950 Elo` Cluttered-Middlegame Survival Drills (`MVP_DRILLS` Schema)

> **Dev Handoff (`CN-079`):** All 12 drills use `type: 'cct'`, `track: 'blunder_radar'`, and Elo `650–900` (mapped to `eloBand` in `src/data/mvpDrills.js`), expanding the verified drill pool from **54 → 66 drills** with an exact **6 White + 6 Black** balance. Every `bestMoves` and `safeAlts` entry uses lowercase UCI strings; `dangerArrow` uses `{ from, to }` algebraic squares; copy resolves via `drills.<id>.{title, prompt, hint, explain_best, explain_blunder}`.

### Summary Matrix

| # | `id` | Group | Elo (`eloBand`) | Orientation | Pieces | `bestMoves` | `safeAlts` | `dangerArrow` | Core `600–950 Elo` Survival Habit |
| :-: | :--- | :--- | :-: | :---: | :-: | :--- | :--- | :--- | :--- |
| 1 | `blitz_m1_london_qf6` | Mate-in-1 | 650 | `white` | 24 | `['f3f6']` | `[]` | `{ from: 'f3', to: 'f6' }` | Punish weakened dark squares in a cluttered London (`Qf6#`) |
| 2 | `blitz_m1_back_rank_clutter` | Mate-in-1 | 700 | `white` | 22 | `['e1e8']` | `[]` | `{ from: 'e1', to: 'e8' }` | Spot back-rank `Re8#` through middlegame clutter |
| 3 | `blitz_m1_black_qg2` | Mate-in-1 | 750 | `black` | 23 | `['g5g2']` | `[]` | `{ from: 'g5', to: 'g2' }` | Deliver Bishop-backed `...Qxg2#` on an exposed King |
| 4 | `blitz_m1_black_back_rank` | Mate-in-1 | 800 | `black` | 24 | `['e8e1']` | `[]` | `{ from: 'e8', to: 'e1' }` | Punish a greedy queenside raid with `...Re1#` |
| 5 | `blitz_hang_free_queen` | Free Piece | 650 | `white` | 24 | `['c1f4']` | `[]` | `{ from: 'c1', to: 'f4' }` | Snatch an undefended Queen on a busy board (`Bxf4!`) |
| 6 | `blitz_hang_free_knight` | Free Piece | 750 | `white` | 23 | `['f3d4']` | `[]` | `{ from: 'f3', to: 'd4' }` | Punish a loose central Knight jump (`Nxd4!`) |
| 7 | `blitz_hang_black_free_rook` | Free Piece | 800 | `black` | 24 | `['f6a1']` | `[]` | `{ from: 'f6', to: 'a1' }` | Spot the long-diagonal undefended corner Rook (`...Qxa1+!`) |
| 8 | `blitz_hang_black_free_bishop` | Free Piece | 850 | `black` | 24 | `['a5g5']` | `[]` | `{ from: 'a5', to: 'g5' }` | Sweep across the 5th rank to win a loose Bishop (`...Qxg5!`) |
| 9 | `blitz_save_queen_attack` | Def. C.C.T. | 700 | `white` | 25 | `['d4d3']` | `['d4d2', 'd4d1']` | `{ from: 'c5', to: 'd4' }` | Rescue your attacked Queen to a safe active square (`Qd3!`) |
| 10 | `blitz_stop_enemy_mate_w` | Def. C.C.T. | 800 | `white` | 23 | `['g2g3']` | `['h2h3']` | `{ from: 'h4', to: 'h2' }` | Block Black's `...Qxh2#` battery cleanly (`g3!`) |
| 11 | `blitz_save_black_knight` | Def. C.C.T. | 850 | `black` | 24 | `['f6d5']` | `['f6d7']` | `{ from: 'e5', to: 'f6' }` | Escape a pawn fork/kick onto a safe central outpost (`...Nd5!`) |
| 12 | `blitz_stop_enemy_mate_b` | Def. C.C.T. | 900 | `black` | 25 | `['d7f6']` | `['g7g6', 'f7f5']` | `{ from: 'e4', to: 'h7' }` | Stop White's `Qxh7#` battery without blundering (`...Nf6!`) |

---

### Group 1 — 4 Instant Mate-in-1 in Cluttered Middlegames (`isCheckmate === true`)

#### 1. `blitz_m1_london_qf6`
- **Type:** `cct` | **Track:** `blunder_radar` | **Elo:** `650` | **Orientation:** `white`
- **`fen`:** `5r2/1bq1Npkp/1p2p1p1/2ppP1B1/8/2PB1Q2/PP3PPP/4R1K1 w - - 2 18`
- **`bestMoves`:** `['f3f6']`
- **`safeAlts`:** `[]`
- **`dangerArrow`:** `{ from: 'f3', to: 'f6' }`
- **Title:** `London Dark-Square Knockout`
- **Prompt:** `Total middlegame chaos—24 pieces everywhere! Ignore the queenside noise and scan your CHECKS first: Black wrecked their dark squares around the King!`
- **Hint:** `Your e5 pawn, g5 Bishop, and e7 Knight have Black's King locked in a dark-square cage! Slide your f3 Queen straight to f6 for INSTANT CHECKMATE!`
- **Explain Best:** `BOOM! Qf6# is pure checkmate! Your e5 pawn protects the Queen, your g5 Bishop covers h6, and your e7 Knight seals g8—lights out in one click!`
- **Explain Blunder:** `Never play slow moves when your opponent's King is trapped! Always scan checks first—Qf6# ends the game on the spot!`

#### 2. `blitz_m1_back_rank_clutter`
- **Type:** `cct` | **Track:** `blunder_radar` | **Elo:** `700` | **Orientation:** `white`
- **`fen`:** `6k1/1b3ppp/pn1p4/q1p5/2r5/1B1Q1N2/Pr3PPP/4RRK1 w - - 2 19`
- **`bestMoves`:** `['e1e8']`
- **`safeAlts`:** `[]`
- **`dangerArrow`:** `{ from: 'e1', to: 'e8' }`
- **Title:** `Back-Rank Sneak Attack`
- **Prompt:** `Black got greedy and sent BOTH Rooks hunting on your side of the board! Don't panic about your a2 pawn—look all the way down the open e-file!`
- **Hint:** `Black's King is trapped behind their f7–g7–h7 pawns with zero back-rank defenders! Launch your e1 Rook straight to e8 (Re8#)!`
- **Explain Best:** `CHECKMATE! Re8# punishes Black's greedy Rooks immediately! Always check the opponent's back rank before defending random pawns!`
- **Explain Blunder:** `Stop defending pawns when you have a checkmate on the board! Black abandoned their 8th rank—slam Re8# for an instant win!`

#### 3. `blitz_m1_black_qg2`
- **Type:** `cct` | **Track:** `blunder_radar` | **Elo:** `750` | **Orientation:** `black`
- **`fen`:** `5rk1/1b2bppp/1p1pp3/4N1q1/Q1PP4/2NB4/1P3PPP/4R1K1 b - - 2 18`
- **`bestMoves`:** `['g5g2']`
- **`safeAlts`:** `[]`
- **`dangerArrow`:** `{ from: 'g5', to: 'g2' }`
- **Title:** `Sniper Bishop + Queen Mate`
- **Prompt:** `White's Knight jumped forward looking flashy and abandoned their King! Your b7 Bishop is a hidden sniper—spot the 1-move checkmate through the clutter!`
- **Hint:** `Trace your b7 Bishop straight down the long diagonal to g2! Smash g2 with your g5 Queen (...Qxg2#) for instant checkmate!`
- **Explain Best:** `SNIPER CHECKMATE! ...Qxg2# wins immediately because your b7 Bishop guards the Queen and White's King has zero escape squares!`
- **Explain Blunder:** `Don't get distracted by White's central pieces! Your b7 Bishop aims straight at g2—deliver ...Qxg2# right now!`

#### 4. `blitz_m1_black_back_rank`
- **Type:** `cct` | **Track:** `blunder_radar` | **Elo:** `800` | **Orientation:** `black`
- **`fen`:** `2r1r1k1/1R3ppp/1pp2n2/q2p4/N2P1B2/1QR5/PPP2PPP/6K1 b - - 2 18`
- **`bestMoves`:** `['e8e1']`
- **`safeAlts`:** `[]`
- **`dangerArrow`:** `{ from: 'e8', to: 'e1' }`
- **Title:** `Caro-Kann Back-Rank Punishment`
- **Prompt:** `White threw their Queen and BOTH Rooks at your queenside—and forgot to leave a single defender on the 1st rank! Punish them in one move!`
- **Hint:** `Look at White's boxed-in King on g1 behind f2–g2–h2! Drop your e8 Rook all the way down the open e-file with ...Re1#!`
- **Explain Best:** `ICE COLD! ...Re1# ends the game on the spot! When your opponent goes all-in on one side of the board, ALWAYS check their back rank!`
- **Explain Blunder:** `Never panic and defend b6 when you have checkmate in 1! White left the 1st rank wide open—slam ...Re1#!`

---

### Group 2 — 4 Spot the Free Undefended Piece (`650–850 Elo`)

#### 5. `blitz_hang_free_queen`
- **Type:** `cct` | **Track:** `blunder_radar` | **Elo:** `650` | **Orientation:** `white`
- **`fen`:** `5rk1/1p2bppp/2n5/2ppP3/3P1q2/2PB1N2/1P2QPPP/2B2RK1 w - - 2 16`
- **`bestMoves`:** `['c1f4']`
- **`safeAlts`:** `[]`
- **`dangerArrow`:** `{ from: 'c1', to: 'f4' }`
- **Title:** `Free Queen in Plain Sight!`
- **Prompt:** `In 5-minute Blitz, opponents drop Queens on busy boards ALL the time—if you actually scan CAPTURES! Black just parked their Queen on an undefended square. Grab her!`
- **Hint:** `Look at your sleepy c1 Bishop! Its diagonal to f4 is wide open—capture Black's completely undefended Queen with Bxf4!`
- **Explain Best:** `THANK YOU VERY MUCH! Bxf4 scoops up a completely free Queen! Always scan your back-rank Bishops—they love sniping careless Queens!`
- **Explain Blunder:** `You walked right past a FREE QUEEN! Before moving anything else, scan every capture—your c1 Bishop wins Black's Queen with Bxf4!`

#### 6. `blitz_hang_free_knight`
- **Type:** `cct` | **Track:** `blunder_radar` | **Elo:** `750` | **Orientation:** `white`
- **`fen`:** `4r1k1/1pq1bppp/2p2n2/8/2BnP3/2N2N2/1PP1QPPP/5RK1 w - - 2 16`
- **`bestMoves`:** `['f3d4']`
- **`safeAlts`:** `[]`
- **`dangerArrow`:** `{ from: 'f3', to: 'd4' }`
- **Title:** `Punish the Loose Central Jump`
- **Prompt:** `Black just jumped their Knight onto d4 attacking your Queen—classic Blitz hope chess! Don't blindly run away; check if that scary Knight is even defended!`
- **Hint:** `Count Black's defenders on d4: ZERO! Don't retreat your Queen—just chop the free Knight off the board with Nxd4!`
- **Explain Best:** `CLEAN PIECE UP! Nxd4 removes the threat to your Queen AND wins a totally undefended Knight—always check if you can capture the attacker first!`
- **Explain Blunder:** `Never reflex-retreat when an enemy piece attacks you! Check if it's hanging first—Black's d4 Knight has ZERO defenders, so Nxd4 wins a free piece!`

#### 7. `blitz_hang_black_free_rook`
- **Type:** `cct` | **Track:** `blunder_radar` | **Elo:** `800` | **Orientation:** `black`
- **`fen`:** `r4rk1/pp1b1ppp/2n2q2/8/8/1B1QBN2/P1PN1PPP/R3K2R b KQ - 2 14`
- **`bestMoves`:** `['f6a1']`
- **`safeAlts`:** `[]`
- **`dangerArrow`:** `{ from: 'f6', to: 'a1' }`
- **Title:** `Corner Rook Heist (...Qxa1+!)`
- **Prompt:** `White forgot to castle AND left the long diagonal wide open! Scan your Queen's checks and captures all the way to the corner of the board!`
- **Hint:** `Look from your f6 Queen straight down to a1! White's a1 Rook is completely undefended—snatch it WITH CHECK (...Qxa1+)!`
- **Explain Best:** `ROBBERY IN BROAD DAYLIGHT! ...Qxa1+ wins a clean Rook with check! Always scan the full board diagonals—corners hide free Rooks all the way to 1200 Elo!`
- **Explain Blunder:** `Tunnel vision! Don't only look at the center—your f6 Queen can fly all the way to a1 and steal White's undefended Rook with check (...Qxa1+)!`

#### 8. `blitz_hang_black_free_bishop`
- **Type:** `cct` | **Track:** `blunder_radar` | **Elo:** `850` | **Orientation:** `black`
- **`fen`:** `5rk1/1p2bppp/2nppn2/q5B1/3P4/2PB4/1P1NQPPP/4R1K1 b - - 2 16`
- **`bestMoves`:** `['a5g5']`
- **`safeAlts`:** `[]`
- **`dangerArrow`:** `{ from: 'a5', to: 'g5' }`
- **Title:** `5th-Rank Queen Sweep`
- **Prompt:** `White autopiloted Bg5 hoping to pin your Knight—without noticing your Queen on the far side of the board! Spot the free horizontal capture!`
- **Hint:** `Look straight across the 5th rank from your a5 Queen to g5! White's g5 Bishop has ZERO defenders—take it for free with ...Qxg5!`
- **Explain Best:** `HORIZONTAL SNIPE! ...Qxg5 scoops up a completely free Bishop! Players under 1000 miss sideways Queen captures constantly—now YOU won't!`
- **Explain Blunder:** `Don't miss sideways Queen vision! The entire 5th rank is wide open and White's g5 Bishop is undefended—grab it with ...Qxg5!`

---

### Group 3 — 4 Defensive C.C.T.: Save Your Hanging Piece / Stop Mate-in-1 (`700–900 Elo`)

#### 9. `blitz_save_queen_attack`
- **Type:** `cct` | **Track:** `blunder_radar` | **Elo:** `700` | **Orientation:** `white`
- **`fen`:** `5rk1/1b1nqppp/3ppn2/1pb5/3QPB2/2N5/1PP1BPPP/4R1K1 w - - 2 16`
- **`bestMoves`:** `['d4d3']`
- **`safeAlts`:** `['d4d2', 'd4d1']`
- **`dangerArrow`:** `{ from: 'c5', to: 'd4' }`
- **Title:** `Danger Radar: Rescue Your Queen!`
- **Prompt:** `RED ALERT! Black just played ...Bc5 attacking your Queen on d4—and almost every forward square is a trap! Move her to a SAFE, active square right now!`
- **Hint:** `Don't jump sideways into Black's pawns or Bishop! Pull your Queen back one step to d3 (Qd3!)—it's 100% safe, defends e4, and keeps her active!`
- **Explain Best:** `CLUTCH SAVE! Qd3 rescues your Queen to a rock-solid, active square that keeps defending your e4 pawn and stays clear of every Black trap!`
- **Explain Blunder:** `OUCH—Queen alert! Black's c5 Bishop is attacking your Queen, and forward squares like c4, a4, d5, or e3 are all covered! Retreat safely with Qd3!`

#### 10. `blitz_stop_enemy_mate_w`
- **Type:** `cct` | **Track:** `blunder_radar` | **Elo:** `800` | **Orientation:** `white`
- **`fen`:** `5rk1/1bpn1ppp/1p1bp3/8/2P1P2q/2NB4/1PQ2PPP/5RK1 w - - 2 16`
- **`bestMoves`:** `['g2g3']`
- **`safeAlts`:** `['h2h3']`
- **`dangerArrow`:** `{ from: 'h4', to: 'h2' }`
- **Title:** `Emergency Block: Stop ...Qxh2#!`
- **Prompt:** `STOP EVERYTHING! Black lined up a deadly Bd6 + Qh4 battery threatening ...Qxh2# on the very next move! Defend your King AND kick their Queen!`
- **Hint:** `Push g3! It slams the door on Black's d6 Bishop diagonal AND attacks Black's h4 Queen at the exact same time!`
- **Explain Best:** `LIFE SAVER! g3 shuts down ...Qxh2# instantly AND boots Black's Queen out of your kingside—clean defense with tempo!`
- **Explain Blunder:** `YOU WALKED INTO CHECKMATE! Black's d6 Bishop and h4 Queen threaten ...Qxh2# next move—slam the diagonal shut immediately with g3!`

#### 11. `blitz_save_black_knight`
- **Type:** `cct` | **Track:** `blunder_radar` | **Elo:** `850` | **Orientation:** `black`
- **`fen`:** `4r1k1/ppq1bppp/2p2n2/4P3/3P4/7P/PP1NBPP1/2BQR1K1 b - - 0 15`
- **`bestMoves`:** `['f6d5']`
- **`safeAlts`:** `['f6d7']`
- **`dangerArrow`:** `{ from: 'e5', to: 'f6' }`
- **Title:** `Escape the Pawn Kick to an Outpost`
- **Prompt:** `White just shoved e5 attacking your f6 Knight! Don't jump onto a blunder square (e4, g4, and h5 are ALL attacked)—hop onto the safe central outpost!`
- **Hint:** `White's e5 push left the d5 square wide open—and your c6 pawn guards it! Hop straight to d5 (...Nd5!) for a monster safe Knight!`
- **Explain Best:** `TEXTBOOK COUNTERPLAY! ...Nd5 saves your Knight AND lands on an unshakable central outpost guarded by c6—turning defense into strength!`
- **Explain Blunder:** `Danger check! White's e5 pawn is about to eat your f6 Knight, and jumping to e4, g4, or h5 drops it for free! Hop safely into the center with ...Nd5!`

#### 12. `blitz_stop_enemy_mate_b`
- **Type:** `cct` | **Track:** `blunder_radar` | **Elo:** `900` | **Orientation:** `black`
- **`fen`:** `5rk1/pp1nbppp/2p1p3/3p4/3PQ3/2PB1N2/PP3PPP/2B2RK1 b - - 2 14`
- **`bestMoves`:** `['d7f6']`
- **`safeAlts`:** `['g7g6', 'f7f5']`
- **`dangerArrow`:** `{ from: 'e4', to: 'h7' }`
- **Title:** `Defuse the Qh7# Battery`
- **Prompt:** `DANGER RADAR! White lined up Bd3 + Qe4 threatening Qxh7# in ONE move! Warning: ...h6 still gets mated! Find the cleanest defense that saves your King AND kicks the Queen!`
- **Hint:** `Jump your d7 Knight to f6 (...Nf6!)—it guards h7 with ZERO pawn weaknesses AND attacks White's e4 Queen at the same time!`
- **Explain Best:** `GRANDMASTER DEFENSE! ...Nf6 guards h7 cleanly, keeps your kingside pawns intact, AND forces White's Queen to retreat! (...g6 and ...f5 also stay safe.)`
- **Explain Blunder:** `CHECKMATE INCOMING! White threatens Qxh7# (and ...h6 STILL allows Qh7#)! Bring your Knight to defend h7 with ...Nf6!`

---

### Machine-Readable `MVP_DRILLS` Export Snippet (Dev Copy-Paste Reference)

```js
// V3.5 — 600–950 Elo Cluttered-Middlegame Survival Pack (+12 drills -> 66 total)
export const V35_CLUTTERED_DRILLS = [
  { id: 'blitz_m1_london_qf6', type: 'cct', track: 'blunder_radar', eloBand: 650, orientation: 'white', fen: '5r2/1bq1Npkp/1p2p1p1/2ppP1B1/8/2PB1Q2/PP3PPP/4R1K1 w - - 2 18', bestMoves: ['f3f6'], safeAlts: [], dangerArrow: { from: 'f3', to: 'f6' } },
  { id: 'blitz_m1_back_rank_clutter', type: 'cct', track: 'blunder_radar', eloBand: 700, orientation: 'white', fen: '6k1/1b3ppp/pn1p4/q1p5/2r5/1B1Q1N2/Pr3PPP/4RRK1 w - - 2 19', bestMoves: ['e1e8'], safeAlts: [], dangerArrow: { from: 'e1', to: 'e8' } },
  { id: 'blitz_m1_black_qg2', type: 'cct', track: 'blunder_radar', eloBand: 750, orientation: 'black', fen: '5rk1/1b2bppp/1p1pp3/4N1q1/Q1PP4/2NB4/1P3PPP/4R1K1 b - - 2 18', bestMoves: ['g5g2'], safeAlts: [], dangerArrow: { from: 'g5', to: 'g2' } },
  { id: 'blitz_m1_black_back_rank', type: 'cct', track: 'blunder_radar', eloBand: 800, orientation: 'black', fen: '2r1r1k1/1R3ppp/1pp2n2/q2p4/N2P1B2/1QR5/PPP2PPP/6K1 b - - 2 18', bestMoves: ['e8e1'], safeAlts: [], dangerArrow: { from: 'e8', to: 'e1' } },
  { id: 'blitz_hang_free_queen', type: 'cct', track: 'blunder_radar', eloBand: 650, orientation: 'white', fen: '5rk1/1p2bppp/2n5/2ppP3/3P1q2/2PB1N2/1P2QPPP/2B2RK1 w - - 2 16', bestMoves: ['c1f4'], safeAlts: [], dangerArrow: { from: 'c1', to: 'f4' } },
  { id: 'blitz_hang_free_knight', type: 'cct', track: 'blunder_radar', eloBand: 750, orientation: 'white', fen: '4r1k1/1pq1bppp/2p2n2/8/2BnP3/2N2N2/1PP1QPPP/5RK1 w - - 2 16', bestMoves: ['f3d4'], safeAlts: [], dangerArrow: { from: 'f3', to: 'd4' } },
  { id: 'blitz_hang_black_free_rook', type: 'cct', track: 'blunder_radar', eloBand: 800, orientation: 'black', fen: 'r4rk1/pp1b1ppp/2n2q2/8/8/1B1QBN2/P1PN1PPP/R3K2R b KQ - 2 14', bestMoves: ['f6a1'], safeAlts: [], dangerArrow: { from: 'f6', to: 'a1' } },
  { id: 'blitz_hang_black_free_bishop', type: 'cct', track: 'blunder_radar', eloBand: 850, orientation: 'black', fen: '5rk1/1p2bppp/2nppn2/q5B1/3P4/2PB4/1P1NQPPP/4R1K1 b - - 2 16', bestMoves: ['a5g5'], safeAlts: [], dangerArrow: { from: 'a5', to: 'g5' } },
  { id: 'blitz_save_queen_attack', type: 'cct', track: 'blunder_radar', eloBand: 700, orientation: 'white', fen: '5rk1/1b1nqppp/3ppn2/1pb5/3QPB2/2N5/1PP1BPPP/4R1K1 w - - 2 16', bestMoves: ['d4d3'], safeAlts: ['d4d2', 'd4d1'], dangerArrow: { from: 'c5', to: 'd4' } },
  { id: 'blitz_stop_enemy_mate_w', type: 'cct', track: 'blunder_radar', eloBand: 800, orientation: 'white', fen: '5rk1/1bpn1ppp/1p1bp3/8/2P1P2q/2NB4/1PQ2PPP/5RK1 w - - 2 16', bestMoves: ['g2g3'], safeAlts: ['h2h3'], dangerArrow: { from: 'h4', to: 'h2' } },
  { id: 'blitz_save_black_knight', type: 'cct', track: 'blunder_radar', eloBand: 850, orientation: 'black', fen: '4r1k1/ppq1bppp/2p2n2/4P3/3P4/7P/PP1NBPP1/2BQR1K1 b - - 0 15', bestMoves: ['f6d5'], safeAlts: ['f6d7'], dangerArrow: { from: 'e5', to: 'f6' } },
  { id: 'blitz_stop_enemy_mate_b', type: 'cct', track: 'blunder_radar', eloBand: 900, orientation: 'black', fen: '5rk1/pp1nbppp/2p1p3/3p4/3PQ3/2PB1N2/PP3PPP/2B2RK1 b - - 2 14', bestMoves: ['d7f6'], safeAlts: ['g7g6', 'f7f5'], dangerArrow: { from: 'e4', to: 'h7' } },
];
```

---

## Part B — Copy & Calibration Specs for 2 New V3.5 Diagnostic Rules (`analyzer.advice.*`)

### B.1 Rule Definitions & Priority Calibration (`evaluateCoachDiagnostics` — Rules #12 & #13)

Both rules extend the V3.4 360° Diagnostic Matrix (`src/integrations/careerAnalyzer.js`) while remaining 100% backward-compatible with all 11 existing rules.

| # | `ruleId` | `category` | `severity` | Exact Trigger Threshold & Guard | `priorityScore` Formula (`0–100`) | Target (`targetType` / `targetId`) | Exact `{placeholder}` Params |
| :-: | :--- | :---: | :---: | :--- | :--- | :--- | :--- |
| 12 | `blitz_vs_rapid_gap` | `clock` | `high` | `rapidElo > 0` **AND** `blitzElo > 0` **AND** `(rapidElo - blitzElo) >= 150` | `clamp(78 + Math.max(0, gap - 150) * 0.12, 78, 94)` *(e.g. `HK43M`: `901 - 613 = 288` → `score: 94`, top-tier priority!)* | `sparring` / `sparring_bot` | `{ rapidElo, blitzElo, gap }` |
| 13 | `hanging_pieces_missed_tactics` | `tactics` | `high` | `blunderSummary !== null` **AND** (`blunderSummary.missedMates >= 1` **OR** `blunderSummary.hangingPieces >= 2`) | **`96`** *(fixed high-conviction priority when real-game scan catches concrete hanging-piece / missed-mate blunders — guarantees **Priority #1** for `<900 Elo` players!)* | `tab` / `review` | `{ total, missedMates, hangingPieces }` |

#### Pedagogical Calibration Notes for Dev (`CN-079`)
1. **`<900 Elo` Priority Rebalance:** When real-game blunder scanning (`blunderSummary`) detects concrete missed mates (`>= 1`) or hanging pieces (`>= 2`), `hanging_pieces_missed_tactics` (`priorityScore: 96`) MUST outrank strategic clock/castling advice. At `600–900 Elo`, fixing 1-move hanging pieces and missed Mate-in-1s produces the single fastest Elo jump (`+150–250 Elo`) before fine-tuning move-12 middlegame plans.
2. **`blitz_vs_rapid_gap` Psychological Unlock:** A `>= 150`-point Rapid-over-Blitz gap (e.g., Rapid `901` vs Blitz `613`, gap `288`) is *encouraging* evidence: the player already possesses `900+` chess understanding — their Blitz rating is strictly a **5+0 time-pressure / hesitation bottleneck**. Routing them straight to the **Timed Sparring Bot (`3+2` / `5+0`)** lets them train fast, calm C.C.T. decisions under a real digital clock without risking rated Elo.
3. **Target Routing Update (`src/app.js`):** Ensure `targetType: 'tab'`, `targetId: 'review'` switches to the Mistake Review Queue tab (`profileStore.setActiveTab('review')`), where newly scanned Chess.com hanging-piece and missed-mate blunders are queued for 1-tap Revenge Drills.

---

### B.2 Crisp English Source Copy (`locales/en.json` — Marketing Handoff for `CN-081`)

All copy uses energetic, supportive Coach Squirrel ("Master Nutty") tone with zero raw engine jargon and exact `{placeholder}` tokens preserved.

12. **`analyzer.advice.blitz_vs_rapid_gap`** (`category: 'clock'`, `severity: 'high'`, target: `sparring` / `sparring_bot`)
    - **`title`:** `Clock Panic Gap: Rapid {rapidElo} vs. Blitz {blitzElo}`
    - **`body`:** `Your Rapid rating ({rapidElo}) is {gap} points higher than your Blitz ({blitzElo})! That proves you ALREADY have the chess brain—5+0 clock panic is the only thing holding your Blitz Elo back. Build calm, fast instincts against our timed Sparring Bot!`
    - **`action`:** `Train Under Clock (Sparring Bot)`
    - **`off_app`:** `Off-App Habit: Play 5+3 or 3+2 increment Blitz for 7 days to kill time panic, and force a 1-second C.C.T. scan on every move instead of freezing for 20 seconds!`
    - *Exact Params:* `{ rapidElo, blitzElo, gap }`

13. **`analyzer.advice.hanging_pieces_missed_tactics`** (`category: 'tactics'`, `severity: 'high'`, `priorityScore: 96`, target: `tab` / `review`)
    - **`title`:** `Blunder Scan Alert: {total} One-Move Tactics Missed`
    - **`body`:** `Your real-game scan caught {missedMates} missed checkmate(s) and {hangingPieces} hanging-piece blunder(s) ({total} tactical slips total)! Fixing these 1-move blind spots is the fastest +200 Elo jump in chess—drill your own mistakes right now!`
    - **`action`:** `Drill My Scanned Blunders`
    - **`off_app`:** `Off-App Habit: Before touching ANY piece in Blitz, run a 1-second Blunder Check—(1) Do I have Mate-in-1? (2) Did they leave a piece undefended? (3) Is my square safe?`
    - *Exact Params:* `{ total, missedMates, hangingPieces }`

#### JSON Block for Direct `locales/en.json` Integration

```json
{
  "analyzer": {
    "advice": {
      "blitz_vs_rapid_gap": {
        "title": "Clock Panic Gap: Rapid {rapidElo} vs. Blitz {blitzElo}",
        "body": "Your Rapid rating ({rapidElo}) is {gap} points higher than your Blitz ({blitzElo})! That proves you ALREADY have the chess brain—5+0 clock panic is the only thing holding your Blitz Elo back. Build calm, fast instincts against our timed Sparring Bot!",
        "action": "Train Under Clock (Sparring Bot)",
        "off_app": "Off-App Habit: Play 5+3 or 3+2 increment Blitz for 7 days to kill time panic, and force a 1-second C.C.T. scan on every move instead of freezing for 20 seconds!"
      },
      "hanging_pieces_missed_tactics": {
        "title": "Blunder Scan Alert: {total} One-Move Tactics Missed",
        "body": "Your real-game scan caught {missedMates} missed checkmate(s) and {hangingPieces} hanging-piece blunder(s) ({total} tactical slips total)! Fixing these 1-move blind spots is the fastest +200 Elo jump in chess—drill your own mistakes right now!",
        "action": "Drill My Scanned Blunders",
        "off_app": "Off-App Habit: Before touching ANY piece in Blitz, run a 1-second Blunder Check—(1) Do I have Mate-in-1? (2) Did they leave a piece undefended? (3) Is my square safe?"
      }
    }
  }
}
```
