'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ArcadeBattleLobby, type ArcadeGameView } from '@/components/games/battle/ArcadeBattleLobby';
import { TetrisField } from '@/components/games/typing-tetris/TetrisField';
import { useTypingTetris } from '@/components/games/typing-tetris/useTypingTetris';
import { createSeededRandom } from '@/lib/seededRandom';
import { FIELD_COL, FIELD_ROW } from '@/lib/tetris-engine';
import { attackLines } from '@/lib/typing-tetris-attack';

/**
 * タイピングテトリスのオンライン対戦。
 * 2人に同じ順番でピースと単語が配られ、3分間の点数で競う。2ライン以上消すと相手におじゃまラインを送る。
 * 相手の盤面と入力中の単語はリアルタイムに横に出る。部屋・準備・決着は共通の土台が受け持つ。
 */

interface Opponent {
  field: number[][];
  word: string;
  typed: number;
  score: number;
  lines: number;
  finished: boolean;
}

interface Incoming {
  lines: number;
  hole: number;
  key: number;
}

const EMPTY_FIELD = Array.from({ length: FIELD_ROW }, () => Array(FIELD_COL).fill(0));
const EMPTY_OPPONENT: Opponent = { field: EMPTY_FIELD, word: '', typed: 0, score: 0, lines: 0, finished: false };
const SEND_GAP_MS = 100;

function formatTime(sec: number | null) {
  if (sec === null) return '–:––';
  const s = Math.max(0, sec);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function BattleView({
  battle,
  start,
  live,
  opponent,
  incoming,
  myFinished,
  setMyFinished,
}: ArcadeGameView & { opponent: Opponent; incoming: Incoming | null; myFinished: boolean; setMyFinished: (v: boolean) => void }) {
  const rng = useRef(createSeededRandom(start.seed));
  const lastSent = useRef(0);
  const lastLocked = useRef('');
  const [sentFlash, setSentFlash] = useState<{ n: number; key: number } | null>(null);
  const [gotFlash, setGotFlash] = useState<{ n: number; key: number } | null>(null);

  const game = useTypingTetris({
    lang: 'ja',
    random: () => rng.current.next(),
    onLock: ({ rows, bonus }) => {
      const n = attackLines(rows, bonus);
      if (n > 0) {
        battle.send({ type: 'attack', lines: n });
        setSentFlash({ n, key: Date.now() });
      }
    },
    onOver: (st) => {
      setMyFinished(true);
      battle.send({ type: 'state', field: st.field, word: '', typed: 0, score: st.score, lines: st.lines, words: st.typedWords, locked: true });
      battle.send({ type: 'topped_out', score: st.score });
    },
  });
  const { st, view, typedLen, phase } = game;

  // 新しい対戦が始まったら、同じタネで最初から
  useEffect(() => {
    rng.current = createSeededRandom(start.seed);
    lastLocked.current = '';
    setMyFinished(false);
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
    const lockedKey = `${st.lines}:${st.typedWords}:${st.score}:${st.misses}`;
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
      <div className="mb-4 flex items-center justify-between gap-4 border-b border-border pb-3">
        <div className="font-mono text-2xl font-semibold tnum" aria-label="残り時間">
          {formatTime(battle.timeLeft)}
        </div>
        <p className={`text-sm tnum ${lead > 0 ? 'text-accent' : lead < 0 ? 'text-destructive' : 'text-muted-foreground'}`}>
          {lead === 0 ? '同点' : lead > 0 ? `${lead.toLocaleString()} 点リード` : `${(-lead).toLocaleString()} 点差`}
        </p>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,0.6fr)] items-start gap-4 sm:gap-8">
        {/* 自分 */}
        <div className="min-w-0">
          <div className="mb-2 flex items-baseline justify-between gap-2">
            <span className="truncate text-sm font-medium">{me?.nickname ?? 'あなた'}（あなた）</span>
            <span className="text-xl font-semibold tnum">{st.score.toLocaleString()}</span>
          </div>
          <div className="relative">
            <TetrisField
              view={view}
              width="min(52vw, 260px)"
              label="自分の盤面"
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
            {gotFlash && (
              <p key={gotFlash.key} className="pointer-events-none absolute inset-x-0 top-3 text-center font-mono text-sm font-bold text-destructive drop-shadow animate-[fade-up_900ms_ease-out_forwards]">
                おじゃま +{gotFlash.n}
              </p>
            )}
            {sentFlash && (
              <p key={sentFlash.key} className="pointer-events-none absolute inset-x-0 top-1/3 text-center font-mono text-sm font-bold text-accent drop-shadow animate-[fade-up_900ms_ease-out_forwards]">
                {sentFlash.n} 段送った！
              </p>
            )}
          </div>

          <div className="mx-auto mt-3 max-w-[260px]">
            <p className="text-2xl font-semibold tracking-wide" aria-live="polite">
              {live && !myFinished ? (
                <>
                  <span className="text-accent">{st.word.text.slice(0, typedLen)}</span>
                  <span>{st.word.text.slice(typedLen)}</span>
                </>
              ) : (
                <span className="text-muted-foreground">—</span>
              )}
            </p>
            {live && !myFinished && <p className="font-mono text-sm text-muted-foreground">{st.word.answer}</p>}
            <input
              ref={game.inputRef}
              value={st.input}
              onChange={(e) => game.onType(e.target.value)}
              onKeyDown={game.onKeyDown}
              disabled={!live || myFinished}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              aria-label="ここに入力（半角英字）"
              placeholder="ここに入力（半角英字）"
              className="mt-2 w-full rounded border border-border bg-background px-3 py-2 font-mono text-lg outline-none focus:border-accent"
            />
            <div className="mt-2 flex gap-2 md:hidden">
              {[
                { label: '←', fn: () => game.move(-1), aria: '左へ' },
                { label: '回転', fn: game.rotate, aria: '回転' },
                { label: '→', fn: () => game.move(1), aria: '右へ' },
              ].map((b) => (
                <button
                  key={b.aria}
                  type="button"
                  aria-label={b.aria}
                  disabled={!live || myFinished}
                  onClick={() => {
                    b.fn();
                    game.inputRef.current?.focus();
                  }}
                  className="flex-1 rounded border border-border py-2 font-mono disabled:opacity-40"
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 相手（リアルタイム） */}
        <div className="min-w-0">
          <div className="mb-2 flex items-baseline justify-between gap-2">
            <span className="truncate text-sm text-muted-foreground">{them?.nickname ?? '相手'}</span>
            <span className="font-semibold tnum">{opponent.score.toLocaleString()}</span>
          </div>
          <TetrisField
            view={opponent.field}
            width="min(30vw, 160px)"
            label={`${them?.nickname ?? '相手'}の盤面`}
            overlay={
              opponent.finished ? <div className="absolute inset-0 flex items-center justify-center bg-background/75 text-xs">積み上がり</div> : null
            }
          />
          <p className="mt-3 truncate text-base font-semibold" aria-label="相手が入力中の単語">
            <span className="text-accent">{opponent.word.slice(0, opponent.typed)}</span>
            <span className="text-muted-foreground">{opponent.word.slice(opponent.typed)}</span>
          </p>
          <p className="mt-1 text-[12px] text-muted-foreground tnum">{opponent.lines} ライン</p>
          <p className="mt-5 hidden text-[12px] leading-relaxed text-muted-foreground md:block">
            ← → で移動・↑ で回転。単語を打ち切るとピースが落ちる。2ライン以上消すとおじゃまラインを送れます。
          </p>
        </div>
      </div>
    </div>
  );
}

export function TypingTetrisBattle() {
  const [opponent, setOpponent] = useState<Opponent>(EMPTY_OPPONENT);
  const [incoming, setIncoming] = useState<Incoming | null>(null);
  const [myFinished, setMyFinished] = useState(false);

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
    } else if (msg.type === 'player_finished') {
      setOpponent((o) => ({ ...o, finished: true, word: '', typed: 0 }));
    }
  }, []);

  return (
    <ArcadeBattleLobby
      game="typing-tetris"
      title="タイピングテトリス 対戦"
      subtitle="相手の盤面と入力中の単語を見ながら、おじゃまラインを送り合う3分間"
      soloHref="/games/typing-tetris"
      onMessage={onMessage}
      onGameStart={() => {
        setOpponent(EMPTY_OPPONENT);
        setIncoming(null);
      }}
      rules={
        <>
          <p className="font-medium text-foreground">ルール</p>
          <ul className="list-disc space-y-0.5 pl-5">
            <li>2人に同じ順番でピースと単語が配られます（日本語・ローマ字入力）。制限時間は3分</li>
            <li>2ライン消すと1段、3ラインで2段、4ラインで4段のおじゃまラインを相手に送ります。単語を打ち切って消すと1段おまけ</li>
            <li>時間切れのとき点数が高い方の勝ち。積み上がったらその時点の点数で確定し、相手がそれを上回れば決着</li>
            <li>相手の盤面と入力中の単語は右側にリアルタイムで表示されます</li>
          </ul>
        </>
      }
      describeResult={(r) => {
        const lines = r.lines as number | undefined;
        const sent = r.sent as number | undefined;
        return [lines !== undefined ? `${lines} ライン` : '', sent ? `${sent} 段送った` : ''].filter(Boolean).join('・');
      }}
      renderGame={(view) => <BattleView {...view} opponent={opponent} incoming={incoming} myFinished={myFinished} setMyFinished={setMyFinished} />}
    />
  );
}
