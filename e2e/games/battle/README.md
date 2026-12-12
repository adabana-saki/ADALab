# Online battle E2E

Real two-user tests for the `/games/*/battle` pages. Each user is a separate Playwright browser
context, and they talk to a real battle worker (`workers/tetris-battle`). Not wired into CI.

## Run

```bash
# 1. Build the site against the worker you want to test
NEXT_PUBLIC_BATTLE_WORKER_URL=https://tetris-battle.info-adalabtech.workers.dev npm run build
# or a local worker:  cd workers/tetris-battle && npx wrangler dev   (http://127.0.0.1:8787)

# 2. Serve out/ (any static server that maps /x to x.html)
npx serve out -l 4173

# 3. Run one game (tetris | 2048 | snake | typing | minesweeper | othello)
BASE=http://127.0.0.1:4173 node e2e/games/battle/run.js tetris
```

Against a local worker, `public/_headers` (CSP `connect-src`) blocks `127.0.0.1:8787`.
Serve without the headers, or add `http://127.0.0.1:8787 ws://127.0.0.1:8787` to `connect-src`
in the copy of `out/_headers` you serve.

Env:

- `BASE`: site URL (default `http://127.0.0.1:4173`)
- `PLAYWRIGHT_PATH`: path to `@playwright/test` if it is not installed in this repo
- `OUT`: screenshot directory (default `e2e/games/screenshots`)
- `ROUNDS`: consecutive matches in one room (default 3)
- `JOIN_DELAY`: ms the room sits idle before the 2nd user joins (default 12000). The old worker
  lost idle rooms after about 10 s, so keep this above 10000.
- `SKIP`: comma list of `invalid,third,leave,reload,quick`

One run creates about 3 rooms (1 private room, 1 quick-match room, 0 for the invalid code).

## What `run.js` checks

| Step | Check |
| --- | --- |
| invalid code | joining `ZZZZZ9` shows an error |
| create + join | 2nd user joins by code after the room has been idle for `JOIN_DELAY` |
| room full | a 3rd user is refused |
| match x `ROUNDS` | both start, boards/scores reset, opponent view updates, both see the end with a consistent WIN/LOSE (or DRAW) |
| rematch | sequential (opponent shown as not ready, no stale flag) and simultaneous rematch; both back in the room |
| leave at result | the other side waits alone (1/2) and the leaver can rejoin by code |
| reload mid-match | the remaining player gets WIN, the reloaded one is back at the menu, rematch goes to 1/2 |
| quick match (390x844) | two users are paired, the match runs with no horizontal overflow and ends consistently |

`drivers.js` plays each game: tetris tops out with hard drops, 2048 spams moves until stuck,
snake runs into the wall while the winner loops, typing types the seeded words (read from React state),
minesweeper clicks random cells, reversi plays the first legal move for both sides.
The winner is fixed for tetris, snake and typing; for the others only the consistency of the result is checked.

## Phone layout and dropped connections

```bash
BASE=http://127.0.0.1:4173 node e2e/games/battle/mobile-disconnect.js tetris            # phone 390x844
BASE=http://127.0.0.1:4173 node e2e/games/battle/mobile-disconnect.js tetris ipad       # tablet 820x1180
BASE=http://127.0.0.1:4173 node e2e/games/battle/mobile-disconnect.js tetris landscape  # phone sideways 844x390
```

Two touch users of the given device. For tetris it checks that the touch layout is used (also on a tablet),
the board fits the screen (in landscape the controls sit at both sides of the board), it is drawn at the
device pixel ratio, both rotate buttons exist, the buttons play, and dragging on the board moves the piece before release.
Then one user goes offline (`context.setOffline`) mid-match. The other should see 「相手の通信が不安定です」 (about 8 s),
the offline one 「接続が切れました」 (about 12 s), the remaining player wins (about 20 s), and 「もう一度接続」 puts both back
in the room. This needs the worker with idle detection in `workers/tetris-battle/src/socket.ts`;
against an older worker only the client-side checks pass.

## Worker protocol checks

```bash
cd workers/tetris-battle && npx wrangler dev
W=http://127.0.0.1:8787 node e2e/games/battle/worker-protocol.js
```

Raw WebSocket clients (no browser): 3 rematches per game, disconnect mid-game, the 2048 force-end
timer race, a fresh minesweeper board per match, reversi colours after the black player leaves,
snake draw, room full, and `yourId` in `room_joined`.

`explore.js <game>` prints the page text at each stage (debug aid).

## Page layout checks (single player)

```bash
BASE=http://127.0.0.1:4173 node e2e/games/85-layout.js
```

At 360x640 the 2048 and Snake boards are fully on screen once play starts; the site header does not overlap or wrap
at 768 / 820 / 1024 / 1280 px; typing leaderboards are requested per word set and difficulty.
