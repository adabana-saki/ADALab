import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Navigation } from '@/components/Navigation';
import { Footer } from '@/components/Footer';
import { PageHeader } from '@/components/design/PageHeader';
import { BreadcrumbStructuredData } from '@/components/BreadcrumbStructuredData';
import { works } from '@/lib/works';
import { SITE_CONFIG } from '@/lib/constants';

export const metadata: Metadata = {
  title: '制作事例｜ナナシノコエ・adalab focus・Sumio の設計と判断',
  description:
    'Adabana Saki（ADA Lab）の代表作5つの制作事例。解きたかった困りごと、設計で決めたこと、つまずいて直したこと、AI の使い方と自分で判断したところをまとめています。',
  alternates: { canonical: `${SITE_CONFIG.url}/works` },
  openGraph: {
    title: '制作事例 | ADA Lab',
    description: 'ナナシノコエ・adalab focus・Sumio・Rem Bot・QRaft の設計と判断をまとめた制作事例。',
    url: `${SITE_CONFIG.url}/works`,
    type: 'website',
    locale: 'ja_JP',
    images: [{ url: '/images/og/works.png', width: 1200, height: 630, alt: '制作事例 | ADA Lab' }],
  },
  twitter: { card: 'summary_large_image', images: ['/images/og/works.png'] },
};

export default function WorksPage() {
  return (
    <>
      <BreadcrumbStructuredData items={[{ name: '制作事例', path: '/works' }]} />
      <Navigation />
      <main id="main-content" className="min-h-screen bg-background">
        <PageHeader
          eyebrow="Work"
          en="Case Studies"
          label="制作事例"
          sub="作ったものの中から、深く作り込んだ5つを選びました。何を解きたかったか、どう設計したか、どこでつまずいたか、AI をどう使ってどこを自分で決めたかを書いています。ほかのプロダクトは製品一覧にあります。"
          meta={[{ value: String(works.length).padStart(2, '0'), label: 'Cases' }]}
        />

        <div className="container mx-auto px-4 pt-6 pb-24">
          <ol className="border-b border-border">
            {works.map((work, i) => (
              <li key={work.slug} className="border-t border-border">
                <Link
                  href={`/works/${work.slug}`}
                  className="group grid gap-5 py-8 md:grid-cols-12 md:items-center md:gap-10 md:py-12"
                >
                  <Image
                    src={work.cover.src}
                    alt={work.cover.alt}
                    width={work.cover.width}
                    height={work.cover.height}
                    priority={i === 0}
                    className="aspect-[16/10] w-full rounded-md border border-border object-cover object-top transition-colors group-hover:border-line-strong md:col-span-6"
                  />
                  <div className="md:col-span-6">
                    <span className="font-mono text-sm text-primary">{String(i + 1).padStart(2, '0')}</span>
                    <h2 className="mt-2 text-2xl font-semibold leading-snug group-hover:text-primary transition-colors">
                      {work.name}
                    </h2>
                    <p className="mt-2 font-mono text-xs text-muted-foreground">{work.status}</p>
                    <p className="mt-4 text-base md:text-[17px] leading-[1.9]">{work.catch}</p>
                    <ul className="mt-4 flex flex-wrap gap-2">
                      {work.stack.slice(0, 5).map((s) => (
                        <li key={s} className="rounded border border-border px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
                          {s}
                        </li>
                      ))}
                    </ul>
                    <span className="mt-5 inline-flex items-center gap-1 text-sm text-primary">
                      事例を読む <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ol>

          <p className="mt-10 text-sm text-muted-foreground">
            作っている人については <Link href="/company" className="text-primary underline-offset-4 hover:underline">プロフィール</Link>、
            ほかのアプリは <Link href="/products" className="text-primary underline-offset-4 hover:underline">製品一覧</Link> をご覧ください。
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
