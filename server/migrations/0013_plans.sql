-- Phase B of «Retos y planes» (docs/FASE_B.md): the purchases of challenges and plans read from
-- RevenueCat, the service each one creates, the progress events (marks) sent by the phones and the
-- per-account epoch that stops an old phone from bringing deleted data back. Nothing here is health data
-- from the form or photos (phase C); the marks say which meals, sets and days were done.

-- One row per store transaction ever seen for a challenge or plan. Kept after a deletion (minimal record)
-- so the same transaction never creates a second service.
CREATE TABLE IF NOT EXISTS plan_purchases (
  purchase_key TEXT PRIMARY KEY,          -- "<store>:<store_transaction_id>", or "rc:<RevenueCat id>"
  app_user_id TEXT NOT NULL,              -- the account's RevenueCat app user id that first had it
  product TEXT NOT NULL,                  -- app id: guide_cut, guide_bulk, plan_4, plan_8, plan_12, plan_16
  store TEXT NOT NULL,
  sandbox INTEGER NOT NULL DEFAULT 0,
  purchased_at INTEGER NOT NULL,
  refunded_at INTEGER,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS plan_purchases_by_user ON plan_purchases (app_user_id);

-- One service per purchase: a round of the 21-day challenge or a personalized plan.
CREATE TABLE IF NOT EXISTS plan_services (
  id TEXT PRIMARY KEY,                    -- random, never derived from the purchase
  app_user_id TEXT NOT NULL,
  purchase_key TEXT NOT NULL UNIQUE,
  product TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('guide', 'plan')),
  state TEXT NOT NULL,
  round INTEGER NOT NULL DEFAULT 1,       -- challenges: 1st, 2nd… valid purchase
  template TEXT,                          -- challenges: the meal and routine template
  start_date TEXT,                        -- YYYY-MM-DD: day 1, chosen by the client
  end_date TEXT,                          -- YYYY-MM-DD: last day, pauses included
  pauses_used INTEGER NOT NULL DEFAULT 0,
  pause_days INTEGER NOT NULL DEFAULT 0,
  paused_at INTEGER,
  epoch INTEGER NOT NULL DEFAULT 0,       -- goes up when the service's data is deleted
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS plan_services_by_user ON plan_services (app_user_id);

-- Progress events, applied once each (id from the phone). `seq` is the server's order: the last one wins.
CREATE TABLE IF NOT EXISTS plan_events (
  seq INTEGER PRIMARY KEY AUTOINCREMENT,
  id TEXT NOT NULL UNIQUE,
  service_id TEXT NOT NULL,
  app_user_id TEXT NOT NULL,
  target TEXT NOT NULL,                   -- meal:<day>:<meal>, set:<day>:<exercise>:<set>, day:<day>
  done INTEGER NOT NULL,
  epoch INTEGER NOT NULL,
  client_at INTEGER,
  server_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS plan_events_by_service ON plan_events (service_id);

-- Current state of each mark: the event with the highest `seq`.
CREATE TABLE IF NOT EXISTS plan_marks (
  service_id TEXT NOT NULL,
  target TEXT NOT NULL,
  done INTEGER NOT NULL,
  seq INTEGER NOT NULL,
  PRIMARY KEY (service_id, target)
);

-- Per-account epoch: goes up when the account's plan data is deleted.
CREATE TABLE IF NOT EXISTS plan_accounts (
  app_user_id TEXT PRIMARY KEY,
  epoch INTEGER NOT NULL DEFAULT 0,
  deleted_at INTEGER
);
