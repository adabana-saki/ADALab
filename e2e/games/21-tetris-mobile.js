/* eslint-disable @typescript-eslint/no-require-imports */
// Tetris mobile: the whole board and the control bar fit on screen without scrolling,
// controls work, swipes do not scroll the page, landscape fits too.
const { chromium, BASE, attach, shot, overflow, checker, MOBILE, SMALL, swipe } = require('./common');
const { startTetris, snapshot } = require('./tetris-helpers');

async function run(b, name, opts, { check }, errs) {
  const ctx = await b.newContext(opts);
  const page = await ctx.newPage();
  attach(page, `tetris-${name}`, errs);
  await page.goto(BASE + '/games/tetris', { waitUntil: 'networkidle' });
  await startTetris(page, true);
  const geo = await page.evaluate(() => {
    const c = document.querySelector('canvas.border-4').getBoundingClientRect();
    const bar = document.querySelector('[data-testid=tetris-controls]');
    const br = bar && bar.getBoundingClientRect();
    return { top: c.top, bottom: c.bottom, left: c.left, right: c.right, barTop: br ? br.top : null, barBottom: br ? br.bottom : null, h: innerHeight, w: innerWidth };
  });
  check(`${name}: board fully visible`, geo.top >= 0 && geo.bottom <= geo.h && geo.left >= 0 && geo.right <= geo.w, JSON.stringify(geo));
  check(`${name}: controls visible below the board`, geo.barTop !== null && geo.barTop >= geo.bottom - 1 && geo.barBottom <= geo.h + 1);
  await shot(page, `tetris-${name}-playing`);

  const btn = (label) => page.locator(`[data-testid=tetris-controls] button[aria-label="${label}"]`);
  const s0 = await snapshot(page);
  await btn('左へ移動').tap();
  const s1 = await snapshot(page);
  check(`${name}: left button moves the piece`, s1.x === s0.x - 1, `x ${s0.x} -> ${s1.x}`);
  await page.locator('button[aria-label="ポーズ"]').first().tap();
  check(`${name}: pause button works`, (await snapshot(page)).paused);
  await page.locator('button', { hasText: '再開' }).last().tap();
  check(`${name}: resume button works`, !(await snapshot(page)).paused);
  // Swipe last: a raw CDP touch sequence makes Chromium drop the next emulated tap.
  const y0 = await page.evaluate(() => scrollY);
  const cdp = await ctx.newCDPSession(page);
  const cb = await page.locator('canvas.border-4').boundingBox();
  await swipe(cdp, cb.x + cb.width / 2, cb.y + 40, cb.x + cb.width / 2, cb.y + cb.height * 0.6);
  await page.waitForTimeout(300);
  check(`${name}: swipe on the board does not scroll the page`, (await page.evaluate(() => scrollY)) === y0);
  const o = await overflow(page);
  check(`${name}: no horizontal overflow`, o.ok, o.offenders.join(' | '));

  if (name === 'mobile') {
    await page.setViewportSize({ width: 844, height: 390 });
    await page.waitForTimeout(400);
    const l = await page.evaluate(() => { const c = document.querySelector('canvas.border-4').getBoundingClientRect(); return { top: c.top, bottom: c.bottom, h: innerHeight, sw: document.documentElement.scrollWidth, w: innerWidth }; });
    check('landscape: board fits', l.top >= 0 && l.bottom <= l.h && l.sw <= l.w, JSON.stringify(l));
    await shot(page, 'tetris-mobile-landscape');
  }
  await ctx.close();
}

(async () => {
  const c = checker('tetris-mobile');
  const errs = [];
  const b = await chromium.launch();
  await run(b, 'mobile', MOBILE, c, errs);
  await run(b, 'small', SMALL, c, errs);
  await b.close();
  c.report(errs);
})();
