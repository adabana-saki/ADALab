import type { PLAY_GAMES } from '@/lib/play-games';

/**
 * 遊ばれた回数を1つ足す。送るのは「ゲーム名」と「この端末で今日はじめてか」だけ。
 * 端末に残すのは、ゲームごとの最後に遊んだ日付だけ（同じ人を1日に2回数えないため）。
 */
const jstDay = () => new Date(Date.now() + 9 * 3600_000).toISOString().slice(0, 10);

/** 今日はじめてなら true。覚えられない端末では、人数には数えない */
function firstToday(game: string): boolean {
  try {
    const key = `played:${game}`;
    const day = jstDay();
    if (localStorage.getItem(key) === day) return false;
    localStorage.setItem(key, day);
    return true;
  } catch {
    return false;
  }
}

export function countPlay(game: (typeof PLAY_GAMES)[number]) {
  if (window.location.hostname !== 'adalabtech.com') return; // 手元や確認用の画面では数えない
  fetch('/api/games/play', {
    method: 'POST',
    body: `${game} ${firstToday(game) ? 1 : 0}`,
    headers: { 'Content-Type': 'text/plain' },
    credentials: 'omit',
    keepalive: true,
  }).catch(() => {});
}
