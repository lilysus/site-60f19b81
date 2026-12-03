-- The site's own funnel: page views from the browser, purchase and refund
-- written by the payment webhook alone.
CREATE TABLE IF NOT EXISTS shipsite_events (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  props TEXT,
  visit TEXT,
  occurred_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_shipsite_events_time ON shipsite_events (occurred_at);

-- One row per checkout, so a second device signed in as the same account reads
-- the same plan, and a refund ends it.
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL,
  provider_customer_id TEXT,
  provider_order_id TEXT UNIQUE,
  tier TEXT NOT NULL,
  amount_usd REAL NOT NULL,
  status TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_orders_account ON orders (account_id);
