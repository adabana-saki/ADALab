import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Typing オンライン対戦',
  description: 'Typingのオンライン対戦モード。クイックマッチや部屋を作って友達と対戦できます。',
};

export default function BattleLayout({ children }: { children: React.ReactNode }) {
  return children;
}
