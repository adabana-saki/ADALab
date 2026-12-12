/* eslint-disable @typescript-eslint/no-require-imports */
// Two checks that run.js does not cover:
// 1. Tetris battle on a phone (390x844): the board fits the screen, the touch buttons play the game.
// 2. A dropped connection (context.setOffline): the cut-off player sees 「接続が切れました」 and can rejoin,
//    the other one sees 「相手の通信が不安定です」 and then wins.
// Usage: node mobile-disconnect.js [game] [device]
//   game: default tetris; needs a worker with socket.ts idle detection
//   device: phone (390x844, default) | ipad (820x1180 touch) | landscape (phone turned sideways, 844x390)
const L = require('./lib');
const { overflow } = require('../common');

(async () => {
  const game = process.argv[2] || 'tetris';
  const device = process.argv[3] || 'phone';
  const touch = { isMobile: true, hasTouch: true, deviceScaleFactor: 2 };
  const contexts = {
    phone: undefined,
    ipad: { viewport: { width: 820, height: 1180 }, ...touch, locale: 'ja-JP' },
    landscape: { viewport: { width: 844, height: 390 }, ...touch, deviceScaleFactor: 3, locale: 'ja-JP' },
  };
  const s = L.session(`battle-mobile-disconnect-${game}${device === 'phone' ? '' : '-' + device}`);
  const browser = await L.launch();
  const opts = { mobile: true, context: contexts[device] };
  const A = await L.newPlayer(browser, game, 'QA_A' + L.tag(), s.errs, opts);
  const B = await L.newPlayer(browser, game, 'QA_B' + L.tag(), s.errs, opts);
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
        const c = document.querySelector('[data-testid=tetris-battle-board]');
        const r = c.getBoundingClientRect();
        const ctr = document.querySelector('[data-testid=tetris-battle-controls]').getBoundingClientRect();
        const btns = [...document.querySelectorAll('[data-testid=tetris-battle-mobile] button[aria-label]')].map((b) => {
          const q = b.getBoundingClientRect();
          return { l: b.getAttribute('aria-label'), x: q.left, y: q.top, r: q.right, b: q.bottom };
        });
        return {
          w: r.width, h: r.height, top: r.top, bottom: r.bottom, left: r.left, right: r.right,
          ctrTop: ctr.top, ctrBottom: ctr.bottom, vw: innerWidth, vh: innerHeight,
          px: c.width, dpr: devicePixelRatio, btns,
        };
      });
      const { btns, ...info } = fit;
      const minW = device === 'landscape' ? 150 : device === 'ipad' ? 300 : 200;
      s.check(`tetris: board is large enough (>= ${minW}px wide)`, fit.w >= minW, JSON.stringify(info));
      s.check('tetris: board fits the screen', fit.top >= 0 && fit.bottom <= fit.vh + 1 && fit.left >= 0 && fit.right <= fit.vw + 1, JSON.stringify(info));
      if (device === 'landscape') {
        // 横向き: 操作ボタンは盤面の左右にあり、盤面に重ならない
        const overlap = btns.filter((q) => q.r > fit.left && q.x < fit.right && q.b > fit.top && q.y < fit.bottom);
        s.check('tetris: controls sit at both sides of the board', overlap.length === 0 && btns.some((q) => q.r <= fit.left) && btns.some((q) => q.x >= fit.right), JSON.stringify(overlap));
        s.check('tetris: all buttons on screen', btns.every((q) => q.y >= 0 && q.b <= fit.vh + 1), '');
      } else {
        s.check('tetris: board and controls fit the screen', fit.bottom <= fit.ctrTop + 1 && fit.ctrBottom <= fit.vh + 1, JSON.stringify(info));
      }
      s.check('tetris: board is drawn at device pixel ratio', fit.px >= (fit.w - 4) * fit.dpr * 0.95, `canvas ${fit.px}px for ${fit.w}css @${fit.dpr}x`);
      const labels = btns.map((q) => q.l);
      s.check('tetris: has both rotate buttons', labels.includes('回転') && labels.includes('左回転'), labels.join(','));
      const o = await overflow(B);
      s.check('tetris: no horizontal overflow', o.ok, o.offenders.slice(0, 2).join(' | '));
      const before = await B.evaluate(() => document.querySelector('[data-testid=tetris-battle-board]').toDataURL());
      await B.getByRole('button', { name: '左へ移動' }).click();
      await B.getByRole('button', { name: '回転', exact: true }).click();
      await B.getByRole('button', { name: '左回転', exact: true }).click();
      await B.getByRole('button', { name: 'ハードドロップ' }).click();
      await L.sleep(300);
      const after = await B.evaluate(() => document.querySelector('[data-testid=tetris-battle-board]').toDataURL());
      s.check('tetris: touch buttons move and drop the piece', before !== after);
      // 盤面を横にドラッグすると、指を離す前からピースが動く
      const box = await B.locator('[data-testid=tetris-battle-board]').first().boundingBox();
      const cdp = await B.context().newCDPSession(B);
      const pt = (x, y) => [{ x, y, id: 1 }];
      const sx = box.x + box.width / 2, sy = box.y + box.height * 0.3;
      // 色の付いたマス（落下中のピースとゴースト）の横方向の重心。落下では変わらず、左右移動でだけ変わる
      const cx = () => B.evaluate(() => {
        const c = document.querySelector('[data-testid=tetris-battle-board]');
        const d = c.getContext('2d').getImageData(0, 0, c.width, Math.floor(c.height * 0.6)).data;
        let sum = 0, n = 0;
        for (let i = 0; i < d.length; i += 16) {
          const r = d[i], g = d[i + 1], b = d[i + 2];
          if (Math.max(r, g, b) - Math.min(r, g, b) > 60) { sum += (i / 4) % c.width; n++; }
        }
        return n ? sum / n / c.width : -1;
      });
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt(sx, sy) });
      const d0 = await cx();
      for (let i = 1; i <= 6; i++) {
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pt(sx + (box.width / 10) * i * 0.5, sy) });
        await L.sleep(30);
      }
      await L.sleep(150);
      const d1 = await cx();
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      s.check('tetris: dragging moves the piece before release', d0 >= 0 && d1 > d0 + 0.05, `x ${d0.toFixed(2)} -> ${d1.toFixed(2)}`);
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
