import type { CpuLevel } from '@/lib/arcade-cpu';

/** この秒数待っても相手が来なければ、CPU 対戦をすすめる */
export const OFFER_CPU_SEC = 8;

const CPU_LEVELS: [CpuLevel, string][] = [
  ['easy', 'よわい'],
  ['normal', 'ふつう'],
  ['hard', 'つよい'],
];

export function CpuButtons({ onPick }: { onPick: (level: CpuLevel) => void }) {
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
