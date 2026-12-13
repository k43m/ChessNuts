# ChessNuts V1.7 — The Caro-Kann Defense 5-Chapter Mastery Course (+7 Verified Lines)

**Author:** Chess Pedagogy & Curriculum Consultant  
**Target Sprint:** V1.7 Sprint 10 (`CN-038` — PM & Dev Handoff Ready)  
**Opening ID:** `caro_kann` (`1000_to_1400`, `black`, ECO `B12`)  
**Verification:** **100% programmatically verified** via `src/chess/boardController.js` (`7/7` new lines, `35/35` new player steps, `0` illegal moves, `0` `safeAlts` allowing checkmate in 1)  
**Total Caro-Kann Course After V1.7:** **5 Chapters / 10 Lines / 51 Interactive Player Moves** *(3 existing live lines preserved with zero breaking ID changes + 7 brand-new 5-move lines)*

---

## 1. Full 5-Chapter Architecture (`getOpeningCourse('caro_kann')`)

> **Dev Note:** Preserve existing line IDs (`caro_kann_advance_setup`, `caro_kann_exchange_plan`, `caro_kann_smash_hillbilly`) so zero saved user mastery is lost! Simply map the 10 lines across 5 chapters (2 studies per chapter) in `src/data/openingLibrary.js`.

| Chapter | Chapter Title (`openings.course.chapters.carokann_ch*`) | Line A (Study 1) | Line B (Study 2) | Core Mastery Goal |
| :-: | :--- | :--- | :--- | :--- |
| **Ch. 1** | `Ch. 1: The Advance Variation (3.e5)` | `caro_kann_advance_setup` *(live — 6m)* | `caro_kann_advance_c5_pressure` *(NEW — 5m)* | Free your light-squared Bishop (`...Bf5`) and smash White's `d4` chain with `...c5!`, `...Nc6`, and `...Qb6` |
| **Ch. 2** | `Ch. 2: Exchange & Classical Mainlines` | `caro_kann_exchange_plan` *(live — 5m)* | `caro_kann_classical_bf5` *(NEW — 5m)* | Build a rock-solid Carlsbad shell vs Exchange & neutralize `3.Nc3` with `4...Bf5!` and `5...Bg6` |
| **Ch. 3** | `Ch. 3: Smashing Gambits & Two Knights` | `caro_kann_smash_hillbilly` *(live — 5m)* | `caro_kann_two_knights_bg4` *(NEW — 5m)* | Crush the Hillbilly Attack (`2.Bc4?!`) and defuse the Two Knights (`3.Nf3`) with the calm `3...Bg4!` pin |
| **Ch. 4** | `Ch. 4: Sharp Sidelines (Fantasy & Panov)` | `caro_kann_vs_fantasy_f3` *(NEW — 5m)* | `caro_kann_vs_panov_c4` *(NEW — 5m)* | Rip open the Fantasy `3.f3?!` with `4...e5!` & blockade White's isolated `d4` pawn against the Panov `4.c4` |
| **Ch. 5** | `Ch. 5: Caro-Kann Plans & Endgames` | `caro_kann_minority_attack` *(NEW — 5m)* | `caro_kann_endgame_light_bishop` *(NEW — 5m)* | Master Capablanca's **Minority Attack (`...b5–b4!`)** & trade off your bad Bishop to dominate the light squares |

---

## 2. The 7 Brand-New Verified 5-Move Lines

---

### Ch. 1 (Line 1.2): `caro_kann_advance_c5_pressure` (**5 Player Moves**)
- **Name (`openings.lines.caro_kann_advance_c5_pressure.name`):** `Smash the d4 Center with ...c5! & ...Qb6`
- **`startFen`:** `rn1qkbnr/pp3ppp/2p1p3/3pPb2/3P4/5N2/PPP2PPP/RNBQKB1R w KQkq - 0 5` *(after `1.e4 c6 2.d4 d5 3.e5 Bf5 4.Nf3 e6`)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `opponent` | `c2c3` | — | *(Auto-played: `5.c3` — reinforcing the d4 pawn chain)* |
| 2 | `player` | `['c6c5']` | `['b8d7']` | **Prompt:** `White built a big d4–e5 pawn wall. Time for the signature Caro-Kann counterpunch—attack the base of their chain right now!` <br>**Hint:** `Push your c-pawn forward to c5 to challenge White's d4 pawn!` <br>**Best:** `BOOM! ...c5! is the heartbeat of the Caro-Kann—never let White keep their center for free!` <br>**Blunder:** `Don't play passively behind White's e5 pawn! Strike at d4 immediately with ...c5!` |
| 3 | `opponent` | `f1e2` | — | *(Auto-played: `6.Be2`)* |
| 4 | `player` | `['b8c6']` | `['d8b6', 'c5d4']` | **Prompt:** `Keep piling the pressure onto White's d4 pawn! Develop your queenside Knight so two attackers stare at d4.` <br>**Hint:** `Bring your b8 Knight out to c6!` <br>**Best:** `Textbook! ...Nc6 develops with purpose and cranks up the heat on d4!` <br>**Blunder:** `Add another attacker to d4 while developing—bring your b8 Knight to c6!` |
| 5 | `opponent` | `e1g1` | — | *(Auto-played: `7.O-O`)* |
| 6 | `player` | `['d8b6']` | `['c5d4', 'g8e7']` | **Prompt:** `Bring in the heavy artillery! Swing your Queen out to pile a THIRD attacker onto d4 AND x-ray White's b2 pawn!` <br>**Hint:** `Move your Queen to b6—hitting both d4 and b2!` <br>**Best:** `Pure GothamChess pressure! ...Qb6 forces White onto the defensive immediately!` <br>**Blunder:** `Turn up the heat on d4 and b2—swing your Queen out to b6!` |
| 7 | `opponent` | `d4c5` | — | *(Auto-played: `8.dxc5` — White cracks and releases the tension!)* |
| 8 | `player` | `['f8c5']` | `[]` | **Prompt:** `White gave up their d4 center! Recapture with your dark-squared Bishop so it develops with tempo aiming straight at f2!` <br>**Hint:** `Capture the c5 pawn with your f8 Bishop!` <br>**Best:** `Clean! ...Bxc5 wins back the pawn, develops a piece, and targets White's f2 square!` <br>**Blunder:** `Don't stay down a pawn—recapture on c5 immediately with your f8 Bishop!` |
| 9 | `opponent` | `b1d2` | — | *(Auto-played: `9.Nbd2`)* |
| 10 | `player` | `['g8e7']` | `['a7a5', 'h7h6']` | **Prompt:** `Watch White's e5 pawn—your g8 Knight can't go to f6! Develop it to the classic Caro-Kann square so it can hop to g6 and attack e5!` <br>**Hint:** `Develop your g8 Knight to e7—safe from e5 and headed for g6!` <br>**Best:** `Club-master polish! ...Nge7 avoids the e5 pawn, prepares ...Ng6, and clears the runway for ...O-O!` <br>**Blunder:** `Don't forget your kingside Knight—develop it safely to e7 (never into e5's jaws on f6)!` |

---

### Ch. 2 (Line 2.2): `caro_kann_classical_bf5` (**5 Player Moves**)
- **Name (`openings.lines.caro_kann_classical_bf5.name`):** `Classical 4...Bf5! — Kick the Knight & Tuck to g6`
- **`startFen`:** `rnbqkbnr/pp2pppp/2p5/3p4/3PP3/8/PPP2PPP/RNBQKBNR w KQkq d6 0 3` *(after `1.e4 c6 2.d4 d5`)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `opponent` | `b1c3` | — | *(Auto-played: `3.Nc3` — The Classical Mainline!)* |
| 2 | `player` | `['d5e4']` | `[]` | **Prompt:** `White defended e4 with Nc3. Trade pawns in the center right away so you can unleash your light-squared Bishop with tempo!` <br>**Hint:** `Capture White's e4 pawn with your d5 pawn!` <br>**Best:** `Crisp! ...dxe4 opens the center and lures White's Knight onto a targetable square!` <br>**Blunder:** `Don't let White build a giant center—capture on e4 cleanly with ...dxe4!` |
| 3 | `opponent` | `c3e4` | — | *(Auto-played: `4.Nxe4`)* |
| 4 | `player` | `['c8f5']` | `['b8d7']` | **Prompt:** `The #1 rule of the Classical Caro-Kann: get your light-squared Bishop OUTSIDE your pawn chain while kicking White's e4 Knight!` <br>**Hint:** `Develop your c8 Bishop to f5—attacking the e4 Knight immediately!` <br>**Best:** `ICONIC! ...Bf5! develops with tempo and solves the light-squared Bishop problem in one move!` <br>**Blunder:** `Don't trap your c8 Bishop behind ...e6 yet! Send it to f5 with tempo on the e4 Knight!` |
| 5 | `opponent` | `e4g3` | — | *(Auto-played: `5.Ng3` — attacking your f5 Bishop)* |
| 6 | `player` | `['f5g6']` | `[]` | **Prompt:** `White's Knight jumped to g3 to kick your Bishop. Tuck it smoothly onto the cozy g6 square where it rules the diagonal!` <br>**Hint:** `Slide your f5 Bishop one square back to g6!` <br>**Best:** `Untouchable! On g6 your Bishop stays outside the pawn chain and eyeballs White's queenside!` <br>**Blunder:** `Watch your f5 Bishop! Don't hang it to Nxg3—tuck it safely onto g6!` |
| 7 | `opponent` | `g1f3` | — | *(Auto-played: `6.Nf3`)* |
| 8 | `player` | `['b8d7']` | `['e7e6', 'g8f6']` | **Prompt:** `Play the Grandmaster move! Develop your b8 Knight to stop White's Ne5 from trading off your awesome g6 Bishop.` <br>**Hint:** `Bring your b8 Knight to d7—covering e5 and preparing ...Ngf6!` <br>**Best:** `Pure Capablanca & Karpov! ...Nd7 guards e5 and keeps your pieces super harmonious!` <br>**Blunder:** `Stop Ne5 and develop smoothly—bring your b8 Knight to d7!` |
| 9 | `opponent` | `f1d3` | — | *(Auto-played: `7.Bd3`)* |
| 10 | `player` | `['e7e6']` | `['g6d3', 'g8f6']` | **Prompt:** `Now that your light-squared Bishop is safely out on g6, build your unbreakable pawn shell and open the runway for your f8 Bishop!` <br>**Hint:** `Push your e-pawn one square to e6!` <br>**Best:** `Classical Caro-Kann perfection! Even if White takes Bxg6, ...hxg6 opens your h-file Rook for free!` <br>**Blunder:** `Cement your solid shell and free your dark-squared Bishop with ...e6!` |

---

### Ch. 3 (Line 3.2): `caro_kann_two_knights_bg4` (**5 Player Moves**)
- **Name (`openings.lines.caro_kann_two_knights_bg4.name`):** `Pin & Neutralize the Two Knights (3...Bg4!)`
- **`startFen`:** `rnbqkbnr/pp2pppp/2p5/3p4/4P3/2N5/PPPP1PPP/R1BQKBNR w KQkq d6 0 3` *(after `1.e4 c6 2.Nc3 d5`)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `opponent` | `g1f3` | — | *(Auto-played: `3.Nf3` — The Two Knights Attack!)* |
| 2 | `player` | `['c8g4']` | `['d5e4']` | **Prompt:** `White chose the tricky Two Knights Attack! Punish them immediately by pinning their f3 Knight before locking in your pawn chain.` <br>**Hint:** `Slide your c8 Bishop to g4 to pin White's f3 Knight to their Queen!` <br>**Best:** `Ice cold! ...Bg4! gets your light-squared Bishop out actively and puts instant pressure on the center!` <br>**Blunder:** `Don't play passive moves against the Two Knights—pin the f3 Knight right away with ...Bg4!` |
| 3 | `opponent` | `h2h3` | — | *(Auto-played: `4.h3` — questioning your Bishop)* |
| 4 | `player` | `['g4f3']` | `['g4h5']` | **Prompt:** `White pushed h3 hoping to chase your Bishop around with g4. Keep it stress-free—chop off the Knight right now!` <br>**Hint:** `Capture the f3 Knight with your g4 Bishop!` <br>**Best:** `Practical club genius! ...Bxf3 avoids all messy g4 tricks and gives you rock-solid control of the center!` <br>**Blunder:** `Don't hang your Bishop on g4—trade it cleanly for White's Knight with ...Bxf3!` |
| 5 | `opponent` | `d1f3` | — | *(Auto-played: `5.Qxf3`)* |
| 6 | `player` | `['e7e6']` | `['g8f6']` | **Prompt:** `Your light-squared Bishop already did its job! Cement your d5 pawn like concrete and free your dark-squared Bishop.` <br>**Hint:** `Push your e-pawn one square to e6!` <br>**Best:** `Unbreakable! ...e6 turns d5 into a fortress and clears the diagonal for your f8 Bishop.` <br>**Blunder:** `Reinforce d5 and open your kingside development with ...e6!` |
| 7 | `opponent` | `d2d3` | — | *(Auto-played: `6.d3`)* |
| 8 | `player` | `['g8f6']` | `['b8d7', 'f8b4']` | **Prompt:** `Keep developing smoothly—bring your kingside Knight to its natural central square!` <br>**Hint:** `Develop your g8 Knight to f6!` <br>**Best:** `Clean! ...Nf6 controls e4 and d5 and gets you one step closer to castling.` <br>**Blunder:** `Develop your kingside pieces—bring your g8 Knight out to f6!` |
| 9 | `opponent` | `f1e2` | — | *(Auto-played: `7.Be2`)* |
| 10 | `player` | `['b8d7']` | `['f8e7', 'f8b4']` | **Prompt:** `Develop your queenside Knight cleanly without blocking your c6 pawn—keeping ...Be7 and ...O-O ready next!` <br>**Hint:** `Bring your b8 Knight out to d7!` <br>**Best:** `Two Knights neutralized! Zero weaknesses, easy development, and a rock-solid Caro-Kann position!` <br>**Blunder:** `Finish your Knight development smoothly with ...Nbd7!` |

---

### Ch. 4 (Line 4.1): `caro_kann_vs_fantasy_f3` (**5 Player Moves**)
- **Name (`openings.lines.caro_kann_vs_fantasy_f3.name`):** `Rip Open the Fantasy Variation (3.f3?! e5!)`
- **`startFen`:** `rnbqkbnr/pp2pppp/2p5/3p4/3PP3/8/PPP2PPP/RNBQKBNR w KQkq d6 0 3` *(after `1.e4 c6 2.d4 d5`)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `opponent` | `f2f3` | — | *(Auto-played: `3.f3?!` — The Fantasy Variation! Weakens the e1–h4 diagonal!)* |
| 2 | `player` | `['d5e4']` | `['e7e6']` | **Prompt:** `White pushed f3—breaking the golden rule "never touch your f-pawn early!" Open the center right now to punish that weak diagonal!` <br>**Hint:** `Capture White's e4 pawn with your d5 pawn!` <br>**Best:** `Sharp! ...dxe4 forces White to recapture with the f-pawn, leaving their King's diagonal wide open!` <br>**Blunder:** `Punish 3.f3 immediately—open the center by capturing ...dxe4!` |
| 3 | `opponent` | `f3e4` | — | *(Auto-played: `4.fxe4`)* |
| 4 | `player` | `['e7e5']` | `[]` | **Prompt:** `NOW STRIKE! Blast open the center with the killer anti-Fantasy move—threatening ...Qh4+ against White's exposed King!` <br>**Hint:** `Push your e-pawn two squares to e5!` <br>**Best:** `BOOM! ...e5!! is the ultimate Fantasy crusher—if White takes dxe5, ...Qh4+ wrecks their position!` <br>**Blunder:** `Don't play shy moves! Rip open White's weakened kingside with ...e5!` |
| 5 | `opponent` | `g1f3` | — | *(Auto-played: `5.Nf3` — stopping ...Qh4+)* |
| 6 | `player` | `['c8g4']` | `['e5d4']` | **Prompt:** `White stopped ...Qh4+ with Nf3. Pin that Knight right away so White's d4 and e4 pawns start wobbling!` <br>**Hint:** `Develop your c8 Bishop to g4 to pin the f3 Knight!` <br>**Best:** `Ruthless! ...Bg4! puts huge pressure on White's overextended center!` <br>**Blunder:** `Keep the initiative—pin White's f3 Knight immediately with ...Bg4!` |
| 7 | `opponent` | `c2c3` | — | *(Auto-played: `6.c3` — propping up d4)* |
| 8 | `player` | `['b8d7']` | `['g8f6', 'e5d4']` | **Prompt:** `Develop your queenside Knight smoothly to back up your e5 pawn and prepare ...Ngf6!` <br>**Hint:** `Bring your b8 Knight to d7!` <br>**Best:** `Rock-solid! ...Nd7 cements e5 and keeps every Black piece super active.` <br>**Blunder:** `Support your e5 pawn and develop smoothly with ...Nd7!` |
| 9 | `opponent` | `f1e2` | — | *(Auto-played: `7.Be2`)* |
| 10 | `player` | `['g8f6']` | `['f8d6', 'f8e7']` | **Prompt:** `Develop your kingside Knight with tempo—attacking White's e4 pawn and getting ready to castle!` <br>**Hint:** `Bring your g8 Knight out to f6!` <br>**Best:** `Fantasy CRUSHED! Active pieces, instant pressure on e4, and White's kingside is full of holes!` <br>**Blunder:** `Keep developing with tempo—bring your g8 Knight to f6 attacking e4!` |

---

### Ch. 4 (Line 4.2): `caro_kann_vs_panov_c4` (**5 Player Moves**)
- **Name (`openings.lines.caro_kann_vs_panov_c4.name`):** `Lock Down the Panov Attack (4.c4 Nf6)`
- **`startFen`:** `rnbqkbnr/pp2pppp/8/3p4/3P4/8/PPP2PPP/RNBQKBNR w KQkq - 0 4` *(after `1.e4 c6 2.d4 d5 3.exd5 cxd5`)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `opponent` | `c2c4` | — | *(Auto-played: `4.c4` — The Panov-Botvinnik Attack!)* |
| 2 | `player` | `['g8f6']` | `['e7e6']` | **Prompt:** `White threw c4 at your d5 pawn—the aggressive Panov Attack! Stay calm and defend d5 by developing a Knight.` <br>**Hint:** `Develop your g8 Knight to f6 to guard d5 solidly!` <br>**Best:** `Cool as ice! ...Nf6 develops fast and keeps your iron grip on d5.` <br>**Blunder:** `Don't panic and take dxc4! Defend d5 actively by developing ...Nf6!` |
| 3 | `opponent` | `b1c3` | — | *(Auto-played: `5.Nc3` — adding a second attacker to d5)* |
| 4 | `player` | `['e7e6']` | `['b8c6', 'g7g6']` | **Prompt:** `White added Nc3 eyeing d5. Reinforce d5 like concrete with a pawn—if White trades on d5, they get stuck with an isolated d4 pawn!` <br>**Hint:** `Push your e-pawn one square to e6!` <br>**Best:** `Smart positional chess! ...e6 locks down d5 and opens the diagonal for your f8 Bishop.` <br>**Blunder:** `Protect your d5 stronghold cleanly with ...e6!` |
| 5 | `opponent` | `g1f3` | — | *(Auto-played: `6.Nf3`)* |
| 6 | `player` | `['f8b4']` | `['f8e7', 'b8c6']` | **Prompt:** `Activate your dark-squared Bishop with a sharp pin on White's c3 Knight—fighting for the d5 blockade square!` <br>**Hint:** `Slide your f8 Bishop to b4 to pin White's c3 Knight!` <br>**Best:** `Active and annoying! ...Bb4 pins the Knight, fights for d5, and clears the way to castle!` <br>**Blunder:** `Develop actively and clear the kingside—pin White's Knight with ...Bb4!` |
| 7 | `opponent` | `c4d5` | — | *(Auto-played: `7.cxd5` — White creates an isolated d4 pawn!)* |
| 8 | `player` | `['f6d5']` | `['e6d5']` | **Prompt:** `White traded on d5—leaving themselves with a lonely isolated d4 pawn! Plant your Knight right on d5 to blockade it AND attack c3!` <br>**Hint:** `Recapture on d5 with your f6 Knight!` <br>**Best:** `PURE CAPABLANCA! ...Nxd5 blockades the isolated d4 pawn like a brick wall and threatens ...Nxc3!` <br>**Blunder:** `Recapture with your Knight (...Nxd5!) to blockade White's isolated d4 pawn immediately!` |
| 9 | `opponent` | `c1d2` | — | *(Auto-played: `8.Bd2` — unpinning c3)* |
| 10 | `player` | `['e8g8']` | `['b8c6']` | **Prompt:** `You've completely neutralized the Panov! Tuck your King safely into the corner and target White's isolated d4 pawn all game!` <br>**Hint:** `Castle kingside with ...O-O!` <br>**Best:** `Panov defused! Safe King, monster d5 Knight blockade, and White's isolated d4 pawn is yours to feast on!` <br>**Blunder:** `Get your King safe right away—castle kingside with ...O-O!` |

---

### Ch. 5 (Line 5.1): `caro_kann_minority_attack` (**5 Player Moves**)
- **Name (`openings.lines.caro_kann_minority_attack.name`):** `Capablanca's Minority Attack (...b5–b4!)`
- **`startFen`:** `1r2r1k1/ppq2ppp/3bpn2/3p4/3P4/2PB1N2/PPQ2PPP/R3R1K1 b - - 0 14` *(Classic Exchange Caro-Kann Carlsbad middlegame: Black's 2 queenside pawns `a7,b7` vs White's 3 `a2,b2,c3`)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `player` | `['b7b5']` | `['h7h6', 'a7a6']` | **Prompt:** `Welcome to Capablanca's favorite Caro-Kann plan—the MINORITY ATTACK! March your b-pawn forward so your 2 queenside pawns smash White's 3!` <br>**Hint:** `Push your b-pawn two squares to b5—backed up by your b8 Rook!` <br>**Best:** `BOOM! ...b5! launches the famous Carlsbad Minority Attack—White's c3 pawn is already sweating!` <br>**Blunder:** `Attack White's queenside pawn majority! Launch the Minority Attack with ...b5!` |
| 2 | `opponent` | `a2a3` | — | *(Auto-played: `15.a3` — trying to slow down ...b4)* |
| 3 | `player` | `['a7a5']` | `['h7h6', 'e8c8']` | **Prompt:** `White played a3 hoping to stop ...b4. Back up your b5 pawn so NOTHING can stop your battering ram!` <br>**Hint:** `Push your a-pawn two squares to a5 to support ...b4!` <br>**Best:** `Relentless! ...a5 guarantees ...b4! lands next move—no hope chess, pure strategy!` <br>**Blunder:** `Support your ...b4 breakthrough right now by pushing ...a5!` |
| 4 | `opponent` | `h2h3` | — | *(Auto-played: `16.h3`)* |
| 5 | `player` | `['b5b4']` | `['e8c8', 'h7h6']` | **Prompt:** `IMPACT TIME! Slam your b-pawn into White's queenside to crack open their c3 pawn!` <br>**Hint:** `Push your b5 pawn forward to b4!` <br>**Best:** `CRUSHING! ...b4! hits White's c3 base—no matter how White captures, they're left with a weak pawn!` <br>**Blunder:** `Deliver the punch! Push ...b4 right now to shatter White's c3 pawn!` |
| 6 | `opponent` | `a3b4` | — | *(Auto-played: `17.axb4`)* |
| 7 | `player` | `['a5b4']` | `[]` | **Prompt:** `Recapture with your a-pawn! Now you've opened the a-file AND still threaten ...bxc3 to wreck White's structure!` <br>**Hint:** `Capture on b4 with your a5 pawn!` <br>**Best:** `Clean! ...axb4 keeps the Minority Attack rolling straight into c3!` <br>**Blunder:** `Take back the pawn immediately with ...axb4!` |
| 8 | `opponent` | `e1c1` | — | *(Auto-played: `18.Rec1` — defending c3)* |
| 9 | `player` | `['b4c3']` | `['e8c8', 'h7h6']` | **Prompt:** `Finish the Minority Attack! Trade on c3 so White is permanently saddled with a weak backward c-pawn on the half-open file!` <br>**Hint:** `Capture White's c3 pawn with your b4 pawn!` <br>**Best:** `CAPABLANCA MASTERPIECE! After bxc3, White's c3 pawn is a sitting duck for your Rooks all endgame!` <br>**Blunder:** `Complete the structural wreck—capture on c3 with ...bxc3!` |

---

### Ch. 5 (Line 5.2): `caro_kann_endgame_light_bishop` (**5 Player Moves**)
- **Name (`openings.lines.caro_kann_endgame_light_bishop.name`):** `Endgame Mastery: Trade the Bad Bishop & Rule Light Squares`
- **`startFen`:** `6k1/pp2nppp/4p3/3pPb2/3P4/3B1N2/1PP2PPP/6K1 b - - 0 24` *(Classic Advance Caro-Kann endgame: Black's pawns sit on light squares `d5,e6`, making `Bf5` the "bad" Bishop to trade off for White's good `Bd3`!)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `player` | `['f5d3']` | `['g8f8', 'h7h6']` | **Prompt:** `Classic Caro-Kann endgame wisdom! Your d5 and e6 pawns sit on light squares—trade off your "bad" f5 Bishop for White's strong d3 Bishop!` <br>**Hint:** `Capture White's d3 Bishop with your f5 Bishop!` <br>**Best:** `PURE CAPABLANCA! ...Bxd3 eliminates White's best defender of the light squares AND doubles White's d-pawns!` <br>**Blunder:** `Don't leave White's strong d3 Bishop alive! Trade it off cleanly with ...Bxd3!` |
| 2 | `opponent` | `c2d3` | — | *(Auto-played: `25.cxd3` — White is stuck with doubled d-pawns!)* |
| 3 | `player` | `['g8f8']` | `['e7f5', 'e7c6']` | **Prompt:** `Queens and Bishops are off—Capablanca's Golden Rule kicks in! Wake up your King immediately and march toward the center.` <br>**Hint:** `Step your King to f8—in endgames, the King is a fighting piece!` <br>**Best:** `Grandmaster instinct! ...Kf8 activates your King right away before White can untangle.` <br>**Blunder:** `Don't leave your King snoozing on g8—activate it immediately with ...Kf8!` |
| 4 | `opponent` | `g1f1` | — | *(Auto-played: `26.Kf1`)* |
| 5 | `player` | `['f8e8']` | `['e7f5', 'e7c6']` | **Prompt:** `Keep marching! Bring your King closer to the center and White's weak d-pawns.` <br>**Hint:** `Step your King one square to e8!` <br>**Best:** `Smooth! ...Ke8 heads straight for d7 where your King dominates the center.` <br>**Blunder:** `Keep centralizing your King—step smoothly to e8!` |
| 6 | `opponent` | `f1e2` | — | *(Auto-played: `27.Ke2`)* |
| 7 | `player` | `['e7f5']` | `['e8d7', 'e7c6']` | **Prompt:** `Time to rule the light squares! Hop your Knight onto the dream f5 outpost—staring straight at White's weak d4 pawn!` <br>**Hint:** `Jump your e7 Knight to f5!` <br>**Best:** `MONSTER OUTPOST! ...Nf5 dominates the light squares and locks White's Knight into defending d4!` <br>**Blunder:** `Claim the dream light-square outpost—plant your Knight on f5!` |
| 8 | `opponent` | `e2d2` | — | *(Auto-played: `28.Kd2`)* |
| 9 | `player` | `['e8d7']` | `['h7h6', 'f7f6']` | **Prompt:** `Finish centralizing your King! Step onto d7 so your King guards every entry square and prepares to invade!` <br>**Hint:** `Move your King up to d7!` <br>**Best:** `Caro-Kann Endgame Mastered! Active King, dominant f5 Knight, healthier pawns, and total light-square control!` <br>**Blunder:** `Complete your King activation—step onto the central d7 square!` |
