'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type React from 'react';
import { isAsciiOnly, isKanaOnly, kanaToRomaji, toHalfWidth } from '@/lib/typing-engine';

interface UseImeSafeInputOptions {
  /** ゲーム側の現在の入力（ローマ字） */
  value: string;
  /** 入力確定時のコールバック（正規化済みの全文を渡す） */
  onInput: (input: string) => void;
  /** 現在のお題が日本語なら、IME で確定したかなをローマ字として受け付ける */
  acceptKana?: boolean;
}

const HINT_MS = 2500;

/**
 * IME（日本語入力）に安全なテキスト入力
 * - 変換中（composition）の入力は判定しない
 * - 確定した全角英数は半角として受け付ける
 * - 日本語のお題では確定したかなをローマ字に変換して受け付ける
 * - それ以外の全角入力はヒントを出して無視する
 */
export function useImeSafeInput({ value, onInput, acceptKana = false }: UseImeSafeInputOptions) {
  const composingRef = useRef(false);
  const ignoreNextChangeRef = useRef(false);
  const [draft, setDraft] = useState<string | null>(null);
  const [showImeHint, setShowImeHint] = useState(false);
  const hintTimerRef = useRef<number | null>(null);

  const flashHint = useCallback(() => {
    setShowImeHint(true);
    if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
    hintTimerRef.current = window.setTimeout(() => setShowImeHint(false), HINT_MS);
  }, []);

  useEffect(() => () => {
    if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
  }, []);

  /** 追加分（base の後ろに付いた文字列）を受け付け可能な形に変換。不可なら null */
  const convertAddition = useCallback(
    (addition: string): string | null => {
      const half = toHalfWidth(addition);
      if (isAsciiOnly(half)) return half;
      if (acceptKana && isKanaOnly(addition)) return kanaToRomaji(addition);
      return null;
    },
    [acceptKana]
  );

  const commit = useCallback(
    (raw: string) => {
      // 既存の入力より短い（削除）か、先頭が一致しない場合はそのまま正規化
      if (!raw.startsWith(value)) {
        const half = toHalfWidth(raw);
        if (isAsciiOnly(half)) {
          onInput(half);
        } else {
          flashHint();
        }
        return;
      }
      const addition = raw.slice(value.length);
      if (addition === '') return;
      const converted = convertAddition(addition);
      if (converted === null) {
        flashHint();
        return;
      }
      onInput(value + converted);
    },
    [value, onInput, convertAddition, flashHint]
  );

  const onCompositionStart = useCallback(() => {
    composingRef.current = true;
    setDraft(value);
    if (!acceptKana) flashHint();
  }, [value, acceptKana, flashHint]);

  const onCompositionEnd = useCallback(
    (e: React.CompositionEvent<HTMLInputElement>) => {
      composingRef.current = false;
      setDraft(null);
      // Safari などは compositionend の直後に change が来るので 1 回だけ無視
      ignoreNextChangeRef.current = true;
      window.setTimeout(() => {
        ignoreNextChangeRef.current = false;
      }, 0);
      const committed = e.data ?? '';
      if (committed) commit(value + committed);
    },
    [value, commit]
  );

  const onChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const native = e.nativeEvent as InputEvent;
      if (composingRef.current || native.isComposing) {
        setDraft(e.target.value);
        return;
      }
      if (ignoreNextChangeRef.current) {
        ignoreNextChangeRef.current = false;
        return;
      }
      commit(e.target.value);
    },
    [commit]
  );

  return {
    inputProps: {
      value: draft ?? value,
      onChange,
      onCompositionStart,
      onCompositionEnd,
    },
    showImeHint,
  };
}
