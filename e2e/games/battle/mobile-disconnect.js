/* eslint-disable @typescript-eslint/no-require-imports */
// Two checks that run.js does not cover:
// 1. Tetris battle on a phone (390x844): the board fits the screen, the touch buttons play the game.
// 2. A dropped connection (context.setOffline): the cut-off player sees 「接続が切れました」 and can rejoin,
//    the other one sees 「相手の通信が不安定です」 and then wins.
// Usage: node mobile-disconnect.js [game]   (default tetris; needs a worker with socket.ts idle detection)
const L = require('./lib');
const { overflow } = require('../common');

(async () => {
  const game = process.argv[2] || 'tetris';
  const s = L.session(`battle-mobile-disconnect-${game}`);
  const browser = await L.launch();
  const A = await L.newPlayer(browser, game, 'QA_A' + L.tag(), s.errs, { mobile: true });
  const B = await L.newPlayer(browser, game, 'QA_B' + L.tag(), s.errs, { mobile: true });
  try {
    const code = await L.createRoom(A);
    await L.joinRoom(B, code);
    s.check('both in room', await L.bothInRoom(A, B));
    await L.readyBoth(A, B);

    if (game === 'tetris') {
      const area = B.locator('[data-testid=tetris-battle-mobile]');
      await area.waitFor({ timeout: 15000 }).catch(() => {});
      s.check('tetris: phone layout is used', (await area.count()) > 0);
      await L.sleep(4500); // countdown
      const fit = await B.evaluate(() => {
        const c = document.querySelector('[data-testid=tetris-battle-mobile] canvas');
        const r = c.getBoundingClientRect();
        const ctr = document.querySelector('[data-testid=tetris-battle-controls]').getBoundingClientRect();
        return { w: r.width, h: r.height, bottom: r.bottom, ctrTop: ctr.top, ctrBottom: ctr.bottom, vh: innerHeight };
      });
      s.check('tetris: board is large enough (>= 200px wide)', fit.w >= 200, JSON.stringify(fit));
      s.check('tetris: board and controls fit the screen', fit.bottom <= fit.ctrTop + 1 && fit.ctrBottom <= fit.vh + 1, JSON.stringify(fit));
      const o = await overflow(B);
      s.check('tetris: no horizontal overflow', o.ok, o.offenders.slice(0, 2).join(' | '));
      const before = await B.evaluate(() => document.querySelector('[data-testid=tetris-battle-mobile] canvas').toDataURL());
      await B.getByRole('button', { name: '左へ移動' }).click();
      await B.getByRole('button', { name: '回転' }).click();
      await B.getByRole('button', { name: 'ハードドロップ' }).click();
      await L.sleep(300);
      const after = await B.evaluate(() => document.querySelector('[data-testid=tetris-battle-mobile] canvas').toDataURL());
      s.check('tetris: touch buttons move and drop the piece', before !== after);
      await L.shot(B, `battle-${game}-mobile-play`);
    } else {
      await L.sleep(4500);
    }

    // Drop B's network in the middle of the match
    await B.context().setOffline(true);
    const t0 = Date.now();
    const unstable = await L.waitText(A, /相手の通信が不安定です/, 20000);
    s.check('opponent sees 「相手の通信が不安定です」', !!unstable, `${Math.round((Date.now() - t0) / 1000)}s`);
    const lost = await L.waitText(B, /接続が切れました/, 25000);
    s.check('cut-off player sees 「接続が切れました」', !!lost, `${Math.round((Date.now() - t0) / 1000)}s`);
    await L.shot(B, `battle-${game}-connection-lost`);
    const res = await L.waitResult(A, 40000);
    s.check('remaining player wins after the drop', res === 'win', `${res} after ${Math.round((Date.now() - t0) / 1000)}s`);

    // Back online: retry rejoins the same room, no stale match screen
    await B.context().setOffline(false);
    await L.clickBtn(B, /もう一度接続/);
    await L.rematch(A).catch(() => {});
    s.check('retry puts both back in the room', await L.bothInRoom(A, B, 20000));
    const bt = await L.text(B);
    s.check('no stale match screen after reconnect', !/接続が切れました/.test(bt) && /準備/.test(bt));
  } catch (e) {
    s.check('no exception', false, e.message.split('\n')[0]);
  }
  await browser.close();
  s.report();
})();
