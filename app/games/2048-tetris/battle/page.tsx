import type { Metadata } from 'next';
import { BattleConnectionBanner } from '@/components/games/BattleConnectionBanner';
import { MergeDropBattle } from '@/components/games/MergeDropBattle';
import { SITE_CONFIG } from '@/lib/constants';

export const metadata: Metadata = {
  title: '2048テトリス 対戦（オンライン・CPU）｜連鎖で石を降らせる2分勝負',
  description:
    '2048テトリスのオンライン対戦。連鎖すると相手の盤面に石を降らせられます。相手がいなくても、3段階の強さの CPU とすぐ遊べる2分勝負。登録なし・無料。',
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
