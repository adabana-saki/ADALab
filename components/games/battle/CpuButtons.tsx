'use client';

import { useEffect, useState } from 'react';
import { Bot } from 'lucide-react';
import type { CpuLevel } from '@/lib/arcade-cpu';

/** 対戦ロビーで CPU を選ぶ部品。どのゲームのロビーでも同じものを使う */

/** この秒数待っても相手が来なければ、CPU 対戦をすすめる */
const OFFER_CPU_SEC = 8;

const CPU_LEVELS: [CpuLevel, string][] = [
  ['easy', 'よわい'],
  ['normal', 'ふつう'],
  ['hard', 'つよい'],
];

type OnPick = (level: CpuLevel) => void;

function CpuButtons({ onPick }: { onPick: OnPick }) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {CPU_LEVELS.map(([level, label]) => (
        <button
          key={level}
          type="button"
          onClick={() => onPick(level)}
          className="whitespace-nowrap rounded-lg border border-border bg-card px-2 py-3 text-sm font-medium hover:border-accent hover:bg-muted"
        >
          {label}
        </button>
      ))}
    </div>
  );
}

/** メニューに置く */
export function CpuMenu({ onPick }: { onPick: OnPick }) {
  return (
    <div className="space-y-2">
      <h2 className="flex items-center gap-2 text-sm font-medium">
        <Bot className="h-4 w-4 text-accent" aria-hidden="true" />
        CPU と対戦（ニックネームなしでOK）
      </h2>
      <CpuButtons onPick={onPick} />
    </div>
  );
}

/** 相手を探している画面に置く。しばらく見つからないと出る */
export function CpuOffer({ onPick }: { onPick: OnPick }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setShow(true), OFFER_CPU_SEC * 1000);
    return () => clearTimeout(id);
  }, []);
  if (!show) return null;
  return (
    <div className="space-y-3 rounded-lg border border-border p-4" role="status">
      <p className="text-sm text-muted-foreground">まだ相手が見つかりません。CPU と対戦しますか？</p>
      <CpuButtons onPick={onPick} />
    </div>
  );
}
