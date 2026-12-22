'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { labNotes } from '@/lib/lab-notes';
import { Navigation } from '@/components/Navigation';
import { Footer } from '@/components/Footer';
import { ArrowUpRight } from 'lucide-react';
import { LabCanvas, type LabRef } from '@/components/lab/LabCanvas';
import { PageHeader } from '@/components/design/PageHeader';
import { useLanguage } from '@/contexts/LanguageContext';
import { productsData, productStatus } from '@/lib/products';
import { productShots } from '@/lib/product-shots';
import { Chip, ProductIcon, StatusChip } from '@/components/design/ProductBits';

const images = productsData.ja.map((p) => p.image);

export default function ProductsPage() {
  const { language } = useLanguage();
  const products = productsData[language];

  // 立方体が組む製品。カードに触れたらその製品、スクロール中は画面の真ん中に近いカードの製品にする
  const lab = useRef<LabRef>(null);
  const list = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(-1);
  const point = useCallback((slug: string) => lab.current?.select(productsData.ja.findIndex((p) => p.slug === slug)), []);
  useEffect(() => {
    let timer = 0;
    const onScroll = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (window.innerWidth < 1024 || !list.current) return;
        const middle = window.innerHeight / 2;
        const cards = [...list.current.querySelectorAll<HTMLElement>('[data-slug]')];
        const near = (e: HTMLElement) => {
          const b = e.getBoundingClientRect();
          return Math.abs((b.top + b.bottom) / 2 - middle);
        };
        const best = cards.sort((a, b) => near(a) - near(b))[0];
        if (best?.dataset.slug) point(best.dataset.slug);
      }, 90);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('scroll', onScroll);
    };
  }, [point]);

  const content = {
    ja: {
      subtitle: 'ADA Lab（Adabana Saki）が個人で開発・公開しているサービスです。今すぐ使えるものと、開発中のものを正直に分けています。',
      live: '公開中',
      beta: 'GitHub で公開中（v0.3）',
      review: 'ストア審査中',
      dev: '開発中',
      liveHead: '今すぐ使える',
      devHead: '準備中・開発中',
      open: 'サイトを開く',
      details: '詳細を見る',
    },
    en: {
      subtitle: 'Services ADA Lab builds and runs itself. Honestly split into what you can use today and what is still in progress.',
      live: 'Live',
      beta: 'On GitHub (v0.3)',
      review: 'In store review',
      dev: 'In development',
      liveHead: 'Available now',
      devHead: 'Coming soon',
      open: 'Open site',
      details: 'View details',
    },
  };
  const t = content[language];
  const live = products.filter((p) => productStatus[p.slug] === 'live' || productStatus[p.slug] === 'beta');
  const dev = products.filter((p) => productStatus[p.slug] === 'review' || productStatus[p.slug] === 'dev');

  const Row = ({ product, n }: { product: (typeof products)[number]; n: number }) => {
    const status = productStatus[product.slug];
    const cls =
      'card-i group grid gap-5 p-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] md:items-center md:gap-8 md:p-6 lg:grid-cols-1 lg:gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]';
    const touch = {
      'data-slug': product.slug,
      onPointerEnter: () => point(product.slug),
      onFocus: () => point(product.slug),
    };
    const cover = productShots[product.slug]?.cover;
    const inner = (
      <>
        {cover ? (
          <Image
            src={cover.src}
            alt={cover.alt[language]}
            width={cover.width}
            height={cover.height}
            priority={n === 1}
            className="aspect-[16/10] w-full rounded-md border border-border object-cover object-top"
          />
        ) : null}
        <div className="min-w-0">
          <div className="flex items-start gap-4">
            <ProductIcon src={product.image} size={48} />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <StatusChip status={status}>{t[status]}</StatusChip>
                <span className="font-mono text-[11px] text-muted-foreground tnum">{String(n).padStart(2, '0')}</span>
              </div>
              <h2 className="mt-2 text-2xl font-semibold leading-tight tracking-[-0.01em]">{product.name}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{product.tagline}</p>
            </div>
          </div>
          <p className="mt-4 text-sm leading-[1.8] text-muted-foreground">{product.description}</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {product.features.map((f) => (
              <li key={f}>
                <Chip>{f}</Chip>
              </li>
            ))}
          </ul>
          <span className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-foreground">
            {product.externalUrl ? t.open : t.details}
            <ArrowUpRight size={16} strokeWidth={1.6} className="text-subtle transition-colors group-hover:text-foreground" />
          </span>
        </div>
      </>
    );
    return product.externalUrl ? (
      <a href={product.externalUrl} target="_blank" rel="noopener noreferrer" className={cls} {...touch}>{inner}</a>
    ) : (
      <Link href={`/products/${product.slug}`} className={cls} {...touch}>{inner}</Link>
    );
  };

  const Group = ({ title, items, start }: { title: string; items: typeof products; start: number }) => (
    <section className="mt-12 first:mt-10 md:mt-16">
      <h2 className="mb-4 flex items-baseline justify-between font-mono text-[11px] uppercase tracking-[0.04em] text-muted-foreground">
        <span>{title}</span>
        <span className="tnum">{String(items.length).padStart(2, '0')}</span>
      </h2>
      <div className="grid gap-3">
        {items.map((p, i) => (
          <Row key={p.slug} product={p} n={start + i} />
        ))}
      </div>
    </section>
  );

  return (
    <>
      <Navigation />
      <main id="main-content" className="min-h-screen pb-16">
        <PageHeader
          eyebrow="Work"
          en="Products"
          label={language === 'ja' ? 'プロダクト' : 'Products'}
          sub={t.subtitle}
          meta={[
            { value: products.length, label: language === 'ja' ? 'Total' : 'Total' },
            { value: products.filter((p) => productStatus[p.slug] === 'live').length, label: 'Live' },
            { value: products.filter((p) => productStatus[p.slug] === 'beta').length, label: 'Beta' },
            { value: products.filter((p) => productStatus[p.slug] === 'dev' || productStatus[p.slug] === 'review').length, label: 'Coming' },
          ]}
        />
        <div className="container mx-auto px-4">
          <div className="lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-10">
            {/* 製品のアイコンを立方体で組む。スマホでは上に置いて、順番に組み替える */}
            <div className="relative h-[340px] lg:sticky lg:top-[60px] lg:h-[min(calc(100vh-60px),600px)]">
              <LabCanvas ref={lab} scene="voxels" images={images} onShow={setShown} className="absolute inset-0 lg:-left-10" />
              <p aria-hidden="true" className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-3 font-mono text-[12px] text-muted-foreground lg:bottom-6">
                {shown >= 0 ? (
                  <>
                    <span className="text-accent tnum">{String(shown + 1).padStart(2, '0')}</span>
                    {products[shown].name}
                  </>
                ) : null}
              </p>
            </div>
            <div ref={list} className="min-w-0">
              <Group title={t.liveHead} items={live} start={1} />
              <Group title={t.devHead} items={dev} start={live.length + 1} />
            </div>
          </div>

          {/* 試作・研究（製品ページを作っていないもの） */}
          <section aria-labelledby="lab-notes" className="mt-20 pb-24">
            <div className="flex flex-wrap items-end justify-between gap-2 border-b border-border pb-3">
              <h2 id="lab-notes" className="text-xl font-semibold">{language === 'ja' ? '試作・研究' : 'Prototypes & research'}</h2>
              <p className="font-mono text-[12px] text-muted-foreground">
                {language === 'ja' ? '公開していない試作も、状態を正直に書いています' : 'Unreleased experiments, with honest status'}
              </p>
            </div>
            <ul>
              {labNotes.map((n) => {
                const label = { dev: language === 'ja' ? '開発中' : 'In dev', proto: language === 'ja' ? '試作' : 'Prototype', school: language === 'ja' ? '大学' : 'University' }[n.status];
                const body = (
                  <>
                    <span className="font-mono text-[12px] text-muted-foreground md:col-span-2">{n.year} · <span className={n.status === 'dev' ? 'text-accent' : ''}>{label}</span></span>
                    <span className="font-semibold md:col-span-3">{n.name}{n.href ? ' ↗' : ''}</span>
                    <span className="text-[15px] leading-relaxed text-muted-foreground md:col-span-5">{language === 'ja' ? n.ja : n.en}</span>
                    <span className="font-mono text-[12px] text-muted-foreground md:col-span-2 md:text-right">{n.stack}</span>
                  </>
                );
                return (
                  <li key={n.name} className="border-b border-border">
                    {n.href ? (
                      <a href={n.href} target="_blank" rel="noopener noreferrer" className="grid gap-1 py-4 hover:bg-surface-2/40 md:grid-cols-12 md:items-baseline md:gap-6">{body}</a>
                    ) : (
                      <div className="grid gap-1 py-4 md:grid-cols-12 md:items-baseline md:gap-6">{body}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
