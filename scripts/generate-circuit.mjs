// 動かない回路の絵（SVG）を作るスクリプト。Node 22.18 以上で動く。
//   node scripts/generate-circuit.mjs
// 配線の計算はトップの動く回路と同じ lib/lab/traces.ts を使うので、見た目がそろう。
//   circuit-a.svg     … トップのロゴの A（動く回路の準備ができるまでと、動かない端末用）
//   circuit-lines-0〜4.svg … 下層ページの見出しの背景に敷く線
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { buildTraces, TRACE_STRIDE } from '../lib/lab/traces.ts';

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 'images', 'lab');
fs.mkdirSync(OUT, { recursive: true });
const r = (v) => +v.toFixed(1);

function render(file, input, keep, style) {
  const { width, height } = input;
  const data = buildTraces({ avoid: [], pins: [], ...input });
  const lines = { 0: '', 1: '', 2: '' };
  const rings = { 0: '', 1: '' };
  let px = NaN;
  let py = NaN;
  for (let i = 0; i < data.length; i += TRACE_STRIDE) {
    const [x0, y0, x1, y1, , kind, , shape] = data.subarray(i, i + TRACE_STRIDE);
    if (!keep(kind)) continue;
    if (shape > 0.5) {
      const q = kind === 1 ? 1.9 : 4;
      rings[kind] += `M${r(x0 - q)} ${r(y0)}a${q} ${q} 0 1 0 ${q * 2} 0a${q} ${q} 0 1 0 ${-q * 2} 0`;
      px = NaN;
    } else {
      if (x0 !== px || y0 !== py) lines[kind] += `M${r(x0)} ${r(y0)}`;
      lines[kind] += `L${r(x1)} ${r(y1)}`;
      px = x1;
      py = y1;
    }
  }
  const stops = '<stop stop-color="#2bd0dc"/><stop offset="1" stop-color="#8a45e6"/>';
  const path_ = (d, w, o) => (d ? `<path d="${d}" stroke-width="${w}" opacity="${o}"/>` : '');
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" fill="none" stroke="url(#g)" stroke-linejoin="round">` +
    `<defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="${style.x1 ?? 0}" y1="0" x2="${style.x2}" y2="${style.y2}">${stops}</linearGradient></defs>` +
    path_(lines[0] + rings[0], 1.5, style.outer) + path_(lines[1] + rings[1], 2.2, 0.9) + path_(lines[2], 5, 1) +
    '</svg>\n';
  fs.writeFileSync(path.join(OUT, file), svg);
  console.log(file, `${(svg.length / 1024).toFixed(1)} KB`);
}

render('circuit-a.svg', { width: 900, height: 880, grid: 24, logo: { x: 450, y: 440, s: 438 } }, (kind) => kind > 0, { x2: 200, y2: 880, outer: 0.4 });
// 文字の入る左下をよけて、線が端子で終わるようにする（途中で切れて見えない）
const steps = Array.from({ length: 12 }, (_, i) => [0, 0 + i * 26, 330 + i * 72, 300]);
for (let n = 0; n < 5; n++)
  render(`circuit-lines-${n}.svg`, { width: 1200, height: 300, grid: 14, sparse: 44, seed: 5 + n * 37, avoid: [...steps, [0, 150, 1200, 300]] }, () => true, { x1: 560, x2: 1200, y2: 200, outer: 1 });
