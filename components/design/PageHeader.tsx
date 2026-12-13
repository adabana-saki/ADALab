import type { ReactNode } from 'react';

interface PageHeaderProps {
  /** 左上の小さなラベル（例: 'Index'） */
  eyebrow?: string;
  /** 英語のタイトル（ラベル行に小さく出す） */
  en: string;
  /** ページのタイトル。見出し（h1）として表示する */
  label: string;
  sub?: ReactNode;
  /** タイトル下に並べる数値など（例: [{ value: '53', label: 'Articles' }]） */
  meta?: { value: ReactNode; label: string }[];
  children?: ReactNode;
  /** 上の余白（ナビの下に置く余白を変えたいとき） */
  topClassName?: string;
}

/**
 * 下層ページ共通の見出し（02 計器）。mono の小さなラベル行、h1、説明文、数値の行。
 * 大きさで押さず、余白と 1px の線で区切る。
 */
export function PageHeader({ eyebrow = 'Index', en, label, sub, meta, children, topClassName = 'pt-28 md:pt-36' }: PageHeaderProps) {
  return (
    <header className={`relative ${topClassName}`}>
      <div className="container relative mx-auto px-4">
        <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.04em] text-muted-foreground">
          <span>{eyebrow}</span>
          {en !== eyebrow ? (
            <>
              <span aria-hidden="true" className="text-subtle">/</span>
              <span>{en}</span>
            </>
          ) : null}
        </p>
        <h1 className="mt-4 text-[32px] font-semibold leading-[1.2] tracking-[-0.02em] md:text-[40px] break-words">
          {label}
        </h1>
        <div className="mt-6 grid gap-8 border-b border-border pb-10 md:grid-cols-12 md:pb-12">
          {sub ? (
            <p className="md:col-span-7 text-base leading-[1.85] text-muted-foreground">{sub}</p>
          ) : (
            <span className="md:col-span-7" />
          )}
          {meta && meta.length > 0 ? (
            <dl className="md:col-span-5 grid grid-cols-3 gap-4 sm:gap-6 sm:grid-cols-4 md:self-end">
              {meta.map((m) => (
                <div key={m.label} className="flex flex-col-reverse border-l border-border pl-4">
                  <dd className="text-2xl font-medium tracking-[-0.01em] tnum">{m.value}</dd>
                  <dt className="mb-1.5 font-mono text-[11px] uppercase tracking-[0.04em] text-muted-foreground">{m.label}</dt>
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
