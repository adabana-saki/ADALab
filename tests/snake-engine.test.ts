import { describe, it, expect } from 'vitest';
import { enqueueDirection, stepSnake, type Position } from '@/lib/snake-engine';

describe('stepSnake', () => {
  it('尻尾が抜けるマスへは進める（食べないとき）', () => {
    // 2x2 でぐるぐる回る形: 頭(1,0) → 体(1,1),(0,1),(0,0)=尻尾
    const snake: Position[] = [
      { x: 1, y: 0 },
      { x: 1, y: 1 },
      { x: 0, y: 1 },
      { x: 0, y: 0 },
    ];
    const r = stepSnake(snake, 'left', { x: 5, y: 5 }, 10);
    expect(r.type).toBe('moved');
    if (r.type === 'moved') {
      expect(r.snake[0]).toEqual({ x: 0, y: 0 });
      expect(r.snake).toHaveLength(4);
    }
  });

  it('食べるときは尻尾が残るので、尻尾のマスに入ると死ぬ', () => {
    const snake: Position[] = [
      { x: 1, y: 0 },
      { x: 1, y: 1 },
      { x: 0, y: 1 },
      { x: 0, y: 0 },
    ];
    // エサが尻尾の位置にあることは通常ないが、ロジック上は体が伸びるので衝突
    const r = stepSnake(snake, 'left', { x: 0, y: 0 }, 10);
    expect(r).toEqual({ type: 'dead', reason: 'self' });
  });

  it('体にぶつかると死ぬ', () => {
    const snake: Position[] = [
      { x: 2, y: 1 },
      { x: 2, y: 2 },
      { x: 1, y: 2 },
      { x: 1, y: 1 },
      { x: 1, y: 0 },
    ];
    expect(stepSnake(snake, 'left', { x: 9, y: 9 }, 10)).toEqual({ type: 'dead', reason: 'self' });
  });

  it('壁にぶつかると死ぬ', () => {
    expect(stepSnake([{ x: 0, y: 0 }], 'up', { x: 5, y: 5 }, 10)).toEqual({ type: 'dead', reason: 'wall' });
  });

  it('エサを食べると伸びる', () => {
    const r = stepSnake([{ x: 1, y: 1 }, { x: 0, y: 1 }], 'right', { x: 2, y: 1 }, 10);
    expect(r.type === 'moved' && r.ate && r.snake.length).toBe(3);
  });
});

describe('enqueueDirection', () => {
  it('素早い 2 回の入力をためる（右進行中に 上→左 でUターン）', () => {
    let q = enqueueDirection([], 'right', 'up');
    q = enqueueDirection(q, 'right', 'left');
    expect(q).toEqual(['up', 'left']);
  });

  it('逆方向・同じ方向は無視する', () => {
    expect(enqueueDirection([], 'right', 'left')).toEqual([]);
    expect(enqueueDirection([], 'right', 'right')).toEqual([]);
    expect(enqueueDirection(['up'], 'right', 'up')).toEqual(['up']);
  });

  it('最大 2 件まで', () => {
    let q = enqueueDirection([], 'right', 'up');
    q = enqueueDirection(q, 'right', 'left');
    q = enqueueDirection(q, 'right', 'down');
    expect(q).toEqual(['up', 'left']);
  });
});
