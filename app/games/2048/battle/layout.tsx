import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '2048 オンライン対戦',
  description: '2048のオンライン対戦モード。クイックマッチや部屋を作って友達と対戦できます。',
};

export default function BattleLayout({ children }: { children: React.ReactNode }) {
  return children;
}
