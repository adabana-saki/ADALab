-- Tetris Leaderboard Schema
-- Run: npx wrangler d1 execute adalab_db --file=./db/schema.sql

CREATE TABLE IF NOT EXISTS tetris_leaderboard (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nickname TEXT NOT NULL,
  score INTEGER NOT NULL,
  lines INTEGER NOT NULL,
  level INTEGER NOT NULL,
  date TEXT NOT NULL,
  mode TEXT NOT NULL CHECK(mode IN ('endless', 'sprint', 'timeAttack')),
  time INTEGER,
  device_id TEXT,
  user_id INTEGER,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Index for faster score lookups
CREATE INDEX IF NOT EXISTS idx_leaderboard_score ON tetris_leaderboard(score DESC);
CREATE INDEX IF NOT EXISTS idx_leaderboard_mode_score ON tetris_leaderboard(mode, score DESC);
-- Index for device_id + mode (1 user = 1 record system)
CREATE INDEX IF NOT EXISTS idx_leaderboard_device_mode ON tetris_leaderboard(device_id, mode);
-- Index for user_id + mode
CREATE INDEX IF NOT EXISTS idx_leaderboard_user_mode ON tetris_leaderboard(user_id, mode);

-- 2048 Leaderboard Schema
CREATE TABLE IF NOT EXISTS game_2048_leaderboard (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nickname TEXT NOT NULL,
  score INTEGER NOT NULL,
  max_tile INTEGER NOT NULL,
  moves INTEGER NOT NULL,
  date TEXT NOT NULL,
  device_id TEXT,
  user_id INTEGER,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Index for 2048 leaderboard
CREATE INDEX IF NOT EXISTS idx_2048_leaderboard_score ON game_2048_leaderboard(score DESC);
CREATE INDEX IF NOT EXISTS idx_2048_leaderboard_device ON game_2048_leaderboard(device_id);
CREATE INDEX IF NOT EXISTS idx_2048_leaderboard_user ON game_2048_leaderboard(user_id);

-- Users Table (for Firebase auth sync)
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  firebase_uid TEXT UNIQUE NOT NULL,
  email TEXT,
  display_name TEXT,
  photo_url TEXT,
  nickname TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Index for users
CREATE INDEX IF NOT EXISTS idx_users_firebase_uid ON users(firebase_uid);

-- Snake Leaderboard Schema
CREATE TABLE IF NOT EXISTS snake_leaderboard (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nickname TEXT NOT NULL,
  score INTEGER NOT NULL,
  length INTEGER NOT NULL,
  time_survived REAL,
  date TEXT NOT NULL,
  device_id TEXT,
  user_id INTEGER,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Index for Snake leaderboard
CREATE INDEX IF NOT EXISTS idx_snake_leaderboard_score ON snake_leaderboard(score DESC);
CREATE INDEX IF NOT EXISTS idx_snake_leaderboard_device ON snake_leaderboard(device_id);
CREATE INDEX IF NOT EXISTS idx_snake_leaderboard_user ON snake_leaderboard(user_id);

-- Typing Leaderboard Schema
CREATE TABLE IF NOT EXISTS typing_leaderboard (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nickname TEXT NOT NULL,
  wpm INTEGER NOT NULL,
  accuracy REAL NOT NULL,
  mode TEXT NOT NULL CHECK(mode IN ('time', 'sudden_death', 'word_count')),
  language TEXT NOT NULL CHECK(language IN ('en', 'ja', 'mixed')),
  words_typed INTEGER NOT NULL,
  time_seconds REAL,
  date TEXT NOT NULL,
  device_id TEXT,
  user_id INTEGER,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Index for Typing leaderboard
CREATE INDEX IF NOT EXISTS idx_typing_leaderboard_wpm ON typing_leaderboard(wpm DESC);
CREATE INDEX IF NOT EXISTS idx_typing_leaderboard_mode_lang ON typing_leaderboard(mode, language, wpm DESC);
CREATE INDEX IF NOT EXISTS idx_typing_leaderboard_device ON typing_leaderboard(device_id);
CREATE INDEX IF NOT EXISTS idx_typing_leaderboard_user ON typing_leaderboard(user_id);

-- 新しいゲーム（2048テトリス・タイピングテトリスなど）の共通ランキング
-- game ごとに 1 人（ログインならユーザー、なければ端末）1 記録。detail は表示用の小さな JSON
CREATE TABLE IF NOT EXISTS game_arcade_leaderboard (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  game TEXT NOT NULL,
  nickname TEXT NOT NULL,
  score INTEGER NOT NULL,
  detail TEXT,
  date TEXT NOT NULL,
  device_id TEXT,
  user_id INTEGER,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_arcade_leaderboard_game_score ON game_arcade_leaderboard(game, score DESC);
CREATE INDEX IF NOT EXISTS idx_arcade_leaderboard_game_device ON game_arcade_leaderboard(game, device_id);
CREATE INDEX IF NOT EXISTS idx_arcade_leaderboard_game_user ON game_arcade_leaderboard(game, user_id);

-- お問い合わせの控え（workers/contact が書く。180日で消す）
CREATE TABLE IF NOT EXISTS contact_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  type TEXT NOT NULL,
  message TEXT NOT NULL,
  notified INTEGER NOT NULL DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_contact_created ON contact_messages(created_at);

-- 遊ばれた回数（日本時間の日付とゲームごとの件数だけ。だれが遊んだかは持たない）
CREATE TABLE IF NOT EXISTS play_count (
  day TEXT NOT NULL,
  game TEXT NOT NULL,
  plays INTEGER NOT NULL,
  people INTEGER NOT NULL,
  PRIMARY KEY (day, game)
) WITHOUT ROWID;

-- テトリスとタイピングの記録（2026-12-28〜）
-- 前の表（tetris_leaderboard / typing_leaderboard）は、作ったときの CHECK 制約で
-- タイムアタックや難易度つきの記録を入れられない。SQLite は制約だけを外せないので、新しい表に移した。
-- 入れてよい mode は functions/api/games/*/leaderboard.ts で調べる。前の表は控えとして残し、読み書きしない
CREATE TABLE IF NOT EXISTS tetris_scores (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nickname TEXT NOT NULL,
  score INTEGER NOT NULL,
  lines INTEGER NOT NULL,
  level INTEGER NOT NULL,
  date TEXT NOT NULL,
  mode TEXT NOT NULL,
  time INTEGER,
  device_id TEXT,
  user_id INTEGER,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_tetris_scores_mode_score ON tetris_scores(mode, score DESC);
CREATE INDEX IF NOT EXISTS idx_tetris_scores_device ON tetris_scores(device_id, mode);
CREATE INDEX IF NOT EXISTS idx_tetris_scores_user ON tetris_scores(user_id, mode);

CREATE TABLE IF NOT EXISTS typing_scores (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nickname TEXT NOT NULL,
  wpm INTEGER NOT NULL,
  accuracy REAL NOT NULL,
  mode TEXT NOT NULL,
  language TEXT NOT NULL,
  words_typed INTEGER NOT NULL,
  time_seconds REAL,
  date TEXT NOT NULL,
  device_id TEXT,
  user_id INTEGER,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_typing_scores_mode_lang ON typing_scores(mode, language, wpm DESC);
CREATE INDEX IF NOT EXISTS idx_typing_scores_device ON typing_scores(device_id);
CREATE INDEX IF NOT EXISTS idx_typing_scores_user ON typing_scores(user_id);

-- 前の記録を写す。このファイルは db/ を変えるたびに流れるので、新しい表が空のときだけ
INSERT INTO tetris_scores (id, nickname, score, lines, level, date, mode, time, device_id, user_id, created_at)
SELECT id, nickname, score, lines, level, date, mode, time, device_id, user_id, created_at
FROM tetris_leaderboard WHERE NOT EXISTS (SELECT 1 FROM tetris_scores);
INSERT INTO typing_scores (id, nickname, wpm, accuracy, mode, language, words_typed, time_seconds, date, device_id, user_id, created_at)
SELECT id, nickname, wpm, accuracy, mode, language, words_typed, time_seconds, date, device_id, user_id, created_at
FROM typing_leaderboard WHERE NOT EXISTS (SELECT 1 FROM typing_scores);
