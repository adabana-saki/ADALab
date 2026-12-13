'use client';

import { MinesweeperBattleLobby } from '@/components/games/MinesweeperBattleLobby';
import { BattleConnectionBanner } from '@/components/games/BattleConnectionBanner';

export default function MinesweeperBattlePage() {
  return (
    <div className="min-h-screen  ">
      <BattleConnectionBanner />
      <MinesweeperBattleLobby />
    </div>
  );
}
