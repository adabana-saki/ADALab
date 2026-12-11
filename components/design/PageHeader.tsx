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
        <div
          aria-hidden="true"
          className="flex items-baseline justify-between gap-4 border-b border-foreground/15 pb-4 text-xs md:text-sm font-medium uppercase tracking-[0.2em] text-muted-foreground"
        >
          <span>({eyebrow})</span>
          <span className="tracking-[0.12em]">{label}</span>
        </div>
        <h1 className="mt-6 md:mt-8 font-grotesk font-bold uppercase leading-[0.82] tracking-[-0.05em] text-[clamp(3.5rem,14vw,13rem)] break-words">
          <span aria-hidden="true">{en}</span>
          <span className="sr-only">{label}</span>
        </h1>
        <div className="mt-8 md:mt-12 grid gap-8 border-b border-foreground/15 pb-10 md:grid-cols-12 md:pb-14">
          {sub ? (
            <p className="md:col-span-6 text-base md:text-lg leading-relaxed text-muted-foreground">{sub}</p>
          ) : (
            <span className="md:col-span-6" />
          )}
          {meta && meta.length > 0 ? (
            <dl className="md:col-span-6 grid grid-cols-2 gap-6 sm:grid-cols-4">
              {meta.map((m) => (
                <div key={m.label} className="border-l border-foreground/15 pl-4">
                  <dd className="font-grotesk text-3xl md:text-4xl font-bold tracking-tight">{m.value}</dd>
                  <dt className="mt-1 text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">{m.label}</dt>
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
