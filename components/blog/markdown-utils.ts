// サーバーでもブラウザでも使う、ブログ本文の小さな解析関数
import type { CalloutType } from './callout-types';

export function parseCodeMeta(meta: string | undefined): {
  filename?: string;
  showLineNumbers: boolean;
  highlightLines: number[];
} {
  if (!meta) {
    return { showLineNumbers: false, highlightLines: [] };
  }

  // ファイル名を抽出（language:filename形式）
  const filenameMatch = meta.match(/^([^{\s]+)/);
  const filename = filenameMatch ? filenameMatch[1] : undefined;

  // 行番号表示
  const showLineNumbers = meta.includes('showLineNumbers') || meta.includes('lineNumbers');

  // ハイライト行を抽出（{1,3-5}形式）
  const highlightMatch = meta.match(/\{([^}]+)\}/);
  const highlightLines: number[] = [];
  if (highlightMatch) {
    const parts = highlightMatch[1].split(',');
    for (const part of parts) {
      if (part.includes('-')) {
        const [start, end] = part.split("-").map(Number);
        if (isNaN(start) || isNaN(end) || start > end) continue;
        for (let i = start; i <= end; i++) {
          highlightLines.push(i);
        }
      } else {
        highlightLines.push(Number(part));
      }
    }
  }

  return { filename, showLineNumbers, highlightLines };
}

export function parseCalloutType(text: string): { type: CalloutType; title?: string } {
  // :::note info のパターン
  const match = text.match(/^(info|tip|warn|warning|alert|danger|success)(?:\s+(.+))?$/i);
  if (match) {
    return {
      type: match[1].toLowerCase() as CalloutType,
      title: match[2]?.trim(),
    };
  }
  // デフォルトはinfo
  return { type: 'info', title: text.trim() || undefined };
}
