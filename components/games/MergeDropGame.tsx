'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArcadeLeaderboard } from '@/components/games/ArcadeLeaderboard';
import {
  COLS,
  ROWS,
  emptyGrid,
  fallSpeed,
  landingRow,
  maxValue,
  nextValue,
  place,
  type Grid,
} from '@/lib/merge-drop-engine';

/**
 * 2048テトリス。上から落ちてくる数字ブロックを ← → で動かし、同じ数字と合体させる。
 * 盤面のロジックは lib/merge-drop-engine.ts。ここは落下のタイマーと表示と操作だけ。
 */

type Phase = 'ready' | 'playing' | 'over';

interface Falling {
  col: number;
  /** 上からの位置（行）。-1 は盤面の上の待機位置 */
  y: number;
  value: number;
  /** 置ける列がないまま上で待っている秒数 */
  stuck?: number;
}

interface State {
  grid: Grid;
  falling: Falling | null;
  next: number;
  score: number;
  best: number;
  maxTile: number;
  chainBest: number;
  /** 直近の合体（表示用） */
  flash: { key: number; cells: string[]; text: string } | null;
  /** 置けなくなった（ゲームオーバー） */
  over: boolean;
}

const BEST_KEY = 'adalab.merge-drop.best';
const SPAWN_COL = Math.floor(COLS / 2);
const SOFT_DROP_SPEED = 14;

const COLORS: Record<number, [string, string]> = {
  2: ['#eee4da', '#776e65'],
  4: ['#ede0c8', '#776e65'],
  8: ['#f2b179', '#ffffff'],
  16: ['#f59563', '#ffffff'],
  32: ['#f67c5f', '#ffffff'],
  64: ['#f65e3b', '#ffffff'],
  128: ['#edcf72', '#ffffff'],
  256: ['#edcc61', '#ffffff'],
  512: ['#edc850', '#ffffff'],
  1024: ['#edc53f', '#ffffff'],
  2048: ['#edc22e', '#ffffff'],
};

function tileStyle(v: number): React.CSSProperties {
  const [bg, fg] = COLORS[v] ?? ['#3c3a32', '#ffffff'];
  return { backgroundColor: bg, color: fg };
}

function fontSize(v: number): string {
  if (v >= 10000) return 'text-base';
  if (v >= 1000) return 'text-lg';
  if (v >= 100) return 'text-xl';
  return 'text-2xl';
}

function readBest(): number {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

function writeBest(v: number) {
  try {
    localStorage.setItem(BEST_KEY, String(v));
  } catch {
    /* 保存できない環境では記録しないだけ */
  }
}

function initialState(best = 0): State {
  return { grid: emptyGrid(), falling: null, next: 2, score: 0, best, maxTile: 0, chainBest: 0, flash: null, over: false };
}

export function MergeDropGame() {
  const [phase, setPhase] = useState<Phase>('ready');
  const [st, setSt] = useState<State>(() => initialState());
  const stRef = useRef(st);
  const phaseRef = useRef(phase);
  const softDrop = useRef(false);
  const boardRef = useRef<HTMLDivElement>(null);
  stRef.current = st;
  phaseRef.current = phase;

  useEffect(() => {
    setSt((s) => ({ ...s, best: readBest() }));
  }, []);

  const spawn = useCallback((s: State): State => {
    const value = s.next;
    return { ...s, falling: { col: SPAWN_COL, y: -1, value }, next: nextValue(Math.max(s.maxTile, value)) };
  }, []);

  /** 落下中のブロックをその列に確定させる */
  const land = useCallback(
    (s: State): State => {
      if (!s.falling) return s;
      const result = place(s.grid, s.falling.col, s.falling.value);
      if (!result) {
        // 列が埋まっていて置けない
        return { ...s, falling: null, over: true };
      }
      const score = s.score + result.gained;
      const chain = result.events.length;
      const last = result.events[result.events.length - 1];
      const flash = last
        ? {
            key: Date.now(),
            cells: result.events.map((e) => `${e.at.row},${e.at.col}`),
            text: chain >= 2 ? `${chain} 連鎖！ +${result.gained}` : `+${result.gained}`,
          }
        : s.flash;
      const next: State = {
        ...s,
        grid: result.grid,
        falling: null,
        score,
        maxTile: Math.max(s.maxTile, maxValue(result.grid)),
        chainBest: Math.max(s.chainBest, chain),
        flash,
      };
      return spawn(next);
    },
    [spawn],
  );

  const start = useCallback(() => {
    softDrop.current = false;
    setSt((s) => spawn({ ...initialState(s.best), next: nextValue(2) }));
    setPhase('playing');
    boardRef.current?.focus();
  }, [spawn]);

  // ゲームオーバーになったら止めて、自己ベストを保存する
  useEffect(() => {
    if (!st.over || phase !== 'playing') return;
    setPhase('over');
    if (st.score > st.best) {
      writeBest(st.score);
      setSt((s) => ({ ...s, best: s.score }));
    }
  }, [st.over, st.score, st.best, phase]);

  // 落下のタイマー
  useEffect(() => {
    if (phase !== 'playing') return;
    let raf = 0;
    let prev = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      setSt((s) => {
        if (!s.falling || s.over || phaseRef.current !== 'playing') return s;
        const target = landingRow(s.grid, s.falling.col);
        if (target < 0) {
          // 真下の列が埋まっている。少しだけ待って、ほかの列へ動かす時間をあげる
          const stuck = (s.falling.stuck ?? 0) + dt;
          if (stuck >= 1.5) return land(s);
          return { ...s, falling: { ...s.falling, y: -1, stuck } };
        }
        const speed = softDrop.current ? SOFT_DROP_SPEED : fallSpeed(s.score);
        const y = s.falling.y + speed * dt;
        if (y >= target) return land({ ...s, falling: { ...s.falling, y: target } });
        return { ...s, falling: { ...s.falling, y } };
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase, land]);

  const move = useCallback((dir: -1 | 1) => {
    setSt((s) => {
      if (!s.falling) return s;
      const col = s.falling.col + dir;
      if (col < 0 || col >= COLS) return s;
      // 今ブロックがいる高さに、移動先の列のブロックがあれば動けない
      const row = Math.ceil(s.falling.y);
      if (row >= 0 && s.grid[row][col] !== 0) return s;
      return { ...s, falling: { ...s.falling, col, stuck: 0 } };
    });
  }, []);

  const hardDrop = useCallback(
    (col?: number) => {
      setSt((s) => {
        if (!s.falling) return s;
        let c = s.falling.col;
        if (col !== undefined) {
          // タップした列まで、途中が塞がっていなければ動かす
          const row = Math.ceil(s.falling.y);
          const step = col > c ? 1 : -1;
          while (c !== col) {
            const nc = c + step;
            if (row >= 0 && s.grid[row][nc] !== 0) break;
            c = nc;
          }
        }
        return land({ ...s, falling: { ...s.falling, col: c, y: landingRow(s.grid, c) } });
      });
    },
    [land],
  );

  // キーボード
  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (phaseRef.current !== 'playing') {
        if ((e.key === 'Enter' || e.key === ' ') && document.activeElement === boardRef.current) {
          e.preventDefault();
          start();
        }
        return;
      }
      const k = e.key;
      if (k === 'ArrowLeft' || k === 'a' || k === 'A') move(-1);
      else if (k === 'ArrowRight' || k === 'd' || k === 'D') move(1);
      else if (k === 'ArrowDown' || k === 's' || k === 'S') softDrop.current = true;
      else if (k === ' ' || k === 'ArrowUp' || k === 'w' || k === 'W') hardDrop();
      else return;
      e.preventDefault();
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') softDrop.current = false;
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, [move, hardDrop, start]);

  const flashSet = new Set(st.flash?.cells ?? []);
  const finished = useMemo(
    () => (phase === 'over' ? { score: st.score, detail: { max: st.maxTile, chain: st.chainBest } } : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 終わった瞬間の値だけを使う
    [phase],
  );

  return (
    <div className="mx-auto grid max-w-4xl gap-8 md:grid-cols-[340px_1fr]">
      <div className="mx-auto w-full max-w-[340px]">
        <div
          ref={boardRef}
          tabIndex={0}
          role="application"
          aria-label="2048テトリスの盤面。左右キーで動かし、スペースで落とす"
          className="relative overflow-hidden rounded-md border border-border bg-[#bbada0] p-1.5 outline-none focus-visible:ring-2 focus-visible:ring-accent"
          style={{ aspectRatio: `${COLS} / ${ROWS + 1}` }}
        >
          {/* 待機位置（盤面の上の1段） */}
          <div className="relative h-full">
            <div className="grid h-full gap-1.5" style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)`, gridTemplateRows: `repeat(${ROWS + 1}, 1fr)` }}>
              {Array.from({ length: COLS }, (_, c) => (
                <button
                  key={`top-${c}`}
                  type="button"
                  tabIndex={-1}
                  aria-label={`${c + 1}列目に落とす`}
                  onClick={() => phase === 'playing' && hardDrop(c)}
                  className="rounded bg-black/10"
                />
              ))}
              {st.grid.map((row, r) =>
                row.map((v, c) => (
                  <button
                    key={`${r}-${c}-${flashSet.has(`${r},${c}`) ? st.flash?.key : ''}`}
                    type="button"
                    tabIndex={-1}
                    aria-label={v ? `${v}` : `${c + 1}列目に落とす`}
                    onClick={() => phase === 'playing' && hardDrop(c)}
                    className={`flex items-center justify-center rounded font-bold tnum ${v ? fontSize(v) : 'bg-[#cdc1b4]'} ${
                      flashSet.has(`${r},${c}`) ? 'animate-[merge-pop_220ms_ease-out]' : ''
                    }`}
                    style={v ? tileStyle(v) : undefined}
                  >
                    {v || ''}
                  </button>
                )),
              )}
            </div>

            {/* 落下中のブロック */}
            {st.falling && (
              <div
                aria-hidden
                className={`pointer-events-none absolute flex items-center justify-center rounded font-bold tnum shadow-lg ${fontSize(st.falling.value)}`}
                style={{
                  ...tileStyle(st.falling.value),
                  width: `calc((100% - ${(COLS - 1) * 6}px) / ${COLS})`,
                  height: `calc((100% - ${ROWS * 6}px) / ${ROWS + 1})`,
                  left: `calc(${st.falling.col} * ((100% - ${(COLS - 1) * 6}px) / ${COLS} + 6px))`,
                  top: `calc(${st.falling.y + 1} * ((100% - ${ROWS * 6}px) / ${ROWS + 1} + 6px))`,
                }}
              >
                {st.falling.value}
              </div>
            )}
          </div>

          {st.flash && phase === 'playing' && (
            <p key={st.flash.key} className="pointer-events-none absolute inset-x-0 top-2 text-center font-mono text-sm font-semibold text-white drop-shadow animate-[fade-up_900ms_ease-out_forwards]">
              {st.flash.text}
            </p>
          )}

          {phase !== 'playing' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-background/85 p-4 text-center">
              {phase === 'over' ? (
                <>
                  <p className="font-mono text-sm text-accent">GAME OVER</p>
                  <p className="text-2xl font-semibold tnum">{st.score.toLocaleString()} 点</p>
                  <p className="text-sm text-muted-foreground">
                    最大 {st.maxTile} ・ 最大 {st.chainBest} 連鎖
                    {st.score > 0 && st.score >= st.best ? ' ・ 自己ベスト！' : ''}
                  </p>
                </>
              ) : (
                <p className="text-sm leading-relaxed text-muted-foreground">
                  落ちてくる数字を同じ数字の隣に落として合体。
                  <br />
                  列が上まで埋まったら終わりです。
                </p>
              )}
              <button type="button" onClick={start} className="btn btn-primary h-9 px-4 text-sm">
                {phase === 'over' ? 'もう一度' : 'スタート'}
              </button>
            </div>
          )}
        </div>

        {/* スマホ用の操作 */}
        <div className="mt-3 grid grid-cols-3 gap-2 md:hidden">
          {(
            [
              ['←', () => move(-1), '左へ'],
              ['落とす', () => hardDrop(), '落とす'],
              ['→', () => move(1), '右へ'],
            ] as const
          ).map(([label, fn, aria]) => (
            <button
              key={aria}
              type="button"
              aria-label={aria}
              disabled={phase !== 'playing'}
              onClick={fn}
              className="rounded border border-border py-3 font-mono disabled:opacity-40"
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-5">
        <div className="flex items-center gap-4 rounded-md border border-border p-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.04em] text-muted-foreground">next</p>
            <div className={`mt-2 flex h-14 w-14 items-center justify-center rounded font-bold tnum ${fontSize(st.next)}`} style={tileStyle(st.next)}>
              {phase === 'ready' ? '' : st.next}
            </div>
          </div>
          <p className="text-[13px] leading-relaxed text-muted-foreground">次に落ちてくる数字。どの列に積むかを先に考えておくと、連鎖を作りやすくなります。</p>
        </div>

        <dl className="grid grid-cols-3 gap-3 border-t border-border pt-4">
          {(
            [
              ['score', st.score.toLocaleString()],
              ['best', Math.max(st.best, st.score).toLocaleString()],
              ['max', st.maxTile || '—'],
            ] as const
          ).map(([k, v]) => (
            <div key={k}>
              <dt className="font-mono text-[11px] uppercase text-muted-foreground">{k}</dt>
              <dd className="text-xl font-semibold tnum">{v}</dd>
            </div>
          ))}
        </dl>

        <ArcadeLeaderboard
          game="2048-tetris"
          finished={finished}
          describe={(d) => [d.max ? `最大 ${d.max}` : '', d.chain ? `${d.chain} 連鎖` : ''].filter(Boolean).join('・')}
        />

        <div className="text-[13px] leading-relaxed text-muted-foreground">
          <p className="font-medium text-foreground">操作</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-5">
            <li>← → （A / D）で列を動かす</li>
            <li>↓ （S）を押している間は速く落ちる</li>
            <li>スペース・↑ ですぐ落とす。列をクリック／タップしてもその列に落とせる</li>
          </ul>
          <p className="mt-3 font-medium text-foreground">合体のルール</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-5">
            <li>落ちたブロックの上下左右に同じ数字があると合体（隣が1つなら ×2、2つなら ×4、3つなら ×8）</li>
            <li>合体で空いた所に上のブロックが落ち、また合体すると連鎖</li>
            <li>点数が上がるほど落ちるのが速くなる</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
