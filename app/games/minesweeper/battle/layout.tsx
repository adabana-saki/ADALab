import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'マインスイーパー オンライン対戦',
  description: 'マインスイーパーのオンライン対戦モード。クイックマッチや部屋を作って友達と対戦できます。',
};

export default function BattleLayout({ children }: { children: React.ReactNode }) {
  return children;
}
