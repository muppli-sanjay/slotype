<p align="center">
  <img src="public/logo.png" alt="Slotype" height="140" />
</p>

<h1 align="center">Slotype</h1>
<p align="center"><em>Every Slot. One Perfect Fit.</em></p>

<p align="center">
  <img alt="React" src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white" />
  <img alt="Vite" src="https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white" />
  <img alt="SCSS" src="https://img.shields.io/badge/SCSS-CC6699?logo=sass&logoColor=white" />
  <img alt="Vitest" src="https://img.shields.io/badge/Vitest-6E9F18?logo=vitest&logoColor=white" />
</p>

## Live Demo

**[Open Slotype](https://slotype.pages.dev)**

> **Note:** Slotype has no backend and no accounts. Your progress, best results and theme are saved in your browser only, so clearing site data or switching device starts fresh.

Slotype is a puzzle game built on the rules of campus resource booking, written with React and strict TypeScript. Booking requests are cards with a length, a seat count and sometimes a priority flag. The player drags them into a timetable of rooms and time slots, and every placement is validated in real time against overlap, room capacity, maintenance slots and a priority cutoff. It has 10 hand-designed levels, a seeded Daily Puzzle, and a level generator backed by a solver.

The main idea: **the rules are pure functions, separate from React.** `canPlace` returns either `valid` or the exact reason a placement fails. The same function drives the drop preview, the reducer, the solver and the level generator, so they can never disagree about what is legal. Generated levels are cut from a solved timetable, so they are solvable by construction, and a backtracking solver counts solutions to rate difficulty.

There is no backend. Progress is kept in `localStorage` and the app deploys as a static site.

## Screenshots

### Playing

<table width="100%">
  <tr>
    <td width="50%" align="center" valign="top"><img src="docs/screenshots/01-level-select.png" alt="Level 1" width="100%" /><br /><sub><b>Level 1: one room, four cards</b></sub></td>
    <td width="50%" align="center" valign="top"><img src="docs/screenshots/02-preview-valid.png" alt="Valid drop preview" width="100%" /><br /><sub><b>Green drop preview</b></sub></td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top"><img src="docs/screenshots/03-preview-invalid.png" alt="Invalid drop preview with the reason" width="100%" /><br /><sub><b>Red drop preview with the reason</b></sub></td>
    <td width="50%" align="center" valign="top"><img src="docs/screenshots/04-placement-panel.png" alt="Placement panel" width="100%" /><br /><sub><b>Placing a card without dragging</b></sub></td>
  </tr>
  <tr>
    <td width="50%" align="center" valign="top"><img src="docs/screenshots/05-level-complete.png" alt="Level complete" width="100%" /><br /><sub><b>Level complete with stars</b></sub></td>
    <td width="50%" align="center" valign="top"><img src="docs/screenshots/06-out-of-moves.png" alt="Out of moves" width="100%" /><br /><sub><b>Move limit reached</b></sub></td>
  </tr>
</table>

### Daily and practice puzzles

<table width="100%">
  <tr>
    <td width="50%" align="center" valign="top"><img src="docs/screenshots/07-daily-card.png" alt="Daily Puzzle with its difficulty rating" width="100%" /><br /><sub><b>Daily Puzzle with its difficulty rating</b></sub></td>
    <td width="50%" align="center" valign="top"><img src="docs/screenshots/08-daily-share.png" alt="Daily Puzzle result to share" width="100%" /><br /><sub><b>Daily Puzzle result, ready to copy</b></sub></td>
  </tr>
  <tr>
    <td width="100%" align="center" valign="top" colspan="2"><img src="docs/screenshots/09-practice-hard.png" alt="Hard practice puzzle" width="50%" /><br /><sub><b>Hard practice puzzle</b></sub></td>
  </tr>
</table>

### Themes and devices

<table width="100%">
  <tr>
    <td width="62%" align="center" valign="top"><img src="docs/screenshots/10-dark-mode.png" alt="Dark mode" width="100%" /><br /><sub><b>Dark mode</b></sub></td>
    <td width="38%" align="center" valign="top"><img src="docs/screenshots/11-mobile.png" alt="Mobile layout" width="100%" /><br /><sub><b>Mobile layout</b></sub></td>
  </tr>
</table>

### Tests

<p align="center">
  <img src="docs/screenshots/12-tests.png" alt="202 tests passing" width="90%" /><br />
  <sub><b>202 tests passing</b></sub>
</p>

## Features

- **Booking rules:** overlap, seat capacity, maintenance slots, a priority cutoff and an optional move limit, all checked before a card lands
- **Drop preview:** a green or red box over the target cells; a red preview names the reason
- **Placement without dragging:** a "choose a spot" panel for keyboard, screen reader, mouse and touch users, using the same validation as dragging
- **History:** undo, redo and reset, with a move counter and a timer
- **Scoring:** 1 to 3 stars from moves and time, with the best result per level saved
- **Levels:** 10 hand-designed levels, one new rule each, unlocked in order
- **Level generator:** builds a solved timetable, cuts it into cards and shuffles them, so every generated level is solvable
- **Solver:** a backtracking search that counts solutions, used to rate a level Easy, Medium or Hard
- **Daily Puzzle:** seeded by the date, the same for everyone, harder towards the weekend, with a copyable result
- **Practice:** random puzzles at three difficulties (results are not saved)
- **Themes:** light, dark and auto, applied before first paint
- **Accessibility:** spoken card labels, managed focus, status announcements and reduced-motion support
- **Responsive:** press-and-hold dragging on touch screens and a sticky time column on narrow screens
- **Tests:** Vitest and React Testing Library; every level is replayed with a stored solution, and the solver is checked against a brute-force count

## Placement rules

| Rule | Check | Message shown |
| --- | --- | --- |
| Overlap | another card in the same room covers any of the same slots | Clashes with another booking. |
| Capacity | the card's seats exceed the room's capacity | Too many people for this room. |
| Maintenance | the card touches a blocked slot | Room is under maintenance then. |
| Bounds | the card starts before the first slot or ends after the last | Doesn't fit inside the timetable. |
| Priority | a priority card ends after the level's cutoff time | Priority bookings must finish earlier. |
| Move limit | moves used reach the limit before every required card is placed | "Out of moves!" banner |

- Slots are one hour long and the day starts at 09:00. Slots are half-open ranges, so a card ending at 11:00 and another starting at 11:00 do not clash.
- Every successful place, move or remove costs one move. Dropping a card back on its current spot is free. Undo does not refund moves, and redo is free.
- A level that is complete or failed is locked; only Reset works.
- Stars: 3 if moves are at most the number of cards plus 2 and time is at most 15 s per card; 2 if moves are at most twice the number of cards and time is at most 30 s per card; otherwise 1.
- A level unlocks once the previous one has a saved result. Only the best result per level is stored.

## Tech stack

| Layer | Technology |
| --- | --- |
| UI | React 18, function components and hooks |
| Language | TypeScript in strict mode, no `any` |
| Build | Vite |
| State | `useReducer` and Context |
| Drag and drop | dnd-kit |
| Styling | SCSS and CSS Modules, CSS variables for the light and dark themes |
| Tests | Vitest, React Testing Library |
| Persistence | `localStorage` |
| Hosting | Cloudflare Pages (static) |

State uses `useReducer` and Context instead of Redux on purpose: the whole game is one reducer over immutable state, so the logic is a pure function that is easy to test, and undo and redo are just two stacks of earlier states.

## UI design

Both themes are sets of CSS variables defined once in `src/styles/_palettes.scss`. Components only use the variables, so a new theme is one new palette. The saved theme choice is applied by a small inline script in `index.html` before the first paint, so there is no flash of the wrong theme.

## Architecture

```mermaid
flowchart LR
    L["Level (JSON or generated)"] --> G["GameProvider (useReducer)"]
    G --> V[LevelView]
    V --> T[Timetable]
    V --> Q[BookingQueue]
    V --> P[PlacementPanel]
    T -->|drag or drop| C["previewDrop / canPlace (pure)"]
    P -->|choose a spot| C
    C -->|valid| A["dispatch PLACE"]
    A --> G
```

The reducer handles `PLACE`, `REMOVE`, `UNDO`, `REDO` and `RESET`. It re-validates every placement with `canPlace`, so an invalid move can never enter the state. All game logic lives in `src/game` as pure functions; React components only display the results.

## Puzzle engine

### Generator

1. Create rooms with different capacities and mark some cells as maintenance.
2. Fill the grid with a **solved** timetable, with card lengths that add up to the target fill ratio.
3. Turn each placed card into a booking whose seats fit its room, and flag a few early cards as priority.
4. Shuffle the cards into the queue.

The generator uses a seeded random number generator, so the same seed always gives the same level.

### Solver

The solver places cards one at a time and backtracks from dead ends. It tries the most constrained cards first, tracks room occupancy with bit masks, and counts interchangeable cards (same length, seats and priority) once. It asks the real `canPlace` for the static rules, so it cannot disagree with the game. It stops after 1,000 solutions or 500,000 search steps, and supports levels up to 30 slots tall.

### Difficulty rating

| Factor | Points |
| --- | --- |
| Distinct solutions | 1: 4, up to 3: 3, up to 16: 2, up to 100: 1, more: 0 |
| Grid fill (cards against usable cells) | 95% or more: 2, 80% or more: 1 |
| Move limit with 2 or fewer spare moves | 1 |
| Has a priority card | 1 |

0 to 3 points is Easy, 4 to 5 is Medium, and 6 or more is Hard. A generated puzzle is regenerated with the next seed until its rating matches the target difficulty.

### Daily Puzzle

The date (for example `20261201`) is the seed, so everyone gets the same puzzle. The target difficulty is Easy on Monday and Tuesday, Medium on Wednesday and Thursday, and Hard from Friday to Sunday. The result can be copied as text with an emoji picture of the finished timetable.

## Project structure

```
slotype/
├── public/                  logo.png, icon.png, favicon and touch icon
├── docs/                    screenshots/
└── src/
    ├── game/                pure logic: types, canPlace, reducer, solver, generator, daily puzzle
    ├── levels/              level01.json to level10.json, stored solutions, index
    ├── components/          Timetable, BookingCard, BookingQueue, PlacementPanel,
    │                        LevelView, LevelScreen, LevelSelect, DailyCard,
    │                        PracticeCard, AboutPage
    ├── context/             GameProvider, ProgressProvider
    ├── hooks/               useTimer, useLocalStorage, useTheme, useDailyProgress
    ├── content/             text of the About page
    ├── styles/              global.scss, _palettes.scss
    ├── App.tsx              screen switching and layout
    └── main.tsx
```

## Getting started

**Prerequisites:** Node 20.19+ (or 22 LTS).

**1. Clone the repository**

```bash
git clone https://github.com/muppli-sanjay/slotype.git
cd slotype
```

**2. Install and start the dev server**

```bash
npm install
npm run dev
```

Open http://localhost:5173.

**3. Run the tests**

```bash
npm run test:run
```

**4. Create a production build**

```bash
npm run build
npm run preview
```

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Type-check (strict) and create the production build in `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm test` | Run the tests in watch mode |
| `npm run test:run` | Run the tests once |
| `npm run lint` | Lint with ESLint |
| `npm run format` | Format with Prettier |

### Development helpers

These exist only in development. They are guarded by `import.meta.env.DEV`, so they are not part of the production build:

- **Dev: unlock all levels:** a checkbox under the level grid that opens every level.
- **Solution table:** starting a Daily or Practice puzzle prints the generator's solution (card, room, start time) to the browser console.

## Known limitations

- Progress is stored in the browser, so it is per device and browser; there are no accounts
- The Daily Puzzle uses the player's local date, so players in different time zones can briefly see different puzzles
- The solver supports at most 30 slots, and the generator makes at most 24
- The difficulty rating is a heuristic (solution count, fill, move limit, priority), not a measure of how hard a puzzle feels
- Practice results are not saved
- The keyboard path is the "choose a spot" panel; dnd-kit's own keyboard dragging is switched off

## Author

**Mupplisanjay P** - B.Tech AI & Data Science

## License

This project is released under the [MIT License](LICENSE).