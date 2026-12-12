import { describe, it, expect } from 'vitest';
import {
  evaluateTypingInput,
  normalizeTypingInput,
  toHalfWidth,
  kanaToRomaji,
  isKanaOnly,
} from '@/lib/typing-engine';
import { matchPartialRomaji } from '@/lib/romaji-converter';

describe('normalizeTypingInput', () => {
  it('先頭のスペースを無視する（単語確定直後の Space で飛ばさない）', () => {
    expect(normalizeTypingInput(' ')).toBe('');
    expect(normalizeTypingInput('  ab')).toBe('ab');
  });

  it('途中・末尾のスペースは残す', () => {
    expect(normalizeTypingInput('ab ')).toBe('ab ');
  });

  it('全角英数を半角にする', () => {
    expect(toHalfWidth('ｋａ１！')).toBe('ka1!');
    expect(normalizeTypingInput('　ｈｅｌｌｏ')).toBe('hello');
  });
});

describe('evaluateTypingInput（英語）', () => {
  const item = { text: 'hello' };

  it('最後の文字で自動確定する', () => {
    const r = evaluateTypingInput(item, 'hello', true);
    expect(r.shouldComplete).toBe(true);
    expect(r.isCorrect).toBe(true);
  });

  it('途中入力は確定しない', () => {
    const r = evaluateTypingInput(item, 'hel', true);
    expect(r.shouldComplete).toBe(false);
    expect(r.isValid).toBe(true);
  });

  it('単語モードでは Space で強制スキップ（ミス扱い）', () => {
    const r = evaluateTypingInput(item, 'hel ', true);
    expect(r.shouldComplete).toBe(true);
    expect(r.isCorrect).toBe(false);
  });

  it('空入力（先頭スペースを除去した後）では何も起きない', () => {
    const r = evaluateTypingInput(item, normalizeTypingInput(' '), true);
    expect(r.shouldComplete).toBe(false);
  });

  it('文章モードではスペースで確定しない', () => {
    const r = evaluateTypingInput({ text: 'a b' }, 'a ', false);
    expect(r.shouldComplete).toBe(false);
    expect(r.isValid).toBe(true);
  });
});

describe('evaluateTypingInput（日本語）', () => {
  const item = { text: '猫', hiragana: 'ねこ', reading: 'neko' };

  it('ローマ字で確定する', () => {
    expect(evaluateTypingInput(item, 'neko', true).shouldComplete).toBe(true);
    expect(evaluateTypingInput(item, 'ne', true).shouldComplete).toBe(false);
  });

  it('不正な入力は invalid', () => {
    expect(evaluateTypingInput(item, 'nx', true).isValid).toBe(false);
  });
});

describe('かな確定入力', () => {
  it('ひらがな・カタカナをローマ字に変換し、マッチングで有効になる', () => {
    expect(isKanaOnly('か')).toBe(true);
    expect(isKanaOnly('ka')).toBe(false);
    const romaji = kanaToRomaji('ネコ');
    expect(matchPartialRomaji('ねこ', romaji).isComplete).toBe(true);
  });
});
