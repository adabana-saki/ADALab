'use client';

import { Game2048BattleLobby } from '@/components/games/Game2048BattleLobby';
import { BattleConnectionBanner } from '@/components/games/BattleConnectionBanner';

export default function Game2048BattlePage() {
  return (
    <div className="min-h-screen  ">
      <BattleConnectionBanner />
      <Game2048BattleLobby />
    </div>
  );
}
