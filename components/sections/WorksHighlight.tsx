'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { works } from '@/lib/works';

/**
 * トップの「制作事例・経歴」への入口。
 * 採用担当など「作った人」を知りたい人が、最初のスクロールで事例と経歴にたどり着けるようにする。
 */
export function WorksHighlight() {
  const { language } = useLanguage();
  const ja = language === 'ja';

  return (
    <section id="works" aria-labelledby="works-heading" className="container mx-auto px-4 pt-16 md:pt-24">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.04em] text-muted-foreground">Work / Case studies</p>
          <h2 id="works-heading" className="mt-2 text-2xl font-semibold md:text-[28px]">
            {ja ? '制作事例' : 'Case studies'}
          </h2>
        </div>
        <div className="flex gap-4 text-sm">
          <Link href="/career" className="text-muted-foreground hover:text-foreground">
            {ja ? '経歴 →' : 'Career →'}
          </Link>
          <Link href="/works" className="text-muted-foreground hover:text-foreground">
            {ja ? 'すべての事例 →' : 'All cases →'}
          </Link>
        </div>
      </div>

      <ol data-lab-pin className="grid lg:grid-cols-3">
        {works.slice(0, 3).map((w, i) => (
          <li key={w.slug} className="border-b border-border lg:border-b-0 lg:border-r lg:last:border-r-0">
            <Link href={`/works/${w.slug}`} className="group flex h-full flex-col gap-3 py-6 lg:px-6">
              <Image
                src={w.cover.src}
                alt={w.cover.alt}
                width={w.cover.width}
                height={w.cover.height}
                className="mb-2 aspect-[16/10] w-full rounded-md border border-border object-cover object-top transition-colors group-hover:border-line-strong"
              />
              <span className="font-mono text-[12px] text-accent">{String(i + 1).padStart(2, '0')} — {w.status}</span>
              <span className="text-lg font-semibold group-hover:underline group-hover:underline-offset-4">{w.name}</span>
              <span className="text-[15px] leading-relaxed text-muted-foreground">{w.catch}</span>
              <span className="mt-auto inline-flex items-center gap-1 pt-2 font-mono text-[12px] text-muted-foreground group-hover:text-foreground">
                {w.stack.slice(0, 3).join(' · ')}
                <ArrowRight className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
