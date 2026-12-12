/**
 * スネークの純粋ロジック
 */
export type Direction = 'up' | 'down' | 'left' | 'right';

export interface Position {
  x: number;
  y: number;
}

export const OPPOSITE: Record<Direction, Direction> = {
  up: 'down',
  down: 'up',
  left: 'right',
  right: 'left',
};

/** 方向入力を最大 maxSize 件までバッファする（直前の方向と同じ・逆は無視） */
export function enqueueDirection(
  queue: Direction[],
  current: Direction,
  next: Direction,
  maxSize = 2
): Direction[] {
  const last = queue.length > 0 ? queue[queue.length - 1] : current;
  if (next === last || OPPOSITE[next] === last) return queue;
  if (queue.length >= maxSize) return queue;
  return [...queue, next];
}

export function nextHead(head: Position, direction: Direction): Position {
  switch (direction) {
    case 'up':
      return { x: head.x, y: head.y - 1 };
    case 'down':
      return { x: head.x, y: head.y + 1 };
    case 'left':
      return { x: head.x - 1, y: head.y };
    case 'right':
      return { x: head.x + 1, y: head.y };
  }
}

export type StepResult =
  | { type: 'dead'; reason: 'wall' | 'self' }
  | { type: 'moved'; snake: Position[]; ate: boolean };

/**
 * 1 マス進める
 * 食べないときは尻尾が同時に動くので、尻尾があったマスへは進める
 */
export function stepSnake(
  snake: Position[],
  direction: Direction,
  food: Position,
  gridSize: number
): StepResult {
  const head = nextHead(snake[0], direction);
  if (head.x < 0 || head.x >= gridSize || head.y < 0 || head.y >= gridSize) {
    return { type: 'dead', reason: 'wall' };
  }
  const ate = head.x === food.x && head.y === food.y;
  const body = ate ? snake : snake.slice(0, -1);
  if (body.some((s) => s.x === head.x && s.y === head.y)) {
    return { type: 'dead', reason: 'self' };
  }
  return { type: 'moved', snake: [head, ...body], ate };
}
