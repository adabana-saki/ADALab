// オンライン対戦フック共通のソケット処理

// サーバー（Durable Object）は約10秒メッセージが途切れると部屋の状態を失うため、
// 待機室や結果画面で放置しても部屋が消えないよう短い間隔で ping を送る。
export const BATTLE_PING_INTERVAL_MS = 5000;

// 古いソケットのハンドラを外してから閉じる。
// 外さないと、閉じた古いソケットの onclose が新しい接続の状態を「切断」に上書きしてしまう。
export function closeSocket(ws: WebSocket | null): void {
  if (!ws) return;
  ws.onopen = null;
  ws.onmessage = null;
  ws.onerror = null;
  ws.onclose = null;
  try {
    ws.close();
  } catch {
    // already closed
  }
}

// room_joined から自分のプレイヤー ID を求める。
// サーバーが yourId を返せばそれを使い、なければ最後に追加されたプレイヤー（＝自分）を使う。
export function resolveMyId(data: { yourId?: string; players?: { id: string }[] }): string | null {
  if (data.yourId) return data.yourId;
  const players = data.players || [];
  return players.length > 0 ? players[players.length - 1].id : null;
}

// クイックマッチの部屋 ID（match-xxxx）は共有用のコードではないので表示しない
export function isShareableRoomCode(code: string | null | undefined): code is string {
  return !!code && !code.startsWith('match-');
}

// 回線断の検出
// サーバーは ping に pong を返すので、5 秒ごとの ping に対して何かしら届くはず。
// 6 秒何も届かなければ「通信が不安定」、12 秒で切断とみなす（close が届かない半開きの接続対策）。
export const BATTLE_UNSTABLE_AFTER_MS = 6000;
export const BATTLE_DEAD_AFTER_MS = 12000;
export const CONNECTION_LOST_MESSAGE = '接続が切れました';

export function watchSocket(
  ws: WebSocket,
  handlers: { onUnstable: (unstable: boolean) => void; onDead: () => void }
): () => void {
  let lastSeen = Date.now();
  let unstable = false;
  let stopped = false;
  const onMessage = () => {
    lastSeen = Date.now();
    if (unstable) {
      unstable = false;
      handlers.onUnstable(false);
    }
  };
  ws.addEventListener('message', onMessage);
  const timer = setInterval(() => {
    if (stopped) return;
    // 接続中（まだ open していない）は onerror / onclose に任せる
    if (ws.readyState !== WebSocket.OPEN) {
      lastSeen = Date.now();
      return;
    }
    const idle = Date.now() - lastSeen;
    if (idle > BATTLE_DEAD_AFTER_MS) {
      stop();
      handlers.onDead();
    } else if (!unstable && idle > BATTLE_UNSTABLE_AFTER_MS) {
      unstable = true;
      handlers.onUnstable(true);
    }
  }, 1000);
  function stop() {
    if (stopped) return;
    stopped = true;
    clearInterval(timer);
    ws.removeEventListener('message', onMessage);
  }
  return stop;
}

// サーバーや通信のエラーを日本語にする
const ERROR_MESSAGES: Record<string, string> = {
  'Room not found': '部屋が見つかりません（コードを確認するか、新しく部屋を作ってください）',
  'Room is full': 'この部屋は満員です',
  'Room full': 'この部屋は満員です',
  'Game already in progress': 'この部屋は対戦中です',
  'Invalid room code': '部屋コードが正しくありません',
  'Game already started': 'この部屋は対戦中です',
  'Connection failed': '接続に失敗しました',
  'Connection error': '接続に失敗しました',
  'Failed to connect': '接続に失敗しました',
  'Failed to create room': '部屋を作れませんでした',
  'Failed to join room': '部屋に参加できませんでした',
  'Matchmaking failed': 'マッチングに失敗しました',
  'Failed to create room, please try again': '部屋を作れませんでした。もう一度お試しください',
  'Room code required': '部屋コードを入力してください',
};

export function battleErrorMessage(message: string | null | undefined): string {
  if (!message) return '接続に失敗しました';
  return ERROR_MESSAGES[message] ?? message;
}

// 通信状態を画面上部のバナー（BattleConnectionBanner）に伝えるための小さなストア
export interface BattleConnectionState {
  selfUnstable: boolean;
  opponentUnstable: boolean;
}
const DEFAULT_CONNECTION: BattleConnectionState = { selfUnstable: false, opponentUnstable: false };
let connectionState: BattleConnectionState = DEFAULT_CONNECTION;
const connectionListeners = new Set<() => void>();

export function setBattleConnection(next: BattleConnectionState): void {
  if (next.selfUnstable === connectionState.selfUnstable && next.opponentUnstable === connectionState.opponentUnstable) return;
  connectionState = next;
  connectionListeners.forEach((l) => l());
}
export function subscribeBattleConnection(listener: () => void): () => void {
  connectionListeners.add(listener);
  return () => {
    connectionListeners.delete(listener);
  };
}
export function getBattleConnection(): BattleConnectionState {
  return connectionState;
}
export function getDefaultBattleConnection(): BattleConnectionState {
  return DEFAULT_CONNECTION;
}

/**
 * クイックマッチの待ち行列に並ぶ。見つかるまで1秒ごとに聞き直す。
 * 返り値を呼ぶと、並ぶのをやめて待ち行列からも名前を消す
 * （消さないと、次に来た人が、もういない相手と組まされる）
 */
export function joinQueue<T extends { wsUrl: string }>(
  url: string,
  body: Record<string, unknown>,
  handlers: { onMatch: (data: T) => void; onError: (message?: string) => void }
): () => void {
  let live = true;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const post = (to: string, keepalive = false) =>
    fetch(to, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), keepalive });

  const ask = async (first: boolean) => {
    let data: (T & { success?: boolean; matched?: boolean; error?: string }) | null = null;
    try {
      data = await (await post(url)).json();
    } catch {
      // 途中の一時的な失敗は、次で聞き直す
    }
    if (!live) return;
    if (data?.success && data.matched) {
      live = false;
      handlers.onMatch(data);
    } else if (first && !data?.success) {
      live = false;
      handlers.onError(data?.error);
    } else {
      timer = setTimeout(() => ask(false), 1000);
    }
  };
  ask(true);

  return () => {
    if (!live) return;
    live = false;
    clearTimeout(timer);
    post(`${url}/cancel`, true).catch(() => {});
  };
}
