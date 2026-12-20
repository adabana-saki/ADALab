import type { Metadata } from 'next';
import { SITE_CONFIG } from '@/lib/constants';

// 対戦ロビーはゲーム本体のページと同じ検索語を狙うので、正規URLは本体に寄せる
export const metadata: Metadata = {
  alternates: { canonical: `${SITE_CONFIG.url}/games/tetris` },
};

export default function BattleLayout({ children }: { children: React.ReactNode }) {
  return children;
}
