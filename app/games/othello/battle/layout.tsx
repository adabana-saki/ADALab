import type { Metadata } from 'next';
import { SITE_CONFIG } from '@/lib/constants';

// 対戦ロビーはゲーム本体と同じ検索語を狙うので、正規URLは本体に寄せる
export const metadata: Metadata = {
  title: 'リバーシ（オセロ）対戦（オンライン・CPU）｜友達とも一人でも無料で',
  description: 'リバーシ（オセロ）のオンライン対戦。クイックマッチで知らない人と、部屋を作ってコードを送れば友達と対戦できます。相手がいなくても、3段階の強さの CPU とすぐ遊べます。登録なし・無料で、パソコンでもスマホでも遊べます。',
  alternates: { canonical: `${SITE_CONFIG.url}/games/othello` },
};

export default function BattleLayout({ children }: { children: React.ReactNode }) {
  return children;
}
