'use client';

import { pokeLab } from './LabCanvas';

/** 背景を動かすボタン。背景が動いているときだけ見える */
export function PokeButton({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <button type="button" onClick={pokeLab} className={`lab-poke ${className}`}>
      {children}
    </button>
  );
}
