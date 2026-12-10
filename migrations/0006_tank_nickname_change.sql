-- Each account may change its bound tank nickname once.
ALTER TABLE users ADD COLUMN tank_nickname_changes INTEGER NOT NULL DEFAULT 0 CHECK (tank_nickname_changes BETWEEN 0 AND 1);
