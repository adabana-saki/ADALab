import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { Navigation } from '@/components/Navigation';
import { Footer } from '@/components/Footer';
import { PageHeader } from '@/components/design/PageHeader';
import { BreadcrumbStructuredData } from '@/components/BreadcrumbStructuredData';
import Image from 'next/image';
import { works, getWork } from '@/lib/works';
import { ArchFigure } from '@/components/works/ArchFigure';
import { SITE_CONFIG } from '@/lib/constants';

export const dynamicParams = false;

export function generateStaticParams() {
  return works.map((w) => ({ slug: w.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const work = getWork(slug);
  if (!work) return {};
  const url = `${SITE_CONFIG.url}/works/${work.slug}`;
  return {
    title: `${work.name} の制作事例｜設計・つまずき・AI の使い方`,
    description: work.description,
    alternates: { canonical: url },
    openGraph: {
      title: `${work.name} の制作事例 | ADA Lab`,
      description: work.description,
      url,
      type: 'article',
      locale: 'ja_JP',
      images: [{ url: `/images/og/works-${work.slug}.png`, width: 1200, height: 630, alt: `${work.name} の制作事例` }],
    },
    twitter: { card: 'summary_large_image', images: [`/images/og/works-${work.slug}.png`] },
  };
}

function Section({ no, title, children, wide = false }: { no: string; title: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <section className="grid gap-4 border-t border-border py-10 md:grid-cols-12 md:gap-8 md:py-14">
      <div className={wide ? 'md:col-span-12' : 'md:col-span-4'}>
        <span className="font-mono text-sm text-primary">{no}</span>
        <h2 className="mt-2 text-2xl font-semibold leading-snug">{title}</h2>
      </div>
      <div className={`${wide ? "md:col-span-12" : "md:col-span-8 max-w-[40em]"} text-base md:text-[17px] leading-[1.95] text-muted-foreground`}>
        {children}
      </div>
    </section>
  );
}

function ItemList({ items }: { items: { title: string; body: string }[] }) {
  return (
    <dl className="space-y-7">
      {items.map((item) => (
        <div key={item.title}>
          <dt className="font-semibold text-foreground">{item.title}</dt>
          <dd className="mt-1">{item.body}</dd>
        </div>
      ))}
    </dl>
  );
}

export default async function WorkPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const work = getWork(slug);
  if (!work) notFound();

  const index = works.findIndex((w) => w.slug === work.slug);
  const next = works[(index + 1) % works.length];

  return (
    <>
      <BreadcrumbStructuredData
        items={[
          { name: '制作事例', path: '/works' },
          { name: work.name, path: `/works/${work.slug}` },
        ]}
      />
      <Navigation />
      <main id="main-content" className="min-h-screen bg-background">
        <PageHeader eyebrow="Work" en="Case Study" label={work.name} sub={work.catch} />

        <div className="container mx-auto px-4 pt-6 pb-24">
          <Link href="/works" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> 制作事例の一覧
          </Link>

          {/* 概要（キー / 値の行） */}
          <dl className="mt-8 mb-6 border-b border-border">
            {[
              { label: '期間', value: work.period },
              { label: '担当', value: work.role },
              { label: '状態', value: work.status },
              { label: '技術', value: work.stack.join(' / ') },
            ].map((row) => (
              <div key={row.label} className="grid gap-1 border-t border-border py-5 md:grid-cols-12 md:gap-8">
                <dt className="font-mono text-sm text-muted-foreground md:col-span-4">{row.label}</dt>
                <dd className="text-base font-medium md:col-span-8">{row.value}</dd>
              </div>
            ))}
          </dl>

          {/* 実際の画面。縦長は3列、横長は残りの幅を使う（12列の格子） */}
          <div className="mb-10 grid gap-4 md:grid-cols-12">
            {(() => {
              const portrait = work.shots.filter((x) => x.height > x.width).length;
              const landscape = work.shots.length - portrait;
              const rest = 12 - portrait * 3;
              const landSpan = landscape === 1 ? Math.min(9, Math.max(6, rest)) : 6;
              const span: Record<number, string> = { 3: 'md:col-span-3', 6: 'md:col-span-6', 9: 'md:col-span-9', 12: 'md:col-span-12' };
              return work.shots.map((shot) => (
                <figure key={shot.src} className={shot.height > shot.width ? 'md:col-span-3' : span[landSpan] ?? 'md:col-span-6'}>
                  <Image
                    src={shot.src}
                    alt={shot.alt}
                    width={shot.width}
                    height={shot.height}
                    className="w-full rounded-md border border-border"
                    sizes="(min-width: 768px) 60vw, 100vw"
                    priority
                  />
                  <figcaption className="mt-2 text-[13px] leading-relaxed text-muted-foreground">{shot.caption}</figcaption>
                </figure>
              ));
            })()}
          </div>

          <div className="border-b border-border">
            <Section no="00" title="構成" wide>
              <ArchFigure columns={work.architecture} title={`${work.name} の構成図`} />
            </Section>
            <Section no="01" title="解きたかったこと">
              <p>{work.problem}</p>
            </Section>
            <Section no="02" title="設計で決めたこと">
              <ItemList items={work.decisions} />
            </Section>
            <Section no="03" title="つまずいて直したこと">
              <ItemList items={work.challenges} />
            </Section>
            <Section no="04" title="確かめられる事実">
              <ul className="list-disc space-y-2 pl-5">
                {work.facts.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </Section>
            <Section no="05" title="AI の使い方と、自分で決めたこと">
              <p>{work.aiUsage}</p>
            </Section>
            <Section no="06" title="リンク・関連記事">
              <ul className="space-y-2">
                {work.links.map((l) => {
                  const external = l.href.startsWith('http');
                  return (
                    <li key={l.href}>
                      <Link
                        href={l.href}
                        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                        className="inline-flex items-center gap-1 text-primary underline-offset-4 hover:underline"
                      >
                        {l.label}
                        {external ? <ArrowUpRight className="h-4 w-4" /> : null}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </Section>
          </div>

          {next && next.slug !== work.slug ? (
            <Link href={`/works/${next.slug}`} className="group mt-12 block border-t border-border pt-8">
              <span className="font-mono text-xs text-muted-foreground">次の事例</span>
              <span className="mt-2 block text-xl font-semibold group-hover:text-primary transition-colors">{next.name}</span>
            </Link>
          ) : null}
        </div>
      </main>
      <Footer />
    </>
  );
}
