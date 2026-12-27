import type { Metadata } from 'next';
import { BattleConnectionBanner } from '@/components/games/BattleConnectionBanner';
import { TypingTetrisBattle } from '@/components/games/TypingTetrisBattle';
import { SITE_CONFIG } from '@/lib/constants';

export const metadata: Metadata = {
  title: 'タイピングテトリス 対戦（オンライン・CPU）｜おじゃまラインを送り合う3分勝負',
  description:
    'タイピングテトリスのオンライン対戦。続けて打つか2ライン以上消すと、相手におじゃまラインを送れます。相手がいなくても、3段階の強さの CPU とすぐ遊べる3分勝負。登録なし・無料。',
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
