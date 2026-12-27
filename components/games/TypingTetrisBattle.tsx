'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { LeaveButton } from './battle/LeaveButton';
import { ArcadeBattleLobby, type ArcadeGameView } from '@/components/games/battle/ArcadeBattleLobby';
import { ReviveOverlay, formatTime } from '@/components/games/arcade/ArcadeParts';
import { TetrisField } from '@/components/games/typing-tetris/TetrisField';
import { TypingPanel } from '@/components/games/typing-tetris/TypingPanel';
import { createTypingCpu } from '@/lib/arcade-cpu';
import { useTypingTetris } from '@/components/games/typing-tetris/useTypingTetris';
import { createSeededRandom } from '@/lib/seededRandom';
import { FIELD_COL, FIELD_ROW } from '@/lib/tetris-engine';
import { attackLines } from '@/lib/typing-tetris-attack';

/**
 * タイピングテトリスのオンライン対戦。
 * 2人に同じ順番でピースと単語が配られ、3分間の点数で競う。続けて打つか2ライン以上消すと、相手におじゃまラインを送る。
 * 積み上がっても終わらず、少し止まってから空の盤面で続ける。
 * 相手の盤面と入力中の単語はリアルタイムに横に出る。部屋・準備・決着は共通の土台が受け持つ。
 */

interface Opponent {
  field: number[][];
  word: string;
  typed: number;
  score: number;
  lines: number;
}

interface Incoming {
  lines: number;
  hole: number;
  key: number;
}

const EMPTY_FIELD = Array.from({ length: FIELD_ROW }, () => Array(FIELD_COL).fill(0));
const EMPTY_OPPONENT: Opponent = { field: EMPTY_FIELD, word: '', typed: 0, score: 0, lines: 0 };
const SEND_GAP_MS = 100;

/** 対戦では、時間と点差の行のぶん盤面を少し低くする */
const MY_WIDTH = 'min(44vw, 270px, calc((var(--vvh, 100dvh) - var(--play-top) - 84px) / 2))';

function BattleView({ battle, start, live, onLeave, opponent, incoming }: ArcadeGameView & { opponent: Opponent; incoming: Incoming | null }) {
  const rng = useRef(createSeededRandom(start.seed));
  const lastSent = useRef(0);
  const lastLocked = useRef('');
  const [sentFlash, setSentFlash] = useState<{ n: number; key: number } | null>(null);
  const [gotFlash, setGotFlash] = useState<{ n: number; key: number } | null>(null);

  const game = useTypingTetris({
    lang: 'ja',
    revive: true,
    random: () => rng.current.next(),
    onLock: ({ rows, bonus, blast }) => {
      const n = attackLines(rows, bonus, blast);
      if (n > 0) {
        battle.send({ type: 'attack', lines: n });
        setSentFlash({ n, key: performance.now() });
      }
    },
  });
  const { st, view, typedLen, phase } = game;

  // 新しい対戦が始まったら、同じタネで最初から
  useEffect(() => {
    rng.current = createSeededRandom(start.seed);
    lastLocked.current = '';
    setSentFlash(null);
    setGotFlash(null);
    game.start();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- タネが変わったときだけ始め直す
  }, [start.seed]);

  // 時間切れ・相手が抜けたら止める
  useEffect(() => {
    if (!live) game.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live]);

  // 相手からおじゃまが届いた
  useEffect(() => {
    if (!incoming || !live) return;
    game.addGarbage(incoming.lines, incoming.hole);
    setGotFlash({ n: incoming.lines, key: incoming.key });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [incoming?.key]);

  // 自分の盤面と入力中の単語を相手へ送る
  useEffect(() => {
    if (!live || phase !== 'playing') return;
    const lockedKey = `${st.lines}:${st.typedWords}:${st.score}:${st.misses}:${st.knockouts}`;
    const locked = lockedKey !== lastLocked.current;
    const now = performance.now();
    if (!locked && now - lastSent.current < SEND_GAP_MS) return;
    lastSent.current = now;
    lastLocked.current = lockedKey;
    battle.send({
      type: 'state',
      field: view,
      word: st.word.text,
      typed: typedLen,
      score: st.score,
      lines: st.lines,
      words: st.typedWords,
      locked,
    });
  });

  const me = battle.players.find((p) => p.id === battle.myId);
  const them = battle.players.find((p) => p.id !== battle.myId);
  const lead = st.score - opponent.score;

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-2 flex items-center justify-between gap-4 border-b border-border pb-2">
        {live && <LeaveButton onLeave={onLeave} />}
        <div className="font-mono text-2xl font-semibold leading-tight tnum" aria-label="残り時間">
          {formatTime(battle.timeLeft)}
        </div>
        <p className={`text-sm tnum ${lead > 0 ? 'text-accent' : lead < 0 ? 'text-destructive' : 'text-muted-foreground'}`}>
          {lead === 0 ? '同点' : lead > 0 ? `${lead.toLocaleString()} 点リード` : `${(-lead).toLocaleString()} 点差`}
        </p>
      </div>

      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3 md:gap-8">
        {/* 自分 */}
        <div style={{ width: MY_WIDTH }}>
          <div className="mb-1 flex items-baseline justify-between gap-2 leading-tight">
            <span className="truncate text-[13px] font-medium">{me?.nickname ?? 'あなた'}</span>
            <span className="text-lg font-semibold tnum">{st.score.toLocaleString()}</span>
          </div>
          <div className="relative">
            <TetrisField
              view={view}
              width="100%"
              label="自分の盤面"
              effect={live ? game.effect : null}
              onMove={live ? game.move : undefined}
              onTap={game.rotate}
              overlay={live && st.frozen > 0 ? <ReviveOverlay seconds={st.frozen} note="盤面を空にして再開" /> : null}
            />
            {gotFlash && (
              <p key={gotFlash.key} className="pointer-events-none absolute inset-x-0 bottom-3 text-center font-mono text-sm font-bold text-destructive opacity-0 drop-shadow animate-[fade-up_900ms_ease-out]">
                おじゃま +{gotFlash.n}
              </p>
            )}
          </div>
        </div>

        <div className="grid min-w-0 gap-3 md:grid-cols-[minmax(0,1fr)_150px] md:gap-6">
          {/* 相手（リアルタイム）。スマホでは単語の上に小さく出す */}
          <div className="flex min-w-0 items-start gap-2 md:order-2 md:block">
            <div className="relative w-[max(44px,min(18vw,calc((var(--vvh,100dvh)-300px)/2)))] shrink-0 md:w-full">
              <TetrisField view={opponent.field} width="100%" label={`${them?.nickname ?? '相手'}の盤面`} />
              {sentFlash && (
                <p key={sentFlash.key} className="pointer-events-none absolute inset-x-0 bottom-2 text-center font-mono text-[13px] font-bold text-accent opacity-0 drop-shadow animate-[fade-up_900ms_ease-out]">
                  +{sentFlash.n} 段
                </p>
              )}
            </div>
            <div className="min-w-0 leading-tight md:mt-2">
              <p className="truncate text-[12px] text-muted-foreground">{them?.nickname ?? '相手'}</p>
              <p className="font-semibold tnum">{opponent.score.toLocaleString()}</p>
              <p className="mt-1 truncate text-[13px]" aria-label="相手が入力中の単語">
                <span className="text-accent">{opponent.word.slice(0, opponent.typed)}</span>
                <span className="text-muted-foreground">{opponent.word.slice(opponent.typed)}</span>
              </p>
            </div>
          </div>
          <div className="min-w-0">
            <TypingPanel game={game} active={live && phase === 'playing'} />
            <p className="mt-4 hidden text-[12px] leading-relaxed text-muted-foreground md:block">
              ← → で移動・↑ で回転。続けて打つか、2ライン以上消すと、相手におじゃまラインを送れます。
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function TypingTetrisBattle() {
  const [opponent, setOpponent] = useState<Opponent>(EMPTY_OPPONENT);
  const [incoming, setIncoming] = useState<Incoming | null>(null);

  const onMessage = useCallback((msg: { type: string } & Record<string, unknown>, fromMe: boolean) => {
    if (fromMe) return;
    if (msg.type === 'opponent_state') {
      setOpponent((o) => ({
        ...o,
        field: (msg.field as number[][]) ?? o.field,
        word: (msg.word as string) ?? '',
        typed: (msg.typed as number) || 0,
        score: (msg.score as number) ?? o.score,
        lines: (msg.lines as number) ?? o.lines,
      }));
    } else if (msg.type === 'garbage') {
      setIncoming({ lines: msg.lines as number, hole: msg.hole as number, key: Date.now() + Math.random() });
    }
  }, []);

  return (
    <ArcadeBattleLobby
      game="typing-tetris"
      title="タイピングテトリス 対戦"
      subtitle="続けて打って、相手におじゃまラインを送り合う3分間"
      soloHref="/games/typing-tetris"
      createCpu={createTypingCpu}
      cpuTimeLimit={180}
      onMessage={onMessage}
      onGameStart={() => {
        setOpponent(EMPTY_OPPONENT);
        setIncoming(null);
      }}
      rules={
        <>
          <p className="font-medium text-foreground">ルール</p>
          <ul className="list-disc space-y-0.5 pl-5">
            <li>2人に同じ順番でピースと単語が配られます。ローマ字でも、かな（フリック）でも打てます。制限時間は3分</li>
            <li>スマホは、盤面を左右になぞると移動、タップで回転</li>
            <li>3語続けて打ち切ると、自分の一番下の段が吹き飛び、相手におじゃまラインを1段送ります</li>
            <li>2ライン消すと1段、3ラインで2段、4ラインで4段。単語を打ち切って消すと1段おまけ</li>
            <li>積み上がっても負けではありません。少し止まって、空の盤面で再開します。時間切れのとき点数が高い方の勝ち</li>
          </ul>
        </>
      }
      describeResult={(r) => {
        const lines = r.lines as number | undefined;
        const sent = r.sent as number | undefined;
        return [lines !== undefined ? `${lines} ライン` : '', sent ? `${sent} 段送った` : ''].filter(Boolean).join('・');
      }}
      renderGame={(view) => <BattleView {...view} opponent={opponent} incoming={incoming} />}
    />
  );
}
