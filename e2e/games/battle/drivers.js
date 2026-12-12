/* eslint-disable @typescript-eslint/no-require-imports */
// Per-game drivers: how to tell a match is running, how to play it to the end,
// and what a freshly (re)started board looks like.
// play(W, L) tries to make W win and L lose; `deterministic` says whether that is guaranteed.
const { findHookSrc } = require('../common');
const { sleep, text, RESULT_RE } = require('./lib');

const done = async (...ps) => {
  for (const p of ps) if (RESULT_RE.test(await text(p).catch(() => ''))) return true;
  return false;
};

async function spamUntilResult(p, keys, { delay = 40, timeout = 90000, other } = {}) {
  const end = Date.now() + timeout;
  let i = 0;
  while (Date.now() < end) {
    await p.keyboard.press(keys[i++ % keys.length]).catch(() => {});
    await sleep(delay);
    if (i % 10 === 0 && (await done(p, ...(other ? [other] : [])))) return true;
  }
  return false;
}

const drivers = {
  tetris: {
    deterministic: true,
    playing: /ホールド[\s\S]*ネクスト/,
    fresh: (t) => /\(あなた\)\s*スコア\s*0\s*ライン\s*0/.test(t),
    async play(W, L) {
      // W drops two pieces so L sees an opponent update; L hard-drops until it tops out.
      for (let i = 0; i < 2; i++) { await W.keyboard.press('Space'); await sleep(300); }
      await sleep(800);
      const sync = /VS[\s\S]*スコア\s*[1-9]/.test(await text(L));
      const ended = await spamUntilResult(L, ['Space'], { delay: 120, other: W });
      return { ended, sync };
    },
  },
  2048: {
    deterministic: false,
    playing: /対戦相手[\s\S]*最大/,
    fresh: (t) => /手数: 0/.test(t),
    async play(W, L) {
      for (const k of ['ArrowUp', 'ArrowLeft', 'ArrowDown']) { await W.keyboard.press(k); await sleep(250); }
      await sleep(800);
      const sync = !/手数: ---/.test(await text(L));
      const ended = await spamUntilResult(L, ['ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight', 'ArrowLeft', 'ArrowUp'], { delay: 35, timeout: 170000, other: W });
      return { ended, sync };
    },
  },
  snake: {
    deterministic: true,
    playing: /長さ:/,
    fresh: (t) => (t.match(/長さ: 3/g) || []).length >= 2,
    // Both idle snakes start symmetric and hit the wall on the same tick (~2.5 s) = a legitimate draw.
    // Before a mid-match reload, steer the remaining player so it outlives the idle one.
    // Turning down alone is not enough: from (5,5) the bottom wall is also 25 cells away, so a
    // turn on the first tick still dies on the same tick as the opponent. Go down, then right
    // (row ~13-16, clear of the opponent's row 24): the wall is then ~35 ticks away.
    // Each key is pressed twice: a press right after the board appears can come before its keydown
    // listener is attached and be lost. The right turn runs in the background so the reload still
    // happens while the match is running.
    async keepAlive(p) {
      await p.keyboard.press('ArrowDown');
      await sleep(300);
      await p.keyboard.press('ArrowDown');
      (async () => {
        await sleep(700);
        await p.keyboard.press('ArrowRight');
        await sleep(200);
        await p.keyboard.press('ArrowRight');
      })().catch(() => {});
    },
    async play(W, L) {
      // L goes straight into the wall; W loops in a small square.
      const seq = ['ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight'];
      const end = Date.now() + 20000;
      let i = 0;
      while (Date.now() < end) {
        await W.keyboard.press(seq[i++ % 4]);
        await sleep(300);
        if (await done(W, L)) return { ended: true, sync: true };
      }
      return { ended: false, sync: true };
    },
  },
  typing: {
    deterministic: true,
    playing: /\(あなた\)\s*\d+\/\d+/,
    fresh: (t) => /\(あなた\)\s*0\/\d+/.test(t),
    async play(W, L) {
      const P = `s => s && Array.isArray(s.words) && s.words.length > 0 && 'currentWordIndex' in s`;
      const words = async (p) => { await p.evaluate(findHookSrc(P)); return p.evaluate(() => window.__qa.h.memoizedState); };
      // L types the first word so W can see the opponent's progress.
      let s = await words(L);
      const w0 = s.words[0];
      await L.locator('input').first().focus();
      await L.keyboard.type((w0.reading && s.words[0].romaji) || w0.text, { delay: 10 });
      await L.keyboard.press('Space');
      await sleep(600);
      const sync = /\s1\/\d+/.test((await text(W)).split('(あなた)')[1] || '');
      s = await words(W);
      await W.locator('input').first().focus();
      for (let i = s.currentWordIndex; i < s.words.length; i++) {
        await W.keyboard.type(s.words[i].text, { delay: 5 });
        await W.keyboard.press('Space');
        await sleep(30);
      }
      const end = Date.now() + 20000;
      while (Date.now() < end) { if (await done(W) && await done(L)) return { ended: true, sync }; await sleep(300); }
      return { ended: false, sync };
    },
  },
  minesweeper: {
    deterministic: false,
    playing: /開くモード|旗モード/,
    fresh: (t) => /00:00|0:00/.test(t),
    async play(W, L) {
      const cells = (p) => p.locator('div.grid.select-none > div');
      await cells(W).nth(0).click();
      await sleep(800);
      const sync = true;
      const n = await cells(L).count();
      const order = [...Array(n).keys()].sort(() => Math.random() - 0.5);
      for (const idx of order) {
        if (await done(L, W)) return { ended: true, sync };
        await cells(L).nth(idx).click({ timeout: 2000 }).catch(() => {});
        await sleep(60);
      }
      return { ended: await done(L, W), sync };
    },
  },
  othello: {
    deterministic: false,
    playing: /あなたの番|相手の番/,
    fresh: (t) => /\b2\b[\s\S]*\b2\b/.test(t),
    async play(W, L) {
      const end = Date.now() + 150000;
      let moves = 0;
      let sync = false;
      while (Date.now() < end) {
        if (await done(W, L)) return { ended: true, sync, moves };
        let moved = false;
        for (const p of [W, L]) {
          const cell = p.locator('[data-board-cell]:not([disabled])');
          if (await cell.count()) {
            await cell.first().click({ timeout: 2000 }).catch(() => {});
            moves++;
            moved = true;
            await sleep(350);
            if (moves === 1) {
              const other = p === W ? L : W;
              sync = /あなたの番/.test(await text(other));
            }
          }
        }
        if (!moved) await sleep(300);
      }
      return { ended: false, sync, moves };
    },
  },
};

module.exports = drivers;
