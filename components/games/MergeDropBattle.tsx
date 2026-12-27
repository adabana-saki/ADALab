'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { LeaveButton } from './battle/LeaveButton';
import { ArcadeBattleLobby, type ArcadeGameView } from '@/components/games/battle/ArcadeBattleLobby';
import { Gauge, ReviveOverlay, formatTime } from '@/components/games/arcade/ArcadeParts';
import { MergeDropBoard, tileFont, tileLabel, tileStyle } from '@/components/games/merge-drop/MergeDropBoard';
import { useMergeDrop } from '@/components/games/merge-drop/useMergeDrop';
import { createMergeCpu } from '@/lib/arcade-cpu';
import { WILD_EVERY, attackStones, comboMultiplier, type Falling } from '@/lib/merge-drop-run';
import { emptyGrid, type Grid } from '@/lib/merge-drop-engine';
import { createSeededRandom } from '@/lib/seededRandom';

/**
 * 2048テトリスのオンライン対戦。
 * 2人に同じ乱数のタネを配り、2分間の点数で競う。連鎖したり大きい数字を作ったりすると、相手の盤面に石が降る。
 * 積み上がっても終わらず、少し止まってから大きい数字だけ残して続ける。
 * 部屋・準備・決着は共通の土台（ArcadeBattleLobby / useArcadeBattle / サーバーの BattleRoom）が受け持つ。
 */

interface Opponent {
  grid: Grid;
  falling: Falling | null;
  next: number;
  score: number;
  chain: number;
  chainKey: number;
}

interface Incoming {
  cols: number[];
  key: number;
}

const EMPTY_OPPONENT: Opponent = { grid: emptyGrid(), falling: null, next: 0, score: 0, chain: 0, chainKey: 0 };
/** 落下中の動きを送る間隔（合体や着地はすぐ送る） */
const SEND_GAP_MS = 80;

function BattleView({ battle, start, live, onLeave, opponent, incoming }: ArcadeGameView & { opponent: Opponent; incoming: Incoming | null }) {
  const rng = useRef(createSeededRandom(start.seed));
  const lastSent = useRef(0);
  const lastGrid = useRef<Grid | null>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const [sentFlash, setSentFlash] = useState<{ n: number; key: number } | null>(null);

  const game = useMergeDrop({
    random: () => rng.current.next(),
    revive: true,
    keyboard: live,
    onLand: ({ chain, best }) => {
      const n = attackStones(chain, best);
      if (n > 0) {
        battle.send({ type: 'attack', stones: n });
        setSentFlash({ n, key: performance.now() });
      }
    },
  });
  const { st, phase } = game;

  // 新しい対戦が始まったら、同じタネで最初から
  useEffect(() => {
    rng.current = createSeededRandom(start.seed);
    lastGrid.current = null;
    setSentFlash(null);
    game.start();
    boardRef.current?.focus({ preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- タネが変わったときだけ始め直す
  }, [start.seed]);

  // 時間切れ・相手が抜けたら止める
  useEffect(() => {
    if (!live) game.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live]);

  // 相手から石が届いた
  useEffect(() => {
    if (incoming && live) game.addStones(incoming.cols);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [incoming?.key]);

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
      <div className="mb-2 flex items-center justify-between gap-4 border-b border-border pb-2">
        {live && <LeaveButton onLeave={onLeave} />}
        <div className="font-mono text-2xl font-semibold leading-tight tnum" aria-label="残り時間">
          {formatTime(battle.timeLeft)}
        </div>
        <p className={`text-sm tnum ${lead > 0 ? 'text-accent' : lead < 0 ? 'text-destructive' : 'text-muted-foreground'}`}>
          {lead === 0 ? '同点' : lead > 0 ? `${lead.toLocaleString()} 点リード` : `${(-lead).toLocaleString()} 点差`}
        </p>
      </div>

      <div className="grid grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] items-start justify-center gap-3 sm:grid-cols-[min(330px,calc((var(--vvh,100dvh)-var(--play-top)-140px)*0.625))_190px] sm:gap-8 yoko:!grid-cols-[calc((var(--vvh,100dvh)-136px)*0.7)_calc((var(--vvh,100dvh)-136px)*0.45)] yoko:justify-start yoko:gap-5">
        {/* 自分 */}
        <div>
          <div className="mb-2 flex items-baseline justify-between gap-2">
            <span className="truncate text-sm font-medium">{me?.nickname ?? 'あなた'}</span>
            <span className="text-xl font-semibold tnum">{st.score.toLocaleString()}</span>
          </div>
          <MergeDropBoard
            boardRef={boardRef}
            label="自分の盤面。左右キーで動かし、スペースで落とす"
            grid={st.grid}
            falling={st.falling}
            flash={st.flash}
            showFlashText={live}
            onColumn={live ? (c) => game.hardDrop(c) : undefined}
            overlay={
              live && st.frozen > 0 ? <ReviveOverlay seconds={st.frozen} note="大きい数字だけ残して再開" /> : null
            }
          />
          <div className="mt-2">
            <Gauge value={st.gauge} max={WILD_EVERY} label={`あと${WILD_EVERY - st.gauge}回で★${st.combo >= 2 ? `・×${comboMultiplier(st.combo)}` : ''}`} />
          </div>
          <div className="mt-2 grid grid-cols-3 gap-2 yoko:fixed yoko:bottom-4 yoko:right-4 yoko:z-10 yoko:w-60 [@media(min-width:768px)_and_(min-height:501px)]:hidden">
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
                disabled={!live}
                onClick={fn}
                className="touch-manipulation whitespace-nowrap rounded border border-border py-2.5 text-sm active:bg-muted disabled:opacity-40"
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
            />
            {sentFlash && (
              <p key={sentFlash.key} className="pointer-events-none absolute inset-x-0 top-3 text-center text-sm font-bold text-white opacity-0 [text-shadow:0_1px_4px_rgb(0_0_0/0.7)] animate-[fade-up_900ms_ease-out]">
                石 +{sentFlash.n}
              </p>
            )}
            {live && opponent.chain >= 2 && (
              <p
                key={opponent.chainKey}
                className="pointer-events-none absolute inset-x-0 top-1/3 text-center font-mono text-lg font-bold text-white drop-shadow animate-[fade-up_900ms_ease-out_forwards]"
              >
                {opponent.chain} 連鎖！
              </p>
            )}
          </div>
          <div className="mt-3 flex items-center gap-2">
            <span className="whitespace-nowrap text-[12px] text-muted-foreground">あなたの次</span>
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded font-bold tnum ${tileFont(st.next, true)}`} style={tileStyle(st.next)}>
              {tileLabel(st.next)}
            </span>
          </div>
          <p className="mt-5 hidden text-[12px] leading-relaxed text-muted-foreground md:block">
            ← → で動かす・↓ で速く・スペースですぐ落とす。連鎖すると相手に石が降ります。石は、隣で合体すると壊れます。
          </p>
        </div>
      </div>
    </div>
  );
}

export function MergeDropBattle() {
  const [opponent, setOpponent] = useState<Opponent>(EMPTY_OPPONENT);
  const [incoming, setIncoming] = useState<Incoming | null>(null);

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
    } else if (msg.type === 'garbage' && Array.isArray(msg.cols)) {
      setIncoming({ cols: msg.cols as number[], key: performance.now() + Math.random() });
    }
  }, []);

  return (
    <ArcadeBattleLobby
      game="2048-tetris"
      title="2048テトリス 対戦"
      subtitle="連鎖で相手に石を降らせる、2分間の点数勝負"
      soloHref="/games/2048-tetris"
      onMessage={onMessage}
      createCpu={createMergeCpu}
      cpuTimeLimit={120}
      onGameStart={() => {
        setOpponent(EMPTY_OPPONENT);
        setIncoming(null);
      }}
      rules={
        <>
          <p className="font-medium text-foreground">ルール</p>
          <ul className="list-disc space-y-0.5 pl-5">
            <li>2人に同じ順番で数字が配られます。制限時間は2分</li>
            <li>2連鎖以上するか、128 以上を作ると、相手の盤面に石が降ります。石は、隣で合体が起きると壊れます</li>
            <li>{WILD_EVERY}回合体するたびに、何とでも合体する★が出ます。続けて合体させるほど、点数の倍率が上がります（最大5倍）</li>
            <li>積み上がっても負けではありません。少し止まって、大きい数字だけ残して再開します。時間切れのとき点数が高い方の勝ち</li>
          </ul>
        </>
      }
      describeResult={(r) => {
        const max = r.maxTile as number | undefined;
        const chain = r.bestChain as number | undefined;
        const sent = r.sent as number | undefined;
        return [max ? `最大 ${max}` : '', chain ? `${chain} 連鎖` : '', sent ? `石 ${sent} 個` : ''].filter(Boolean).join('・');
      }}
      renderGame={(view) => <BattleView {...view} opponent={opponent} incoming={incoming} />}
    />
  );
}

