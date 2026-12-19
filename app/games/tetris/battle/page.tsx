import type { Metadata } from 'next';
import { TetrisBattleLobby } from '@/components/games/TetrisBattleLobby';
import { BattleConnectionBanner } from '@/components/games/BattleConnectionBanner';

export const metadata: Metadata = {
  title: 'Tetris オンライン対戦',
  description: 'Tetrisオンライン対戦モード。友達と対戦しよう！',
  openGraph: {
    title: 'Tetris オンライン対戦 | ADA Lab Games',
    description: 'Tetrisオンライン対戦モード。友達と対戦しよう！',
    type: 'website',
  },
};

export default function TetrisBattlePage() {
  return (
    <main id="main-content" className="min-h-screen bg-background">
      <BattleConnectionBanner />
      <TetrisBattleLobby />
    </main>
  );
}
