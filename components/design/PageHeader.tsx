import type { ReactNode } from 'react';
import { CircuitJog } from '@/components/lab/CircuitJog';
import { LabLines } from '@/components/lab/LabLines';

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
  /** 動く背景を置く場所。広い画面では右、スマホでは見出しの下に入る。ないページは静かな配線だけ */
  stage?: ReactNode;
}

/**
 * 下層ページ共通の見出し。mono の小さなラベル行、h1、説明文、数値の行。
 * 背景には、トップの回路と同じ描き方の動かない配線を薄く敷く。
 */
export function PageHeader({ eyebrow = 'Index', en, label, sub, meta, children, topClassName = 'pt-28 md:pt-36', stage }: PageHeaderProps) {
  const text = (
    <>
      <p data-lab-solid className="flex w-fit items-center gap-2 font-mono text-[11px] uppercase tracking-[0.04em] text-muted-foreground">
        <span>{eyebrow}</span>
        {en !== eyebrow ? (
          <>
            <span aria-hidden="true" className="text-subtle">/</span>
            <span>{en}</span>
          </>
        ) : null}
        <CircuitJog className="ml-1" />
      </p>
      <h1 data-lab-solid className="mt-4 w-fit max-w-full text-[32px] font-semibold leading-[1.2] tracking-[-0.02em] md:text-[40px] break-words">
        {label}
      </h1>
      {sub ? <p data-lab-solid className="mt-6 w-fit max-w-[46em] text-base leading-[1.85] text-muted-foreground">{sub}</p> : null}
    </>
  );
  const numbers = meta && meta.length > 0 ? (
    <dl className="grid grid-cols-[repeat(auto-fit,minmax(68px,1fr))] gap-3 sm:grid-cols-4 sm:gap-6">
      {meta.map((m) => (
        <div key={m.label} className="flex flex-col-reverse border-l border-border pl-4">
          <dd className="text-2xl font-medium tracking-[-0.01em] tnum">{m.value}</dd>
          <dt className="mb-1.5 font-mono text-[11px] uppercase tracking-[0.04em] text-muted-foreground">{m.label}</dt>
        </div>
      ))}
    </dl>
  ) : null;

  return (
    <header className={`relative ${topClassName}`}>
      {stage ? null : <LabLines name={en} />}
      <div className="container relative mx-auto px-4">
        {stage ? (
          <div className="grid gap-8 border-b border-border pb-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)] lg:items-center lg:gap-16">
            <div className="min-w-0">
              {text}
              {numbers ? <div className="mt-8">{numbers}</div> : null}
              {children}
            </div>
            {stage}
          </div>
        ) : (
          <div className="grid gap-8 border-b border-border pb-10 md:grid-cols-12 md:pb-12">
            <div className="min-w-0 md:col-span-7">{text}</div>
            {numbers ? <div className="md:col-span-5 md:self-end">{numbers}</div> : null}
            {children}
          </div>
        )}
      </div>
    </header>
  );
}
