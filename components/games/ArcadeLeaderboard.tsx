'use client';

import { useCallback, useEffect, useState } from 'react';
import { Trophy } from 'lucide-react';
import { getDeviceId } from '@/hooks/useDeviceId';
import { useAuth } from '@/contexts/AuthContext';

/**
 * 新しいゲーム用の共通ランキング（/api/games/arcade/leaderboard）。
 * ゲームが終わったら finished に点数を渡すと、名前を入れて登録できる。
 */

export type ArcadeGame = '2048-tetris' | 'typing-tetris' | '2048-tetris-2m' | 'typing-tetris-2m';

interface Entry {
  id: number;
  nickname: string;
  score: number;
  detail: string | null;
}

interface Props {
  game: ArcadeGame;
  title?: string;
  /** 終わったゲームの点数と詳細。null の間は登録フォームを出さない */
  finished: { score: number; detail: Record<string, number | string> } | null;
  /** 詳細を1行の文にする（例: 「最大 256・3 連鎖」） */
  describe?: (detail: Record<string, number | string>) => string;
}

const API = '/api/games/arcade/leaderboard';
const NICK_KEY = 'arcade-nickname';

export function ArcadeLeaderboard({ game, title = 'ランキング', finished, describe }: Props) {
  const { getIdToken } = useAuth();
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [nickname, setNickname] = useState('');
  const [sending, setSending] = useState(false);
  const [sentFor, setSentFor] = useState<number | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const r = await fetch(`${API}?game=${game}&limit=10`, { cache: 'no-store' });
      if (!r.ok) throw new Error(String(r.status));
      const data = (await r.json()) as { leaderboard?: Entry[] };
      setEntries(data.leaderboard ?? []);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [game]);

  useEffect(() => {
    load();
    try {
      setNickname(localStorage.getItem(NICK_KEY) ?? '');
    } catch {
      /* 保存できない環境 */
    }
  }, [load]);

  // 新しいゲームが終わったら、登録済みの印を外す
  useEffect(() => {
    if (finished) setMessage(null);
  }, [finished]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!finished || sending) return;
    const name = nickname.trim().slice(0, 20);
    if (!name) return;
    setSending(true);
    setMessage(null);
    try {
      try {
        localStorage.setItem(NICK_KEY, name);
      } catch {
        /* 保存できない環境 */
      }
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      const token = await getIdToken().catch(() => null);
      if (token) headers.Authorization = `Bearer ${token}`;
      const r = await fetch(API, {
        method: 'POST',
        headers,
        body: JSON.stringify({ game, nickname: name, score: finished.score, detail: finished.detail, device_id: getDeviceId() }),
      });
      if (!r.ok) throw new Error(String(r.status));
      const data = (await r.json()) as { leaderboard?: Entry[] };
      setEntries(data.leaderboard ?? []);
      setSentFor(finished.score);
      setMessage('登録しました（自分の最高点だけが残ります）');
    } catch {
      setMessage('登録できませんでした。通信を確かめて、もう一度お試しください');
    } finally {
      setSending(false);
    }
  };

  const canSubmit = finished && finished.score > 0 && sentFor !== finished.score;

  return (
    <section className="rounded-md border border-border p-4" aria-labelledby={`lb-${game}`}>
      <h2 id={`lb-${game}`} className="flex items-center gap-2 text-sm font-semibold">
        <Trophy className="h-4 w-4 text-accent" aria-hidden />
        {title}
      </h2>

      {canSubmit && (
        <form onSubmit={submit} className="mt-3 flex gap-2">
          <label className="sr-only" htmlFor={`nick-${game}`}>
            ランキングに出す名前
          </label>
          <input
            id={`nick-${game}`}
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            maxLength={20}
            placeholder="名前（20文字まで）"
            className="min-w-0 flex-1 rounded border border-border bg-background px-3 py-1.5 text-sm outline-none focus:border-accent"
          />
          <button type="submit" disabled={sending || !nickname.trim()} className="btn btn-primary h-8 shrink-0 px-3 text-sm disabled:opacity-50">
            {sending ? '登録中…' : `${finished.score.toLocaleString()} 点を登録`}
          </button>
        </form>
      )}
      {message && <p className="mt-2 text-[12px] text-muted-foreground" role="status">{message}</p>}

      <ol className="mt-3 space-y-1 text-sm">
        {entries === null && !failed && <li className="text-muted-foreground">読み込み中…</li>}
        {failed && <li className="text-muted-foreground">ランキングを読み込めませんでした</li>}
        {entries?.length === 0 && <li className="text-muted-foreground">まだ記録がありません。最初の1人になろう</li>}
        {entries?.map((e, i) => {
          let d: Record<string, number | string> | null = null;
          try {
            d = e.detail ? (JSON.parse(e.detail) as Record<string, number | string>) : null;
          } catch {
            d = null;
          }
          return (
            <li key={e.id} className="flex items-baseline gap-2">
              <span className={`w-5 shrink-0 text-right font-mono text-[12px] ${i < 3 ? 'text-accent' : 'text-muted-foreground'}`}>{i + 1}</span>
              <span className="min-w-0 flex-1 truncate">{e.nickname}</span>
              {d && describe && <span className="hidden shrink-0 text-[12px] text-muted-foreground sm:inline">{describe(d)}</span>}
              <span className="shrink-0 font-semibold tnum">{e.score.toLocaleString()}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
