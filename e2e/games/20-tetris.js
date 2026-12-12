/* eslint-disable @typescript-eslint/no-require-imports */
// Tetris desktop: synchronous line clear, pause stops the clock, hold once per piece,
// SRS wall kicks / O piece, auto-pause on blur.
const { chromium, BASE, attach, shot, checker, DESKTOP, hideDocument } = require('./common');
const { findState, startTetris, snapshot } = require('./tetris-helpers');

(async () => {
  const { check, report } = checker('tetris');
  const errs = [];
  const b = await chromium.launch();
  const page = await (await b.newContext(DESKTOP)).newPage();
  attach(page, 'tetris', errs);
  await page.goto(BASE + '/games/tetris', { waitUntil: 'networkidle' });
  await startTetris(page);
  const set = (src) => page.evaluate(`(() => { const s = ${findState}; ${src} })()`);

  // 1. Two hard drops in a row right after a line clear must not corrupt the field
  await set(`for (const r of s.field) r.fill(0); const R = s.field.length;
    for (let y = R-2; y < R; y++) for (let x = 0; x < 9; x++) s.field[y][x] = 8;
    s.tetroType = 1; s.rotation = 1; s.tetro = [[0,0,1,0],[0,0,1,0],[0,0,1,0],[0,0,1,0]]; s.tetroX = 7; s.tetroY = 0;`);
  await page.keyboard.press('Space');
  await page.waitForTimeout(20);
  const mid = await snapshot(page);
  check('line clear applied immediately', mid.lines === 2, `lines=${mid.lines} bottom=${mid.filled.slice(-4)}`);
  await page.keyboard.press('Space');
  await page.waitForTimeout(500);
  const after = await snapshot(page);
  check('second drop does not clear phantom lines', after.lines === 2 && after.filled.every((n) => n <= 5), `lines=${after.lines} bottom=${after.filled.slice(-4)}`);

  // 2. Pause stops the play clock
  await set('for (const r of s.field) r.fill(0);');
  const t0 = await snapshot(page);
  await page.keyboard.press('KeyP');
  await page.waitForTimeout(3000);
  const tp = await snapshot(page);
  const overlay = await page.getByText('一時停止中').isVisible();
  await page.keyboard.press('KeyP');
  await page.waitForTimeout(1200);
  const t1 = await snapshot(page);
  check('pause overlay shown', tp.paused && overlay, `paused=${tp.paused} overlay=${overlay}`);
  check('clock does not advance while paused', t1.play - t0.play <= 2, `play ${t0.play} -> ${t1.play}`);

  // 3. Hold only once per piece
  const h0 = await snapshot(page);
  await page.keyboard.press('KeyC');
  const h1 = await snapshot(page);
  await page.keyboard.press('KeyC');
  const h2 = await snapshot(page);
  check('hold works once', h1.hold === h0.type, `hold=${h1.hold} was=${h0.type}`);
  check('second hold is ignored', h2.type === h1.type && h2.hold === h1.hold, `type ${h1.type}->${h2.type}`);

  // 4. SRS: T piece at the left wall kicks instead of failing; O piece does not move
  await set('for (const r of s.field) r.fill(0); s.tetroType = 4; s.rotation = 1; s.tetro = [[0,4,0,0],[0,4,4,0],[0,4,0,0],[0,0,0,0]]; s.tetroX = -1; s.tetroY = 5;');
  await page.keyboard.press('KeyZ');
  const r1 = await snapshot(page);
  check('T rotates CCW against the left wall (kick)', r1.rotation === 0 && r1.x >= 0, `rotation=${r1.rotation} x=${r1.x}`);
  await set('s.tetroType = 5; s.rotation = 0; s.tetro = [[0,5,5,0],[0,5,5,0],[0,0,0,0],[0,0,0,0]]; s.tetroX = 3; s.tetroY = 5;');
  await page.keyboard.press('ArrowUp');
  const r2 = await snapshot(page);
  check('O piece does not shift on rotate', r2.x === 3 && r2.y === 5, `x=${r2.x} y=${r2.y}`);
  await shot(page, 'tetris-desktop');

  // 5. Auto-pause when the tab is hidden
  await hideDocument(page);
  await page.waitForTimeout(300);
  check('auto-pause on blur / hidden tab', (await snapshot(page)).paused);

  await b.close();
  report(errs);
})();
