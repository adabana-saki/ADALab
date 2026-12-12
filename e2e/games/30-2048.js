// 2048: fast key presses are queued (not dropped), undo is available at game over, no hydration issues.
const { chromium, BASE, attach, shot, overflow, checker, DESKTOP, MOBILE, findHookSrc, swipe } = require('./common');
const P = `s => s && s.grid && 'bestScore' in s`;

(async () => {
  const { check, report } = checker('2048');
  const errs = [];
  const b = await chromium.launch();
  const page = await (await b.newContext(DESKTOP)).newPage();
  attach(page, '2048', errs);
  await page.goto(BASE + '/games/2048', { waitUntil: 'networkidle' });
  const gs = async () => { await page.evaluate(findHookSrc(P)); return page.evaluate(() => window.__qa.h.memoizedState); };
  const setGrid = async (vals, patch = {}) => {
    await page.evaluate(findHookSrc(P));
    await page.evaluate(([vals, patch]) => {
      const s = window.__qa.h.memoizedState; let id = 9000;
      const grid = vals.map((r, ri) => r.map((v, ci) => (v ? { id: id++, value: v, row: ri, col: ci } : null)));
      window.__qa.dispatch({ ...s, grid, gameOver: false, won: false, ...patch });
    }, [vals, patch]);
    await page.waitForTimeout(150);
  };

  // 1. Input queue: Right then Down pressed within the animation lock both apply
  await setGrid([[2, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], { moves: 0 });
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowDown');
  await page.waitForTimeout(500);
  const q = await gs();
  check('two quick moves are both applied', q.moves === 2, `moves=${q.moves}`);

  // 2. Undo at game over
  await setGrid([[2, 4, 2, 4], [4, 2, 4, 2], [2, 4, 2, 4], [4, 2, 8, 8]], { score: 500 });
  await page.keyboard.press('ArrowLeft');
  await page.waitForTimeout(700);
  check('game over reached', (await gs()).gameOver);
  await page.getByRole('button', { name: '閉じる' }).first().click({ timeout: 1500 }).catch(() => {});
  const undo = page.getByRole('button', { name: /1手戻す/ });
  check('undo offered on the game-over screen', await undo.isVisible());
  await undo.click();
  await page.waitForTimeout(300);
  check('undo resumes the game', !(await gs()).gameOver);
  await shot(page, '2048-desktop');

  // 3. Mobile: swipes move tiles without scrolling, no overflow
  const mctx = await b.newContext(MOBILE);
  const m = await mctx.newPage();
  attach(m, '2048-mobile', errs);
  await m.goto(BASE + '/games/2048', { waitUntil: 'networkidle' });
  const area = m.locator('.relative.w-full.select-none').first();
  await area.scrollIntoViewIfNeeded();
  const box = await area.boundingBox();
  const cdp = await mctx.newCDPSession(m);
  const y0 = await m.evaluate(() => scrollY);
  const cx = box.x + box.width / 2;
  await swipe(cdp, cx, box.y + box.height * 0.3, cx, box.y + box.height * 0.8);
  await m.waitForTimeout(400);
  await swipe(cdp, cx, box.y + box.height * 0.8, cx, box.y + box.height * 0.3);
  await m.waitForTimeout(400);
  check('mobile swipe does not scroll the page', (await m.evaluate(() => scrollY)) === y0);
  const o = await overflow(m);
  check('mobile no horizontal overflow', o.ok, o.offenders.join(' | '));
  await shot(m, '2048-mobile');

  await b.close();
  report(errs);
})();
