/* eslint-disable @typescript-eslint/no-require-imports */
// Single-player sweep: play every game to the end, check score / best score persistence,
// sound toggles, modals, all typing modes and languages, all minesweeper and reversi levels,
// and navigation between games. Desktop, plus a short touch pass on mobile.
const { chromium, BASE, attach, shot, overflow, checker, DESKTOP, MOBILE, swipe } = require('./common');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const mainText = (p) => p.evaluate(() => document.querySelector('main').innerText);
// Game-over markers (the rules text also contains the word ゲームオーバー, so match specific UI)
const tetrisOver = async (p) => (await p.locator('main button', { hasText: '結果をシェア' }).count()) > 0;
const h2Over = async (p) => (await p.locator('main h2', { hasText: /^ゲームオーバー$/ }).count()) > 0;
const num = (t, re) => Number(((t.match(re) || [])[1] || '').replace(/,/g, '')) || 0;

async function open(b, path, opts = DESKTOP, errs, tag) {
  const ctx = await b.newContext(opts);
  const page = await ctx.newPage();
  page.on('dialog', (d) => d.dismiss().catch(() => {}));
  attach(page, tag || path, errs);
  await page.goto(BASE + path, { waitUntil: 'networkidle' });
  return page;
}

const overlays = (page) => page.evaluate(() => [...document.querySelectorAll('.fixed.inset-0, [role=dialog]')].filter((e) => e.getBoundingClientRect().width > 0).length);

// Closes a modal: Escape first, then a click on the backdrop corner. Returns how it closed.
async function closeModal(page) {
  await page.keyboard.press('Escape');
  await sleep(700); // exit animation
  if (!(await overlays(page))) return 'escape';
  await page.mouse.click(5, 5);
  await sleep(700);
  if (!(await overlays(page))) return 'backdrop';
  const x = page.locator('.fixed.inset-0 button[aria-label*="閉じる"], .fixed.inset-0 button:has-text("閉じる"), [role=dialog] button:has-text("閉じる")');
  if (await x.count()) { await x.first().click().catch(() => {}); await sleep(250); }
  return (await overlays(page)) ? 'stuck' : 'button';
}

// Opens each named button and checks that a dialog (or new content) appears, then closes it.
async function modals(page, names, check, tag) {
  for (const n of names) {
    const btn = page.locator('main').getByRole('button', { name: n, exact: typeof n === 'string' }).first();
    if (!(await btn.count())) { check(`${tag}: ${n} button exists`, false); continue; }
    await btn.click();
    await sleep(500);
    check(`${tag}: ${n} opens`, (await overlays(page)) > 0);
    const how = await closeModal(page);
    check(`${tag}: ${n} closes (Escape/backdrop/button)`, how !== 'stuck', how);
  }
}

// Tetris: header speaker button, saved as tetris-sound-enabled
async function soundToggle(page, re, check, tag) {
  const key = 'tetris-sound-enabled';
  const label = async () => page.locator('main button[aria-label^="効果音を"]').first().getAttribute('aria-label');
  const btn = page.locator('main button[aria-label^="効果音を"]').first();
  if (!(await btn.count())) { check(`${tag}: sound toggle exists`, false); return; }
  const before = await label();
  await btn.click();
  await sleep(200);
  const after = await label();
  const saved = await page.evaluate((k) => localStorage.getItem(k), key);
  check(`${tag}: sound toggle flips and is saved`, before !== after && saved === 'false', `${before} -> ${after}, saved=${saved}`);
  await page.reload({ waitUntil: 'networkidle' });
  check(`${tag}: sound setting survives reload`, (await label()) === after, await label());
  await btn.click(); // restore
  await sleep(200);
}

// BGM control dropdown (2048 / snake / typing / minesweeper / reversi): SE toggle + BGM track, both saved.
async function bgmControl(page, game, check) {
  const tag = `${game} BGM`;
  const opener = page.locator('main button', { hasText: /^\s*OFF\s*$/ }).first();
  if (!(await opener.count())) { check(`${tag}: control exists`, false); return; }
  await opener.click();
  await sleep(300);
  const se = page.locator('main span:text-is("効果音") + button');
  const before = await page.evaluate(() => localStorage.getItem('sound-enabled'));
  await se.click();
  await sleep(200);
  const after = await page.evaluate(() => localStorage.getItem('sound-enabled'));
  check(`${tag}: SE toggle is saved`, after !== null && before !== after, `${before} -> ${after}`);
  const tracks = page.locator('main p:text-is("BGMトラック") ~ button');
  const n = await tracks.count();
  if (n > 1) {
    await tracks.nth(1).click();
    await sleep(200);
    const tr = await page.evaluate((g) => localStorage.getItem(`bgm-track-${g}`), game);
    check(`${tag}: track choice is saved`, !!tr && tr !== 'none', tr);
  } else check(`${tag}: has tracks`, false, String(n));
  await page.reload({ waitUntil: 'networkidle' });
  const kept = await page.evaluate((g) => [localStorage.getItem('sound-enabled'), localStorage.getItem(`bgm-track-${g}`)], game);
  check(`${tag}: settings survive reload`, kept[0] === after && kept[1] && kept[1] !== 'none');
  await page.evaluate((g) => { localStorage.setItem('sound-enabled', 'true'); localStorage.setItem(`bgm-track-${g}`, 'none'); }, game);
  await page.reload({ waitUntil: 'networkidle' });
}

async function tetris(b, c, errs) {
  const page = await open(b, '/games/tetris', DESKTOP, errs, 'tetris');
  await modals(page, ['実績', '統計', '設定', 'ランキング'], c.check, 'tetris');
  await soundToggle(page, /効果音/, c.check, 'tetris');
  await page.getByRole('button', { name: 'スタート' }).first().click();
  await sleep(300);
  await page.locator('.fixed.inset-0 button', { hasText: 'エンドレス' }).first().click();
  await sleep(3800); // 3-2-1 countdown
  for (let i = 0; i < 200; i++) {
    await page.keyboard.press(i % 3 ? 'Space' : 'ArrowLeft');
    await sleep(80);
    if (i % 5 === 0 && (await tetrisOver(page))) break;
  }
  c.check('tetris: game over reached by hard drops', await tetrisOver(page));
  const t = await mainText(page);
  c.check('tetris: score counted (hard drop points)', num(t, /スコア\s*([\d,]+)/) > 0, t.match(/スコア\s*[\d,]+/)?.[0]);
  const best = await page.evaluate(() => Number(localStorage.getItem('tetris-highscore-v2') || 0));
  c.check('tetris: high score saved', !!best, String(best));
  await shot(page, 'sweep-tetris-over');
  await page.reload({ waitUntil: 'networkidle' });
  const t2 = await mainText(page);
  c.check('tetris: best score shown after reload', num(t2, /ベスト\s*([\d,]+)/) > 0 || num(t2, /ハイスコア\s*([\d,]+)/) > 0, t2.match(/ベスト\s*[\d,]+/)?.[0]);
  await page.context().close();
}

async function g2048(b, c, errs) {
  const page = await open(b, '/games/2048', DESKTOP, errs, '2048');
  await bgmControl(page, '2048', c.check);
  const keys = ['ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight'];
  let over = false;
  for (let i = 0; i < 1500 && !over; i++) {
    await page.keyboard.press(keys[(i * 7 + (i >> 3)) % 4]);
    if (i % 20 === 0) over = await h2Over(page);
    await sleep(15);
  }
  over = over || (await h2Over(page));
  c.check('2048: game over reached', over);
  const t = await mainText(page);
  const score = num(t, /スコア\s*([\d,]+)/);
  const best = num(t, /ベスト\s*([\d,]+)/);
  c.check('2048: best >= score after game over', score > 0 && best >= score, `score=${score} best=${best}`);
  await shot(page, 'sweep-2048-over');
  await page.reload({ waitUntil: 'networkidle' });
  c.check('2048: best kept after reload', num(await mainText(page), /ベスト\s*([\d,]+)/) >= score);
  await page.getByRole('button', { name: '新しいゲーム' }).first().click();
  await sleep(300);
  c.check('2048: new game resets score', num(await mainText(page), /スコア\s*([\d,]+)/) === 0);
  await page.context().close();
}

async function snake(b, c, errs) {
  const page = await open(b, '/games/snake', DESKTOP, errs, 'snake');
  await bgmControl(page, 'snake', c.check);
  await page.getByRole('button', { name: 'スタート' }).first().click();
  // eat nothing in particular; steer down then into the wall
  await page.keyboard.press('ArrowDown');
  let over = false;
  for (let i = 0; i < 80 && !over; i++) { await sleep(150); over = await h2Over(page); }
  c.check('snake: hitting the wall ends the game', over);
  await shot(page, 'sweep-snake-over');
  const t = await mainText(page);
  c.check('snake: score area shows best', /ベスト\s*\d+/.test(t));
  await page.getByRole('button', { name: '新しいゲーム' }).first().click();
  await sleep(300);
  c.check('snake: new game resets length to 3', /長さ:\s*3/.test(await mainText(page)));
  await page.context().close();
}

async function typing(b, c, errs) {
  const page = await open(b, '/games/typing', DESKTOP, errs, 'typing');
  const input = page.locator('input[type=text]');
  const word = () => page.evaluate(() => {
    const i = document.querySelector('input[type=text]');
    if (!i) return '';
    const box = i.parentElement.firstElementChild;
    if (!box) return '';
    // One leaf element per character (spaces included); the Japanese source line is a single longer element
    const chars = [...box.querySelectorAll('*')].filter((e) => !e.children.length && e.textContent.length === 1);
    return chars.length ? chars.map((e) => e.textContent.replace(/\u00a0/g, ' ')).join('') : box.innerText.replace(/\s+/g, '');
  });
  const combos = [];
  for (const mode of ['単語数モード', '即終了モード']) for (const lang of ['English', '日本語', '両方']) for (const kind of ['単語', '文章']) combos.push({ mode, lang, kind });
  combos.push({ mode: 'タイムモード', lang: 'English', kind: '単語', time: '30秒' });
  combos.push({ mode: 'タイムモード', lang: '日本語', kind: '文章', time: '30秒' });
  combos.push({ mode: '単語数モード', lang: 'English', kind: '単語', cat: 'プログラミング用語' });
  combos.push({ mode: '即終了モード', lang: '日本語', kind: '単語', cat: 'プログラミング用語' });
  for (const k of combos) {
    const tag = `typing ${k.mode}/${k.lang}/${k.kind}${k.cat ? '/' + k.cat : ''}`;
    await page.goto(BASE + '/games/typing', { waitUntil: 'networkidle' });
    // 入力タイプは見出しの直下のボタンから選ぶ（「単語数モード」も「単語」を含むため）
    await page.getByRole('button', { name: new RegExp(k.lang) }).first().click();
    await page.locator('label:text-is("入力タイプ") + div button').filter({ hasText: k.kind }).first().click();
    await page.getByRole('button', { name: new RegExp(k.mode) }).first().click();
    if (k.cat) await page.getByRole('button', { name: k.cat }).click();
    if (k.time) await page.getByRole('button', { name: k.time }).first().click().catch(() => {});
    await page.getByRole('button', { name: 'スタート' }).click();
    await sleep(300);
    const end = Date.now() + (k.time ? 45000 : 60000);
    let typed = 0;
    let done = false;
    while (Date.now() < end) {
      if (!(await input.count())) { done = true; break; }
      const w = await word();
      if (!w) { await sleep(100); continue; }
      await input.pressSequentially(w, { delay: 3 }).catch(() => {});
      typed++;
      await sleep(40);
    }
    const t = await mainText(page);
    done = done || /結果|WPM/.test(t);
    const head = t.match(/Typing\s+(\S+モード)\s*\/\s*(\S+)/);
    const acc = num(t, /正確率\s*(\d+)%/);
    c.check(`${tag}: finishes with a result`, done && /WPM/.test(t) && !/^\s*0\s*WPM/.test(t), `typed=${typed}`);
    c.check(`${tag}: chosen mode was played`, !!head && head[1] === k.mode, head && head[0].replace(/\s+/g, ' '));
    c.check(`${tag}: accuracy 0-100%`, acc >= 0 && acc <= 100, `${acc}%`);
    if (!done) await shot(page, `sweep-typing-stuck-${combos.indexOf(k)}`);
  }
  await shot(page, 'sweep-typing-result');
  const stats = await page.evaluate(() => JSON.parse(localStorage.getItem('typing-stats-v1') || '{}'));
  c.check('typing: every game recorded once', stats.totalGames === combos.length, `totalGames=${stats.totalGames} expected=${combos.length}`);
  await page.goto(BASE + '/games/typing', { waitUntil: 'networkidle' });
  c.check('typing: best WPM shown', num(await mainText(page), /ベスト WPM:\s*(\d+)/) > 0);
  await modals(page, ['ランキング'], c.check, 'typing');
  await page.context().close();
}

async function minesweeper(b, c, errs) {
  const page = await open(b, '/games/minesweeper', DESKTOP, errs, 'minesweeper');
  await bgmControl(page, 'minesweeper', c.check);
  const sizes = { 初級: 81, 中級: 256, 上級: 480 };
  for (const [lv, n] of Object.entries(sizes)) {
    await page.getByRole('button', { name: lv, exact: true }).first().click();
    await sleep(300);
    const cells = page.locator('button[aria-label$="行"]');
    const count = await cells.count();
    c.check(`minesweeper ${lv}: ${n} cells`, count === n, `got ${count}`);
    // first click is safe; then click random cells until the game ends
    await cells.nth(Math.floor(count / 2)).click();
    await sleep(200);
    let t = await mainText(page);
    c.check(`minesweeper ${lv}: first click is safe`, !/ゲームオーバー|💥|😵/.test(t));
    for (let i = 0; i < 400; i++) {
      t = await mainText(page);
      if (/ゲームオーバー|クリア|おめでとう|😵|😎/.test(t)) break;
      const idx = await page.evaluate(() => {
        const cs = [...document.querySelectorAll('button[aria-label$="行"]')];
        const closed = cs.map((e, i) => [e, i]).filter(([e]) => !e.disabled && !/revealed|bg-muted\b/.test(e.className) && e.innerText.trim() === '');
        return closed.length ? closed[Math.floor(Math.random() * closed.length)][1] : -1;
      });
      if (idx < 0) break;
      await cells.nth(idx).click({ timeout: 2000 }).catch(() => {});
      await sleep(30);
    }
    await shot(page, `sweep-ms-${n}`);
    c.check(`minesweeper ${lv}: game reaches an end state`, /ゲームオーバー|クリア|おめでとう|😵|😎/.test(await mainText(page)) || /😵|😎/.test(await page.locator('button').first().innerText()));
    await sleep(1200);
    const again = page.locator('.fixed.inset-0 button', { hasText: 'もう一度' });
    if (await again.count()) await again.first().click();
    else await page.getByRole('button', { name: '新しいゲーム' }).first().click();
    await sleep(300);
    c.check(`minesweeper ${lv}: new game closes the result`, !(await overlays(page)));
  }
  await modals(page, ['ランキング', /実績/], c.check, 'minesweeper');
  await page.context().close();
}

async function reversi(b, c, errs) {
  for (const lv of ['かんたん', 'ふつう', 'むずかしい']) {
    const page = await open(b, '/games/othello', DESKTOP, errs, `reversi-${lv}`);
    await page.locator('button', { hasText: lv }).first().click();
    let ended = false;
    const t0 = Date.now();
    for (let turn = 0; turn < 80 && !ended; turn++) {
      let valid = [];
      for (let w = 0; w < 80; w++) {
        const r = await page.evaluate(() => {
          const cells = [...document.querySelectorAll('[data-board-cell]')];
          return { valid: cells.map((x, i) => [i, x.style.backgroundColor]).filter(([, bg]) => bg === 'rgb(45, 140, 60)').map(([i]) => i), text: document.querySelector('main').innerText };
        });
        valid = r.valid;
        if (/勝利！|敗北|引き分け/.test(r.text) && !valid.length) { ended = true; break; }
        if (valid.length) break;
        await sleep(100);
      }
      if (ended || !valid.length) break;
      await page.evaluate((i) => document.querySelectorAll('[data-board-cell]')[i].click(), valid[0]);
      await sleep(60);
    }
    c.check(`reversi ${lv}: full game vs AI finishes`, ended, `${((Date.now() - t0) / 1000).toFixed(0)}s`);
    await shot(page, `sweep-reversi-${lv}`);
    await page.getByRole('button', { name: '新しいゲーム' }).first().click();
    await sleep(300);
    const t = await mainText(page);
    c.check(`reversi ${lv}: new game resets to 2-2`, (t.match(/\b2\b/g) || []).length >= 2 && !/勝利！|敗北/.test(t));
    await page.context().close();
  }
}

async function navigation(b, c, errs) {
  const page = await open(b, '/games', DESKTOP, errs, 'nav');
  for (const g of ['tetris', '2048', 'snake', 'typing', 'minesweeper', 'othello']) {
    await page.goto(BASE + '/games', { waitUntil: 'networkidle' });
    const link = page.locator(`main a[href$="/games/${g}"]`).first();
    c.check(`nav: /games links to ${g}`, (await link.count()) > 0);
    if (!(await link.count())) continue;
    await link.click();
    await page.waitForURL(new RegExp(`/games/${g}$`), { timeout: 10000 }).catch(() => {});
    c.check(`nav: ${g} page opens`, new RegExp(`/games/${g}$`).test(page.url()), page.url());
    const battle = page.locator(`main a[href$="/games/${g}/battle"]`).first();
    c.check(`nav: ${g} has an online-battle link`, (await battle.count()) > 0);
    const back = page.locator('main a', { hasText: 'ゲーム一覧に戻る' }).first();
    await back.click();
    await page.waitForURL(/\/games\/?$/, { timeout: 10000 }).catch(() => {});
    c.check(`nav: ${g} back link returns to /games`, /\/games\/?$/.test(page.url()), page.url());
  }
  await page.context().close();
}

async function mobileTouch(b, c, errs) {
  for (const g of ['tetris', '2048', 'snake', 'typing', 'minesweeper', 'othello']) {
    const page = await open(b, `/games/${g}`, MOBILE, errs, `mobile-${g}`);
    const o = await overflow(page);
    c.check(`mobile ${g}: no horizontal overflow`, o.ok, o.offenders.slice(0, 2).join(' | '));
    if (g === '2048') {
      const cdp = await page.context().newCDPSession(page);
      const before = num(await mainText(page), /手数:\s*(\d+)/);
      const area = page.locator('main div.touch-none').first();
      await area.scrollIntoViewIfNeeded();
      const bb = await area.boundingBox();
      const cx = bb.x + bb.width / 2, cy = bb.y + bb.height / 2, d = bb.width / 3;
      for (const [x1, y1, x2, y2] of [[cx, cy + d, cx, cy - d], [cx + d, cy, cx - d, cy], [cx, cy - d, cx, cy + d], [cx - d, cy, cx + d, cy]]) { await swipe(cdp, x1, y1, x2, y2); await sleep(300); }
      c.check('mobile 2048: swipes move tiles', num(await mainText(page), /手数:\s*(\d+)/) > before);
    }
    await shot(page, `sweep-mobile-${g}`);
    await page.context().close();
  }
}

(async () => {
  const c = checker('sweep');
  const errs = [];
  const b = await chromium.launch();
  const only = (process.env.ONLY || '').split(',').filter(Boolean);
  const run = (name, fn) => (!only.length || only.includes(name) ? fn(b, c, errs).catch((e) => c.check(`${name}: no exception`, false, e.message.split('\n').slice(0, 4).join(' '))) : null);
  await run('nav', navigation);
  await run('tetris', tetris);
  await run('2048', g2048);
  await run('snake', snake);
  await run('minesweeper', minesweeper);
  await run('reversi', reversi);
  await run('typing', typing);
  await run('mobile', mobileTouch);
  await b.close();
  c.report(errs);
})();
