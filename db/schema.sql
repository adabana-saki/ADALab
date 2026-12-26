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
