import type { ReactNode } from 'react';

interface SectionHeadingProps {
  /** 2桁の通し番号（例: '01'） */
  index: string;
  /** 英語の見出し（例: 'Products'） */
  en: string;
  /** 日本語（または言語に応じた）見出し。見出しとして読み上げ・検索にも使う */
  label: string;
  sub?: ReactNode;
  className?: string;
}

/**
 * セクションの見出し。番号つきの細いラベル行と、英字＋青いドットの見出し、その横に日本語。
 * 大きさは「目を引くが本文の邪魔をしない」程度に抑えている。
 */
export function SectionHeading({ index, en, label, sub, className = '' }: SectionHeadingProps) {
  return (
    <div className={`mb-12 md:mb-16 ${className}`}>
      <div className="flex items-center gap-3 font-mono text-xs md:text-[13px] text-muted-foreground">
        <span className="text-primary">{index}</span>
        <span aria-hidden="true" className="h-px w-8 bg-foreground/25" />
        <span className="uppercase tracking-[0.06em]">{en}</span>
      </div>
      <h2 className="mt-5 flex flex-wrap items-end gap-x-5 gap-y-2">
        <span
          aria-hidden="true"
          className="font-grotesk font-semibold leading-[0.95] tracking-[-0.045em] text-[clamp(2.75rem,7vw,6.25rem)]"
        >
          {en}
          <span className="text-primary">.</span>
        </span>
        <span className="pb-[0.35em] text-lg md:text-2xl font-bold tracking-[0.02em]">{label}</span>
      </h2>
      {sub ? (
        <p className="mt-5 max-w-2xl text-base md:text-lg leading-[1.9] text-muted-foreground">{sub}</p>
      ) : null}
    </div>
  );
}
