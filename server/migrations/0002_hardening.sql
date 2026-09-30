-- Hardening: idempotent AI requests with token telemetry, and a RevenueCat cache with explicit expiry.

-- One row per analyze-photo request (key = usage key + Idempotency-Key, or a server-generated key).
-- Stores the nutrition result and token counts, never the photo. Deleted after 2 days by the cron.
CREATE TABLE IF NOT EXISTS ai_requests (
  usage_key TEXT NOT NULL,
  idem_key TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending', 'done', 'failed')),
  response TEXT,
  model TEXT,
  input_tokens INTEGER,
  output_tokens INTEGER,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (usage_key, idem_key)
);

CREATE INDEX IF NOT EXISTS idx_ai_requests_created_at ON ai_requests (created_at);

-- The RevenueCat cache is only a cache: recreate it with the canonical id and an explicit expiry.
-- Positive results (plus/coach) live up to 1 hour (never past the entitlement's expiry);
-- negative results live 60 seconds.
DROP TABLE IF EXISTS entitlement_cache;

CREATE TABLE entitlement_cache (
  app_user_id TEXT PRIMARY KEY,
  tier TEXT NOT NULL,
  canonical_id TEXT,
  checked_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
