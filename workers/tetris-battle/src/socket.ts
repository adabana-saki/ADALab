// WebSocket の受け入れ（ハイバネーションなし）
//
// ルームの状態（プレイヤー・セッション・タイマー）はすべてメモリ上にある。
// ctx.acceptWebSocket()（Hibernation API）だと、メッセージが約10秒途切れた時点で
// DO がメモリから退避され、作った部屋が「Room not found」になり、待機中の ready も無視されていた。
// 通常の accept() にすると、接続が開いている間は DO がメモリに残る。
//
// 回線断などで close が届かない「半開き」の接続も検出する。
// - 新しいクライアントは 5 秒ごとに ping を送る。2 回のメッセージ間隔が 10 秒未満なら
//   「速い ping のクライアント」とみなし、無通信 8 秒で相手に「通信が不安定」を通知、20 秒で切断扱いにする。
// - 古いクライアント（30 秒ごとの ping）を誤って切らないよう、それ以外は 35 秒で通知、45 秒で切断。
export const SOCKET_IDLE_TIMEOUT_MS = 20_000;
export const SOCKET_STALE_MS = 8_000;
const LEGACY_IDLE_TIMEOUT_MS = 45_000;
const LEGACY_STALE_MS = 35_000;
const FAST_PING_GAP_MS = 10_000;
const IDLE_CHECK_INTERVAL_MS = 1_000;

export interface SocketHandlers {
  webSocketMessage(ws: WebSocket, message: string | ArrayBuffer): Promise<void>;
  webSocketClose(ws: WebSocket): Promise<void>;
  webSocketError(ws: WebSocket, error?: unknown): Promise<void>;
}

// 同じ部屋の他のプレイヤーへ「この人の通信が不安定 / 回復した」を知らせるための一覧
export type SessionMap = Map<WebSocket, { playerId: string }>;

function notifyPeers(sessions: SessionMap | undefined, ws: WebSocket, unstable: boolean): void {
  if (!sessions) return;
  const me = sessions.get(ws);
  if (!me) return;
  const msg = JSON.stringify({ type: 'player_connection', playerId: me.playerId, unstable });
  for (const [other] of sessions) {
    if (other === ws) continue;
    try {
      other.send(msg);
    } catch {
      // ignore
    }
  }
}

export function acceptSocket(ws: WebSocket, handlers: SocketHandlers, sessions?: SessionMap): void {
  ws.accept();
  let lastSeen = Date.now();
  let fastClient = false;
  let stale = false;
  let closed = false;

  const finish = () => {
    if (closed) return;
    closed = true;
    clearInterval(idleTimer);
    void handlers.webSocketClose(ws);
    try {
      ws.close(1000, 'closed');
    } catch {
      // already closed
    }
  };

  const idleTimer = setInterval(() => {
    const idle = Date.now() - lastSeen;
    const staleAfter = fastClient ? SOCKET_STALE_MS : LEGACY_STALE_MS;
    const deadAfter = fastClient ? SOCKET_IDLE_TIMEOUT_MS : LEGACY_IDLE_TIMEOUT_MS;
    if (idle > deadAfter) {
      finish();
      return;
    }
    if (!stale && idle > staleAfter) {
      stale = true;
      notifyPeers(sessions, ws, true);
    }
  }, IDLE_CHECK_INTERVAL_MS);

  ws.addEventListener('message', (event) => {
    if (closed) return;
    const now = Date.now();
    if (now - lastSeen < FAST_PING_GAP_MS) fastClient = true;
    lastSeen = now;
    if (stale) {
      stale = false;
      notifyPeers(sessions, ws, false);
    }
    void handlers.webSocketMessage(ws, event.data as string | ArrayBuffer);
  });
  ws.addEventListener('close', finish);
  ws.addEventListener('error', (event) => {
    void handlers.webSocketError(ws, event);
  });
}
