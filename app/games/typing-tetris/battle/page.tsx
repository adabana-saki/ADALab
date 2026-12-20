import type { Metadata } from 'next';
import { BattleConnectionBanner } from '@/components/games/BattleConnectionBanner';
import { TypingTetrisBattle } from '@/components/games/TypingTetrisBattle';
import { SITE_CONFIG } from '@/lib/constants';

export const metadata: Metadata = {
  title: 'タイピングテトリス オンライン対戦｜おじゃまラインを送り合う3分勝負',
  description:
    'タイピングテトリスのオンライン対戦。2人に同じ順番でピースと単語が配られ、2ライン以上消すと相手におじゃまラインを送れます。相手の盤面と入力中の単語がリアルタイムに見える3分勝負。登録なし・無料。',
  alternates: { canonical: `${SITE_CONFIG.url}/games/typing-tetris` },
};

export default function TypingTetrisBattlePage() {
  return (
    <main id="main-content" className="min-h-screen">
      <BattleConnectionBanner />
      <TypingTetrisBattle />
    </main>
  );
}
