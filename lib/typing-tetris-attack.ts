/** タイピングテトリス対戦で、消したライン数から相手へ送るおじゃまの段数。単語を打ち切って消したら1段おまけ */
export function attackLines(rows: number, bonus: boolean): number {
  if (rows <= 0) return 0;
  const base = [0, 0, 1, 2, 4][rows] ?? 4;
  return base + (bonus ? 1 : 0);
}
