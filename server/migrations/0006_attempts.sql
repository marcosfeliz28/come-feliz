-- Durable, owner-checked analyze-photo attempts (N1–N3), one telemetry row per Claude call, and
-- idempotent RevenueCat webhook events.

-- ai_requests is rebuilt (SQLite cannot change a CHECK constraint in place). Each row is one
-- (usage key, Idempotency-Key) and records, in the same D1 batch that takes them, exactly which units
-- its attempt holds, so a compensation never depends on the Worker's memory:
--   attempt_id       owner/generation token of the attempt (random); every transition checks it.
--                    The default only fills rows written by the previous Worker version while the new
--                    one is being deployed.
--   status           pending → reserved → calling → done, or failed / ambiguous (terminal).
--   day              Dominican day the attempt/daily/global units were taken on.
--   *_unit           0 none · 1 held (spent if the attempt ends done) · 2 release owed · 3 released.
--                    attempt_unit is never released.
--   pool_key         credit pool the credit came from (kept after a release, for audit).
--   release_pending  1 while a compensation is owed; the reconciliation cron retries it.
--   error_status/error_body  terminal error replayed for the same key (failed / ambiguous).
-- Stores the nutrition result and token counts, never the photo. Deleted 2–3 days after creation by
-- the daily cron, except rows still open or owing a compensation.
CREATE TABLE ai_requests_v6 (
  usage_key TEXT NOT NULL,
  idem_key TEXT NOT NULL,
  attempt_id TEXT NOT NULL DEFAULT (lower(hex(randomblob(16)))),
  status TEXT NOT NULL CHECK (status IN ('pending', 'reserved', 'calling', 'done', 'failed', 'ambiguous')),
  day TEXT NOT NULL DEFAULT '',
  attempt_unit INTEGER NOT NULL DEFAULT 0 CHECK (attempt_unit IN (-1, 0, 1)),
  daily_unit INTEGER NOT NULL DEFAULT 0 CHECK (daily_unit IN (-1, 0, 1, 2, 3)),
  global_unit INTEGER NOT NULL DEFAULT 0 CHECK (global_unit IN (-1, 0, 1, 2, 3)),
  credit_unit INTEGER NOT NULL DEFAULT 0 CHECK (credit_unit IN (-1, 0, 1, 2, 3)),
  pool_key TEXT,
  release_pending INTEGER NOT NULL DEFAULT 0 CHECK (release_pending IN (0, 1)),
  response TEXT,
  error_status INTEGER,
  error_body TEXT,
  model TEXT,
  input_tokens INTEGER,
  output_tokens INTEGER,
  outcome TEXT,
  call_started_at INTEGER,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (usage_key, idem_key)
);

-- Existing rows keep their result. Their units were not tracked: a done row with a pool is marked as
-- holding its (spent) credit; nothing else is owed.
INSERT INTO ai_requests_v6 (usage_key, idem_key, status, response, model, input_tokens, output_tokens, outcome,
                            pool_key, credit_unit, created_at, updated_at)
SELECT usage_key, idem_key, status, response, model, input_tokens, output_tokens, outcome, pool_key,
       CASE WHEN status = 'done' AND pool_key IS NOT NULL THEN 1 ELSE 0 END, created_at, updated_at
FROM ai_requests;

DROP TABLE ai_requests;
ALTER TABLE ai_requests_v6 RENAME TO ai_requests;

CREATE INDEX IF NOT EXISTS idx_ai_requests_created_at ON ai_requests (created_at);
-- Reconciliation: stale open attempts and owed compensations.
CREATE INDEX IF NOT EXISTS idx_ai_requests_open ON ai_requests (status, updated_at);
CREATE INDEX IF NOT EXISTS idx_ai_requests_release ON ai_requests (release_pending) WHERE release_pending = 1;

-- One row per external Claude call (an attempt makes at most one). No identity: the attempt id links to
-- ai_requests only while that row exists. Never the photo or the prompt.
--   outcome: NULL while the call runs, then 'ok', 'ai_error:<detail>', 'internal_error' or 'lost'
--   (the Worker never recorded how it ended). cost_micro_usd: estimate from src/ai/pricing.ts
--   (NULL for unknown models or missing usage). Deleted after 90 days by the daily cron.
CREATE TABLE IF NOT EXISTS ai_calls (
  attempt_id TEXT PRIMARY KEY,
  model TEXT,
  outcome TEXT,
  stop_reason TEXT,
  input_tokens INTEGER,
  output_tokens INTEGER,
  cost_micro_usd INTEGER,
  started_at INTEGER NOT NULL,
  finished_at INTEGER
);

CREATE INDEX IF NOT EXISTS idx_ai_calls_started_at ON ai_calls (started_at);

-- RevenueCat webhook events already processed (POST /v1/webhooks/revenuecat), by event id only.
-- Deleted after 30 days by the daily cron (RevenueCat retries a failed delivery for a few hours).
CREATE TABLE IF NOT EXISTS revenuecat_events (
  event_id TEXT PRIMARY KEY,
  received_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_revenuecat_events_received_at ON revenuecat_events (received_at);

-- The webhook invalidates cached lookups by canonical id too.
CREATE INDEX IF NOT EXISTS idx_entitlement_cache_canonical ON entitlement_cache (canonical_id);
