import { useEffect } from 'react';

/**
 * 対戦中の画面。スマホではサイトの見出しなどを隠して画面全体を使い、盤面と操作ボタンを1画面に収める。
 * `useBattleStage(active)` と一緒に使う。
 */
export const BATTLE_STAGE =
  'phone:fixed phone:inset-0 phone:z-[100] phone:h-dvh phone:min-h-0 phone:overflow-y-auto phone:overscroll-none phone:bg-background';

/** スマホ（縦・横）か。tailwind.config の phone と同じ条件 */
export const isPhone = () => window.matchMedia('(max-width: 639px), (max-height: 500px)').matches;
/** スマホの横向きか。点数・盤面・ボタンを横に並べる（tailwind.config の yoko と同じ条件） */
export const isYoko = () => window.matchMedia('(min-width: 500px) and (max-height: 500px)').matches;

/** 対戦が始まったらページの先頭に戻し、スマホでは対戦中に後ろのページが動かないようにする */
export function useBattleStage(active: boolean) {
  useEffect(() => {
    if (!active) return;
    window.scrollTo(0, 0);
    if (!isPhone()) return;
    const { body, documentElement } = document;
    const overflow = body.style.overflow;
    const overscroll = documentElement.style.overscrollBehavior;
    body.style.overflow = 'hidden';
    documentElement.style.overscrollBehavior = 'none';
    return () => {
      body.style.overflow = overflow;
      documentElement.style.overscrollBehavior = overscroll;
    };
  }, [active]);
}
