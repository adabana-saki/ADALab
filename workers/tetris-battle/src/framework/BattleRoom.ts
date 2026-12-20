import { DurableObject } from 'cloudflare:workers';
import { acceptSocket } from '../socket';

/**
 * 対戦部屋の共通の土台。
 *
 * 部屋の作成・参加・準備・カウントダウン・制限時間・切断・勝敗の決定までをここで受け持ち、
 * ゲームごとのクラスは「プレイヤーが持つ値」と「ゲーム中に届くメッセージの扱い」だけを書く。
 * 相手の盤面をリアルタイムに見せたいときは relayToOthers() で中継する。
 *
 * 新しいゲームの足し方: このクラスを継承し、config / createPlayer / resetPlayer / onGameMessage を書いて、
 * index.ts の ARCADE_GAMES と wrangler.toml（binding と migration）に1行ずつ足す。
 */

export interface BasePlayer {
  id: string;
  nickname: string;
  isReady: boolean;
  /** 自分の盤面が終わった（積み上がった など）。点数はそこで確定する */
  isFinished: boolean;
  score: number;
}

export interface RoomConfig {
  maxPlayers: number;
  countdownSeconds: number;
  /** 制限時間（秒） */
  timeLimit: number;
}

export type RoomStatus = 'waiting' | 'countdown' | 'playing';
export type EndReason = 'time_up' | 'all_finished' | 'decided' | 'opponent_quit';

interface Session {
  ws: WebSocket;
  playerId: string;
  nickname: string;
}

type Json = Record<string, unknown>;

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Upgrade, Connection, Sec-WebSocket-Key, Sec-WebSocket-Version',
};

function json(body: unknown): Response {
  return new Response(JSON.stringify(body), { headers: { ...CORS, 'Content-Type': 'application/json' } });
}

export function cleanNickname(v: unknown): string {
  const s = typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 12) : '';
  return s || 'Player';
}

export abstract class BattleRoom<P extends BasePlayer, Env = unknown> extends DurableObject<Env> {
  protected sessions = new Map<WebSocket, Session>();
  protected players = new Map<string, P>();
  protected status: RoomStatus = 'waiting';
  protected roomCode?: string;
  protected seed = 0;
  protected startedAt = 0;

  private countdownTimer?: ReturnType<typeof setInterval>;
  private gameTimer?: ReturnType<typeof setInterval>;

  protected abstract readonly config: RoomConfig;
  protected abstract createPlayer(id: string, nickname: string): P;
  /** 対戦開始のときに、そのゲームの値を初期に戻す */
  protected abstract resetPlayer(player: P): void;
  /** 対戦中に届いた、共通以外のメッセージ */
  protected abstract onGameMessage(player: P, msg: Json): void;

  /** 結果画面に出す値。既定は id・名前・点数 */
  protected resultOf(player: P): Json {
    return { id: player.id, nickname: player.nickname, score: player.score };
  }

  /** 並べ方（先頭が勝ち）。既定は点数の高い順 */
  protected compare(a: P, b: P): number {
    return b.score - a.score;
  }

  /** game_start に足す値（盤面の大きさなど） */
  protected startPayload(): Json {
    return {};
  }

  // ---- HTTP / WebSocket ----

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    if (request.method === 'OPTIONS') return new Response(null, { headers: CORS });

    if (url.pathname === '/init') {
      const code = url.searchParams.get('roomCode');
      if (code) this.roomCode = code;
      return json({ success: true });
    }

    if (url.pathname === '/info') {
      return json({
        roomId: this.roomCode ?? '',
        roomCode: this.roomCode,
        playerCount: this.players.size,
        gameStatus: this.status,
        players: [...this.players.values()].map((p) => this.publicPlayer(p)),
      });
    }

    if (request.headers.get('Upgrade') !== 'websocket') {
      return new Response('Expected WebSocket', { status: 426, headers: CORS });
    }

    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    acceptSocket(server, this, this.sessions);
    this.sessions.set(server, { ws: server, playerId: crypto.randomUUID(), nickname: '' });
    return new Response(null, { status: 101, webSocket: client, headers: CORS });
  }

  async webSocketMessage(ws: WebSocket, message: string | ArrayBuffer): Promise<void> {
    if (typeof message !== 'string' || message.length > 16_000) return;
    const session = this.sessions.get(ws);
    if (!session) return;
    let msg: Json;
    try {
      msg = JSON.parse(message) as Json;
    } catch {
      this.send(ws, { type: 'error', message: 'Invalid message format' });
      return;
    }
    try {
      this.handle(ws, session, msg);
    } catch (e) {
      console.error('BattleRoom message error:', e);
    }
  }

  async webSocketClose(ws: WebSocket): Promise<void> {
    this.disconnect(ws);
  }

  async webSocketError(ws: WebSocket): Promise<void> {
    this.disconnect(ws);
  }

  private handle(ws: WebSocket, session: Session, msg: Json): void {
    switch (msg.type) {
      case 'ping':
        this.send(ws, { type: 'pong' });
        return;
      case 'create_room':
      case 'join':
        this.join(ws, session, msg);
        return;
      case 'ready':
      case 'unready':
        this.setReady(session.playerId, msg.type === 'ready');
        return;
      case 'leave':
        this.disconnect(ws);
        return;
    }
    const player = this.players.get(session.playerId);
    if (player && this.status === 'playing' && !player.isFinished) {
      this.onGameMessage(player, msg);
      // 終わった人を、まだ続けている1人が追い抜いたら、その場で決着
      this.endIfDecided();
    }
  }

  // ---- 部屋 ----

  protected publicPlayer(p: P): Json {
    return { id: p.id, nickname: p.nickname, isReady: p.isReady };
  }

  private join(ws: WebSocket, session: Session, msg: Json): void {
    if (this.players.has(session.playerId)) return;
    const code = typeof msg.roomCode === 'string' ? msg.roomCode.toUpperCase() : undefined;
    if (msg.type === 'join' && code && this.roomCode && code !== this.roomCode) {
      this.send(ws, { type: 'error', message: 'Invalid room code' });
      return;
    }
    if (this.players.size >= this.config.maxPlayers) {
      this.send(ws, { type: 'error', message: 'Room is full' });
      return;
    }
    if (this.status !== 'waiting') {
      this.send(ws, { type: 'error', message: 'Game already in progress' });
      return;
    }
    if (!this.roomCode) this.roomCode = this.generateRoomCode();

    session.nickname = cleanNickname(msg.nickname);
    const player = this.createPlayer(session.playerId, session.nickname);
    this.players.set(player.id, player);

    this.send(ws, {
      type: 'room_joined',
      roomId: this.roomCode,
      roomCode: this.roomCode,
      yourId: player.id,
      players: [...this.players.values()].map((p) => this.publicPlayer(p)),
      settings: { timeLimit: this.config.timeLimit },
    });
    this.broadcast({ type: 'player_joined', id: player.id, nickname: player.nickname }, player.id);
  }

  private setReady(playerId: string, ready: boolean): void {
    const player = this.players.get(playerId);
    if (!player || this.status === 'playing') return;
    player.isReady = ready;
    this.broadcast({ type: 'player_ready', id: playerId, isReady: ready });

    if (!ready && this.status === 'countdown') {
      this.stopTimers();
      this.status = 'waiting';
      this.broadcast({ type: 'countdown_cancelled' });
      return;
    }
    const all = [...this.players.values()];
    if (all.length === this.config.maxPlayers && all.every((p) => p.isReady)) this.startCountdown();
  }

  private startCountdown(): void {
    if (this.status !== 'waiting') return;
    this.status = 'countdown';
    let seconds = this.config.countdownSeconds;
    this.broadcast({ type: 'countdown', seconds });
    this.countdownTimer = setInterval(() => {
      seconds--;
      if (seconds > 0) {
        this.broadcast({ type: 'countdown', seconds });
      } else {
        if (this.countdownTimer) clearInterval(this.countdownTimer);
        this.countdownTimer = undefined;
        this.startGame();
      }
    }, 1000);
  }

  private startGame(): void {
    this.status = 'playing';
    this.startedAt = Date.now();
    this.seed = Math.floor(Math.random() * 2_147_483_647);
    for (const p of this.players.values()) {
      p.isFinished = false;
      p.score = 0;
      this.resetPlayer(p);
    }
    this.broadcast({ type: 'game_start', seed: this.seed, timeLimit: this.config.timeLimit, ...this.startPayload() });

    let remaining = this.config.timeLimit;
    this.gameTimer = setInterval(() => {
      remaining--;
      if (remaining <= 0) this.endGame('time_up');
      else this.broadcast({ type: 'time_update', remaining });
    }, 1000);
  }

  // ---- ゲームから使う道具 ----

  /** 自分の盤面の様子を、ほかのプレイヤーへそのまま中継する（相手の画面をリアルタイムに見せる） */
  protected relayToOthers(fromId: string, msg: Json): void {
    this.broadcast({ ...msg, id: fromId }, fromId);
  }

  /**
   * このプレイヤーの盤面が終わった。全員終わったら終了。
   * まだ続けている人が1人だけで、その人がすでに1位なら、そこで勝負が決まる。
   */
  protected finishPlayer(player: P): void {
    if (player.isFinished || this.status !== 'playing') return;
    player.isFinished = true;
    this.broadcast({ type: 'player_finished', id: player.id, score: player.score });

    if ([...this.players.values()].every((p) => p.isFinished)) this.endGame('all_finished');
    else this.endIfDecided();
  }

  /** まだ続けているのが1人だけで、その人が終わった全員を上回っていれば決着 */
  private endIfDecided(): void {
    if (this.status !== 'playing') return;
    const all = [...this.players.values()];
    const alive = all.filter((p) => !p.isFinished);
    if (alive.length !== 1 || all.length < 2) return;
    if (all.filter((p) => p !== alive[0]).every((p) => this.compare(alive[0], p) < 0)) this.endGame('decided');
  }

  protected endGame(reason: EndReason): void {
    if (this.status !== 'playing') return;
    this.stopTimers();
    const ranked = [...this.players.values()].sort((a, b) => this.compare(a, b));
    const top = ranked[0];
    const draw = ranked.length > 1 && this.compare(ranked[0], ranked[1]) === 0 && reason !== 'opponent_quit';
    this.broadcast({
      type: 'game_end',
      winner: draw || !top ? '' : top.id,
      winnerNickname: draw || !top ? '' : top.nickname,
      reason,
      results: ranked.map((p) => this.resultOf(p)),
    });
    for (const p of this.players.values()) p.isReady = false;
    this.status = 'waiting';
  }

  private disconnect(ws: WebSocket): void {
    const session = this.sessions.get(ws);
    if (!session) return;
    this.sessions.delete(ws);
    const player = this.players.get(session.playerId);
    if (player) {
      this.players.delete(player.id);
      this.broadcast({ type: 'player_left', id: player.id, nickname: player.nickname });
      if (this.status === 'playing') {
        if (this.players.size > 0) this.endGame('opponent_quit');
        else {
          this.stopTimers();
          this.status = 'waiting';
        }
      } else if (this.status === 'countdown') {
        this.stopTimers();
        this.status = 'waiting';
        this.broadcast({ type: 'countdown_cancelled' });
      }
    }
    try {
      ws.close();
    } catch {
      // already closed
    }
  }

  private stopTimers(): void {
    if (this.countdownTimer) clearInterval(this.countdownTimer);
    if (this.gameTimer) clearInterval(this.gameTimer);
    this.countdownTimer = undefined;
    this.gameTimer = undefined;
  }

  protected send(ws: WebSocket, msg: Json): void {
    try {
      ws.send(JSON.stringify(msg));
    } catch {
      // 閉じかけの接続
    }
  }

  protected broadcast(msg: Json, exceptId?: string): void {
    const text = JSON.stringify(msg);
    for (const [ws, s] of this.sessions) {
      if (s.playerId === exceptId || !this.players.has(s.playerId)) continue;
      try {
        ws.send(text);
      } catch {
        // already closed
      }
    }
  }

  private generateRoomCode(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
    return code;
  }
}
