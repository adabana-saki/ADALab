# Mini-game QA scripts

Playwright scripts for the browser mini-games under `/games`. They are **not** wired into CI.
They inspect React state through the fiber tree, so they are tied to the current component structure.

## Run

```bash
npm run build
npx serve out -l 4173        # or any static server that maps /x to x.html
BASE=http://127.0.0.1:4173 node e2e/games/01-smoke.js
```

- `BASE`: site to test (default `http://127.0.0.1:4173`).
- `PLAYWRIGHT_PATH`: path to `@playwright/test` if it is not installed in this repo.
- `OUT`: screenshot directory (default `e2e/games/screenshots`).

Each script prints `PASS` / `FAIL` lines and exits with code 1 on any failure.
API calls (`/api/...`) and analytics requests fail on a local static server; those console errors are ignored.

| Script | Covers |
| --- | --- |
| `01-smoke.js` | All game and battle pages at 1440x900, 390x844 and 360x640: load, no overflow, no "Othello" text |
| `10-typing.js` | Space after a word, IME composition, kana to romaji, game end recorded once |
| `20-tetris.js` | Line clear, pause clock, hold once, SRS kicks, auto-pause |
| `21-tetris-mobile.js` | Fullscreen board and controls fit on mobile, small and landscape screens |
| `30-2048.js` | Input queue, undo at game over, mobile swipe |
| `40-snake.js` | Direction buffer, tail chase, score-0 record, auto-pause |
| `50-minesweeper.js` | Safe first click, chord, long-press flag, flag mode, mobile board size |
| `60-reversi.js` | Full game vs AI on desktop and mobile |
| `80-sweep.js` | Every game played to the end: best scores, sound/BGM settings saved, modals open and close (Escape), all typing modes x languages, all minesweeper and reversi levels, navigation, mobile overflow. `ONLY=tetris,typing` runs a subset |

Online battles: see [`battle/README.md`](battle/README.md) (two real users against a battle worker).
