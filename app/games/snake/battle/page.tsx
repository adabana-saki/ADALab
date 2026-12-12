'use client';

import { SnakeBattleLobby } from '@/components/games/SnakeBattleLobby';
import { BattleConnectionBanner } from '@/components/games/BattleConnectionBanner';

export default function SnakeBattlePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <BattleConnectionBanner />
      <SnakeBattleLobby />
    </div>
  );
}
