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
