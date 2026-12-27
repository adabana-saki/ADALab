/** 2分チャレンジのランク。境目は CPU（よわい・ふつう・つよい）に遊ばせた点数を目安に決めた */

export type RankedGame = '2048-tetris' | 'typing-tetris';

export const CHALLENGE_SEC = 120;

export const RANK_BORDERS: Record<RankedGame, [string, number][]> = {
  'typing-tetris': [['S', 40_000], ['A', 25_000], ['B', 14_000], ['C', 6_000], ['D', 0]],
  '2048-tetris': [['S', 35_000], ['A', 20_000], ['B', 10_000], ['C', 4_000], ['D', 0]],
};

export function rankOf(game: RankedGame, score: number): { rank: string; next: { rank: string; points: number } | null } {
  const borders = RANK_BORDERS[game];
  const i = borders.findIndex(([, min]) => score >= min);
  const up = borders[i - 1];
  return { rank: borders[i][0], next: up ? { rank: up[0], points: up[1] - score } : null };
}
