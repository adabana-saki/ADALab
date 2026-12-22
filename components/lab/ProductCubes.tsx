'use client';

import { useEffect, useRef, useState, type RefObject } from 'react';
import { ProductIcon } from '@/components/design/ProductBits';
import { useLanguage } from '@/contexts/LanguageContext';
import { productsData } from '@/lib/products';
import { LabCanvas, type LabRef } from './LabCanvas';

const images = productsData.ja.map((p) => p.image);
const indexOf = (card: Element | null | undefined) => productsData.ja.findIndex((p) => p.slug === (card as HTMLElement | null)?.dataset.slug);

/**
 * 製品のアイコンを立方体で組む。list の中の [data-slug] のカードに触れるとその製品、
 * スクロール中は画面の真ん中に近いカードの製品に組み変わる。スマホでは一覧の上で順番に組み変わる。
 * 見せている製品が変わっても、描き直すのはこの部品だけ（カードの一覧は描き直さない）。
 */
export function ProductCubes({ list, className = '' }: { list: RefObject<HTMLElement | null>; className?: string }) {
  const { language } = useLanguage();
  const lab = useRef<LabRef>(null);
  const [shown, setShown] = useState(-1);

  // 組んでいる製品のカードに印を付ける（広い画面だけ、枠が水色になる）
  const show = (index: number) => {
    setShown(index);
    list.current?.querySelectorAll<HTMLElement>('[data-slug]').forEach((card) => {
      if (index >= 0 && indexOf(card) === index) card.dataset.shown = '';
      else delete card.dataset.shown;
    });
  };

  useEffect(() => {
    const cards = list.current;
    if (!cards) return;
    let timer = 0;
    const point = (index: number) => {
      if (index >= 0) lab.current?.select(index);
    };
    const touch = (e: Event) => {
      if (e instanceof PointerEvent && e.pointerType === 'touch') return;
      point(indexOf((e.target as Element).closest?.('[data-slug]')));
    };
    const scroll = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (window.innerWidth < 1024) return;
        const middle = window.innerHeight / 2;
        let best: Element | null = null;
        let near = Infinity;
        cards.querySelectorAll('[data-slug]').forEach((card) => {
          const b = card.getBoundingClientRect();
          const d = Math.abs((b.top + b.bottom) / 2 - middle);
          if (d < near) {
            near = d;
            best = card;
          }
        });
        point(indexOf(best));
      }, 90);
    };
    cards.addEventListener('pointerover', touch);
    cards.addEventListener('focusin', touch);
    window.addEventListener('scroll', scroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      cards.removeEventListener('pointerover', touch);
      cards.removeEventListener('focusin', touch);
      window.removeEventListener('scroll', scroll);
    };
  }, [list]);

  return (
    <div className={`relative ${className}`}>
      <LabCanvas ref={lab} scene="voxels" images={images} onShow={show} className="absolute -inset-x-4 -inset-y-10 -z-10 lg:-left-8 lg:-right-16 lg:-inset-y-16">
        <div className="lab-fallback flex h-full items-center justify-center">
          <div className="grid grid-cols-3 gap-4 opacity-80">
            {images.map((src) => (
              <ProductIcon key={src} src={src} size={72} />
            ))}
          </div>
        </div>
      </LabCanvas>
      <p aria-hidden="true" className="absolute inset-x-0 bottom-0 text-center font-mono text-[12px] text-muted-foreground lg:bottom-14">
        {shown >= 0 ? productsData[language][shown].name : null}
      </p>
    </div>
  );
}
