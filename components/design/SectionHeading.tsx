import type { ReactNode } from 'react';

interface SectionHeadingProps {
  /** 2桁の通し番号（例: '01'） */
  index: string;
  /** 大きく見せる英語の見出し */
  en: string;
  /** 日本語（または言語に応じた）見出し。スクリーンリーダーと検索エンジンにはこちらを読ませる */
  label: string;
  sub?: ReactNode;
  className?: string;
}

/**
 * 英日ペアの大見出し。上に細い罫線と番号、その下に画面幅に合わせた大きな英字。
 */
export function SectionHeading({ index, en, label, sub, className = '' }: SectionHeadingProps) {
  return (
    <div className={`mb-12 md:mb-16 border-t border-foreground/15 pt-4 text-left ${className}`}>
      <div
        aria-hidden="true"
        className="flex items-baseline justify-between gap-4 text-xs md:text-sm font-medium tracking-[0.2em] uppercase text-muted-foreground"
      >
        <span>({index})</span>
        <span className="tracking-[0.12em]">{label}</span>
      </div>
      <h2 className="mt-3 md:mt-4 font-grotesk font-bold uppercase leading-[0.85] tracking-[-0.045em] text-[clamp(3rem,10.5vw,9.5rem)] break-words">
        <span aria-hidden="true">{en}</span>
        <span className="sr-only">{label}</span>
      </h2>
      {sub ? (
        <p className="mt-6 max-w-xl text-base md:text-lg leading-relaxed text-muted-foreground">{sub}</p>
      ) : null}
    </div>
  );
}
