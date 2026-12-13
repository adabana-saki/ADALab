'use client';

import { TypingBattleLobby } from '@/components/games/TypingBattleLobby';
import { BattleConnectionBanner } from '@/components/games/BattleConnectionBanner';

export default function TypingBattlePage() {
  return (
    <div className="min-h-screen  ">
      <BattleConnectionBanner />
      <TypingBattleLobby />
    </div>
  );
}
