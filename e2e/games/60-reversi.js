/* eslint-disable @typescript-eslint/no-require-imports */
// Reversi vs AI: board fits, label says タップで開始 on touch, a full game finishes, no "Othello" text.
const { chromium, BASE, attach, shot, overflow, checker, DESKTOP, MOBILE } = require('./common');

async function play(b, name, opts, { check }, errs) {
  const page = await (await b.newContext(opts)).newPage();
  attach(page, `reversi-${name}`, errs);
  await page.goto(BASE + '/games/othello', { waitUntil: 'networkidle' });
  const text = await page.innerText('main');
  if (name === 'mobile') check('mobile shows タップで開始', /タップで開始/.test(text));
  check(`${name}: no "Othello" in UI`, !/Othello/.test(text));
  await page.locator('button', { hasText: 'かんたん' }).first().click();
  let ended = false;
  for (let turn = 0; turn < 80 && !ended; turn++) {
    let valid = [];
    for (let w = 0; w < 50; w++) {
      const r = await page.evaluate(() => {
        const cells = [...document.querySelectorAll('[data-board-cell]')];
        return { valid: cells.map((c, i) => [i, c.style.backgroundColor]).filter(([, bg]) => bg === 'rgb(45, 140, 60)').map(([i]) => i), text: document.querySelector('main').innerText };
      });
      valid = r.valid;
      if (/勝利！|敗北|引き分け/.test(r.text) && !valid.length) { ended = true; break; }
      if (valid.length) break;
      await page.waitForTimeout(100);
    }
    if (ended || !valid.length) break;
    const pick = valid[Math.floor(Math.random() * valid.length)];
    await page.evaluate((i) => document.querySelectorAll('[data-board-cell]')[i].click(), pick);
    await page.waitForTimeout(60);
  }
  check(`${name}: a full game finishes`, ended);
  const o = await overflow(page);
  check(`${name}: no horizontal overflow`, o.ok, o.offenders.join(' | '));
  await shot(page, `reversi-${name}`);
}

(async () => {
  const c = checker('reversi');
  const errs = [];
  const b = await chromium.launch();
  await play(b, 'desktop', DESKTOP, c, errs);
  await play(b, 'mobile', MOBILE, c, errs);
  await b.close();
  c.report(errs);
})();
