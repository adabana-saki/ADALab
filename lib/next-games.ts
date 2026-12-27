/** 遊び終わったあとに出す「次はこれ」。似た遊びを2つずつ */

export type GameId = 'tetris' | 'typing-tetris' | '2048-tetris' | '2048' | 'typing' | 'snake' | 'minesweeper' | 'othello';

type NextId = GameId | 'konosakiwana';

export interface NextGame {
  id: NextId;
  title: string;
  hook: string;
  href: string;
}

const GAMES: Record<NextId, Omit<NextGame, 'id'>> = {
  tetris: { title: 'テトリス', hook: 'CPU とも対戦できる', href: '/games/tetris' },
  'typing-tetris': { title: 'タイピングテトリス', hook: '打つとピースが落ちる', href: '/games/typing-tetris' },
  '2048-tetris': { title: '2048テトリス', hook: '数字を落として連鎖', href: '/games/2048-tetris' },
  '2048': { title: '2048', hook: '1手戻せるパズル', href: '/games/2048' },
  typing: { title: 'タイピングゲーム', hook: '打つ速さを測る', href: '/games/typing' },
  snake: { title: 'スネークゲーム', hook: 'どこまで長くなれる？', href: '/games/snake' },
  minesweeper: { title: 'マインスイーパー', hook: '運に頼らず解ける', href: '/games/minesweeper' },
  othello: { title: 'リバーシ', hook: 'AI と3段階で勝負', href: '/games/othello' },
  konosakiwana: { title: 'この先ワナあり', hook: '罠だらけの部屋から脱出', href: 'https://konosakiwana.adalab.workers.dev/?f=a1' },
};

const NEXT: Record<GameId, [NextId, NextId]> = {
  tetris: ['typing-tetris', '2048-tetris'],
  'typing-tetris': ['2048-tetris', 'typing'],
  '2048-tetris': ['typing-tetris', '2048'],
  '2048': ['2048-tetris', 'tetris'],
  typing: ['typing-tetris', 'konosakiwana'],
  snake: ['konosakiwana', 'tetris'],
  minesweeper: ['konosakiwana', 'othello'],
  othello: ['minesweeper', '2048-tetris'],
};

export const nextGames = (from: GameId): NextGame[] => NEXT[from].map((id) => ({ id, ...GAMES[id] }));
