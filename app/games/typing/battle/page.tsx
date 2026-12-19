'use client';

import { TypingBattleLobby } from '@/components/games/TypingBattleLobby';
import { BattleConnectionBanner } from '@/components/games/BattleConnectionBanner';

export default function TypingBattlePage() {
  return (
    <main id="main-content" className="min-h-screen">
      <BattleConnectionBanner />
      <TypingBattleLobby />
    </main>
  );
}
