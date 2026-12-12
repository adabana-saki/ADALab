// WebSocket の受け入れ（ハイバネーションなし）
//
// ルームの状態（プレイヤー・セッション・タイマー）はすべてメモリ上にある。
// ctx.acceptWebSocket()（Hibernation API）だと、メッセージが約10秒途切れた時点で
// DO がメモリから退避され、作った部屋が「Room not found」になり、待機中の ready も無視されていた。
// 通常の accept() にすると、接続が開いている間は DO がメモリに残る。
export interface SocketHandlers {
  webSocketMessage(ws: WebSocket, message: string | ArrayBuffer): Promise<void>;
  webSocketClose(ws: WebSocket): Promise<void>;
  webSocketError(ws: WebSocket, error?: unknown): Promise<void>;
}

export function acceptSocket(ws: WebSocket, handlers: SocketHandlers): void {
  ws.accept();
  ws.addEventListener('message', (event) => {
    void handlers.webSocketMessage(ws, event.data as string | ArrayBuffer);
  });
  ws.addEventListener('close', () => {
    void handlers.webSocketClose(ws);
    try {
      ws.close();
    } catch {
      // already closed
    }
  });
  ws.addEventListener('error', (event) => {
    void handlers.webSocketError(ws, event);
  });
}
