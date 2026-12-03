-- The account's medication schedule and its dose log.
CREATE TABLE IF NOT EXISTS schedules (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL,
  name TEXT NOT NULL,
  dose TEXT NOT NULL,
  times TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_schedules_account ON schedules (account_id);

CREATE TABLE IF NOT EXISTS dose_logs (
  dose_id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL,
  status TEXT NOT NULL,
  note TEXT,
  taken_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_dose_logs_account_time ON dose_logs (account_id, taken_at);
