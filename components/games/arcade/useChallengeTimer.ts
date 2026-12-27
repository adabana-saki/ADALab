'use client';

import { useEffect, useRef, useState } from 'react';

/** 残り秒数を数える。active の間だけ進み、0 になったら onEnd を1回呼ぶ */
export function useChallengeTimer(active: boolean, seconds: number, onEnd: () => void): number {
  const [left, setLeft] = useState(seconds);
  const end = useRef(onEnd);
  end.current = onEnd;

  useEffect(() => {
    if (!active) return;
    const startedAt = performance.now();
    setLeft(seconds);
    const id = setInterval(() => {
      const now = Math.max(0, seconds - Math.floor((performance.now() - startedAt) / 1000));
      setLeft(now);
      if (now === 0) {
        clearInterval(id);
        end.current();
      }
    }, 100);
    return () => clearInterval(id);
  }, [active, seconds]);

  return left;
}
