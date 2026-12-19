'use client';

import { SnakeBattleLobby } from '@/components/games/SnakeBattleLobby';
import { BattleConnectionBanner } from '@/components/games/BattleConnectionBanner';

export default function SnakeBattlePage() {
  return (
    <main id="main-content" className="min-h-screen">
      <BattleConnectionBanner />
      <SnakeBattleLobby />
    </main>
  );
}
