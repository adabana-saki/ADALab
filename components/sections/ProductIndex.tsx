'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { SectionHeading } from '../design/SectionHeading';

interface Item {
  name: string;
  ja: string;
  en: string;
  status: string;
  href: string;
  external?: boolean;
  image: string;
}

// トップの製品一覧。今すぐ使えるものだけを番号つきで並べる（開発中は /products へ）
const ITEMS: Item[] = [
  {
    name: 'adalab focus',
    ja: '学習集中アプリ',
    en: 'Study focus app',
    status: 'Live',
    href: 'https://study.adalabtech.com',
    external: true,
    image: '/images/products/Adalabstudy.png',
  },
  {
    name: 'adalab shield',
    ja: '誘惑サイトブロック拡張',
    en: 'Distraction blocker',
    status: 'v0.2',
    href: '/products/adalab-shield',
    image: '/images/products/adalab-shield-v2.png',
  },
  {
    name: 'QRaft',
    ja: '期限切れしないQRコード',
    en: 'QR codes that never expire',
    status: 'Live',
    href: '/products/qraft',
    image: '/images/products/QRaft.png',
  },
  {
    name: 'PuzzMe',
    ja: '写真をパズルに',
    en: 'Photos into puzzles',
    status: 'Live',
    href: 'https://puzzme.adalabtech.com',
    external: true,
    image: '/images/products/PuzzMe.png',
  },
  {
    name: 'Sumio',
    ja: 'ページ要約・Anki書き出し',
    en: 'Page summaries & Anki export',
    status: 'Review',
    href: '/products/sumio',
    image: '/images/products/Sumio.png',
  },
];

export function ProductIndex() {
  const { language } = useLanguage();
  const ja = language === 'ja';
  const listRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });

  const onMove = (e: React.MouseEvent) => {
    const box = listRef.current?.getBoundingClientRect();
    if (box) setPos({ x: e.clientX - box.left, y: e.clientY - box.top });
  };

  return (
    <section id="projects" className="relative py-24 md:py-36">
      <div className="container mx-auto px-4">
        <SectionHeading
          index="01"
          en="Products"
          label={ja ? 'プロダクト' : 'Products'}
          sub={
            ja
              ? '今すぐ使えるもの。ステータスは正直に書いています。'
              : 'Things you can use today. Statuses are honest.'
          }
        />

        <div ref={listRef} onMouseMove={onMove} onMouseLeave={() => setActive(null)} className="relative">
        <ul className="border-b border-foreground/15">
          {ITEMS.map((item, i) => {
            const inner = (
              <>
                <span className="w-10 shrink-0 font-grotesk text-sm text-muted-foreground md:w-16 md:text-base">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-grotesk text-[clamp(1.9rem,5.5vw,4.75rem)] font-bold leading-none tracking-[-0.035em] transition-transform duration-500 ease-out md:group-hover:translate-x-4">
                    {item.name}
                  </span>
                  <span className="mt-2 block text-sm text-muted-foreground md:hidden">{ja ? item.ja : item.en}</span>
                </span>
                <span className="hidden w-64 shrink-0 text-muted-foreground md:block">{ja ? item.ja : item.en}</span>
                <span className="hidden w-20 shrink-0 font-grotesk text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground sm:block">
                  {item.status}
                </span>
                {/* スマホでは小さな画像を行の中に */}
                <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md md:hidden">
                  <Image src={item.image} alt="" fill sizes="48px" className="object-cover" />
                </span>
                <ArrowUpRight
                  size={28}
                  className="hidden shrink-0 transition-transform duration-300 md:block md:group-hover:-translate-y-1 md:group-hover:translate-x-1 md:group-hover:text-primary"
                />
              </>
            );
            const cls =
              'group flex items-center gap-4 border-t border-foreground/15 py-6 md:gap-8 md:py-8 focus-visible:outline-none focus-visible:bg-foreground/5';
            return (
              <li key={item.name} onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)}>
                {item.external ? (
                  <a href={item.href} target="_blank" rel="noopener noreferrer" className={cls}>
                    {inner}
                  </a>
                ) : (
                  <Link href={item.href} className={cls}>
                    {inner}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>

          {/* マウスに付いてくる画面イメージ（PCのみ） */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 z-20 hidden h-56 w-80 overflow-hidden rounded-xl shadow-2xl transition-opacity duration-300 md:block"
            style={{
              opacity: active === null ? 0 : 1,
              transform: `translate(${pos.x + 32}px, ${pos.y - 112}px)`,
            }}
          >
            {ITEMS.map((item, i) => (
              <Image
                key={item.name}
                src={item.image}
                alt=""
                fill
                sizes="320px"
                className="object-cover transition-opacity duration-300"
                style={{ opacity: active === i ? 1 : 0 }}
              />
            ))}
          </div>
        </div>

        <div className="mt-10 flex justify-end">
          <Link
            href="/products"
            className="group inline-flex items-center gap-3 font-grotesk text-sm font-medium uppercase tracking-[0.18em] hover:text-primary"
          >
            {ja ? '開発中のものも含めて全部見る' : 'All products, including in progress'}
            <ArrowUpRight size={18} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
