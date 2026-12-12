/* eslint-disable @typescript-eslint/no-require-imports */
// Layout checks from the round-2 review:
// - 360x640: the 2048 and Snake boards end up fully on screen once play starts (the board is touch-none,
//   so the page cannot be scrolled by dragging on it).
// - Site header: no overlapping / wrapped items at tablet and laptop widths.
// - Typing: the leaderboard request carries the word set / difficulty in the mode key.
const { chromium, BASE, attach, shot, checker, SMALL, DESKTOP, swipe } = require('./common');

(async () => {
  const { check, report } = checker('layout');
  const errs = [];
  const b = await chromium.launch();

  const inView = (page, sel) => page.evaluate((s) => {
    const r = document.querySelector(s).getBoundingClientRect();
    return { top: Math.round(r.top), bottom: Math.round(r.bottom), vh: innerHeight, ok: r.top >= 0 && r.bottom <= innerHeight + 1 };
  }, sel);

  // 2048 at 360x640: the first swipe on the board brings the whole board into view
  {
    const page = await (await b.newContext(SMALL)).newPage();
    attach(page, 'layout-2048', errs);
    await page.goto(BASE + '/games/2048', { waitUntil: 'networkidle' });
    const sel = 'div.relative.w-full.select-none.touch-none';
    const before = await inView(page, sel);
    const box = await page.locator(sel).boundingBox();
    const cdp = await page.context().newCDPSession(page);
    const y = Math.min(box.y + 40, 600);
    await swipe(cdp, box.x + 60, y, box.x + 200, y);
    await page.waitForTimeout(900);
    const after = await inView(page, sel);
    check('2048 360x640: board fully visible after the first touch', after.ok, `before ${JSON.stringify(before)} after ${JSON.stringify(after)}`);
    await shot(page, 'layout-2048-360');
    await page.close();
  }

  // Snake at 360x640: pressing スタート shows the whole board
  {
    const page = await (await b.newContext(SMALL)).newPage();
    attach(page, 'layout-snake', errs);
    await page.goto(BASE + '/games/snake', { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'スタート' }).first().click();
    await page.waitForTimeout(900);
    const after = await inView(page, 'div.relative.w-full.select-none.touch-none');
    check('snake 360x640: board fully visible after スタート', after.ok, JSON.stringify(after));
    await shot(page, 'layout-snake-360');
    await page.close();
  }

  // Header at several widths: logo, links and the login button do not overlap or wrap
  for (const w of [768, 820, 1024, 1280]) {
    const page = await (await b.newContext({ ...DESKTOP, viewport: { width: w, height: 800 } })).newPage();
    attach(page, `layout-nav-${w}`, errs);
    await page.goto(BASE + '/games', { waitUntil: 'networkidle' });
    const r = await page.evaluate(() => {
      const nav = document.querySelector('nav');
      const items = [...nav.querySelectorAll('a, button')].filter((e) => {
        const q = e.getBoundingClientRect();
        return q.width > 0 && q.height > 0 && getComputedStyle(e).visibility !== 'hidden';
      });
      const rects = items.map((e) => ({ t: (e.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 12), ...e.getBoundingClientRect().toJSON() }));
      const overlaps = [];
      for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) {
        const a = rects[i], c = rects[j];
        if (a.left < c.right - 1 && c.left < a.right - 1 && a.top < c.bottom - 1 && c.top < a.bottom - 1) {
          // nested elements (a button inside a link) are not overlaps
          if (!(items[i].contains(items[j]) || items[j].contains(items[i]))) overlaps.push(`${a.t}/${c.t}`);
        }
      }
      const tall = rects.filter((q) => q.height > 48).map((q) => `${q.t}:${Math.round(q.height)}`);
      return { overlaps, tall, navH: Math.round(nav.getBoundingClientRect().height) };
    });
    check(`header ${w}px: no overlapping items`, r.overlaps.length === 0, r.overlaps.join(', '));
    check(`header ${w}px: nothing wraps to a second line`, r.tall.length === 0 && r.navH <= 90, JSON.stringify(r));
    await shot(page, `layout-nav-${w}`);
    await page.close();
  }

  // Typing: each word set / difficulty has its own leaderboard
  {
    const page = await (await b.newContext(DESKTOP)).newPage();
    attach(page, 'layout-typing', errs);
    const modes = [];
    page.on('request', (r) => {
      const u = r.url();
      if (u.includes('/api/games/typing/leaderboard?')) modes.push(new URL(u).searchParams.get('mode'));
    });
    await page.goto(BASE + '/games/typing', { waitUntil: 'networkidle' });
    await page.locator('label:text-is("入力タイプ") + div button').filter({ hasText: '文章' }).first().click();
    await page.waitForTimeout(800);
    const hard = page.getByRole('button', { name: /難しい/ }).first();
    if (await hard.count()) await hard.click();
    await page.waitForTimeout(800);
    check('typing: leaderboard key includes word set', modes.some((m) => /^time\.sentence-/.test(m || '')), modes.join(' '));
    const body = await page.locator('body').innerText();
    check('typing: 「単語数モード」 label, no 「文字数モード」', body.includes('単語数モード') && !body.includes('文字数モード'));
    check('typing: 「遊び方」 appears once', (body.match(/遊び方/g) || []).length === 1, `${(body.match(/遊び方/g) || []).length}`);
    await page.close();
  }

  await b.close();
  report(errs);
})();
