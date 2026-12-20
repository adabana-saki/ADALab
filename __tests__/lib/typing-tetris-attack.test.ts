import { describe, expect, it } from 'vitest';
import { attackLines } from '@/lib/typing-tetris-attack';

describe('attackLines', () => {
  it('1ラインでは送らない。2→1、3→2、4→4段', () => {
    expect([0, 1, 2, 3, 4].map((r) => attackLines(r, false))).toEqual([0, 0, 1, 2, 4]);
  });
  it('単語を打ち切って消すと1段おまけ。消していなければ送らない', () => {
    expect(attackLines(1, true)).toBe(1);
    expect(attackLines(4, true)).toBe(5);
    expect(attackLines(0, true)).toBe(0);
  });
});
