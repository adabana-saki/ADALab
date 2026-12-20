'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ArcadeBattleLobby, type ArcadeGameView } from '@/components/games/battle/ArcadeBattleLobby';
import { MergeDropBoard, tileFont, tileStyle } from '@/components/games/merge-drop/MergeDropBoard';
import { useMergeDrop, type Falling } from '@/components/games/merge-drop/useMergeDrop';
import { emptyGrid, type Grid } from '@/lib/merge-drop-engine';
import { createSeededRandom } from '@/lib/seededRandom';

/**
 * 2048テトリスのオンライン対戦。
 * 2人に同じ乱数のタネを配り、2分間の点数で競う。相手の盤面はリアルタイムに横に出る。
 * 部屋・準備・決着は共通の土台（ArcadeBattleLobby / useArcadeBattle / サーバーの BattleRoom）が受け持つ。
 */

interface Opponent {
  grid: Grid;
  falling: Falling | null;
  next: number;
  score: number;
  chain: number;
  chainKey: number;
  finished: boolean;
}

const EMPTY_OPPONENT: Opponent = { grid: emptyGrid(), falling: null, next: 0, score: 0, chain: 0, chainKey: 0, finished: false };
/** 落下中の動きを送る間隔（合体や着地はすぐ送る） */
const SEND_GAP_MS = 80;

function formatTime(sec: number | null) {
  if (sec === null) return '–:––';
  const s = Math.max(0, sec);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function BattleView({ battle, start, live, opponent, myFinished, setMyFinished }: ArcadeGameView & {
  opponent: Opponent;
  myFinished: boolean;
  setMyFinished: (v: boolean) => void;
}) {
  const rng = useRef(createSeededRandom(start.seed));
  const lastSent = useRef(0);
  const lastGrid = useRef<Grid | null>(null);
  const boardRef = useRef<HTMLDivElement>(null);

  const game = useMergeDrop({
    random: () => rng.current.next(),
    keyboard: live && !myFinished,
    onOver: (s) => {
      setMyFinished(true);
      battle.send({ type: 'state', grid: s.grid, falling: null, next: s.next, score: s.score, chain: 0 });
      battle.send({ type: 'topped_out', score: s.score });
    },
  });
  const { st, phase } = game;

  // 新しい対戦が始まったら、同じタネで最初から
  useEffect(() => {
    rng.current = createSeededRandom(start.seed);
    lastGrid.current = null;
    setMyFinished(false);
    game.start();
    boardRef.current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- タネが変わったときだけ始め直す
  }, [start.seed]);

  // 時間切れ・相手が抜けたら止める
  useEffect(() => {
    if (!live) game.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live]);

  // 自分の盤面を相手へ送る（相手の画面にリアルタイムに出る）
  useEffect(() => {
    if (!live || phase !== 'playing') return;
    const landed = st.grid !== lastGrid.current;
    const now = performance.now();
    if (!landed && now - lastSent.current < SEND_GAP_MS) return;
    lastSent.current = now;
    lastGrid.current = st.grid;
    battle.send({
      type: 'state',
      grid: st.grid,
      falling: st.falling ? { col: st.falling.col, y: Math.round(st.falling.y * 100) / 100, value: st.falling.value } : null,
      next: st.next,
      score: st.score,
      chain: landed ? st.lastChain : 0,
    });
  }, [st, live, phase, battle]);

  const me = battle.players.find((p) => p.id === battle.myId);
  const them = battle.players.find((p) => p.id !== battle.myId);
  const lead = st.score - opponent.score;

  return (
    <div className="mx-auto max-w-[600px]">
      <div className="mb-4 flex items-center justify-between gap-4 border-b border-border pb-3">
        <div className="font-mono text-2xl font-semibold tnum" aria-label="残り時間">
          {formatTime(battle.timeLeft)}
        </div>
        <p className={`text-sm tnum ${lead > 0 ? 'text-accent' : lead < 0 ? 'text-destructive' : 'text-muted-foreground'}`}>
          {lead === 0 ? '同点' : lead > 0 ? `${lead.toLocaleString()} 点リード` : `${(-lead).toLocaleString()} 点差`}
        </p>
      </div>

      <div className="grid grid-cols-[minmax(0,340px)_minmax(0,210px)] items-start justify-center gap-4 sm:gap-8">
        {/* 自分 */}
        <div>
          <div className="mb-2 flex items-baseline justify-between gap-2">
            <span className="truncate text-sm font-medium">{me?.nickname ?? 'あなた'}（あなた）</span>
            <span className="text-xl font-semibold tnum">{st.score.toLocaleString()}</span>
          </div>
          <MergeDropBoard
            boardRef={boardRef}
            label="自分の盤面。左右キーで動かし、スペースで落とす"
            grid={st.grid}
            falling={st.falling}
            flash={st.flash}
            showFlashText={live}
            onColumn={live && !myFinished ? (c) => game.hardDrop(c) : undefined}
            overlay={
              myFinished && live ? (
                <div className="absolute inset-0 flex items-center justify-center bg-background/80 p-3 text-center text-sm">
                  積み上がりました。
                  <br />
                  相手の結果を待っています
                </div>
              ) : null
            }
          />
          <div className="mt-3 grid grid-cols-3 gap-2 md:hidden">
            {(
              [
                ['←', () => game.move(-1), '左へ'],
                ['落とす', () => game.hardDrop(), '落とす'],
                ['→', () => game.move(1), '右へ'],
              ] as const
            ).map(([label, fn, aria]) => (
              <button
                key={aria}
                type="button"
                aria-label={aria}
                disabled={!live || myFinished}
                onClick={fn}
                className="rounded border border-border py-3 font-mono disabled:opacity-40"
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* 相手（リアルタイム） */}
        <div>
          <div className="mb-2 flex items-baseline justify-between gap-2">
            <span className="truncate text-sm text-muted-foreground">{them?.nickname ?? '相手'}</span>
            <span className="font-semibold tnum">{opponent.score.toLocaleString()}</span>
          </div>
          <div className="relative">
            <MergeDropBoard
              small
              label={`${them?.nickname ?? '相手'}の盤面`}
              grid={opponent.grid}
              falling={opponent.falling}
              overlay={
                opponent.finished ? (
                  <div className="absolute inset-0 flex items-center justify-center bg-background/75 text-xs">積み上がり</div>
                ) : null
              }
            />
            {opponent.chain >= 2 && (
              <p
                key={opponent.chainKey}
                className="pointer-events-none absolute inset-x-0 top-1/3 text-center font-mono text-lg font-bold text-white drop-shadow animate-[fade-up_900ms_ease-out_forwards]"
              >
                {opponent.chain} 連鎖！
              </p>
            )}
          </div>
          <div className="mt-3 flex items-center gap-3">
            <span className="font-mono text-[11px] uppercase text-muted-foreground">next</span>
            <span className={`flex h-8 w-8 items-center justify-center rounded font-bold tnum ${tileFont(opponent.next || 2, true)}`} style={opponent.next ? tileStyle(opponent.next) : undefined}>
              {opponent.next || ''}
            </span>
          </div>
          <div className="mt-5 hidden items-center gap-3 md:flex">
            <span className="font-mono text-[11px] uppercase text-muted-foreground">your next</span>
            <span className={`flex h-10 w-10 items-center justify-center rounded font-bold tnum ${tileFont(st.next, true)}`} style={tileStyle(st.next)}>
              {st.next}
            </span>
          </div>
          <p className="mt-5 hidden text-[12px] leading-relaxed text-muted-foreground md:block">
            ← → で動かす・↓ で速く・スペースですぐ落とす。2人には同じ順番で数字が配られます。
          </p>
        </div>
      </div>
    </div>
  );
}

export function MergeDropBattle() {
  const [opponent, setOpponent] = useState<Opponent>(EMPTY_OPPONENT);
  const [myFinished, setMyFinished] = useState(false);

  const onMessage = useCallback((msg: { type: string } & Record<string, unknown>, fromMe: boolean) => {
    if (fromMe) return;
    if (msg.type === 'opponent_state') {
      setOpponent((o) => ({
        ...o,
        grid: (msg.grid as Grid) ?? o.grid,
        falling: (msg.falling as Falling | null) ?? null,
        next: (msg.next as number) || 0,
        score: (msg.score as number) ?? o.score,
        chain: (msg.chain as number) || 0,
        chainKey: msg.chain ? Date.now() : o.chainKey,
      }));
    } else if (msg.type === 'player_finished') {
      setOpponent((o) => (o.finished ? o : { ...o, finished: true, falling: null }));
    }
  }, []);

  return (
    <ArcadeBattleLobby
      game="2048-tetris"
      title="2048テトリス 対戦"
      subtitle="相手の盤面をリアルタイムに見ながら、2分間の点数で勝負"
      soloHref="/games/2048-tetris"
      onMessage={onMessage}
      onGameStart={() => setOpponent(EMPTY_OPPONENT)}
      rules={
        <>
          <p className="font-medium text-foreground">ルール</p>
          <ul className="list-disc space-y-0.5 pl-5">
            <li>2人に同じ順番で数字が配られます。制限時間は2分</li>
            <li>時間切れのとき点数が高い方の勝ち（同点なら大きい数字を作った方）</li>
            <li>積み上がったらその時点の点数で確定。相手がそれを上回っていれば、その場で決着</li>
            <li>相手の盤面は右側にリアルタイムで表示されます</li>
          </ul>
        </>
      }
      describeResult={(r) => {
        const max = r.maxTile as number | undefined;
        const chain = r.bestChain as number | undefined;
        return [max ? `最大 ${max}` : '', chain ? `${chain} 連鎖` : ''].filter(Boolean).join('・');
      }}
      renderGame={(view) => <BattleView {...view} opponent={opponent} myFinished={myFinished} setMyFinished={setMyFinished} />}
    />
  );
}

