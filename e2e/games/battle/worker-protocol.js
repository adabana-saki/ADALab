/* eslint-disable @typescript-eslint/no-require-imports */
// Protocol-level checks for the battle worker (no browser).
// Usage: W=http://127.0.0.1:8787 node e2e/games/battle/worker-protocol.js
//   (start the worker with `cd workers/tetris-battle && npx wrangler dev`)
// W can also point at the deployed worker; each run creates about 12 rooms.
const W = process.env.W || 'http://127.0.0.1:8787';
const WS = W.replace(/^http/, 'ws');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let failed = 0;
const check = (name, ok, detail = '') => {
  if (!ok) failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'} [worker] ${name}${detail ? ` -- ${detail}` : ''}`);
};
const post = (p, b) => fetch(W + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).then((r) => r.json());
const prefix = (g) => (g === 'tetris' ? '' : `/${g}`);

// A connected client that records every message.
async function client(wsUrl, first) {
  const ws = new WebSocket(WS + wsUrl);
  const msgs = [];
  const c = {
    ws, msgs,
    send: (m) => ws.send(JSON.stringify(m)),
    of: (type) => msgs.filter((m) => m.type === type),
    async wait(type, pred = () => true, timeout = 8000) {
      const end = Date.now() + timeout;
      let seen = 0;
      while (Date.now() < end) {
        const hit = msgs.slice(seen).find((m) => m.type === type && pred(m));
        if (hit) { msgs.splice(msgs.indexOf(hit), 1); return hit; }
        await sleep(30);
      }
      return null;
    },
    close: () => { try { ws.close(); } catch { /* closed */ } },
  };
  ws.onmessage = (e) => msgs.push(JSON.parse(e.data));
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  c.send(first);
  return c;
}

async function pair(g, extra = {}) {
  const cr = await post(`/api/battle${prefix(g)}/create`, { nickname: 'P1', ...extra });
  const a = await client(cr.wsUrl, { type: 'create_room', nickname: 'P1' });
  const ja = await a.wait('room_joined');
  const jr = await post(`/api/battle${prefix(g)}/join`, { roomCode: cr.roomCode });
  check(`${g}: join API accepts a waiting room`, jr.success, JSON.stringify(jr));
  const b = await client(cr.wsUrl, { type: 'join', nickname: 'P1', roomCode: cr.roomCode }); // same nickname on purpose
  const jb = await b.wait('room_joined');
  check(`${g}: room_joined carries yourId`, ja?.yourId && jb?.yourId && ja.yourId !== jb.yourId);
  return { a, b, code: cr.roomCode, wsUrl: cr.wsUrl, aId: ja?.yourId, bId: jb?.yourId };
}

async function startMatch(a, b) {
  a.send({ type: 'ready' });
  b.send({ type: 'ready' });
  const sa = await a.wait('game_start', () => true, 6000);
  const sb = await b.wait('game_start', () => true, 6000);
  return sa && sb ? sa : null;
}

const enders = {
  // the 2nd player loses each time
  tetris: async (a, b) => { b.send({ type: 'game_over' }); },
  typing: async (a, b) => {
    a.send({ type: 'game_finished', finalWpm: 50, finalAccuracy: 100, finishTime: 1000 });
    b.send({ type: 'game_finished', finalWpm: 10, finalAccuracy: 90, finishTime: 5000 });
  },
  2048: async (a, b) => { a.send({ type: 'move_update', score: 100, maxTile: 16, moves: 5 }); b.send({ type: 'game_over', score: 4, maxTile: 4, moves: 2 }); a.send({ type: 'game_over', score: 100, maxTile: 16, moves: 5 }); },
  minesweeper: async (a, b) => { b.send({ type: 'lost' }); },
  othello: null, // played via moves below
  snake: async (a) => { a.send({ type: 'direction_change', direction: 'down' }); },
};

async function rematchRounds(g) {
  const { a, b, aId, bId } = await pair(g);
  const seeds = [];
  for (let r = 1; r <= 3; r++) {
    const st = await startMatch(a, b);
    check(`${g}: R${r} starts`, !!st);
    if (!st) break;
    if (st.seed !== undefined) seeds.push(st.seed);
    if (g === 'othello') {
      // resign by leaving is tested elsewhere; here play random legal moves to the end
      let last = { a: null, b: null };
      for (let i = 0; i < 80; i++) {
        const turn = (c) => c.msgs.filter((m) => m.type === 'move_made' || m.type === 'player_passed').pop();
        const mm = turn(a);
        const mb = turn(b);
        if (a.of('game_end').length) break;
        for (const [c, m, k] of [[a, mm, 'a'], [b, mb, 'b']]) {
          if (m && m.validMoves && m.validMoves.length && m !== last[k]) {
            last[k] = m;
            const mv = m.validMoves[0];
            c.send({ type: 'move', row: mv.row ?? mv[0], col: mv.col ?? mv[1] });
          }
        }
        await sleep(60);
      }
    } else {
      await enders[g](a, b);
    }
    const ea = await a.wait('game_end', () => true, g === 'snake' ? 8000 : 9000);
    const eb = await b.wait('game_end', () => true, 2000);
    check(`${g}: R${r} game_end reaches both`, !!(ea && eb), ea ? `winner=${ea.winner === aId ? 'A' : ea.winner === bId ? 'B' : JSON.stringify(ea.winner)} reason=${ea.reason || ''}` : '');
    if (g === 'tetris' || g === 'typing' || g === 'minesweeper') check(`${g}: R${r} right winner`, ea?.winner === aId);
    if (g === 'snake') check(`${g}: R${r} simultaneous wall crash is a draw`, ea?.reason === 'draw' && !ea?.winner, JSON.stringify({ r: ea?.reason, w: ea?.winner }));
    a.msgs.length = 0; b.msgs.length = 0;
  }
  if (g === 'minesweeper') check(`${g}: new board (seed) every match`, new Set(seeds).size === seeds.length, seeds.join(','));
  a.close(); b.close();
}

async function leaveMidGame(g) {
  const { a, b, aId } = await pair(g);
  const st = await startMatch(a, b);
  check(`${g}: match starts (leave test)`, !!st);
  await sleep(300);
  b.close();
  const ea = await a.wait('game_end', () => true, 5000);
  check(`${g}: opponent disconnect mid-game ends the match for the remaining player`, ea?.winner === aId, ea ? JSON.stringify({ reason: ea.reason }) : 'no game_end');
  a.close();
}

async function race2048() {
  // one player tops out, the other right after -> match ends; an immediate rematch must not be cut by the 5s timer
  const { a, b } = await pair('2048');
  await startMatch(a, b);
  b.send({ type: 'game_over', score: 4, maxTile: 4, moves: 2 });
  await sleep(200);
  a.send({ type: 'game_over', score: 8, maxTile: 8, moves: 3 });
  await a.wait('game_end');
  a.msgs.length = 0; b.msgs.length = 0;
  const st = await startMatch(a, b); // countdown 3s -> starts ~3.3s after the first game_over
  check('2048: immediate rematch starts', !!st);
  const early = await a.wait('game_end', () => true, 4000);
  check('2048: stale force-end timer does not end the next match', !early, early ? JSON.stringify({ reason: early.reason }) : '');
  a.close(); b.close();
}

async function othelloColors() {
  const { a, b, code, wsUrl } = await pair('othello');
  a.close(); // black leaves
  await sleep(300);
  const c = await client(wsUrl, { type: 'join', nickname: 'P3', roomCode: code });
  const jc = await c.wait('room_joined');
  const colors = (jc?.players || []).map((p) => p.color).sort().join(',');
  check('othello: newcomer after black left gets black (no white vs white)', colors === '1,2', colors);
  b.close(); c.close();
}

async function fullRoom() {
  const { a, b, code } = await pair('tetris');
  const jr = await post('/api/battle/join', { roomCode: code });
  check('tetris: 3rd join is refused', jr.error === 'Room is full', JSON.stringify(jr));
  a.close(); b.close();
}

(async () => {
  for (const g of ['tetris', 'typing', '2048', 'snake', 'minesweeper', 'othello']) await rematchRounds(g);
  for (const g of ['tetris', 'typing', '2048', 'snake', 'minesweeper', 'othello']) await leaveMidGame(g);
  await race2048();
  await othelloColors();
  await fullRoom();
  console.log(failed ? `[worker] ${failed} failure(s)` : '[worker] all passed');
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error('FATAL', e); process.exit(1); });
