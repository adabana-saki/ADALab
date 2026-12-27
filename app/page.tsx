import { HomeContent } from '@/components/HomeContent';
import { getAllPosts } from '@/lib/blog';
import type { Metadata } from 'next';

// 正規 URL は各ページで書く。共通の layout に置くと、書き忘れたページが全部トップ扱いになる
export const metadata: Metadata = {
  alternates: {
    canonical: 'https://adalabtech.com',
    types: { 'application/rss+xml': '/feed.xml' },
  },
};

export default function Home() {
  const latestPosts = getAllPosts().slice(0, 3);

  return <HomeContent latestPosts={latestPosts} />;
}
