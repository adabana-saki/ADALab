'use client';

import { OthelloBattleLobby } from '@/components/games/OthelloBattleLobby';
import { BattleConnectionBanner } from '@/components/games/BattleConnectionBanner';

export default function OthelloBattlePage() {
  return (
    <main id="main-content" className="min-h-screen">
      <BattleConnectionBanner />
      <OthelloBattleLobby />
    </main>
  );
}
