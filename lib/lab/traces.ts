/**
 * 回路の配線。文字やカードをよけながら、45度ずつ曲がって伸びる線を作る。
 * DOM に触らない計算だけの関数なので、静止画の書き出し（scripts/generate-circuit.ts）でも同じものを使う。
 */

/** [左, 上, 右, 下] */
export type Rect = [number, number, number, number];
type Point = [number, number];

export interface TraceInput {
  width: number;
  height: number;
  /** 線の間隔（px） */
  grid: number;
  /** よける場所 */
  avoid: Rect[];
  /** 端子を付けるカードなど */
  pins: Rect[];
  /** ロゴの A を置く場所。中心と、高さの半分 */
  logo?: { x: number; y: number; s: number };
  /** 余白を埋める線の多さ（小さいほど多い） */
  sparse?: number;
  /** この高さ（px）より下は、線を半分以下に減らす */
  calmBelow?: number;
  seed?: number;
}

/** 1本あたりの数：x0, y0, x1, y1, 始まりからの長さ, 種類(0外 1Aの中 2Aの輪郭), 乱数, 形(0線 1輪 2端子) */
export const TRACE_STRIDE = 8;

const DIR: Point[] = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
/** 曲がったあと、最低これだけは直進する（細かいギザギザを作らない） */
const STRAIGHT = 3;

interface Grid {
  g: number;
  nx: number;
  ny: number;
  occ: Uint8Array;
}

/** A の足の中心線。v は上端 -1、下端 1 */
const leg = (v: number) => 0.1 + (v + 1) * 0.36;
export const inLogo = (u: number, v: number) =>
  v >= -1 && v <= 1 && (Math.abs(Math.abs(u) - leg(v)) < 0.2 || (Math.abs(v - 0.3) < 0.13 && Math.abs(u) < 0.55));

export function buildTraces({ width, height, grid, avoid, pins, logo, sparse = 40, calmBelow = Infinity, seed = 11 }: TraceInput): Float32Array {
  const out: number[] = [];
  let state = seed;
  const rnd = () => (state = (state * 16807) % 2147483647) / 2147483647;
  const newGrid = (g: number, h: number): Grid => {
    const nx = Math.ceil(width / g) + 1;
    const ny = Math.ceil(h / g) + 1;
    return { g, nx, ny, occ: new Uint8Array(nx * ny) };
  };
  const taken = (q: Grid, i: number, j: number) => i < 0 || j < 0 || i >= q.nx || j >= q.ny || q.occ[j * q.nx + i] === 1;

  const main = newGrid(grid, height);
  for (const [l, t, r, b] of avoid)
    for (let j = Math.max(0, Math.floor(t / grid)); j <= Math.min(main.ny - 1, Math.ceil(b / grid)); j++)
      for (let i = Math.max(0, Math.floor(l / grid)); i <= Math.min(main.nx - 1, Math.ceil(r / grid)); i++) main.occ[j * main.nx + i] = 1;

  const hit = (x: number, y: number) => (logo ? inLogo((x - logo.x) / logo.s, (y - logo.y) / logo.s) : false);

  const trace = (q: Grid, i0: number, j0: number, d0: number, max: number, kind: 0 | 1, base: number) => {
    const { g } = q;
    const inside = kind === 1;
    const free = (i: number, j: number) => !taken(q, i, j) && (!inside || hit(i * g, j * g));
    const open = (i: number, j: number, d: number, n: number) => {
      const [a, b] = DIR[d];
      for (let k = 1; k <= n; k++) {
        if (!free(i + a * k, j + b * k)) return false;
        // 斜めに進むとき、別の斜め線とは交差させない
        if (a && b && taken(q, i + a * k, j + b * (k - 1)) && taken(q, i + a * (k - 1), j + b * k)) return false;
      }
      return true;
    };
    let i = i0;
    let j = j0;
    let d = d0;
    let run = 0;
    /** 始めの向きから何回曲がったか。渦を巻かないように、左右90度までにする */
    let bend = 0;
    const pts: Point[] = [[i, j]];
    const mine: number[] = [j * q.nx + i];
    q.occ[j * q.nx + i] = 1;
    for (let n = 0; n < max; n++) {
      const ahead = open(i, j, d, 1);
      const may = run >= STRAIGHT || pts.length === 1;
      if (may && (!ahead || rnd() < 0.14)) {
        const turns = (rnd() < 0.5 ? [1, -1] : [-1, 1]).filter((k) => Math.abs(bend + k) <= 2 && open(i, j, (d + k + 8) % 8, STRAIGHT));
        // ページは下へ読むので、下向きを少しだけ好む
        const down = turns.find((k) => DIR[(d + k + 8) % 8][1] > 0);
        const next = rnd() < 0.6 ? (down ?? turns[0]) : turns[0];
        if (next !== undefined) {
          d = (d + next + 8) % 8;
          bend += next;
          run = 0;
        } else if (!ahead) break;
      } else if (!ahead) break;
      i += DIR[d][0];
      j += DIR[d][1];
      run++;
      q.occ[j * q.nx + i] = 1;
      mine.push(j * q.nx + i);
      pts.push([i, j]);
    }
    if (pts.length < 5) {
      for (const m of mine.slice(1)) q.occ[m] = 0;
      return;
    }
    const z = rnd();
    let len = 0;
    let a = pts[0];
    for (let k = 1; k < pts.length; k++) {
      const p = pts[k - 1];
      const c = pts[k];
      const n = pts[k + 1];
      if (n && n[0] - c[0] === c[0] - p[0] && n[1] - c[1] === c[1] - p[1]) continue;
      out.push(a[0] * g, a[1] * g, c[0] * g, c[1] * g, base + len, kind, z, 0);
      len += Math.hypot(c[0] - a[0], c[1] - a[1]) * g;
      a = c;
    }
    out.push(pts[0][0] * g, pts[0][1] * g, 0, 0, base, kind, z, inside ? 1 : 2);
    out.push(a[0] * g, a[1] * g, 0, 0, base + len, kind, z, 1);
  };

  const shuffled = <T,>(list: T[]) => {
    for (let k = list.length - 1; k > 0; k--) {
      const m = Math.floor(rnd() * (k + 1));
      [list[k], list[m]] = [list[m], list[k]];
    }
    return list;
  };

  // 1) A の中を細かい回路で埋め、輪郭を引き、縁から外へ伸ばす
  if (logo) {
    const fine = newGrid(Math.max(5, logo.s / 36), Math.min(height, logo.y + logo.s + grid));
    const cells: Point[] = [];
    for (let j = 0; j < fine.ny; j++) for (let i = 0; i < fine.nx; i++) if (hit(i * fine.g, j * fine.g)) cells.push([i, j]);
    for (const [i, j] of shuffled(cells)) if (!taken(fine, i, j)) trace(fine, i, j, [0, 2, 4, 6, 1, 3][Math.floor(rnd() * 6)], 30, 1, 0);

    const at = (u: number, v: number): Point => [logo.x + u * logo.s, logo.y + v * logo.s];
    const loop = (q: Point[]) =>
      q.forEach((a, k) => {
        const b = q[(k + 1) % q.length];
        out.push(a[0], a[1], b[0], b[1], 0, 2, 0.31, 0);
      });
    loop([at(-0.3, -1), at(0.3, -1), at(leg(1) + 0.2, 1), at(leg(1) - 0.2, 1), at(leg(0.43) - 0.2, 0.43), at(-leg(0.43) + 0.2, 0.43), at(-leg(1) + 0.2, 1), at(-leg(1) - 0.2, 1)]);
    loop([at(0, -0.72), at(leg(0.17) - 0.2, 0.17), at(-leg(0.17) + 0.2, 0.17)]);

    const ring: Point[] = [];
    const last = Math.min(main.ny - 1, Math.ceil((logo.y + logo.s) / grid) + 1);
    for (let j = 0; j <= last; j++)
      for (let i = 0; i < main.nx; i++) {
        const x = i * grid;
        const y = j * grid;
        if (hit(x, y) || DIR.some(([a, b]) => hit(x + a * grid * 1.1, y + b * grid * 1.1))) {
          main.occ[j * main.nx + i] = 1;
          ring.push([i, j]);
        }
      }
    const rim: [number, number, number][] = [];
    for (const [i, j] of ring) for (let d = 0; d < 8; d++) if (!taken(main, i + DIR[d][0], j + DIR[d][1])) rim.push([i + DIR[d][0], j + DIR[d][1], d]);
    shuffled(rim).forEach(([i, j, d], k) => {
      if (k % 2 === 0 && !taken(main, i, j)) trace(main, i, j, d, 40 + rnd() * 160, 0, 60);
    });
  }

  // 2) カードの縁の端子から外へ
  for (const [l, t, r, b] of pins)
    for (let x = l + 24; x < r - 18; x += grid * 2)
      for (const [y, d] of [[t - grid, 6], [b + grid, 2]]) {
        const i = Math.round(x / grid);
        const j = Math.round(y / grid);
        if (rnd() < 0.7 && !taken(main, i, j)) trace(main, i, j, d, 20 + rnd() * 90, 0, 160);
      }

  // 3) 余白。帯ごとに乱数を決め直すので、下のほうの高さが変わっても上の絵は変わらない
  const band = Math.max(8, Math.round(600 / grid));
  for (let top = 0, n = 0; top < main.ny; top += band, n++) {
    state = seed * 7919 + n * 104729 + 1;
    const rows = Math.min(band, main.ny - top);
    const thin = top * grid >= calmBelow ? 2.6 : 1;
    for (let k = 0; k < (main.nx * rows) / (sparse * thin); k++) {
      const i = Math.floor(rnd() * main.nx);
      const j = top + Math.floor(rnd() * rows);
      if (!taken(main, i, j)) trace(main, i, j, Math.floor(rnd() * 8), 14 + rnd() * 70, 0, 200 + rnd() * 400);
    }
  }
  return new Float32Array(out);
}
