# ChessNuts V3.4 — 360° Priority Weakness Coach, In-App + Off-App Solutions & Last-20 Progression Comparator

**Author:** Chess Pedagogy & Curriculum Consultant  
**Target Sprint:** V3.4 Sprint 21 (`CN-074` — Dev / UI / Marketing Handoff Ready)  
**Builds On:** [`v33-middlegame-analyzer-plan.md`](./v33-middlegame-analyzer-plan.md) (Section 1 — 6 V3.3 diagnostic rules preserved 100% backward-compatible)  
**Target Audience:** `<1400 Elo` Blitz & Rapid players who need to know **which single weakness is costing them the most Elo right now**, **how to fix it both inside ChessNuts AND during real games**, and **whether their last 20 games are actually improving compared to their career baseline**.

---

## Section 1 — Complete 360° Weakness Diagnostic Matrix (11 Rules Ranked by Priority Score)

### 1.1 Upgraded Rule Output Contract (`evaluateCoachDiagnostics`)

`evaluateCoachDiagnostics(report)` evaluates all **11 rules** (6 V3.3 + 5 new V3.4) covering the complete `<1400` Elo leak spectrum across **8 categories**:
`strategy | psychology | clock | king_safety | tactics | opening | endgame | color`.

Every emitted diagnostic card follows this extended contract (100% backward-compatible with V3.3 consumers):

```js
{
  ruleId: string,              // e.g. 'tilt_requeue_spiral'
  category:
    | 'strategy'
    | 'psychology'
    | 'clock'
    | 'king_safety'
    | 'tactics'
    | 'opening'
    | 'endgame'
    | 'color',
  severity: 'high' | 'medium' | 'positive',
  priorityScore: number,       // 0–100 integer; actionable leaks ranked descending, positive = 10
  priorityRank: number | null, // 1, 2, 3... for actionable leaks; null for 'positive' strengths
  titleKey: `analyzer.advice.${ruleId}.title`,
  bodyKey: `analyzer.advice.${ruleId}.body`,
  actionKey: `analyzer.advice.${ruleId}.action`,
  offAppKey: `analyzer.advice.${ruleId}.off_app`,
  targetType: 'course' | 'track' | 'tab' | 'sparring',
  targetId: string,            // e.g. 'middlegame_lab' | 'blunder_radar' | 'tactics_calc' | 'openings' | 'sparring_bot'
  params: Record<string, string | number>,
}
```

#### Ranking & Sorting Rules (Dev Contract)
1. **Actionable leaks (`severity !== 'positive'`)** come first, sorted by **`priorityScore` descending**.
   - Tie-breaker 1: `severity` (`high` before `medium`).
   - Tie-breaker 2: Canonical rule index (`1` → `11`).
   - Assign 1-based `priorityRank` (`1, 2, 3, ...`) so UI renders **`Priority #1`**, **`#2`**, **`#3`** badges by real Elo impact.
2. **Strength cards (`severity === 'positive'`)** are always appended at the bottom with `priorityScore: 10` and `priorityRank: null` (never stealing a Priority `#1–#3` slot).
3. **Target Routing in `src/app.js` (`handleCareerTargetSelect`):**
   - `targetType: 'course'` → open course (`middlegame_lab`, `capablanca_classics`, `tactics_calc`, `caro_kann`, `london_system`, etc.) via `resolveCourseOpeningById(targetId)`.
   - `targetType: 'track'` → launch `startTrackSession(targetId)` (`blunder_radar`, `opening_survival`, `skills_lab`).
   - `targetType: 'tab'` → switch active bottom tab (`openings` → `profileStore.setActiveTab('openings')`).
   - `targetType: 'sparring'` → launch `startSparringSession()` (`sparring_bot`).

---

### 1.2 New Telemetry Fields Required in `analyzeCareerGames` (Dev Handoff)

To power Rules #7–#11 cleanly with zero engine dependency, extend `analyzeCareerGames` output with two lightweight structs computed in the same single pass (after sorting `eligible` chronologically ascending by `Number(game.end_time) || 0`):

```js
tilt: {
  requeueWindowSec: 900,   // 15 minutes
  tiltLosses: number,      // losses whose end_time is <= 900s after the previous game's end_time when that previous game was ALSO a loss
  tiltLossPct: number,     // losses > 0 ? Math.round((tiltLosses / losses) * 100) : 0
  maxLossStreak: number,   // longest consecutive loss streak in chronological order
},
terminations: {
  checkmatedLosses: number,  // outcome === 'loss' && resultCode === 'checkmated'
  checkmatedPct: number,     // losses > 0 ? Math.round((checkmatedLosses / losses) * 100) : 0
  resignedLosses: number,    // outcome === 'loss' && resultCode === 'resigned'
  earlyResignLosses: number, // outcome === 'loss' && resultCode === 'resigned' && fullMoves > 0 && fullMoves <= 20
  earlyResignPct: number,    // losses > 0 ? Math.round((earlyResignLosses / losses) * 100) : 0
  abandonedLosses: number,   // outcome === 'loss' && resultCode === 'abandoned'
}
```

> **Note on `tiltLosses` Timing Guard:** Only count a loss as a tilt requeue when **both** games have valid `end_time > 0`, the previous chronological game in the filtered set was a `loss`, and `0 <= (curr.end_time - prev.end_time) <= 900`. (For 5+0 Blitz, two back-to-back games finished within 15 minutes means near-instant revenge queuing with zero cool-down or review.)

---

### 1.3 Full 11-Rule 360° Diagnostic Matrix

Helper: `clamp(n, min, max) = Math.max(min, Math.min(max, Math.round(n)))`.

#### A. Existing V3.3 Rules (Upgraded with `category`, `priorityScore`, and `off_app`)

| # | `ruleId` | `category` | `severity` | Exact Trigger Threshold & Sample Guard | `priorityScore` Formula (`0–100`) | In-App Target (`targetType` / `targetId`) |
| :-: | :--- | :---: | :---: | :--- | :--- | :--- |
| 1 | `middlegame_clock_freeze` | `strategy` | `high` | `clockBurn.gamesWithClocks >= 5` **AND** (`midSec > 75` **OR** (`openSec > 0` **AND** `midSec > openSec * 1.7`)) | `clamp(68 + Math.max(0, midSec - 75) * 0.55 + (openSec > 0 ? Math.max(0, midSec / openSec - 1.7) * 12 : 0), 68, 100)` | `course` / `middlegame_lab` |
| 2 | `late_or_missed_castling` | `king_safety` | `high` | `castling.eligibleGames >= 5` **AND** (`castleRatePct < 80` **OR** (`avgCastleMove !== null` **AND** `avgCastleMove > 9.5`)) | `clamp(64 + Math.max(0, 80 - castleRatePct) * 0.7 + (avgCastleMove !== null ? Math.max(0, avgCastleMove - 9.5) * 4 : 0), 64, 100)` | `course` / `middlegame_lab` |
| 3 | `time_trouble_flagging` | `clock` | `high` | `losses >= 5` **AND** (`timeTrouble.lowTimeLossPct >= 20` **OR** `timeoutLossPct >= 18`) | `clamp(62 + Math.max(0, lowTimeLossPct - 20) * 0.75 + Math.max(0, timeoutLossPct - 18) * 0.6, 62, 100)` | `track` / `blunder_radar` |
| 4 | `endgame_scramble_collapse` | `endgame` | `medium` | `losses >= 5` **AND** `(lossPhase.endgame / losses) >= 0.35` *(moves `33+`)* | `clamp(46 + Math.max(0, endgameLossPct - 35) * 0.8, 46, 70)` | `course` / `capablanca_classics` |
| 5 | `white_opening_conversion` | `opening` | `medium` | `topWhiteOpening !== null` **AND** `topWhiteOpening.games >= 5` **AND** `topWhiteOpening.winPct < 50` | `clamp(44 + Math.max(0, 50 - topWhiteOpening.winPct) * 0.9, 44, 68)` | `course` / `topWhiteOpening.recommendedCourseId \|\| 'middlegame_lab'` |
| 6 | `strong_opening_foundation` | `opening` | `positive` | `losses >= 5` **AND** `(lossPhase.opening / losses) < 0.15` *(moves `1–10`)* | `10` *(fixed; `priorityRank: null`)* | `course` / `middlegame_lab` |

#### B. 5 Brand-New V3.4 360° Rules

| # | `ruleId` | `category` | `severity` | Exact Trigger Threshold & Sample Guard | `priorityScore` Formula (`0–100`) | In-App Target (`targetType` / `targetId`) |
| :-: | :--- | :---: | :---: | :--- | :--- | :--- |
| 7 | `tilt_requeue_spiral` | `psychology` | `high` | `losses >= 5` **AND** (`tilt.tiltLossPct >= 20` **OR** `tilt.maxLossStreak >= 4`) | `clamp(70 + Math.max(0, tilt.tiltLossPct - 20) * 0.8 + Math.max(0, tilt.maxLossStreak - 3) * 4, 70, 100)` | `track` / `blunder_radar` |
| 8 | `checkmate_blindness` | `tactics` | `high` | `losses >= 5` **AND** `terminations.checkmatedPct >= 28` | `clamp(66 + Math.max(0, terminations.checkmatedPct - 28) * 0.9, 66, 100)` | `course` / `tactics_calc` |
| 9 | `early_opening_blunders` | `opening` | `high` | `losses >= 5` **AND** `(lossPhase.opening / losses) >= 0.18` *(moves `1–10`)* | `clamp(68 + Math.max(0, openingLossPct - 18) * 1.1, 68, 100)` | `tab` / `openings` |
| 10 | `color_imbalance_black` | `color` | `medium` | `black.games >= 5` **AND** (`black.winPct < 45` **OR** `(white.winPct - black.winPct) >= 15`) | `clamp(48 + Math.max(0, 45 - black.winPct) * 0.8 + Math.max(0, (white.winPct - black.winPct) - 15) * 0.7, 48, 72)` | `course` / `topBlackOpening?.recommendedCourseId \|\| 'caro_kann'` *(fallback `'middlegame_lab'`)* |
| 11 | `early_resign_abandon` | `psychology` | `medium` | `losses >= 5` **AND** (`terminations.abandonedLosses >= 2` **OR** `terminations.earlyResignPct >= 25`) | `clamp(44 + Math.max(0, terminations.earlyResignPct - 25) * 0.7 + Math.max(0, terminations.abandonedLosses - 1) * 4, 44, 68)` | `sparring` / `sparring_bot` |

> **Mutual Exclusion Sanity Check:**
> - Rule 6 (`strong_opening_foundation`, `< 15%` opening losses) and Rule 9 (`early_opening_blunders`, `>= 18%` opening losses) can **never** fire simultaneously.
> - **Real-Player Calibration (`HK43M` 121-game Blitz 5+0 baseline):**
>   - `#1` `middlegame_clock_freeze` (`score: 84`, `strategy`, `high`)
>   - `#2` `late_or_missed_castling` (`score: 75`, `king_safety`, `high`)
>   - `#3` `time_trouble_flagging` (`score: 71`, `clock`, `high`)
>   - `#4` `endgame_scramble_collapse` (`score: 56`, `endgame`, `medium`)
>   - `#5` `white_opening_conversion` (`score: 48`, `opening`, `medium`)
>   - `Strength` (`priorityRank: null`): `strong_opening_foundation` (`score: 10`, `opening`, `positive`)
> - If any `<1400` player hits a 5-game tilt streak (`tiltLossPct: 35%`, `maxLossStreak: 5` → `score: 90`) or gets checkmated in `48%` of losses (`score: 84`), those leaks automatically jump into **Priority #1–#2** right where they belong!

---

### 1.4 Two-Track Solutions (In-App 1-Tap CTA + Concrete Off-App Quick Habit)

Every rule pairs **one instant in-app workout** with **one crisp off-app habit** (Chess.com, Lichess, or over-the-board) so improvement sticks during real rated games:

| Rule | In-App 1-Tap Action (`action`) | Concrete Off-App Habit (`off_app`) |
| :--- | :--- | :--- |
| 1. `middlegame_clock_freeze` | **Train Blitz Middlegame Plans** (`middlegame_lab`) | **10-Second Move-10 Checklist:** At Move 10 in every game, ask 3 fast questions — *(1) Castled? (2) Worst piece? (3) Pawn break?* — and move within 10 seconds. |
| 2. `late_or_missed_castling` | **Fix King Safety & Plans** (`middlegame_lab`) | **"Castle by Move 8" Challenge:** Play 5 Rapid (`10+0`) games with one rule: castle before Move 9 unless winning a free Queen. |
| 3. `time_trouble_flagging` | **Run 5s Blunder Reflex** (`blunder_radar`) | **Switch to Increment (`5+3` or `10+5`) for 1 Week:** Build clean, fast decision speed first — then return to `5+0` with a 30-second buffer. |
| 4. `endgame_scramble_collapse` | **Master Capablanca Endgames** (`capablanca_classics`) | **2-Minute Rook-Mate & Ladder-Mate Drill:** Practice K+R vs K and K+Q vs K on Lichess/Chess.com Practice until you can checkmate in under 15 seconds with zero stalemate. |
| 5. `white_opening_conversion` | **Drill {openingName} Plans** (`topWhiteOpening` / `middlegame_lab`) | **3-Game Post-Mortem Rule:** After your next 3 White games, stop at Move 12 in Chess.com Game Review and write down ONE better piece-activation move you missed. |
| 6. `strong_opening_foundation` | **Focus 80% on Middlegames** (`middlegame_lab`) | **0-Minute Opening Ban This Week:** Keep your current repertoire untouched — spend 100% of your Chess.com/Lichess study time on middlegame puzzles and 10+0 games. |
| 7. `tilt_requeue_spiral` | **90s Calm Reset (Blunder Radar)** (`blunder_radar`) | **The "Rule of 2 Losses":** After 2 straight losses, close rated Blitz for 15 minutes — review just 1 game or walk away instead of revenge-queuing! |
| 8. `checkmate_blindness` | **Train Mate-in-2 & Nets** (`tactics_calc`) | **3-Min Daily Puzzle Rush Survival (or Lichess Mate-in-1/2):** Pair it with a 1-second *"What is my opponent's check threat?"* scan on every single move. |
| 9. `early_opening_blunders` | **Open Opening Survival Library** (`openings`) | **3 Golden Opening Rules Drill:** Center pawn (`e4`/`d4`), Knights before Bishops, castle by Move 8 — NEVER move the same piece twice before castling! |
| 10. `color_imbalance_black` | **Sharpen Black Counterplay** (`caro_kann` / `topBlackOpening`) | **5-Game Black-Only Rapid Challenge:** Play 5 consecutive unrated/Rapid games as Black focused on active counterplay (`...c5!` / `...e5!`) instead of passive waiting. |
| 11. `early_resign_abandon` | **Practice Fighting Back (Bot)** (`sparring_bot`) | **The "Never Resign Under 1200" Rule:** Make your opponent prove the checkmate (or reach hopeless K vs Q) — you'll swindle 10–15% of "lost" Blitz games! |

---

## Section 2 — Last-20 Games vs. Career Baseline Progression Comparator (`analyzeLast20Progression`)

### 2.1 Function Contract & Window Slicing (Dev Handoff)

```js
export function analyzeLast20Progression(
  username,
  games = [],
  { timeFilter = 'all', recentCount = 20, minBaselineGames = 5 } = {}
)
```

1. **Filter & Sort:**
   - Filter `games` matching `username` and `timeFilter` (`all | blitz | rapid`) using the exact same predicate as `analyzeCareerGames`.
   - Sort chronologically **ascending** by `Number(game.end_time) || 0` (preserving original index on ties).
2. **Slice Windows:**
   - `recentGames = sorted.slice(-recentCount)` (latest up to 20 games).
   - `baselineGames = sorted.slice(0, Math.max(0, sorted.length - recentGames.length))` (all earlier games).
   - `hasBaseline = recentGames.length >= 5 && baselineGames.length >= minBaselineGames` *(with default `recentCount = 20, minBaselineGames = 5`, full comparison activates at `>= 25` games in the selected filter)*.
3. **Compile Reports:**
   - `recentReport = analyzeCareerGames(username, recentGames, { timeFilter })`
   - `baselineReport = hasBaseline ? analyzeCareerGames(username, baselineGames, { timeFilter }) : null`
4. **Dominant Time-Class Guard for `eloDelta`:**
   - When `timeFilter === 'all'`, a player may play both Rapid (`901`) and Blitz (`613`). Subtracting a Blitz rating from a Rapid rating creates a fake `-288` Elo swing!
   - **Rule:** When `timeFilter === 'all'`, filter `recentGames` to the **most frequent `time_class`** in `recentGames` (tie-breaker: most recent game's `time_class`) before extracting `firstRating` and `latestRating`. When `timeFilter` is `'blitz'` or `'rapid'`, use all `recentGames` with a finite `rating > 0`.

### 2.2 The 6 Progression KPIs & Directionality

Every KPI computes `delta = recent - baseline` (or `latestRating - firstRating` for `eloDelta`) and maps to `status: 'improved' | 'steady' | 'regressed' | 'na'` plus a numeric `score` (`+1 | 0 | -1`).

| # | KPI Key | Formula | Direction | Min Sample Guard | `'improved'` (`+1`) | `'regressed'` (`-1`) |
| :-: | :--- | :--- | :---: | :--- | :---: | :---: |
| 1 | `eloDelta` | `latestRating - firstOfLast20Rating` | **Higher is better** | `>= 2` rated games in `recentGames` (same `time_class`) | `delta >= +15` | `delta <= -15` |
| 2 | `winRate` | `recent.winRate - baseline.winRate` *(pts)* | **Higher is better** | `hasBaseline` | `delta >= +5` | `delta <= -5` |
| 3 | `clockMid11to20` | `round1(recent.clockBurn.moves11to20AvgSec - baseline.clockBurn.moves11to20AvgSec)` *(sec)* | **Lower is better** | `recent.clockBurn.gamesWithClocks >= 3 && baseline.clockBurn.gamesWithClocks >= 3` | `delta <= -8` | `delta >= +8` |
| 4 | `castleRate` | `recent.castling.castleRatePct - baseline.castling.castleRatePct` *(pts)* | **Higher is better** | `recent.castling.eligibleGames >= 3 && baseline.castling.eligibleGames >= 3` | `delta >= +6` | `delta <= -6` |
| 5 | `lowTimeLoss` | `recent.timeTrouble.lowTimeLossPct - baseline.timeTrouble.lowTimeLossPct` *(pts)* | **Lower is better** | `recent.losses >= 3 && baseline.losses >= 3` | `delta <= -6` | `delta >= +6` |
| 6 | `whiteWin` & `blackWin` *(paired color split)* | `whiteDelta = recent.white.winPct - baseline.white.winPct` <br> `blackDelta = recent.black.winPct - baseline.black.winPct` | **Higher is better** | Each side needs `recent.<side>.games >= 3 && baseline.<side>.games >= 3` | Side badge: `>= +8` pts <br> Composite KPI #6 (`colorBalance`): see rule below | Side badge: `<= -8` pts <br> Composite KPI #6 (`colorBalance`): see rule below |

#### Paired Color-Split Rule (KPI #6 + Sudden Color-Dip Spotlight)
- Both `kpis.whiteWin` and `kpis.blackWin` are returned as full KPI objects (`{ recent, baseline, delta, higherIsBetter: true, status }`) so UI renders **both White and Black side deltas** clearly in the 6-KPI Delta Grid.
- **Composite Score Contribution for KPI #6 (`colorBalance`):**
  - Let `wScore = whiteWin.status === 'improved' ? 1 : whiteWin.status === 'regressed' ? -1 : 0` and `bScore = blackWin.status === 'improved' ? 1 : blackWin.status === 'regressed' ? -1 : 0`.
  - `colorScore = Math.max(-1, Math.min(1, wScore + bScore))` (so both improving = `+1`, both regressing = `-1`, one surging while the other crashes = `0`).
- **Sudden Color-Dip Alert (`colorDipAlert`):**
  - If `whiteWin.delta <= -12` OR `blackWin.delta <= -12`, pick the side with the steepest drop and emit:
    ```js
    colorDipAlert: {
      side: 'black' | 'white', // e.g. 'black' for HK43M (-19% Black dip vs +21% White surge!)
      delta: number,           // e.g. -19
      otherSide: 'white' | 'black',
      otherDelta: number,      // e.g. +21
    }
    ```
  - Otherwise `colorDipAlert: null`. This guarantees sudden single-color slumps (like `HK43M`'s `-19%` Black dip hidden behind a `+21%` White surge) are NEVER masked by an average win rate!

---

### 2.3 Overall Verdict Formula & Return Payload

```js
// Sum of the 6 KPI scores: eloDelta + winRate + clockMid11to20 + castleRate + lowTimeLoss + colorBalance
// Range: -6 to +6
let verdict = 'steady';
if (!hasBaseline) {
  verdict = 'insufficient_baseline';
} else if (score >= 2) {
  verdict = 'improving';
} else if (score <= -2) {
  verdict = 'warning';
}
```

#### Exact Return Shape of `analyzeLast20Progression`
```js
{
  hasBaseline: boolean,
  recentGamesCount: number,     // up to 20
  baselineGamesCount: number,   // earlier career games
  gamesNeededForBaseline: number, // 0 when hasBaseline === true
  verdict: 'improving' | 'steady' | 'warning' | 'insufficient_baseline',
  score: number,                // integer in [-6, +6]
  improvedCount: number,        // count of scored KPIs with +1
  regressedCount: number,       // count of scored KPIs with -1
  eloTimeClass: string | null,  // time class used for eloDelta ('blitz' | 'rapid' | 'bullet')
  kpis: {
    eloDelta:       { recent: number | null, baseline: number | null, delta: number | null, higherIsBetter: true,  status, score },
    winRate:        { recent: number, baseline: number | null, delta: number | null, higherIsBetter: true,  status, score },
    clockMid11to20: { recent: number, baseline: number | null, delta: number | null, higherIsBetter: false, status, score },
    castleRate:     { recent: number, baseline: number | null, delta: number | null, higherIsBetter: true,  status, score },
    lowTimeLoss:    { recent: number, baseline: number | null, delta: number | null, higherIsBetter: false, status, score },
    whiteWin:       { recent: number, baseline: number | null, delta: number | null, higherIsBetter: true,  status, score },
    blackWin:       { recent: number, baseline: number | null, delta: number | null, higherIsBetter: true,  status, score },
    colorBalance:   { status: 'improved' | 'steady' | 'regressed' | 'na', score: -1 | 0 | 1 },
  },
  colorDipAlert: { side, delta, otherSide, otherDelta } | null,
  recentReport: CareerReport,   // Full V3.4 CareerReport for the Last 20 games (powering the "Last 20" scope toggle!)
  baselineReport: CareerReport | null,
}
```

> **Dev Synergy Tip:** Returning `recentReport` inside `analyzeLast20Progression` means the UI's **`Full History / Last 20`** scope toggle (`CN-075` & `CN-076`) renders the exact same 360° Diagnostic Cards, Clock Burn bars, Loss Phase chart, Castling Hygiene card, and Openings table for **either** scope with zero duplicate computation!

---

## Section 3 — Bilingual Source Copy Handoff (`locales/en.json` — Marketing Ready)

All copy follows Coach Squirrel ("Master Nutty") tone: energetic, supportive, ruthlessly practical, zero engine jargon, and 100% ready for `locales/en.json` + French mirroring in `locales/fr.json` (`CN-077`).

### 3.1 Scope Toggle, Priority Badges, Categories & Off-App Label (`analyzer.*`)

```json
{
  "analyzer": {
    "scope": {
      "full": "Full History",
      "last20": "Last 20 Games"
    },
    "priority_badge": "Priority #{rank}",
    "strength_badge": "Strength",
    "off_app_label": "Off-App Habit",
    "categories": {
      "strategy": "Strategy",
      "psychology": "Mindset",
      "clock": "Clock",
      "king_safety": "King Safety",
      "tactics": "Tactics",
      "opening": "Opening",
      "endgame": "Endgame",
      "color": "Color Split"
    }
  }
}
```

### 3.2 All 11 `off_app` Solutions + 5 New Diagnostic Rules (`analyzer.advice.*`)

#### A. New `off_app` Key Added to the 6 Existing V3.3 Rules *(keep V3.3 `title`, `body`, `action` unchanged!)*

1. **`analyzer.advice.middlegame_clock_freeze.off_app`:**
   `Off-App Habit: At Move 10 in every game, run the 10-Second Checklist — (1) Am I castled? (2) What is my worst piece? (3) Where is my pawn break? — then play immediately.`
2. **`analyzer.advice.late_or_missed_castling.off_app`:**
   `Off-App Habit: Play 5 Rapid (10+0) games with one strict challenge — castle before Move 9 in every single game unless you are winning a free Queen.`
3. **`analyzer.advice.time_trouble_flagging.off_app`:**
   `Off-App Habit: Switch to increment (5+3 or 10+5) on Chess.com for 7 days to build clean, fast instincts — then return to 5+0 with a 30-second buffer.`
4. **`analyzer.advice.endgame_scramble_collapse.off_app`:**
   `Off-App Habit: Spend 2 minutes drilling K+R vs K and K+Q vs K mates on Lichess or Chess.com Practice until you can checkmate in under 15 seconds with zero stalemates.`
5. **`analyzer.advice.white_opening_conversion.off_app`:**
   `Off-App Habit: After your next 3 White games, stop at Move 12 in Game Review and spot ONE better piece-activation move you missed before pushing pawns.`
6. **`analyzer.advice.strong_opening_foundation.off_app`:**
   `Off-App Habit: Put yourself on a 0-minute opening theory ban this week — spend 100% of your study time on middlegame puzzles and 10+0 Rapid games.`

#### B. Complete Copy for the 5 Brand-New 360° Rules

7. **`analyzer.advice.tilt_requeue_spiral`** (`category: 'psychology'`, `severity: 'high'`, target: `track` / `blunder_radar`)
   - **`title`:** `Tilt Alert: Revenge-Queuing Spiral`
   - **`body`:** `{tiltLossPct}% of your losses came within 15 minutes of another loss (longest slump: {maxLossStreak} in a row). Playing angry hands free Elo to strangers! Break the loop with a quick reset before hitting New Game.`
   - **`action`:** `90s Calm Reset (Blunder Radar)`
   - **`off_app`:** `Off-App Habit — Rule of 2 Losses: After 2 straight losses, stop playing rated Blitz for 15 minutes. Review just 1 game or grab water instead of revenge-queuing!`
   - *Params:* `{ tiltLossPct, maxLossStreak }`

8. **`analyzer.advice.checkmate_blindness`** (`category: 'tactics'`, `severity: 'high'`, target: `course` / `tactics_calc`)
   - **`title`:** `Checkmate Radar Blind Spot`
   - **`body`:** `You get checkmated directly in {checkmatedPct}% of your losses! Almost one-third of your defeats end in mating nets you can spot in one second once your brain scans checks first.`
   - **`action`:** `Train Mate-in-2 & Mating Nets`
   - **`off_app`:** `Off-App Habit: Play 3 minutes of daily Puzzle Rush Survival (or Lichess Mate-in-1/2), and ask "What is my opponent's check threat?" for 1 second before every move.`
   - *Params:* `{ checkmatedPct }`

9. **`analyzer.advice.early_opening_blunders`** (`category: 'opening'`, `severity: 'high'`, target: `tab` / `openings`)
   - **`title`:** `Early Opening Knockouts (Moves 1–10)`
   - **`body`:** `{openingLossPct}% of your losses happen before Move 11! Dropping pieces or falling for early traps means you never even reach the middlegame. Lock in 2 rock-solid survival setups right now.`
   - **`action`:** `Open Opening Survival Library`
   - **`off_app`:** `Off-App Habit — 3 Golden Opening Rules: Grab the center, bring Knights out before Bishops, and castle by Move 8 — NEVER move the same piece twice before castling!`
   - *Params:* `{ openingLossPct }`

10. **`analyzer.advice.color_imbalance_black`** (`category: 'color'`, `severity: 'medium'`, target: `course` / `topBlackOpening?.recommendedCourseId || 'caro_kann'`)
    - **`title`:** `Black-Piece Elo Leak ({blackWinPct}% Win Rate)`
    - **`body`:** `You score {whiteWinPct}% as White but drop to {blackWinPct}% across {blackGames} games as Black! Passive waiting lets White attack for free—pick ONE active counterattacking plan as Black and stick to it.`
    - **`action`:** `Sharpen Black Counterplay`
    - **`off_app`:** `Off-App Habit: Play 5 consecutive unrated or Rapid games as Black only, focusing on active pawn breaks (...c5! or ...e5!) instead of passive shuffling.`
    - *Params:* `{ blackWinPct, whiteWinPct, blackGames }`

11. **`analyzer.advice.early_resign_abandon`** (`category: 'psychology'`, `severity: 'medium'`, target: `sparring` / `sparring_bot`)
    - **`title`:** `Quitting Early: Free Swindles Left Behind`
    - **`body`:** `You resigned early (Move ≤20) in {earlyResignPct}% of losses (with {abandonedLosses} abandoned). Below 1200 Elo, opponents blunder Queens back all the time—make them earn the win!`
    - **`action`:** `Practice Fighting Back vs Bot`
    - **`off_app`:** `Off-App Habit — "Never Resign Under 1200": Make your opponent actually checkmate you (or reach a hopeless King vs Queen endgame). You'll swindle 10–15% of "lost" Blitz games!`
    - *Params:* `{ earlyResignPct, abandonedLosses }`

---

### 3.3 Last-20 Progression Dashboard Copy (`analyzer.progression.*`)

```json
{
  "analyzer": {
    "progression": {
      "section_title": "Last 20 Games vs. Career Baseline",
      "subtitle": "Latest {recentCount} games compared against your previous {baselineCount} games",
      "insufficient_baseline": "Play {needed} more games in this time control to unlock Last-20 vs. Career Baseline trends!",
      "verdict": {
        "improving_title": "Trending Up! Your Training Is Paying Off!",
        "improving_body": "You improved on {improvedCount} key habits in your last {recentCount} games—keep stacking clean reps!",
        "steady_title": "Holding Steady — Pick Priority #1 to Break Through",
        "steady_body": "Your last {recentCount} games match your career baseline. Focus all week on Priority #1 below to spark your next Elo jump!",
        "warning_title": "Form Dip Spotted — Time for a Quick Reset",
        "warning_body": "{regressedCount} key habits slipped across your last {recentCount} games. Slow down, fix Priority #1 first, and bounce right back!"
      },
      "kpi": {
        "elo_delta": "Elo Trend",
        "win_rate": "Win Rate",
        "clock_mid": "Moves 11–20 Clock",
        "castle_rate": "Castling Rate",
        "low_time_loss": "Low-Time Losses",
        "white_win": "White Win Rate",
        "black_win": "Black Win Rate"
      },
      "color_dip_alert": "Color Watch: {side} dipped {delta}% recently (while {otherSide} shifted {otherDelta}%). Give your {side} games a quick tune-up!",
      "status_improved": "Up",
      "status_regressed": "Dip",
      "status_steady": "Flat"
    }
  }
}
```

---

## Section 4 — Quick QA & Implementation Checklist (Dev / UI / Marketing)

- **Dev (`CN-075`):**
  - Add `tilt` and `terminations` extraction to `analyzeCareerGames` (chronologically sorted by `end_time`).
  - Upgrade `evaluateCoachDiagnostics` to evaluate all **11 rules**, attach `category`, `priorityScore`, `priorityRank`, and `offAppKey`, and sort actionable leaks by `priorityScore` descending (strengths last with `priorityRank: null`).
  - Export `analyzeLast20Progression(username, games, options)` with dominant `time_class` Elo guard, 6 KPIs (`eloDelta`, `winRate`, `clockMid11to20`, `castleRate`, `lowTimeLoss`, `whiteWin`/`blackWin`), `colorDipAlert`, `verdict`, and embedded `recentReport`.
  - Wire `targetType: 'tab'` (`openings`) and `targetType: 'sparring'` (`sparring_bot`) inside `handleCareerTargetSelect` in `src/app.js`, plus `last20` scope switching.
- **UI/UX (`CN-076`):**
  - Add `Full History` / `Last 20 Games` segmented scope toggle in `CareerAnalyzerView`.
  - Render Last-20 Progression Verdict banner + 6-KPI Delta Grid (respecting `higherIsBetter: false` so green = negative delta for `clockMid11to20` and `lowTimeLoss`!) + `colorDipAlert` callout when non-null.
  - Render `Priority #1` / `#2` / `#3` badges (or `Strength` pill), Category pills, and compact **Off-App Habit** callouts inside every diagnostic card.
- **Marketing (`CN-077`):**
  - Mirror every key from Section 3 cleanly into `locales/en.json` and `locales/fr.json` at 100% parity with exact `{placeholder}` tokens preserved.
