'use client';

import { TypingBattleLobby } from '@/components/games/TypingBattleLobby';
import { BattleConnectionBanner } from '@/components/games/BattleConnectionBanner';

export default function TypingBattlePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <BattleConnectionBanner />
      <TypingBattleLobby />
    </div>
  );
}
