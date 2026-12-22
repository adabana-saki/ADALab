'use client';

import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { productsData, productStatus, type ProductEntry, type ProductStatus } from '@/lib/products';
import { Chip, ProductIcon, StatusChip } from '@/components/design/ProductBits';

const statusLabel: Record<'ja' | 'en', Record<ProductStatus, string>> = {
  ja: { live: '公開中', beta: 'GitHub 公開', review: '審査中', dev: '開発中' },
  en: { live: 'Live', beta: 'On GitHub', review: 'In review', dev: 'In dev' },
};

const FEATURED = ['adalabstudy', 'adalab-shield'];

function hrefOf(p: ProductEntry) {
  return p.externalUrl ?? `/products/${p.slug}`;
}

/** pin を付けたカードには、背景の回路が端子を付けてつながる */
function ProductLink({ p, className, children, pin }: { p: ProductEntry; className: string; children: React.ReactNode; pin?: boolean }) {
  return p.externalUrl ? (
    <a href={p.externalUrl} target="_blank" rel="noopener noreferrer" className={className} data-lab-pin={pin ? '' : undefined}>
      {children}
    </a>
  ) : (
    <Link href={hrefOf(p)} className={className} data-lab-pin={pin ? '' : undefined}>
      {children}
    </Link>
  );
}

/** adalab focus のカード右側：タイマーの見た目（イメージ図） */
function FocusPreview({ ja }: { ja: boolean }) {
  return (
    <div aria-hidden="true" className="flex flex-col gap-3 text-xs text-muted-foreground">
      <div className="relative mx-auto mt-1.5 h-[120px] w-[120px]">
        <svg viewBox="0 0 120 120" width="120" height="120">
          <circle cx="60" cy="60" r="54" fill="none" stroke="hsl(var(--line-2))" strokeWidth="3" />
          <circle cx="60" cy="60" r="54" fill="none" stroke="hsl(var(--accent))" strokeWidth="3" strokeDasharray="85 340" strokeLinecap="round" transform="rotate(-90 60 60)" />
        </svg>
        <b className="absolute inset-0 grid place-items-center text-[26px] font-medium text-foreground tnum">18:42</b>
      </div>
      <div className="flex justify-between border-t border-border pt-2.5">
        <span>{ja ? '今日の集中' : 'Focused today'}</span>
        <b className="font-medium text-foreground tnum">3h 20m</b>
      </div>
      <div className="flex justify-between border-t border-border pt-2.5">
        <span>{ja ? '連続記録' : 'Streak'}</span>
        <b className="font-medium text-foreground tnum">{ja ? '12日' : '12 days'}</b>
      </div>
    </div>
  );
}

/** adalab shield のカード右側：ブロック中の一覧（イメージ図） */
function ShieldPreview({ ja }: { ja: boolean }) {
  const rows = ja ? ['YouTube ショート', 'TikTok', 'Instagram リール'] : ['YouTube Shorts', 'TikTok', 'Instagram Reels'];
  return (
    <div aria-hidden="true" className="flex flex-col gap-3 text-xs text-muted-foreground">
      <span>{ja ? 'フォーカス中のブロック' : 'Blocked while focusing'}</span>
      {rows.map((r) => (
        <div key={r} className="flex h-[30px] items-center justify-between rounded-[6px] border border-border bg-card px-2.5 text-foreground">
          {r}
          <span className="font-mono text-[11px] text-muted-foreground">BLOCKED</span>
        </div>
      ))}
      <div className="flex justify-between border-t border-border pt-2.5">
        <span>{ja ? '今日' : 'Today'}</span>
        <b className="font-medium text-foreground tnum">{ja ? '23 件' : '23'}</b>
      </div>
    </div>
  );
}

const featuredMeta: Record<string, { ja: string[]; en: string[] }> = {
  adalabstudy: { ja: ['Web', 'Android'], en: ['Web', 'Android'] },
  'adalab-shield': { ja: ['Chrome', 'Firefox'], en: ['Chrome', 'Firefox'] },
};

export function ProductIndex() {
  const { language } = useLanguage();
  const ja = language === 'ja';
  const products = productsData[language];
  const featured = FEATURED.map((slug) => products.find((p) => p.slug === slug)).filter(Boolean) as ProductEntry[];
  const others = products.filter((p) => !FEATURED.includes(p.slug));
  const labels = statusLabel[language];

  return (
    <section id="projects" className="relative pt-16 md:pt-16">
      <div className="container mx-auto px-4">
        <h2 className="sr-only">{ja ? 'プロダクト' : 'Products'}</h2>

        {/* 主役の2つ */}
        <div className="grid gap-4 lg:grid-cols-2">
          {featured.map((p) => (
            <ProductLink
              key={p.slug}
              p={p}
              pin
              className="card-i group grid overflow-hidden sm:grid-cols-[1fr_220px] xl:grid-cols-[1fr_250px] sm:min-h-[300px] focus-visible:outline-offset-4"
            >
              <div className="flex flex-col p-6 md:p-7">
                <div className="flex items-start justify-between">
                  <ProductIcon src={p.image} size={44} />
                  <ArrowUpRight size={18} strokeWidth={1.6} className="text-subtle transition-colors group-hover:text-foreground" />
                </div>
                <h3 className="mt-10 text-2xl font-semibold tracking-[-0.01em] sm:mt-auto sm:pt-10">{p.name}</h3>
                <p className="mt-2 text-sm leading-[1.8] text-muted-foreground">{p.description}</p>
                <div className="mt-[18px] flex flex-wrap gap-2">
                  <StatusChip status={productStatus[p.slug]}>{labels[productStatus[p.slug]]}</StatusChip>
                  {featuredMeta[p.slug]?.[language].map((m) => <Chip key={m}>{m}</Chip>)}
                </div>
              </div>
              <div className="hidden border-l border-border bg-background px-5 py-[22px] sm:block">
                {p.slug === 'adalabstudy' ? <FocusPreview ja={ja} /> : <ShieldPreview ja={ja} />}
              </div>
            </ProductLink>
          ))}
        </div>

        {/* その他 */}
        <div className="mt-14 flex items-baseline justify-between pb-3.5">
          <h3 className="text-xl font-semibold">{ja ? 'その他のプロダクト' : 'Other products'}</h3>
          <Link href="/products" className="text-[13px] text-muted-foreground transition-colors hover:text-foreground">
            {ja ? 'すべて見る →' : 'View all →'}
          </Link>
        </div>
        <ul className="grid border-t border-border md:grid-cols-2 md:gap-x-10 lg:grid-cols-3">
          {others.map((p) => (
            <li key={p.slug} className="border-b border-border">
              <ProductLink p={p} className="group grid grid-cols-[40px_1fr_auto] items-center gap-4 py-5">
                <ProductIcon src={p.image} size={40} />
                <span className="min-w-0">
                  <span className="block text-[15px] font-semibold leading-snug group-hover:underline group-hover:underline-offset-4 group-hover:decoration-line-strong">{p.name}</span>
                  <span className="mt-0.5 block truncate text-[13px] leading-[1.6] text-muted-foreground">{p.tagline}</span>
                </span>
                <StatusChip status={productStatus[p.slug]}>{labels[productStatus[p.slug]]}</StatusChip>
              </ProductLink>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
