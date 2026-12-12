'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

export const CONTACT_EMAIL = 'info.adalabtech@gmail.com';

type Props = {
  className?: string;
  children: ReactNode;
  'aria-label'?: string;
};

/**
 * メールアドレスのリンク。
 * mailto はメールアプリが設定されていない PC では何も起きないため、
 * クリック時にアドレスをコピーして「コピーしました」と知らせる（mailto もそのまま試す）。
 */
export function EmailLink({ className, children, 'aria-label': ariaLabel }: Props) {
  const { language } = useLanguage();
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const handleClick = () => {
    navigator.clipboard?.writeText(CONTACT_EMAIL).then(
      () => {
        setCopied(true);
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(() => setCopied(false), 4000);
      },
      () => {}
    );
  };

  return (
    <>
      <a href={`mailto:${CONTACT_EMAIL}`} onClick={handleClick} className={className} aria-label={ariaLabel}>
        {children}
      </a>
      {copied && (
        <span
          role="status"
          className="fixed bottom-6 left-1/2 z-[100] -translate-x-1/2 rounded-full bg-foreground px-4 py-2 text-sm text-background shadow-lg"
        >
          {language === 'ja'
            ? `メールアドレスをコピーしました：${CONTACT_EMAIL}`
            : `Email address copied: ${CONTACT_EMAIL}`}
        </span>
      )}
    </>
  );
}
