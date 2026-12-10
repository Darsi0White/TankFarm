ALTER TABLE users ADD COLUMN tank_nickname TEXT;
ALTER TABLE users ADD COLUMN tank_nickname_key TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_tank_nickname_key ON users(tank_nickname_key) WHERE tank_nickname_key IS NOT NULL;
