'use client';

import { useSyncExternalStore } from 'react';
import { WifiOff } from 'lucide-react';
import { getBattleConnection, getDefaultBattleConnection, subscribeBattleConnection } from '@/hooks/battleSocket';

// オンライン対戦: 自分または相手の通信が途切れているときに画面上部へ表示する
export function BattleConnectionBanner() {
  const { selfUnstable, opponentUnstable } = useSyncExternalStore(
    subscribeBattleConnection,
    getBattleConnection,
    getDefaultBattleConnection
  );
  if (!selfUnstable && !opponentUnstable) return null;
  const text = selfUnstable ? '通信が不安定です。再接続中…' : '相手の通信が不安定です…';
  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="battle-connection-banner"
      className="fixed top-2 left-1/2 -translate-x-1/2 z-[120] flex items-center gap-2 px-4 py-2 rounded-full bg-amber-500 text-black text-sm font-medium shadow-lg"
    >
      <WifiOff className="w-4 h-4 shrink-0" />
      <span>{text}</span>
    </div>
  );
}
