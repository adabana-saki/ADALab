import { useEffect, useRef } from 'react';

// モーダルを Escape キーで閉じる（開いている間だけ有効）
export function useEscapeKey(active: boolean, onClose: () => void): void {
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!active) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      // ゲーム側の Escape（ポーズなど）に渡さない
      e.stopImmediatePropagation();
      e.preventDefault();
      onCloseRef.current();
    };
    // capture で先に受け取る
    window.addEventListener('keydown', handler, true);
    return () => window.removeEventListener('keydown', handler, true);
  }, [active]);
}
