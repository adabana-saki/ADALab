'use client';

import { OthelloBattleLobby } from '@/components/games/OthelloBattleLobby';
import { BattleConnectionBanner } from '@/components/games/BattleConnectionBanner';

export default function OthelloBattlePage() {
  return (
    <div className="min-h-screen  ">
      <BattleConnectionBanner />
      <OthelloBattleLobby />
    </div>
  );
}
