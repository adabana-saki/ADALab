import type { ReactNode } from 'react';

interface PageHeaderProps {
  /** 左上の小さなラベル（例: 'Index'） */
  eyebrow?: string;
  /** 大きく見せる英語のタイトル */
  en: string;
  /** 日本語のタイトル。読み上げと検索にはこちらを渡す */
  label: string;
  sub?: ReactNode;
  /** タイトル下に並べる数値など（例: [{ value: '53', label: 'Articles' }]） */
  meta?: { value: ReactNode; label: string }[];
  children?: ReactNode;
  /** 上の余白（ナビの下に置く余白を変えたいとき） */
  topClassName?: string;
}

/**
 * 下層ページ共通の大見出し。画面幅に合わせた巨大な英字タイトルと、英日ラベル・数値の行。
 */
export function PageHeader({ eyebrow = 'Index', en, label, sub, meta, children, topClassName = 'pt-28 md:pt-36' }: PageHeaderProps) {
  return (
    <header className={`relative overflow-hidden ${topClassName}`}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[size:calc(100%/6)_100%] md:bg-[size:calc(100%/12)_100%] bg-[linear-gradient(to_right,hsl(var(--foreground)/0.05)_1px,transparent_1px)]"
      />
      <div className="container relative mx-auto px-4">
        <div className="flex items-center gap-3 border-b border-foreground/15 pb-4 font-mono text-xs md:text-[13px] text-muted-foreground">
          <span className="text-primary">●</span>
          <span className="uppercase tracking-[0.06em]">{eyebrow}</span>
          <span aria-hidden="true" className="h-px w-8 bg-foreground/25" />
          <span>{label}</span>
        </div>
        <h1 className="mt-8 md:mt-10 font-grotesk font-semibold leading-[0.9] tracking-[-0.05em] text-[clamp(3.25rem,10vw,9rem)] break-words">
          <span aria-hidden="true">
            {en}
            <span className="text-primary">.</span>
          </span>
          <span className="sr-only">{label}</span>
        </h1>
        <div className="mt-8 md:mt-12 grid gap-8 border-b border-foreground/15 pb-10 md:grid-cols-12 md:pb-14">
          {sub ? (
            <p className="md:col-span-6 text-base md:text-lg leading-[1.9] text-foreground/85">{sub}</p>
          ) : (
            <span className="md:col-span-6" />
          )}
          {meta && meta.length > 0 ? (
            <dl className="md:col-span-6 grid grid-cols-3 gap-4 sm:gap-6 sm:grid-cols-4">
              {meta.map((m) => (
                <div key={m.label} className="border-l border-foreground/15 pl-4">
                  <dd className="font-grotesk text-3xl md:text-4xl font-semibold tracking-[-0.03em] tabular-nums">{m.value}</dd>
                  <dt className="mt-1 font-mono text-xs uppercase tracking-[0.06em] text-muted-foreground">{m.label}</dt>
                </div>
              ))}
            </dl>
          ) : null}
          {children}
        </div>
      </div>
    </header>
  );
}
