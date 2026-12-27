'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { Swords } from 'lucide-react';
import { ArcadeLeaderboard } from '@/components/games/ArcadeLeaderboard';
import { Gauge, ModeSwitch, ReviveOverlay, SoloResult, SoundButton, formatTime, readBest, saveBest, type SoloMode } from '@/components/games/arcade/ArcadeParts';
import { useChallengeTimer } from '@/components/games/arcade/useChallengeTimer';
import { usePlayLayout } from '@/components/games/arcade/usePlayLayout';
import { MergeDropBoard, tileFont, tileLabel, tileStyle } from '@/components/games/merge-drop/MergeDropBoard';
import { useMergeDrop } from '@/components/games/merge-drop/useMergeDrop';
import { CHALLENGE_SEC } from '@/lib/arcade-rank';
import { WILD_EVERY, comboMultiplier } from '@/lib/merge-drop-run';
import { useGameTracking } from '@/hooks/useGameTracking';
import { NextGames } from '@/components/games/NextGames';

/**
 * 2048テトリス（ひとり用）。落ちてくる数字を同じ数字の隣に落として合体させる。
 * 2分チャレンジは積み上がっても立て直して続き、時間いっぱいの点数でランクが出る。エンドレスは積み上がるまで。
 * ルールは lib/merge-drop-run.ts、落下とキー操作は merge-drop/useMergeDrop.ts（対戦と共通）。
 */

const bestKey = (mode: SoloMode) => (mode === 'endless' ? 'adalab.merge-drop.best' : 'adalab.merge-drop.best.challenge');

export function MergeDropGame() {
  const [mode, setMode] = useState<SoloMode>('challenge');
  const [best, setBest] = useState(0);
  const [newBest, setNewBest] = useState(false);
  const boardRef = useRef<HTMLDivElement>(null);
  const { phase, st, start, stop, reset, move, hardDrop } = useMergeDrop({ revive: mode === 'challenge' });
  const playing = phase === 'playing';
  const root = usePlayLayout<HTMLDivElement>(playing);
  const timeLeft = useChallengeTimer(playing && mode === 'challenge', CHALLENGE_SEC, stop);

  useGameTracking('2048-tetris', mode, phase);

  useEffect(() => setBest(readBest(bestKey(mode))), [mode]);
  useEffect(() => {
    if (phase !== 'over') return;
    setNewBest(saveBest(bestKey(mode), st.score));
    setBest(readBest(bestKey(mode)));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 終わった瞬間の値だけを使う
  }, [phase]);

  const begin = () => {
    start();
    boardRef.current?.focus({ preventScroll: true });
  };

  const finished = useMemo(
    () => (phase === 'over' ? { score: st.score, detail: { max: st.maxTile, chain: st.chainBest } } : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 終わった瞬間の値だけを使う
    [phase],
  );

  return (
    <div ref={root} className="mx-auto grid max-w-4xl grid-cols-[minmax(0,1fr)] gap-8 md:grid-cols-[340px_minmax(0,1fr)]">
      {/* 盤面は 5:8。時間・目盛り・ボタンを入れても、見えている高さに収める */}
      <div className="mx-auto w-full max-w-[min(340px,calc((var(--vvh,100dvh)-var(--play-top)-176px)*0.625))] md:max-w-[min(340px,calc((var(--vvh,100dvh)-var(--play-top)-116px)*0.625))] [@media(max-height:480px)]:!max-w-[calc((var(--vvh,100dvh)-var(--play-top)-104px)*0.625)]">
        <div className="mb-2 flex items-center gap-3">
          <div className="min-w-0 flex-1">
            {mode === 'challenge' && (
              <p className={`font-mono text-xl font-semibold leading-tight tnum ${playing && timeLeft <= 10 ? 'text-destructive' : ''}`} aria-label="残り時間">
                {formatTime(phase === 'over' ? 0 : timeLeft)}
              </p>
            )}
            <p className="whitespace-nowrap text-lg font-semibold leading-tight tnum" aria-label="点数">
              {st.score.toLocaleString()}
              <span className="ml-1 text-[12px] font-normal text-muted-foreground">点</span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[12px] text-muted-foreground [@media(max-height:480px)]:hidden">次</span>
            <div className={`flex h-11 w-11 items-center justify-center rounded font-bold tnum ${tileFont(st.next)}`} style={phase === 'ready' ? undefined : tileStyle(st.next)}>
              {phase === 'ready' ? '' : tileLabel(st.next)}
            </div>
          </div>
          <SoundButton />
        </div>
        <div className="mb-2">
          <Gauge value={st.gauge} max={WILD_EVERY} label={`あと${WILD_EVERY - st.gauge}回の合体で★${st.combo >= 2 ? `・点数 ×${comboMultiplier(st.combo)}` : ''}`} />
        </div>

        <MergeDropBoard
          boardRef={boardRef}
          label="2048テトリスの盤面。左右キーで動かし、スペースで落とす"
          grid={st.grid}
          falling={st.falling}
          flash={st.flash}
          showFlashText={playing}
          onColumn={(c) => hardDrop(c)}
          overlay={
            !playing ? (
              // はじめる前は、小さいスマホでもボタンが見えるように上へ寄せる
              <div className={`absolute inset-0 flex flex-col items-center gap-2 bg-background/85 p-4 text-center ${phase === 'ready' ? 'justify-start md:justify-center' : 'justify-center'}`}>
                {phase === 'over' ? (
                  <SoloResult game="2048-tetris" mode={mode} score={st.score} best={newBest} detail={`最大 ${st.maxTile}・最大 ${st.chainBest} 連鎖`} />
                ) : (
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    同じ数字の隣に落とすと合体。
                    <br />
                    続けて合体するほど倍率アップ。
                    <br />
                    <span className="text-foreground">{WILD_EVERY}回合体で★が出る！</span>
                  </p>
                )}
                <button type="button" onClick={begin} className="btn btn-primary mt-1 h-10 px-5 text-sm">
                  {phase === 'over' ? 'もう一度' : 'スタート'}
                </button>
              </div>
            ) : st.frozen > 0 ? (
              <ReviveOverlay seconds={st.frozen} note="大きい数字だけ残して再開" />
            ) : null
          }
        />

        {/* スマホ用の操作 */}
        <div className="mt-2 grid grid-cols-3 gap-2 md:hidden [@media(max-height:480px)]:hidden">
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
              disabled={!playing}
              onClick={fn}
              className="touch-manipulation whitespace-nowrap rounded border border-border py-2.5 text-sm active:bg-muted disabled:opacity-40"
            >
              {label}
            </button>
          ))}
        </div>
        {phase === 'over' && <NextGames from="2048-tetris" className="mt-4" />}
      </div>

      <div className="flex min-w-0 flex-col gap-5">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <ModeSwitch mode={mode} onChange={(m) => {
              setMode(m);
              reset();
            }} disabled={playing} />
          {best > 0 && <p className="text-[13px] text-muted-foreground tnum">自己ベスト {best.toLocaleString()}</p>}
        </div>

        <Link
          href="/games/2048-tetris/battle"
          className="flex items-center justify-between rounded-md border border-border p-4 transition-colors hover:border-accent"
        >
          <span>
            <span className="flex items-center gap-2 text-sm font-semibold">
              <Swords className="h-4 w-4 text-accent" aria-hidden />
              対戦する（オンライン・CPU）
            </span>
            <span className="mt-1 block text-[13px] text-muted-foreground">連鎖で相手に石を降らせる2分間。相手がいなくても CPU とすぐ遊べる</span>
          </span>
          <span aria-hidden className="font-mono text-muted-foreground">→</span>
        </Link>

        <ArcadeLeaderboard
          key={mode}
          game={mode === 'challenge' ? '2048-tetris-2m' : '2048-tetris'}
          title={`ランキング（${mode === 'challenge' ? '2分チャレンジ' : 'エンドレス'}）`}
          finished={finished}
          describe={(d) => [d.max ? `最大 ${d.max}` : '', d.chain ? `${d.chain} 連鎖` : ''].filter(Boolean).join('・')}
        />
        {mode === 'challenge' && <ArcadeLeaderboard game="2048-tetris" title="ランキング（エンドレス）" finished={null} describe={(d) => (d.max ? `最大 ${d.max}` : '')} />}

        <div className="text-[13px] leading-relaxed text-muted-foreground">
          <p className="font-medium text-foreground">操作</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-5">
            <li>← → （A / D）で列を動かす</li>
            <li>↓ （S）を押している間は速く落ちる</li>
            <li>スペース・↑ ですぐ落とす</li>
            <li>スマホは、落としたい列をタップするだけ。下のボタンでも動かせる</li>
          </ul>
          <p className="mt-3 font-medium text-foreground">ルール</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-5">
            <li>落ちたブロックの上下左右に同じ数字があると合体（隣が1つなら ×2、2つなら ×4、3つなら ×8）</li>
            <li>合体で空いた所に上のブロックが落ち、また合体すると連鎖。2連鎖目は点が2倍、3連鎖目は3倍</li>
            <li>落とすたびに続けて合体させると、点数の倍率が上がる（最大5倍）。合体しない所に落とすと 1 倍に戻る</li>
            <li>{WILD_EVERY}回合体するたびに★が出る。★は、落とした場所の隣で一番大きい数字に変わって合体する</li>
            <li>2分チャレンジは積み上がっても終わらない。少し止まって、大きい数字だけ残して再開する</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
