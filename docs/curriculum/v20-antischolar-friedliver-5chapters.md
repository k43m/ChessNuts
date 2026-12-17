# ChessNuts V2.0 — Anti-Scholar's Defense & Fried Liver Shield 5-Chapter Mastery Courses (+14 Verified Lines)

**Author:** Chess Pedagogy & Curriculum Consultant  
**Target Sprint:** V2.0 Sprint 16 (`CN-058` — PM & Dev Handoff Ready)  
**Openings Upgraded:**
1. **`anti_scholars_defense`** (`under_1000`, `black`, `600–1000`, ECO `C20`) — **5 Chapters / 10 Lines / 51 Interactive Player Moves** *(3 existing live lines preserved + 7 brand-new 5-move lines)*
2. **`fried_liver_shield`** (`under_1000`, `black`, `700–1000`, ECO `C57`) — **5 Chapters / 10 Lines / 51 Interactive Player Moves** *(3 existing live lines preserved + 7 brand-new 5-move lines)*

**Verification:** **100% programmatically verified** via `src/chess/boardController.js` (`14/14` new lines, `70/70` new player steps, `0` illegal moves, `0` `bestMoves`/`safeAlts` allowing checkmate in 1)

---

# Part A — Anti-Scholar's Defense (`anti_scholars_defense`, Black, `<1000`, ECO `C20`)

## A1. Full 5-Chapter Architecture (`getOpeningCourse('anti_scholars_defense')`)

> **Dev Note:** Preserve all 3 existing line IDs (`scholars_three_move_shutdown`, `scholars_kick_and_develop`, `scholars_vs_bc4_qf3`) so zero saved user mastery is lost! Map the 10 lines across 5 chapters (`openings.course.chapters.scholars_ch1..5`, 2 studies per chapter) in `src/data/openingLibrary.js`.

| Chapter | Chapter Title (`openings.course.chapters.scholars_ch*`) | Line A (Study 1) | Line B (Study 2) | Core Mastery Goal |
| :-: | :--- | :--- | :--- | :--- |
| **Ch. 1** | `Ch. 1: Shut Down 2.Qh5 & Punish Retreats` | `scholars_three_move_shutdown` *(live — 6m)* | `scholars_qh5_retreat_punish` *(NEW — 5m)* | Neutralize `2.Qh5` with `...Nc6`, `...g6`, `...Nf6` & punish `5.Qb3?!` with the lethal `...Nd4!` + `...b5!` Bishop trap |
| **Ch. 2** | `Ch. 2: Defeating Bc4 + Qf3 Move Orders` | `scholars_kick_and_develop` *(live — 5m)* | `scholars_vs_bc4_qf3` *(live — 5m)* | Handle `2.Bc4` + `3.Qf3` and `2.Qf3` + `3.Bc4` calmly by developing Knights first and seizing the center |
| **Ch. 3** | `Ch. 3: Greedy Queen Traps & Ng5 Tricks` | `scholars_trap_greedy_queen` *(NEW — 5m)* | `scholars_punish_ng5_trick` *(NEW — 5m)* | Snatch hanging Queens (`3.Qxe5+??`) & crush the `Nh3–Ng5` f7 pile-up with `...Bg7`, `...O-O`, and `...d5!` |
| **Ch. 4** | `Ch. 4: Passive Qe2 & Early Qg4 Sidelines` | `scholars_vs_passive_qe2` *(NEW — 5m)* | `scholars_vs_early_qg4` *(NEW — 5m)* | Punish timid `3.Qe2` retreats with `...Nf6` + `...d5!` & blast `2.Qg4?!` off the board with `2...d5!` discovered attack |
| **Ch. 5** | `Ch. 5: Anti-Scholar's Plans & Endgames` | `scholars_nd4_d5_crush` *(NEW — 5m)* | `scholars_endgame_lead` *(NEW — 5m)* | Convert your huge development lead with `...Nd4!` + `...d5!` center blast & Capablanca-style endgame conversion |

---

## A2. The 7 Brand-New Verified 5-Move Lines (`anti_scholars_defense`)

---

### Ch. 1 (Line 1.2): `scholars_qh5_retreat_punish` (**5 Player Moves**)
- **Name (`openings.lines.scholars_qh5_retreat_punish.name`):** `Punish 5.Qb3?! with ...Nd4! & ...b5!`
- **`startFen`:** `r1bqkb1r/pppp1p1p/2n2np1/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 2 5` *(after `1.e4 e5 2.Qh5 Nc6 3.Bc4 g6 4.Qf3 Nf6`)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `opponent` | `f3b3` | — | *(Auto-played: `5.Qb3?!` — White stubbornly targets f7 a third time!)* |
| 2 | `player` | `['c6d4']` | `[]` | **Prompt:** `White moved their Queen a THIRD time to attack f7! Ignore their threat and slam your Knight into the center—forking their Queen AND c2!` <br>**Hint:** `Jump your c6 Knight to d4, attacking both the b3 Queen and the c2 fork square!` <br>**Best:** `BAM! ...Nd4! is the ultimate Scholar's Mate destroyer—White's Queen is in huge trouble!` <br>**Blunder:** `Don't panic and defend f7 passively! Counterattack their Queen and c2 right now with ...Nd4!` |
| 3 | `opponent` | `c4f7` | — | *(Auto-played: `6.Bxf7+` — White gets greedy and grabs f7 with check!)* |
| 4 | `player` | `['e8e7']` | `[]` | **Prompt:** `White grabbed f7 with check! Stay ice-cold—step your King up to attack that greedy Bishop immediately!` <br>**Hint:** `Move your King to e7—it's your only legal move and traps White's Bishop!` <br>**Best:** `Cool as a cucumber! ...Ke7 attacks the f7 Bishop while your d4 Knight still bullies White's Queen!` <br>**Blunder:** `You're in check! Step your King forward to e7 to put pressure right back on White's Bishop!` |
| 5 | `opponent` | `b3c4` | — | *(Auto-played: `7.Qc4` — White tries to guard both f7 and c2 at once)* |
| 6 | `player` | `['b7b5']` | `[]` | **Prompt:** `White's Queen is overloaded defending BOTH c2 and the f7 Bishop! Kick that Queen away right now so you win the Bishop for free!` <br>**Hint:** `Push your b-pawn two squares to b5 to attack White's c4 Queen!` <br>**Best:** `GENIUS! ...b5! deflects the Queen—White can't save both their Queen and their f7 Bishop!` <br>**Blunder:** `Spot the overloaded Queen! Kick her off the f7 Bishop immediately with ...b5!` |
| 7 | `opponent` | `c4d3` | — | *(Auto-played: `8.Qd3` — White's Queen retreats to guard c2, abandoning the f7 Bishop)* |
| 8 | `player` | `['e7f7']` | `[]` | **Prompt:** `The Queen ran away and left the Bishop stranded! Gobble up your free piece right now!` <br>**Hint:** `Capture the undefended f7 Bishop with your King!` <br>**Best:** `CHOMP! ...Kxf7 wins a full Bishop—hope chess officially demolished!` <br>**Blunder:** `Don't leave a free Bishop sitting on f7—capture it cleanly with ...Kxf7!` |
| 9 | `opponent` | `c2c3` | — | *(Auto-played: `9.c3` — White kicks your d4 Knight)* |
| 10 | `player` | `['d4e6']` | `['d4c6']` | **Prompt:** `You're up a full Bishop! Don't hang your d4 Knight—tuck it back safely so you can convert your extra piece stress-free.` <br>**Hint:** `Retreat your d4 Knight safely to e6!` <br>**Best:** `Clean sweep! Up a full piece with a safe King—Scholar's Mate bullies hate this trick!` <br>**Blunder:** `Watch out—c3 attacks your d4 Knight! Retreat it safely to e6 (or c6) and enjoy your extra Bishop!` |

---

### Ch. 3 (Line 3.1): `scholars_trap_greedy_queen` (**5 Player Moves**)
- **Name (`openings.lines.scholars_trap_greedy_queen.name`):** `Punish the Greedy 3.Qxe5+?? Queen Raid`
- **`startFen`:** `r1bqkbnr/pppp1ppp/2n5/4p2Q/4P3/8/PPPP1PPP/RNB1KBNR w KQkq - 2 3` *(after `1.e4 e5 2.Qh5 Nc6`)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `opponent` | `h5e5` | — | *(Auto-played: `3.Qxe5+??` — Classic <1000 blunder! White forgets ...Nc6 defends e5!)* |
| 2 | `player` | `['c6e5']` | `[]` | **Prompt:** `WHOA! White got greedy and took e5—forgetting your Knight defends it! Don't blink—take the free Queen!` <br>**Hint:** `Capture White's Queen on e5 with your c6 Knight!` <br>**Best:** `FREE QUEEN! ...Nxe5 punishes tunnel-vision hope chess on move 3!` <br>**Blunder:** `You're in check AND White's Queen is hanging! Snap it off immediately with ...Nxe5!` |
| 3 | `opponent` | `d2d4` | — | *(Auto-played: `4.d4` — White angrily kicks your e5 Knight)* |
| 4 | `player` | `['e5c6']` | `['e5g6']` | **Prompt:** `You're up a whole Queen! Stay calm—move your attacked Knight to safety so you don't give anything back.` <br>**Hint:** `Retreat your e5 Knight back to c6, putting pressure on d4!` <br>**Best:** `Smart and calm! ...Nc6 saves your Knight and keeps eyeing d4.` <br>**Blunder:** `Never hang a piece when you're winning! Retreat your e5 Knight safely to c6!` |
| 5 | `opponent` | `g1f3` | — | *(Auto-played: `5.Nf3` — White develops and defends d4)* |
| 6 | `player` | `['g8f6']` | `['d7d5', 'f8b4']` | **Prompt:** `Golden rule when up a Queen: keep developing your pieces! Bring your kingside Knight out while attacking White's e4 pawn.` <br>**Hint:** `Develop your g8 Knight to f6!` <br>**Best:** `Textbook! ...Nf6 develops with tempo on e4 and gets you closer to castling.` <br>**Blunder:** `Don't get lazy just because you're up a Queen—develop your g8 Knight to f6!` |
| 7 | `opponent` | `b1c3` | — | *(Auto-played: `6.Nc3` — White defends e4)* |
| 8 | `player` | `['f8b4']` | `['f8e7', 'd7d5']` | **Prompt:** `Keep rolling! Activate your dark-squared Bishop with a sharp pin on White's c3 Knight—clearing your back rank to castle!` <br>**Hint:** `Slide your f8 Bishop to b4 to pin the c3 Knight!` <br>**Best:** `Ruthless! ...Bb4 pins the defender of e4 and prepares ...O-O next move!` <br>**Blunder:** `Clear the runway to castle—develop your dark-squared Bishop to b4!` |
| 9 | `opponent` | `f1d3` | — | *(Auto-played: `7.Bd3`)* |
| 10 | `player` | `['e8g8']` | `['d7d5', 'd7d6']` | **Prompt:** `Seal the deal! Tuck your King into safety so White has zero cheap tricks left.` <br>**Hint:** `Castle kingside with ...O-O!` <br>**Best:** `Game over! Up a full Queen, fully developed, and a fortress King—easy conversion!` <br>**Blunder:** `Eliminate all counterplay right now—castle kingside with ...O-O!` |

---

### Ch. 3 (Line 3.2): `scholars_punish_ng5_trick` (**5 Player Moves**)
- **Name (`openings.lines.scholars_punish_ng5_trick.name`):** `Crush the Nh3–Ng5 Trick with ...O-O & ...d5!`
- **`startFen`:** `r1bqkb1r/pppp1p1p/2n2np1/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 2 5` *(after `1.e4 e5 2.Qh5 Nc6 3.Bc4 g6 4.Qf3 Nf6`)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `opponent` | `g1h3` | — | *(Auto-played: `5.Nh3` — White plans `6.Ng5` to triple-attack f7!)* |
| 2 | `player` | `['f8g7']` | `['c6d4']` | **Prompt:** `Sneaky! White played Nh3 to jump to g5 and gang up on f7. Stay calm—fianchetto your Bishop so you can castle next move!` <br>**Hint:** `Slide your f8 Bishop to g7—clearing the way for ...O-O!` <br>**Best:** `Prophylaxis! ...Bg7 guards your kingside and gets castling ready right on time!` <br>**Blunder:** `Prepare to defend f7 with your Rook—develop your f8 Bishop to g7!` |
| 3 | `opponent` | `h3g5` | — | *(Auto-played: `6.Ng5` — Three White pieces now stare at f7!)* |
| 4 | `player` | `['e8g8']` | `[]` | **Prompt:** `Three White pieces are staring at f7! Don't panic—ONE calm move brings your Rook to f8 and completely ruins their attack!` <br>**Hint:** `Castle kingside with ...O-O so your Rook defends f7!` <br>**Best:** `ICE COLD! ...O-O shields f7 with your Rook and leaves White's Knight and Queen looking silly!` <br>**Blunder:** `f7 is under heavy fire! Castle kingside (...O-O) immediately to bring your Rook to the rescue!` |
| 5 | `opponent` | `d2d3` | — | *(Auto-played: `7.d3` — White's f7 attack failed, so they try to catch up)* |
| 6 | `player` | `['d7d5']` | `['c6d4', 'h7h6']` | **Prompt:** `White's King is still stuck in the center while their pieces are scattered! Blast open the center right now and kick their c4 Bishop!` <br>**Hint:** `Push your d-pawn two squares to d5!` <br>**Best:** `BOOM! ...d5! seizes the center with tempo while White hasn't even castled!` <br>**Blunder:** `Punish White's uncastled King—strike in the center immediately with ...d5!` |
| 7 | `opponent` | `e4d5` | — | *(Auto-played: `8.exd5`)* |
| 8 | `player` | `['c6d4']` | `[]` | **Prompt:** `Don't just recapture right away—spot the killer in-between move! Jump your Knight into d4 to fork White's Queen AND c2!` <br>**Hint:** `Hop your c6 Knight to d4, attacking White's f3 Queen and c2!` <br>**Best:** `NASTY! ...Nd4! forces White's Queen all the way home to d1 before you even win back d5!` <br>**Blunder:** `You have a monster tempo move! Fork White's Queen and c2 with ...Nd4!` |
| 9 | `opponent` | `f3d1` | — | *(Auto-played: `9.Qd1` — White's Queen retreats all the way back to square one!)* |
| 10 | `player` | `['f6d5']` | `['b7b5', 'h7h6']` | **Prompt:** `White's Queen crawled back to d1! Now calmly win back the d5 pawn with your Knight and enjoy total board domination!` <br>**Hint:** `Capture the d5 pawn with your f6 Knight!` <br>**Best:** `Ng5 trick OBLITERATED! Castled King, monster central Knights, and White's army is a mess!` <br>**Blunder:** `Don't stay down a pawn—win back d5 cleanly with ...Nxd5!` |

---

### Ch. 4 (Line 4.1): `scholars_vs_passive_qe2` (**5 Player Moves**)
- **Name (`openings.lines.scholars_vs_passive_qe2.name`):** `Seize the Center vs Passive 3.Qe2`
- **`startFen`:** `r1bqkbnr/pppp1ppp/2n5/4p2Q/4P3/8/PPPP1PPP/RNB1KBNR w KQkq - 2 3` *(after `1.e4 e5 2.Qh5 Nc6`)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `opponent` | `h5e2` | — | *(Auto-played: `3.Qe2` — White regrets 2.Qh5 and retreats passively, blocking their own f1 Bishop!)* |
| 2 | `player` | `['g8f6']` | `['f8c5', 'd7d5']` | **Prompt:** `White chickened out with Qe2 and trapped their own f1 Bishop! Punish their wasted moves by developing your kingside Knight fast.` <br>**Hint:** `Bring your g8 Knight out to f6!` <br>**Best:** `Smooth! ...Nf6 develops fast and gets ready to blast open the center with ...d5!` <br>**Blunder:** `Take advantage of White's passive Queen—develop your g8 Knight to f6!` |
| 3 | `opponent` | `d2d3` | — | *(Auto-played: `4.d3` — Another slow move!)* |
| 4 | `player` | `['d7d5']` | `['f8c5', 'f8e7']` | **Prompt:** `White has ZERO minor pieces developed! Rip open the center right now while their army is still asleep.` <br>**Hint:** `Push your d-pawn two squares to d5!` <br>**Best:** `CRUSHING! ...d5! grabs huge space and opens lines for both of your Bishops!` <br>**Blunder:** `Don't play shy moves when you're ahead in development—strike with ...d5!` |
| 5 | `opponent` | `e4d5` | — | *(Auto-played: `5.exd5`)* |
| 6 | `player` | `['f6d5']` | `['d8d5']` | **Prompt:** `Recapture on d5 with your Knight—planting it right in the middle of the board where White can't kick it easily!` <br>**Hint:** `Capture the d5 pawn with your f6 Knight!` <br>**Best:** `Dominant! ...Nxd5 puts your Knight on a central throne and keeps your Queen safe.` <br>**Blunder:** `Take back the center pawn cleanly with your Knight (...Nxd5)!` |
| 7 | `opponent` | `g1f3` | — | *(Auto-played: `6.Nf3` — White finally develops, attacking your e5 pawn)* |
| 8 | `player` | `['f8d6']` | `['f8e7', 'c8g4']` | **Prompt:** `White's Knight attacks your e5 pawn. Defend it by developing your dark-squared Bishop—never play passive pawn moves when a piece can do the job!` <br>**Hint:** `Develop your f8 Bishop to d6 to guard e5 and prepare ...O-O!` <br>**Best:** `Efficient! ...Bd6 defends e5, activates your Bishop, and clears the runway to castle!` <br>**Blunder:** `Watch your e5 pawn! Defend it actively while developing with ...Bd6!` |
| 9 | `opponent` | `g2g3` | — | *(Auto-played: `7.g3` — White has to fianchetto because Qe2 blocked their Bishop)* |
| 10 | `player` | `['e8g8']` | `['c8g4', 'c8e6']` | **Prompt:** `Finish your opening in style! Tuck your King safely into the corner before launching your middlegame attack.` <br>**Hint:** `Castle kingside with ...O-O!` <br>**Best:** `Dream Black position! Three active pieces, safe King, and total control of the center!` <br>**Blunder:** `Get your King safe right away—castle kingside with ...O-O!` |

---

### Ch. 4 (Line 4.2): `scholars_vs_early_qg4` (**5 Player Moves**)
- **Name (`openings.lines.scholars_vs_early_qg4.name`):** `Crush 2.Qg4?! with the 2...d5! Discovered Attack`
- **`startFen`:** `rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq e6 0 2` *(after `1.e4 e5`)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `opponent` | `d1g4` | — | *(Auto-played: `2.Qg4?!` — Weird early Queen sortie targeting g7!)* |
| 2 | `player` | `['d7d5']` | `['g8f6']` | **Prompt:** `White tossed their Queen to g4 on move 2! Punish it immediately with a DISCOVERED ATTACK that grabs the center AND chases their Queen!` <br>**Hint:** `Push your d-pawn two squares to d5—unleashing your c8 Bishop straight onto White's g4 Queen!` <br>**Best:** `BOOM! ...d5! seizes the center AND forces White's Queen to run away with tempo!` <br>**Blunder:** `Never fear 2.Qg4! Strike the center and attack their Queen with your c8 Bishop using ...d5!` |
| 3 | `opponent` | `g4e2` | — | *(Auto-played: `3.Qe2` — White's Queen retreats)* |
| 4 | `player` | `['d5e4']` | `['g8f6', 'b8c6']` | **Prompt:** `White's Queen retreated to e2. Trade off the center pawn right now so White has to waste ANOTHER move recapturing with their Queen!` <br>**Hint:** `Capture White's e4 pawn with your d5 pawn!` <br>**Best:** `Sharp! ...dxe4 lures White's Queen back into the middle of the board to get kicked again!` <br>**Blunder:** `Keep the pressure on—capture White's e4 pawn cleanly with ...dxe4!` |
| 5 | `opponent` | `e2e4` | — | *(Auto-played: `4.Qxe4` — White moved their Queen a THIRD time, attacking e5!)* |
| 6 | `player` | `['b8c6']` | `['f8d6', 'g8f6']` | **Prompt:** `White's Queen is eyeing your e5 pawn. Defend e5 smoothly while developing your queenside Knight!` <br>**Hint:** `Bring your b8 Knight out to c6!` <br>**Best:** `Clean! ...Nc6 guards e5 and develops your first piece while White only moved their Queen!` <br>**Blunder:** `Don't hang your e5 pawn! Defend it while developing with ...Nc6!` |
| 7 | `opponent` | `g1f3` | — | *(Auto-played: `5.Nf3` — White adds a second attacker to e5)* |
| 8 | `player` | `['g8f6']` | `['f8d6']` | **Prompt:** `White attacks e5 twice—so hit their Queen FIRST! Develop your kingside Knight with tempo so they can't even touch e5!` <br>**Hint:** `Bring your g8 Knight to f6, attacking White's e4 Queen!` <br>**Best:** `TEMPO MACHINE! ...Nf6 develops AND kicks White's Queen a fourth time!` <br>**Blunder:** `Counterattack the Queen while developing—bring your g8 Knight to f6!` |
| 9 | `opponent` | `e4a4` | — | *(Auto-played: `6.Qa4` — White's Queen runs away again, pinning your c6 Knight)* |
| 10 | `player` | `['f8d6']` | `['c8d7', 'f8e7']` | **Prompt:** `White pinned your c6 Knight to threaten Nxe5. Break the threat by developing your dark-squared Bishop to guard e5 and prepare ...O-O!` <br>**Hint:** `Slide your f8 Bishop to d6 to defend e5 solidly!` <br>**Best:** `2.Qg4?! CRUSHED! Three active pieces, zero weaknesses, and castling ready next move!` <br>**Blunder:** `Your c6 Knight is pinned, so e5 needs a real defender—develop ...Bd6!` |

---

### Ch. 5 (Line 5.1): `scholars_nd4_d5_crush` (**5 Player Moves**)
- **Name (`openings.lines.scholars_nd4_d5_crush.name`):** `Development Lead Crush: ...Nd4! & ...d5! Blast`
- **`startFen`:** `r1bq1rk1/ppp2pbp/2np1np1/4p3/2B1P3/2NP1Q1P/PPP1NPP1/R1B1K2R b KQ - 1 8` *(Post-Scholar's middlegame: Black is castled & developed while White's King is still stuck on e1!)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `player` | `['c6d4']` | `['c8e6', 'c6a5']` | **Prompt:** `You castled smoothly while White wasted time and left their King in the center! Jump your Knight into d4 to bully White's Queen and c2!` <br>**Hint:** `Plant your c6 Knight onto the dream d4 square!` <br>**Best:** `BOOM! ...Nd4! forces White to trade off their defender just to save their Queen and c2!` <br>**Blunder:** `Seize the initiative while White is uncastled—slam your Knight into d4!` |
| 2 | `opponent` | `e2d4` | — | *(Auto-played: `9.Nxd4` — White trades off your intruder)* |
| 3 | `player` | `['e5d4']` | `[]` | **Prompt:** `Recapture with your e-pawn! Not only do you kick White's c3 Knight, you also open the e-file straight toward their uncastled King!` <br>**Hint:** `Capture on d4 with your e5 pawn!` <br>**Best:** `Tactical perfection! ...exd4 wins tempo on c3 AND opens the e-file highway!` <br>**Blunder:** `Don't stay down a piece—recapture on d4 with your e5 pawn right away!` |
| 4 | `opponent` | `c3e2` | — | *(Auto-played: `10.Ne2` — White retreats and attacks your d4 pawn)* |
| 5 | `player` | `['d6d5']` | `['c7c5']` | **Prompt:** `CENTER BLAST! White's King is still stuck on e1—smash open the center right now and kick their c4 Bishop!` <br>**Hint:** `Push your d6 pawn forward to d5!` <br>**Best:** `CRUSHING! ...d5! rips the board wide open while your King is safely tucked away!` <br>**Blunder:** `Open lines against an uncastled King! Strike the center right now with ...d5!` |
| 6 | `opponent` | `e4d5` | — | *(Auto-played: `11.exd5`)* |
| 7 | `player` | `['f8e8']` | `['c7c6', 'b7b5']` | **Prompt:** `The e-file is wide open and White's King is sitting on e1! Slam your Rook onto the e-file to pin White's e2 Knight!` <br>**Hint:** `Slide your f8 Rook to e8!` <br>**Best:** `GRANDMASTER ATTACK! ...Re8 pins the e2 Knight straight to White's exposed King!` <br>**Blunder:** `Put your Rook on the open e-file immediately with ...Re8!` |
| 8 | `opponent` | `e1g1` | — | *(Auto-played: `12.O-O` — White finally castles to escape the pin)* |
| 9 | `player` | `['c7c6']` | `['c8f5', 'a7a6']` | **Prompt:** `Keep chipping away at White's shaky center! Challenge that advanced d5 pawn so your pieces flood the open lines!` <br>**Hint:** `Push your c-pawn one square to c6 to undermine d5!` <br>**Best:** `Anti-Scholar's middlegame MASTERED! Active Rooks, open lines, and total positional control!` <br>**Blunder:** `Don't let White keep a pawn on d5 for free—undermine it right away with ...c6!` |

---

### Ch. 5 (Line 5.2): `scholars_endgame_lead` (**5 Player Moves**)
- **Name (`openings.lines.scholars_endgame_lead.name`):** `Capablanca Conversion: Trade Down & Win the Endgame`
- **`startFen`:** `3r2k1/ppp2pbp/3p2p1/8/8/2NP2P1/1PP2P1P/4R1K1 b - - 0 18` *(Post-Scholar's endgame: Queens are off and Black is up a clean pawn with a future outside passed a-pawn!)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `player` | `['g7c3']` | `['g8f8', 'c7c6']` | **Prompt:** `Capablanca's Golden Rule when up a pawn: trade pieces, NOT pawns! Eliminate White's active Knight AND wreck their queenside pawns!` <br>**Hint:** `Capture White's c3 Knight with your g7 Bishop!` <br>**Best:** `PURE CAPABLANCA! ...Bxc3 simplifies the game AND saddles White with ugly doubled c-pawns!` <br>**Blunder:** `Simplify while wrecking White's structure—trade off their Knight with ...Bxc3!` |
| 2 | `opponent` | `b2c3` | — | *(Auto-played: `19.bxc3` — White is stuck with doubled c-pawns!)* |
| 3 | `player` | `['g8f8']` | `['d8e8', 'a7a5']` | **Prompt:** `Minor pieces are off—now wake up your King! In endgames, the King is a fighting piece, not a coward hiding on g8.` <br>**Hint:** `Step your King toward the center with ...Kf8!` <br>**Best:** `Endgame instinct! ...Kf8 activates your King right away before White can untangle.` <br>**Blunder:** `Don't leave your King snoozing on g8—activate it immediately with ...Kf8!` |
| 4 | `opponent` | `g1g2` | — | *(Auto-played: `20.Kg2`)* |
| 5 | `player` | `['d8e8']` | `['a7a5', 'c7c6']` | **Prompt:** `White's Rook owns the only open file (the e-file). Challenge it immediately—you're up a pawn, so trading Rooks wins on the spot!` <br>**Hint:** `Slide your d8 Rook to e8 to oppose White's Rook!` <br>**Best:** `ICE COLD! ...Re8 fights for the open file and offers a winning Rook trade!` <br>**Blunder:** `Never give your opponent the only open file for free—challenge it with ...Re8!` |
| 6 | `opponent` | `e1e3` | — | *(Auto-played: `21.Re3` — White defends the e-file)* |
| 7 | `player` | `['e8e3']` | `['a7a5', 'c7c6']` | **Prompt:** `Cash in your extra pawn! Trade off the last pair of Rooks so your outside passed a-pawn and active King cruise to victory!` <br>**Hint:** `Capture White's e3 Rook with your e8 Rook!` <br>**Best:** `Clinical! ...Rxe3 reaches a dead-winning King-and-pawn endgame!` <br>**Blunder:** `You're up a clean pawn—simplify into a winning pawn endgame with ...Rxe3!` |
| 8 | `opponent` | `f2e3` | — | *(Auto-played: `22.fxe3`)* |
| 9 | `player` | `['f8e7']` | `['a7a5', 'f8e8']` | **Prompt:** `Bring your King straight into the center! With an extra outside a-pawn and White's doubled pawns, this is an effortless win.` <br>**Hint:** `Step your King up to e7!` <br>**Best:** `Anti-Scholar's Course MASTERED! You shut down the early Queen and converted like Capablanca!` <br>**Blunder:** `Centralize your King to dominate the pawn endgame—step smoothly to e7!` |

---

# Part B — Fried Liver Shield (`fried_liver_shield`, Black, `<1000`, ECO `C57`)

## B1. Full 5-Chapter Architecture (`getOpeningCourse('fried_liver_shield')`)

> **Dev Note:** Preserve all 3 existing line IDs (`fried_liver_na5_counter`, `fried_liver_italian_solid`, `fried_liver_vs_quiet_d3`) so zero saved user mastery is lost! Map the 10 lines across 5 chapters (`openings.course.chapters.friedliver_ch1..5`, 2 studies per chapter) in `src/data/openingLibrary.js`.

| Chapter | Chapter Title (`openings.course.chapters.friedliver_ch*`) | Line A (Study 1) | Line B (Study 2) | Core Mastery Goal |
| :-: | :--- | :--- | :--- | :--- |
| **Ch. 1** | `Ch. 1: The Polerio Counterattack (5...Na5!)` | `fried_liver_na5_counter` *(live — 5m)* | `fried_liver_polerio_e4` *(NEW — 5m)* | Kill the Fried Liver on move 5 with `...Na5!` & seize the initiative with `9...e4!`, `...Bd6`, and `...c5!` |
| **Ch. 2** | `Ch. 2: Solid Italian & Quiet d3 Setups` | `fried_liver_italian_solid` *(live — 6m)* | `fried_liver_vs_quiet_d3` *(live — 5m)* | Build a rock-solid `...Bc5` + `...Nf6` + `...O-O` fortress when White skips `4.Ng5` |
| **Ch. 3** | `Ch. 3: Crushing 8.Qf3 & 5.Nxf7?! Bluffs` | `fried_liver_vs_bb5_bd7` *(NEW — 5m)* | `fried_liver_vs_nxf7_bluff` *(NEW — 5m)* | Shut down the scary `8.Qf3` c6/a8 double threat with `8...Bd7!` & refute premature `5.Nxf7?!` cleanly |
| **Ch. 4** | `Ch. 4: Four Knights Fork Trick & Slow 4.c3` | `fried_liver_vs_four_knights` *(NEW — 5m)* | `fried_liver_vs_slow_c3` *(NEW — 5m)* | Neutralize `4.Nc3` with the `4...Nxe4!` + `5...d5!` center fork trick & punish slow `4.c3` actively |
| **Ch. 5** | `Ch. 5: Polerio Attack & Endgame Activity` | `fried_liver_bishop_pair` *(NEW — 5m)* | `fried_liver_endgame_activity` *(NEW — 5m)* | Unleash the Polerio bishop pair (`...Bh2+!` + `...Bb7!`) & dominate Rook endgames with active King & Rooks |

---

## B2. The 7 Brand-New Verified 5-Move Lines (`fried_liver_shield`)

---

### Ch. 1 (Line 1.2): `fried_liver_polerio_e4` (**5 Player Moves**)
- **Name (`openings.lines.fried_liver_polerio_e4.name`):** `Seize the Initiative: Polerio 9...e4! & ...c5!`
- **`startFen`:** `r1bqkb1r/p4pp1/2p2n1p/n3p1N1/8/8/PPPPBPPP/RNBQK2R w KQkq - 0 9` *(after `1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.exd5 Na5 6.Bb5+ c6 7.dxc6 bxc6 8.Be2 h6`)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `opponent` | `g5f3` | — | *(Auto-played: `9.Nf3` — White's Knight retreats from ...h6)* |
| 2 | `player` | `['e5e4']` | `['f8d6']` | **Prompt:** `You sacrificed a pawn for pure speed—now keep the pressure cranked to 10! Kick White's Knight a SECOND time right now!` <br>**Hint:** `Push your e5 pawn forward to e4 to chase White's f3 Knight!` <br>**Best:** `BOOM! ...e4! grabs huge space and forces White's Knight to dance again!` <br>**Blunder:** `Don't slow down in the Polerio! Keep attacking White's Knight immediately with ...e4!` |
| 3 | `opponent` | `f3e5` | — | *(Auto-played: `10.Ne5` — White hops into the center)* |
| 4 | `player` | `['f8d6']` | `['d8d4', 'f8c5']` | **Prompt:** `White's e5 Knight thinks it's a hero—develop with tempo and kick it right out of your territory!` <br>**Hint:** `Develop your f8 Bishop to d6, attacking the e5 Knight immediately!` <br>**Best:** `Textbook Polerio! ...Bd6 develops actively, attacks e5, and clears the runway for ...O-O!` <br>**Blunder:** `Develop with tempo! Hit White's e5 Knight right away with ...Bd6!` |
| 5 | `opponent` | `d2d4` | — | *(Auto-played: `11.d4` — White props up their e5 Knight)* |
| 6 | `player` | `['e8g8']` | `['d8c7', 'e4d3']` | **Prompt:** `Your pieces are flying out while White's King is still in the center! Tuck your King safely into the corner first.` <br>**Hint:** `Castle kingside with ...O-O!` <br>**Best:** `Smooth! ...O-O keeps your King safe and brings your f8 Rook into the battle!` <br>**Blunder:** `Don't forget King safety before opening the center—castle kingside with ...O-O!` |
| 7 | `opponent` | `e1g1` | — | *(Auto-played: `12.O-O`)* |
| 8 | `player` | `['c6c5']` | `['d8c7', 'c8e6']` | **Prompt:** `Now strike at White's d4 foundation! Push your c-pawn to crack open the center and wake up your a5 Knight and c8 Bishop!` <br>**Hint:** `Push your c6 pawn forward to c5!` <br>**Best:** `FIERCE! ...c5! attacks d4, opens diagonals for your Bishops, and gives your a5 Knight new life!` <br>**Blunder:** `Challenge White's center immediately—push ...c5!` |
| 9 | `opponent` | `c2c3` | — | *(Auto-played: `13.c3` — White reinforces d4)* |
| 10 | `player` | `['d8c7']` | `['c8b7', 'c5d4']` | **Prompt:** `Add a second attacker to White's e5 Knight AND line up a deadly Queen + Bishop battery aimed straight at h2!` <br>**Hint:** `Slide your Queen to c7!` <br>**Best:** `Polerio perfection! ...Qc7 eyes both e5 and h2—White's extra pawn means nothing against this monster attack!` <br>**Blunder:** `Build a lethal Queen + Bishop battery on the b8–h2 diagonal with ...Qc7!` |

---

### Ch. 3 (Line 3.1): `fried_liver_vs_bb5_bd7` (**5 Player Moves**)
- **Name (`openings.lines.fried_liver_vs_bb5_bd7.name`):** `Defuse the 8.Qf3 Double Threat with 8...Bd7!`
- **`startFen`:** `r1bqkb1r/p4ppp/2p2n2/nB2p1N1/8/8/PPPP1PPP/RNBQK2R w KQkq - 0 8` *(after `1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.exd5 Na5 6.Bb5+ c6 7.dxc6 bxc6`)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `opponent` | `d1f3` | — | *(Auto-played: `8.Qf3` — Scary <1000 trick! Attacks c6 twice and x-rays your a8 Rook!)* |
| 2 | `player` | `['c8d7']` | `['a8b8', 'd8c7']` | **Prompt:** `White's Queen jumped to f3 threatening c6 AND your a8 Rook! Stay ice-cold—one calm developing move breaks the pin AND defends c6 twice!` <br>**Hint:** `Develop your c8 Bishop to d7—blocking the pin and backing up your a5 Knight on c6!` <br>**Best:** `SOLID GOLD! ...Bd7! guards c6 (alongside your a5 Knight!) and completely shuts down 8.Qf3!` <br>**Blunder:** `Don't panic and drop c6 or your a8 Rook! Break the pin cleanly with ...Bd7!` |
| 3 | `opponent` | `b5e2` | — | *(Auto-played: `9.Be2` — White's Bishop retreats since Bxc6 no longer works)* |
| 4 | `player` | `['h7h6']` | `['f8e7', 'f8d6']` | **Prompt:** `The c6 threat is dead! Now kick that annoying g5 Knight right out of your camp.` <br>**Hint:** `Push your h-pawn one square to h6!` <br>**Best:** `Clean! ...h6 forces White's Knight to retreat or trade off.` <br>**Blunder:** `Kick White's active g5 Knight right away with ...h6!` |
| 5 | `opponent` | `g5e4` | — | *(Auto-played: `10.Ne4` — White centralizes the Knight)* |
| 6 | `player` | `['f6e4']` | `['f8e7']` | **Prompt:** `Keep things stress-free! Chop off White's active e4 Knight so their pieces can't gang up on your King.` <br>**Hint:** `Capture the e4 Knight with your f6 Knight!` <br>**Best:** `Practical! ...Nxe4 eliminates White's most active piece cleanly.` <br>**Blunder:** `Trade off White's strong central Knight right now with ...Nxe4!` |
| 7 | `opponent` | `f3e4` | — | *(Auto-played: `11.Qxe4` — White recaptures and attacks your e5 pawn)* |
| 8 | `player` | `['f8d6']` | `['f8e7']` | **Prompt:** `White's Queen is eyeing your e5 pawn! Defend e5 smoothly while developing your last minor piece.` <br>**Hint:** `Slide your f8 Bishop to d6 to protect e5 and clear the way to castle!` <br>**Best:** `Textbook! ...Bd6 defends e5 solidly and prepares ...O-O next move!` <br>**Blunder:** `Watch your e5 pawn! Defend it actively while developing with ...Bd6!` |
| 9 | `opponent` | `e1g1` | — | *(Auto-played: `12.O-O`)* |
| 10 | `player` | `['e8g8']` | `['f7f5']` | **Prompt:** `Finish your development! Tuck your King safely into the corner—ready to launch ...f5! next!` <br>**Hint:** `Castle kingside with ...O-O!` <br>**Best:** `8.Qf3 neutralized! Safe King, active Bishops, and ...f5! is coming fast!` <br>**Blunder:** `Get your King safe before attacking—castle kingside with ...O-O!` |

---

### Ch. 3 (Line 3.2): `fried_liver_vs_nxf7_bluff` (**5 Player Moves**)
- **Name (`openings.lines.fried_liver_vs_nxf7_bluff.name`):** `Refute the Premature 5.Nxf7?! Fried Liver Bluff`
- **`startFen`:** `r1bqkb1r/ppp2ppp/2n2n2/3pp1N1/2B1P3/8/PPPP1PPP/RNBQK2R w KQkq d6 0 5` *(after `1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5`)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `opponent` | `g5f7` | — | *(Auto-played: `5.Nxf7?!` — Premature Fried Liver bluff! White forgets to take exd5 first!)* |
| 2 | `player` | `['e8f7']` | `[]` | **Prompt:** `White got impatient and sacrificed on f7 WITHOUT opening the center first! Take the free Knight immediately—there's NO fork on f6!` <br>**Hint:** `Capture the f7 Knight with your King!` <br>**Best:** `CHOMP! ...Kxf7 wins a clean piece—White forgot you can defend d5 and kick their Bishop!` <br>**Blunder:** `Don't let White fork your Queen and Rook! Take the free Knight with ...Kxf7 right now!` |
| 3 | `opponent` | `e4d5` | — | *(Auto-played: `6.exd5` — White attacks your c6 Knight, hoping to win a piece back)* |
| 4 | `player` | `['c6a5']` | `['c6d4']` | **Prompt:** `White attacks your c6 Knight! Save it with TEMPO by jumping to the edge and attacking White's c4 Bishop!` <br>**Hint:** `Hop your c6 Knight to a5, attacking White's c4 Bishop!` <br>**Best:** `KNOCKOUT! ...Na5! saves your Knight AND forces White's Bishop to run away!` <br>**Blunder:** `Save your c6 Knight with tempo—attack White's c4 Bishop right away with ...Na5!` |
| 5 | `opponent` | `c4e2` | — | *(Auto-played: `7.Be2` — White's Bishop retreats)* |
| 6 | `player` | `['d8d5']` | `['f6d5']` | **Prompt:** `Now gobble up White's d5 pawn with your Queen—centralizing her and staring straight at White's g2 square!` <br>**Hint:** `Capture the d5 pawn with your Queen!` <br>**Best:** `Dominant! ...Qxd5 wins back the pawn, dominates the center, and threatens ...Qxg2!` <br>**Blunder:** `Win back the d5 pawn actively with your Queen (...Qxd5)!` |
| 7 | `opponent` | `e1g1` | — | *(Auto-played: `8.O-O` — White castles to protect g2)* |
| 8 | `player` | `['f8d6']` | `['f8c5', 'f8e7']` | **Prompt:** `You're up a FULL Knight! Keep developing your pieces so your King can tuck safely into g8 next.` <br>**Hint:** `Develop your f8 Bishop to d6!` <br>**Best:** `Clean! ...Bd6 activates your Bishop and clears the back rank for ...Re8 and ...Kg8!` <br>**Blunder:** `Don't stop developing when you're up a piece—bring your f8 Bishop out to d6!` |
| 9 | `opponent` | `b1c3` | — | *(Auto-played: `9.Nc3` — White develops and attacks your d5 Queen)* |
| 10 | `player` | `['d5e6']` | `['d5c6', 'd5c5']` | **Prompt:** `White's Knight attacks your Queen! Step her calmly to safety so you keep your extra Knight with zero drama.` <br>**Hint:** `Tuck your Queen safely onto e6!` <br>**Best:** `Bluff BUSTED! Up a full Knight with a rock-solid position—premature Fried Liver officially retired!` <br>**Blunder:** `Watch your Queen! Step her safely away from Nc3 onto e6!` |

---

### Ch. 4 (Line 4.1): `fried_liver_vs_four_knights` (**5 Player Moves**)
- **Name (`openings.lines.fried_liver_vs_four_knights.name`):** `The Center Fork Trick vs 4.Nc3 (4...Nxe4!)`
- **`startFen`:** `r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4` *(after `1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6`)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `opponent` | `b1c3` | — | *(Auto-played: `4.Nc3` — Italian Four Knights! White skips 4.Ng5)* |
| 2 | `player` | `['f6e4']` | `['f8c5']` | **Prompt:** `Time for every club player's favorite tactic—the CENTER FORK TRICK! Snatch White's e4 pawn right under their nose!` <br>**Hint:** `Capture White's e4 pawn with your f6 Knight!` <br>**Best:** `SNEAKY! ...Nxe4! looks like a blunder—until you see your next move!` <br>**Blunder:** `Punish 4.Nc3 with the famous Center Fork Trick—capture ...Nxe4!` |
| 3 | `opponent` | `c3e4` | — | *(Auto-played: `5.Nxe4` — White takes the "free" Knight!)* |
| 4 | `player` | `['d7d5']` | `[]` | **Prompt:** `SPRUNG THE TRAP! Push your d-pawn right now to fork BOTH of White's minor pieces and claim the center!` <br>**Hint:** `Push your d-pawn two squares to d5—forking the c4 Bishop and e4 Knight!` <br>**Best:** `BAM! ...d5! wins your piece right back while smashing White's Italian setup!` <br>**Blunder:** `Deliver the fork! Push ...d5 right now to attack both c4 and e4!` |
| 5 | `opponent` | `c4d3` | — | *(Auto-played: `6.Bd3` — White saves the Bishop and defends the Knight)* |
| 6 | `player` | `['d5e4']` | `['f7f5']` | **Prompt:** `Cash in the fork! Capture White's e4 Knight to win your piece cleanly back.` <br>**Hint:** `Capture the e4 Knight with your d5 pawn!` <br>**Best:** `Clean! ...dxe4 restores equal material and opens the board for your Bishops!` <br>**Blunder:** `Don't stay down a piece—capture White's e4 Knight with ...dxe4!` |
| 7 | `opponent` | `d3e4` | — | *(Auto-played: `7.Bxe4`)* |
| 8 | `player` | `['f8d6']` | `['f8e7']` | **Prompt:** `White's Bishop sits on e4 eyeing your c6 Knight. Develop your dark-squared Bishop solidly to guard e5 and prepare to castle!` <br>**Hint:** `Slide your f8 Bishop to d6!` <br>**Best:** `Harmonious! ...Bd6 reinforces e5 and clears your kingside for castling.` <br>**Blunder:** `Develop smoothly and keep e5 protected with ...Bd6!` |
| 9 | `opponent` | `e1g1` | — | *(Auto-played: `8.O-O`)* |
| 10 | `player` | `['e8g8']` | `['f7f5']` | **Prompt:** `Tuck your King into safety! You completely neutralized the Italian Four Knights with zero stress.` <br>**Hint:** `Castle kingside with ...O-O!` <br>**Best:** `Center Fork Trick MASTERED! Equal, super-easy game with ...f5! coming next!` <br>**Blunder:** `Finish your opening cleanly—castle kingside with ...O-O!` |

---

### Ch. 4 (Line 4.2): `fried_liver_vs_slow_c3` (**5 Player Moves**)
- **Name (`openings.lines.fried_liver_vs_slow_c3.name`):** `Fight Slow 4.c3 Actively (...Nxe4, ...d5! & ...Be7)`
- **`startFen`:** `r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4` *(after `1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6`)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `opponent` | `c2c3` | — | *(Auto-played: `4.c3` — Slow Italian! White prepares d4, leaving e4 undefended!)* |
| 2 | `player` | `['f6e4']` | `['f8e7', 'f8c5']` | **Prompt:** `White played 4.c3 to build a slow center—forgetting their e4 pawn has ZERO defenders! Grab it right now!` <br>**Hint:** `Capture the undefended e4 pawn with your f6 Knight!` <br>**Best:** `Alert! ...Nxe4 punishes slow play and forces White to prove they have compensation!` <br>**Blunder:** `White left e4 completely undefended—snap it off immediately with ...Nxe4!` |
| 3 | `opponent` | `d2d4` | — | *(Auto-played: `5.d4` — White strikes the center anyway)* |
| 4 | `player` | `['d7d5']` | `['e5d4']` | **Prompt:** `Don't retreat! Counterpunch straight in the center with tempo on White's c4 Bishop!` <br>**Hint:** `Push your d-pawn two squares to d5!` <br>**Best:** `BOOM! ...d5! defends your e4 Knight AND kicks White's Bishop in one move!` <br>**Blunder:** `Fight for the center actively—push ...d5! attacking White's c4 Bishop!` |
| 5 | `opponent` | `c4b5` | — | *(Auto-played: `6.Bb5` — White pins your c6 Knight)* |
| 6 | `player` | `['e5d4']` | `['c8d7']` | **Prompt:** `Release the central tension on your terms! Trade pawns on d4 so White's center dissolves.` <br>**Hint:** `Capture White's d4 pawn with your e5 pawn!` <br>**Best:** `Crisp! ...exd4 keeps your extra pawn and opens lines for your pieces!` <br>**Blunder:** `Don't let White take dxe5—capture on d4 cleanly with ...exd4!` |
| 7 | `opponent` | `f3d4` | — | *(Auto-played: `7.Nxd4` — White piles a second attacker onto your pinned c6 Knight!)* |
| 8 | `player` | `['c8d7']` | `['f8c5']` | **Prompt:** `White's Knight and Bishop both attack your pinned c6 Knight! Stay calm and break the pin by developing your light-squared Bishop.` <br>**Hint:** `Slide your c8 Bishop to d7 to unpin and defend c6!` <br>**Best:** `Ice cold! ...Bd7 breaks the pin smoothly and activates your Bishop.` <br>**Blunder:** `Your c6 Knight is pinned and under attack! Unpin it right away with ...Bd7!` |
| 9 | `opponent` | `e1g1` | — | *(Auto-played: `8.O-O`)* |
| 10 | `player` | `['f8e7']` | `['f8c5', 'c6d4']` | **Prompt:** `Almost castled! Develop your dark-squared Bishop calmly so you can castle next move and enjoy your extra pawn.` <br>**Hint:** `Slide your f8 Bishop to e7!` <br>**Best:** `Slow 4.c3 crushed! Extra pawn, zero weaknesses, and castling ready next move!` <br>**Blunder:** `Clear the kingside so you can castle—develop your dark-squared Bishop to e7!` |

---

### Ch. 5 (Line 5.1): `fried_liver_bishop_pair` (**5 Player Moves**)
- **Name (`openings.lines.fried_liver_bishop_pair.name`):** `Unleash the Polerio Bishop Pair (...Bh2+! & ...Bb7!)`
- **`startFen`:** `r1b2rk1/p1q2pp1/2pb1n1p/n7/3Np3/3P3P/PPP1BPP1/RNBQ1RK1 b - - 0 13` *(Polerio middlegame: Black sacrificed one pawn for blazing piece activity and two laser Bishops!)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `player` | `['c6c5']` | `['f8d8', 'c8a6']` | **Prompt:** `Time to unleash the Polerio attack! Kick White's central d4 Knight AND open the long diagonal for your c8 Bishop!` <br>**Hint:** `Push your c6 pawn forward to c5!` <br>**Best:** `BOOM! ...c5! chases White's Knight AND clears the b7 sniper square for your Bishop!` <br>**Blunder:** `Open lines for your Bishop pair! Kick White's d4 Knight right now with ...c5!` |
| 2 | `opponent` | `d4b5` | — | *(Auto-played: `14.Nb5` — White forks your Queen and d6 Bishop!)* |
| 3 | `player` | `['d6h2']` | `['c7e7']` | **Prompt:** `White's Knight forked your Queen and Bishop! Don't lose your awesome Bishop—fire an IN-BETWEEN CHECK to save it with tempo!` <br>**Hint:** `Capture? No—slide your d6 Bishop to h2 with CHECK!` <br>**Best:** `ZWISCHENZUG MAGIC! ...Bh2+! saves your Bishop with check and shoves White's King into the corner!` <br>**Blunder:** `Don't let White chop your d6 Bishop for free! Save it with check using ...Bh2+!` |
| 4 | `opponent` | `g1h1` | — | *(Auto-played: `15.Kh1` — Forced!)* |
| 5 | `player` | `['c7e5']` | `['c7b8', 'c7e7']` | **Prompt:** `Now save your Queen by planting her right in the heart of the board—defending your h2 Bishop and aiming at White's King!` <br>**Hint:** `Move your c7 Queen to the central e5 square!` <br>**Best:** `MONSTER QUEEN! ...Qe5 keeps your h2 Bishop alive and rules the entire center!` <br>**Blunder:** `Your Queen is still attacked by Nb5! Centralize her powerfully on e5!` |
| 6 | `opponent` | `b5c3` | — | *(Auto-played: `16.Nc3` — White's Knight retreats to defend)* |
| 7 | `player` | `['c8b7']` | `['f8d8', 'e4d3']` | **Prompt:** `NOW UNLEASH THE SECOND BISHOP! Put your c8 Bishop on the monster diagonal aimed straight at White's cornered King!` <br>**Hint:** `Slide your c8 Bishop to b7!` <br>**Best:** `TWO LASER BEAMS! Both Polerio Bishops now point straight at White's h1 King!` <br>**Blunder:** `Activate your last minor piece on the killer long diagonal—play ...Bb7!` |
| 8 | `opponent` | `d3e4` | — | *(Auto-played: `17.dxe4`)* |
| 9 | `player` | `['a8d8']` | `['f8d8', 'f6e4']` | **Prompt:** `Bring the final attacker into the party! Slam your a8 Rook onto the open d-file with tempo on White's Queen!` <br>**Hint:** `Slide your a8 Rook to d8!` <br>**Best:** `FIERCE POLERIO ATTACK! Every single Black piece is screaming at White's King!` <br>**Blunder:** `Seize the open d-file with tempo on White's Queen—play ...Rad8!` |

---

### Ch. 5 (Line 5.2): `fried_liver_endgame_activity` (**5 Player Moves**)
- **Name (`openings.lines.fried_liver_endgame_activity.name`):** `Capablanca Endgame: Open File, 2nd Rank & Active King`
- **`startFen`:** `r4rk1/pp3ppp/2p5/8/8/2P5/PP3PPP/R3R1K1 b - - 0 20` *(Classic Italian/Polerio double-Rook endgame: equal pawns, open d-file waiting to be claimed!)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `player` | `['f8d8']` | `['a8d8', 'f8e8']` | **Prompt:** `Capablanca's #1 Rook Endgame Rule: Rooks belong on OPEN FILES! Claim the wide-open d-file before White wakes up!` <br>**Hint:** `Slide your f8 Rook to d8!` <br>**Best:** `TEXTBOOK! ...Rfd8 grabs the open d-file and immediately threatens to invade White's 2nd rank!` <br>**Blunder:** `Don't leave your Rooks sleeping on the back rank—seize the open d-file with ...Rfd8!` |
| 2 | `opponent` | `g1f1` | — | *(Auto-played: `21.Kf1` — White ignores the d-file!)* |
| 3 | `player` | `['d8d2']` | `['d8d7', 'g8f8']` | **Prompt:** `White ignored the d-file! Slam your Rook straight onto their 2nd rank ("a pig on the 7th") to attack b2 and trap their King!` <br>**Hint:** `Invade down the d-file with ...Rd2!` <br>**Best:** `MONSTER ROOK! ...Rd2! attacks b2 and cuts off White's King on the back rank!` <br>**Blunder:** `Invade the 2nd rank immediately! Slam your Rook onto d2!` |
| 4 | `opponent` | `e1e2` | — | *(Auto-played: `22.Re2` — White tries to trade off your monster Rook)* |
| 5 | `player` | `['a8d8']` | `['d2e2']` | **Prompt:** `White wants to kick you off the 2nd rank! Don't retreat—DOUBLE YOUR ROOKS so even if White trades, your second Rook STILL owns d2!` <br>**Hint:** `Bring your a8 Rook to d8 to back up your d2 Rook!` <br>**Best:** `PURE CAPABLANCA! ...Rad8! doubles Rooks on the open file—you keep permanent control of the 2nd rank!` <br>**Blunder:** `Back up your invading Rook! Double Rooks on the open d-file with ...Rad8!` |
| 6 | `opponent` | `e2d2` | — | *(Auto-played: `23.Rxd2` — White trades one pair of Rooks)* |
| 7 | `player` | `['d8d2']` | `[]` | **Prompt:** `Recapture on d2! Your second Rook glides right into the 2nd rank and keeps attacking White's b2 pawn!` <br>**Hint:** `Capture White's d2 Rook with your d8 Rook!` <br>**Best:** `Relentless! ...Rxd2 keeps White's Rook tied down to passive defense!` <br>**Blunder:** `Take back the Rook immediately with ...Rxd2!` |
| 8 | `opponent` | `a1b1` | — | *(Auto-played: `24.Rb1` — White's Rook is stuck passively defending b2!)* |
| 9 | `player` | `['g8f8']` | `['f7f5', 'g7g6']` | **Prompt:** `White's Rook is chained to b2! Now activate your final piece—wake up your King and march toward the center!` <br>**Hint:** `Step your King toward the center with ...Kf8!` <br>**Best:** `Fried Liver Shield MASTERED! Active Rook on the 2nd rank, active King, and White is completely tied up!` <br>**Blunder:** `In endgames, the King is a fighter! Start centralizing your King right now with ...Kf8!` |
