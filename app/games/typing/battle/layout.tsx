import type { Metadata } from 'next';
import { SITE_CONFIG } from '@/lib/constants';

// 対戦ロビーはゲーム本体と同じ検索語を狙うので、正規URLは本体に寄せる
export const metadata: Metadata = {
  title: 'Typing オンライン対戦',
  description: 'Typingのオンライン対戦モード。クイックマッチや部屋を作って友達と対戦できます。',
  alternates: { canonical: `${SITE_CONFIG.url}/games/typing` },
};

export default function BattleLayout({ children }: { children: React.ReactNode }) {
  return children;
}
