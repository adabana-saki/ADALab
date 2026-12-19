import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Snake オンライン対戦',
  description: 'Snakeのオンライン対戦モード。クイックマッチや部屋を作って友達と対戦できます。',
};

export default function BattleLayout({ children }: { children: React.ReactNode }) {
  return children;
}
