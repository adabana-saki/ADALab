/* eslint-disable @typescript-eslint/no-require-imports */
// End-to-end online battle test for one game, with real users in separate browser contexts.
// Usage: node e2e/games/battle/run.js <tetris|2048|snake|typing|minesweeper|othello>
// Env: BASE (site), ROUNDS (default 3), JOIN_DELAY ms before the 2nd player joins (default 12000),
//      SKIP (comma list of: invalid,third,leave,reload,quick).
const L = require('./lib');
const drivers = require('./drivers');
const { overflow } = require('../common');

const game = process.argv[2];
const D = drivers[game];
if (!D) { console.error('unknown game', game); process.exit(2); }
const ROUNDS = +(process.env.ROUNDS || 3);
const JOIN_DELAY = +(process.env.JOIN_DELAY ?? 12000);
const SKIP = new Set((process.env.SKIP || '').split(',').filter(Boolean));

(async () => {
  const s = L.session(`battle-${game}`);
  const { check } = s;
  const browser = await L.launch();
  const t0 = Date.now();
  const log = (...a) => console.log(`  [${((Date.now() - t0) / 1000).toFixed(1)}s]`, ...a);

  const id = L.tag();
  const A = await L.newPlayer(browser, game, `QA_A${id}`, s.errs);
  const B = await L.newPlayer(browser, game, `QA_B${id}`, s.errs);

  // --- invalid code
  if (!SKIP.has('invalid')) {
    await L.joinRoom(B, 'ZZZZZ9');
    const t = await L.waitText(B, /not found|見つかりません|存在しません|エラー|失敗|Room/i, 8000);
    check('invalid code shows an error', !!t, t ? '' : (await L.text(B)).slice(0, 200));
    await B.reload({ waitUntil: 'domcontentloaded' });
    await L.fillName(B);
  }

  // --- create + join (joiner is slow on purpose: idle room must survive)
  const code = await L.createRoom(A);
  check('room created with a code', !!code, code || '');
  log('code', code, `joining after ${JOIN_DELAY}ms`);
  await L.sleep(JOIN_DELAY);
  await L.joinRoom(B, code);
  check(`join by code after ${JOIN_DELAY / 1000}s idle`, await L.bothInRoom(A, B), (await L.text(B)).slice(0, 160).replace(/\s+/g, ' '));

  // --- a third user cannot join a full room
  if (!SKIP.has('third')) {
    const C = await L.newPlayer(browser, game, `QA_C${id}`, s.errs);
    await L.joinRoom(C, code);
    const t = await L.waitText(C, /full|満員|いっぱい|エラー|失敗/i, 8000);
    check('3rd user is refused (room full)', !!t && !/\(3\/2\)/.test(await L.text(A)), t ? '' : (await L.text(C)).slice(0, 160).replace(/\s+/g, ' '));
    await C.context().close();
  }

  // --- consecutive matches
  for (let r = 1; r <= ROUNDS; r++) {
    const [W, Lo] = r % 2 ? [A, B] : [B, A];
    if (r === 2) await Promise.all([L.ready(A), L.ready(B)]); // simultaneous ready
    else await L.readyBoth(A, B);
    // Watch both at once: an idle snake match is over (draw) about 2.5 s after the start.
    const [pa, pb] = await Promise.all([L.waitText(A, D.playing, 15000), L.waitText(B, D.playing, 15000)]);
    check(`R${r} match starts for both`, !!(pa && pb));
    if (!(pa && pb)) { await L.shot(A, `${game}-R${r}-nostart-A`); await L.shot(B, `${game}-R${r}-nostart-B`); break; }
    check(`R${r} fresh state (scores/boards reset)`, D.fresh(pa) && D.fresh(pb), D.fresh(pa) ? '' : pa.slice(0, 200).replace(/\s+/g, ' '));
    const res = await D.play(W, Lo);
    check(`R${r} opponent view updates`, res.sync);
    const rw = await L.waitResult(W, 30000);
    const rl = await L.waitResult(Lo, 30000);
    log(`R${r} result W=${rw} L=${rl}`);
    const consistent = (rw === 'win' && rl === 'lose') || (rw === 'lose' && rl === 'win') || (rw === 'draw' && rl === 'draw');
    check(`R${r} match ends for both with consistent result`, consistent, `W=${rw} L=${rl}`);
    if (D.deterministic) check(`R${r} expected winner`, rw === 'win', `W=${rw}`);
    await L.shot(W, `${game}-R${r}-result-W`);
    await L.shot(Lo, `${game}-R${r}-result-L`);
    if (!consistent) break;
    if (r === ROUNDS) break;
    if (r % 2) {
      // A goes back to the room first; B still looks at the result
      await L.rematch(A);
      await L.waitText(A, /\(\d\/2\)/, 8000);
      const t = await L.text(A);
      const m = t.match(new RegExp(B.qaName + '[\\s\\S]{0,20}?(準備完了|待機中)'));
      check(`R${r} after rematch, opponent shown as not ready (no stale flag)`, m && m[1] === '待機中', m ? m[0].replace(/\s+/g, ' ') : 'opponent row not found');
      await L.sleep(1500);
      await L.rematch(B);
    } else {
      await Promise.all([L.rematch(A), L.rematch(B)]); // simultaneous rematch
    }
    check(`R${r} both back in room after rematch`, await L.bothInRoom(A, B, 10000));
  }

  // --- one player leaves at the rematch prompt, then comes back with the code
  if (!SKIP.has('leave')) {
    await L.clickBtn(B, /ロビーに戻る/);
    await L.sleep(1000);
    await L.rematch(A);
    const t = await L.waitText(A, /\(1\/2\)/, 8000);
    check('opponent left at result: other side waits alone (1/2), not stuck', !!t, (await L.text(A)).slice(0, 160).replace(/\s+/g, ' '));
    await L.fillName(B);
    await L.joinRoom(B, code);
    check('left player can rejoin the same room', await L.bothInRoom(A, B));

    // --- reload mid-match: the remaining player wins
    if (!SKIP.has('reload')) {
      await L.readyBoth(A, B);
      const started = (await Promise.all([L.waitText(A, D.playing, 15000), L.waitText(B, D.playing, 15000)])).every(Boolean);
      check('match after rejoin starts', !!started);
      if (D.keepAlive) await D.keepAlive(A);
      await L.sleep(1500);
      await B.reload({ waitUntil: 'domcontentloaded' });
      const ra = await L.waitResult(A, 15000);
      check('reload mid-match: remaining player gets WIN', ra === 'win', `A=${ra}`);
      await L.shot(A, `${game}-reload-remaining`);
      const back = await B.getByPlaceholder('名前を入力...').isVisible().catch(() => false);
      check('reloaded player is back at the lobby menu', back);
      if (ra) {
        await L.rematch(A);
        check('after opponent reload, rematch leads to waiting room (1/2)', !!(await L.waitText(A, /\(1\/2\)/, 8000)));
      }
    }
  }
  await A.context().close();
  await B.context().close();

  // --- quick match on mobile 390x844
  if (!SKIP.has('quick')) {
    const qa = await L.newPlayer(browser, game, `QA_M${id}`, s.errs, { mobile: true });
    const qb = await L.newPlayer(browser, game, `QA_N${id}`, s.errs, { mobile: true });
    await L.quickMatch(qa);
    await L.sleep(1500);
    await L.quickMatch(qb);
    const ok = await L.bothInRoom(qa, qb, 20000);
    check('quick match pairs two users', ok, ok ? '' : (await L.text(qa)).slice(0, 160).replace(/\s+/g, ' '));
    if (ok) {
      await L.readyBoth(qa, qb);
      const [pa, pb] = await Promise.all([L.waitText(qa, D.playing, 15000), L.waitText(qb, D.playing, 15000)]);
      check('quick match starts (mobile)', !!(pa && pb));
      await L.sleep(500);
      const ov = await overflow(qa);
      check('mobile 390x844 battle has no horizontal overflow', ov.ok, ov.offenders.slice(0, 3).join(' '));
      await L.shot(qa, `${game}-mobile-playing`);
      if (pa && pb) {
        await D.play(qa, qb);
        const r1 = await L.waitResult(qa, 30000);
        const r2 = await L.waitResult(qb, 30000);
        check('quick match ends with consistent result', (r1 === 'win' && r2 === 'lose') || (r1 === 'lose' && r2 === 'win') || (r1 === 'draw' && r2 === 'draw'), `${r1}/${r2}`);
        await L.shot(qa, `${game}-mobile-result`);
      }
    }
    await L.clickBtn(qa, /ロビーに戻る|退出/).catch(() => {});
    await L.clickBtn(qb, /ロビーに戻る|退出/).catch(() => {});
  }

  log('done');
  s.report(s.errs);
  await browser.close();
})().catch((e) => { console.error('FATAL', e); process.exit(1); });
