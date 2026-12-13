# ChessNuts V1.8 — The King's Indian Defense 5-Chapter Mastery Course (10 Verified Lines)

**Author:** Chess Pedagogy & Curriculum Consultant  
**Target Sprint:** V1.8 Sprint 11 (`CN-041` — PM & Dev Handoff Ready)  
**Opening ID:** `kings_indian_defense` (`1000_to_1400`, `black`, ECO `E60`)  
**Verification:** **100% programmatically verified** via `src/chess/boardController.js` (`10/10` lines, `51/51` player steps, `0` illegal moves, `0` `safeAlts` allowing checkmate in 1)  
**Total King's Indian Defense Course:** **5 Chapters / 10 Lines / 51 Interactive Player Moves** *(Line 1 = 6 moves from `INITIAL_FEN`; Lines 2–10 = 5 moves each)*

---

## 0. Opening Metadata (`src/data/openingLibrary.js` & `locales/*.json`)

- **`id`:** `kings_indian_defense`
- **`tier`:** `1000_to_1400`
- **`side`:** `black`
- **`eloRange`:** `1000–1400`
- **`eco`:** `E60`
- **Opening Title (`openings.items.kings_indian_defense.title`):** `King's Indian Defense`
- **Opening Tagline (`openings.items.kings_indian_defense.tagline`):** `Give up the center on move 1—then blow it wide open with ...e5! and a fearless kingside attack.`

---

## 1. Full 5-Chapter Architecture (`getOpeningCourse('kings_indian_defense')`)

| Chapter | Chapter Title (`openings.course.chapters.kid_ch*`) | Line A (Study 1) | Line B (Study 2) | Core Mastery Goal |
| :-: | :--- | :--- | :--- | :--- |
| **Ch. 1** | `Ch. 1: The Core KID Setup (1.d4 Nf6)` | `kid_core_setup` *(NEW — 6m)* | `kid_classical_d5_strike` *(NEW — 5m)* | Build the bulletproof `g6/Bg7/d6/O-O` fortress, strike with `6...e5!`, and launch `...f5!` when White closes with `7.d5` |
| **Ch. 2** | `Ch. 2: Exchange & Four Pawns Attack` | `kid_vs_exchange_dxe5` *(NEW — 5m)* | `kid_vs_four_pawns` *(NEW — 5m)* | Outplay the Exchange (`7.dxe5`) with `...c6`, `...Na6–c5`, & smash the greedy Four Pawns Attack (`5.f4`) with `6...c5!` |
| **Ch. 3** | `Ch. 3: Smashing the London & Trompowsky` | `kid_vs_london_system` *(NEW — 5m)* | `kid_vs_trompowsky_bg5` *(NEW — 5m)* | Blow up the London System with `...Nbd7`, `...Re8`, & `...e5!` and punish the Trompowsky (`2.Bg5`) immediately with `2...Ne4!` |
| **Ch. 4** | `Ch. 4: Anti-KID Systems (Sämisch & Fianchetto)` | `kid_vs_samisch_f3` *(NEW — 5m)* | `kid_vs_fianchetto_g3` *(NEW — 5m)* | Counter the Sämisch (`5.f3`) with `...e5!`, `...c6`, `...a6–b5!` & neutralize White's quiet Fianchetto (`g3/Bg2`) with `...Nc6` & `...e5!` |
| **Ch. 5** | `Ch. 5: KID Plans, Attacks & Endgames` | `kid_f5_kingside_storm` *(NEW — 5m)* | `kid_endgame_monster_bishop` *(NEW — 5m)* | Master the famous Mar del Plata kingside avalanche (`...f5!`, `...f4!`, `...g5!`) & unleash the `g7` Dragon Bishop in a Capablanca endgame |

---

## 2. All 10 Brand-New Verified Lines (51 Player Moves)

---

### Ch. 1 (Line 1.1): `kid_core_setup` (**6 Player Moves — from `INITIAL_FEN`**)
- **Name (`openings.lines.kid_core_setup.name`):** `The Core KID Setup (1.d4 Nf6 ... 6...e5!)`
- **`startFen`:** `rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1` *(`INITIAL_FEN`)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `opponent` | `d2d4` | — | *(Auto-played: `1.d4`)* |
| 2 | `player` | `['g8f6']` | `[]` | **Prompt:** `Welcome to the King's Indian Defense! Don't copy White with ...d5—stop 2.e4 immediately by developing your kingside Knight!` <br>**Hint:** `Develop your g8 Knight to f6!` <br>**Best:** `Hypermodern swagger! 1...Nf6 fights for e4 and d5 from a distance and starts the KID!` <br>**Blunder:** `Stay true to the King's Indian—develop your g8 Knight to f6 right on move 1!` |
| 3 | `opponent` | `c2c4` | — | *(Auto-played: `2.c4`)* |
| 4 | `player` | `['g7g6']` | `['d7d6']` | **Prompt:** `Time to build the Dragon's lair! Open the g7 square so your dark-squared Bishop can snipe the entire long diagonal!` <br>**Hint:** `Push your g-pawn one square to g6!` <br>**Best:** `Textbook KID! 2...g6 prepares the mighty g7 Bishop that powers every King's Indian attack!` <br>**Blunder:** `Don't forget your fianchetto—push your g-pawn one square to g6!` |
| 5 | `opponent` | `b1c3` | — | *(Auto-played: `3.Nc3`)* |
| 6 | `player` | `['f8g7']` | `['d7d6']` | **Prompt:** `Unleash the KID Dragon Bishop! Park it on g7 where it x-rays the entire h8–a1 diagonal AND clears the path to castle!` <br>**Hint:** `Move your f8 Bishop to g7!` <br>**Best:** `MONSTER BISHOP! On g7 it defends your King AND targets White's whole center!` <br>**Blunder:** `Finish your fianchetto right away—slide your f8 Bishop onto g7!` |
| 7 | `opponent` | `e2e4` | — | *(Auto-played: `4.e4` — White grabs the big pawn center)* |
| 8 | `player` | `['d7d6']` | `['e8g8']` | **Prompt:** `White built a huge pawn center—and walked right into our trap! Stop e5 cold by pushing your d-pawn one square.` <br>**Hint:** `Push your d-pawn one square to d6!` <br>**Best:** `Ice cold! 4...d6 stops White's e5 push and sets up our upcoming ...e5! counterstrike!` <br>**Blunder:** `Don't let White kick your f6 Knight with e5! Lock it down with 4...d6!` |
| 9 | `opponent` | `g1f3` | — | *(Auto-played: `5.Nf3`)* |
| 10 | `player` | `['e8g8']` | `['e7e5', 'b8d7']` | **Prompt:** `Before we blow up the center, get your King 100% safe! Tuck it behind your bulletproof g6/Bg7 fortress.` <br>**Hint:** `Castle kingside with 5...O-O!` <br>**Best:** `King tucked, fortress locked! Now you're ready to strike White's center with zero fear!` <br>**Blunder:** `Safety first! Castle kingside right now before opening the center!` |
| 11 | `opponent` | `f1e2` | — | *(Auto-played: `6.Be2`)* |
| 12 | `player` | `['e7e5']` | `['b8d7', 'c7c5']` | **Prompt:** `STRIKE TIME! You let White build a big center—now blow it wide open with the signature King's Indian counterpunch!` <br>**Hint:** `Push your e-pawn two squares to e5!` <br>**Best:** `BOOM! 6...e5! is the heartbeat of the King's Indian—forcing White to make a tough decision right now!` <br>**Blunder:** `Don't play shy moves! Challenge White's center immediately with 6...e5!` |

---

### Ch. 1 (Line 1.2): `kid_classical_d5_strike` (**5 Player Moves**)
- **Name (`openings.lines.kid_classical_d5_strike.name`):** `Closed Center (7.d5): Reroute & Launch ...f5!`
- **`startFen`:** `rnbq1rk1/ppp2pbp/3p1np1/4p3/2PPP3/2N2N2/PP2BPPP/R1BQK2R w KQ e6 0 7` *(after `1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6 5.Nf3 O-O 6.Be2 e5`)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `opponent` | `d4d5` | — | *(Auto-played: `7.d5` — White locks the center!)* |
| 2 | `player` | `['b8d7']` | `['a7a5', 'f6e8']` | **Prompt:** `White pushed d5 and locked the center—that means your pawn chain points at White's King! Develop your queenside Knight flexibly first.` <br>**Hint:** `Bring your b8 Knight to d7—supporting c5 and e5 without blocking your pieces!` <br>**Best:** `Classic KID! 7...Nbd7 keeps your options open and prepares to swing into the kingside!` <br>**Blunder:** `Develop smoothly in the closed center—bring your b8 Knight out to d7!` |
| 3 | `opponent` | `e1g1` | — | *(Auto-played: `8.O-O`)* |
| 4 | `player` | `['f6e8']` | `['f6h5', 'a7a5']` | **Prompt:** `Time for the #1 King's Indian plan! Your f6 Knight is blocking your f-pawn—tuck it back so you can unleash ...f5! next move!` <br>**Hint:** `Retreat your f6 Knight to e8 to clear the f-pawn's runway!` <br>**Best:** `PURE GRANDMASTER! 8...Ne8 looks backwards, but it unlocks the ferocious ...f5! kingside break!` <br>**Blunder:** `Clear the path for your f-pawn! Tuck your f6 Knight smoothly back to e8!` |
| 5 | `opponent` | `c1e3` | — | *(Auto-played: `9.Be3`)* |
| 6 | `player` | `['f7f5']` | `[]` | **Prompt:** `THE RUNWAY IS CLEAR! Launch the signature King's Indian kingside counterattack right now!` <br>**Hint:** `Push your f-pawn two squares to f5!` <br>**Best:** `KABOOM! 9...f5! rips into White's center and kicks off your fearless kingside attack!` <br>**Blunder:** `Don't wait around—strike White's e4 pawn immediately with 9...f5!` |
| 7 | `opponent` | `e4f5` | — | *(Auto-played: `10.exf5` — White captures to slow you down)* |
| 8 | `player` | `['g6f5']` | `[]` | **Prompt:** `White took on f5! Recapture with your g-pawn so you build a monster e5–f5 pawn duo AND open the g-file for your Rook!` <br>**Hint:** `Capture on f5 with your g6 pawn!` <br>**Best:** `FEARLESS! 10...gxf5 creates a rolling pawn center and opens the g-file straight at White's King!` <br>**Blunder:** `Don't stay down a pawn—recapture on f5 with your g6 pawn!` |
| 9 | `opponent` | `f3g5` | — | *(Auto-played: `11.Ng5` — threatening the sneaky Ne6 fork!)* |
| 10 | `player` | `['d7f6']` | `[]` | **Prompt:** `BLUNDER RADAR! White's g5 Knight is eyeing e6 to fork your Queen and Bishop! Unblock your c8 Bishop to guard e6 and activate your Knight!` <br>**Hint:** `Hop your d7 Knight to f6—unblocking your c8 Bishop to cover e6 AND preparing ...h6!` <br>**Best:** `Sharp! 11...Ndf6 covers e6 with your c8 Bishop, brings your Knight to a dream square, and prepares ...h6!` <br>**Blunder:** `Watch out for Ne6! Move your d7 Knight to f6 so your c8 Bishop guards e6 immediately!` |

---

### Ch. 2 (Line 2.1): `kid_vs_exchange_dxe5` (**5 Player Moves**)
- **Name (`openings.lines.kid_vs_exchange_dxe5.name`):** `Beat the Exchange (7.dxe5): Rule c5 & the d-File`
- **`startFen`:** `rnbq1rk1/ppp2pbp/3p1np1/4p3/2PPP3/2N2N2/PP2BPPP/R1BQK2R w KQ e6 0 7` *(after `1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6 5.Nf3 O-O 6.Be2 e5`)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `opponent` | `d4e5` | — | *(Auto-played: `7.dxe5` — The Exchange Variation!)* |
| 2 | `player` | `['d6e5']` | `[]` | **Prompt:** `White traded on e5 hoping for a boring Queenless endgame. Recapture cleanly and show them Black has all the fun!` <br>**Hint:** `Capture White's e5 pawn with your d6 pawn!` <br>**Best:** `Clean! 7...dxe5 opens the d-file for your Rooks and invites White into your playground!` <br>**Blunder:** `Don't stay down a pawn—recapture on e5 immediately with 7...dxe5!` |
| 3 | `opponent` | `d1d8` | — | *(Auto-played: `8.Qxd8` — White trades Queens)* |
| 4 | `player` | `['f8d8']` | `[]` | **Prompt:** `Queens are off—time to seize the open d-file! Recapture with your Rook so you own the highway right away.` <br>**Hint:** `Capture White's Queen on d8 with your f8 Rook!` <br>**Best:** `Dominant! 8...Rxd8 grabs the open d-file with tempo and activates your Rook for free!` <br>**Blunder:** `Take back the Queen immediately with 8...Rxd8!` |
| 5 | `opponent` | `e1g1` | — | *(Auto-played: `9.O-O`)* |
| 6 | `player` | `['c7c6']` | `['b8a6', 'd8e8']` | **Prompt:** `Stop White's biggest dream in the Exchange KID! Lock White's c3 Knight OUT of the juicy d5 outpost with one calm pawn move.` <br>**Hint:** `Push your c-pawn one square to c6 to guard d5!` <br>**Best:** `PURE PROPHYLAXIS! 9...c6 shuts down Nd5 forever and keeps White's Knight totally stuck!` <br>**Blunder:** `Don't let White plant a monster Knight on d5—control it right away with 9...c6!` |
| 7 | `opponent` | `h2h3` | — | *(Auto-played: `10.h3`)* |
| 8 | `player` | `['b8a6']` | `['b8d7', 'd8e8']` | **Prompt:** `Time for the signature Exchange KID Knight maneuver! Route your b8 Knight to the rim so it can leap onto the dream c5 square!` <br>**Hint:** `Develop your b8 Knight to a6—headed straight for c5!` <br>**Best:** `Grandmaster geometry! A Knight on a6 isn't dim when it's heading to the monster c5 outpost!` <br>**Blunder:** `Route your b8 Knight toward c5—start the classic maneuver with 10...Na6!` |
| 9 | `opponent` | `f1e1` | — | *(Auto-played: `11.Re1` — reinforcing e4)* |
| 10 | `player` | `['a6c5']` | `['f6d7']` | **Prompt:** `LAND THE EAGLE! Hop your a6 Knight onto the c5 dream square—putting instant pressure on e4 and eyeing d3!` <br>**Hint:** `Jump your a6 Knight to c5!` <br>**Best:** `Exchange KID mastered! Your c5 Knight is a beast, d5 is locked down, and your pieces flow effortlessly!` <br>**Blunder:** `Complete the Knight maneuver—plant it on the dream c5 outpost right now!` |

---

### Ch. 2 (Line 2.2): `kid_vs_four_pawns` (**5 Player Moves**)
- **Name (`openings.lines.kid_vs_four_pawns.name`):** `Punish the Greedy Four Pawns Attack (6...c5!)`
- **`startFen`:** `rnbq1rk1/ppp1ppbp/3p1np1/8/2PPPP2/2N5/PP4PP/R1BQKBNR w KQ - 1 6` *(after `1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6 5.f4 O-O`)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `opponent` | `g1f3` | — | *(Auto-played: `6.Nf3` — The Four Pawns Attack!)* |
| 2 | `player` | `['c7c5']` | `['b8a6', 'b8d7']` | **Prompt:** `White got greedy and pushed FOUR pawns in the opening! Smash their overextended center right now before they can castle!` <br>**Hint:** `Push your c-pawn two squares to c5 to attack d4!` <br>**Best:** `RUTHLESS! 6...c5! strikes the Four Pawns Attack right where it hurts—overextended centers crumble fast!` <br>**Blunder:** `Don't play passively against the Four Pawns Attack! Hit White's d4 pawn immediately with 6...c5!` |
| 3 | `opponent` | `d4d5` | — | *(Auto-played: `7.d5`)* |
| 4 | `player` | `['e7e6']` | `['b7b5']` | **Prompt:** `Keep chipping away! White's King is still stuck in the middle—undermine their d5 pawn right now to rip open the e-file!` <br>**Hint:** `Push your e-pawn one square to e6!` <br>**Best:** `Relentless! 7...e6 blows open the center while White's King is still wide open on e1!` <br>**Blunder:** `Attack White's overextended d5 pawn immediately with 7...e6!` |
| 5 | `opponent` | `f1e2` | — | *(Auto-played: `8.Be2`)* |
| 6 | `player` | `['e6d5']` | `['f8e8']` | **Prompt:** `Crack open the e-file! Trade pawns on d5 so your Rook can laser-beam straight down at White's King and e4 pawn!` <br>**Hint:** `Capture White's d5 pawn with your e6 pawn!` <br>**Best:** `BOOM! 8...exd5 blasts open the e-file—White's big center is turning into big targets!` <br>**Blunder:** `Open the e-file right now by capturing 8...exd5!` |
| 7 | `opponent` | `c4d5` | — | *(Auto-played: `9.cxd5`)* |
| 8 | `player` | `['f8e8']` | `['c8g4', 'b7b5']` | **Prompt:** `Bring the Rook to the open highway! Slam it onto e8 to pile a second attacker onto White's weak e4 pawn!` <br>**Hint:** `Slide your f8 Rook to e8!` <br>**Best:** `LASER BEAM! 9...Re8 attacks e4 twice and puts White under massive pressure!` <br>**Blunder:** `Seize the open e-file and target e4 immediately with 9...Re8!` |
| 9 | `opponent` | `e1g1` | — | *(Auto-played: `10.O-O` — White castles and forgets about e4!)* |
| 10 | `player` | `['f6e4']` | `[]` | **Prompt:** `C.C.T. CHECK! White castled and left their e4 pawn underdefended—you have TWO attackers on it! Snack on that free central pawn!` <br>**Hint:** `Capture White's e4 pawn with your f6 Knight!` <br>**Best:** `CHOMP! 10...Nxe4! wins a clean central pawn—if White takes Nxe4, ...Rxe4 dominates the whole board!` <br>**Blunder:** `White hung their e4 pawn! Cash in immediately with 10...Nxe4!` |

---

### Ch. 3 (Line 3.1): `kid_vs_london_system` (**5 Player Moves**)
- **Name (`openings.lines.kid_vs_london_system.name`):** `Crush the London System with ...Nbd7, ...Re8 & ...e5!`
- **`startFen`:** `rnbqk2r/ppppppbp/5np1/8/3P1B2/4P3/PPP2PPP/RN1QKBNR w KQkq - 1 4` *(after `1.d4 Nf6 2.Bf4 g6 3.e3 Bg7`)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `opponent` | `g1f3` | — | *(Auto-played: `4.Nf3` — Classic London development)* |
| 2 | `player` | `['e8g8']` | `['d7d6']` | **Prompt:** `White is playing the autopilot London System. Stay calm, tuck your King safely away, and get ready to blow up their pyramid!` <br>**Hint:** `Castle kingside with 4...O-O!` <br>**Best:** `Zero stress! 4...O-O gets your King safe first so you can attack White's center at full speed!` <br>**Blunder:** `Get your King tucked safely into the corner first with 4...O-O!` |
| 3 | `opponent` | `f1e2` | — | *(Auto-played: `5.Be2`)* |
| 4 | `player` | `['d7d6']` | `['c7c5']` | **Prompt:** `Set up the King's Indian anti-London blueprint! Push your d-pawn one square to prepare the big ...e5! central break.` <br>**Hint:** `Push your d-pawn one square to d6!` <br>**Best:** `Smart! 5...d6 stops Ne5 ideas and builds the launchpad for ...e5!` <br>**Blunder:** `Prepare your central counterstrike smoothly with 5...d6!` |
| 5 | `opponent` | `h2h3` | — | *(Auto-played: `6.h3` — classic London loft for the f4 Bishop)* |
| 6 | `player` | `['b8d7']` | `['c7c5', 'b7b6']` | **Prompt:** `White played their classic h3 loft. Develop your queenside Knight so it backs up your upcoming ...e5! push.` <br>**Hint:** `Bring your b8 Knight to d7!` <br>**Best:** `Pure harmony! 6...Nbd7 develops a piece AND adds a defender to the e5 square!` <br>**Blunder:** `Back up your ...e5! plan while developing—bring your b8 Knight to d7!` |
| 7 | `opponent` | `e1g1` | — | *(Auto-played: `7.O-O`)* |
| 8 | `player` | `['f8e8']` | `['c7c5', 'd8e8']` | **Prompt:** `One final piece before ignition! Slide your Rook to e8 so ...e5! is backed up by a pawn, a Knight, AND a Rook!` <br>**Hint:** `Move your f8 Rook to e8!` <br>**Best:** `FULLY LOADED! 7...Re8 guarantees your ...e5! strike hits like a freight train!` <br>**Blunder:** `Support the e5 square with your Rook first—slide it to e8!` |
| 9 | `opponent` | `c2c3` | — | *(Auto-played: `8.c3` — White finishes their London triangle)* |
| 10 | `player` | `['e7e5']` | `['c7c5']` | **Prompt:** `IGNITION! White is snoozing in their London triangle—blast open the center and kick their f4 Bishop right now!` <br>**Hint:** `Push your e-pawn two squares to e5!` <br>**Best:** `LONDON SMASHED! 8...e5! seizes space, kicks the f4 Bishop, and hands Black the initiative!` <br>**Blunder:** `Fire the cannon! Strike the center and kick the f4 Bishop with 8...e5!` |

---

### Ch. 3 (Line 3.2): `kid_vs_trompowsky_bg5` (**5 Player Moves**)
- **Name (`openings.lines.kid_vs_trompowsky_bg5.name`):** `Punish the Trompowsky (2.Bg5 Ne4!)`
- **`startFen`:** `rnbqkb1r/pppppppp/5n2/8/3P4/8/PPP1PPPP/RNBQKBNR w KQkq - 1 2` *(after `1.d4 Nf6`)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `opponent` | `c1g5` | — | *(Auto-played: `2.Bg5` — The Trompowsky Attack!)* |
| 2 | `player` | `['f6e4']` | `['d7d5', 'e7e6']` | **Prompt:** `White hit you with the tricky Trompowsky (2.Bg5) hoping to double your pawns! Don't flinch—leap into the center and kick their Bishop immediately!` <br>**Hint:** `Jump your f6 Knight to e4—attacking White's g5 Bishop right away!` <br>**Best:** `FEARLESS! 2...Ne4! dodges Bxf6, kicks the Bishop with tempo, and seizes the center!` <br>**Blunder:** `Punish 2.Bg5 actively! Leap your f6 Knight to e4 to kick their Bishop!` |
| 3 | `opponent` | `g5f4` | — | *(Auto-played: `3.Bf4` — retreating the Bishop)* |
| 4 | `player` | `['d7d5']` | `['c7c5']` | **Prompt:** `White already moved their Bishop TWICE! Claim your share of the center right now and lock down your monster e4 Knight.` <br>**Hint:** `Push your d-pawn two squares to d5!` <br>**Best:** `Strong! 3...d5 grabs central space and turns your e4 Knight into an anchor!` <br>**Blunder:** `Seize the center while White wasted time—push your d-pawn to d5!` |
| 5 | `opponent` | `e2e3` | — | *(Auto-played: `4.e3`)* |
| 6 | `player` | `['c7c5']` | `['e7e6', 'c8f5']` | **Prompt:** `Keep the pressure cranked up! Strike at White's d4 pawn and open the diagonal for your Queen.` <br>**Hint:** `Push your c-pawn two squares to c5!` <br>**Best:** `Active and aggressive! 4...c5 attacks d4 and opens the runway for ...Qb6!` <br>**Blunder:** `Challenge White's d4 pawn right away with 4...c5!` |
| 7 | `opponent` | `g1f3` | — | *(Auto-played: `5.Nf3`)* |
| 8 | `player` | `['b8c6']` | `['e7e6', 'c8f5']` | **Prompt:** `Keep developing with purpose! Bring your queenside Knight to its strongest central square.` <br>**Hint:** `Develop your b8 Knight to c6!` <br>**Best:** `Clean! 5...Nc6 piles more pressure onto d4 and keeps every Black piece humming.` <br>**Blunder:** `Develop actively toward the center—bring your b8 Knight out to c6!` |
| 9 | `opponent` | `c2c3` | — | *(Auto-played: `6.c3` — propping up d4)* |
| 10 | `player` | `['d8b6']` | `['e7e6', 'c8f5']` | **Prompt:** `White's c1 Bishop left the queenside undefended! Swing your Queen out to target White's lonely b2 pawn immediately!` <br>**Hint:** `Move your Queen to b6—attacking White's b2 pawn!` <br>**Best:** `TROMPOWSKY CRUSHED! 6...Qb6 hits b2, pressures d4, and puts White straight on the back foot!` <br>**Blunder:** `Punish White's missing c1 Bishop—attack b2 immediately with 6...Qb6!` |

---

### Ch. 4 (Line 4.1): `kid_vs_samisch_f3` (**5 Player Moves**)
- **Name (`openings.lines.kid_vs_samisch_f3.name`):** `Counter the Sämisch (5.f3): ...e5! & ...a6–b5!`
- **`startFen`:** `rnbq1rk1/ppp1ppbp/3p1np1/8/2PPP3/2N2P2/PP4PP/R1BQKBNR w KQ - 1 6` *(after `1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6 5.f3 O-O`)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `opponent` | `c1e3` | — | *(Auto-played: `6.Be3` — The Sämisch Attack!)* |
| 2 | `player` | `['e7e5']` | `['c7c5', 'b8c6']` | **Prompt:** `White played the super-aggressive Sämisch (5.f3 + 6.Be3) to castle queenside and mate you! Strike the center right now before they get set up!` <br>**Hint:** `Push your e-pawn two squares to e5!` <br>**Best:** `Fearless! 6...e5! forces White to show their hand before their kingside attack even starts!` <br>**Blunder:** `Don't sit back against the Sämisch! Hit the center right away with 6...e5!` |
| 3 | `opponent` | `d4d5` | — | *(Auto-played: `7.d5`)* |
| 4 | `player` | `['c7c6']` | `['f6h5', 'a7a5']` | **Prompt:** `White wants to hide their King on the queenside—so let's start tearing their queenside apart RIGHT NOW! Attack the d5 wedge!` <br>**Hint:** `Push your c-pawn one square to c6!` <br>**Best:** `Street-smart chess! 7...c6 cracks open the c-file right where White wants to castle!` <br>**Blunder:** `Target White's queenside right away—challenge d5 with 7...c6!` |
| 5 | `opponent` | `d1d2` | — | *(Auto-played: `8.Qd2` — preparing O-O-O and Bh6)* |
| 6 | `player` | `['c6d5']` | `['a7a6', 'b8a6']` | **Prompt:** `White lined up Qd2 to castle queenside! Trade pawns on d5 right now to blast open the c-file straight toward their future King!` <br>**Hint:** `Capture White's d5 pawn with your c6 pawn!` <br>**Best:** `CRISP! 8...cxd5 opens the c-file and clears c6 for your queenside counterplay!` <br>**Blunder:** `Open lines on the queenside immediately by capturing 8...cxd5!` |
| 7 | `opponent` | `c4d5` | — | *(Auto-played: `9.cxd5`)* |
| 8 | `player` | `['a7a6']` | `['b8d7', 'f6h5']` | **Prompt:** `Start the queenside pawn storm! Prepare ...b5! so White thinks twice before ever castling queenside!` <br>**Hint:** `Push your a-pawn one square to a6!` <br>**Best:** `PROACTIVE! 9...a6 sets up ...b5! and gives you lightning-fast queenside counterplay!` <br>**Blunder:** `Keep your queenside attack rolling—prepare ...b5! with 9...a6!` |
| 9 | `opponent` | `g1e2` | — | *(Auto-played: `10.Nge2`)* |
| 10 | `player` | `['b7b5']` | `['b8d7']` | **Prompt:** `UNLEASH THE STORM! Grab massive queenside space and make White's queenside way too scary for their King!` <br>**Hint:** `Push your b-pawn two squares to b5!` <br>**Best:** `SÄMISCH COUNTERED! 10...b5! seizes the queenside initiative and leaves White scrambling!` <br>**Blunder:** `Launch your queenside counterattack right now with 10...b5!` |

---

### Ch. 4 (Line 4.2): `kid_vs_fianchetto_g3` (**5 Player Moves**)
- **Name (`openings.lines.kid_vs_fianchetto_g3.name`):** `Beat the Quiet Fianchetto (g3/Bg2): ...Nc6 & ...e5!`
- **`startFen`:** `rnbqk2r/ppppppbp/5np1/8/2PP4/5N2/PP2PPPP/RNBQKB1R w KQkq - 2 4` *(after `1.d4 Nf6 2.c4 g6 3.Nf3 Bg7`)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `opponent` | `g2g3` | — | *(Auto-played: `4.g3` — White's quiet Fianchetto System)* |
| 2 | `player` | `['e8g8']` | `['d7d6']` | **Prompt:** `White chose the super-solid Fianchetto System (g3 + Bg2) to mirror your Bishop. Stay chill and castle first!` <br>**Hint:** `Castle kingside with 4...O-O!` <br>**Best:** `Smooth and effortless! 4...O-O gets your King safe before you commit your center pawns.` <br>**Blunder:** `Keep it simple and safe—castle kingside right away with 4...O-O!` |
| 3 | `opponent` | `f1g2` | — | *(Auto-played: `5.Bg2`)* |
| 4 | `player` | `['d7d6']` | `['c7c5']` | **Prompt:** `Lay the foundation for your central counterpunch! Push your d-pawn one square to prepare ...Nc6 and ...e5!` <br>**Hint:** `Push your d-pawn one square to d6!` <br>**Best:** `Rock-solid! 5...d6 controls e5 and keeps your g7 Bishop ready to roar.` <br>**Blunder:** `Build your flexible KID shell with 5...d6!` |
| 5 | `opponent` | `e1g1` | — | *(Auto-played: `6.O-O`)* |
| 6 | `player` | `['b8c6']` | `['b8d7', 'c7c5']` | **Prompt:** `Play the dynamic Grandmaster setup! Since White didn't put a pawn on e4, bring your Knight actively to c6 to pressure d4 AND support ...e5!` <br>**Hint:** `Develop your b8 Knight to c6!` <br>**Best:** `DYNAMIC! 6...Nc6 eyes d4 and sets up an explosive ...e5! central strike!` <br>**Blunder:** `Develop actively and eye d4—bring your b8 Knight to c6!` |
| 7 | `opponent` | `b1c3` | — | *(Auto-played: `7.Nc3`)* |
| 8 | `player` | `['e7e5']` | `['a7a6', 'c8f5']` | **Prompt:** `TIME TO STRIKE! White didn't stop ...e5—claim your share of the center right now!` <br>**Hint:** `Push your e-pawn two squares to e5!` <br>**Best:** `TEXTBOOK! 7...e5! equalizes effortlessly and wakes up every single Black piece!` <br>**Blunder:** `Seize the center right on time with 7...e5!` |
| 9 | `opponent` | `d4d5` | — | *(Auto-played: `8.d5` — kicking your c6 Knight)* |
| 10 | `player` | `['c6e7']` | `['c6b8']` | **Prompt:** `White pushed d5 to kick your c6 Knight. Tuck it smoothly onto e7 where it stays flexible and gets ready to support ...f5!` <br>**Hint:** `Retreat your c6 Knight to e7!` <br>**Best:** `FIANCHETTO NEUTRALIZED! 8...Ne7 keeps your pieces harmonious with an easy ...Nd7 and ...f5! plan ahead!` <br>**Blunder:** `Watch your c6 Knight! Don't hang it to dxc6—reroute it cleanly to e7!` |

---

### Ch. 5 (Line 5.1): `kid_f5_kingside_storm` (**5 Player Moves**)
- **Name (`openings.lines.kid_f5_kingside_storm.name`):** `The Mar del Plata Avalanche (...f5!, ...f4!, ...g5!)`
- **`startFen`:** `r1bq1rk1/pppnnpbp/3p2p1/3Pp3/2P1P3/2N1B3/PP2BPPP/R2QNRK1 b - - 4 10` *(Classic Mar del Plata closed-center KID: after `1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6 5.Nf3 O-O 6.Be2 e5 7.O-O Nc6 8.d5 Ne7 9.Ne1 Nd7 10.Be3`)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `player` | `['f7f5']` | `[]` | **Prompt:** `WELCOME TO THE MAR DEL PLATA ATTACK! The center is locked and your pieces are coiled like a spring—launch the kingside avalanche!` <br>**Hint:** `Push your f-pawn two squares to f5!` <br>**Best:** `HERE IT COMES! 10...f5! is the battle cry of Bobby Fischer and Garry Kasparov!` <br>**Blunder:** `Attack on the side where your pawns point! Launch the storm immediately with 10...f5!` |
| 2 | `opponent` | `f2f3` | — | *(Auto-played: `11.f3` — White braces for impact and clears f2)* |
| 3 | `player` | `['f5f4']` | `[]` | **Prompt:** `SLAM THE DOOR! Push your f-pawn forward to kick White's e3 Bishop, lock the center tight, and claim massive attacking space!` <br>**Hint:** `Push your f5 pawn forward to f4!` <br>**Best:** `CRUSHING! 11...f4! kicks the Bishop back and turns White's kingside into your hunting ground!` <br>**Blunder:** `Keep the avalanche rolling—kick White's e3 Bishop with 11...f4!` |
| 4 | `opponent` | `e3f2` | — | *(Auto-played: `12.Bf2` — retreating the Bishop)* |
| 5 | `player` | `['g6g5']` | `['d7f6']` | **Prompt:** `DON'T STOP NOW! Roll your g-pawn forward to build a tidal wave aimed straight at White's castled King!` <br>**Hint:** `Push your g6 pawn forward to g5!` <br>**Best:** `PURE KING'S INDIAN MAGIC! 12...g5! prepares ...Ng6, ...Nf6, and the knockout ...g4! smash!` <br>**Blunder:** `Keep the pawn storm surging toward White's King—push 12...g5!` |
| 6 | `opponent` | `a1c1` | — | *(Auto-played: `13.Rc1` — White races on the queenside)* |
| 7 | `player` | `['e7g6']` | `['d7f6', 'f8f7']` | **Prompt:** `Pawns open the doors—pieces deliver checkmate! Swing your e7 Knight toward the kingside to join the party!` <br>**Hint:** `Hop your e7 Knight to g6!` <br>**Best:** `RELENTLESS! 13...Ng6 brings your Knight right next to White's King and clears the way for your other pieces!` <br>**Blunder:** `Bring your pieces into the kingside attack—swing your e7 Knight to g6!` |
| 8 | `opponent` | `c4c5` | — | *(Auto-played: `14.c5` — White tries to counterattack on the queenside)* |
| 9 | `player` | `['d7f6']` | `['h7h5', 'f8f7']` | **Prompt:** `Ignore White's queenside noise—their King is in danger! Bring your second Knight into the kingside storm!` <br>**Hint:** `Hop your d7 Knight to f6!` <br>**Best:** `MAR DEL PLATA MASTERED! Every Black piece is aiming at White's King while ...h5 and ...g4! finish the job!` <br>**Blunder:** `Keep piling pieces onto the kingside—bring your d7 Knight into the attack on f6!` |

---

### Ch. 5 (Line 5.2): `kid_endgame_monster_bishop` (**5 Player Moves**)
- **Name (`openings.lines.kid_endgame_monster_bishop.name`):** `Endgame Mastery: Unleash the g7 Dragon Bishop`
- **`startFen`:** `6k1/2p2pbp/1p1p2p1/3P4/4P3/1P6/3N1PPP/6K1 b - - 0 30` *(Capablanca-style KID endgame: equal material, wide-open `h8–a1` long diagonal for Black's `g7` Dragon Bishop vs White's passive `d2` Knight!)*

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `player` | `['g8f8']` | `['g7c3', 'f7f5']` | **Prompt:** `Capablanca's Golden Endgame Rule! Queens and Rooks are off—wake up your King immediately and march it toward the center!` <br>**Hint:** `Step your King to f8—in endgames, the King is a fighting piece!` <br>**Best:** `Grandmaster instinct! 30...Kf8 activates your King right away before White can untangle.` <br>**Blunder:** `Don't leave your King snoozing on g8—activate it immediately with 30...Kf8!` |
| 2 | `opponent` | `g1f1` | — | *(Auto-played: `31.Kf1`)* |
| 3 | `player` | `['f8e7']` | `['g7c3', 'f7f5']` | **Prompt:** `Keep marching! Bring your King into the heart of the board to support your pawns and shut out White's King.` <br>**Hint:** `Step your King to e7!` <br>**Best:** `Smooth! 31...Ke7 centralizes your King and keeps every square under control.` <br>**Blunder:** `Keep centralizing your King—step smoothly to e7!` |
| 4 | `opponent` | `f1e2` | — | *(Auto-played: `32.Ke2`)* |
| 5 | `player` | `['g7c3']` | `['f7f5', 'e7d7']` | **Prompt:** `UNLEASH THE DRAGON! Your g7 Bishop owns the wide-open long diagonal—swoop down to attack White's passive d2 Knight!` <br>**Hint:** `Slide your g7 Bishop all the way down the long diagonal to c3!` <br>**Best:** `MONSTER BISHOP! 32...Bc3! dominates both wings and forces White's Knight to scramble!` <br>**Blunder:** `Use that wide-open h8–a1 diagonal! Swoop your g7 Bishop down to c3!` |
| 6 | `opponent` | `d2c4` | — | *(Auto-played: `33.Nc4` — White hops out and attacks your b6 pawn!)* |
| 7 | `player` | `['c3d4']` | `['e7d7', 'b6b5']` | **Prompt:** `C.C.T. CHECK! White's c4 Knight is attacking your b6 pawn—don't play passively! Park your Bishop in the dead center where it defends b6 AND attacks f2!` <br>**Hint:** `Slide your c3 Bishop one square to d4—defending b6 and targeting f2 at the same time!` <br>**Best:** `PURE CAPABLANCA! 33...Bd4! defends b6, attacks f2, and rules the entire chessboard from the center!` <br>**Blunder:** `Watch your b6 pawn! Defend it actively while attacking f2 with 33...Bd4!` |
| 8 | `opponent` | `f2f3` | — | *(Auto-played: `34.f3` — White saves their f2 pawn)* |
| 9 | `player` | `['f7f5']` | `['e7d7', 'h7h5']` | **Prompt:** `Finish the squeeze! Strike at White's e4 pawn right now to open even more lines for your unstoppable Dragon Bishop!` <br>**Hint:** `Push your f-pawn two squares to f5!` <br>**Best:** `KID ENDGAME MASTERED! Active King, dominant d4 Dragon Bishop, and White's pawns are crumbling!` <br>**Blunder:** `Keep turning up the pressure—chip away at White's e4 pawn with 34...f5!` |
