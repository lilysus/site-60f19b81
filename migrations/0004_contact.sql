-- The contact form's inbox, read by the owner's Studio, plus the per-visitor
-- rate limit that keeps the form from being flooded.
CREATE TABLE IF NOT EXISTS shipsite_contact_messages (
  id TEXT PRIMARY KEY,
  path TEXT,
  payload TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS contact_rate (
  ip TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_contact_rate ON contact_rate (ip, created_at);
