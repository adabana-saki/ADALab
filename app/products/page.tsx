'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Navigation } from '@/components/Navigation';
import { Footer } from '@/components/Footer';
import { ArrowUpRight } from 'lucide-react';
import { PageHeader } from '@/components/design/PageHeader';
import { useLanguage } from '@/contexts/LanguageContext';

const productsData = {
  ja: [
    {
      slug: 'adalabstudy',
      name: 'adalab focus',
      tagline: '集中力を可視化する PWA',
      description: 'TODO・ポモドーロ・学習記録・統計・カウントダウンを 1 つにまとめた集中管理 PWA。みんなで集中できる自習室と Discord 連携つき。PC とスマホで自動同期、オフライン対応。',
      image: '/images/products/adalab-focus-v2.png',
      features: ['TODO 管理', 'ポモドーロ', '自習室', 'Discord 連携'],
      externalUrl: 'https://study.adalabtech.com',
    },
    {
      slug: 'adalab-shield',
      name: 'adalab shield',
      tagline: '集中ガード拡張機能',
      description: 'adalab focus と連携し、フォーカス中の誘惑サイトを自動ブロック・休憩中は解除するブラウザ拡張機能。ペアリングすれば adalab focus のタブを開いていなくてもタイマーに追従します',
      image: '/images/products/adalab-shield-v2.png',
      features: ['adalab focus 連携', 'タブなしで追従', '読み込み前ブロック', 'ブロック統計'],
    },
    {
      slug: 'sumio',
      name: 'Sumio',
      tagline: 'AI要約アシスタント',
      description: '閲覧中のWebページをChrome内蔵AIで要約。データは外に出ず、無料で使えるブラウザ拡張機能',
      image: '/images/products/Sumio.png',
      features: ['社外秘も安心', '判例・法律モード', 'Ankiカード', 'ページに質問'],
    },
    {
      slug: 'rem',
      name: 'Rem bot',
      tagline: 'Discord多機能Bot',
      description: 'リマインダー、投票、読み上げ、ゲーム、サーバー管理など、Discordライフを便利にする多機能Bot',
      image: '/images/products/Rembot.png',
      features: ['リマインダー', '投票', '読み上げ（TTS）', 'ロール管理'],
    },
    {
      slug: 'navi',
      name: 'Navi',
      tagline: '片手操作トラックパッド',
      description: '画面下部をトラックパッドにして、片手でカーソル操作・タップ・スクロールを実現するAndroidアプリ',
      image: '/images/products/Navi.png',
      features: ['トラックパッド操作', 'カーソル＆タップ', 'スクロール＆ドラッグ', '37種のアクション'],
    },
    {
      slug: 'qraft',
      name: 'QRaft',
      tagline: '期限切れしない、だまされないQRコード',
      description: 'QRコードの読み取りと生成をブラウザで。サーバーを経由しないので期限切れなし、パスワードも外に出ません。読んだURLは詐欺サイトチェックつき',
      image: '/images/products/QRaft.png',
      features: ['期限切れしない', 'QR詐欺チェック', '読み取り確認', '4か国語Wi-Fiポスター'],
      externalUrl: 'https://qraft.adalabtech.com',
    },
    {
      slug: 'puzzme',
      name: 'PuzzMe',
      tagline: '写真をパズルに',
      description: '好きな写真をスライドパズルやジグソーパズルにして遊べる Web アプリ。登録なしで、ブラウザだけで遊べます',
      image: '/images/products/PuzzMe.png',
      features: ['スライド', 'ジグソー', '4段階の難易度', '実績・ベストタイム'],
      externalUrl: 'https://puzzme.adalabtech.com',
    },
  ],
  en: [
    {
      slug: 'adalabstudy',
      name: 'adalab focus',
      tagline: 'Visualize Your Focus',
      description: 'A focus management PWA combining TODO, Pomodoro, study records, statistics, and countdowns, with a shared study room and Discord integration. Auto-syncs between PC and phone with full offline support.',
      image: '/images/products/adalab-focus-v2.png',
      features: ['TODO', 'Pomodoro', 'Study room', 'Discord'],
      externalUrl: 'https://study.adalabtech.com',
    },
    {
      slug: 'adalab-shield',
      name: 'adalab shield',
      tagline: 'Focus Guard Extension',
      description: 'A browser extension that syncs with adalab focus: distracting sites are blocked during focus sessions and unblocked during breaks. Once paired, it follows the timer even without an adalab focus tab open',
      image: '/images/products/adalab-shield-v2.png',
      features: ['adalab focus sync', 'Works without a tab', 'Pre-load blocking', 'Block stats'],
    },
    {
      slug: 'sumio',
      name: 'Sumio',
      tagline: 'AI Summary Assistant',
      description: 'Summarizes the page you are viewing with Chrome\'s built-in AI. Private and free',
      image: '/images/products/Sumio.png',
      features: ['Private', 'Law mode', 'Anki cards', 'Ask the page'],
    },
    {
      slug: 'rem',
      name: 'Rem bot',
      tagline: 'Multi-functional Discord Bot',
      description: 'A feature-rich bot for reminders, polls, text-to-speech, games, server management, and more to enhance your Discord experience',
      image: '/images/products/Rembot.png',
      features: ['Reminders', 'Polls', 'Text-to-speech', 'Role Management'],
    },
    {
      slug: 'navi',
      name: 'Navi',
      tagline: 'One-handed Trackpad',
      description: 'An Android app that turns the bottom of your screen into a trackpad for one-handed cursor control, tapping, and scrolling',
      image: '/images/products/Navi.png',
      features: ['Trackpad Control', 'Cursor & Tap', 'Scroll & Drag', '37 Actions'],
    },
    {
      slug: 'qraft',
      name: 'QRaft',
      tagline: 'QR codes that never expire, and never fool you',
      description: 'Scan and create QR codes in your browser. No redirect server, so codes never expire; passwords never leave your device; scanned links are checked for scams',
      image: '/images/products/QRaft.png',
      features: ['Never expires', 'Scam check', 'Verified on creation', '4-language Wi-Fi poster'],
      externalUrl: 'https://qraft.adalabtech.com',
    },
    {
      slug: 'puzzme',
      name: 'PuzzMe',
      tagline: 'Turn Photos into Puzzles',
      description: 'A web app that turns your photos into sliding and jigsaw puzzles. No sign-up, plays right in the browser',
      image: '/images/products/PuzzMe.png',
      features: ['Sliding', 'Jigsaw', '4 difficulty levels', 'Achievements'],
      externalUrl: 'https://puzzme.adalabtech.com',
    },
  ],
};

// 公開状況（トップの一覧・会社概要と同じ表記にそろえる）
type Status = 'live' | 'beta' | 'review' | 'dev';
const productStatus: Record<string, Status> = {
  adalabstudy: 'live',
  'adalab-shield': 'beta',
  sumio: 'live',
  rem: 'dev',
  navi: 'dev',
  qraft: 'live',
  puzzme: 'live',
};
const statusDot: Record<Status, string> = {
  live: 'bg-emerald-400',
  beta: 'bg-sky-400',
  review: 'bg-amber-400',
  dev: 'bg-foreground/40',
};

export default function ProductsPage() {
  const { language } = useLanguage();
  const products = productsData[language];

  const content = {
    ja: {
      subtitle: 'ADA Lab が自分たちで開発・公開しているサービスです。今すぐ使えるものと、開発中のものを正直に分けています。',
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
      'group grid grid-cols-1 gap-y-5 border-t border-foreground/15 py-8 md:grid-cols-12 md:gap-x-8 md:py-12 focus-visible:outline-none focus-visible:bg-foreground/5';
    const inner = (
      <>
        <span className="hidden font-mono text-sm text-muted-foreground md:block md:col-span-1 md:pt-3">{String(n).padStart(2, '0')}</span>
        <div className="min-w-0 md:col-span-5">
          <div className="flex items-center gap-3 text-xs font-mono uppercase tracking-[0.06em]">
            <span className={`inline-block h-2 w-2 rounded-full ${statusDot[status]}`} />
            <span className="text-foreground/80">{t[status]}</span>
            <span className="font-mono text-muted-foreground md:hidden">/ {String(n).padStart(2, '0')}</span>
          </div>
          <div className="flex items-start justify-between gap-4">
          <h2 className="mt-3 font-grotesk text-[clamp(2.25rem,5vw,4.5rem)] font-bold leading-[0.95] tracking-[-0.04em] transition-[color,transform] duration-500 md:group-hover:translate-x-3 group-hover:text-primary">
            {product.name}
          </h2>
            <span className="relative mt-3 h-14 w-14 shrink-0 overflow-hidden rounded-xl md:hidden">
              <Image src={product.image} alt="" fill sizes="56px" className="object-cover" />
            </span>
          </div>
          <p className="mt-3 text-base md:text-lg font-medium">{product.tagline}</p>
        </div>
        <div className="md:col-span-4 md:pt-3">
          <p className="leading-[1.9] text-foreground/80">{product.description}</p>
          <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-1.5 text-sm">
            {product.features.map((f) => (
              <li key={f} className="text-foreground/80">— {f}</li>
            ))}
          </ul>
          <span className="mt-6 inline-flex items-center gap-2 font-mono text-sm  uppercase tracking-[0.06em] group-hover:text-primary">
            {product.externalUrl ? t.open : t.details}
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
        </div>
        <div className="hidden md:block md:col-span-2 md:pt-2">
          <div className="relative aspect-square w-24 overflow-hidden rounded-2xl md:w-full transition-transform duration-500 group-hover:scale-[1.04]">
            <Image src={product.image} alt="" fill sizes="(min-width: 768px) 15vw, 96px" className="object-cover" />
          </div>
        </div>
      </>
    );
    return product.externalUrl ? (
      <a href={product.externalUrl} target="_blank" rel="noopener noreferrer" className={cls}>{inner}</a>
    ) : (
      <Link href={`/products/${product.slug}`} className={cls}>{inner}</Link>
    );
  };

  const Group = ({ title, items, start }: { title: string; items: typeof products; start: number }) => (
    <section className="mt-16 md:mt-24 first:mt-12">
      <h2 className="mb-2 flex items-baseline justify-between text-xs md:text-sm font-mono uppercase tracking-[0.06em] text-muted-foreground">
        <span>{title}</span>
        <span>{String(items.length).padStart(2, '0')}</span>
      </h2>
      <div className="border-b border-foreground/15">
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
            { value: products.filter((p) => productStatus[p.slug] !== 'live').length, label: 'Coming' },
          ]}
        />
        <div className="container mx-auto px-4">
          <Group title={t.liveHead} items={live} start={1} />
          <Group title={t.devHead} items={dev} start={live.length + 1} />
        </div>
      </main>
      <Footer />
    </>
  );
}
