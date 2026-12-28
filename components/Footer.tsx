'use client';

import { EmailLink } from '@/components/ui/EmailLink';

import { Logo } from '@/components/design/Logo';
import { Mail, Github, Twitter, Gift } from 'lucide-react';
import { SiDiscord, SiQiita } from 'react-icons/si';
import Link from 'next/link';
import { MotionToggle } from '@/components/lab/MotionToggle';
import { useLanguage } from '@/contexts/LanguageContext';
import { BOOLSHOOT } from '@/lib/boolshoot';

const footerLinksData = {
  products: {
    ja: [
      { name: 'すべてのプロダクト', href: '/products' },
      { name: 'adalab focus', href: 'https://study.adalabtech.com' },
      { name: 'adalab shield', href: '/products/adalab-shield' },
      { name: 'ナナシノコエ', href: '/products/nanashinokoe' },
      { name: 'QRaft', href: '/products/qraft' },
      { name: 'Sumio', href: '/products/sumio' },
      { name: 'PuzzMe', href: 'https://puzzme.adalabtech.com' },
      { name: 'この先ワナあり', href: 'https://konosakiwana.adalab.workers.dev/?f=a1' },
      { name: BOOLSHOOT.name.ja, href: BOOLSHOOT.url },
      { name: 'commit-toybox', href: 'https://adabana-saki.github.io/commit-toybox/' },
      { name: 'commitfolk', href: 'https://adabana-saki.github.io/commitfolk/' },
      { name: 'ゲーム', href: '/games' },
    ],
    en: [
      { name: 'All Products', href: '/products' },
      { name: 'adalab focus', href: 'https://study.adalabtech.com' },
      { name: 'adalab shield', href: '/products/adalab-shield' },
      { name: 'Nanashinokoe', href: '/products/nanashinokoe' },
      { name: 'QRaft', href: '/products/qraft' },
      { name: 'Sumio', href: '/products/sumio' },
      { name: 'PuzzMe', href: 'https://puzzme.adalabtech.com' },
      { name: 'この先ワナあり', href: 'https://konosakiwana.adalab.workers.dev/?f=a1' },
      { name: BOOLSHOOT.name.ja, href: BOOLSHOOT.url },
      { name: 'commit-toybox', href: 'https://adabana-saki.github.io/commit-toybox/' },
      { name: 'commitfolk', href: 'https://adabana-saki.github.io/commitfolk/' },
      { name: 'Games', href: '/games' },
    ],
  },
  company: {
    ja: [
      { name: 'プロフィール', href: '/company' },
      { name: '経歴', href: '/career' },
      { name: '制作事例', href: '/works' },
      { name: 'ブログ', href: '/blog' },
      { name: 'ニュース', href: '/news' },
      { name: '技術スタック', href: '/tech-stack' },
    ],
    en: [
      { name: 'About Me', href: '/company' },
      { name: 'Career', href: '/career' },
      { name: 'Case Studies', href: '/works' },
      { name: 'Blog', href: '/blog' },
      { name: 'News', href: '/news' },
      { name: 'Tech Stack', href: '/tech-stack' },
    ],
  },
  legal: {
    ja: [
      { name: 'よくある質問', href: '/faq' },
      { name: 'プライバシーポリシー', href: '/privacy' },
      { name: '利用規約', href: '/terms' },
      { name: '特定商取引法に基づく表記', href: '/tokushoho' },
      { name: 'セキュリティ', href: '/security' },
    ],
    en: [
      { name: 'FAQ', href: '/faq' },
      { name: 'Privacy Policy', href: '/privacy' },
      { name: 'Terms of Service', href: '/terms' },
      { name: 'Legal Notice', href: '/tokushoho' },
      { name: 'Security', href: '/security' },
    ],
  },
  social: [
    { name: 'GitHub', href: 'https://github.com/adabana-saki', icon: Github },
    { name: 'X', href: 'https://x.com/adasaki_159tech', icon: Twitter },
    { name: 'Discord', href: 'https://discord.gg/7Egm8uJPDs', icon: SiDiscord },
    { name: 'Qiita', href: 'https://qiita.com/adabana-saki', icon: SiQiita },
    { name: 'Email', href: 'mailto:info.adalabtech@gmail.com', icon: Mail },
  ],
};

export function Footer() {
  const { language } = useLanguage();
  const productLinks = footerLinksData.products[language];
  const companyLinks = footerLinksData.company[language];
  const legalLinks = footerLinksData.legal[language];

  const content = {
    ja: {
      description:
        'Adabana Saki の個人開発ラボ。自分の困りごとから作り、AI で速く、設計の判断と検証は自分で。',
      products: 'プロダクト',
      company: 'ADA Lab について',
      legal: 'サポート',
      connect: 'つながる',
      madeWith: '日本で作られました',
    },
    en: {
      description:
        'The personal development lab of Adabana Saki. Built from real problems — fast with AI, with design decisions and verification done by me.',
      products: 'Products',
      company: 'About',
      legal: 'Support',
      connect: 'Connect',
      madeWith: 'Made in Japan',
    },
  };

  return (
    <footer className="relative z-10 overflow-hidden border-t border-border bg-background">
      <div className="container mx-auto px-4 py-12 md:py-16">
        <div className="mb-8 grid grid-cols-2 gap-8 md:grid-cols-3 lg:grid-cols-5">
          {/* Brand */}
          <div
            className="col-span-2 md:col-span-1"
          >
            <p className="mb-4 flex">
              <Logo />
            </p>
            <p className="mb-4 max-w-xs text-[13px] leading-[1.8] text-muted-foreground">
              {content[language].description}
            </p>
          </div>

          {/* Products Links */}
          <div
            >
            <h4 className="eyebrow-i mb-4">{content[language].products}</h4>
            <ul className="space-y-2">
              {productLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company Links */}
          <div
            >
            <h4 className="eyebrow-i mb-4">{content[language].company}</h4>
            <ul className="space-y-2">
              {companyLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal Links */}
          <div
            >
            <h4 className="eyebrow-i mb-4">{content[language].legal}</h4>
            <ul className="space-y-2">
              {legalLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Social & Contact */}
          <div
            className="col-span-2 md:col-span-1"
          >
            <h4 className="eyebrow-i mb-4">{content[language].connect}</h4>
            <div className="mb-4 flex gap-2">
              {footerLinksData.social.map((social) =>
                social.href.startsWith('mailto:') ? (
                  <EmailLink
                    key={social.name}
                    className="group flex h-10 w-10 shrink-0 items-center justify-center rounded-btn border border-line-strong bg-card transition-colors hover:bg-surface-2"
                    aria-label={social.name}
                  >
                    <social.icon
                      size={16}
                      className="text-muted-foreground transition-colors group-hover:text-foreground"
                    />
                  </EmailLink>
                ) : (
                  <a
                    key={social.name}
                    href={social.href}
                    target={
                      social.href.startsWith('http') ? '_blank' : undefined
                    }
                    rel={
                      social.href.startsWith('http')
                        ? 'noopener noreferrer'
                        : undefined
                    }
                    className="group flex h-10 w-10 shrink-0 items-center justify-center rounded-btn border border-line-strong bg-card transition-colors hover:bg-surface-2"
                    aria-label={social.name}
                  >
                    <social.icon
                      size={16}
                      className="text-muted-foreground transition-colors group-hover:text-foreground"
                    />
                  </a>
                )
              )}
            </div>
            <p className="mb-3 whitespace-nowrap font-mono text-[13px] text-muted-foreground">
              info.adalabtech@gmail.com
            </p>
            <a
              href="https://www.amazon.jp/hz/wishlist/ls/1FXQCNL1IGYNG?ref_=wl_share"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
            >
              <Gift size={14} />
              {language === 'ja' ? 'ほしいものリスト' : 'Wishlist'}
            </a>
          </div>
        </div>

        {/* Bottom Bar */}
        <div
            className="flex flex-col items-center justify-between gap-4 border-t border-border pt-8 md:flex-row"
        >
          {/* 年が変わってから次のビルドまでは、作ったときの年と見る人の年がずれる */}
          <p className="font-mono text-[13px] text-muted-foreground" suppressHydrationWarning>
            © {new Date().getFullYear()} ADA Lab. All rights reserved.
          </p>
          <MotionToggle ja={language === 'ja'} />
          <p className="flex items-center gap-1 text-[13px] text-muted-foreground">
            <span className="font-mono">Made in Japan</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
