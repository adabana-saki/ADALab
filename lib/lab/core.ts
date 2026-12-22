/**
 * 動く背景（回路・立方体・コードの立体・フラスコ）の共通の土台。
 * ライブラリは使わず、WebGL2 をそのまま扱う。
 */

export type LabTheme = 'dark' | 'light';

export interface LabHandle {
  dispose: () => void;
  /** 立方体：見せる製品を番号で選ぶ（-1 で自動） */
  select?: (index: number) => void;
  /** クリックやキー操作で起こす動き（吹きこぼし・形の切り替えなど） */
  poke?: () => void;
}

export interface LabOptions {
  /** 立方体・フラスコで使う画像の URL */
  images?: string[];
  /** 最初の1枚を描いたときに呼ぶ */
  onReady: () => void;
  /** 描けなくなったときに呼ぶ（代わりの静止画を出す）。retry は、あとで作り直せば描ける見込みがあるか */
  onFail: (retry?: boolean) => void;
  /** 立方体：見せている製品が変わったときに呼ぶ */
  onShow?: (index: number) => void;
}

export type LabMount = (canvas: HTMLCanvasElement, options: LabOptions) => LabHandle;

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const isSmall = () => window.innerWidth < 768;
export const isTouch = () => window.matchMedia('(hover: none)').matches;

export type Uniforms = Record<string, WebGLUniformLocation | null>;
export interface Program {
  p: WebGLProgram;
  u: Uniforms;
}

const HEADER =
  '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;precision highp sampler2DShadow;\n';

/** シェーダーを組み立てる。失敗したら例外にして、呼び出し側で静止画へ切り替える */
export function program(gl: WebGL2RenderingContext, vs: string, fs: string): Program {
  const p = gl.createProgram();
  if (!p) throw new Error('lab: createProgram failed');
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vs],
    [gl.FRAGMENT_SHADER, fs],
  ] as const) {
    const s = gl.createShader(type);
    if (!s) throw new Error('lab: createShader failed');
    gl.shaderSource(s, HEADER + src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(`lab: ${gl.getShaderInfoLog(s)}`);
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(`lab: ${gl.getProgramInfoLog(p)}`);
  const u: Uniforms = {};
  const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) as number;
  for (let i = 0; i < n; i++) {
    const info = gl.getActiveUniform(p, i);
    if (info) u[info.name.replace('[0]', '')] = gl.getUniformLocation(p, info.name);
  }
  return { p, u };
}

export const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`lab: ${src}`));
    image.src = src;
  });

/** 同じ大きさの絵を層に重ねたテクスチャ */
export function textureArray(gl: WebGL2RenderingContext, size: number, layers: number) {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex);
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.floor(Math.log2(size)) + 1, gl.RGBA8, size, size, layers);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const x = c.getContext('2d');
  return {
    tex,
    put(layer: number, paint: (ctx: CanvasRenderingContext2D, size: number) => void) {
      if (!x) return;
      x.clearRect(0, 0, size, size);
      paint(x, size);
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex);
      gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, layer, size, size, 1, gl.RGBA, gl.UNSIGNED_BYTE, c);
      gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    },
  };
}

export interface Pointer {
  /** 画面上の位置（CSS の px）。ばねで遅れて追いかける */
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** 0=いない 1=いる */
  on: number;
}

export interface Frame {
  t: number;
  dt: number;
  /** 描画バッファの大きさ */
  w: number;
  h: number;
  /** CSS の大きさ */
  cw: number;
  ch: number;
  scale: number;
  /** 動きを減らす設定。1回だけ描けばよい */
  still: boolean;
  theme: LabTheme;
  pointer: Pointer;
}

interface StageConfig {
  canvas: HTMLCanvasElement;
  options: LabOptions;
  antialias?: boolean;
  /** 奥行きの判定を使うか（使わない背景では、その分のメモリを節約する） */
  depth?: boolean;
  maxDpr?: number;
  /** タッチ端末での上限（電池のため） */
  touchFps?: number;
  /**
   * ページ全体に広がる背景。canvas は画面より少し大きいだけにして、スクロールに合わせて置き直す。
   * 固定表示と違って canvas がページと一緒に動くので、スマホでも線と文字がずれない。
   */
  roam?: boolean;
  setup: (gl: WebGL2RenderingContext, api: StageApi) => (f: Frame) => void;
}

export interface StageApi {
  signal: AbortSignal;
  /** 止まっているとき（動きを減らす設定）に、もう一度だけ描く */
  redraw: () => void;
  /** roam のとき、いまの canvas の上端（ページ内の px） */
  top: () => number;
}

const MAX_PIXELS = 6e6;

export function createStage({ canvas, options, antialias = true, depth = false, maxDpr = 2, touchFps = 60, roam = false, setup }: StageConfig): LabHandle {
  const abort = new AbortController();
  const { signal } = abort;
  // 描画をソフトウェアで肩代わりしている端末では、動かすとページ全体が固まるので静止画にする
  const gl = canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: true, antialias, depth, alpha: true, premultipliedAlpha: true, powerPreference: 'low-power' });
  if (!gl) {
    options.onFail();
    return { dispose: () => undefined };
  }

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  /** 端末の設定か、フッターのボタンで動きを止めているか */
  const stopped = () => motion.matches || root.dataset.labMotion === 'off';
  const theme = (): LabTheme => (root.classList.contains('light') ? 'light' : 'dark');
  const pointer: Pointer = { x: 0, y: 0, vx: 0, vy: 0, on: 0 };
  let tx = 0;
  let ty = 0;
  let inside = 0;
  let raf = 0;
  let last = 0;
  let t = 0;
  let top = 0;
  let wide = 0;
  let tall = 0;
  let visible = true;
  let ready = false;
  let dead = false;
  let dirty = true;
  let base = 1;
  let shrink = 1;
  /** 画面の細かさ。大きな画面では、全体の画素数が増えすぎないようにする */
  const measure = () => {
    const area = Math.max(1, canvas.clientWidth * canvas.clientHeight);
    base = Math.min(window.devicePixelRatio || 1, isSmall() ? Math.min(maxDpr, 1.75) : maxDpr, Math.sqrt(MAX_PIXELS / area));
  };

  // 重いときは解像度を下げる。下げても速くならない端末では元に戻し、以後は触らない。
  // 読み込み直後や、別のタブから戻った直後のもたつきは数えない
  const target = Math.max(1 / 60, isTouch() ? 1 / touchFps : 0);
  let skip = 60;
  let sum = 0;
  let count = 0;
  let before = 0;
  let settled = false;
  let stuck = 0;
  const adapt = (raw: number) => {
    // 1枚に0.2秒以上かかる状態が1.5秒続いたら、まず解像度を半分にし、それでも遅ければ静止画に戻す
    stuck = raw > 0.2 ? stuck + Math.min(raw, 0.75) : 0;
    if (stuck >= 1.5) {
      if (shrink <= 0.5) return fail();
      shrink = 0.5;
      stuck = 0;
      settled = true;
    }
    if (settled || raw > 0.25) return;
    if (skip > 0) {
      skip--;
      return;
    }
    sum += raw;
    count++;
    if (count < 45) return;
    const mean = sum / count;
    sum = 0;
    count = 0;
    if (before && mean > before * 0.88) {
      shrink = Math.min(1, shrink / 0.75);
      settled = true;
    } else if (mean > target * 1.45 && shrink > 0.45) {
      before = mean;
      shrink *= 0.75;
    } else settled = true;
  };

  const fail = (retry = false) => {
    if (dead) return;
    dead = true;
    cancelAnimationFrame(raf);
    options.onFail(retry);
  };

  let draw: ((f: Frame) => void) | null = null;

  /** 前の1枚をグラフィック側が描き終えるまで、次を頼まない（遅い端末で仕事がたまり、ページごと固まるのを防ぐ） */
  let fence: WebGLSync | null = null;
  const busy = () => {
    if (!fence) return false;
    if (gl.clientWaitSync(fence, 0, 0) === gl.TIMEOUT_EXPIRED) return true;
    gl.deleteSync(fence);
    fence = null;
    return false;
  };

  const paint = (now: number) => {
    if (!draw || dead) return;
    const raw = last ? (now - last) / 1000 : 0.016;
    last = now;
    const dt = Math.min(raw, 0.05);
    const still = stopped();
    if (!still) {
      t += dt;
      adapt(raw);
      if (dead) return;
    }
    const k = 1 - Math.exp(-dt * 7);
    const px = pointer.x;
    const py = pointer.y;
    pointer.x += (tx - pointer.x) * k;
    pointer.y += (ty - pointer.y) * k;
    pointer.on += ((still ? 0 : inside) - pointer.on) * k;
    pointer.vx = (pointer.x - px) / Math.max(dt, 0.001);
    pointer.vy = (pointer.y - py) / Math.max(dt, 0.001);

    if (roam && canvas.parentElement) {
      const box = canvas.parentElement.getBoundingClientRect();
      const vh = window.innerHeight;
      // スマホのアドレスバーの出入りで描画バッファを作り直さないよう、横幅が同じあいだは大きくするだけ
      if (box.width !== wide) {
        wide = box.width;
        tall = 0;
      }
      tall = Math.max(tall, Math.round(vh * 1.6));
      const height = Math.min(tall, Math.max(1, Math.round(box.height)));
      top = Math.round(clamp(-box.top - (height - vh) / 2, 0, Math.max(0, box.height - height)));
      if (canvas.style.height !== `${height}px`) canvas.style.height = `${height}px`;
      canvas.style.transform = `translate3d(0,${top}px,0)`;
    }
    const cw = canvas.clientWidth;
    const ch = canvas.clientHeight;
    if (!cw || !ch) return;
    measure();
    const scale = base * shrink;
    const w = Math.max(1, Math.round(cw * scale));
    const h = Math.max(1, Math.round(ch * scale));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    draw({ t, dt, w, h, cw, ch, scale, still, theme: theme(), pointer });
    fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    if (!ready) {
      ready = true;
      options.onReady();
    }
  };

  const gap = isTouch() ? 1000 / touchFps - 4 : 0;
  const tick = (now: number) => {
    raf = 0;
    if (dead || document.hidden || !visible) return;
    if (stopped() && !dirty) return;
    if (busy()) {
      raf = requestAnimationFrame(tick);
      return;
    }
    if (now - last >= gap || dirty) {
      dirty = false;
      paint(now);
    }
    if (!stopped()) raf = requestAnimationFrame(tick);
  };
  const wake = () => {
    if (!raf && !dead) {
      last = 0;
      skip = Math.max(skip, 20);
      raf = requestAnimationFrame(tick);
    }
  };
  const redraw = () => {
    dirty = true;
    wake();
  };

  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType === 'touch') return;
      tx = e.clientX;
      ty = e.clientY;
      if (!inside) {
        pointer.x = tx;
        pointer.y = ty;
      }
      inside = 1;
    },
    { passive: true, signal }
  );
  root.addEventListener('pointerleave', () => { inside = 0; }, { signal });
  document.addEventListener('visibilitychange', wake, { signal });
  motion.addEventListener('change', redraw, { signal });
  if (roam) window.addEventListener('scroll', () => { if (stopped()) redraw(); }, { passive: true, signal });
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); fail(true); }, { signal });
  const io = new IntersectionObserver((entries) => {
    visible = entries.some((e) => e.isIntersecting);
    if (visible) wake();
  });
  io.observe(roam && canvas.parentElement ? canvas.parentElement : canvas);
  const ro = new ResizeObserver(redraw);
  ro.observe(canvas.parentElement ?? canvas);
  const mo = new MutationObserver(redraw);
  mo.observe(root, { attributes: true, attributeFilter: ['class', 'data-lab-motion'] });

  try {
    draw = setup(gl, { signal, redraw, top: () => top });
  } catch (error) {
    console.warn(error);
    fail();
  }
  wake();

  return {
    dispose: () => {
      dead = true;
      cancelAnimationFrame(raf);
      abort.abort();
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}

/** ロゴの色：上が水色、下が紫。暗い画面と明るい画面で濃さを変える */
export const LAB_HUE = `uniform float light;
vec3 aqua(){return mix(vec3(.17,.86,.90),vec3(.02,.46,.54),light);}
vec3 violet(){return mix(vec3(.66,.30,1.),vec3(.42,.14,.80),light);}
vec3 hue(float k){return mix(aqua(),violet(),clamp(k,0.,1.));}
`;
