import type { Metadata } from 'next';
import { BattleConnectionBanner } from '@/components/games/BattleConnectionBanner';
import { MergeDropBattle } from '@/components/games/MergeDropBattle';
import { SITE_CONFIG } from '@/lib/constants';

export const metadata: Metadata = {
  title: '2048テトリス オンライン対戦｜相手の盤面を見ながら2分間の点数勝負',
  description:
    '2048テトリスのオンライン対戦。2人に同じ順番で数字が配られ、相手の盤面をリアルタイムに見ながら2分間の点数で競います。クイックマッチか部屋コードで、登録なし・無料ですぐ遊べます。',
  alternates: { canonical: `${SITE_CONFIG.url}/games/2048-tetris` },
};

export default function Tetris2048BattlePage() {
  return (
    <main id="main-content" className="min-h-screen">
      <BattleConnectionBanner />
      <MergeDropBattle />
    </main>
  );
}
