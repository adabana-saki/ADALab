'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Swords } from 'lucide-react';
import { ArcadeLeaderboard } from '@/components/games/ArcadeLeaderboard';
import { ModeSwitch, ReviveOverlay, SoloResult, SoundButton, formatTime, readBest, saveBest, type SoloMode } from '@/components/games/arcade/ArcadeParts';
import { useChallengeTimer } from '@/components/games/arcade/useChallengeTimer';
import { usePlayLayout } from '@/components/games/arcade/usePlayLayout';
import { FIELD_WIDTH, TetrisField } from '@/components/games/typing-tetris/TetrisField';
import { TypingPanel } from '@/components/games/typing-tetris/TypingPanel';
import { useTypingTetris } from '@/components/games/typing-tetris/useTypingTetris';
import { CHALLENGE_SEC } from '@/lib/arcade-rank';
import { BLAST_EVERY, type Lang } from '@/lib/typing-tetris-run';
import { useGameTracking } from '@/hooks/useGameTracking';
import { NextGames } from '@/components/games/NextGames';

/**
 * タイピング × テトリス（ひとり用）。
 * 2分チャレンジは積み上がっても立て直して続き、時間いっぱいの点数でランクが出る。エンドレスは積み上がるまで。
 * ルールは lib/typing-tetris-run.ts、入力とタイマーは typing-tetris/useTypingTetris.ts（対戦と共通）。
 */

const bestKey = (mode: SoloMode) => `adalab.typing-tetris.best.${mode}`;

export function TypingTetrisGame() {
  const [lang, setLang] = useState<Lang>('ja');
  const [mode, setMode] = useState<SoloMode>('challenge');
  const [best, setBest] = useState(0);
  const [newBest, setNewBest] = useState(false);
  const game = useTypingTetris({ lang, revive: mode === 'challenge' });
  const { phase, st, start, stop, reset } = game;
  const playing = phase === 'playing';
  const root = usePlayLayout<HTMLDivElement>(playing);
  const timeLeft = useChallengeTimer(playing && mode === 'challenge', CHALLENGE_SEC, stop);

  useGameTracking('typing-tetris', mode, phase);

  useEffect(() => setBest(readBest(bestKey(mode))), [mode]);
  useEffect(() => {
    if (phase !== 'over') return;
    setNewBest(saveBest(bestKey(mode), st.score));
    setBest(readBest(bestKey(mode)));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 終わった瞬間の値だけを使う
  }, [phase]);

  const finished = useMemo(
    () => (phase === 'over' ? { score: st.score, detail: { lines: st.lines, words: st.typedWords, combo: st.bestCombo, lang } } : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 終わった瞬間の値だけを使う
    [phase],
  );

  return (
    <div
      ref={root}
      className="mx-auto grid max-w-4xl grid-cols-[auto_minmax(0,1fr)] grid-rows-[auto_1fr] items-start gap-x-3 gap-y-6 md:gap-x-8"
    >
      <div className="md:row-span-2">
        <TetrisField
          view={game.view}
          width={FIELD_WIDTH}
          label="テトリスの盤面"
          effect={playing ? game.effect : null}
          onMove={playing ? game.move : undefined}
          onTap={game.rotate}
          overlay={
            !playing ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-background/85 p-2 text-center md:p-4">
                {phase === 'over' ? (
                  <SoloResult
                    game="typing-tetris"
                    mode={mode}
                    score={st.score}
                    best={newBest}
                    detail={`${st.typedWords} 語・最大 ${st.bestCombo} 語連続`}
                  />
                ) : (
                  <p className="text-[13px] leading-relaxed text-muted-foreground md:text-sm">
                    単語を打つと
                    <br />
                    ピースが落ちる。
                    <br />
                    <span className="text-foreground">{BLAST_EVERY}語続けて打つと</span>
                    <br />
                    <span className="text-foreground">下の段が吹き飛ぶ！</span>
                  </p>
                )}
                <button type="button" onClick={start} className="btn btn-primary mt-1 h-10 whitespace-nowrap px-4 text-sm">
                  {phase === 'over' ? 'もう一度' : 'スタート'}
                </button>
              </div>
            ) : st.frozen > 0 ? (
              <ReviveOverlay seconds={st.frozen} note="盤面を空にして再開" />
            ) : null
          }
        />
      </div>

      <div className="flex min-w-0 flex-col gap-3 md:gap-4">
        {!playing && (
          <>
            <ModeSwitch mode={mode} onChange={(m) => {
                setMode(m);
                reset();
              }} disabled={playing} />
            <div className="flex flex-wrap gap-2" role="group" aria-label="言語">
              {(['ja', 'en'] as Lang[]).map((l) => (
                <button
                  key={l}
                  type="button"
                  aria-pressed={lang === l}
                  onClick={() => setLang(l)}
                  className={`whitespace-nowrap rounded border px-3 py-1 text-[13px] ${lang === l ? 'border-accent text-foreground' : 'border-border text-muted-foreground'}`}
                >
                  {l === 'ja' ? '日本語' : 'English'}
                </button>
              ))}
            </div>
          </>
        )}

        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            {mode === 'challenge' && (
              <p className={`font-mono text-2xl font-semibold leading-tight tnum ${playing && timeLeft <= 10 ? 'text-destructive' : ''}`} aria-label="残り時間">
                {formatTime(phase === 'over' ? 0 : timeLeft)}
              </p>
            )}
            <p className="text-lg font-semibold leading-tight tnum" aria-label="点数">
              {st.score.toLocaleString()}
              <span className="ml-1 text-[12px] font-normal text-muted-foreground">点</span>
            </p>
            <p className="text-[12px] leading-tight text-muted-foreground tnum">
              Lv.{st.level}・{st.lines} ライン{best > 0 && <span className="hidden sm:inline">・自己ベスト {best.toLocaleString()}</span>}
            </p>
          </div>
          <SoundButton />
        </div>

        <TypingPanel game={game} active={playing} placeholder={lang === 'en' ? 'type here' : undefined} onEnter={start} />
      </div>

      <div className="col-span-2 flex min-w-0 flex-col gap-5 md:col-span-1 md:col-start-2">
        {phase === 'over' && <NextGames from="typing-tetris" className="max-w-md" />}
        <Link
          href="/games/typing-tetris/battle"
          className="flex items-center justify-between rounded-md border border-border p-4 transition-colors hover:border-accent"
        >
          <span>
            <span className="flex items-center gap-2 text-sm font-semibold">
              <Swords className="h-4 w-4 text-accent" aria-hidden />
              対戦する（オンライン・CPU）
            </span>
            <span className="mt-1 block text-[13px] text-muted-foreground">おじゃまラインを送り合う3分間。相手がいなくても CPU とすぐ遊べる</span>
          </span>
          <span aria-hidden className="font-mono text-muted-foreground">→</span>
        </Link>

        <ArcadeLeaderboard
          key={mode}
          game={mode === 'challenge' ? 'typing-tetris-2m' : 'typing-tetris'}
          title={`ランキング（${mode === 'challenge' ? '2分チャレンジ' : 'エンドレス'}）`}
          finished={finished}
          describe={(d) => [d.words !== undefined ? `${d.words} 語` : '', d.combo ? `${d.combo} 連続` : '', d.lang === 'en' ? '英語' : ''].filter(Boolean).join('・')}
        />
        {mode === 'challenge' && <ArcadeLeaderboard game="typing-tetris" title="ランキング（エンドレス）" finished={null} describe={(d) => (d.words !== undefined ? `${d.words} 語` : '')} />}

        <div className="text-[13px] leading-relaxed text-muted-foreground">
          <p className="font-medium text-foreground">遊び方</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-5">
            <li>
              <span className="font-mono">← →</span> で移動、<span className="font-mono">↑</span> で回転。置きたい場所に合わせてから単語を打ち切ると、一気に落ちる
            </li>
            <li>スマホは、盤面を左右になぞると移動、タップで回転。単語はローマ字でも、かな（フリック）でも打てる。縦向きがおすすめ</li>
            <li>{BLAST_EVERY}語続けて打ち切るたびに一番下の段が吹き飛び、点数の倍率も上がる（最大5倍）</li>
            <li>打ち切る前に床に着くと、連続は 0 に戻る</li>
            <li>8語ごとにレベルが上がり、落ちるのが速く、単語が長くなる</li>
            <li>2分チャレンジは積み上がっても終わらない。少し止まって、空の盤面で再開する</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
