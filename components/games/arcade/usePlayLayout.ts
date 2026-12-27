'use client';

import { useEffect, useRef } from 'react';

/**
 * 遊んでいる間、盤面と操作が必ず画面に収まるようにする。
 * - 見えている高さ（スマホのキーボードを除く）を --vvh に入れる。盤面の大きさはこれで決める
 * - 始まったとき・キーボードが開いたときに、返した ref の要素を画面の上に合わせる
 * - スマホでは、遊んでいる間だけサイトのヘッダーを隠す（globals.css の data-playing）
 */
export function usePlayLayout<T extends HTMLElement>(playing: boolean) {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!playing || !el) return;
    const root = document.documentElement;
    const vv = window.visualViewport;
    const fit = () => {
      root.style.setProperty('--vvh', `${Math.round(vv?.height ?? window.innerHeight)}px`);
      const top = parseFloat(getComputedStyle(root).getPropertyValue('--play-top')) || 0;
      window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - top, behavior: 'instant' });
    };
    root.dataset.playing = '1';
    fit();
    vv?.addEventListener('resize', fit);
    window.addEventListener('resize', fit);
    return () => {
      vv?.removeEventListener('resize', fit);
      window.removeEventListener('resize', fit);
      delete root.dataset.playing;
      root.style.removeProperty('--vvh');
      // スマホではヘッダーが戻るので、結果の上にかぶらないようにずらす
      const header = document.querySelector('header.fixed');
      if (header && el.isConnected) {
        const hidden = header.getBoundingClientRect().bottom + 8 - el.getBoundingClientRect().top;
        if (hidden > 0) window.scrollBy({ top: -hidden, behavior: 'instant' });
      }
    };
  }, [playing]);

  return ref;
}
