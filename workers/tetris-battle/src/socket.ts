// WebSocket の受け入れ（ハイバネーションなし）
//
// ルームの状態（プレイヤー・セッション・タイマー）はすべてメモリ上にある。
// ctx.acceptWebSocket()（Hibernation API）だと、メッセージが約10秒途切れた時点で
// DO がメモリから退避され、作った部屋が「Room not found」になり、待機中の ready も無視されていた。
// 通常の accept() にすると、接続が開いている間は DO がメモリに残る。
//
// また、スマホの回線断などで close が届かない「半開き」の接続は、相手がいつまでも
// 対戦中のまま残ってしまう。一定時間メッセージ（ping を含む）が来なければ切断扱いにする。
// クライアントは 5 秒ごと（古いクライアントは 30 秒ごと）に ping を送る。
export const SOCKET_IDLE_TIMEOUT_MS = 45_000;
const IDLE_CHECK_INTERVAL_MS = 5_000;

export interface SocketHandlers {
  webSocketMessage(ws: WebSocket, message: string | ArrayBuffer): Promise<void>;
  webSocketClose(ws: WebSocket): Promise<void>;
  webSocketError(ws: WebSocket, error?: unknown): Promise<void>;
}

export function acceptSocket(
  ws: WebSocket,
  handlers: SocketHandlers,
  idleTimeoutMs: number = SOCKET_IDLE_TIMEOUT_MS
): void {
  ws.accept();
  let lastSeen = Date.now();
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
    if (Date.now() - lastSeen > idleTimeoutMs) finish();
  }, IDLE_CHECK_INTERVAL_MS);

  ws.addEventListener('message', (event) => {
    if (closed) return;
    lastSeen = Date.now();
    void handlers.webSocketMessage(ws, event.data as string | ArrayBuffer);
  });
  ws.addEventListener('close', finish);
  ws.addEventListener('error', (event) => {
    void handlers.webSocketError(ws, event);
  });
}
