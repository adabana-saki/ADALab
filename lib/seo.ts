import { SITE_CONFIG } from '@/lib/constants';

export const ORG_ID = `${SITE_CONFIG.url}/#org`;
export const PERSON_ID = `${SITE_CONFIG.url}/#person`;
export const WEBSITE_ID = `${SITE_CONFIG.url}/#website`;

/**
 * 記事の日付を、日本時間つきの ISO 8601 にそろえる。
 * フロントマターには「2025-11-30」と「2025-11-30T15:00:00」（日本時間）が混ざっている。
 * 時差を書かないと、検索エンジンがサーバーの時刻で読んで日付がずれることがある。
 */
export function toIsoJst(date: string): string {
  if (/(Z|[+-]\d{2}:?\d{2})$/.test(date) && date.includes('T')) return date;
  return date.includes('T') ? `${date}+09:00` : `${date}T00:00:00+09:00`;
}

/** 表示用の日付（2026.12.27）。文字列のまま扱い、見る人の時差で変わらないようにする */
export function formatDotDate(date: string): string {
  return date.slice(0, 10).replaceAll('-', '.');
}
