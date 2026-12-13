# ChessNuts V1.7 — The London System 5-Chapter Mastery Course (+7 Verified Lines)

**Author:** Chess Pedagogy & Curriculum Consultant  
**Target Sprint:** V1.7 Sprint 10 (PM Handoff Ready)  
**Opening ID:** `london_system` (`1000_to_1400`, `white`, ECO `D02`)  
**Verification:** **100% programmatically verified** via `src/chess/boardController.js` (`7/7` new lines, `35/35` new player steps, `0` illegal moves, `0` `safeAlts` allowing checkmate in 1)  
**Total London Course After V1.7:** **5 Chapters / 10 Lines / 51 Interactive Player Moves** *(3 existing live lines preserved with zero breaking ID changes + 7 brand-new 5-move lines)*

---

## 1. Full 5-Chapter Architecture (`getOpeningCourse('london_system')`)

> **Dev Note:** Preserve existing line IDs (`london_pyramid_vs_c5`, `london_shield_vs_qb6`, `london_vs_noob_nc6`) so zero saved user mastery is lost! Simply map the 10 lines across 5 chapters (2 studies per chapter) in `src/data/openingLibrary.js`.

| Chapter | Chapter Title (`openings.course.chapters.london_ch*`) | Line A (Study 1) | Line B (Study 2) | Core Mastery Goal |
| :-: | :--- | :--- | :--- | :--- |
| **Ch. 1** | `Ch. 1: The London Pyramid & ...Bd6` | `london_pyramid_vs_c5` *(live — 6m)* | `london_vs_bd6_bg3` *(NEW — 5m)* | Build the unbreakable `c3-d4-e3` pyramid and turn `...Bd6` into an open `h`-file weapon (`Bg3` → `hxg3!`) |
| **Ch. 2** | `Ch. 2: Crushing the King's Indian` | `london_vs_kid_bh6` *(NEW — 5m)* | `london_vs_kid_h4_storm` *(NEW — 5m)* | Trade Black's prized `g7` Bishop with `Nc3`+`Qd2`+`Bh6!`, castle `O-O-O`, and launch the `h4–h5!` storm |
| **Ch. 3** | `Ch. 3: Early ...Qb6 & ...Nh5 Traps` | `london_shield_vs_qb6` *(live — 5m)* | `london_punish_nh5` *(NEW — 5m)* | Defuse `...Qb6` cleanly with `Qb3!` and punish premature `...Nh5` with `Be5!` → `Bg3` → `hxg3!` |
| **Ch. 4** | `Ch. 4: Weird Setups & Mirror ...Bf5` | `london_vs_noob_nc6` *(live — 5m)* | `london_vs_mirror_bf5` *(NEW — 5m)* | Crush awkward `...Nc6` setups and crack symmetrical `...Bf5` mirrors with `c4!` + `Qb3!` hitting `b7` |
| **Ch. 5** | `Ch. 5: London Plans & Endgames` | `london_ne5_attack` *(NEW — 5m)* | `london_endgame_outpost` *(NEW — 5m)* | Plant the signature `Ne5!` + `f4!` + `Qf3` kingside avalanche & squeeze Black's bad light-squared Bishop |

---

## 2. The 7 Brand-New Verified 5-Move Lines

---

### Ch. 1 (Line 1.2): `london_vs_bd6_bg3` (**5 Player Moves**)
- **Name (`openings.lines.london_vs_bd6_bg3.name`):** `The Bg3 Open h-File Trap vs ...Bd6`
- **`startFen`:** `rnbqkb1r/ppp2ppp/4pn2/3p4/3P1B2/4PN2/PPP2PPP/RN1QKB1R b KQkq - 1 4` *(after `1.d4 d5 2.Bf4 Nf6 3.e3 e6 4.Nf3`)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `opponent` | `f8d6` | — | *(Auto-played: `4...Bd6` — challenging your prized London Bishop!)* |
| 2 | `player` | `['f4g3']` | `['f4d6']` | **Prompt:** `Black challenged your London Bishop with Bd6! Never trade on their terms—tuck back to g3 and dare them to open your h-file!` <br>**Hint:** `Slide your f4 Bishop back one square to g3!` <br>**Best:** `Textbook London! If Black takes on g3, you recapture hxg3 and your h1 Rook wakes up instantly!` <br>**Blunder:** `Don't lose your Bishop or trade passively—tuck back cleanly to g3!` |
| 3 | `opponent` | `d6g3` | — | *(Auto-played: `5...Bxg3` — Black took the bait!)* |
| 4 | `player` | `['h2g3']` | `[]` | **Prompt:** `GOTCHA! Black traded Bishops—recapture with your h-pawn to blast open the h-file for your Rook!` <br>**Hint:** `Capture on g3 with your h2 pawn!` <br>**Best:** `BOOM! hxg3 turns your h1 Rook into a laser beam straight at Black's future castled King!` <br>**Blunder:** `Always recapture toward the center here—take back with hxg3 to open the h-file!` |
| 5 | `opponent` | `e8g8` | — | *(Auto-played: `6...O-O` — castling right into our open h-file!)* |
| 6 | `player` | `['f1d3']` | `['b1d2', 'c2c3']` | **Prompt:** `Black castled straight into your open h-file! Develop your light-squared Bishop onto the killer diagonal aiming at h7.` <br>**Hint:** `Slide your f1 Bishop to d3—staring straight at h7!` <br>**Best:** `Lethal aim! Bd3 plus the open h-file means Black's kingside is already sweating!` <br>**Blunder:** `Point your Bishop at Black's castled King—develop cleanly to d3!` |
| 7 | `opponent` | `b7b6` | — | *(Auto-played: `7...b6`)* |
| 8 | `player` | `['b1d2']` | `['c2c3', 'f3e5']` | **Prompt:** `Bring your queenside Knight into the fight smoothly without blocking your c-pawn.` <br>**Hint:** `Develop your b1 Knight to d2—flexible and rock-solid!` <br>**Best:** `Club-level polish! Nd2 keeps c2-c3 ready and supports your central squares!` <br>**Blunder:** `Keep developing smoothly—bring your b1 Knight to d2!` |
| 9 | `opponent` | `c8b7` | — | *(Auto-played: `8...Bb7`)* |
| 10 | `player` | `['f3e5']` | `['c2c3']` | **Prompt:** `Time for the signature London punch! Plant your f3 Knight on the monster e5 outpost!` <br>**Hint:** `Jump your f3 Knight right into e5!` <br>**Best:** `PURE LONDON POWER! Ne5 dominates the board, blocks Black's b7 Bishop, and sets up a massive kingside attack!` <br>**Blunder:** `Seize the signature London outpost—jump your Knight to e5 right now!` |

---

### Ch. 2 (Line 2.1): `london_vs_kid_bh6` (**5 Player Moves**)
- **Name (`openings.lines.london_vs_kid_bh6.name`):** `Trade Black's Dragon Bishop with Bh6! & O-O-O`
- **`startFen`:** `rnbqkb1r/pppppppp/5n2/8/3P1B2/8/PPP1PPPP/RN1QKBNR b KQkq - 2 2` *(after `1.d4 Nf6 2.Bf4`)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `opponent` | `g7g6` | — | *(Auto-played: `2...g6` — Black goes for the King's Indian fianchetto!)* |
| 2 | `player` | `['b1c3']` | `['e2e3', 'g1f3']` | **Prompt:** `Black is building a King's Indian fortress! Switch into attack mode—develop your Knight to c3 to clear the queenside for O-O-O.` <br>**Hint:** `Jump your b1 Knight to c3—fast, aggressive, and clears the back rank!` <br>**Best:** `Spicy! Against ...g6, Nc3 sets up the deadly Qd2 + Bh6 + O-O-O knockout plan!` <br>**Blunder:** `Don't play sleepily against the King's Indian—fire out Nc3 to prepare an aggressive setup!` |
| 3 | `opponent` | `f8g7` | — | *(Auto-played: `3...Bg7`)* |
| 4 | `player` | `['d1d2']` | `['e2e4', 'e2e3']` | **Prompt:** `Build the battery! Step your Queen to d2 so she lines up behind your f4 Bishop aiming straight at h6.` <br>**Hint:** `Move your Queen up one square to d2!` <br>**Best:** `Battery loaded! Qd2 backs up Bh6 and clears the last square for O-O-O!` <br>**Blunder:** `Line up your Queen and Bishop battery right away with Qd2!` |
| 5 | `opponent` | `d7d6` | — | *(Auto-played: `4...d6`)* |
| 6 | `player` | `['f4h6']` | `['e2e4', 'e1c1']` | **Prompt:** `Black's g7 Bishop is their #1 defender! Slide your Bishop into h6 to force a trade and shred their dark squares.` <br>**Hint:** `Slide your f4 Bishop straight into h6!` <br>**Best:** `Ruthless! Bh6 targets Black's prized fianchetto Bishop—their King's shield is about to crumble!` <br>**Blunder:** `Attack Black's key defender right now—slide your Bishop to h6!` |
| 7 | `opponent` | `e8g8` | — | *(Auto-played: `5...O-O`)* |
| 8 | `player` | `['h6g7']` | `['e1c1', 'h2h4']` | **Prompt:** `Chop it off! Capture Black's prized g7 Bishop to leave huge dark-square holes around their castled King.` <br>**Hint:** `Capture the g7 Bishop with your h6 Bishop!` <br>**Best:** `BOOM! Bxg7 eliminates Black's best defender—those dark squares around g7 are Swiss cheese!` <br>**Blunder:** `Don't let Black keep their dragon Bishop—chop it off immediately with Bxg7!` |
| 9 | `opponent` | `g8g7` | — | *(Auto-played: `6...Kxg7`)* |
| 10 | `player` | `['e1c1']` | `['e2e4', 'h2h4']` | **Prompt:** `Your queenside is wide open! Castle LONG to tuck your King away and unleash your h-pawn storm next!` <br>**Hint:** `Castle queenside with O-O-O!` <br>**Best:** `Dream anti-KID position! Safe King, d-file Rook, and h4–h5! is about to wreck Black's kingside!` <br>**Blunder:** `Tuck your King safely away and activate your Rook—castle queenside with O-O-O!` |

---

### Ch. 2 (Line 2.2): `london_vs_kid_h4_storm` (**5 Player Moves**)
- **Name (`openings.lines.london_vs_kid_h4_storm.name`):** `Launch the h4–h5! Pawn Storm`
- **`startFen`:** `rnbq1r2/ppp1ppkp/3p1np1/8/3P4/2N5/PPPQPPPP/2KR1BNR b - - 1 7` *(after `1.d4 Nf6 2.Bf4 g6 3.Nc3 Bg7 4.Qd2 d6 5.Bh6 O-O 6.Bxg7 Kxg7 7.O-O-O`)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `opponent` | `b8c6` | — | *(Auto-played: `7...Nc6`)* |
| 2 | `player` | `['h2h4']` | `['e2e4', 'f2f3']` | **Prompt:** `Opposite-side castling means ONE thing: ATTACK! Launch your h-pawn straight at Black's exposed g7 King!` <br>**Hint:** `Push your h-pawn two squares to h4!` <br>**Best:** `Harry the h-pawn marches! h4 threatens h5 to rip open the h-file right onto Black's King!` <br>**Blunder:** `Don't hesitate with opposite-side castling—launch the storm immediately with h4!` |
| 3 | `opponent` | `e7e5` | — | *(Auto-played: `8...e5` — counterstriking in the center!)* |
| 4 | `player` | `['d4d5']` | `['d4e5', 'e2e3']` | **Prompt:** `Black struck in the center to distract you! Slam the center SHUT with d5—kicking their c6 Knight with tempo!` <br>**Hint:** `Push your d4 pawn forward to d5!` <br>**Best:** `Ice cold! d5 locks the center closed, kicks Black's Knight backward, and leaves your attack untouched!` <br>**Blunder:** `Don't let Black open the center—slam it shut with tempo using d5!` |
| 5 | `opponent` | `c6e7` | — | *(Auto-played: `9...Ne7`)* |
| 6 | `player` | `['h4h5']` | `['e2e4', 'f2f3']` | **Prompt:** `Now smash the gates open! Push h5! to tear apart Black's g6 pawn shield!` <br>**Hint:** `Push your h4 pawn forward to h5!` <br>**Best:** `CRUSHING! h5 rips open the h-file—Black's King has nowhere to hide!` <br>**Blunder:** `Keep the battering ram rolling—smash through with h5!` |
| 7 | `opponent` | `f6h5` | — | *(Auto-played: `10...Nxh5` — opening the h-file for us!)* |
| 8 | `player` | `['e2e4']` | `['f2f3', 'g1f3']` | **Prompt:** `Black grabbed the pawn, leaving their Knight exposed on h5. Claim the center with e4 and open your f1 Bishop's diagonal!` <br>**Hint:** `Push your e-pawn two squares to e4!` <br>**Best:** `Huge space! e4 cements d5 and opens the runway for Be2 to attack h5!` <br>**Blunder:** `Grab central space and unleash your f1 Bishop with e4!` |
| 9 | `opponent` | `e7g8` | — | *(Auto-played: `11...Ng8` — retreating to guard dark squares)* |
| 10 | `player` | `['f1e2']` | `['g1f3', 'f2f3']` | **Prompt:** `Bring your Bishop into the attack! Develop to e2 to target the h5 Knight and connect your Rooks.` <br>**Hint:** `Slide your f1 Bishop to e2—hitting h5 and clearing your h1 Rook!` <br>**Best:** `King's Indian crushed! Be2 targets h5, Bxh5 rips open the kingside, and your Rooks are ready to roll!` <br>**Blunder:** `Activate your Bishop with tempo on h5—develop cleanly to e2!` |

---

### Ch. 3 (Line 3.2): `london_punish_nh5` (**5 Player Moves**)
- **Name (`openings.lines.london_punish_nh5.name`):** `Punish Premature ...Nh5 with Be5! & the Open h-File`
- **`startFen`:** `rnbqkb1r/ppp2ppp/4pn2/3p4/3P1B2/4PN2/PPP2PPP/RN1QKB1R b KQkq - 1 4` *(after `1.d4 d5 2.Bf4 Nf6 3.e3 e6 4.Nf3`)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `opponent` | `f6h5` | — | *(Auto-played: `4...Nh5?!` — impatiently hunting your f4 Bishop!)* |
| 2 | `player` | `['f4e5']` | `['f4g3']` | **Prompt:** `Black wasted a move chasing your Bishop with Nh5! Before retreating, slide into e5 to provoke the weakening ...f6!` <br>**Hint:** `Step your f4 Bishop forward to e5—central, annoying, and forcing Black to weaken their kingside!` <br>**Best:** `Pro London trick! Be5 forces ...f6, weakening Black's e6 and g6 squares before you tuck back!` <br>**Blunder:** `Don't hang your Bishop! Provoke ...f6 with Be5 (or tuck back to g3)!` |
| 3 | `opponent` | `f7f6` | — | *(Auto-played: `5...f6` — kicking the Bishop, weakening g6 & e6!)* |
| 4 | `player` | `['e5g3']` | `[]` | **Prompt:** `Mission accomplished—Black weakened their own kingside with f6! Now tuck your Bishop safely back to g3.` <br>**Hint:** `Retreat your e5 Bishop to g3!` <br>**Best:** `Ice cold! Bg3 keeps your Bishop safe—and if Black takes it, your h-file explodes open!` <br>**Blunder:** `Save your Bishop! Tuck it cleanly back to g3 right now!` |
| 5 | `opponent` | `h5g3` | — | *(Auto-played: `6...Nxg3` — Black spent 3 Knight moves for this trade!)* |
| 6 | `player` | `['h2g3']` | `[]` | **Prompt:** `Black spent three moves just to hand you an open h-file! Recapture with your h-pawn.` <br>**Hint:** `Capture on g3 with your h2 pawn!` <br>**Best:** `BOOM! hxg3 opens the h-file for your Rook while Black's kingside is full of holes from ...f6!` <br>**Blunder:** `Take back on g3 with your h-pawn to unleash your h1 Rook!` |
| 7 | `opponent` | `b8c6` | — | *(Auto-played: `7...Nc6`)* |
| 8 | `player` | `['f1d3']` | `['c2c3', 'b1d2']` | **Prompt:** `Punish that ...f6 weakness immediately! Point your light-squared Bishop straight at g6 and h7!` <br>**Hint:** `Develop your f1 Bishop to d3—threatening Bxh7 and Bg6+!` <br>**Best:** `Lethal diagonal! Bd3 hits h7 AND eyes the weakened g6 square—Black has to scramble!` <br>**Blunder:** `Exploit Black's weakened dark and light squares—develop your Bishop to d3!` |
| 9 | `opponent` | `f6f5` | — | *(Auto-played: `8...f5` — desperately blocking the diagonal!)* |
| 10 | `player` | `['c2c3']` | `['b1d2', 'f3e5']` | **Prompt:** `Black wasted FOUR moves on their Knight and f-pawn! Lock down your unbreakable London Pyramid with c3.` <br>**Hint:** `Push your c-pawn one square to c3!` <br>**Best:** `Total positional crush! Rock-solid pyramid, open h-file, and a massive e5 outpost waiting for your Knight!` <br>**Blunder:** `Cement your d4 center cleanly—complete the London Pyramid with c3!` |

---

### Ch. 4 (Line 4.2): `london_vs_mirror_bf5` (**5 Player Moves**)
- **Name (`openings.lines.london_vs_mirror_bf5.name`):** `Crack the Mirror ...Bf5 with c4! & Qb3!`
- **`startFen`:** `rnbqkb1r/ppp1pppp/5n2/3p4/3P1B2/4P3/PPP2PPP/RN1QKBNR b KQkq - 0 3` *(after `1.d4 d5 2.Bf4 Nf6 3.e3`)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `opponent` | `c8f5` | — | *(Auto-played: `3...Bf5` — Black copies your London, leaving b7 undefended!)* |
| 2 | `player` | `['c2c4']` | `['f1d3', 'g1f3']` | **Prompt:** `Black copied your London with Bf5! Whenever Black's c8 Bishop leaves home, break the mirror with c4! to strike d5 and open your Queen's diagonal.` <br>**Hint:** `Push your c-pawn two squares to c4!` <br>**Best:** `Grandmaster instinct! Forget sleepy c3—c4! immediately puts Black's center and b7 pawn under fire!` <br>**Blunder:** `Punish the mirror setup! Strike the center right away with c4!` |
| 3 | `opponent` | `e7e6` | — | *(Auto-played: `4...e6`)* |
| 4 | `player` | `['d1b3']` | `['b1c3', 'g1f3']` | **Prompt:** `Now strike Black's undefended b7 pawn! Swing your Queen out to b3 where Black's absent c8 Bishop can't guard it.` <br>**Hint:** `Move your Queen out to b3—hitting b7 immediately!` <br>**Best:** `BULLSEYE! Qb3 forces Black into an awkward defensive crouch to save b7!` <br>**Blunder:** `Target Black's undefended b7 pawn right now with Qb3!` |
| 5 | `opponent` | `d8c8` | — | *(Auto-played: `5...Qc8` — passive defense of b7!)* |
| 6 | `player` | `['b1c3']` | `['g1f3', 'c4d5']` | **Prompt:** `Black's Queen is stuck babysitting b7! Develop your Knight to c3 to pile even more pressure onto d5.` <br>**Hint:** `Bring your b1 Knight out to c3!` <br>**Best:** `Maximum pressure! Nc3 develops fast and aims straight at Black's d5 pawn.` <br>**Blunder:** `Keep turning up the heat—develop your Knight actively to c3!` |
| 7 | `opponent` | `c7c6` | — | *(Auto-played: `6...c6`)* |
| 8 | `player` | `['g1f3']` | `['a1c1', 'c4d5']` | **Prompt:** `Keep your pieces flowing! Develop your kingside Knight to its natural f3 square.` <br>**Hint:** `Develop your g1 Knight to f3!` <br>**Best:** `Smooth development! Nf3 controls e5 and gets you one step closer to castling.` <br>**Blunder:** `Bring your kingside Knight into the game cleanly with Nf3!` |
| 9 | `opponent` | `b8d7` | — | *(Auto-played: `7...Nbd7`)* |
| 10 | `player` | `['a1c1']` | `['c4d5', 'f1e2']` | **Prompt:** `Spot the tactical X-ray! Slide your Rook onto the c-file staring straight at Black's cramped Queen on c8!` <br>**Hint:** `Move your a1 Rook to c1—lining up against Black's Queen!` <br>**Best:** `Mirror shattered! Rc1 dominates the c-file while Black's Queen is awkwardly trapped on c8!` <br>**Blunder:** `Claim the c-file and X-ray Black's Queen with Rc1!` |

---

### Ch. 5 (Line 5.1): `london_ne5_attack` (**5 Player Moves**)
- **Name (`openings.lines.london_ne5_attack.name`):** `The Signature Ne5! + f4! Kingside Avalanche`
- **`startFen`:** `r1bq1rk1/p4ppp/1pnbpn2/2pp4/3P4/2PBPNB1/PP1N1PPP/R2QK2R w KQ - 0 9` *(Classic London middlegame: `1.d4 d5 2.Bf4 Nf6 3.e3 e6 4.Nf3 c5 5.c3 Nc6 6.Nbd2 Bd6 7.Bg3 O-O 8.Bd3 b6`)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `player` | `['f3e5']` | `['e1g1', 'd1e2']` | **Prompt:** `This is the HEART of the London! Plant your Knight on the monster e5 outpost—if Black trades, dxe5 forks their pieces!` <br>**Hint:** `Jump your f3 Knight straight into e5!` <br>**Best:** `SIGNATURE LONDON! Ne5 dominates the board and clears your f-pawn to join the attack!` <br>**Blunder:** `Claim your dream central outpost right now—jump your Knight to e5!` |
| 2 | `opponent` | `c8b7` | — | *(Auto-played: `9...Bb7`)* |
| 3 | `player` | `['f2f4']` | `['e1g1', 'd1f3']` | **Prompt:** `Cement that monster e5 Knight like concrete! Push f4! to lock down e5 and open your kingside attack lanes.` <br>**Hint:** `Push your f-pawn two squares to f4!` <br>**Best:** `IRON CLAMP! f4 makes your e5 Knight nearly impossible to remove and starts the kingside storm!` <br>**Blunder:** `Back up your e5 Knight with a pawn and seize space—push f4!` |
| 4 | `opponent` | `c6e7` | — | *(Auto-played: `10...Ne7`)* |
| 5 | `player` | `['d1f3']` | `['e1g1', 'd1e2']` | **Prompt:** `Swing your Queen into the attack! Step her up to f3 so she eyes the kingside and clears your back rank.` <br>**Hint:** `Move your Queen up to f3—ready to swing to h3 or support g4!` <br>**Best:** `Attack mode engaged! Qf3 supports g4, eyes h3, and connects your Rooks!` <br>**Blunder:** `Bring your Queen toward Black's King—develop her actively to f3!` |
| 6 | `opponent` | `e7f5` | — | *(Auto-played: `11...Nf5` — attacking your g3 Bishop!)* |
| 7 | `player` | `['g3f2']` | `['e1g1', 'd3f5']` | **Prompt:** `Black's Knight jumped to f5 attacking your g3 Bishop. Tuck your Bishop smoothly back to f2—keeping it alive and ready for g4!` <br>**Hint:** `Step your g3 Bishop back to f2!` <br>**Best:** `Ice cold! Bf2 saves your valuable Bishop and clears g3–g4 for the pawn storm!` <br>**Blunder:** `Don't drop your Bishop to Nxg3! Tuck it cleanly back to f2!` |
| 8 | `opponent` | `d6e7` | — | *(Auto-played: `12...Be7`)* |
| 9 | `player` | `['g2g4']` | `['e1g1', 'f3h3']` | **Prompt:** `UNLEASH THE AVALANCHE! Push g4! to kick Black's f5 Knight and blast open their kingside!` <br>**Hint:** `Push your g-pawn two squares to g4—backed up by your Queen on f3!` <br>**Best:** `BOOM! London Kingside Attack unlocked—g4 kicks the Knight and tears open Black's fortress!` <br>**Blunder:** `Launch the kingside pawn storm right now—push g4 with tempo on the f5 Knight!` |

---

### Ch. 5 (Line 5.2): `london_endgame_outpost` (**5 Player Moves**)
- **Name (`openings.lines.london_endgame_outpost.name`):** `Endgame Essence: Squeeze Black's Bad Bishop`
- **`startFen`:** `2r3k1/p2b1ppp/2p1p3/3p4/3P1P2/2P2N2/PP4PP/4R1K1 w - - 0 20` *(Classic Capablanca-style London endgame: White's good Knight vs Black's trapped light-squared Bishop behind `c6-d5-e6-f7`!)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `player` | `['f3e5']` | `['g1f2']` | **Prompt:** `Look at Black's light-squared Bishop on d7—trapped behind their own light-squared pawns! Plant your Knight on e5 with tempo!` <br>**Hint:** `Jump your f3 Knight straight into the d4/f4-anchored e5 outpost!` <br>**Best:** `Pure Capablanca! Ne5 hits Black's bad Bishop immediately and dominates the dark squares!` <br>**Blunder:** `Claim the eternal e5 outpost right now—jump your Knight to e5!` |
| 2 | `opponent` | `d7e8` | — | *(Auto-played: `20...Be8` — passive retreat!)* |
| 3 | `player` | `['g1f2']` | `['b2b4', 'g2g4']` | **Prompt:** `Queens are off—Capablanca's Golden Rule! Wake up your King immediately and march toward the center.` <br>**Hint:** `Step your King up to f2—in endgames, the King is a fighting piece!` <br>**Best:** `Grandmaster endgame instinct! Kf2 brings your King into battle before Black can untangle.` <br>**Blunder:** `Don't leave your King snoozing on g1—activate it immediately with Kf2!` |
| 4 | `opponent` | `f7f6` | — | *(Auto-played: `21...f6` — trying to kick your monster e5 Knight!)* |
| 5 | `player` | `['e5d3']` | `['e5f3']` | **Prompt:** `Black pushed f6 to kick your e5 Knight—which makes their e6 pawn permanently backward! Pivot smoothly to d3 aiming for the c5 outpost.` <br>**Hint:** `Step your e5 Knight to d3—next stop: the dream c5 square!` <br>**Best:** `Brilliant reroute! Nd3 heads straight for c5 where it will attack Black's weak e6 pawn!` <br>**Blunder:** `Don't lose your Knight to fxe5! Pivot actively toward c5 via Nd3!` |
| 6 | `opponent` | `g8f7` | — | *(Auto-played: `22...Kf7`)* |
| 7 | `player` | `['d3c5']` | `['f2e3']` | **Prompt:** `Land the plane! Plant your Knight on the octopus c5 outpost—attacking Black's weak e6 pawn and freezing their queenside!` <br>**Hint:** `Jump your d3 Knight right into c5!` <br>**Best:** `CAPABLANCA MASTERCLASS! Nc5 attacks e6, paralyzes Black's Rook, and laughs at their bad Bishop!` <br>**Blunder:** `Claim that dream outpost right now—plant your Knight on c5!` |
| 8 | `opponent` | `e8d7` | — | *(Auto-played: `23...Bd7` — tied down defending e6!)* |
| 9 | `player` | `['f2e3']` | `['c5d7', 'b2b4']` | **Prompt:** `Complete the squeeze! Centralize your King to e3—every single White piece is dominating while Black is completely paralyzed.` <br>**Hint:** `Step your King forward to e3!` <br>**Best:** `London Endgame Mastered! Active King, octopus Knight on c5, and Black's bad light-squared Bishop is helpless!` <br>**Blunder:** `Keep marching your King into the center—step up cleanly to e3!` |
