-- Credits per store purchase instead of per RevenueCat user, so restoring purchases on a new install
-- (new anonymous RevenueCat id) or using an alias never grants the same credits twice.

-- Replaced by credit_pools (never deployed).
DROP TABLE IF EXISTS photo_credits;

-- One pool per purchase: pool_key = "<store>:<store_transaction_id>" (fallback "rc:<RevenueCat id>").
-- granted is fixed when the pool is created; used counts credits consumed from it.
-- product_id: comefeliz_plus / comefeliz_coach (included credits), comefeliz_fotos_100, comefeliz_coach_1m.
CREATE TABLE IF NOT EXISTS credit_pools (
  pool_key TEXT PRIMARY KEY,
  product_id TEXT NOT NULL,
  granted INTEGER NOT NULL,
  used INTEGER NOT NULL DEFAULT 0,
  purchased_at INTEGER,
  updated_at INTEGER
);

-- RevenueCat cache (only a cache: safe to recreate). `pools` is the JSON list of the user's current
-- pools: [{ "key", "product", "granted", "purchasedAt" }].
DROP TABLE IF EXISTS entitlement_cache;

CREATE TABLE entitlement_cache (
  app_user_id TEXT PRIMARY KEY,
  tier TEXT NOT NULL,
  canonical_id TEXT,
  pools TEXT NOT NULL DEFAULT '[]',
  coach_until INTEGER,
  checked_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);

-- Which pool a request took its credit from (so a non-billable failure gives back that exact credit).
ALTER TABLE ai_requests ADD COLUMN pool_key TEXT;
