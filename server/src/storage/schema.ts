/**
 * Relational schema of the Terikhi database (SQLite).
 * Run on every start: CREATE ... IF NOT EXISTS leaves existing data untouched.
 */
export const SCHEMA = `
CREATE TABLE IF NOT EXISTS governorates (
  id     TEXT PRIMARY KEY,
  name   TEXT NOT NULL,
  region TEXT NOT NULL CHECK (region IN ('Nord', 'Centre', 'Sud'))
);

CREATE TABLE IF NOT EXISTS governorate_views (
  governorate_id TEXT    PRIMARY KEY REFERENCES governorates (id) ON DELETE CASCADE,
  views          INTEGER NOT NULL DEFAULT 0 CHECK (views >= 0)
);

CREATE TABLE IF NOT EXISTS puzzle_scores (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT    NOT NULL CHECK (length(name) BETWEEN 1 AND 24),
  mode       TEXT    NOT NULL CHECK (mode IN ('easy', 'expert')),
  time_ms    INTEGER NOT NULL CHECK (time_ms >= 5000),
  moves      INTEGER NOT NULL CHECK (moves >= 24),
  created_at TEXT    NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_puzzle_scores_rank ON puzzle_scores (mode, time_ms, moves);

CREATE TABLE IF NOT EXISTS contact_messages (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT NOT NULL,
  email      TEXT NOT NULL,
  message    TEXT NOT NULL,
  ip         TEXT NOT NULL,
  created_at TEXT NOT NULL
);
`;
