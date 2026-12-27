'use client';

import { useState, useEffect, useRef } from 'react';
import { useTypingBattle, OpponentProgress, GameSettings, GameResult } from '@/hooks/useTypingBattle';
import { TypingBattle } from './TypingBattle';
import {
  Users,
  Swords,
  Copy,
  Check,
  ArrowLeft,
  Loader2,
  UserCheck,
  User,
  Play,
  Home,
  HelpCircle,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { OnlineIndicator } from '@/components/OnlineIndicator';
import { CONNECTION_LOST_MESSAGE, isShareableRoomCode } from '@/hooks/battleSocket';
import { BattleConnectionLost } from './BattleConnectionLost';
import { battlePhase, useGameTracking, useQueueTracking } from '@/hooks/useGameTracking';
import { CpuMenu, CpuOffer } from '@/components/games/battle/CpuButtons';
import type { CpuLevel } from '@/lib/arcade-cpu';

type LobbyMode = 'menu' | 'quickmatch' | 'create' | 'join' | 'playing';

export function TypingBattleLobby() {
  const [lobbyMode, setLobbyMode] = useState<LobbyMode>('menu');
  const [nickname, setNickname] = useState('');
  const [roomCodeInput, setRoomCodeInput] = useState('');
  const [copied, setCopied] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [gameSeed, setGameSeed] = useState<number>(0);
  const [gameSettings, setGameSettings] = useState<GameSettings>({
    wordCount: 20,
    language: 'en',
    difficulty: 'medium',
  });
  // ロビーで設定を変更できるようにローカル設定を管理
  const [localSettings, setLocalSettings] = useState<GameSettings>({
    wordCount: 20,
    language: 'en',
    difficulty: 'medium',
  });
  const [opponentProgress, setOpponentProgress] = useState<OpponentProgress | null>(null);
  const [showRules, setShowRules] = useState(false);
  const [cpuLevel, setCpuLevel] = useState<CpuLevel | null>(null);
  const [finalResults, setFinalResults] = useState<GameResult[]>([]);

  const {
    gameStatus,
    roomCode,
    players,
    countdown,
    settings,
    winner,
    error,
    myPlayerId,
    opponentInput,
    createRoom,
    joinRoom,
    quickMatch,
    startCpu,
    setReady,
    rematch,
    sendInputUpdate,
    sendWordComplete,
    sendGameFinished,
    leave,
  } = useTypingBattle({
    onGameStart: (seed, gameSettings) => {
      setGameSeed(seed);
      setGameSettings(gameSettings);
      setOpponentProgress(null);
      setLobbyMode('playing');
    },
    onOpponentProgress: (progress) => {
      setOpponentProgress(progress);
    },
    onOpponentFinished: (id, wpm, accuracy) => {
      setOpponentProgress(prev => prev ? { ...prev, isFinished: true, wpm, accuracy } : null);
    },
    onGameEnd: (winnerId, winnerNickname, results) => {
      setFinalResults(results);
    },
    onError: (message) => {
      console.error('Battle error:', message);
    },
  });

  // Load nickname from localStorage
  // 読み込み中（ハイドレーション前）に入力された名前は DOM にだけ残り state に入らないため、
  // そのままだと名前が表示されているのにボタンが押せない。入力済みならそれを優先して取り込む。
  const nicknameInputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const typed = nicknameInputRef.current?.value;
    if (typed) {
      setNickname(typed.slice(0, 12));
      return;
    }
    const saved = localStorage.getItem('typing-nickname');
    if (saved) {
      setNickname(saved);
    }
  }, []);

  // Save nickname to localStorage
  const saveNickname = (name: string) => {
    setNickname(name);
    localStorage.setItem('typing-nickname', name);
  };

  const handleQuickMatch = () => {
    if (!nickname.trim()) return;
    saveNickname(nickname);
    setLobbyMode('quickmatch');
    quickMatch(nickname, localSettings);
  };

  const handlePlayCpu = (level: CpuLevel) => {
    if (nickname.trim()) saveNickname(nickname);
    setCpuLevel(level);
    setLobbyMode('create');
    startCpu(nickname.trim() || 'あなた', level, localSettings);
  };

  const handleCreateRoom = () => {
    if (!nickname.trim()) return;
    saveNickname(nickname);
    setLobbyMode('create');
    createRoom(nickname, localSettings);
  };

  const handleJoinRoom = () => {
    if (!nickname.trim() || !roomCodeInput.trim()) return;
    saveNickname(nickname);
    setLobbyMode('join');
    joinRoom(roomCodeInput.toUpperCase(), nickname);
  };

  const handleCopyCode = () => {
    if (roomCode) {
      navigator.clipboard.writeText(roomCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleToggleReady = () => {
    const newReady = !isReady;
    setIsReady(newReady);
    setReady(newReady);
  };

  const handleBack = () => {
    leave();
    setCpuLevel(null);
    setLobbyMode('menu');
    setIsReady(false);
    setOpponentProgress(null);
    setGameSeed(0);
    setFinalResults([]);
  };

  const handleRematch = () => {
    // WebSocket接続を維持したまま待機室に戻る
    rematch(); // フック内のgameStatusをwaitingに戻し、unreadyを送信
    setLobbyMode('create');
    setIsReady(false);
    setOpponentProgress(null);
    setGameSeed(0);
    setFinalResults([]);
  };


  // 通信が途切れて切断された（対戦中の画面を残さない）
  // 画面（メニュー・待機室・対戦・結果）が切り替わったらページの先頭へ戻す。
  // 待機室で下までスクロールして「準備完了」を押すと、盤面の上半分が画面外のまま対戦が始まっていた。
  useGameTracking('typing', cpuLevel ? `cpu_${cpuLevel}` : 'online', battlePhase(gameStatus));
  useQueueTracking(
    'typing',
    lobbyMode === 'quickmatch' && (gameStatus === 'connecting' || gameStatus === 'waiting') && players.length < 2,
    cpuLevel ? 'cpu' : players.length >= 2 ? 'matched' : 'cancel',
  );
  const screenKey = `${lobbyMode}:${gameStatus}`;
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [screenKey]);

  if (gameStatus === 'disconnected' && error === CONNECTION_LOST_MESSAGE && lobbyMode !== 'menu') {
    const lostCode = roomCode;
    return (
      <BattleConnectionLost
        onBack={handleBack}
        onRetry={
          isShareableRoomCode(lostCode)
            ? () => {
                handleBack();
                setLobbyMode('join');
                joinRoom(lostCode, nickname);
              }
            : undefined
        }
      />
    );
  }
  // Main menu
  if (lobbyMode === 'menu') {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center">
            <h1 className="text-3xl font-semibold text-foreground mb-2">タイピング オンライン対戦</h1>
            <p className="text-muted-foreground">相手がいなくても、CPU とすぐ遊べます</p>
          </div>

          {/* Online users */}
          <div className="flex justify-center">
            <OnlineIndicator page="typing-battle" />
          </div>

          {/* Nickname input */}
          <div className="space-y-2">
            <label htmlFor="battle-nickname" className="text-sm font-medium text-foreground">ニックネーム</label>
            <input
              id="battle-nickname"
              type="text"
              value={nickname}
              ref={nicknameInputRef}
              onChange={(e) => setNickname(e.target.value.slice(0, 12))}
              placeholder="名前を入力..."
              className="w-full px-4 py-3 bg-card border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              maxLength={12}
            />
            {!nickname.trim() && (
              <p className="text-xs text-muted-foreground">ニックネームを入れると対戦を始められます（12文字まで）</p>
            )}
          </div>

          {/* Game settings */}
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-muted-foreground">ゲーム設定</h3>
            <div className="bg-card border border-border rounded-lg p-4 space-y-3">
              {/* Language selection */}
              <div className="flex items-center justify-between">
                <span className="text-sm">言語</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => setLocalSettings(s => ({ ...s, language: 'en' }))}
                    className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                      localSettings.language === 'en'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted hover:bg-muted/70'
                    }`}
                  >
                    English
                  </button>
                  <button
                    onClick={() => setLocalSettings(s => ({ ...s, language: 'ja' }))}
                    className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                      localSettings.language === 'ja'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted hover:bg-muted/70'
                    }`}
                  >
                    日本語
                  </button>
                </div>
              </div>

              {/* Difficulty selection */}
              <div className="flex items-center justify-between">
                <span className="text-sm">難易度</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => setLocalSettings(s => ({ ...s, difficulty: 'easy' }))}
                    className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                      localSettings.difficulty === 'easy'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted hover:bg-muted/70'
                    }`}
                  >
                    簡単
                  </button>
                  <button
                    onClick={() => setLocalSettings(s => ({ ...s, difficulty: 'medium' }))}
                    className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                      localSettings.difficulty === 'medium'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted hover:bg-muted/70'
                    }`}
                  >
                    普通
                  </button>
                  <button
                    onClick={() => setLocalSettings(s => ({ ...s, difficulty: 'hard' }))}
                    className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                      localSettings.difficulty === 'hard'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted hover:bg-muted/70'
                    }`}
                  >
                    難しい
                  </button>
                </div>
              </div>

              {/* Word count selection */}
              <div className="flex items-center justify-between">
                <span className="text-sm">単語数</span>
                <div className="flex gap-2">
                  {[10, 20, 30, 50].map(count => (
                    <button
                      key={count}
                      onClick={() => setLocalSettings(s => ({ ...s, wordCount: count }))}
                      className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                        localSettings.wordCount === count
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted hover:bg-muted/70'
                      }`}
                    >
                      {count}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Mode selection buttons */}
          <div className="space-y-3">
            <button
              onClick={handleQuickMatch}
              disabled={!nickname.trim()}
              className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Swords className="w-5 h-5" />
              クイックマッチ
            </button>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handleCreateRoom}
                disabled={!nickname.trim()}
                className="flex items-center justify-center gap-2 px-4 py-3 bg-card border border-border rounded-lg font-medium hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Users className="w-4 h-4" />
                部屋を作る
              </button>

              <button
                onClick={() => setLobbyMode('join')}
                disabled={!nickname.trim()}
                className="flex items-center justify-center gap-2 px-4 py-3 bg-card border border-border rounded-lg font-medium hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Users className="w-4 h-4" />
                部屋に参加
              </button>
            </div>
          </div>

          <CpuMenu onPick={handlePlayCpu} />

          {/* Rules and solo mode link */}
          <div className="pt-4 border-t border-border space-y-2">
            <button
              onClick={() => setShowRules(true)}
              className="flex items-center justify-center gap-2 w-full px-4 py-3 text-muted-foreground hover:text-foreground transition-colors"
            >
              <HelpCircle className="w-4 h-4" />
              ルール説明
            </button>
            <Link
              href="/games/typing"
              className="flex items-center justify-center gap-2 w-full px-4 py-3 text-muted-foreground hover:text-foreground transition-colors"
            >
              <Home className="w-4 h-4" />
              ソロモードに戻る
            </Link>
          </div>

          {/* Rules modal */}
          {showRules && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
              <div className="bg-card border border-border rounded-lg max-w-md w-full max-h-[80vh] overflow-y-auto">
                <div className="flex items-center justify-between p-4 border-b border-border">
                  <h3 className="text-lg font-semibold">バトルルール</h3>
                  <button
                    aria-label="閉じる"
                    title="閉じる"
                    onClick={() => setShowRules(false)}
                    className="p-1 hover:bg-muted rounded"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="p-4 space-y-4 text-sm">
                  <div>
                    <h4 className="font-semibold text-foreground mb-2">基本ルール</h4>
                    <p className="text-muted-foreground">
                      同じ単語が同じ順番で出ます。正しく打てた単語が多い方の勝ちです。同じ数なら、先に打ち終えた方が勝ちます。
                      速さと正確さの両方が求められます。
                    </p>
                  </div>

                  <div>
                    <h4 className="font-semibold text-foreground mb-2">操作方法</h4>
                    <ul className="text-muted-foreground space-y-1">
                      <li>・表示された単語をタイプしてください</li>
                      <li>・スペースキーまたは正確に入力で次の単語へ</li>
                      <li>・間違えてもそのまま次の単語に進みます</li>
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-semibold text-foreground mb-2">スコア計算</h4>
                    <div className="bg-muted/50 rounded-lg p-3 space-y-1">
                      <div className="flex justify-between">
                        <span>WPM</span>
                        <span className="text-muted-foreground">1分あたりの単語数</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Accuracy</span>
                        <span className="text-muted-foreground">正確さ（%）</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold text-foreground mb-2">勝利条件</h4>
                    <p className="text-muted-foreground">
                      正しく打てた単語が多い方が勝利！同じ数なら、先に打ち終えた方の勝ちです。
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Room code input screen
  if (lobbyMode === 'join' && gameStatus === 'disconnected') {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4">
        <div className="w-full max-w-md space-y-6">
          <button
            onClick={handleBack}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            戻る
          </button>

          <div className="text-center">
            <h2 className="text-2xl font-semibold text-foreground mb-2">部屋に参加</h2>
            <p className="text-muted-foreground">ルームコードを入力してください</p>
          </div>

          <div className="space-y-4">
            <input
              type="text"
              value={roomCodeInput}
              onChange={(e) => setRoomCodeInput(e.target.value.toUpperCase().slice(0, 6))}
              placeholder="XXXXXX"
              aria-label="ルームコード（6文字）"
              autoCapitalize="characters"
              autoComplete="off"
              className="w-full px-4 py-4 bg-card border border-border rounded-lg text-foreground text-center text-2xl tracking-widest font-mono placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              maxLength={6}
            />

            <button
              onClick={handleJoinRoom}
              disabled={roomCodeInput.length !== 6}
              className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              参加する
            </button>
          </div>

          {error && (
            <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive text-sm">
              {error}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Connecting / Matchmaking / Creating room
  if (
    gameStatus === 'connecting' ||
    (lobbyMode === 'quickmatch' && gameStatus === 'waiting' && players.length < 2) ||
    (lobbyMode === 'create' && gameStatus === 'disconnected' && !error)
  ) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4">
        <div className="w-full max-w-md space-y-6 text-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto" />
          <div>
            <h2 className="text-2xl font-semibold text-foreground mb-2">
              {lobbyMode === 'quickmatch' ? '対戦相手を探しています...' : '接続中...'}
            </h2>
            <p className="text-muted-foreground">しばらくお待ちください</p>
          </div>

          {lobbyMode === 'quickmatch' && <CpuOffer onPick={handlePlayCpu} />}

          <button
            onClick={handleBack}
            className="px-6 py-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            キャンセル
          </button>
        </div>
      </div>
    );
  }

  // Waiting room
  if (gameStatus === 'waiting') {
    const otherPlayer = players.find((p) => p.id !== myPlayerId);

    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4">
        <div className="w-full max-w-md space-y-6">
          <button
            onClick={handleBack}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            退出
          </button>

          <div className="text-center">
            <h2 className="text-2xl font-semibold text-foreground mb-2">対戦部屋</h2>
            {isShareableRoomCode(roomCode) && (
              <div className="space-y-2">
                <p className="text-muted-foreground text-sm">ルームコードを共有してください</p>
                <div className="flex items-center justify-center gap-2">
                  <span className="text-3xl font-mono font-semibold text-primary tracking-widest">
                    {roomCode}
                  </span>
                  <button
                    onClick={handleCopyCode}
                    className="p-2 hover:bg-muted rounded-lg transition-colors"
                    title="コピー"
                  >
                    {copied ? (
                      <Check className="w-5 h-5 text-ok" />
                    ) : (
                      <Copy className="w-5 h-5 text-muted-foreground" />
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Game settings display */}
          <div className="bg-muted/30 rounded-lg p-3 text-center text-sm">
            <span className="text-muted-foreground">
              {settings.wordCount}単語 / {settings.language === 'ja' ? '日本語' : '英語'} /
              {settings.difficulty === 'easy' ? '簡単' : settings.difficulty === 'medium' ? '普通' : '難しい'}
            </span>
          </div>

          {/* Player list */}
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-muted-foreground">プレイヤー ({players.length}/2)</h3>

            <div className="space-y-2">
              {/* Self */}
              <div className={`flex items-center justify-between p-3 rounded-lg border ${isReady ? 'bg-ok/10 border-ok/40' : 'bg-card border-border'}`}>
                <div className="flex items-center gap-3">
                  {isReady ? (
                    <UserCheck className="w-5 h-5 text-ok" />
                  ) : (
                    <User className="w-5 h-5 text-muted-foreground" aria-hidden="true" />
                  )}
                  <span className="font-medium">{nickname} (あなた)</span>
                </div>
                <span className={`text-sm ${isReady ? 'text-ok' : 'text-muted-foreground'}`}>
                  {isReady ? '準備完了' : '待機中'}
                </span>
              </div>

              {/* Opponent */}
              {otherPlayer ? (
                <div className={`flex items-center justify-between p-3 rounded-lg border ${otherPlayer.isReady ? 'bg-ok/10 border-ok/40' : 'bg-card border-border'}`}>
                  <div className="flex items-center gap-3">
                    {otherPlayer.isReady ? (
                      <UserCheck className="w-5 h-5 text-ok" />
                    ) : (
                      <User className="w-5 h-5 text-muted-foreground" aria-hidden="true" />
                    )}
                    <span className="font-medium">{otherPlayer.nickname}</span>
                  </div>
                  <span className={`text-sm ${otherPlayer.isReady ? 'text-ok' : 'text-muted-foreground'}`}>
                    {otherPlayer.isReady ? '準備完了' : '待機中'}
                  </span>
                </div>
              ) : (
                <div className="flex items-center justify-center p-3 rounded-lg border border-dashed border-border bg-card/50">
                  <span className="text-muted-foreground">対戦相手を待っています...</span>
                </div>
              )}
            </div>
          </div>

          {/* Ready button */}
          <button
            onClick={handleToggleReady}
            disabled={players.length < 2}
            className={`w-full flex items-center justify-center gap-2 px-6 py-4 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
              isReady
                ? 'bg-muted text-foreground hover:bg-muted/80'
                : 'bg-ok text-background hover:bg-ok/90'
            }`}
          >
            {isReady ? <X className="w-5 h-5" aria-hidden="true" /> : <Play className="w-5 h-5" aria-hidden="true" />}
            {isReady ? 'キャンセル' : '準備完了'}
          </button>

          {players.length === 2 && !isReady && (
            <p className="text-center text-sm text-muted-foreground">
              両プレイヤーが準備完了するとゲームが始まります
            </p>
          )}

          {error && (
            <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive text-sm">
              {error}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Countdown
  if (gameStatus === 'countdown' && countdown !== null) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4">
        <div className="text-center">
          <div className="text-9xl font-semibold text-primary ">
            {countdown > 0 ? countdown : 'GO!'}
          </div>
          <p className="text-muted-foreground mt-4">ゲーム開始まで...</p>
        </div>
      </div>
    );
  }

  // Playing - Battle screen
  if (gameStatus === 'playing' || lobbyMode === 'playing') {
    return (
      <TypingBattle
        nickname={players.find((p) => p.id === myPlayerId)?.nickname ?? nickname}
        seed={gameSeed}
        settings={gameSettings}
        opponentProgress={opponentProgress}
        opponentNickname={players.find((p) => p.id !== myPlayerId)?.nickname}
        opponentInput={opponentInput}
        winner={winner}
        myPlayerId={myPlayerId}
        onInputUpdate={sendInputUpdate}
        onWordComplete={sendWordComplete}
        onGameFinished={sendGameFinished}
        onLeave={handleBack}
        onRematch={handleRematch}
        results={finalResults}
      />
    );
  }

  // Game finished
  if (gameStatus === 'finished' && winner) {
    const isWinner = winner.id === myPlayerId;
    const myResult = finalResults.find((r) => r.id === myPlayerId);
    const opponentResult = finalResults.find((r) => r.id !== myPlayerId);

    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4">
        <div className="w-full max-w-md space-y-6 text-center">
          <div className={`text-6xl ${isWinner ? 'text-accent' : 'text-muted-foreground'}`}>
            {isWinner ? '🏆' : '😢'}
          </div>
          <div>
            <h2 className={`text-3xl font-semibold mb-2 ${isWinner ? 'text-accent' : 'text-foreground'}`}>
              {isWinner ? 'WIN!' : 'LOSE...'}
            </h2>
            <p className="text-muted-foreground">
              勝者: {winner.nickname}
            </p>
          </div>

          {/* Results */}
          {myResult && opponentResult && (
            <div className="space-y-3">
              <div className="bg-card border border-border rounded-lg p-4">
                <h3 className="font-medium mb-2">結果</h3>
                <div className="grid grid-cols-3 gap-2 text-sm">
                  <div></div>
                  <div className="text-center font-medium">WPM</div>
                  <div className="text-center font-medium">精度</div>

                  <div className="text-left">{myResult.nickname}</div>
                  <div className="text-center text-primary font-semibold">{myResult.wpm}</div>
                  <div className="text-center">{myResult.accuracy}%</div>

                  <div className="text-left text-muted-foreground">{opponentResult.nickname}</div>
                  <div className="text-center text-muted-foreground">{opponentResult.wpm}</div>
                  <div className="text-center text-muted-foreground">{opponentResult.accuracy}%</div>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-3">
            <button
              onClick={() => {
                setIsReady(false);
                setReady(false);
                setOpponentProgress(null);
                setGameSeed(0);
                setFinalResults([]);
                setLobbyMode('menu');
              }}
              className="w-full px-6 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90"
            >
              もう一度
            </button>
            <button
              onClick={handleBack}
              className="w-full px-6 py-3 bg-card border border-border rounded-lg font-medium hover:bg-muted"
            >
              ロビーに戻る
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Default - error display
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      <div className="text-center space-y-4">
        <p className="text-destructive">{error || '予期しないエラーが発生しました'}</p>
        <button
          onClick={handleBack}
          className="px-6 py-2 bg-card border border-border rounded-lg hover:bg-muted"
        >
          戻る
        </button>
      </div>
    </div>
  );
}
