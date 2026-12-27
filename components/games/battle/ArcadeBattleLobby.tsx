'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { ArrowLeft, Bot, Check, Copy, Home, Loader2, Swords, User, UserCheck, Users } from 'lucide-react';
import { OnlineIndicator } from '@/components/OnlineIndicator';
import { BattleConnectionLost } from '@/components/games/BattleConnectionLost';
import { CONNECTION_LOST_MESSAGE, isShareableRoomCode } from '@/hooks/battleSocket';
import { useArcadeBattle, type BattleResult, type GameStart } from '@/hooks/useArcadeBattle';
import { usePlayLayout } from '@/components/games/arcade/usePlayLayout';
import { CpuButtons, OFFER_CPU_SEC } from '@/components/games/battle/CpuButtons';
import { NextGames } from '@/components/games/NextGames';
import { battlePhase, useGameTracking, useQueueTracking } from '@/hooks/useGameTracking';
import type { CpuLevel, CreateCpu } from '@/lib/arcade-cpu';
import type { GameId } from '@/lib/next-games';

/**
 * 共通の対戦ロビー。メニュー・クイックマッチ・部屋コード・準備・カウントダウン・結果・切断からの復帰を受け持つ。
 * ゲームごとには、タイトル・ルール・対戦中の画面（renderGame）・結果の1行（describeResult）だけを渡す。
 */

type Battle = ReturnType<typeof useArcadeBattle>;

export interface ArcadeGameView {
  battle: Battle;
  start: GameStart;
  /** 対戦中か（終わったら false。盤面は残す） */
  live: boolean;
}

interface Props {
  /** サーバーの URL の名前（例: '2048-tetris'） */
  game: GameId;
  title: string;
  subtitle: string;
  soloHref: string;
  rules: ReactNode;
  createCpu: CreateCpu;
  cpuTimeLimit: number;
  renderGame: (view: ArcadeGameView) => ReactNode;
  describeResult?: (row: BattleResult['results'][number]) => string;
  /** 相手のメッセージ（opponent_state など）を受け取る */
  onMessage?: Parameters<typeof useArcadeBattle>[0]['onMessage'];
  /** 対戦が始まった（相手の盤面を空に戻す など） */
  onGameStart?: (start: GameStart) => void;
}

const NICK_KEY = 'battle-nickname';
const REASONS: Record<BattleResult['reason'], string> = {
  time_up: '時間切れ',
  all_finished: '2人とも積み上がった',
  decided: '相手が積み上がり、点数で決着',
  opponent_quit: '相手が抜けた',
};

export function ArcadeBattleLobby({ game, title, subtitle, soloHref, rules, createCpu, cpuTimeLimit, renderGame, describeResult, onMessage, onGameStart }: Props) {
  const [nickname, setNickname] = useState('');
  const [codeInput, setCodeInput] = useState('');
  const [joining, setJoining] = useState(false);
  const [copied, setCopied] = useState(false);
  const [start, setStart] = useState<GameStart | null>(null);
  const [offerCpu, setOfferCpu] = useState(false);
  const [cpuLevel, setCpuLevel] = useState<CpuLevel | null>(null);
  const nickRef = useRef<HTMLInputElement>(null);

  const battle = useArcadeBattle({
    game,
    createCpu,
    cpuTimeLimit,
    onGameStart: (st) => {
      onGameStart?.(st);
      setStart(st);
    },
    onMessage,
  });
  const { status, roomCode, players, myId, countdown, result, error } = battle;
  const me = players.find((p) => p.id === myId);
  const opponent = players.find((p) => p.id !== myId);

  useGameTracking(game, cpuLevel ? `cpu_${cpuLevel}` : 'online', battlePhase(status));
  useQueueTracking(game, status === 'queueing', cpuLevel ? 'cpu' : status === 'connecting' || status === 'waiting' ? 'matched' : 'cancel');

  // 読み込み前に打った名前を取りこぼさない
  useEffect(() => {
    const typed = nickRef.current?.value;
    if (typed) setNickname(typed.slice(0, 12));
    else {
      try {
        setNickname(localStorage.getItem(NICK_KEY) ?? '');
      } catch {
        /* 保存できない環境 */
      }
    }
  }, []);

  // 画面が切り替わったら先頭へ（対戦中は盤面に合わせる）
  const playRef = usePlayLayout<HTMLDivElement>(status === 'playing');
  useEffect(() => {
    if (status !== 'playing') window.scrollTo({ top: 0 });
  }, [status]);

  useEffect(() => {
    if (status !== 'queueing') return;
    const id = setTimeout(() => setOfferCpu(true), OFFER_CPU_SEC * 1000);
    return () => {
      clearTimeout(id);
      setOfferCpu(false);
    };
  }, [status]);

  const name = nickname.trim();
  const remember = () => {
    try {
      localStorage.setItem(NICK_KEY, name);
    } catch {
      /* 保存できない環境 */
    }
  };
  const back = () => {
    battle.leave();
    setCpuLevel(null);
    setStart(null);
    setJoining(false);
  };

  const playCpu = (level: CpuLevel) => {
    if (name) remember();
    if (status === 'queueing') battle.leave();
    setCpuLevel(level);
    battle.startCpu(name || 'あなた', level);
  };

  if (status === 'disconnected' && error === CONNECTION_LOST_MESSAGE) {
    const lost = roomCode;
    return (
      <BattleConnectionLost
        onBack={back}
        onRetry={
          isShareableRoomCode(lost)
            ? () => {
                back();
                battle.joinRoom(lost, name);
              }
            : undefined
        }
      />
    );
  }

  // 対戦中・結果
  if ((status === 'playing' || status === 'finished') && start) {
    return (
      <div className="container mx-auto px-4 py-6">
        {status === 'finished' && result && (
          <div className="mx-auto mb-6 max-w-2xl rounded-md border border-border p-5" role="status">
            <p className="font-mono text-[11px] uppercase tracking-[0.04em] text-muted-foreground">{REASONS[result.reason]}</p>
            <p className={`mt-1 text-2xl font-semibold ${result.winner === myId ? 'text-accent' : ''}`}>
              {result.winner === '' ? '引き分け' : result.winner === myId ? '勝ち！' : '負け'}
            </p>
            <ol className="mt-4 space-y-1 text-sm">
              {result.results.map((r, i) => (
                <li key={r.id} className="flex items-baseline gap-3">
                  <span className="w-4 font-mono text-muted-foreground">{i + 1}</span>
                  <span className="min-w-0 flex-1 truncate">
                    {r.nickname}
                    {r.id === myId && r.nickname !== 'あなた' ? '（あなた）' : ''}
                  </span>
                  {describeResult && <span className="text-[12px] text-muted-foreground">{describeResult(r)}</span>}
                  <span className="font-semibold tnum">{r.score.toLocaleString()}</span>
                </li>
              ))}
            </ol>
            <div className="mt-5 flex flex-wrap gap-2">
              {opponent ? (
                <button type="button" onClick={battle.rematch} className="btn btn-primary h-9 px-4 text-sm">
                  もう一度対戦する
                </button>
              ) : (
                <p className="self-center text-sm text-muted-foreground">相手は部屋を出ました</p>
              )}
              <button type="button" onClick={back} className="btn h-9 px-4 text-sm">
                メニューへ
              </button>
            </div>
            <NextGames from={game} className="mt-5 max-w-md" />
          </div>
        )}
        <div ref={playRef}>{renderGame({ battle, start, live: status === 'playing' })}</div>
      </div>
    );
  }

  const shell = (children: ReactNode) => (
    <div className="flex min-h-[80vh] flex-col items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">{children}</div>
    </div>
  );

  // 接続中・マッチング中
  if (status === 'connecting' || status === 'queueing') {
    return shell(
      <div className="space-y-6 text-center">
        <Loader2 className="mx-auto h-10 w-10 animate-spin text-accent" aria-hidden />
        <p className="text-lg font-semibold">{status === 'queueing' ? '対戦相手を探しています…' : '接続しています…'}</p>
        {offerCpu && (
          <div className="space-y-3 rounded-lg border border-border p-4">
            <p className="text-sm text-muted-foreground">まだ相手が見つかりません。CPU と対戦しますか？</p>
            <CpuButtons onPick={playCpu} />
          </div>
        )}
        <button type="button" onClick={back} className="btn h-9 px-4 text-sm">
          やめる
        </button>
      </div>,
    );
  }

  // 待機室・カウントダウン
  if (status === 'waiting' || status === 'countdown') {
    return shell(
      <>
        <button type="button" onClick={back} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" aria-hidden />
          部屋を出る
        </button>
        <div className="text-center">
          <h2 className="text-2xl font-semibold">対戦部屋</h2>
          {isShareableRoomCode(roomCode) ? (
            <div className="mt-3 flex items-center justify-center gap-2">
              <span className="rounded border border-border px-3 py-1.5 font-mono text-xl tracking-[0.2em]">{roomCode}</span>
              <button
                type="button"
                aria-label="部屋コードをコピー"
                onClick={() => {
                  navigator.clipboard?.writeText(roomCode).catch(() => {});
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1500);
                }}
                className="rounded border border-border p-2 hover:bg-muted"
              >
                {copied ? <Check className="h-4 w-4 text-accent" /> : <Copy className="h-4 w-4" />}
              </button>
            </div>
          ) : null}
          {isShareableRoomCode(roomCode) && !opponent && (
            <p className="mt-2 text-sm text-muted-foreground">このコードを相手に伝えて、部屋に入ってもらいましょう</p>
          )}
        </div>

        <div className="space-y-2">
          <h3 className="text-sm text-muted-foreground">プレイヤー（{players.length}/2）</h3>
          {[me, opponent].map((p, i) => (
            <div key={p?.id ?? i} className="flex items-center gap-3 rounded border border-border px-4 py-3">
              {p?.isReady ? <UserCheck className="h-4 w-4 text-accent" aria-hidden /> : <User className="h-4 w-4 text-muted-foreground" aria-hidden />}
              <span className="flex-1 truncate">{p ? `${p.nickname}${p.id === myId ? '（あなた）' : ''}` : '相手を待っています…'}</span>
              {p && <span className={`text-[12px] ${p.isReady ? 'text-accent' : 'text-muted-foreground'}`}>{p.isReady ? '準備OK' : '準備中'}</span>}
            </div>
          ))}
        </div>

        {status === 'countdown' ? (
          <p className="text-center font-mono text-6xl font-semibold text-accent tnum" aria-live="assertive">
            {countdown}
          </p>
        ) : (
          <button
            type="button"
            disabled={!opponent}
            onClick={() => battle.setReady(!me?.isReady)}
            className={`btn h-11 w-full text-sm ${me?.isReady ? '' : 'btn-primary'} disabled:opacity-50`}
          >
            {!opponent ? '相手が入ると準備できます' : me?.isReady ? '準備を取り消す' : '準備OK'}
          </button>
        )}
        {error && <p className="text-center text-sm text-destructive">{error}</p>}
      </>,
    );
  }

  // メニュー
  return shell(
    <>
      <div className="text-center">
        <h1 className="text-3xl font-semibold">{title}</h1>
        <p className="mt-2 text-muted-foreground">{subtitle}</p>
      </div>
      <div className="flex justify-center">
        <OnlineIndicator page={`${game}-battle`} />
      </div>

      <div className="space-y-2">
        <label htmlFor="arcade-nickname" className="text-sm font-medium">
          ニックネーム
        </label>
        <input
          id="arcade-nickname"
          ref={nickRef}
          value={nickname}
          onChange={(e) => setNickname(e.target.value.slice(0, 12))}
          maxLength={12}
          placeholder="名前を入力..."
          className="w-full rounded-lg border border-border bg-card px-4 py-3 outline-none focus:ring-2 focus:ring-primary"
        />
        {!name && <p className="text-xs text-muted-foreground">ニックネームを入れると対戦を始められます（12文字まで）</p>}
      </div>

      <div className="space-y-3">
        <button
          type="button"
          disabled={!name}
          onClick={() => {
            remember();
            battle.quickMatch(name);
          }}
          className="flex w-full items-center justify-center gap-3 rounded-lg bg-primary px-6 py-4 font-medium text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Swords className="h-5 w-5" aria-hidden />
          クイックマッチ
        </button>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={!name}
            onClick={() => {
              remember();
              battle.createRoom(name);
            }}
            className="flex items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 py-3 font-medium hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Users className="h-4 w-4" aria-hidden />
            部屋を作る
          </button>
          <button
            type="button"
            disabled={!name}
            onClick={() => setJoining((v) => !v)}
            className="flex items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 py-3 font-medium hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Users className="h-4 w-4" aria-hidden />
            部屋に参加
          </button>
        </div>
        {joining && (
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (!name || codeInput.trim().length < 4) return;
              remember();
              battle.joinRoom(codeInput, name);
            }}
          >
            <label htmlFor="arcade-code" className="sr-only">
              部屋コード
            </label>
            <input
              id="arcade-code"
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value.toUpperCase().slice(0, 6))}
              placeholder="XXXXXX"
              autoComplete="off"
              className="min-w-0 flex-1 rounded-lg border border-border bg-card px-4 py-3 text-center font-mono tracking-[0.3em] outline-none focus:ring-2 focus:ring-primary"
            />
            <button type="submit" disabled={codeInput.trim().length < 4} className="btn btn-primary h-auto px-5 text-sm disabled:opacity-50">
              参加
            </button>
          </form>
        )}
        {error && <p className="text-center text-sm text-destructive">{error}</p>}
      </div>

      <div className="space-y-2">
        <h2 className="flex items-center gap-2 text-sm font-medium">
          <Bot className="h-4 w-4 text-accent" aria-hidden />
          CPU と対戦（ニックネームなしでOK）
        </h2>
        <CpuButtons onPick={playCpu} />
      </div>

      <div className="space-y-3 border-t border-border pt-4 text-[13px] leading-relaxed text-muted-foreground">{rules}</div>

      <Link href={soloHref} className="flex items-center justify-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <Home className="h-4 w-4" aria-hidden />
        ひとりで遊ぶ
      </Link>
    </>,
  );
}
