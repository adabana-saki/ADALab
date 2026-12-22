'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/contexts/LanguageContext';
import dynamic from 'next/dynamic';
import { Logo } from './design/Logo';

const ThemeToggle = dynamic(
  () => import('./ThemeToggle').then((mod) => mod.ThemeToggle),
  { ssr: false }
);

const UserButton = dynamic(
  () => import('./auth/UserButton').then((mod) => mod.UserButton),
  { ssr: false }
);

export function Navigation() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { language, setLanguage, t: _t } = useLanguage();
  const pathname = usePathname();
  const isHomePage = pathname === '/';

  // ナビ項目は絞る（News/FAQ/Contact はフッター導線へ）。外部リンクの Study は端に置く
  const navItems = [
    { name: 'About', href: '/company' },
    { name: 'Works', href: '/works' },
    { name: 'Products', href: '/products' },
    { name: 'Blog', href: '/blog' },
    { name: 'Games', href: '/games' },
    { name: 'Study', href: 'https://study.adalabtech.com', external: true },
  ];

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isActiveLink = (href: string) => {
    if (href === '/blog') return pathname.startsWith('/blog');
    if (href === '/products') return pathname.startsWith('/products');
    if (href === '/games') return pathname.startsWith('/games');
    if (href === '/works') return pathname.startsWith('/works');
    if (href === '/news') return pathname === '/news';
    // ハッシュリンク (About/FAQ/Contact) はホームで 3 つ同時に点灯して
    // 他のボタンと見た目が揃わないため、アクティブ表示しない
    if (href.startsWith('/#')) return false;
    return pathname === href;
  };

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    // ハッシュリンクの場合
    if (href.startsWith('/#')) {
      const targetId = href.replace('/#', '');
      if (isHomePage) {
        // ホームページにいる場合はスムーズスクロール
        e.preventDefault();
        const element = document.getElementById(targetId);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
          setIsMobileMenuOpen(false);
        }
      }
      // ホームページ以外の場合はデフォルト動作（ページ遷移）
    }
    setIsMobileMenuOpen(false);
  };

  return (
    <>
      <header
        className={cn(
          'fixed top-0 left-0 right-0 z-50 border-b transition-colors duration-150',
          // 透明だと本文がヘッダーの下に透けて重なるので、最初から背景を敷く
          isScrolled
            ? 'bg-background/95 backdrop-blur-md border-border'
            : 'bg-background border-border'
        )}
      >
        <nav className="container mx-auto px-4">
          <div className="flex h-[60px] items-center justify-between gap-10">
            {/* Logo */}
            <Link href="/" aria-label="ADA Lab ホーム" className="flex shrink-0 items-center">
              <Logo />
            </Link>

            {/* Desktop Navigation - シンプルに */}
            <div className="hidden lg:flex flex-1 items-center gap-6">
              <ul className="flex items-center gap-1">
                {navItems.map((item) => (
                  <li key={item.name} className="flex">
                    {item.external ? (
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={cn(
                          "px-3 py-2 rounded-btn text-sm whitespace-nowrap transition-colors inline-flex items-center gap-1",
                          "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {item.name}
                        <span aria-hidden className="text-[10px] opacity-60">↗</span>
                      </a>
                    ) : (
                      <Link
                        href={item.href}
                        onClick={(e) => handleNavClick(e, item.href)}
                        className={cn(
                          "px-3 py-2 rounded-btn text-sm whitespace-nowrap transition-colors inline-flex items-center",
                          isActiveLink(item.href)
                            ? "text-foreground font-medium"
                            : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {item.name}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>

              {/* 右側のコントロール */}
              <div className="ml-auto flex items-center gap-3">
                <ThemeToggle />
                <button
                  onClick={() => setLanguage(language === 'ja' ? 'en' : 'ja')}
                  className="px-2 py-1.5 rounded-btn font-mono text-[13px] text-muted-foreground hover:text-foreground transition-colors"
                  aria-label="Toggle language"
                >
                  <span className={language === 'ja' ? 'text-foreground' : ''}>JA</span>
                  <span className="mx-1 text-subtle">/</span>
                  <span className={language === 'en' ? 'text-foreground' : ''}>EN</span>
                </button>
                <UserButton />
                <Link href="/#contact" onClick={(e) => handleNavClick(e, '/#contact')} className="btn btn-primary h-8 px-3.5 text-[13px]">
                  {language === 'ja' ? '相談する' : 'Contact'}
                </Link>
              </div>
            </div>

            {/* Mobile Menu Button */}
            <button
              className="lg:hidden text-foreground p-2 rounded-btn hover:bg-muted transition-colors"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Toggle menu"
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className="fixed inset-x-0 top-[61px] z-40 bg-background border-b border-border shadow-menu lg:hidden"
          >
            <div className="container mx-auto px-4 py-4 space-y-2">
              {navItems.map((item) =>
                item.external ? (
                  <a
                    key={item.name}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(
                      "block px-4 py-3 rounded-btn text-base transition-colors",
                      "text-foreground hover:bg-muted inline-flex items-center gap-1"
                    )}
                  >
                    {item.name}
                    <span aria-hidden className="text-xs opacity-60">↗</span>
                  </a>
                ) : (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={(e) => handleNavClick(e, item.href)}
                    className={cn(
                      "block px-4 py-3 rounded-btn text-base transition-colors",
                      isActiveLink(item.href)
                        ? "bg-surface-2 text-foreground font-medium"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    {item.name}
                  </Link>
                ),
              )}

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-border">
                <div className="flex items-center gap-2">
                  <ThemeToggle />
                  <button
                    onClick={() => setLanguage(language === 'ja' ? 'en' : 'ja')}
                    className="px-3 py-2 rounded-btn border border-line-strong font-mono text-[13px] text-muted-foreground"
                    aria-label="Toggle language"
                  >
                    <span className={language === 'ja' ? 'text-foreground' : ''}>JA</span>
                    <span className="mx-1 text-subtle">/</span>
                    <span className={language === 'en' ? 'text-foreground' : ''}>EN</span>
                  </button>
                </div>
                <UserButton />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
