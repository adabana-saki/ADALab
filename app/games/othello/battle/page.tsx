'use client';

import { OthelloBattleLobby } from '@/components/games/OthelloBattleLobby';
import { BattleConnectionBanner } from '@/components/games/BattleConnectionBanner';

export default function OthelloBattlePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <BattleConnectionBanner />
      <OthelloBattleLobby />
    </div>
  );
}
