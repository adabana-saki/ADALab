import type { Metadata } from 'next';
import { TetrisBattleLobby } from '@/components/games/TetrisBattleLobby';
import { BattleConnectionBanner } from '@/components/games/BattleConnectionBanner';

export const metadata: Metadata = {
  title: 'テトリス オンライン対戦｜友達と無料で勝負',
  description: 'テトリスのオンライン対戦。ラインを消して相手におじゃまを送り、先に積み上がった方の負けです。クイックマッチで相手を探すか、部屋を作って6文字のコードを友達に送るだけ。登録なし・無料。',
  openGraph: {
    title: 'テトリス オンライン対戦 | ADA Lab Games',
    description: 'テトリスのオンライン対戦。ラインを消して相手におじゃまを送り、先に積み上がった方の負けです。クイックマッチで相手を探すか、部屋を作って6文字のコードを友達に送るだけ。登録なし・無料。',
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
