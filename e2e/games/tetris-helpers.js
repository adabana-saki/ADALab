/* eslint-disable @typescript-eslint/no-require-imports */
// Finds TetrisGame's gameState ref via the React fiber of the main canvas (test-only introspection).
const findState = `(() => {
  const c = document.querySelector('canvas.border-4');
  const key = Object.keys(c).find(k => k.startsWith('__reactFiber$'));
  let f = c[key];
  while (f) {
    let h = f.memoizedState;
    while (h) { const v = h.memoizedState; if (v && v.current && v.current.field && v.current.stats) return v.current; h = h.next; }
    f = f.return;
  }
  return null;
})()`;

async function startTetris(page, tap = false) {
  const act = tap ? 'tap' : 'click';
  await page.getByRole('button', { name: /^(スタート|もう一度)$/ }).first()[act]();
  await page.getByRole('button', { name: /エンドレス/ }).first()[act]();
  await page.waitForTimeout(3800); // countdown
}

const snapshot = (page) => page.evaluate(`(() => { const s = ${findState}; return {
  x: s.tetroX, y: s.tetroY, type: s.tetroType, rotation: s.rotation, score: s.stats.score, lines: s.stats.lines,
  paused: s.isPaused, over: s.gameOver, hold: s.holdType, canHold: s.canHold, play: s.stats.playTime,
  filled: s.field.map(r => r.filter(Boolean).length) }; })()`);

module.exports = { findState, startTetris, snapshot };
