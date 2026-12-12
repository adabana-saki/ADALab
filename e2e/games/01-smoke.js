/* eslint-disable @typescript-eslint/no-require-imports */
// Loads every game page on desktop / mobile / small mobile: no page errors, no horizontal overflow,
// and no hydration errors across repeated loads with saved scores.
const { chromium, BASE, attach, overflow, shot, checker, DESKTOP, MOBILE, SMALL } = require('./common');

const pages = ['/games', '/games/tetris', '/games/2048', '/games/snake', '/games/typing', '/games/minesweeper', '/games/othello',
  '/games/tetris/battle', '/games/2048/battle', '/games/snake/battle', '/games/typing/battle', '/games/minesweeper/battle', '/games/othello/battle'];
const saved = { 'adalab-2048-best-score': '2052', 'adalab-snake-high-score': '120', 'tetris-highscore-v2': '5000' };

(async () => {
  const { check, report } = checker('smoke');
  const errs = [];
  const b = await chromium.launch();
  for (const [name, opts] of [['desktop', DESKTOP], ['mobile', MOBILE], ['small', SMALL]]) {
    const ctx = await b.newContext(opts);
    await ctx.addInitScript((o) => { for (const [k, v] of Object.entries(o)) localStorage.setItem(k, v); }, saved);
    for (const p of pages) {
      const page = await ctx.newPage();
      attach(page, `${name} ${p}`, errs);
      const res = await page.goto(BASE + p, { waitUntil: 'networkidle' });
      await page.waitForTimeout(800);
      const o = await overflow(page);
      check(`${name} ${p} loads`, res && res.status() === 200, `status ${res && res.status()}`);
      check(`${name} ${p} no horizontal overflow`, o.ok, o.offenders.join(' | '));
      const text = await page.innerText('body');
      check(`${name} ${p} no "Othello" in UI`, !/Othello/.test(text));
      if (name === 'mobile') await shot(page, `smoke-mobile${p.replace(/\//g, '_')}`);
      await page.close();
    }
    await ctx.close();
  }
  await b.close();
  report(errs);
})();
