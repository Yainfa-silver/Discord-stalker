const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'data.db'));

db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    user_id TEXT PRIMARY KEY,
    username TEXT NOT NULL,
    total_minutes INTEGER DEFAULT 0,
    points INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS voice_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    guild_id TEXT NOT NULL,
    channel_id TEXT NOT NULL,
    joined_at TEXT NOT NULL,
    left_at TEXT,
    duration_minutes INTEGER DEFAULT 0,
    FOREIGN KEY (user_id) REFERENCES users(user_id)
  );
`);

const stmts = {
  upsertUser: db.prepare(`
    INSERT INTO users (user_id, username, total_minutes, points)
    VALUES (?, ?, 0, 0)
    ON CONFLICT(user_id) DO UPDATE SET username = excluded.username
  `),

  addMinutes: db.prepare(`
    UPDATE users SET total_minutes = total_minutes + ?, points = points + ? WHERE user_id = ?
  `),

  getPoints: db.prepare(`SELECT total_minutes, points FROM users WHERE user_id = ?`),

  getLeaderboard: db.prepare(`SELECT user_id, username, total_minutes, points FROM users ORDER BY points DESC LIMIT ?`),

  startSession: db.prepare(`
    INSERT INTO voice_sessions (user_id, guild_id, channel_id, joined_at)
    VALUES (?, ?, ?, ?)
  `),

  endSession: db.prepare(`
    UPDATE voice_sessions SET left_at = ?, duration_minutes = ? WHERE id = ?
  `),

  getActiveSession: db.prepare(`
    SELECT id FROM voice_sessions WHERE user_id = ? AND guild_id = ? AND left_at IS NULL
  `),

  getUserAll: db.prepare(`SELECT user_id, username, total_minutes, points FROM users ORDER BY total_minutes DESC`),
};

module.exports = { db, stmts };
