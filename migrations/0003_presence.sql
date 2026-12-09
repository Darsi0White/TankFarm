-- Presence is per account, not per open browser tab.
-- A user is counted online for two minutes after the last authenticated heartbeat.
CREATE TABLE IF NOT EXISTS presence (
  user_id TEXT PRIMARY KEY NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  last_seen_ms INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_presence_recent ON presence(last_seen_ms);
