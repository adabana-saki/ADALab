import Image from 'next/image';
import { productShots } from '@/lib/product-shots';

/** 製品ページの画面の画像。先頭の1枚を大きく、2枚目の図はその下に出す */
export function ProductShots({ slug, language }: { slug: string; language: 'ja' | 'en' }) {
  const shots = (productShots[slug]?.shots ?? []).filter((s) => language === 'ja' || !s.jaOnly);
  if (shots.length === 0) return null;
  return (
    <section className="mb-16 grid gap-8" aria-label={language === 'ja' ? '画面' : 'Screens'}>
      {shots.map((shot, i) => (
        <figure key={shot.src} className={shot.width < 800 ? 'w-full max-w-[560px]' : ''}>
          <Image
            src={shot.src}
            alt={shot.alt[language]}
            width={shot.width}
            height={shot.height}
            priority={i === 0}
            className="h-auto w-full rounded-md border border-border"
          />
          <figcaption className="mt-2 text-[13px] leading-relaxed text-muted-foreground">{shot.caption[language]}</figcaption>
        </figure>
      ))}
    </section>
  );
}
