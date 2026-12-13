'use client';

import { AlertTriangle, RefreshCw } from 'lucide-react';

export default function GlobalError({
  error: _error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="ja" className="dark">
      <body className="min-h-screen flex items-center justify-center bg-background text-foreground px-4">
        <div className="text-center max-w-md">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-panel border border-border bg-card mb-6">
            <AlertTriangle className="w-8 h-8 text-danger" />
          </div>

          <h1 className="text-2xl font-semibold mb-4">
            重大なエラーが発生しました
          </h1>

          <p className="text-muted-foreground mb-8">
            申し訳ございません。アプリケーションで重大なエラーが発生しました。
            ページを再読み込みしてください。
          </p>

          <button
            onClick={reset}
            className="btn btn-primary"
          >
            <RefreshCw className="w-4 h-4" />
            再読み込み
          </button>
        </div>
      </body>
    </html>
  );
}
