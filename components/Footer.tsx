'use client';

import { EmailLink } from '@/components/ui/EmailLink';

import { motion } from 'framer-motion';
import { Mail, Github, Twitter, Gift } from 'lucide-react';
import { SiDiscord, SiQiita } from 'react-icons/si';
import Link from 'next/link';
import { useLanguage } from '@/contexts/LanguageContext';

const footerLinksData = {
  products: {
    ja: [
      { name: 'すべてのプロダクト', href: '/products' },
      { name: 'adalab focus', href: 'https://study.adalabtech.com' },
      { name: 'adalab shield', href: '/products/adalab-shield' },
      { name: 'QRaft', href: '/products/qraft' },
      { name: 'Sumio', href: '/products/sumio' },
      { name: 'PuzzMe', href: 'https://puzzme.adalabtech.com' },
      { name: 'ゲーム', href: '/games' },
    ],
    en: [
      { name: 'All Products', href: '/products' },
      { name: 'adalab focus', href: 'https://study.adalabtech.com' },
      { name: 'adalab shield', href: '/products/adalab-shield' },
      { name: 'QRaft', href: '/products/qraft' },
      { name: 'Sumio', href: '/products/sumio' },
      { name: 'PuzzMe', href: 'https://puzzme.adalabtech.com' },
      { name: 'Games', href: '/games' },
    ],
  },
  company: {
    ja: [
      { name: '作っている人', href: '/company' },
      { name: 'ブログ', href: '/blog' },
      { name: 'ニュース', href: '/news' },
      { name: '技術スタック', href: '/tech-stack' },
    ],
    en: [
      { name: 'About Me', href: '/company' },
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
        'ご依頼の開発と、作りたいサービスづくり。AI 駆動開発・SNS × AI・3D など、幅広い分野 × AI を追いかける開発ラボです。',
      products: 'プロダクト',
      company: 'ADA Lab について',
      legal: 'サポート',
      connect: 'つながる',
      madeWith: '日本で作られました',
    },
    en: {
      description:
        'Client work and our own services. A development lab exploring many fields × AI: AI-driven development, social media × AI, 3D and more.',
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
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="col-span-2 md:col-span-1"
          >
            <p className="logo-text mb-4 text-2xl">
              ADA<span className="text-primary">.</span>LAB
            </p>
            <p className="mb-4 text-sm text-muted-foreground">
              {content[language].description}
            </p>
          </motion.div>

          {/* Products Links */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <h4 className="mb-4 font-semibold">{content[language].products}</h4>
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
          </motion.div>

          {/* Company Links */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <h4 className="mb-4 font-semibold">{content[language].company}</h4>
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
          </motion.div>

          {/* Legal Links */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <h4 className="mb-4 font-semibold">{content[language].legal}</h4>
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
          </motion.div>

          {/* Social & Contact */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="col-span-2 md:col-span-1"
          >
            <h4 className="mb-4 font-semibold">{content[language].connect}</h4>
            <div className="mb-4 flex gap-2">
              {footerLinksData.social.map((social) =>
                social.href.startsWith('mailto:') ? (
                  <EmailLink
                    key={social.name}
                    className="group flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-foreground/20 transition-colors hover:border-foreground"
                    aria-label={social.name}
                  >
                    <social.icon
                      size={18}
                      className="text-foreground/80 transition-colors group-hover:text-foreground"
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
                    className="group flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-foreground/20 transition-colors hover:border-foreground"
                    aria-label={social.name}
                  >
                    <social.icon
                      size={18}
                      className="text-foreground/80 transition-colors group-hover:text-foreground"
                    />
                  </a>
                )
              )}
            </div>
            <p className="mb-3 whitespace-nowrap text-sm text-muted-foreground">
              info.adalabtech@gmail.com
            </p>
            <a
              href="https://www.amazon.jp/hz/wishlist/ls/1FXQCNL1IGYNG?ref_=wl_share"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm text-foreground/80 underline-offset-4 transition-colors hover:text-foreground hover:underline"
            >
              <Gift size={14} />
              {language === 'ja' ? 'ほしいものリスト' : 'Wishlist'}
            </a>
          </motion.div>
        </div>

        {/* Bottom Bar */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="flex flex-col items-center justify-between gap-4 border-t border-border pt-8 md:flex-row"
        >
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} ADA Lab. All rights reserved.
          </p>
          <p className="flex items-center gap-1 text-sm text-muted-foreground">
            <span className="font-mono">Made in Japan</span>
          </p>
        </motion.div>
      </div>
      {/* 締めの巨大ロゴ */}
      <p
        aria-hidden="true"
        className="-mb-[0.06em] select-none overflow-hidden whitespace-nowrap text-center font-grotesk text-[clamp(4.5rem,23.5vw,24rem)] font-semibold uppercase leading-[0.75] tracking-[-0.06em] text-foreground/[0.09]"
      >
        ADA<span className="text-primary/60">.</span>LAB
      </p>
    </footer>
  );
}
