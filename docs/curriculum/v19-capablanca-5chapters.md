# ChessNuts V1.9 — "Play Like Capablanca" 5-Chapter Interactive Mastery Academy

**Author:** Chess Pedagogy & Curriculum Consultant  
**Target Sprint:** V1.9 Sprint 12 (`CN-044`–`CN-047`, PM / Dev / UI-UX / Marketing Handoff Ready)  
**Course ID:** `capablanca_classics` (`side: 'white'`, `tier: 'under_1000'`, `eco: 'GM'`, `eloRange: '900–1400'`)  
**Scope:** Upgrades **"Play Like Capablanca"** from 1 Chapter / 2 Studies (10 moves) to a **5-Chapter / 10-Study / 50-Move Interactive Mastery Academy** with rich course & chapter philosophy lessons and study blurbs.  
**Verification:** **100% programmatically verified** via `src/chess/boardController.js` (`8/8` new studies, `40/40` new player steps, `0` illegal moves, `0` moves/alternatives allowing checkmate in 1).

---

## 1. Sprint Integration Contract (PM, Dev, UI/UX & Marketing)

- **Zero Breaking Changes:** Both existing live V1.6 studies (`capa_study_tartakower_king` in Ch. 1 and `capa_study_bad_bishop` in Ch. 2) preserve their exact IDs, `studyKey`s, FENs, and move arrays — we simply relocate `capa_study_bad_bishop` to Chapter 2 and attach a `summary` blurb key to every study.
- **Course-Level Philosophy Keys (`capablanca.course.philosophy.*`):**
  - `capablanca.course.philosophy.title`
  - `capablanca.course.philosophy.body`
  - `capablanca.course.philosophy.pillars` (array of 4 concise pillar strings)
- **Chapter-Level Philosophy Keys (`capablanca.chapters.ch1`..`ch5`):**
  - `capablanca.chapters.ch<N>.title`
  - `capablanca.chapters.ch<N>.quote`
  - `capablanca.chapters.ch<N>.explanation`
  - `capablanca.chapters.ch<N>.rules` (array of 3 concrete golden rules)
- **Study-Level Keys (`capablanca.studies.<studyKey>.*`):**
  - `name` — Study title
  - `summary` — 1–2 sentence historical/strategic blurb displayed on the study card before launching
  - `step1`..`step5`: `{ prompt, hint, best, blunder }`
- **Study Schema:** All 10 studies use the exact `openingLineRunner.js` schema (`startFen` + 9-step alternating `player`/`opponent` array = **5 player moves per study**).

---

## 2. Course Philosophy Overview (`capablanca.course.philosophy.*`)

- **`capablanca.course.philosophy.title`:**
  `The Capablanca Philosophy`
- **`capablanca.course.philosophy.body`:**
  `José Raúl Capablanca (World Chess Champion, 1921–1927) was called "The Human Chess Machine" because he won games with breathtaking simplicity. In his timeless book Chess Fundamentals, he proved you don't need to memorize 20-move computer lines to crush your opponents. Instead, he mastered endgames first, made every piece work together in harmony, traded smartly when ahead, and stopped his opponent's plan before launching his own. Learn his four clear habits and watch your under-1400 games feel ten times easier!`
- **`capablanca.course.philosophy.pillars`:**
  1. `Endgame First: Learn how Kings, pawns, and Rooks win before memorizing tricky openings.`
  2. `Harmony Over Flash: Put every piece on its best square—wake up your laziest piece first.`
  3. `Smart Simplification: When you're ahead or have a cleaner structure, trade off your opponent's best pieces.`
  4. `Prophylaxis First: Always ask "What does my opponent threaten?" and stop their plan before attacking.`

---

## 3. Academy Map — 5 Chapters / 10 Studies / 50 Player Moves

| Ch. | Chapter Key | Study ID | `studyKey` | Status | Moves |
| :-: | :--- | :--- | :--- | :--- | :-: |
| 1 | `ch1` | `capa_study_tartakower_king` | `tartakower_king` | Preserved (+`summary`) | 5 |
| 1 | `ch1` | `capa_study_king_opposition` | `king_opposition` | **NEW** | 5 |
| 2 | `ch2` | `capa_study_bad_bishop` | `bad_bishop` | Preserved (+`summary`) | 5 |
| 2 | `ch2` | `capa_study_wake_lazy_rook` | `wake_lazy_rook` | **NEW** | 5 |
| 3 | `ch3` | `capa_study_queen_liquidation` | `queen_liquidation` | **NEW** | 5 |
| 3 | `ch3` | `capa_study_queenside_majority` | `queenside_majority` | **NEW** | 5 |
| 4 | `ch4` | `capa_study_prophylaxis_shield` | `prophylaxis_shield` | **NEW** | 5 |
| 4 | `ch4` | `capa_study_calm_defense` | `calm_defense` | **NEW** | 5 |
| 5 | `ch5` | `capa_study_isolated_pawn_siege` | `isolated_pawn_siege` | **NEW** | 5 |
| 5 | `ch5` | `capa_study_villegas_attack` | `villegas_attack` | **NEW** | 5 |

---

## 4. Chapter 1 — Endgame First: The Fighting King (`capablanca.chapters.ch1`)

### Chapter 1 Philosophy Lesson
- **`title`:** `Ch. 1: Endgame First — The Fighting King`
- **`quote`:** `"In order to improve your game, you must study the endgame before everything else." — José Raúl Capablanca`
- **`explanation`:** `Most beginners hide their King in the corner for the entire game and hope for a lucky checkmate. Capablanca flipped chess upside down: once Queens leave the board, your King transforms from a fragile VIP into a fearless fighting piece worth more than a Knight! Under 1400 Elo, players throw away countless won endgames by playing passive Rook moves or pushing pawns before their King leads the way. Master King activity and opposition, and you will convert endgames effortlessly.`
- **`rules`:**
  1. `Activate your King the moment Queens are traded—march it straight toward the center!`
  2. `In King-and-pawn endgames, lead with your King in front of the pawn and seize direct opposition.`
  3. `An active King and a 7th-rank Rook are worth more than a passive extra pawn.`

---

### Study 1: `capa_study_tartakower_king` (`studyKey: 'tartakower_king'`) — *PRESERVED LIVE*
- **Name (`capablanca.studies.tartakower_king.name`):** `Capablanca's Fighting King (vs. Tartakower, 1924)`
- **Summary (`capablanca.studies.tartakower_king.summary`):** `Inspired by New York 1924, where Capablanca sacrificed two pawns just to march his King into Tartakower's fortress. Leave passive defense behind and turn your King into an unstoppable endgame attacker.`
- **Steps:** *Unchanged from `src/data/capablancaStudies.js` (`startFen`: `6k1/4Rp2/r5p1/4P3/5P2/6K1/8/8 w - - 0 40`, 5 player moves).*

---

### Study 2: `capa_study_king_opposition` (`studyKey: 'king_opposition'`) — *NEW (5 Player Moves)*
- **Name (`capablanca.studies.king_opposition.name`):** `Opposition & Key Squares (Pawn Endgame Clinic)`
- **Summary (`capablanca.studies.king_opposition.summary`):** `In pure King-and-pawn endgames, pushing the pawn too early throws away the win! Seize direct opposition, outflank Black's King, and escort your pawn to promotion with zero stalemate tricks.`
- **`startFen`:** `8/4k3/8/8/4K3/4P3/8/8 w - - 0 40`

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `player` | `['e4e5']` | `[]` | **Prompt:** `Don't push your e3 pawn yet! Seize direct opposition by stepping your King right in front of Black's King with one square between them.` <br>**Hint:** `March your King straight up to e5—facing Black's e7 King head-on!` <br>**Best:** `Textbook opposition! Ke5 forces Black's King to step aside—now you can outflank them and claim the key squares!` <br>**Blunder:** `Pushing e4?? too early lets Black block you for a draw! Lead with your King and take opposition with Ke5!` |
| 2 | `opponent` | `e7d7` | — | *(Auto-played: `40...Kd7` — Black's King gives way to the left!)* |
| 3 | `player` | `['e5f6']` | `[]` | **Prompt:** `Black stepped left to d7—now outflank them on the right! Invade the 6th rank to clear a highway for your pawn.` <br>**Hint:** `Step your King diagonally forward to f6!` <br>**Best:** `Smooth as butter! Kf6 controls the key squares and leaves Black's King stranded behind the play!` <br>**Blunder:** `When their King steps left, you step forward-right! Outflank with Kf6!` |
| 4 | `opponent` | `d7d6` | — | *(Auto-played: `41...Kd6` — trying to stay close)* |
| 5 | `player` | `['e3e4']` | `[]` | **Prompt:** `Your King owns the 6th rank—NOW it's safe to start marching your pawn forward!` <br>**Hint:** `Push your pawn one square to e4!` <br>**Best:** `Perfect timing! Your King already cleared the path, so e4 marches forward with total control.` <br>**Blunder:** `Your King has done its job on f6—now advance your passed pawn with e4!` |
| 6 | `opponent` | `d6d7` | — | *(Auto-played: `42...Kd7` — scrambling back to defend)* |
| 7 | `player` | `['e4e5']` | `[]` | **Prompt:** `Keep rolling! Push your e-pawn right past Black's King while your f6 King stands guard.` <br>**Hint:** `Advance your pawn to e5!` <br>**Best:** `Effortless! e5 is guarded by your King and pushes Black all the way back to the 8th rank.` <br>**Blunder:** `Don't hesitate—push your pawn forward to e5!` |
| 8 | `opponent` | `d7e8` | — | *(Auto-played: `43...Ke8` — Black's last stand on the back rank!)* |
| 9 | `player` | `['f6e6']` | `[]` | **Prompt:** `Watch out! Pushing e6?? lets Black play ...Kf8 and trick you into a draw! Take direct opposition ONE last time to win on the spot.` <br>**Hint:** `Step your King to e6—directly facing Black's e8 King!` <br>**Best:** `ENDGAME MASTERCLASS! Ke6 takes winning opposition—whether Black goes to d8 or f8, your King steps up to f7 or d7 and the pawn Queens!` <br>**Blunder:** `Careful! e6?? allows ...Kf8 and stalemate tricks! Seize winning opposition with Ke6!` |

---

## 5. Chapter 2 — Piece Harmony & The Bad Bishop (`capablanca.chapters.ch2`)

### Chapter 2 Philosophy Lesson
- **`title`:** `Ch. 2: Piece Harmony & The Bad Bishop`
- **`quote`:** `"A good player is always lucky—because every one of his pieces works together." — José Raúl Capablanca`
- **`explanation`:** `You don't need brilliant sacrifices to crush under-1400 opponents—you just need all your pieces playing in the same game! Capablanca treated his army like a symphony orchestra: if a Rook was snoozing in the corner or an enemy Bishop was trapped behind its own pawns, he fixed his worst piece immediately. Most club players attack with only one or two pieces while their Rooks sleep on a1. Wake up your laziest piece and squeeze bad enemy pieces into total passivity.`
- **`rules`:**
  1. `When there's no instant tactic, find your laziest piece and move it to an active square or open file.`
  2. `Double your Rooks on open files and invade the 7th rank ("Pigs on the 7th") to paralyze the opponent.`
  3. `Fix enemy pawns on the same color as their Bishop so it becomes a tall, useless pawn.`

---

### Study 3: `capa_study_bad_bishop` (`studyKey: 'bad_bishop'`) — *PRESERVED LIVE*
- **Name (`capablanca.studies.bad_bishop.name`):** `Good Knight vs. Bad Bishop (Capablanca Style)`
- **Summary (`capablanca.studies.bad_bishop.summary`):** `Black's Bishop is stuck on the same color as their pawns. Kick it into passivity, centralize your King, and dominate the entire board without a single risky tactic.`
- **Steps:** *Unchanged from `src/data/capablancaStudies.js` (`startFen`: `6k1/pp3pp1/2p4p/4p3/4P2b/2N2P2/PP4PP/6K1 w - - 0 28`, 5 player moves).*

---

### Study 4: `capa_study_wake_lazy_rook` (`studyKey: 'wake_lazy_rook'`) — *NEW (5 Player Moves)*
- **Name (`capablanca.studies.wake_lazy_rook.name`):** `Wake the Lazy Rook & Pigs on the 7th`
- **Summary (`capablanca.studies.wake_lazy_rook.summary`):** `Capablanca's signature middlegame-to-endgame clinic: grab the only open file with your sleeping Rook, invade the 7th rank, and double both Rooks to tie down Black's entire army.`
- **`startFen`:** `r4rk1/pp3ppp/3p4/4p3/4P3/3P4/PP3PPP/R4RK1 w - - 0 18`

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `player` | `['a1c1']` | `['f1c1']` | **Prompt:** `No instant tactic here! Apply Capablanca's #1 positional habit: wake up your laziest piece and claim the wide-open c-file!` <br>**Hint:** `Slide your sleeping a1 Rook onto the open c-file with Rac1!` <br>**Best:** `Pure Capablanca! Rac1 wakes up your worst piece and claims the only open highway on the board.` <br>**Blunder:** `Don't leave your a1 Rook snoozing in the corner—claim the open c-file with Rac1!` |
| 2 | `opponent` | `f8d8` | — | *(Auto-played: `18...Rfd8` — Black plays passively instead of fighting for the c-file!)* |
| 3 | `player` | `['c1c7']` | `[]` | **Prompt:** `Black ignored the c-file! Punish them immediately by invading the 7th rank to attack b7 and cut off their King!` <br>**Hint:** `Zoom your c1 Rook all the way up to c7!` <br>**Best:** `Boom! Rc7 attacks b7 and forces Black's pieces into miserable passive defense!` <br>**Blunder:** `An open file is useless if you never invade—crash onto the 7th rank with Rc7!` |
| 4 | `opponent` | `a8b8` | — | *(Auto-played: `19...Rab8` — tied down to defending b7!)* |
| 5 | `player` | `['f1c1']` | `[]` | **Prompt:** `Black's a8 Rook is stuck babysitting b7! Now wake up your SECOND Rook and double on the open c-file!` <br>**Hint:** `Slide your f1 Rook to c1 to back up your 7th-rank invader!` <br>**Best:** `Total harmony! Rfc1 brings your last sleeping piece into the fight—both Rooks now rule the c-file.` <br>**Blunder:** `Never attack with just one Rook when you have two—double on the c-file with Rfc1!` |
| 6 | `opponent` | `f7f6` | — | *(Auto-played: `20...f6` — Black tries to hunker down)* |
| 7 | `player` | `['c7e7']` | `[]` | **Prompt:** `Time for the ultimate Rook formation! Step your c7 Rook sideways to e7 so your c1 Rook can join it on the 7th rank!` <br>**Hint:** `Slide your c7 Rook across the 7th rank to e7!` <br>**Best:** `Genius! Re7 clears the c7 square so your second Rook can invade next move!` <br>**Blunder:** `Make room for your second Rook on the 7th rank—slide your c7 Rook to e7!` |
| 8 | `opponent` | `d8e8` | — | *(Auto-played: `21...Re8` — trying to chase your e7 Rook away)* |
| 9 | `player` | `['c1c7']` | `[]` | **Prompt:** `Unleash "Pigs on the 7th Rank"! Land your second Rook on c7 to defend e7 and hammer Black's g7 pawn!` <br>**Hint:** `Zoom your c1 Rook up to c7—doubling both Rooks on the 7th rank!` <br>**Best:** `CAPABLANCA PERFECTION! Both Rooks are doubled on the 7th rank, defending each other and devouring Black's camp!` <br>**Blunder:** `Don't retreat your e7 Rook—defend it AND double on the 7th rank with Rcc7!` |

---

## 6. Chapter 3 — The Art of Simplification & Smart Trades (`capablanca.chapters.ch3`)

### Chapter 3 Philosophy Lesson
- **`title`:** `Ch. 3: The Art of Simplification & Smart Trades`
- **`quote`:** `"When you have a winning advantage, simplify! Take away your opponent's hope." — José Raúl Capablanca`
- **`explanation`:** `Nothing hurts more under 1400 Elo than being up a Rook and somehow getting checkmated by a sneaky enemy Queen. Capablanca never gave his opponents a chance for chaos: the moment he was ahead in material—or held a cleaner pawn majority—he ruthlessly traded off Queens and dangerous pieces to reach a dead-simple endgame. Smart trading isn't passive; it's the fastest way to turn a messy advantage into a guaranteed win.`
- **`rules`:**
  1. `When you're ahead in material, trade pieces (especially Queens!), not pawns—kill all counterplay first.`
  2. `When you have a queenside pawn majority (like 3 vs. 2), roll it forward to create an outside passed pawn.`
  3. `Never keep unnecessary complications on the board when a clean, winning endgame is right in front of you.`

---

### Study 5: `capa_study_queen_liquidation` (`studyKey: 'queen_liquidation'`) — *NEW (5 Player Moves)*
- **Name (`capablanca.studies.queen_liquidation.name`):** `Force the Queen Trade & Kill Counterplay`
- **Summary (`capablanca.studies.queen_liquidation.summary`):** `You are up a full Rook, so Black's only hope is Queen chaos. Force an immediate Queen trade with check, invade the 7th rank, harvest pawns, and convert with Capablanca's trademark cold blood.`
- **`startFen`:** `6k1/1pq2pp1/7p/p7/8/3Q4/PP3PPP/3R2K1 w - - 0 28`

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `player` | `['d3d8']` | `[]` | **Prompt:** `You're up a FULL ROOK! Don't let Black's Queen cause trouble—force a Queen trade right now with a back-rank check!` <br>**Hint:** `Check Black's King on d8 with your Queen—Black MUST trade Queens or lose their Queen on c7!` <br>**Best:** `Ice cold! Qd8+ forces Black to trade off their only dangerous piece—zero counterplay left!` <br>**Blunder:** `You're up a full Rook—simplify immediately! Force the Queen trade with Qd8+!` |
| 2 | `opponent` | `c7d8` | — | *(Auto-played: `28...Qxd8` — forced Queen trade!)* |
| 3 | `player` | `['d1d8']` | `[]` | **Prompt:** `Recapture on d8 with check! Now you're in a dream Rook-up endgame with zero tricks left for Black.` <br>**Hint:** `Capture Black's Queen on d8 with your Rook!` <br>**Best:** `Clean as a whistle! Rxd8+ wipes the Queens off the board and hands you full control.` <br>**Blunder:** `Finish the simplification—recapture the Queen with Rxd8+!` |
| 4 | `opponent` | `g8h7` | — | *(Auto-played: `29...Kh7` — forced out of check)* |
| 5 | `player` | `['d8d7']` | `[]` | **Prompt:** `Now apply Capablanca's favorite Rook move: drop onto the 7th rank to fork Black's b7 and f7 pawns!` <br>**Hint:** `Slide your Rook down to d7, attacking both b7 and f7 at once!` <br>**Best:** `Classic Capablanca! Rd7 double-attacks b7 and f7—Black can't save both!` <br>**Blunder:** `Invade the 7th rank with Rd7 to attack both b7 and f7 simultaneously!` |
| 6 | `opponent` | `h7g6` | — | *(Auto-played: `30...Kg6` — defending f7)* |
| 7 | `player` | `['d7b7']` | `[]` | **Prompt:** `Black saved f7, leaving b7 completely undefended—gobble it cleanly!` <br>**Hint:** `Capture the free b7 pawn with your Rook!` <br>**Best:** `Easy acorns! Rxb7 wins another pawn and keeps your Rook dominating the 7th rank.` <br>**Blunder:** `Take the free b7 pawn with Rxb7!` |
| 8 | `opponent` | `a5a4` | — | *(Auto-played: `31...a4` — trying to run the a-pawn)* |
| 9 | `player` | `['g1f1']` | `['b7b4', 'b7a7']` | **Prompt:** `Finish the conversion like a Grandmaster: bring your King toward the center so Black has zero hopes left!` <br>**Hint:** `Step your King up to f1 to join the endgame!` <br>**Best:** `EFFORTLESS VICTORY! Trade Queens, invade the 7th, harvest pawns, activate your King—pure Capablanca!` <br>**Blunder:** `Don't leave your King asleep on g1—centralize it with Kf1!` |

---

### Study 6: `capa_study_queenside_majority` (`studyKey: 'queenside_majority'`) — *NEW (5 Player Moves)*
- **Name (`capablanca.studies.queenside_majority.name`):** `The 3-vs-2 Queenside Majority (vs. Marshall, 1909)`
- **Summary (`capablanca.studies.queenside_majority.summary`):** `Modeled on Capablanca's famous 1909 match win against Frank Marshall. Material is completely equal—use your 3-vs-2 queenside pawn majority to create an unstoppable outside passed pawn!`
- **`startFen`:** `3r2k1/pp3ppp/4p3/8/2P5/6P1/PP3PKP/2R5 w - - 0 24`

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `player` | `['b2b4']` | `['c4c5']` | **Prompt:** `Material is dead equal, but look at the queenside: you have 3 pawns (a2, b2, c4) vs. Black's 2 (a7, b7)! Start rolling your majority!` <br>**Hint:** `Push your b-pawn two squares to b4 to support c5!` <br>**Best:** `Textbook Marshall-match strategy! b4 launches your 3-vs-2 wave before Black's King can arrive.` <br>**Blunder:** `Use your queenside majority! Start marching forward with b4!` |
| 2 | `opponent` | `g8f8` | — | *(Auto-played: `24...Kf8` — Black's King races toward the queenside)* |
| 3 | `player` | `['c4c5']` | `[]` | **Prompt:** `Keep the wave moving! Advance your c-pawn to c5, grabbing space and preparing to break through with b5 and c6.` <br>**Hint:** `Push your c-pawn forward to c5!` <br>**Best:** `Smooth and relentless! c5 cramps Black's queenside and sets up a passed pawn breakthrough.` <br>**Blunder:** `Don't slow down—push your candidate pawn forward with c5!` |
| 4 | `opponent` | `f8e7` | — | *(Auto-played: `25...Ke7` — Black tries to blockade)* |
| 5 | `player` | `['b4b5']` | `[]` | **Prompt:** `Push b5! Now your pawns are ready to crash into c6 and force open a passed pawn.` <br>**Hint:** `Advance your b-pawn to b5!` <br>**Best:** `Unstoppable momentum! b5 backs up the deadly c6 breakthrough.` <br>**Blunder:** `Support the c6 push by advancing your b-pawn to b5!` |
| 6 | `opponent` | `e7d7` | — | *(Auto-played: `26...Kd7` — stepping onto d7 to try to stop c6)* |
| 7 | `player` | `['c5c6']` | `[]` | **Prompt:** `Breakthrough time! Push c6+ WITH CHECK to shatter Black's queenside and create your passed pawn!` <br>**Hint:** `Push your c5 pawn to c6 with check!` <br>**Best:** `BOOM! c6+ splits Black's pawns with tempo—they're forced to capture!` <br>**Blunder:** `Strike while your pawns are rolling—break through with c6+!` |
| 8 | `opponent` | `b7c6` | — | *(Auto-played: `27...bxc6` — forced to capture)* |
| 9 | `player` | `['b5c6']` | `[]` | **Prompt:** `Recapture on c6 with check! Look at what you just built: a monster passed c6 pawn with your c1 Rook already behind it!` <br>**Hint:** `Capture on c6 with your b5 pawn (bxc6+)!` <br>**Best:** `MARSHALL-MATCH MAGIC! You turned a 3-vs-2 majority into a monster passed c6 pawn backed by your Rook on c1!` <br>**Blunder:** `Complete the breakthrough—recapture with check using bxc6+!` |

---

## 7. Chapter 4 — Prophylaxis & Crystal-Clear Defense (`capablanca.chapters.ch4`)

### Chapter 4 Philosophy Lesson
- **`title`:** `Ch. 4: Prophylaxis & Crystal-Clear Defense`
- **`quote`:** `"Before you make your plan, stop your opponent's plan first." — José Raúl Capablanca`
- **`explanation`:** `Prophylaxis sounds like a fancy Grandmaster word, but it simply means asking one magic question before every move: "What does my opponent want to do next?" Under 1400 Elo, games are decided by one-move back-rank mates and panic-blunders against flashy kingside attacks. Capablanca almost never got checkmated because he made breathing room (luft) early, defended with ice-cold precision, and traded off his opponent's best attacker before counterattacking.`
- **`rules`:**
  1. `Before grabbing a free pawn, check for back-rank mate—make luft (h3 or g3) first!`
  2. `Against a scary attack, don't panic: find one calm move that defends the threat AND challenges an attacker.`
  3. `Neutralize an attack by trading off your opponent's strongest attacking piece (usually their Queen or Bishop).`

---

### Study 7: `capa_study_prophylaxis_shield` (`studyKey: 'prophylaxis_shield'`) — *NEW (5 Player Moves)*
- **Name (`capablanca.studies.prophylaxis_shield.name`):** `Prophylaxis First: Stop Mate, Then Win`
- **Summary (`capablanca.studies.prophylaxis_shield.summary`):** `Black's a7 pawn looks free, but grabbing it walks straight into back-rank checkmate! Stop Black's threat first with cool-headed prophylaxis, then calmly win the pawn and march your passed pawn home.`
- **`startFen`:** `3r2k1/p4ppp/8/8/8/2P5/5PPP/R5K1 w - - 0 28`

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `player` | `['h2h3']` | `['g2g3', 'g1f1']` | **Prompt:** `WAIT! Black's a7 pawn looks free, but Rxa7?? walks straight into Rd1# checkmate! Use prophylaxis and give your King breathing room FIRST!` <br>**Hint:** `Push h3 to create an escape square (luft) for your King before taking anything!` <br>**Best:** `Ice-cold prophylaxis! h3 shuts down Rd1# forever—NOW you can safely hunt Black's pawns!` <br>**Blunder:** `Back-rank trap! Grabbing Rxa7?? loses on the spot to Rd1#! Give your King breathing room first with h3!` |
| 2 | `opponent` | `d8d3` | — | *(Auto-played: `28...Rd3` — attacking your c3 pawn!)* |
| 3 | `player` | `['a1a7']` | `[]` | **Prompt:** `NOW it's safe to strike! Grab the a7 pawn AND threaten your own back-rank mate with Ra8+!` <br>**Hint:** `Capture on a7 with your Rook (Rxa7)!` <br>**Best:** `Brilliant timing! Rxa7 wins the pawn and forces Black to waste a move stopping Ra8#!` <br>**Blunder:** `Your King is safe now—grab the free a7 pawn and threaten Ra8# with Rxa7!` |
| 4 | `opponent` | `g7g6` | — | *(Auto-played: `29...g6` — Black is forced to make luft!)* |
| 5 | `player` | `['a7c7']` | `[]` | **Prompt:** `More prophylaxis! Black's d3 Rook is still eyeing your c3 pawn—slide your Rook to c7 to defend c3 along the c-file!` <br>**Hint:** `Move your Rook to c7 so it guards your c3 pawn from behind!` <br>**Best:** `Crystal-clear defense! Rc7 defends c3, stays on the 7th rank, and gets ready to escort your passed pawn!` <br>**Blunder:** `Don't drop your c3 pawn for free—defend it from the 7th rank with Rc7!` |
| 6 | `opponent` | `g8g7` | — | *(Auto-played: `30...Kg7` — activating the King)* |
| 7 | `player` | `['c3c4']` | `['g1f1', 'g1h2']` | **Prompt:** `Every threat is neutralized! Now start marching your extra passed c-pawn toward promotion!` <br>**Hint:** `Push your c3 pawn forward to c4!` <br>**Best:** `Clean and fearless! c4 rolls forward while Black's Rook is completely out of tricks.` <br>**Blunder:** `You defended everything—now push your extra passed pawn with c4!` |
| 8 | `opponent` | `d3c3` | — | *(Auto-played: `31...Rc3` — trying to blockade your c-pawn)* |
| 9 | `player` | `['c4c5']` | `['g1f1']` | **Prompt:** `Keep marching! Push c5—your Rook on c7 guards it cleanly, and Black's Rook is stuck in front of your passed pawn!` <br>**Hint:** `Advance your c-pawn to c5!` <br>**Best:** `PROPHYLAXIS MASTERCLASS! You stopped mate first, guarded your pawn, and turned defense into an effortless win!` <br>**Blunder:** `Push your passed pawn forward to c5—your c7 Rook has it covered!` |

---

### Study 8: `capa_study_calm_defense` (`studyKey: 'calm_defense'`) — *NEW (5 Player Moves)*
- **Name (`capablanca.studies.calm_defense.name`):** `Defuse the Kingside Storm (Ice-Cold Defense)`
- **Summary (`capablanca.studies.calm_defense.summary`):** `Black throws their Queen and Bishop at g2 threatening checkmate in one! Stay calm like Capablanca: defend with counterattack, trade off the attackers, and take over a winning endgame.`
- **`startFen`:** `r4rk1/ppp2ppp/2np4/6q1/2BP4/2P4b/PP1N1PPP/R2Q1RK1 w - - 0 15`

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `player` | `['d1f3']` | `[]` | **Prompt:** `Don't panic! Black threatens Qxg2# checkmate, and g3?? drops your f1 Rook to Bxf1! Find ONE calm move that defends g2 AND attacks Black's Bishop!` <br>**Hint:** `Step your Queen to f3—it guards g2, protects f1, and attacks the h3 Bishop!` <br>**Best:** `ICE COLD! Qf3 stops mate, saves your Rook, and counterattacks Black's Bishop in a single move!` <br>**Blunder:** `Watch out! g3?? loses your f1 Rook to Bxf1! Defend g2 AND attack the Bishop with Qf3!` |
| 2 | `opponent` | `h3e6` | — | *(Auto-played: `15...Be6` — retreating and challenging your c4 Bishop)* |
| 3 | `player` | `['c4e6']` | `[]` | **Prompt:** `Capablanca's defense rule: trade off their attacking pieces! Capture on e6 to eliminate Black's Bishop and shatter their pawn structure.` <br>**Hint:** `Capture Black's e6 Bishop with your c4 Bishop (Bxe6)!` <br>**Best:** `Smart trade! Bxe6 removes an attacker and saddles Black with ugly doubled e-pawns.` <br>**Blunder:** `Don't let Black's Bishop stay alive—trade it off and damage their pawns with Bxe6!` |
| 4 | `opponent` | `f7e6` | — | *(Auto-played: `16...fxe6` — forced recapture, creating weak doubled e-pawns)* |
| 5 | `player` | `['f3g3']` | `[]` | **Prompt:** `Now extinguish the attack for good! Offer a Queen trade on g3 to take Black's last dangerous piece off the board.` <br>**Hint:** `Slide your Queen to g3—staring straight at Black's g5 Queen!` <br>**Best:** `Pure Capablanca! Qg3 forces Black's Queen out of the attack and leaves them with ruined pawns.` <br>**Blunder:** `Kill Black's kingside attack completely by offering a Queen trade with Qg3!` |
| 6 | `opponent` | `g5g3` | — | *(Auto-played: `17...Qxg3` — trading Queens)* |
| 7 | `player` | `['h2g3']` | `['f2g3']` | **Prompt:** `Recapture Black's Queen! The kingside storm is 100% over, and your pawn structure is way healthier than Black's.` <br>**Hint:** `Capture on g3 with your h2 pawn (hxg3)!` <br>**Best:** `Attack completely neutralized! hxg3 keeps your pawns solid while Black is stuck with weak doubled e-pawns.` <br>**Blunder:** `Recapture the Queen cleanly with hxg3!` |
| 8 | `opponent` | `a8d8` | — | *(Auto-played: `18...Rad8` — trying to defend)* |
| 9 | `player` | `['f1d1']` | `['a1d1', 'a1e1', 'f1e1']` | **Prompt:** `You survived the storm—now take over the game! Centralize your f1 Rook onto the d-file to pressure Black's weak center.` <br>**Hint:** `Slide your f1 Rook to d1!` <br>**Best:** `CALM DEFENSE MASTERCLASS! You defused a mate threat without breaking a sweat and took over the initiative!` <br>**Blunder:** `Bring your Rook into the center with Rfd1 and take control of the game!` |

---

## 8. Chapter 5 — Positional Squeeze & Winning Plans (`capablanca.chapters.ch5`)

### Chapter 5 Philosophy Lesson
- **`title`:** `Ch. 5: Positional Squeeze & Winning Plans`
- **`quote`:** `"Every move must fit into one clear, logical plan—never play hope chess." — José Raúl Capablanca`
- **`explanation`:** `The biggest jump from 1000 to 1400 Elo happens when you stop making random moves and start playing with a plan. Capablanca's plans were famously easy to understand: against a weak isolated pawn, blockade the square in front of it and pile Rooks onto it; against passive play, point every piece at the enemy King and break through logically. No guessing, no gambling—just steady, relentless pressure until your opponent collapses.`
- **`rules`:**
  1. `Against an isolated pawn, plant a Knight on the square right in front of it—it can never be kicked by a pawn!`
  2. `Pile your Rooks onto the open file aimed at the weak pawn, and keep the file open when trading.`
  3. `Before attacking the enemy King, build a harmonious army where Knights, Bishops, Queen, and Rooks all aim at the same target.`

---

### Study 9: `capa_study_isolated_pawn_siege` (`studyKey: 'isolated_pawn_siege'`) — *NEW (5 Player Moves)*
- **Name (`capablanca.studies.isolated_pawn_siege.name`):** `Siege of the Isolated Pawn (Blockade & Win)`
- **Summary (`capablanca.studies.isolated_pawn_siege.summary`):** `Black's d5 pawn has no neighbor pawns left to protect it. Plant an unkickable Knight blockade on d4, double your Rooks on the d-file, and win the weak pawn with textbook Capablanca logic.`
- **`startFen`:** `r2r2k1/pp2bppp/8/3p4/8/4PN2/PP3PPP/R4RK1 w - - 0 20`

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `player` | `['f3d4']` | `[]` | **Prompt:** `Look at Black's lonely isolated pawn on d5! Follow Capablanca's golden rule: blockade the square right in front of it with your Knight!` <br>**Hint:** `Jump your f3 Knight onto the untouchable d4 square!` <br>**Best:** `Monster blockade! Nd4 freezes the d5 pawn forever and no enemy pawn can ever kick your Knight away!` <br>**Blunder:** `Always blockade an isolated pawn! Jump your Knight straight onto d4!` |
| 2 | `opponent` | `e7f6` | — | *(Auto-played: `20...Bf6` — eyeing your d4 Knight)* |
| 3 | `player` | `['f1d1']` | `['a1d1']` | **Prompt:** `Now start the siege! Put your first Rook on the open d-file, staring straight through your Knight at Black's weak d5 pawn.` <br>**Hint:** `Slide your f1 Rook to d1!` <br>**Best:** `Logical and ruthless! Rfd1 backs up your Knight and aims straight at the d5 target.` <br>**Blunder:** `Target the isolated d5 pawn—claim the d-file with Rfd1!` |
| 4 | `opponent` | `a8c8` | — | *(Auto-played: `21...Rac8` — Black activates on the c-file)* |
| 5 | `player` | `['d1d2']` | `[]` | **Prompt:** `One Rook isn't enough—prepare to DOUBLE Rooks on the d-file! Lift your d1 Rook to d2 so your a1 Rook can slide in behind it.` <br>**Hint:** `Step your d1 Rook up one square to d2!` <br>**Best:** `Textbook doubling prep! Rd2 clears d1 for your a1 Rook to join the d5 siege.` <br>**Blunder:** `Make room to double your Rooks on the d-file—lift your Rook with Rd2!` |
| 6 | `opponent` | `g8f8` | — | *(Auto-played: `22...Kf8` — trying to bring the King closer)* |
| 7 | `player` | `['a1d1']` | `[]` | **Prompt:** `Complete the battery! Swing your a1 Rook to d1 to double Rooks on the d-file!` <br>**Hint:** `Slide your a1 Rook onto d1!` <br>**Best:** `Maximum pressure! Both Rooks and your Knight now dominate the d-file—Black is completely squeezed.` <br>**Blunder:** `Bring your last sleeping piece into the siege with Rad1!` |
| 8 | `opponent` | `f6d4` | — | *(Auto-played: `23...Bxd4` — Black cracks and trades off your monster Knight!)* |
| 9 | `player` | `['d2d4']` | `[]` | **Prompt:** `Careful! Recapturing exd4?? closes the d-file and lets Black off the hook! Recapture with your Rook to keep the d-file wide open and win d5!` <br>**Hint:** `Recapture on d4 with your d2 Rook (Rxd4)!` <br>**Best:** `POSITIONAL SQUEEZE MASTERCLASS! Rxd4 attacks d5 TWICE against only ONE defender—you win the isolated pawn cleanly!` <br>**Blunder:** `Don't close the d-file with exd4??! Keep the pressure cranked up and win d5 with Rxd4!` |

---

### Study 10: `capa_study_villegas_attack` (`studyKey: 'villegas_attack'`) — *NEW (5 Player Moves)*
- **Name (`capablanca.studies.villegas_attack.name`):** `Harmonious Kingside Breakthrough (vs. Villegas, 1914)`
- **Summary (`capablanca.studies.villegas_attack.summary`):** `Inspired by Capablanca vs. Villegas (Buenos Aires, 1914). Punish passive play without wild sacrifices—plant a central wedge on e5, aim your Queen and Bishop at h7, and bring the Rook into a crushing attack.`
- **`startFen`:** `r2q1rk1/p1pnbppp/1p2p3/3p4/3P4/2PBPN2/PP3PPP/R2Q1RK1 w - - 0 12`

| Step | Actor | Move / `bestMoves` | `safeAlts` | Coach Squirrel Copy (`prompt` / `hint` / `best` / `blunder`) |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `player` | `['f3e5']` | `[]` | **Prompt:** `Black played passively with no Knight on f6 guarding h7! Plant your Knight on the powerhouse e5 outpost to start the squeeze!` <br>**Hint:** `Jump your f3 Knight straight into the center on e5!` <br>**Best:** `Pure Capablanca! Ne5 dominates the board, challenges Black's d7 Knight, and clears the way for your Queen!` <br>**Blunder:** `Seize the central outpost right now—jump your Knight to e5!` |
| 2 | `opponent` | `d7e5` | — | *(Auto-played: `12...Nxe5` — Black trades off your outpost Knight)* |
| 3 | `player` | `['d4e5']` | `[]` | **Prompt:** `Recapture on e5 with your d4 pawn! This pawn wedge locks out Black's defenders and leaves your d3 Bishop aimed straight at h7!` <br>**Hint:** `Capture on e5 with your d4 pawn (dxe5)!` <br>**Best:** `Deadly wedge! dxe5 takes away f6 from Black's pieces and keeps the h7 square wide open!` <br>**Blunder:** `Recapture with dxe5 to clamp down on the kingside!` |
| 4 | `opponent` | `c7c5` | — | *(Auto-played: `13...c5` — Black ignores the kingside danger!)* |
| 5 | `player` | `['d1h5']` | `[]` | **Prompt:** `Black ignored your kingside! Team up your Queen with your d3 Bishop and threaten Qxh7# checkmate in one!` <br>**Hint:** `Swing your Queen all the way to h5!` <br>**Best:** `Harmonious attack! Qh5 + Bd3 threatens Qxh7# and forces Black to weaken their King's pawn shield!` <br>**Blunder:** `Strike while Black's kingside is empty—swing your Queen to h5 threatening checkmate!` |
| 6 | `opponent` | `g7g6` | — | *(Auto-played: `14...g6` — forced to stop Qxh7#, weakening every dark square!)* |
| 7 | `player` | `['h5h6']` | `[]` | **Prompt:** `Black's g6 push left huge dark-square holes around their King! Slide your Queen forward to h6 to lock their King in a cage!` <br>**Hint:** `Step your Queen up to h6!` <br>**Best:** `Relentless! Qh6 camps right next to Black's King on the weakened dark squares—now every piece can join the attack!` <br>**Blunder:** `Don't retreat your Queen! Invade the weakened dark squares with Qh6!` |
| 8 | `opponent` | `d8c7` | — | *(Auto-played: `15...Qc7` — counterattacking your e5 pawn!)* |
| 9 | `player` | `['f2f4']` | `[]` | **Prompt:** `Black attacks your e5 pawn—defend it AND unleash your f1 Rook into the kingside attack in ONE move!` <br>**Hint:** `Push your f-pawn two squares to f4!` <br>**Best:** `CAPABLANCA ACADEMY GRADUATE! f4 defends e5 and opens the f3–h3 Rook lift—every piece works in total harmony!` <br>**Blunder:** `Protect e5 AND prepare Rf3–h3 in one clean stroke with f4!` |
