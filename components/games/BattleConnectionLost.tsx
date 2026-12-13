'use client';

import { WifiOff } from 'lucide-react';

interface BattleConnectionLostProps {
  /** 同じ部屋へ入り直せるとき（部屋コードがあるとき）だけ渡す */
  onRetry?: () => void;
  onBack: () => void;
}

// オンライン対戦: 通信が途切れて切断されたときの画面
export function BattleConnectionLost({ onRetry, onBack }: BattleConnectionLostProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] p-4" data-testid="battle-connection-lost">
      <div className="w-full max-w-sm text-center space-y-5">
        <WifiOff className="w-12 h-12 mx-auto text-muted-foreground" />
        <div>
          <h2 className="text-2xl font-semibold mb-2">接続が切れました</h2>
          <p className="text-sm text-muted-foreground">
            通信が途切れたため、対戦から切断されました。
            {onRetry ? '同じ部屋にもう一度入れます。' : ''}
          </p>
        </div>
        <div className="space-y-3">
          {onRetry && (
            <button
              onClick={onRetry}
              className="w-full px-6 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90"
            >
              もう一度接続
            </button>
          )}
          <button
            onClick={onBack}
            className="w-full px-6 py-3 bg-card border border-border rounded-lg font-medium hover:bg-accent"
          >
            ロビーに戻る
          </button>
        </div>
      </div>
    </div>
  );
}
