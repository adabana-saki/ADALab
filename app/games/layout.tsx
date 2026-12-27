import type { Metadata } from 'next';
import { Navigation } from '@/components/Navigation';
import { Footer } from '@/components/Footer';
import { SITE_CONFIG } from '@/lib/constants';
import { FocusCta } from '@/components/games/FocusCta';

export const metadata: Metadata = {
  title: {
    default: '無料ブラウザゲーム｜テトリス・2048・タイピングをオンライン対戦',
    template: '%s | ADA Lab Games',
  },
  description: 'テトリス・2048・タイピング・リバーシ・スネーク・マインスイーパーを無料で。登録なし・インストールなしでブラウザからすぐ遊べて、8タイトルは、CPU とも友達とも対戦できます。新作はテトリス×タイピングの「タイピングテトリス」。',
  keywords: ['ブラウザゲーム', 'オンライン対戦', 'テトリス', '2048', 'タイピングゲーム', '無料ゲーム', 'ADA Lab'],
  alternates: {
    canonical: `${SITE_CONFIG.url}/games`,
  },
  openGraph: {
    title: '無料ブラウザゲーム | ADA Lab',
    description: 'テトリス・2048・タイピングなどを無料で。登録なしでブラウザからすぐ遊べて、オンライン対戦もできます。',
    url: `${SITE_CONFIG.url}/games`,
    type: 'website',
    locale: 'ja_JP',
  },
  twitter: {
    card: 'summary_large_image',
    title: '無料ブラウザゲーム | ADA Lab',
    description: 'テトリス・2048・タイピングなどを無料で。登録なしでブラウザからすぐ遊べて、オンライン対戦もできます。',
  },
};

export default function GamesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Navigation />
      <div className="pt-20">
        {children}
      </div>
      <FocusCta />
      <p className="mx-auto max-w-3xl px-4 pb-6 text-center text-[11px] leading-relaxed text-muted-foreground">
        ADA Lab のゲームは個人が作ったもので、公式のゲームや権利者とは関係ありません。「テトリス」などの名称は、各権利者の商標または登録商標です。
      </p>
      <Footer />
    </>
  );
}
