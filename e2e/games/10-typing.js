/* eslint-disable @typescript-eslint/no-require-imports */
// Typing: Space after a completed word must not skip the next word; IME composition is ignored;
// committed kana is converted to romaji; the game-end report fires once.
const { chromium, BASE, attach, shot, checker, DESKTOP } = require('./common');

(async () => {
  const { check, report } = checker('typing');
  const errs = [];
  const b = await chromium.launch();
  const ctx = await b.newContext(DESKTOP);
  const page = await ctx.newPage();
  attach(page, 'typing', errs);
  const input = page.locator('input[type=text]');
  const word = () => page.evaluate(() => {
    const i = document.querySelector('input[type=text]');
    const box = i.parentElement.firstElementChild;
    return box ? box.innerText.replace(/\s+/g, '') : '';
  });
  const progress = () => page.evaluate(() => Number((document.body.innerText.match(/(\d+)\s*\/\s*\d+/) || [0, -1])[1]));

  // 1. English word mode: type word, then Space (as the instructions say)
  await page.goto(BASE + '/games/typing', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /English/ }).first().click();
  await page.getByRole('button', { name: /単語数モード/ }).click();
  await page.getByRole('button', { name: 'スタート' }).click();
  await page.waitForTimeout(300);
  const p0 = await progress();
  for (let k = 0; k < 3; k++) {
    const w = await word();
    await input.pressSequentially(w, { delay: 20 });
    await input.press('Space');
    await page.waitForTimeout(80);
  }
  const p1 = await progress();
  check('word + Space advances exactly one word each', p1 - p0 === 3, `progress ${p0} -> ${p1}`);
  check('input is empty after Space', (await input.inputValue()) === '');
  await shot(page, 'typing-english');

  // 2. Japanese sudden-death: IME composition must not end the game
  await page.goto(BASE + '/games/typing', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /日本語/ }).first().click();
  await page.getByRole('button', { name: /即終了モード/ }).click();
  await page.getByRole('button', { name: 'スタート' }).click();
  await page.waitForTimeout(300);
  await input.focus();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Input.imeSetComposition', { text: 'ｋ', selectionStart: 1, selectionEnd: 1 });
  await page.waitForTimeout(200);
  check('IME composition does not end sudden-death game', await input.isVisible());

  // 3. Committed kana is converted to romaji
  await page.goto(BASE + '/games/typing', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /日本語/ }).first().click();
  await page.getByRole('button', { name: /タイムモード/ }).click();
  await page.getByRole('button', { name: 'スタート' }).click();
  await page.waitForTimeout(300);
  await input.focus();
  const target = await word();
  const cdp2 = await ctx.newCDPSession(page);
  await cdp2.send('Input.imeSetComposition', { text: 'か', selectionStart: 1, selectionEnd: 1 });
  await cdp2.send('Input.insertText', { text: 'か' });
  await page.waitForTimeout(200);
  const v = await input.inputValue();
  check('committed kana is converted to romaji', v === 'ka', `value=${JSON.stringify(v)} target=${target}`);

  // 4. Game-end stats are recorded once
  await page.goto(BASE + '/games/typing', { waitUntil: 'networkidle' });
  await page.evaluate(() => localStorage.removeItem('typing-stats-v1'));
  await page.reload({ waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /English/ }).first().click();
  await page.getByRole('button', { name: /即終了モード/ }).click();
  await page.getByRole('button', { name: 'スタート' }).click();
  await page.waitForTimeout(300);
  await input.pressSequentially('#');
  await page.waitForTimeout(2000);
  const stats = await page.evaluate(() => JSON.parse(localStorage.getItem('typing-stats-v1') || '{}'));
  check('game end recorded exactly once', stats.totalGames === 1, `totalGames=${stats.totalGames}`);

  await b.close();
  report(errs);
})();
