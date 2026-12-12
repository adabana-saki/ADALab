/**
 * タイピングゲーム共通の入力判定ロジック（純粋関数）
 * - 全角英数 → 半角への正規化
 * - 先頭スペースの無視（単語完了直後のスペースで次の単語を飛ばさない）
 * - IME で確定したかなをローマ字へ変換
 */
import { matchPartialRomaji, katakanaToHiragana, getFirstRomajiPattern } from '@/lib/romaji-converter';
import type { MatchResult } from '@/lib/romaji-converter';

export interface TypingTarget {
  text: string;
  reading?: string;
  hiragana?: string;
}

/** 全角英数・記号・スペースを半角に変換 */
export function toHalfWidth(text: string): string {
  return text
    .replace(/[！-～]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0))
    .replace(/　/g, ' ');
}

/** 入力の正規化：全角→半角、先頭の空白は無視 */
export function normalizeTypingInput(raw: string): string {
  return toHalfWidth(raw).replace(/^\s+/, '');
}

/** 半角 ASCII のみか */
export function isAsciiOnly(text: string): boolean {
  return /^[\x20-\x7E]*$/.test(text);
}

/** ひらがな・カタカナ（長音含む）のみか */
export function isKanaOnly(text: string): boolean {
  return text.length > 0 && /^[ぁ-ゖァ-ヺー]+$/.test(text);
}

/** IME で確定したかなをローマ字に変換 */
export function kanaToRomaji(text: string): string {
  return getFirstRomajiPattern(katakanaToHiragana(text));
}

export function isJapaneseTarget(item: TypingTarget): boolean {
  return !!item.reading || !!item.hiragana;
}

export interface TypingEvaluation {
  isJapanese: boolean;
  /** 正解判定用のテキスト（日本語はローマ字読み） */
  targetText: string;
  romajiMatch: MatchResult | null;
  /** 現在の入力がここまで正しいか */
  isValid: boolean;
  /** このアイテムを完了（次へ進む）すべきか */
  shouldComplete: boolean;
  /** 完了時に正解扱いか */
  isCorrect: boolean;
}

/**
 * 入力を評価する
 * @param item 対象アイテム
 * @param input 正規化済みの入力
 * @param wordMode 単語モード（スペースで強制スキップ可能）
 * @param japanese 日本語として扱うか（省略時はアイテムから判定）
 */
export function evaluateTypingInput(
  item: TypingTarget,
  input: string,
  wordMode: boolean,
  japanese: boolean = isJapaneseTarget(item)
): TypingEvaluation {
  const targetText = item.reading || item.text;

  if (japanese) {
    const hiragana = item.hiragana || item.text;
    const romajiMatch = matchPartialRomaji(hiragana, input);
    if (romajiMatch.isComplete) {
      return { isJapanese: true, targetText, romajiMatch, isValid: true, shouldComplete: true, isCorrect: true };
    }
    const skipped = wordMode && input.endsWith(' ') && input.trim().length > 0;
    return {
      isJapanese: true,
      targetText,
      romajiMatch,
      isValid: romajiMatch.isValid,
      shouldComplete: skipped,
      isCorrect: false,
    };
  }

  const isValid = targetText.startsWith(input);
  const skipped = wordMode && input.endsWith(' ') && input.trim().length > 0;
  if (input === targetText) {
    return { isJapanese: false, targetText, romajiMatch: null, isValid: true, shouldComplete: true, isCorrect: true };
  }
  if (skipped) {
    return {
      isJapanese: false,
      targetText,
      romajiMatch: null,
      isValid,
      shouldComplete: true,
      isCorrect: input.trim() === targetText,
    };
  }
  return { isJapanese: false, targetText, romajiMatch: null, isValid, shouldComplete: false, isCorrect: false };
}
