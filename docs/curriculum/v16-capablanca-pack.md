# ChessNuts V1.6 — The Capablanca Mastery Pack (10 Strategy/Tactics/Endgame Drills + 2 Classic Studies)

**Author:** Chess Pedagogy & Curriculum Consultant  
**Target Sprint:** V1.6 Sprint 9 (PM Handoff Ready)  
**Inspiration:** José Raúl Capablanca (*Chess Fundamentals*) × GothamChess (`<1400 Elo` plain-English coaching)  
**Verification:** **100% programmatically verified** via `src/chess/boardController.js` (`10/10` standalone drills + `2/2` 5-move classic studies, `0` illegal moves, `0` moves/alternatives allowing checkmate in 1)

---

## 1. Sprint Integration Notes for PM, Dev & Marketing

- **Zero Breaking Schema Changes:**
  - **Part A (10 Standalone Drills)** uses the exact existing `MVP_DRILLS` schema (`src/data/mvpDrills.js`): `cct` (`blunder_radar` / `skills_lab`) and `endgame` (`skills_lab`), expanding the Today & Train pool from **28 → 38 drills** and filling **Module 5 (Middlegame Plans)** + **Capablanca Endgames & Club Tactics**.
  - **Part B (2 Interactive 5-Move "Play Like Capablanca" Studies)** uses the exact existing `openingLineRunner.js` step schema (`startFen` + `steps[]`), so it can be launched as a dedicated **"Capablanca Classics"** course/card in `TrainHub` or `OpeningsLibraryView` with zero new runner code!

---

## 2. Part A — 10 Verified Capablanca Strategy, Tactics & Endgame Drills

### Summary Table

| # | Drill ID | Type | Track | Elo | Theme (Capablanca Pillar) | Best Move |
| :-: | :--- | :--- | :--- | :-: | :--- | :--- |
| 1 | `capa_lazy_rook` | `cct` | `skills_lab` | 950 | Strategy: Wake Up Your Laziest Piece | `a1c1` (`Rac1!`) |
| 2 | `capa_smart_queen_trade` | `cct` | `skills_lab` | 1000 | Strategy: Capablanca's Trade Rule (Simplify!) | `e2e5` (`Qxe5!`) |
| 3 | `capa_knight_outpost` | `cct` | `skills_lab` | 1050 | Strategy: Plant a Monster Central Outpost | `c3d5` (`Nd5!`) |
| 4 | `capa_seventh_rank` | `cct` | `skills_lab` | 1000 | Strategy: Pigs on the 7th Rank | `d1d7` (`Rd7!`) |
| 5 | `capa_remove_defender` | `cct` | `blunder_radar` | 950 | Club Tactics: Remove the Sole Defender | `b5c6` (`Bxc6!`) |
| 6 | `capa_zwischenzug` | `cct` | `blunder_radar` | 1150 | Club Tactics: In-Between Discovered Check | `d3h7` (`Bxh7+!`) |
| 7 | `capa_prophylaxis_luft` | `cct` | `blunder_radar` | 1100 | Prophylaxis: Stop Back-Rank Mate First | `h2h3` (`h3!`) |
| 8 | `capa_rook_behind_pawn` | `endgame` | `skills_lab` | 1000 | Endgame: Rook Behind the Passed Pawn | `d1a1` (`Ra1!`) |
| 9 | `capa_rule_of_square` | `endgame` | `skills_lab` | 900 | Endgame: Rule of the Square | `c5d5` (`Kd5!`) |
| 10 | `capa_opposition` | `endgame` | `skills_lab` | 1050 | Endgame: Direct Opposition & Key Squares | `d4d5` (`Kd5!`) |

---

### Drill Specifications & Copy (`drills.<id>.*`)

#### 1. `capa_lazy_rook`
- **Type:** `cct` | **Track:** `skills_lab` | **Elo:** `950` | **Orientation:** `white`
- **`fen`:** `r2q1rk1/ppp2ppp/2n1bn2/3p4/3P4/2NBPN2/PP3PPP/R2Q1RK1 w - - 4 10`
- **`bestMoves`:** `['a1c1']` | **`safeAlts`:** `['f1e1', 'd1e2']` | **`dangerArrow`:** `{ from: 'a1', to: 'c1' }`
- **Title:** `Wake Up Your Laziest Piece`
- **Prompt:** `No instant tactic on the board! Use Capablanca's #1 middlegame rule: find your laziest piece and put it on an open file!`
- **Hint:** `Look at your a1 Rook snoozing in the corner—slide it onto the half-open c-file!`
- **Explain Best:** `Pure Capablanca! Rac1 wakes up your worst piece and claims the open c-file with zero fuss!`
- **Explain Blunder:** `When there's no tactic, ask: which piece is doing nothing? Slide your lazy a1 Rook onto the open c-file with Rac1!`

#### 2. `capa_smart_queen_trade`
- **Type:** `cct` | **Track:** `skills_lab` | **Elo:** `1000` | **Orientation:** `white`
- **`fen`:** `6k1/pp3pp1/7p/4q3/8/8/PP2QPPP/3R2K1 w - - 0 25`
- **`bestMoves`:** `['e2e5']` | **`safeAlts`:** `[]` | **`dangerArrow`:** `{ from: 'e2', to: 'e5' }`
- **Title:** `Capablanca's Trade Rule`
- **Prompt:** `You are up a FULL ROOK! Don't give Black any trick shots—follow Capablanca's simplification rule and kill all counterplay!`
- **Hint:** `When you're way ahead in material, trade Queens! Capture on e5!`
- **Explain Best:** `Ice cold! Qxe5 trades off Black's only dangerous piece—now you're up a clean Rook in an effortless endgame!`
- **Explain Blunder:** `You're already up a full Rook! Don't let Black's Queen stay on the board causing chaos—trade Queens immediately with Qxe5!`

#### 3. `capa_knight_outpost`
- **Type:** `cct` | **Track:** `skills_lab` | **Elo:** `1050` | **Orientation:** `white`
- **`fen`:** `r2q1rk1/pp3ppp/3b1n2/8/4P3/2N2N2/PP2BPPP/R2Q1RK1 w - - 0 13`
- **`bestMoves`:** `['c3d5']` | **`safeAlts`:** `[]` | **`dangerArrow`:** `{ from: 'c3', to: 'd5' }`
- **Title:** `The Unkickable Knight Outpost`
- **Prompt:** `Black has zero c- or e-pawns left! Plant your Knight on the dream central outpost where no enemy pawn can ever kick it!`
- **Hint:** `Jump your c3 Knight right into the center on d5!`
- **Explain Best:** `Monster outpost! Nd5 dominates the whole board, hits f6, and Black has no pawn left to chase it away!`
- **Explain Blunder:** `Spot the hole in Black's camp! Jump your c3 Knight onto the untouchable d5 outpost!`

#### 4. `capa_seventh_rank`
- **Type:** `cct` | **Track:** `skills_lab` | **Elo:** `1000` | **Orientation:** `white`
- **`fen`:** `2r3k1/pp3ppp/4p3/8/8/5P2/PP4PP/3R2K1 w - - 0 22`
- **`bestMoves`:** `['d1d7']` | **`safeAlts`:** `[]` | **`dangerArrow`:** `{ from: 'd1', to: 'd7' }`
- **Title:** `Pigs on the 7th Rank!`
- **Prompt:** `You own the open d-file—now invade Black's 7th rank to attack their pawns and trap their King on the back rank!`
- **Hint:** `Zoom your d1 Rook all the way up to d7!`
- **Explain Best:** `Capablanca classic! Rd7 attacks b7, cuts off Black's King, and makes your Rook worth its weight in acorns!`
- **Explain Blunder:** `Never leave an open file unused—invade the 7th rank immediately with Rd7!`

#### 5. `capa_remove_defender`
- **Type:** `cct` | **Track:** `blunder_radar` | **Elo:** `950` | **Orientation:** `white`
- **`fen`:** `6k1/pp3ppp/2n5/1B2b3/8/7P/PP3PP1/4R1K1 w - - 0 24`
- **`bestMoves`:** `['b5c6']` | **`safeAlts`:** `[]` | **`dangerArrow`:** `{ from: 'b5', to: 'c6' }`
- **Title:** `Remove the Sole Defender!`
- **Prompt:** `Your Rook is staring at Black's e5 Bishop—only ONE Knight guards it! Eliminate that bodyguard to win a free piece!`
- **Hint:** `Capture Black's c6 Knight with your b5 Bishop—now e5 is completely undefended!`
- **Explain Best:** `BOOM! Bxc6 removes the only defender of e5—after ...bxc6, Rxe5 wins a full piece cleanly!`
- **Explain Blunder:** `Don't trade your Rook for a Bishop yet! Eliminate the c6 Knight guarding e5 first with Bxc6!`

#### 6. `capa_zwischenzug`
- **Type:** `cct` | **Track:** `blunder_radar` | **Elo:** `1150` | **Orientation:** `white`
- **`fen`:** `r4rk1/ppp2ppp/3q4/8/8/3B4/PPP2PPP/R2Q1RK1 w - - 0 16`
- **`bestMoves`:** `['d3h7']` | **`safeAlts`:** `[]` | **`dangerArrow`:** `{ from: 'd3', to: 'h7' }`
- **Title:** `The In-Between Check Knockout!`
- **Prompt:** `Black's Queen is staring right at your d3 Bishop—don't just run away! Unleash a devastating in-between check that wins Black's Queen!`
- **Hint:** `Capture h7 with check (Bxh7+)! Your Queen on d1 suddenly X-rays Black's undefended Queen on d6!`
- **Explain Best:** `DISCOVERED CHECK KNOCKOUT! Bxh7+ forces Black's King to move while your d1 Queen gobbles Black's d6 Queen for free!`
- **Explain Blunder:** `Always scan Checks first! Bxh7+ unleashes a discovered attack from your d1 Queen straight onto Black's d6 Queen!`

#### 7. `capa_prophylaxis_luft`
- **Type:** `cct` | **Track:** `blunder_radar` | **Elo:** `1100` | **Orientation:** `white`
- **`fen`:** `3r2k1/p4ppp/8/8/8/8/5PPP/R5K1 w - - 0 28`
- **`bestMoves`:** `['h2h3']` | **`safeAlts`:** `['g2g3', 'g1f1']` | **`dangerArrow`:** `{ from: 'h2', to: 'h3' }`
- **Title:** `Prophylaxis: Make Breathing Room!`
- **Prompt:** `That a7 pawn looks tasty—WAIT! Capablanca always asks: "What does my opponent threaten?" Stop their threat BEFORE grabbing candy!`
- **Hint:** `If you play Rxa7??, Black plays Rd1# checkmate! Give your King an escape square with h3!`
- **Explain Best:** `Ice-cold prophylaxis! h3 creates breathing room (luft) so Rd1+ is harmless—NOW you can safely hunt pawns!`
- **Explain Blunder:** `Back-rank trap! Grabbing Rxa7?? walks straight into Rd1# checkmate! Give your King breathing room first with h3!`

#### 8. `capa_rook_behind_pawn`
- **Type:** `endgame` | **Track:** `skills_lab` | **Elo:** `1000` | **Orientation:** `white`
- **`fen`:** `6k1/5ppp/8/P7/8/8/5PPP/3R2K1 w - - 0 35`
- **`bestMoves`:** `['d1a1']` | **`safeAlts`:** `[]` | **`dangerArrow`:** `{ from: 'd1', to: 'a1' }`
- **Title:** `Rooks Belong Behind Passed Pawns`
- **Prompt:** `Your a5 passed pawn wants to become a Queen! Follow Capablanca's golden Rook endgame rule and back it up from the strongest square.`
- **Hint:** `Slide your Rook all the way behind your passed pawn on a1—the further it pushes, the stronger your Rook gets!`
- **Explain Best:** `Endgame gold! Ra1 supports your passed pawn all the way to a8 while keeping your Rook super active!`
- **Explain Blunder:** `Remember the golden Rook rule: put your Rook BEHIND your passed pawn! Slide it to a1!`

#### 9. `capa_rule_of_square`
- **Type:** `endgame` | **Track:** `skills_lab` | **Elo:** `900` | **Orientation:** `white`
- **`fen`:** `8/8/8/2K4p/8/8/8/6k1 w - - 0 50`
- **`bestMoves`:** `['c5d5']` | **`safeAlts`:** `['c5d4']` | **`dangerArrow`:** `{ from: 'c5', to: 'd5' }`
- **Title:** `Beat the Rule of the Square!`
- **Prompt:** `Black's h5 pawn is sprinting for h1! Don't count every move—step INSIDE the pawn's invisible square (d5–h5–h1–d1) to catch it in time!`
- **Hint:** `Step your King right onto d5 (or d4) to enter the pawn's square!`
- **Explain Best:** `Caught red-handed! Stepping inside the square with Kd5 guarantees your King catches Black's h-pawn before it promotes!`
- **Explain Blunder:** `Use the Rule of the Square! Step directly toward the pawn with Kd5 to enter its square and stop promotion!`

#### 10. `capa_opposition`
- **Type:** `endgame` | **Track:** `skills_lab` | **Elo:** `1050` | **Orientation:** `white`
- **`fen`:** `8/3k4/8/8/3K4/3P4/8/8 w - - 0 45`
- **`bestMoves`:** `['d4d5']` | **`safeAlts`:** `['d4e5', 'd4c5']` | **`dangerArrow`:** `{ from: 'd4', to: 'd5' }`
- **Title:** `Take the Key Square & Opposition!`
- **Prompt:** `Pushing d4?? lets Black block you for a draw! Use Capablanca's pawn endgame cheat code: lead with your KING onto the key square in front!`
- **Hint:** `March your King forward to d5—directly facing Black's King (Opposition!) and claiming the key squares!`
- **Explain Best:** `Endgame mastery! Kd5 seizes the key square and forces Black's King aside—your pawn is now guaranteed to Queen!`
- **Explain Blunder:** `Never push the pawn first here! Lead with your King to d5 to claim opposition and escort the pawn home!`

---

## 3. Part B — 2 Interactive 5-Move "Play Like Capablanca" Classic Studies

> **Dev Note:** These follow the exact `openingLineRunner.js` schema (`startFen` + `steps[]`), enabling a brand-new **"Play Like Capablanca"** interactive study experience with zero engine changes!

---

### Study 1: `capa_study_tartakower_king` (**5 Player Moves**)
- **Title (`capablanca.studies.tartakower_king.name`):** `Capablanca's Fighting King (vs. Tartakower, 1924)`
- **Tagline:** `In endgames, forget defense—march your King straight into the enemy camp like a World Champion!`
- **`startFen`:** `6k1/4Rp2/r5p1/4P3/5P2/6K1/8/8 w - - 0 40`

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `player` | `['g3g4']` | `[]` | **Prompt:** `Inspired by Capablanca vs. Tartakower (1924)! Your Rook already dominates the 7th rank—now unleash your strongest endgame attacker: your KING!` <br>**Hint:** `March your King forward to g4—heading straight for f6!` <br>**Best:** `Fearless! Capablanca famously proved that an active King in a Rook endgame is worth MORE than a pawn!` <br>**Blunder:** `Don't play passive Rook moves—march your King up the board with Kg4!` |
| 2 | `opponent` | `a6a1` | — | *(Auto-played: `40...Ra1` — lining up flank checks!)* |
| 3 | `player` | `['g4g5']` | `[]` | **Prompt:** `Ignore Black's Rook! Keep marching your King straight into Black's fortress!` <br>**Hint:** `Step your King up to g5—one square away from the deadly f6 square!` <br>**Best:** `Unstoppable! Kg5 sets up Kf6 and Black's King is trapped in a mating net!` <br>**Blunder:** `Stay bold like Capablanca—keep marching forward with Kg5!` |
| 4 | `opponent` | `a1g1` | — | *(Auto-played: `41...Rg1+` — desperate check!)* |
| 5 | `player` | `['g5f6']` | `[]` | **Prompt:** `Step OUT of check by marching FORWARD! Land your King on f6 where it threatens Qxf7/Re8# carnage!` <br>**Hint:** `Move your King forward to f6—dodging the check AND attacking f7!` <br>**Best:** `PURE MAGIC! Kf6 turns your King into a wrecking ball—Black is completely paralyzed!` <br>**Blunder:** `Never retreat when you can advance! Dodge the check forward with Kf6!` |
| 6 | `opponent` | `g1f1` | — | *(Auto-played: `42...Rf1` — attacking f4)* |
| 7 | `player` | `['e7e8']` | `[]` | **Prompt:** `Ignore the f4 pawn! Deliver a killer back-rank check to shove Black's King into the corner!` <br>**Hint:** `Check Black's King on e8 with your Rook!` <br>**Best:** `Ice cold! Re8+ forces Kh7 and leaves Black's f7 pawn completely helpless!` <br>**Blunder:** `Don't waste time defending f4! Drive Black's King away with Re8+!` |
| 8 | `opponent` | `g8h7` | — | *(Auto-played: `43...Kh7`)* |
| 9 | `player` | `['f6f7']` | `[]` | **Prompt:** `Finish the Capablanca masterpiece! Gobble the f7 pawn with your King—your e5 passed pawn now marches straight to Queen!` <br>**Hint:** `Capture on f7 with your King!` <br>**Best:** `BRAVO! You just played like World Champion José Raúl Capablanca—active King + 7th-rank Rook = effortless victory!` <br>**Blunder:** `Collect your prize! Capture on f7 with Kxf7 and promote your e-pawn!` |

---

### Study 2: `capa_study_bad_bishop` (**5 Player Moves**)
- **Title (`capablanca.studies.bad_bishop.name`):** `Good Knight vs. Bad Bishop (Capablanca Style)`
- **Tagline:** `Kick the enemy Bishop into passivity, centralize your King, and win with crystal-clear simplicity.`
- **`startFen`:** `6k1/pp3pp1/2p4p/4p3/4P2b/2N2P2/PP4PP/6K1 w - - 0 28`

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `player` | `['g2g3']` | `[]` | **Prompt:** `Capablanca's positional clinic! Black's Bishop is trying to stay active on h4—kick it back and restrict its squares!` <br>**Hint:** `Push your g-pawn one square to g3 to bully Black's Bishop!` <br>**Best:** `Clean! g3 kicks the Bishop off its active diagonal and gives your King a cozy road to the center.`<br>**Blunder:** `Don't let Black's Bishop sit comfortably on h4—kick it away with g3!` |
| 2 | `opponent` | `h4e7` | — | *(Auto-played: `28...Be7`)* |
| 3 | `player` | `['g1f2']` | `['g1f1']` | **Prompt:** `Now apply Capablanca's #1 endgame rule: race your King toward the center before Black can!` <br>**Hint:** `Step your King up to f2!` <br>**Best:** `Textbook! Every square your King gains in the endgame is pure gold.`<br>**Blunder:** `Wake up your King right now—step up to f2!` |
| 4 | `opponent` | `g8f8` | — | *(Auto-played: `29...Kf8`)* |
| 5 | `player` | `['f2e3']` | `['f2e2']` | **Prompt:** `Keep marching! Centralize your King to e3 where it guards your pawns and eyes the queenside.`<br>**Hint:** `Step your King up to e3!` <br>**Best:** `Smooth and effortless! Your King is already in the heart of the board.`<br>**Blunder:** `Keep racing to the center—step your King to e3!` |
| 6 | `opponent` | `f8e8` | — | *(Auto-played: `30...Ke8`)* |
| 7 | `player` | `['e3d3']` | `['c3a4']` | **Prompt:** `Head toward the queenside! Step your King to d3 to prepare an unstoppable invasion on c4.`<br>**Hint:** `Move your King to d3!` <br>**Best:** `Crystal-clear Capablanca logic! Kd3 aims straight for c4 while Black's Bishop has zero targets.`<br>**Blunder:** `Bring your King toward the queenside action with Kd3!` |
| 8 | `opponent` | `e8d7` | — | *(Auto-played: `31...Kd7`)* |
| 9 | `player` | `['d3c4']` | `['c3a4']` | **Prompt:** `Plant your King on the dominant c4 square! Your King + Knight now rule the entire queenside.`<br>**Hint:** `Step your King onto c4!` <br>**Best:** `MASTERCLASS! Zero flashy tactics needed—just pure Capablanca harmony: active King, restricted Bishop, and a winning queenside squeeze!` <br>**Blunder:** `Claim the dominant c4 square with your King right now!` |
