import { applyMove, countPieces, createInitialBoard, getAIMove, getFlips, getValidMoves, type Board, type CellState } from '@/lib/othello-ai';
import { CPU, CpuSocket, ME, type Msg } from './cpu-socket';

const TIME_LIMIT = 600;
const BLACK = 1;
const WHITE = 2;

/** リバーシの CPU 対戦。人が先手（黒）。考え方は1人用の AI と同じ */
export class OthelloCpu extends CpuSocket {
  private board: Board = createInitialBoard();
  private turn: CellState = BLACK;

  protected joined() {
    return {
      yourColor: BLACK,
      players: [
        { id: ME, nickname: this.nickname, isReady: true, color: BLACK },
        { id: CPU, nickname: this.cpuName, isReady: true, color: WHITE },
      ],
    };
  }

  protected start(): void {
    this.board = createInitialBoard();
    this.turn = BLACK;
    this.emit({ type: 'game_start', board: this.board, yourColor: BLACK, currentPlayer: BLACK, timeRemaining: TIME_LIMIT });
    this.report(-1, -1, 0, []);
    const startedAt = Date.now();
    this.every(1000, () => {
      const remaining = TIME_LIMIT - Math.floor((Date.now() - startedAt) / 1000);
      if (remaining <= 0) this.end();
      else if (remaining <= 60 || remaining % 30 === 0) this.emit({ type: 'time_update', remaining });
    });
  }

  protected receive(msg: Msg): void {
    if (msg.type === 'move' && this.turn === BLACK) this.play(msg.row as number, msg.col as number);
  }

  private report(row: number, col: number, player: CellState, flips: [number, number][]): void {
    const { black, white } = countPieces(this.board);
    this.emit({
      type: 'move_made', row, col, player, flips, board: this.board, currentPlayer: this.turn,
      blackCount: black, whiteCount: white, validMoves: this.turn === BLACK ? getValidMoves(this.board, BLACK) : [],
    });
  }

  private play(row: number, col: number): void {
    const player = this.turn;
    const flips = getFlips(this.board, row, col, player);
    if (flips.length === 0) return;
    this.board = applyMove(this.board, row, col, player);
    const other: CellState = player === BLACK ? WHITE : BLACK;
    const canOther = getValidMoves(this.board, other).length > 0;
    const canSelf = getValidMoves(this.board, player).length > 0;
    this.turn = canOther ? other : canSelf ? player : 0;
    this.report(row, col, player, flips);
    if (this.turn === 0) return this.end();
    if (!canOther) {
      this.emit({ type: 'player_passed', player: other, currentPlayer: player, validMoves: player === BLACK ? getValidMoves(this.board, BLACK) : [] });
    }
    if (this.turn === WHITE) this.think();
  }

  private think(): void {
    this.after(700 + this.random() * 700, () => {
      const move = getAIMove(this.board, WHITE, this.level);
      if (move) this.play(move[0], move[1]);
    });
  }

  private end(): void {
    const { black, white } = countPieces(this.board);
    const winner = black > white ? ME : white > black ? CPU : null;
    const row = (id: string, color: CellState, pieces: number) => ({
      id, nickname: this.nameOf(id), color, pieces, status: winner === null ? 'draw' : winner === id ? 'won' : 'lost',
    });
    this.finish({
      winner, winnerNickname: winner && this.nameOf(winner), reason: winner ? 'more_pieces' : 'draw',
      blackCount: black, whiteCount: white, results: [row(ME, BLACK, black), row(CPU, WHITE, white)],
    });
  }
}
