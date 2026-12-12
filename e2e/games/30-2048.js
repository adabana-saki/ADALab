/* eslint-disable @typescript-eslint/no-require-imports */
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
  // 手数は画面の表示から読む（DOM から辿ったフックは古いコピーのことがあり、2 手目の反映前の値を返していた）
  const shownMoves = async () => Number(((await page.locator('text=/手数/').first().innerText()).match(/\d+/) || [-1])[0]);
  for (let i = 0; i < 20 && (await shownMoves()) !== 0; i++) await page.waitForTimeout(100);
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowDown');
  let qm = await shownMoves();
  for (let i = 0; i < 20 && qm !== 2; i++) {
    await page.waitForTimeout(150);
    qm = await shownMoves();
  }
  check('two quick moves are both applied', qm === 2, `moves=${qm}`);

  // 2. Undo at game over
  await page.waitForTimeout(400); // let the step-1 animation lock clear
  await setGrid([[2, 4, 2, 4], [4, 2, 4, 2], [2, 4, 2, 4], [4, 2, 8, 8]], { score: 500 });
  // 差し替えた盤面が画面に出てから押す（スコア 500 の表示で確認）
  await page.getByText('500', { exact: true }).first().waitFor({ timeout: 3000 }).catch(() => {});
  await page.keyboard.press('ArrowLeft');
  const undo = page.getByRole('button', { name: /1手戻す/ });
  // ゲームオーバーは画面の表示（1手戻すボタン）で判定する。DOM から辿ったフックは古いコピーのことがある
  const reached = await undo.waitFor({ timeout: 3000 }).then(() => true).catch(() => false);
  check('game over reached', reached);
  await page.getByRole('button', { name: '閉じる' }).first().click({ timeout: 1500 }).catch(() => {});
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
