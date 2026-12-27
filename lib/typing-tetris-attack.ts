/**
 * タイピングテトリス対戦で、相手へ送るおじゃまの段数。
 * 消したライン数で決まり、単語を打ち切って消したら1段おまけ。続けて打って段を吹き飛ばしたら、さらに1段
 */
export function attackLines(rows: number, bonus: boolean, blast = false): number {
  const base = rows > 0 ? ([0, 0, 1, 2, 4][rows] ?? 4) + (bonus ? 1 : 0) : 0;
  return base + (blast ? 1 : 0);
}
