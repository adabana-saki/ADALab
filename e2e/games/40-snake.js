/* eslint-disable @typescript-eslint/no-require-imports */
// Snake: no instant U-turn, quick turns are buffered, moving into the vacating tail is legal,
// score-0 games are recorded, auto-pause on blur.
const { chromium, BASE, attach, shot, overflow, checker, DESKTOP, MOBILE, findHookSrc, hideDocument } = require('./common');
const P = `s => s && s.snake && s.food && 'dirQueue' in s`;

(async () => {
  const { check, report } = checker('snake');
  const errs = [];
  const b = await chromium.launch();
  const page = await (await b.newContext(DESKTOP)).newPage();
  attach(page, 'snake', errs);
  await page.goto(BASE + '/games/snake', { waitUntil: 'networkidle' });
  const gs = async () => { await page.evaluate(findHookSrc(P)); return page.evaluate(() => window.__qa.h.memoizedState); };
  const set = async (patch) => { await page.evaluate(findHookSrc(P)); await page.evaluate((p) => { const s = window.__qa.h.memoizedState; window.__qa.dispatch({ ...s, ...p }); }, patch); };

  await page.getByRole('button', { name: 'スタート' }).first().click();
  await page.waitForTimeout(150);
  await set({ snake: [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }], direction: 'right', dirQueue: [], food: { x: 0, y: 0 } });

  // 1. Reverse key is ignored
  await page.keyboard.press('ArrowLeft');
  await page.waitForTimeout(250);
  let s = await gs();
  check('reverse key ignored', !s.gameOver && s.direction === 'right', `dir=${s.direction}`);

  // 2. Up + Left inside one tick: both turns happen
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('ArrowLeft');
  await page.waitForTimeout(450);
  s = await gs();
  check('quick Up+Left is buffered', !s.gameOver && s.direction === 'left', `dir=${s.direction}`);

  // 3. Moving into the cell the tail is leaving is legal
  await set({ snake: [{ x: 5, y: 5 }, { x: 5, y: 6 }, { x: 6, y: 6 }, { x: 6, y: 5 }], direction: 'right', dirQueue: [], food: { x: 0, y: 19 } });
  await page.waitForTimeout(150);
  check('tail chase is not a collision', !(await gs()).gameOver);

  // 4. Score-0 game over is recorded
  await page.evaluate(() => localStorage.removeItem('snake-stats-v1'));
  await set({ snake: [{ x: 19, y: 10 }, { x: 18, y: 10 }, { x: 17, y: 10 }], direction: 'right', dirQueue: [], score: 0, gameOver: false, isPaused: false });
  await page.waitForTimeout(500);
  check('crash ends the game', (await gs()).gameOver);
  const stats = await page.evaluate(() => JSON.parse(localStorage.getItem('snake-stats-v1') || '{}'));
  check('score-0 game recorded', stats.totalGames === 1, `totalGames=${stats.totalGames}`);
  await shot(page, 'snake-gameover');

  // 5. Auto-pause
  await page.getByRole('button', { name: /もう一度プレイ|スタート/ }).first().click();
  await page.waitForTimeout(200);
  await hideDocument(page);
  await page.waitForTimeout(200);
  check('auto-pause on blur / hidden tab', (await gs()).isPaused);

  const m = await (await b.newContext(MOBILE)).newPage();
  attach(m, 'snake-mobile', errs);
  await m.goto(BASE + '/games/snake', { waitUntil: 'networkidle' });
  const o = await overflow(m);
  check('mobile no horizontal overflow', o.ok, o.offenders.join(' | '));
  await shot(m, 'snake-mobile');

  await b.close();
  report(errs);
})();
