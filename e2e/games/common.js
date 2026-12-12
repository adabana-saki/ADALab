/* eslint-disable @typescript-eslint/no-require-imports */
// Shared helpers for the mini-game QA scripts (not wired into CI).
// Playwright is resolved from PLAYWRIGHT_PATH if set, otherwise from node_modules.
const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_PATH || '@playwright/test');

const BASE = process.env.BASE || 'http://127.0.0.1:4173';
const OUT = process.env.OUT || path.join(__dirname, 'screenshots');
require('fs').mkdirSync(OUT, { recursive: true });

// Requests that are expected to fail on a local static server (API routes, analytics).
const IGNORED = /google|googletagmanager|\/api\/|status of 404|cloudflareinsights|ERR_|net::/i;

function attach(page, tag, errs) {
  page.on('pageerror', (e) => errs.push(`[${tag}] pageerror: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error' && !IGNORED.test(m.text())) errs.push(`[${tag}] console.error: ${m.text().slice(0, 300)}`);
  });
}

async function overflow(page) {
  return page.evaluate(() => {
    const sw = document.documentElement.scrollWidth;
    const iw = window.innerWidth;
    const offenders = [];
    if (sw > iw) {
      for (const el of document.querySelectorAll('body *')) {
        const r = el.getBoundingClientRect();
        if (r.right > iw + 1 && r.width > 0) offenders.push(`${el.tagName}.${String(el.className).slice(0, 60)} right=${Math.round(r.right)}`);
        if (offenders.length > 8) break;
      }
    }
    return { sw, iw, ok: sw <= iw, offenders };
  });
}

const shot = (page, name) => page.screenshot({ path: path.join(OUT, `${name}.png`) });

// Collects pass/fail results; call report() at the end to print and set the exit code.
function checker(suite) {
  const results = [];
  const check = (name, ok, detail = '') => {
    results.push({ name, ok: !!ok, detail });
    console.log(`${ok ? 'PASS' : 'FAIL'} [${suite}] ${name}${detail ? ` -- ${detail}` : ''}`);
  };
  const report = (errs = []) => {
    errs.forEach((e) => console.log('  ERR', e));
    check('no console errors', errs.length === 0, `${errs.length} error(s)`);
    const failed = results.filter((r) => !r.ok).length;
    console.log(`[${suite}] ${results.length - failed}/${results.length} passed`);
    if (failed) process.exitCode = 1;
  };
  return { check, report };
}

const DESKTOP = { viewport: { width: 1440, height: 900 }, locale: 'ja-JP' };
const MOBILE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: 'ja-JP' };
const SMALL = { viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true, locale: 'ja-JP' };

// Finds a React useState hook whose value matches the predicate (test-only introspection).
// Stores it in window.__qa = { h, dispatch }.
const findHookSrc = (predSrc) => `(() => {
  const pred = ${predSrc};
  const seen = new Set();
  for (const el of document.querySelectorAll('body *')) {
    const key = Object.keys(el).find(k => k.startsWith('__reactFiber$')); if (!key) continue;
    let f = el[key];
    while (f && !seen.has(f)) { seen.add(f);
      let h = f.memoizedState;
      while (h && typeof h === 'object') {
        if (h.queue && h.queue.dispatch && pred(h.memoizedState)) { window.__qa = { h, dispatch: h.queue.dispatch }; return true; }
        h = h.next;
      }
      f = f.return;
    }
  }
  return false;
})()`;

async function swipe(cdp, x1, y1, x2, y2, steps = 6) {
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x1, y: y1 }] });
  for (let i = 1; i <= steps; i++) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x1 + ((x2 - x1) * i) / steps, y: y1 + ((y2 - y1) * i) / steps }] });
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}

async function hideDocument(page) {
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true });
    Object.defineProperty(document, 'hidden', { value: true, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
    window.dispatchEvent(new Event('blur'));
  });
}

module.exports = { chromium, BASE, OUT, attach, overflow, shot, checker, DESKTOP, MOBILE, SMALL, findHookSrc, swipe, hideDocument };
