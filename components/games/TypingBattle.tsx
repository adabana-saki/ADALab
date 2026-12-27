'use client';

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { ArrowLeft, Trophy, Timer, Keyboard, Flame, Zap } from 'lucide-react';
import { createSeededRandom } from '@/lib/seededRandom';
import { getWords, TypingWord, Language, Difficulty } from '@/lib/typing-words';
import { OpponentProgress, OpponentInput, GameSettings, GameResult, StreakAttack, TypingAttackType } from '@/hooks/useTypingBattle';
import { matchPartialRomaji, getFirstRomajiPattern } from '@/lib/romaji-converter';
import { evaluateTypingInput, normalizeTypingInput } from '@/lib/typing-engine';
import { useImeSafeInput } from '@/hooks/useImeSafeInput';
import { BATTLE_STAGE, useBattleStage } from '@/components/games/battle/useBattleStage';
import { NextGames } from '@/components/games/NextGames';
import { myLabel } from '@/lib/cpu/my-label';

interface TypingBattleProps {
  nickname: string;
  seed: number;
  settings: GameSettings;
  opponentProgress: OpponentProgress | null;
  /** 相手の名前（進捗がまだ届いていなくても表示するため） */
  opponentNickname?: string;
  opponentInput: OpponentInput | null;
  winner: { id: string; nickname: string } | null;
  myPlayerId: string | null;
  onInputUpdate: (wordIndex: number, currentInput: string) => void;
  onWordComplete: (wordIndex: number, correct: boolean, wpm: number, accuracy: number, correctChars: number, totalChars: number) => void;
  onGameFinished: (finalWpm: number, finalAccuracy: number, finishTime: number) => void;
  onLeave: () => void;
  onRematch: () => void;
  results: GameResult[];
  activeAttacks?: StreakAttack[];
  myStreak?: number;
}

// Attack type display info
const ATTACK_INFO: Record<TypingAttackType, { label: string; color: string; icon: string }> = {
  blurWord: { label: 'ぼかし', color: 'text-blue-500', icon: '👁️' },
  scrambleWord: { label: 'シャッフル', color: 'text-purple-500', icon: '🔀' },
  addExtraWord: { label: '+1単語', color: 'text-red-500', icon: '➕' },
  speedUpTimer: { label: '加速', color: 'text-orange-500', icon: '⚡' },
  hideLetters: { label: '非表示', color: 'text-gray-500', icon: '🙈' },
};

interface GameState {
  words: TypingWord[];
  currentWordIndex: number;
  currentInput: string;
  isStarted: boolean;
  isFinished: boolean;
  startTime: number | null;
  endTime: number | null;
  correctChars: number;
  totalChars: number;
  correctWords: number;
}

// 相手終了後の強制終了カウントダウン秒数
const FORCE_END_COUNTDOWN = 5;

export function TypingBattle({
  nickname,
  seed,
  settings,
  opponentProgress,
  opponentNickname,
  opponentInput,
  winner,
  myPlayerId,
  onInputUpdate,
  onWordComplete,
  onGameFinished,
  onLeave,
  onRematch,
  results,
  activeAttacks = [],
  myStreak = 0,
}: TypingBattleProps) {
  useBattleStage(!winner);
  const [gameState, setGameState] = useState<GameState>({
    words: [],
    currentWordIndex: 0,
    currentInput: '',
    isStarted: false,
    isFinished: false,
    startTime: null,
    endTime: null,
    correctChars: 0,
    totalChars: 0,
    correctWords: 0,
  });

  const [elapsedTime, setElapsedTime] = useState(0);
  const [forceEndCountdown, setForceEndCountdown] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const forceEndTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Initialize game with seeded words
  useEffect(() => {
    const rng = createSeededRandom(seed);
    const wordList = getWords(settings.language as Language, settings.difficulty as Difficulty);
    const shuffledWords = rng.shuffle([...wordList]).slice(0, settings.wordCount);

    setForceEndCountdown(null);
    setGameState({
      words: shuffledWords,
      currentWordIndex: 0,
      currentInput: '',
      isStarted: false,
      isFinished: false,
      startTime: null,
      endTime: null,
      correctChars: 0,
      totalChars: 0,
      correctWords: 0,
    });

    // Focus input
    setTimeout(() => inputRef.current?.focus(), 100);
  }, [seed, settings]);

  // Timer
  useEffect(() => {
    if (gameState.isStarted && !gameState.isFinished) {
      timerRef.current = setInterval(() => {
        if (gameState.startTime) {
          setElapsedTime(Math.floor((Date.now() - gameState.startTime) / 1000));
        }
      }, 100);
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [gameState.isStarted, gameState.isFinished, gameState.startTime]);

  // Calculate current stats
  const calculateStats = useCallback(() => {
    const elapsed = gameState.startTime ? (Date.now() - gameState.startTime) / 1000 : 0;
    const minutes = elapsed / 60;
    const wpm = minutes > 0 ? Math.round((gameState.correctChars / 5) / minutes) : 0;
    const accuracy = gameState.totalChars > 0
      ? Math.round((gameState.correctChars / gameState.totalChars) * 100)
      : 100;
    return { wpm, accuracy };
  }, [gameState.correctChars, gameState.totalChars, gameState.startTime]);

  // 相手終了後の強制終了カウントダウン
  // （以前は forceEndCountdown を依存配列に入れていたため、5 にセットした直後の再実行で
  //  インターバルが解除され「あと 5 秒...」のまま止まり、対戦が終わらなかった）
  const forceEndActive = !!opponentProgress?.isFinished && !gameState.isFinished;
  useEffect(() => {
    if (!forceEndActive) return;
    setForceEndCountdown(FORCE_END_COUNTDOWN);
    forceEndTimerRef.current = setInterval(() => {
      setForceEndCountdown(prev => (prev === null || prev <= 1 ? 0 : prev - 1));
    }, 1000);

    return () => {
      if (forceEndTimerRef.current) {
        clearInterval(forceEndTimerRef.current);
        forceEndTimerRef.current = null;
      }
    };
  }, [forceEndActive]);

  // 強制終了カウントダウンが0になったらゲームを終了
  useEffect(() => {
    if (forceEndCountdown === 0 && !gameState.isFinished) {
      const { wpm, accuracy } = calculateStats();
      const finishTime = gameState.startTime ? Date.now() - gameState.startTime : 0;

      setGameState(prev => ({
        ...prev,
        isFinished: true,
        endTime: Date.now(),
      }));

      onGameFinished(wpm, accuracy, finishTime);
    }
  }, [forceEndCountdown, gameState.isFinished, gameState.startTime, calculateStats, onGameFinished]);

  // Handle input
  const handleInput = useCallback((rawInput: string) => {
    // 先頭のスペースは無視（単語が自動確定した直後の Space で次の単語を飛ばさない）
    const input = normalizeTypingInput(rawInput);

    setGameState(prev => {
      if (prev.isFinished) return prev;
      if (input === prev.currentInput) return prev;

      const currentWord = prev.words[prev.currentWordIndex];
      if (!currentWord) return prev;

      // 日本語判定（readingまたはhiraganaがあれば日本語）
      const japanese = settings.language === 'ja' && (!!currentWord.reading || !!(currentWord as { hiragana?: string }).hiragana);
      const evaluation = evaluateTypingInput(currentWord, input, true, japanese);
      const { targetText, shouldComplete, isCorrect } = evaluation;

      // Start on first input
      const isStarted = prev.isStarted || input.length > 0;
      const startTime = prev.startTime || (isStarted ? Date.now() : null);

      if (shouldComplete) {
        const typedWord = input.trim();
        const newCorrectChars = prev.correctChars + (isCorrect ? targetText.length : 0);
        const newTotalChars = prev.totalChars + typedWord.length;
        const newCorrectWords = prev.correctWords + (isCorrect ? 1 : 0);

        const nextIndex = prev.currentWordIndex + 1;
        const elapsed = startTime ? (Date.now() - startTime) / 1000 : 0;
        const minutes = elapsed / 60;
        const currentWpm = minutes > 0 ? Math.round((newCorrectChars / 5) / minutes) : 0;
        const currentAccuracy = newTotalChars > 0
          ? Math.round((newCorrectChars / newTotalChars) * 100)
          : 100;

        // Send progress to server
        // サーバーは「完了した単語の番号 + 1」を進捗にするので、完了した単語の番号を送る
        // （nextIndex を送ると相手側で 1 語先に表示され、最後は 21/20 になっていた）
        onWordComplete(prev.currentWordIndex, isCorrect, currentWpm, currentAccuracy, newCorrectChars, newTotalChars);

        // Check if finished
        if (nextIndex >= prev.words.length) {
          const endTime = Date.now();
          const finishTime = startTime ? endTime - startTime : 0;

          // Send game finished to server
          setTimeout(() => {
            onGameFinished(currentWpm, currentAccuracy, finishTime);
          }, 0);

          return {
            ...prev,
            currentInput: '',
            currentWordIndex: nextIndex,
            correctChars: newCorrectChars,
            totalChars: newTotalChars,
            correctWords: newCorrectWords,
            isStarted,
            startTime,
            isFinished: true,
            endTime,
          };
        }

        return {
          ...prev,
          currentInput: '',
          currentWordIndex: nextIndex,
          correctChars: newCorrectChars,
          totalChars: newTotalChars,
          correctWords: newCorrectWords,
          isStarted,
          startTime,
        };
      }

      // 入力更新を送信
      if (input !== prev.currentInput) {
        onInputUpdate(prev.currentWordIndex, input);
      }

      return { ...prev, currentInput: input, isStarted, startTime };
    });
  }, [settings.language, onWordComplete, onGameFinished, onInputUpdate]);

  // 現在の単語とローマ字マッチング結果
  const currentWord = gameState.words[gameState.currentWordIndex];
  const isJapanese = currentWord && settings.language === 'ja' && (!!currentWord.reading || !!(currentWord as { hiragana?: string }).hiragana);
  const hiraganaText = isJapanese && currentWord
    ? ((currentWord as { hiragana?: string }).hiragana || currentWord.text)
    : '';

  // ローマ字マッチング結果（日本語の場合）
  const currentRomajiMatch = useMemo(() => {
    if (!isJapanese || !hiraganaText) return null;
    return matchPartialRomaji(hiraganaText, gameState.currentInput);
  }, [isJapanese, hiraganaText, gameState.currentInput]);

  // ターゲットテキスト（日本語の場合は動的に生成）
  const targetText = useMemo(() => {
    if (!currentWord) return '';
    if (!isJapanese) return currentWord.text;
    // 日本語: 現在の入力パターンに基づいて残りのローマ字を生成
    if (currentRomajiMatch) {
      const confirmedInput = currentRomajiMatch.confirmedInput;
      const remainingHiragana = hiraganaText.slice(currentRomajiMatch.matchedHiragana);
      const remainingRomaji = getFirstRomajiPattern(remainingHiragana);
      return confirmedInput + remainingRomaji;
    }
    return currentWord.reading || currentWord.text;
  }, [currentWord, isJapanese, currentRomajiMatch, hiraganaText]);

  // Get character status for display
  const getCharacterStatus = useCallback((charIndex: number): 'correct' | 'incorrect' | 'pending' => {
    if (charIndex >= gameState.currentInput.length) return 'pending';

    if (isJapanese && currentRomajiMatch) {
      // 日本語: ローマ字マッチング結果に基づく
      if (currentRomajiMatch.isValid) {
        // 入力が有効なら、入力済み部分はすべて正解
        return 'correct';
      } else {
        // 無効な場合、最後の文字が間違い
        return charIndex === gameState.currentInput.length - 1 ? 'incorrect' : 'correct';
      }
    }

    // 英語: 従来の文字比較
    if (gameState.currentInput[charIndex] === targetText[charIndex]) return 'correct';
    return 'incorrect';
  }, [gameState.currentInput, targetText, isJapanese, currentRomajiMatch]);

  // IME（日本語入力）対策
  const { inputProps: imeInputProps, showImeHint } = useImeSafeInput({
    value: gameState.currentInput,
    onInput: handleInput,
    acceptKana: !!isJapanese,
  });

  const { wpm, accuracy } = calculateStats();

  const myProgress = (gameState.currentWordIndex / gameState.words.length) * 100;
  const opponentProgressPercent = opponentProgress
    ? (opponentProgress.wordIndex / settings.wordCount) * 100
    : 0;

  // Show results if winner is declared
  if (winner) {
    const isWinner = winner.id === myPlayerId;
    const myResult = results.find((r) => r.id === myPlayerId);
    const opponentResult = results.find((r) => r.id !== myPlayerId);

    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4">
        <div className="w-full max-w-lg space-y-6 text-center">
          <div className={`text-6xl ${isWinner ? 'text-yellow-500' : 'text-muted-foreground'}`}>
            {isWinner ? '🏆' : '😢'}
          </div>
          <div>
            <h2 className={`text-3xl font-bold mb-2 ${isWinner ? 'text-yellow-500' : 'text-foreground'}`}>
              {isWinner ? 'WIN!' : 'LOSE...'}
            </h2>
            <p className="text-muted-foreground">勝者: {winner.nickname}</p>
          </div>

          {/* Results comparison */}
          {(myResult || gameState.isFinished) && (
            <div className="bg-card border border-border rounded-lg p-4">
              <h3 className="font-medium mb-3">結果</h3>
              <div className="grid grid-cols-[1.6fr_1fr_1fr_1.2fr_1fr] gap-2 text-sm phone:gap-x-1">
                <div></div>
                <div className="text-center font-medium">WPM</div>
                <div className="text-center font-medium">精度</div>
                <div className="whitespace-nowrap text-center font-medium">連続</div>
                <div className="text-center font-medium">攻撃</div>

                <div className="text-left font-medium">あなた</div>
                <div className="text-center text-primary font-bold">{myResult?.wpm || wpm}</div>
                <div className="text-center">{myResult?.accuracy || accuracy}%</div>
                <div className="text-center">
                  {myResult?.maxStreak ? (
                    <span className="flex items-center justify-center gap-1">
                      <Flame className="w-3 h-3 text-orange-500" />
                      {myResult.maxStreak}
                    </span>
                  ) : '-'}
                </div>
                <div className="text-center">{myResult?.attacksSent || 0}</div>

                {opponentResult && (
                  <>
                    <div className="truncate text-left text-muted-foreground">{opponentResult.nickname}</div>
                    <div className="text-center text-muted-foreground">{opponentResult.wpm}</div>
                    <div className="text-center text-muted-foreground">{opponentResult.accuracy}%</div>
                    <div className="text-center text-muted-foreground">
                      {opponentResult.maxStreak ? (
                        <span className="flex items-center justify-center gap-1">
                          <Flame className="w-3 h-3 text-orange-500" />
                          {opponentResult.maxStreak}
                        </span>
                      ) : '-'}
                    </div>
                    <div className="text-center text-muted-foreground">{opponentResult.attacksSent || 0}</div>
                  </>
                )}
              </div>
            </div>
          )}

          <div className="space-y-3">
            <button
              onClick={onRematch}
              className="w-full px-6 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90"
            >
              再戦する
            </button>
            <button
              onClick={onLeave}
              className="w-full px-6 py-3 bg-card border border-border rounded-lg font-medium hover:bg-muted"
            >
              ロビーに戻る
            </button>
          </div>
          <NextGames from="typing" className="mt-5" />
        </div>
      </div>
    );
  }

  return (
    <div className={`${BATTLE_STAGE} flex min-h-screen flex-col p-4 phone:p-3`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6 phone:mb-2">
        <button
          onClick={onLeave}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          退出
        </button>
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <Timer className="w-4 h-4 text-muted-foreground" />
            <span className="font-mono">{elapsedTime}s</span>
          </div>
          <div className="flex items-center gap-2">
            <Keyboard className="w-4 h-4 text-muted-foreground" />
            <span className="font-mono">{wpm} WPM</span>
          </div>
        </div>
      </div>

      {/* Progress bars */}
      <div className="mb-8 space-y-3 phone:mb-4 phone:space-y-2">
        {/* My progress */}
        <div className="space-y-1">
          <div className="flex justify-between text-sm">
            <span className="font-medium text-primary">{myLabel(nickname)}</span>
            <span className="text-muted-foreground">{gameState.currentWordIndex}/{gameState.words.length}</span>
          </div>
          <div className="h-4 phone:h-2 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-300"
              style={{ width: `${myProgress}%` }}
            />
          </div>
        </div>

        {/* Opponent progress（最初の単語を打つ前から表示する） */}
        <div className="space-y-1" data-testid="typing-opponent-progress">
          <div className="flex justify-between text-sm">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-medium text-orange-500 truncate">
                {opponentProgress?.nickname || opponentNickname || '相手'}
              </span>
              {!!opponentProgress?.streak && opponentProgress.streak >= 3 && (
                <span className="flex items-center gap-1 px-2 py-0.5 bg-orange-500/20 rounded-full text-xs text-orange-500 animate-pulse">
                  <Flame className="w-3 h-3" />
                  {opponentProgress.streak}連続
                </span>
              )}
            </div>
            <span className="text-muted-foreground tabular-nums">
              {opponentProgress?.wordIndex ?? 0}/{settings.wordCount}
              {opponentProgress?.isFinished && ' (完了)'}
            </span>
          </div>
          <div className="h-4 phone:h-2 bg-muted rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                opponentProgress?.isFinished ? 'bg-green-500' : 'bg-orange-500'
              }`}
              style={{ width: `${opponentProgressPercent}%` }}
            />
          </div>
        </div>

        {/* My streak display */}
        {myStreak >= 3 && (
          <div className="flex items-center justify-center gap-2 py-2">
            <div className="flex items-center gap-2 px-4 py-1.5 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border border-yellow-500/50 rounded-full">
              <Flame className="w-4 h-4 text-yellow-500" />
              <span className="text-sm font-bold text-yellow-500">{myStreak}連続ストリーク!</span>
              {myStreak >= 10 && <Zap className="w-4 h-4 text-yellow-500" />}
            </div>
          </div>
        )}

        {/* 相手のリアルタイム入力表示 */}
        {opponentProgress && opponentInput && !opponentProgress.isFinished && gameState.words.length > 0 && (
          <div className="rounded-lg border border-orange-500/20 bg-orange-500/10 p-3 phone:flex phone:items-center phone:justify-between phone:gap-3 phone:px-3 phone:py-1.5">
            <div className="mb-2 flex min-w-0 items-center gap-2 phone:mb-0">
              <div className="w-6 h-6 bg-orange-500/30 rounded-full flex items-center justify-center">
                <span className="text-orange-500 text-xs font-bold">
                  {opponentProgress.nickname.charAt(0).toUpperCase()}
                </span>
              </div>
              <span className="truncate text-sm font-medium text-orange-500">{opponentProgress.nickname}が入力中...</span>
            </div>
            {(() => {
              const oppWord = gameState.words[opponentInput.wordIndex];
              if (!oppWord) return null;
              const oppTargetText = settings.language === 'ja' && oppWord.reading ? oppWord.reading : oppWord.text;
              return (
                <div className="shrink-0 text-center">
                  {settings.language === 'ja' && oppWord.reading && (
                    <div className="mb-1 text-sm text-muted-foreground phone:hidden">{oppWord.text}</div>
                  )}
                  <div className="text-xl font-mono tracking-wider phone:text-sm">
                    {oppTargetText.split('').map((char, i) => {
                      const isTyped = i < opponentInput.currentInput.length;
                      const isCorrect = isTyped && opponentInput.currentInput[i] === char;
                      return (
                        <span
                          key={i}
                          className={
                            isTyped
                              ? (isCorrect ? 'text-green-500' : 'text-red-500')
                              : 'text-muted-foreground/50'
                          }
                        >
                          {char}
                        </span>
                      );
                    })}
                  </div>
                </div>
              );
            })()}
          </div>
        )}
      </div>

      {/* Active attacks overlay */}
      {activeAttacks.length > 0 && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2">
          {activeAttacks.map((attack, index) => {
            const info = ATTACK_INFO[attack.type];
            return (
              <div
                key={`${attack.receivedAt}-${index}`}
                className={`flex items-center gap-2 px-4 py-2 bg-red-500/90 text-white rounded-lg shadow-lg animate-receive-attack`}
              >
                <span className="text-lg">{info.icon}</span>
                <span className="font-medium">{info.label}攻撃!</span>
              </div>
            );
          })}
        </div>
      )}

      {/* Main typing area */}
      <div className={`flex-1 flex flex-col items-center justify-center phone:justify-start ${activeAttacks.some(a => a.type === 'blurWord') ? 'blur-word' : ''}`}>
        {gameState.isFinished ? (
          <div className="text-center space-y-4">
            <Trophy className="w-16 h-16 text-yellow-500 mx-auto" />
            <h2 className="text-2xl font-bold">完了!</h2>
            <div className="text-muted-foreground">
              <p>WPM: {wpm}</p>
              <p>精度: {accuracy}%</p>
            </div>
            <p className="text-sm text-muted-foreground">相手の結果を待っています...</p>
          </div>
        ) : (
          <div className="w-full max-w-2xl space-y-8 phone:space-y-4">
            {/* Word display */}
            <div className="text-center space-y-2">
              {settings.language === 'ja' && currentWord && (
                <div className="text-2xl text-muted-foreground">
                  {currentWord.text}
                </div>
              )}
              <div className="break-all text-4xl font-mono tracking-wider phone:text-3xl">
                {targetText.split('').map((char, i) => {
                  const status = getCharacterStatus(i);
                  return (
                    <span
                      key={i}
                      className={
                        status === 'correct' ? 'text-green-500' :
                        status === 'incorrect' ? 'text-red-500 bg-red-500/20' :
                        'text-foreground'
                      }
                    >
                      {char}
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Input */}
            <input
              ref={inputRef}
              type="text"
              {...imeInputProps}
              lang="en"
              className="w-full px-6 py-4 phone:py-3 bg-card border border-border rounded-lg text-center text-2xl font-mono focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder={gameState.isStarted ? '' : 'ここに入力...'}
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
            />
            <p role="status" className="-mt-2 min-h-5 text-center text-sm text-yellow-500">
              {showImeHint ? '半角英数で入力してください' : ''}
            </p>

            {/* Stats */}
            <div className="flex justify-center gap-8 text-sm text-muted-foreground">
              <div>正解: {gameState.correctWords}/{gameState.currentWordIndex}</div>
              <div>精度: {accuracy}%</div>
            </div>
          </div>
        )}
      </div>

      {/* 相手終了時のカウントダウンアラート */}
      {opponentProgress?.isFinished && !gameState.isFinished && forceEndCountdown !== null && forceEndCountdown > 0 && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-orange-500/90 text-white px-6 py-3 rounded-lg shadow-lg animate-pulse">
          <p className="font-bold text-center">
            相手が終了しました！あと {forceEndCountdown} 秒...
          </p>
        </div>
      )}

      {/* Opponent status bar (sticky bottom)。スマホは上に同じ内容があり、キーボードと重なるので出さない */}
      {opponentProgress && !gameState.isFinished && (
        <div className="fixed bottom-4 left-4 right-4 flex items-center justify-between rounded-lg border border-border bg-card/90 p-3 backdrop-blur phone:hidden">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-orange-500/20 rounded-full flex items-center justify-center relative">
              <span className="text-orange-500 text-sm font-bold">
                {opponentProgress.nickname.charAt(0).toUpperCase()}
              </span>
              {!!opponentProgress.streak && opponentProgress.streak >= 3 && (
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-orange-500 rounded-full flex items-center justify-center">
                  <Flame className="w-3 h-3 text-white" />
                </div>
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-medium text-sm">{opponentProgress.nickname}</span>
                {!!opponentProgress.streak && opponentProgress.streak >= 5 && (
                  <span className="px-1.5 py-0.5 bg-orange-500/20 rounded text-xs text-orange-500 font-bold">
                    🔥{opponentProgress.streak}
                  </span>
                )}
              </div>
              <div className="text-xs text-muted-foreground">
                {opponentProgress.wpm} WPM / {opponentProgress.accuracy}%
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="font-mono font-bold">
              {opponentProgress.wordIndex}/{settings.wordCount}
            </div>
            {opponentProgress.isFinished && (
              <div className="text-xs text-green-500">完了!</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
