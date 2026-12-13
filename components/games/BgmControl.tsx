'use client';

import { useState, useEffect, useCallback } from 'react';
import { Music, Volume2, VolumeX, ChevronDown, Zap } from 'lucide-react';
import { getSoundEngine, GAME_BGM_TRACKS, BgmTrack } from '@/lib/sound-engine';

interface BgmControlProps {
  game: 'snake' | '2048' | 'typing' | 'minesweeper' | 'othello';
  isPlaying: boolean;
  className?: string;
}

export function BgmControl({ game, isPlaying, className = '' }: BgmControlProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentTrack, setCurrentTrack] = useState<string>('none');
  const [bgmVolume, setBgmVolume] = useState(0.5);
  const [isBgmPlaying, setIsBgmPlaying] = useState(false);

  // 効果音設定
  const [seEnabled, setSeEnabled] = useState(true);
  const [seVolume, setSeVolume] = useState(0.5);

  const soundEngine = getSoundEngine();
  const tracks: BgmTrack[] = GAME_BGM_TRACKS[game] || [];

  // 初期化
  useEffect(() => {
    const savedTrack = soundEngine.getBgmTrack(game);
    setCurrentTrack(savedTrack);
    setBgmVolume(soundEngine.getBgmVolume());
    setSeEnabled(soundEngine.isEnabled());
    setSeVolume(soundEngine.getVolume());
  }, [game, soundEngine]);

  // ゲーム状態に応じたBGM制御
  useEffect(() => {
    if (isPlaying && currentTrack !== 'none') {
      soundEngine.startBgm(game, currentTrack);
      setIsBgmPlaying(true);
    } else {
      soundEngine.stopBgm();
      setIsBgmPlaying(false);
    }

    return () => {
      soundEngine.stopBgm();
    };
  }, [isPlaying, currentTrack, game, soundEngine]);

  const handleTrackChange = useCallback(
    (trackId: string) => {
      setCurrentTrack(trackId);
      soundEngine.setBgmTrack(game, trackId);
      setIsOpen(false);

      if (isPlaying && trackId !== 'none') {
        soundEngine.startBgm(game, trackId);
        setIsBgmPlaying(true);
      } else if (trackId === 'none') {
        soundEngine.stopBgm();
        setIsBgmPlaying(false);
      }
    },
    [game, isPlaying, soundEngine]
  );

  const handleBgmVolumeChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const newVolume = parseFloat(e.target.value);
      setBgmVolume(newVolume);
      soundEngine.setBgmVolume(newVolume);
    },
    [soundEngine]
  );

  // 効果音ON/OFF
  const handleSeToggle = useCallback(() => {
    const newEnabled = !seEnabled;
    setSeEnabled(newEnabled);
    soundEngine.setEnabled(newEnabled);
    // テスト音を鳴らす
    if (newEnabled) {
      soundEngine.click();
    }
  }, [seEnabled, soundEngine]);

  // 効果音音量
  const handleSeVolumeChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const newVolume = parseFloat(e.target.value);
      setSeVolume(newVolume);
      soundEngine.setVolume(newVolume);
    },
    [soundEngine]
  );

  const currentTrackLabel = tracks.find((t) => t.id === currentTrack)?.label || 'OFF';

  return (
    <div className={`relative ${className}`}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`
          flex items-center gap-2 px-3 py-2 rounded-lg
          border transition-all duration-200
          ${
            isBgmPlaying
              ? 'bg-surface-2 border-border text-muted-foreground'
              : 'bg-surface-2 border-border text-muted-foreground hover:text-muted-foreground'
          }
        `}
        title="サウンド設定"
      >
        <Music className={`w-4 h-4 ${isBgmPlaying ? '' : ''}`} />
        <span className="text-sm hidden sm:inline">{currentTrackLabel}</span>
        <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 mt-2 w-72 bg-surface-2 border border-border rounded-lg z-50 overflow-hidden">
            {/* 効果音設定 */}
            <div className="p-3 border-b border-border">
              <div className="flex items-center gap-2 mb-2">
                <Zap className="w-4 h-4 text-accent" />
                <span className="text-sm text-muted-foreground">効果音</span>
                <button
                  onClick={handleSeToggle}
                  className={`ml-auto px-2 py-0.5 rounded text-xs font-medium transition-colors ${
                    seEnabled
                      ? 'bg-ok/10 text-ok'
                      : 'bg-surface-2 text-muted-foreground'
                  }`}
                >
                  {seEnabled ? 'ON' : 'OFF'}
                </button>
              </div>
              <div className="flex items-center gap-2">
                <VolumeX className="w-3 h-3 text-muted-foreground" />
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={seVolume}
                  onChange={handleSeVolumeChange}
                  disabled={!seEnabled}
                  className="flex-1 h-2 bg-surface-2 rounded-lg appearance-none cursor-pointer accent-yellow-500 disabled:opacity-50"
                />
                <Volume2 className="w-3 h-3 text-muted-foreground" />
                <span className="text-xs text-muted-foreground w-8">{Math.round(seVolume * 100)}%</span>
              </div>
            </div>

            {/* BGM音量 */}
            <div className="p-3 border-b border-border">
              <div className="flex items-center gap-2 mb-2">
                <Music className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">BGM音量</span>
                <span className="text-xs text-muted-foreground ml-auto">{Math.round(bgmVolume * 100)}%</span>
              </div>
              <div className="flex items-center gap-2">
                <VolumeX className="w-3 h-3 text-muted-foreground" />
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={bgmVolume}
                  onChange={handleBgmVolumeChange}
                  className="flex-1 h-2 bg-surface-2 rounded-lg appearance-none cursor-pointer accent-purple-500"
                />
                <Volume2 className="w-3 h-3 text-muted-foreground" />
              </div>
            </div>

            {/* BGMトラック選択 */}
            <div className="p-2">
              <p className="text-xs text-muted-foreground px-2 mb-1">BGMトラック</p>
              {tracks.map((track) => (
                <button
                  key={track.id}
                  onClick={() => handleTrackChange(track.id)}
                  className={`
                    w-full text-left px-3 py-2 rounded-md text-sm transition-colors
                    ${
                      currentTrack === track.id
                        ? 'bg-surface-2 text-muted-foreground'
                        : 'text-muted-foreground hover:bg-surface-2'
                    }
                  `}
                >
                  {track.label}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
