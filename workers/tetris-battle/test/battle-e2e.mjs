// 対戦サーバーの通し確認（2人分の偽の接続で、部屋の作成から決着までを動かす）
// 使い方: npx wrangler dev --port 8787 を起動してから  node test/battle-e2e.mjs http://localhost:8787
const BASE = process.argv[2] || 'http://localhost:8787';
const WS = BASE.replace(/^http/, 'ws');
let failed = 0;
const ok = (cond, label) => { console.log(`${cond ? '✓' : '✗'} ${label}`); if (!cond) failed++; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function client(path) {
  const ws = new WebSocket(WS + path);
  const inbox = [];
  const waiters = [];
  ws.addEventListener('message', (e) => {
    const m = JSON.parse(e.data);
    const i = waiters.findIndex((w) => w.pred(m));
    if (i >= 0) waiters.splice(i, 1)[0].resolve(m);
    else inbox.push(m);
  });
  const opened = new Promise((r) => ws.addEventListener('open', r));
  return {
    ws, opened, inbox,
    send: (m) => ws.send(JSON.stringify(m)),
    wait(type, pred = () => true, ms = 6000) {
      const p = (m) => m.type === type && pred(m);
      const i = inbox.findIndex(p);
      if (i >= 0) return Promise.resolve(inbox.splice(i, 1)[0]);
      return new Promise((resolve, reject) => {
        const w = { pred: p, resolve };
        waiters.push(w);
        setTimeout(() => { const k = waiters.indexOf(w); if (k >= 0) { waiters.splice(k, 1); reject(new Error(`timeout waiting ${type}`)); } }, ms);
      });
    },
  };
}
const post = async (path, body) => (await fetch(BASE + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })).json();
const grid = (v) => Array.from({ length: 7 }, (_, r) => Array.from({ length: 5 }, (_, c) => (r === 6 && c === 0 ? v : 0)));

async function main() {
  // 1. 部屋を作って、コードで参加する
  const created = await post('/api/battle/2048-tetris/create', { nickname: 'A' });
  ok(created.success && /^\/ws\/2048-tetris\//.test(created.wsUrl), '部屋を作れる');
  const a = client(created.wsUrl); await a.opened; a.send({ type: 'create_room', nickname: 'あだ' });
  const aj = await a.wait('room_joined');
  ok(aj.roomCode === created.roomCode && aj.settings.timeLimit === 120, '作った人が部屋に入る');

  const joined = await post('/api/battle/2048-tetris/join', { roomCode: created.roomCode.toLowerCase() });
  ok(joined.success, 'コード（小文字でも）で参加できる');
  const b = client(joined.wsUrl); await b.opened; b.send({ type: 'join', nickname: 'Bさん\u0007', roomCode: created.roomCode });
  const bj = await b.wait('room_joined');
  ok(bj.players.length === 2 && bj.players[1].nickname === 'Bさん', '2人目が入り、名前の制御文字は消える');
  await a.wait('player_joined');

  const full = await post('/api/battle/2048-tetris/join', { roomCode: created.roomCode });
  ok(full.error === 'Room is full', '3人目は満員で断られる');

  // 2. 準備 → カウントダウン → 同じタネで開始
  a.send({ type: 'ready' }); b.send({ type: 'ready' });
  await a.wait('countdown');
  const [sa, sb] = await Promise.all([a.wait('game_start'), b.wait('game_start')]);
  ok(sa.seed === sb.seed && sa.cols === 5 && sa.rows === 7, '2人に同じタネで開始する');

  // 3. 盤面の中継（相手の画面をリアルタイムに見る）
  a.send({ type: 'state', grid: grid(8), falling: { col: 2, y: 1.5, value: 4 }, next: 2, score: 40, chain: 1 });
  const os = await b.wait('opponent_state');
  ok(os.grid[6][0] === 8 && os.falling.col === 2 && os.score === 40, '自分の盤面が相手にそのまま届く');
  a.send({ type: 'attack', stones: 3 });
  const st = await b.wait('garbage');
  ok(st.cols.length === 3 && st.cols.every((c) => c >= 0 && c < 5), '石が相手に届く（列はサーバーが決める）');
  a.send({ type: 'state', grid: grid(7), score: 50 });
  a.send({ type: 'state', grid: [[1]], score: 60 });
  await sleep(300);
  ok(!b.inbox.some((m) => m.type === 'opponent_state'), '壊れた盤面（2の累乗でない・形が違う）は中継しない');

  // 4. 片方が積み上がって、もう片方が上回っていればその場で決着
  b.send({ type: 'state', grid: grid(64), score: 500, chain: 2 });
  await a.wait('opponent_state');
  a.send({ type: 'topped_out', score: 40 });
  const end1 = await b.wait('game_end');
  ok(end1.reason === 'decided' && end1.winnerNickname === 'Bさん' && end1.results[0].maxTile === 64, '積み上がった時点で上回っていれば勝負が決まる');
  await a.wait('game_end');

  // 5. 先に積み上がった人を、残った人が追い抜いたらその場で決着
  a.send({ type: 'ready' }); b.send({ type: 'ready' });
  await a.wait('game_start', () => true, 8000); await b.wait('game_start', () => true, 8000);
  a.send({ type: 'state', grid: grid(4), score: 100 });
  a.send({ type: 'topped_out', score: 100 });
  await b.wait('player_finished');
  b.send({ type: 'state', grid: grid(2), score: 50 });
  await sleep(300);
  ok(!a.inbox.some((m) => m.type === 'game_end'), 'まだ下回っている間は続く');
  b.send({ type: 'state', grid: grid(8), score: 150 });
  const end3 = await a.wait('game_end');
  ok(end3.reason === 'decided' && end3.winnerNickname === 'Bさん', '追い抜いた時点で決着');
  await b.wait('game_end');

  // 6. 再戦し、途中で相手が抜けたら残った方の勝ち
  a.send({ type: 'ready' }); b.send({ type: 'ready' });
  await a.wait('game_start', () => true, 8000);
  b.send({ type: 'leave' });
  const end2 = await a.wait('game_end');
  ok(end2.reason === 'opponent_quit' && end2.winnerNickname === 'あだ', '途中で抜けたら残った方の勝ち');
  a.ws.close();

  // タイピングテトリス: 盤面と単語の中継、おじゃまライン、積み上がりで決着
  {
    const tf = (v) => Array.from({ length: 20 }, (_, r) => Array.from({ length: 10 }, (_, c) => (r === 19 && c < 9 ? v : 0)));
    const c = await post('/api/battle/typing-tetris/create', { nickname: 'T1' });
    const t1 = client(c.wsUrl); await t1.opened; t1.send({ type: 'create_room', nickname: 'T1' }); await t1.wait('room_joined');
    const t2 = client((await post('/api/battle/typing-tetris/join', { roomCode: c.roomCode })).wsUrl); await t2.opened;
    t2.send({ type: 'join', nickname: 'T2', roomCode: c.roomCode }); const tj = await t2.wait('room_joined');
    ok(tj.settings.timeLimit === 180, 'タイピングテトリス: 3分の部屋に入れる');
    t1.send({ type: 'ready' }); t2.send({ type: 'ready' });
    const [g1, g2] = await Promise.all([t1.wait('game_start'), t2.wait('game_start')]);
    ok(g1.seed === g2.seed && g1.lang === 'ja', 'タイピングテトリス: 同じタネ・日本語で開始');
    t1.send({ type: 'state', field: tf(3), word: 'さくら<b>', typed: 2, score: 120, lines: 2, words: 3, locked: true });
    const os = await t2.wait('opponent_state');
    ok(os.field[19][0] === 3 && os.word === 'さくらb' && os.typed === 2, 'タイピングテトリス: 盤面と入力中の単語が相手に届く（タグは消える）');
    t1.send({ type: 'state', field: tf(9), score: 130 });
    t1.send({ type: 'attack', lines: 2 });
    const gb = await t2.wait('garbage');
    ok(gb.lines === 2 && gb.hole >= 0 && gb.hole < 10, 'タイピングテトリス: おじゃまラインが相手に届く（穴はサーバーが決める）');
    t1.send({ type: 'attack', lines: 3 });
    await sleep(200);
    ok(!t2.inbox.some((m) => m.type === 'garbage'), 'タイピングテトリス: おじゃまの連打は間引く');
    t2.send({ type: 'topped_out', score: 50 });
    const te = await t1.wait('game_end');
    ok(te.reason === 'decided' && te.winnerNickname === 'T1' && te.results[0].sent === 2, 'タイピングテトリス: 相手が積み上がり、上回っていれば決着');
    t1.ws.close(); t2.ws.close();
  }

  // テトリス: 積まれ終わったおじゃまは、次の攻撃を打ち消さない
  {
    const c = await post('/api/battle/create', { nickname: 'N1' });
    const n1 = client(c.wsUrl); await n1.opened; n1.send({ type: 'create_room', nickname: 'N1' }); await n1.wait('room_joined');
    const n2 = client((await post('/api/battle/join', { roomCode: c.roomCode, nickname: 'N2' })).wsUrl); await n2.opened;
    n2.send({ type: 'join', nickname: 'N2', roomCode: c.roomCode }); await n2.wait('room_joined');
    n1.send({ type: 'ready' }); n2.send({ type: 'ready' });
    await Promise.all([n1.wait('game_start', () => true, 8000), n2.wait('game_start', () => true, 8000)]);
    n1.send({ type: 'attack', attackType: 'tetris', combo: 1, b2b: false });
    ok((await n2.wait('receive_garbage')).lines === 4, 'テトリス: 4ライン消しで4段届く');
    n2.send({ type: 'attack', attackType: 'triple', combo: 1, b2b: false });
    await sleep(200);
    ok(!n1.inbox.some((m) => m.type === 'receive_garbage'), 'テトリス: まだ積まれていない分は、消した分だけ打ち消す');
    n2.send({ type: 'receive_garbage_done', lines: 2 });
    n2.send({ type: 'attack', attackType: 'double', combo: 1, b2b: false });
    ok((await n1.wait('receive_garbage')).lines === 1, 'テトリス: 積まれた後の攻撃は、そのまま届く');
    n2.send({ type: 'game_over' });
    ok((await n1.wait('game_end')).winnerNickname === 'N1', 'テトリス: 相手が積み上がったら勝ち');
    n1.ws.close(); n2.ws.close();
  }

  // タイピング: 正しく打てた単語が多い方の勝ち（途中で打ち切られた人の時間が短くても、でたらめに飛ばしても勝てない）
  {
    const c = await post('/api/battle/typing/create', { nickname: 'K1' });
    const k1 = client(c.wsUrl); await k1.opened; k1.send({ type: 'create_room', nickname: 'K1', settings: { wordCount: 10 } }); await k1.wait('room_joined');
    const k2 = client((await post('/api/battle/typing/join', { roomCode: c.roomCode, nickname: 'K2' })).wsUrl); await k2.opened;
    k2.send({ type: 'join', nickname: 'K2', roomCode: c.roomCode }); await k2.wait('room_joined');
    k1.send({ type: 'ready' }); k2.send({ type: 'ready' });
    await Promise.all([k1.wait('game_start', () => true, 8000), k2.wait('game_start', () => true, 8000)]);
    const word = (i, correct) => ({ type: 'word_complete', wordIndex: i, correct, wpm: 60, accuracy: 100, correctChars: 5, totalChars: 5 });
    for (let i = 0; i < 10; i++) k1.send(word(i, true));
    k1.send({ type: 'game_finished', finalWpm: 60, finalAccuracy: 100, finishTime: 30000 });
    k2.send(word(0, true));
    for (let i = 1; i < 10; i++) k2.send(word(i, false));
    k2.send({ type: 'game_finished', finalWpm: 60, finalAccuracy: 100, finishTime: 5000 });
    ok((await k1.wait('game_end')).winnerNickname === 'K1', 'タイピング: 正しく打てた単語が多い方の勝ち');
    k1.ws.close(); k2.ws.close();
  }

  // スネーク・2048・マインスイーパーを、部屋を作って2人で始める
  const duel = async (game, settings) => {
    const c = await post(`/api/battle/${game}/create`, { nickname: 'D1' });
    const a = client(c.wsUrl); await a.opened; a.send({ type: 'create_room', nickname: 'D1', settings }); await a.wait('room_joined');
    const b = client((await post(`/api/battle/${game}/join`, { roomCode: c.roomCode, nickname: 'D2' })).wsUrl); await b.opened;
    b.send({ type: 'join', nickname: 'D2', roomCode: c.roomCode }); await b.wait('room_joined');
    a.send({ type: 'ready' }); b.send({ type: 'ready' });
    const starts = await Promise.all([a.wait('game_start', () => true, 8000), b.wait('game_start', () => true, 8000)]);
    return { a, b, start: starts[0], close: () => { a.ws.close(); b.ws.close(); } };
  };
  {
    const { a, b, close } = await duel('snake', { gridSize: 30 });
    // 右へ進んでいるヘビに、間を空けずに「上」「左」を送る。どちらも効いて、上がってから左へ曲がる
    a.send({ type: 'direction_change', direction: 'up' }); a.send({ type: 'direction_change', direction: 'left' });
    const seen = [];
    for (let i = 0; i < 4; i++) seen.push((await a.wait('game_state')).players.find((p) => p.nickname === 'D1').direction);
    ok(seen.includes('up') && seen.at(-1) === 'left', 'スネーク: すばやい2回の曲がりが両方効く');
    ok((await b.wait('game_end', () => true, 9000)).winnerNickname === 'D2', 'スネーク: 壁に当たった方の負け');
    close();
  }
  {
    const { a, b, close } = await duel('2048');
    for (const p of [a, b]) p.send({ type: 'game_over', score: 676, maxTile: 64, moves: 80 });
    const end = await a.wait('game_end', () => true, 8000);
    ok(end.reason === 'draw' && end.winner === '', '2048: 点数も最大タイルも同じなら引き分け');
    close();
  }
  {
    const { a, b, close } = await duel('minesweeper');
    b.send({ type: 'finished', time: 42 });
    const end = await a.wait('game_end');
    ok(end.winnerNickname === 'D2' && end.results.find((r) => r.nickname === 'D2').status === 'won', 'マインスイーパー: 先にクリアした時点で決着する');
    close();
  }

  // 7. クイックマッチ
  const q1 = await post('/api/battle/2048-tetris/queue', { nickname: 'Q1', playerId: 'p-' + Date.now() + '-1' });
  const q2 = await post('/api/battle/2048-tetris/queue', { nickname: 'Q2', playerId: 'p-' + Date.now() + '-2' });
  const matched = q2.matched ? q2 : q1;
  ok(matched.matched && /^\/ws\/2048-tetris\//.test(matched.wsUrl), 'クイックマッチで同じ部屋に入る');

  // マインスイーパー: クイックマッチで、選んだ難しさどうしが組まれ、その広さの部屋になる
  {
    const q = (id, difficulty) => post('/api/battle/minesweeper/queue', { nickname: id, playerId: `${id}-${Date.now()}`, settings: { difficulty } });
    await q('mA', 'expert');
    ok(!(await q('mB', 'intermediate')).matched, 'マインスイーパー: 難しさが違う人とは組まない');
    const m = await q('mC', 'intermediate');
    const mc = client(m.wsUrl); await mc.opened; mc.send({ type: 'join', nickname: 'mC' });
    ok((await mc.wait('room_joined')).settings.difficulty === 'intermediate', 'マインスイーパー: 選んだ難しさの部屋に入る');
    mc.ws.close();
  }

  // 8. 既存の対戦（2048）が今までどおり動く
  const old = await post('/api/battle/2048/create', { nickname: 'old' });
  const o = client(old.wsUrl); await o.opened; o.send({ type: 'create_room', nickname: 'old' });
  const oj = await o.wait('room_joined');
  ok(oj.settings.targetTile === 2048, '既存の 2048 対戦も今までどおり部屋を作れる');
  o.ws.close();

  console.log(failed ? `\n${failed} 件失敗` : '\nすべて通過');
  process.exit(failed ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(1); });
