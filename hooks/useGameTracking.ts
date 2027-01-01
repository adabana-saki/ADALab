'use client';

import { useEffect, useRef } from 'react';
import { trackCustomEvent } from '@/components/analytics/GoogleAnalytics';
import { countPlay } from '@/lib/play-count';
import type { GameId } from '@/lib/next-games';

/**
 * どこまで遊ばれたかをアクセス解析に送る。送るのは、ゲーム名・遊び方・秒数だけ。
 * ニックネーム・点数・部屋コード・端末の番号は送らない。
 *
 * - game_start 始めた / game_end 最後まで遊んだ / game_quit 途中でやめた
 * - battle_queue 相手を探し始めた / battle_matched 見つかった / battle_cpu CPU に切り替えた / battle_cancel あきらめた
 * 始めた時は、自分のサーバーにも回数だけを足す（lib/play-count.ts）。
 * value は秒数（遊んだ時間、または待った時間）。
 */

export type PlayPhase = 'ready' | 'playing' | 'over';

const now = () => performance.now();
const secondsSince = (t: number) => Math.round((now() - t) / 1000);

/** ページを閉じる・別のページへ移るときに1回呼ぶ */
function useOnLeave(fn: () => void) {
  const ref = useRef(fn);
  ref.current = fn;
  useEffect(() => {
    const leave = () => ref.current();
    window.addEventListener('pagehide', leave);
    return () => {
      window.removeEventListener('pagehide', leave);
      leave();
    };
  }, []);
}

/** phase が null の間（一時停止など）は、前の状態のまま数える */
export function useGameTracking(game: GameId, mode: string, phase: PlayPhase | null) {
  const run = useRef<{ phase: PlayPhase; at: number; mode: string }>({ phase: 'ready', at: 0, mode });

  useEffect(() => {
    const r = run.current;
    if (phase === null || phase === r.phase) return;
    if (phase === 'playing') {
      r.at = now();
      r.mode = mode;
      trackCustomEvent('game_start', { game, mode });
      countPlay(game);
    } else if (r.phase === 'playing') {
      trackCustomEvent(phase === 'over' ? 'game_end' : 'game_quit', { game, mode: r.mode, value: secondsSince(r.at) });
    }
    r.phase = phase;
  }, [game, mode, phase]);

  useOnLeave(() => {
    const r = run.current;
    if (r.phase !== 'playing') return;
    r.phase = 'ready';
    trackCustomEvent('game_quit', { game, mode: r.mode, value: secondsSince(r.at) });
  });
}

/** 対戦ロビーの状態の名前（ゲームごとに少し違う）を、遊んでいるかどうかに直す */
export const battlePhase = (status: string): PlayPhase => (status === 'playing' ? 'playing' : status === 'finished' ? 'over' : 'ready');

/** outcome は、探すのをやめた時点での結果 */
export function useQueueTracking(game: GameId, queueing: boolean, outcome: 'matched' | 'cpu' | 'cancel') {
  const since = useRef<number | null>(null);

  useEffect(() => {
    if (queueing) {
      if (since.current !== null) return;
      since.current = now();
      trackCustomEvent('battle_queue', { game });
    } else if (since.current !== null) {
      trackCustomEvent(`battle_${outcome}`, { game, value: secondsSince(since.current) });
      since.current = null;
    }
  }, [game, queueing, outcome]);

  useOnLeave(() => {
    if (since.current === null) return;
    trackCustomEvent('battle_cancel', { game, value: secondsSince(since.current) });
    since.current = null;
  });
}
