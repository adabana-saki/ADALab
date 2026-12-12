/* eslint-disable @typescript-eslint/no-require-imports */
// Minesweeper: first click is safe, chord on a satisfied number opens neighbours, long-press flags
// without opening, flag mode, mobile board fits / scrolls inside its own container.
const { chromium, BASE, attach, shot, overflow, checker, DESKTOP, MOBILE, SMALL, findHookSrc } = require('./common');
const P = `s => s && s.board && 'isFirstClick' in s`;

const state = async (pg) => {
  await pg.evaluate(findHookSrc(P));
  return pg.evaluate(() => {
    const s = window.__qa.h.memoizedState;
    return { status: s.gameStatus, w: s.width, h: s.height, flags: s.flagCount, revealed: s.revealedCount,
      board: s.board.map((r) => r.map((c) => (c.isMine ? '*' : c.isRevealed ? String(c.adjacentMines) : c.isFlagged ? 'F' : '.')).join('')) };
  });
};

(async () => {
  const { check, report } = checker('minesweeper');
  const errs = [];
  const b = await chromium.launch();
  const page = await (await b.newContext(DESKTOP)).newPage();
  attach(page, 'ms', errs);
  await page.goto(BASE + '/games/minesweeper', { waitUntil: 'networkidle' });
  const cells = () => page.locator('[data-board-cell]');

  // 1. First click is always safe
  let safe = true;
  for (const idx of [0, 8, 40, 72, 80]) {
    await page.locator('button', { hasText: 'リセット' }).first().click();
    await page.waitForTimeout(80);
    await cells().nth(idx).click();
    await page.waitForTimeout(120);
    if ((await state(page)).status === 'lost') safe = false;
  }
  check('first click is always safe', safe);

  // 2. Chord: flag all mines around a number, click the number -> hidden neighbours open
  const s = await state(page);
  let chorded = null;
  for (let y = 0; y < s.h && !chorded; y++) for (let x = 0; x < s.w && !chorded; x++) {
    if (!/[1-8]/.test(s.board[y][x])) continue;
    const nb = [];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const nx = x + dx, ny = y + dy;
      if ((dx || dy) && nx >= 0 && ny >= 0 && nx < s.w && ny < s.h) nb.push([nx, ny]);
    }
    const mines = nb.filter(([a, c]) => s.board[c][a] === '*');
    const hidden = nb.filter(([a, c]) => s.board[c][a] === '.');
    if (!mines.length || !hidden.length) continue;
    for (const [a, c] of mines) await cells().nth(c * s.w + a).click({ button: 'right' });
    const before = (await state(page)).revealed;
    await cells().nth(y * s.w + x).click();
    await page.waitForTimeout(200);
    const after = await state(page);
    chorded = { before, after: after.revealed, status: after.status };
  }
  check('chord opens the remaining neighbours', chorded && chorded.after > chorded.before && chorded.status !== 'lost', JSON.stringify(chorded));
  await shot(page, 'ms-desktop');

  // 3. Mobile
  for (const [name, opts] of [['mobile', MOBILE], ['small', SMALL]]) {
    const mctx = await b.newContext(opts);
    const m = await mctx.newPage();
    attach(m, `ms-${name}`, errs);
    await m.goto(BASE + '/games/minesweeper', { waitUntil: 'networkidle' });
    const mc = () => m.locator('[data-board-cell]');
    await mc().nth(40).tap();
    await m.waitForTimeout(200);
    const ms = await state(m);
    let target = -1;
    for (let i = 0; i < 81 && target < 0; i++) if ('.*'.includes(ms.board[Math.floor(i / 9)][i % 9])) target = i;
    const bb = await mc().nth(target).boundingBox();
    const cdp = await mctx.newCDPSession(m);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: bb.x + bb.width / 2, y: bb.y + bb.height / 2 }] });
    await m.waitForTimeout(700);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await m.waitForTimeout(300);
    const lp = await state(m);
    check(`${name}: long-press flags without opening`, lp.flags === 1 && lp.status !== 'lost' && lp.revealed === ms.revealed, `flags=${lp.flags} status=${lp.status}`);
    await m.locator('button', { hasText: 'タップで開く' }).first().tap();
    check(`${name}: flag-mode toggle`, await m.locator('button', { hasText: 'タップで旗を立てる' }).first().isVisible());
    await m.locator('button', { hasText: 'タップで旗を立てる' }).first().tap();
    await shot(m, `ms-${name}-beginner`);
    for (const d of ['中級', '上級']) {
      await m.locator('button', { hasText: d }).first().tap();
      await m.waitForTimeout(300);
      const cb = await mc().first().boundingBox();
      const o = await overflow(m);
      check(`${name} ${d}: cells at least 22px`, cb.width >= 22 && cb.height >= 22, `${Math.round(cb.width)}x${Math.round(cb.height)}`);
      check(`${name} ${d}: no page overflow (board scrolls in its container)`, o.ok, o.offenders.join(' | '));
      const hdr = await m.evaluate(() => {
        const r = document.querySelector('[data-testid=minesweeper-board-scroll]').getBoundingClientRect();
        return { left: r.left, right: r.right, w: innerWidth };
      });
      check(`${name} ${d}: board viewport stays on screen`, hdr.left >= 0 && hdr.right <= hdr.w, JSON.stringify(hdr));
      await shot(m, `ms-${name}-${d === '上級' ? 'expert' : 'intermediate'}`);
    }
    await mctx.close();
  }

  await b.close();
  report(errs);
})();
