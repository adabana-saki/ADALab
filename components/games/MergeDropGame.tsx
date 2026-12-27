'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { Swords } from 'lucide-react';
import { ArcadeLeaderboard } from '@/components/games/ArcadeLeaderboard';
import { MergeDropBoard, tileFont, tileStyle } from '@/components/games/merge-drop/MergeDropBoard';
import { useMergeDrop } from '@/components/games/merge-drop/useMergeDrop';

/**
 * 2048テトリス（ひとり用）。上から落ちてくる数字ブロックを ← → で動かし、同じ数字と合体させる。
 * 遊んでいる最中の処理は merge-drop/useMergeDrop.ts、盤面の見た目は merge-drop/MergeDropBoard.tsx（対戦と共通）。
 */

const BEST_KEY = 'adalab.merge-drop.best';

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

export function MergeDropGame() {
  const [best, setBest] = useState(0);
  const boardRef = useRef<HTMLDivElement>(null);
  const { phase, st, start, move, hardDrop } = useMergeDrop({
    onOver: (s) => {
      if (s.score > readBest()) {
        writeBest(s.score);
        setBest(s.score);
      }
    },
  });

  useEffect(() => {
    setBest(readBest());
  }, []);

  const begin = () => {
    start();
    boardRef.current?.focus();
  };

  const finished = useMemo(
    () => (phase === 'over' ? { score: st.score, detail: { max: st.maxTile, chain: st.chainBest } } : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 終わった瞬間の値だけを使う
    [phase],
  );

  const overlay =
    phase !== 'playing' ? (
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-background/85 p-4 text-center">
        {phase === 'over' ? (
          <>
            <p className="font-mono text-sm text-accent">GAME OVER</p>
            <p className="text-2xl font-semibold tnum">{st.score.toLocaleString()} 点</p>
            <p className="text-sm text-muted-foreground">
              最大 {st.maxTile} ・ 最大 {st.chainBest} 連鎖
              {st.score > 0 && st.score >= best ? ' ・ 自己ベスト！' : ''}
            </p>
          </>
        ) : (
          <p className="text-sm leading-relaxed text-muted-foreground">
            落ちてくる数字を同じ数字の隣に落として合体。
            <br />
            列が上まで埋まったら終わりです。
          </p>
        )}
        <button type="button" onClick={begin} className="btn btn-primary h-9 px-4 text-sm">
          {phase === 'over' ? 'もう一度' : 'スタート'}
        </button>
      </div>
    ) : null;

  return (
    <div className="mx-auto grid max-w-4xl grid-cols-[minmax(0,1fr)] gap-8 md:grid-cols-[340px_minmax(0,1fr)]">
      <div className="mx-auto w-full max-w-[340px]">
        <MergeDropBoard
          boardRef={boardRef}
          label="2048テトリスの盤面。左右キーで動かし、スペースで落とす"
          grid={st.grid}
          falling={st.falling}
          flash={st.flash}
          showFlashText={phase === 'playing'}
          onColumn={(c) => hardDrop(c)}
          overlay={overlay}
        />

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
            <div className={`mt-2 flex h-14 w-14 items-center justify-center rounded font-bold tnum ${tileFont(st.next)}`} style={tileStyle(st.next)}>
              {phase === 'ready' ? '' : st.next}
            </div>
          </div>
          <p className="text-[13px] leading-relaxed text-muted-foreground">次に落ちてくる数字。どの列に積むかを先に考えておくと、連鎖を作りやすくなります。</p>
        </div>

        <dl className="grid grid-cols-3 gap-3 border-t border-border pt-4">
          {(
            [
              ['score', st.score.toLocaleString()],
              ['best', Math.max(best, st.score).toLocaleString()],
              ['max', st.maxTile || '—'],
            ] as const
          ).map(([k, v]) => (
            <div key={k}>
              <dt className="font-mono text-[11px] uppercase text-muted-foreground">{k}</dt>
              <dd className="text-xl font-semibold tnum">{v}</dd>
            </div>
          ))}
        </dl>

        <Link
          href="/games/2048-tetris/battle"
          className="flex items-center justify-between rounded-md border border-border p-4 transition-colors hover:border-accent"
        >
          <span>
            <span className="flex items-center gap-2 text-sm font-semibold">
              <Swords className="h-4 w-4 text-accent" aria-hidden />
              オンライン対戦
            </span>
            <span className="mt-1 block text-[13px] text-muted-foreground">相手の盤面をリアルタイムに見ながら、2分間の点数で勝負</span>
          </span>
          <span aria-hidden className="font-mono text-muted-foreground">→</span>
        </Link>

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
