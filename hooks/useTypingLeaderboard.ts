'use client';

import { useState, useEffect, useCallback } from 'react';
import { getDeviceId } from './useDeviceId';
import { useAuth } from '@/contexts/AuthContext';

// ゲームモードと言語モード（useTypingGameと共有）
export type TypingMode = 'time' | 'sudden_death' | 'word_count';
export type TypingLanguage = 'en' | 'ja' | 'mixed';

export interface TypingLeaderboardEntry {
  id?: number;
  nickname: string;
  wpm: number;
  accuracy: number;
  // 'time' のような基本モード、または 'time.word-programming.hard' のように出題の種類・難易度を含むキー
  mode: TypingMode | string;
  language: TypingLanguage;
  words_typed: number;
  time_seconds?: number;
  date: string;
  device_id?: string;
}

export type LeaderboardPeriod = 'all' | 'daily' | 'weekly' | 'monthly';

export const LEADERBOARD_PERIOD_LABELS: Record<LeaderboardPeriod, string> = {
  all: '全期間',
  daily: '今日',
  weekly: '今週',
  monthly: '今月',
};

export const MODE_LABELS: Record<TypingMode, string> = {
  time: 'タイムモード',
  sudden_death: '即終了モード',
  word_count: '単語数モード',
};

export const LANGUAGE_LABELS: Record<TypingLanguage, string> = {
  en: 'English',
  ja: '日本語',
  mixed: '両方',
};

const API_BASE = '/api/games/typing/leaderboard';
const LOCAL_STORAGE_KEY = 'typing-leaderboard-v1';

// variant: 出題の種類・難易度ごとにランキングを分けるためのキー（'' は従来の基本ランキング）
export function useTypingLeaderboard(
  initialMode: TypingMode = 'time',
  initialLanguage: TypingLanguage = 'en',
  variant: string = ''
) {
  const { user, getIdToken } = useAuth();
  const [leaderboard, setLeaderboard] = useState<TypingLeaderboardEntry[]>([]);
  const [mode, setMode] = useState<TypingMode>(initialMode);
  const [language, setLanguage] = useState<TypingLanguage>(initialLanguage);
  const [period, setPeriod] = useState<LeaderboardPeriod>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState(true);
  const modeKey = variant ? `${mode}.${variant}` : mode;

  // ローカルストレージキー
  const getStorageKey = useCallback(() => {
    return `${LOCAL_STORAGE_KEY}-${modeKey}-${language}`;
  }, [modeKey, language]);

  // ローカルストレージからリーダーボード取得
  const getLocalLeaderboard = useCallback((): TypingLeaderboardEntry[] => {
    try {
      const stored = localStorage.getItem(getStorageKey());
      if (stored) {
        return JSON.parse(stored);
      }
    } catch {
      // ignore
    }
    return [];
  }, [getStorageKey]);

  // ローカルストレージにリーダーボード保存
  const saveLocalLeaderboard = useCallback(
    (entries: TypingLeaderboardEntry[]) => {
      try {
        localStorage.setItem(getStorageKey(), JSON.stringify(entries));
      } catch {
        // ignore
      }
    },
    [getStorageKey]
  );

  // 期間フィルタリング
  const filterByPeriod = useCallback(
    (entries: TypingLeaderboardEntry[], filterPeriod: LeaderboardPeriod) => {
      if (filterPeriod === 'all') return entries;

      const now = new Date();
      const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const dayOfWeek = now.getDay();
      const startOfWeek = new Date(startOfDay);
      startOfWeek.setDate(startOfWeek.getDate() - dayOfWeek);
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

      return entries.filter((entry) => {
        const entryDate = new Date(entry.date);
        if (filterPeriod === 'daily') return entryDate >= startOfDay;
        if (filterPeriod === 'weekly') return entryDate >= startOfWeek;
        if (filterPeriod === 'monthly') return entryDate >= startOfMonth;
        return true;
      });
    },
    []
  );

  // リーダーボード取得
  const fetchLeaderboard = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE}?mode=${encodeURIComponent(modeKey)}&language=${language}&limit=100`);
      if (response.ok) {
        const data = await response.json();
        const entries = data.leaderboard as TypingLeaderboardEntry[];
        saveLocalLeaderboard(entries);
        setLeaderboard(filterByPeriod(entries, period));
        setIsOnline(true);
      } else {
        throw new Error('Failed to fetch');
      }
    } catch {
      setError('オフラインモード: ローカルランキングを表示中');
      setIsOnline(false);
      const localEntries = getLocalLeaderboard();
      setLeaderboard(filterByPeriod(localEntries, period));
    } finally {
      setIsLoading(false);
    }
  }, [modeKey, language, period, filterByPeriod, getLocalLeaderboard, saveLocalLeaderboard]);

  // モード/言語変更時にリロード
  useEffect(() => {
    fetchLeaderboard();
  }, [fetchLeaderboard]);

  // スコア送信
  const submitScore = useCallback(
    async (entry: Omit<TypingLeaderboardEntry, 'device_id' | 'mode' | 'language'>) => {
      // 送信中の場合は早期リターン（連打防止）
      if (isSubmitting) return;
      setIsSubmitting(true);

      const deviceId = getDeviceId();
      const entryWithDevice: TypingLeaderboardEntry = {
        ...entry,
        mode: modeKey,
        language,
        device_id: deviceId,
      };

      // ローカルに即座に追加
      const localEntries = getLocalLeaderboard();
      const existingIndex = localEntries.findIndex((e) => e.device_id === deviceId);

      let newLocalEntries: TypingLeaderboardEntry[];
      if (existingIndex >= 0) {
        if (entry.wpm > localEntries[existingIndex].wpm) {
          newLocalEntries = [...localEntries];
          newLocalEntries[existingIndex] = entryWithDevice;
        } else {
          newLocalEntries = localEntries;
        }
      } else {
        newLocalEntries = [...localEntries, entryWithDevice];
      }

      newLocalEntries.sort((a, b) => b.wpm - a.wpm);
      saveLocalLeaderboard(newLocalEntries);
      setLeaderboard(filterByPeriod(newLocalEntries, period));

      // オンラインの場合、サーバーに送信
      if (isOnline) {
        try {
          // ログインユーザーの場合、認証トークンを付与
          const headers: Record<string, string> = { 'Content-Type': 'application/json' };
          if (user) {
            const token = await getIdToken();
            if (token) {
              headers['Authorization'] = `Bearer ${token}`;
            }
          }

          const response = await fetch(API_BASE, {
            method: 'POST',
            headers,
            body: JSON.stringify(entryWithDevice),
          });
          if (response.ok) {
            const data = await response.json();
            if (data.leaderboard) {
              saveLocalLeaderboard(data.leaderboard);
              setLeaderboard(filterByPeriod(data.leaderboard, period));
            }
          }
        } catch {
          // オフライン時はローカルのみ
        } finally {
          setIsSubmitting(false);
        }
      } else {
        setIsSubmitting(false);
      }
    },
    [modeKey, language, isOnline, isSubmitting, period, filterByPeriod, getLocalLeaderboard, saveLocalLeaderboard, user, getIdToken]
  );

  // ランキング入り判定
  const isRankingScore = useCallback(
    (wpm: number): boolean => {
      // 0 点・読み込み中・ランキングに接続できないときは「ランキング入り」を出さない
      if (wpm <= 0 || isLoading || error) return false;
      if (leaderboard.length < 10) return true;
      const minWpm = leaderboard[leaderboard.length - 1]?.wpm || 0;
      return wpm > minWpm;
    },
    [leaderboard, isLoading, error]
  );

  return {
    leaderboard: leaderboard.slice(0, 10),
    mode,
    setMode,
    language,
    setLanguage,
    period,
    setPeriod,
    isLoading,
    isSubmitting,
    error,
    isOnline,
    submitScore,
    isRankingScore,
    refresh: fetchLeaderboard,
  };
}
