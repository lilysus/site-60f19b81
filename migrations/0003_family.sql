-- Family viewing: an invitation token turns into a read-only link once the
-- invited person signs in and accepts it.
CREATE TABLE IF NOT EXISTS family_links (
  id TEXT PRIMARY KEY,
  owner_account_id TEXT NOT NULL,
  member_email TEXT NOT NULL,
  member_account_id TEXT,
  role TEXT NOT NULL,
  status TEXT NOT NULL,
  token TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_family_owner ON family_links (owner_account_id);
CREATE INDEX IF NOT EXISTS idx_family_token ON family_links (token);
