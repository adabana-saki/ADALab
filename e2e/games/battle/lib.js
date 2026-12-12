/* eslint-disable @typescript-eslint/no-require-imports */
// Shared helpers for the online battle E2E scripts.
// Two (or three) browser contexts act as different users against a real battle worker.
const path = require('path');
const { chromium, BASE, OUT, attach, shot, checker, DESKTOP, MOBILE } = require('../common');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const RESULT_RE = /WIN!|LOSE|引き分け|DRAW/;
const tag = () => Math.random().toString(36).slice(2, 6).toUpperCase();

async function newPlayer(browser, game, name, errs, opts = {}) {
  const ctx = await browser.newContext(opts.context || (opts.mobile ? MOBILE : DESKTOP));
  const page = await ctx.newPage();
  page.on('dialog', (d) => d.dismiss().catch(() => {}));
  attach(page, name, errs);
  await page.goto(`${BASE}/games/${game}/battle`, { waitUntil: 'domcontentloaded' });
  page.qaName = opts.nickname || name;
  await fillName(page);
  return page;
}

// Fill the nickname, retrying until hydration has settled (the create button becomes enabled).
async function fillName(page) {
  const input = page.getByPlaceholder('名前を入力...');
  await input.waitFor({ timeout: 30000 });
  for (let i = 0; i < 20; i++) {
    await input.fill(page.qaName);
    await sleep(300);
    if ((await input.inputValue()) === page.qaName && (await page.locator('button', { hasText: /部屋を作る/ }).first().isEnabled())) return;
  }
  const btnState = await page.locator('button', { hasText: /部屋を作る/ }).first().isEnabled().catch((e) => 'missing: ' + e.message.split('\n')[0]);
  const body = (await page.evaluate(() => (document.querySelector('main') || document.body).innerText).catch(() => '')).slice(0, 300).replace(/\s+/g, ' ');
  throw new Error(`nickname could not be filled (value=${JSON.stringify(await input.inputValue().catch(() => null))}, create button enabled=${btnState}): ${body}`);
}

const text = (p) => p.evaluate(() => (document.querySelector('main') || document.body).innerText);
const btn = (p, re) => p.locator('button', { hasText: re });

async function waitText(p, re, timeout = 15000) {
  const end = Date.now() + timeout;
  while (Date.now() < end) {
    const t = await text(p).catch(() => '');
    if (re.test(t)) return t;
    await sleep(200);
  }
  return null;
}

async function clickBtn(p, re, { last = false, timeout = 10000 } = {}) {
  const l = btn(p, re);
  await l.first().waitFor({ timeout });
  await (last ? l.last() : l.first()).click();
}

// Room code is shown as a 6-char mono string in the waiting room.
async function readCode(p) {
  for (let i = 0; i < 40; i++) {
    const code = await p.evaluate(() => {
      const el = [...document.querySelectorAll('span.font-mono, span.tracking-widest')].find((e) => /^[A-Z0-9]{6}$/.test(e.textContent.trim()));
      return el ? el.textContent.trim() : null;
    });
    if (code) return code;
    await sleep(250);
  }
  return null;
}

async function createRoom(A) {
  await clickBtn(A, /部屋を作る/);
  return readCode(A);
}

async function joinRoom(B, code) {
  await clickBtn(B, /部屋に参加/);
  await B.getByPlaceholder('XXXXXX').fill(code);
  await clickBtn(B, /参加する/, { last: true });
}

async function quickMatch(p) {
  await clickBtn(p, /クイックマッチ|ランダムマッチ/);
}

// Both players in the waiting room with 2/2 players.
async function bothInRoom(A, B, timeout = 15000) {
  const a = await waitText(A, /\(2\/2\)/, timeout);
  const b = await waitText(B, /\(2\/2\)/, timeout);
  return !!(a && b);
}

async function ready(p) {
  const l = p.locator('button', { hasText: /^\s*準備完了\s*$/ });
  await l.last().waitFor({ timeout: 10000 });
  await l.last().click();
}

async function readyBoth(A, B) {
  await ready(A);
  await ready(B);
}

async function waitResult(p, timeout = 60000) {
  const t = await waitText(p, RESULT_RE, timeout);
  if (!t) return null;
  if (/引き分け|DRAW/.test(t) && !/WIN!|LOSE/.test(t)) return 'draw';
  if (/WIN!/.test(t)) return 'win';
  if (/LOSE/.test(t)) return 'lose';
  return 'draw';
}

async function rematch(p) {
  await clickBtn(p, /再戦する|もう一度/);
}

function session(suite) {
  const errs = [];
  const c = checker(suite);
  // 404 (bad code) and 400 (room full) responses are expected in these scenarios
  const report = () => c.report(errs.filter((e) => !/status of 40[04]/.test(e)));
  return { errs, check: c.check, report };
}

async function launch() {
  return chromium.launch({ headless: process.env.HEADED ? false : true });
}

module.exports = {
  fillName, path, BASE, OUT, sleep, RESULT_RE, tag, newPlayer, text, btn, waitText, clickBtn, readCode,
  createRoom, joinRoom, quickMatch, bothInRoom, ready, readyBoth, waitResult, rematch, session, launch, shot,
};
