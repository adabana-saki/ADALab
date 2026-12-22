import type { ReactNode } from 'react';
import { CircuitJog } from '@/components/lab/CircuitJog';

interface SectionHeadingProps {
  /** 2桁の通し番号（例: '01'） */
  index: string;
  /** 英語の見出し（例: 'Products'）。ラベル行に小さく出す */
  en: string;
  /** 日本語（または言語に応じた）見出し。見出しとして読み上げ・検索にも使う */
  label: string;
  sub?: ReactNode;
  /** 見出しの右端に置くリンクなど（例: 「すべて見る →」） */
  action?: ReactNode;
  className?: string;
}

/**
 * セクションの見出し。mono の番号ラベル、見出し、説明文。下に 1px の線。
 */
export function SectionHeading({ index, en, label, sub, action, className = '' }: SectionHeadingProps) {
  return (
    <div className={`mb-8 md:mb-10 ${className}`}>
      <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.04em] text-muted-foreground">
        <span className="tnum">{index}</span>
        <span aria-hidden="true" className="text-subtle">/</span>
        <span>{en}</span>
        <CircuitJog className="ml-1" />
      </p>
      <div className="mt-3 flex items-end justify-between gap-6">
        <h2 className="text-2xl font-semibold leading-[1.35] tracking-[-0.01em]">{label}</h2>
        {action ? <div className="shrink-0 pb-1 text-[13px] text-muted-foreground">{action}</div> : null}
      </div>
      {sub ? <p className="mt-2 max-w-2xl text-sm leading-[1.8] text-muted-foreground">{sub}</p> : null}
    </div>
  );
}
