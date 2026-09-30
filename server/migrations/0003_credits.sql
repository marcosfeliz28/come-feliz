-- AI photo credits.

-- Credit ledger per user (usage_key = "rc:<RevenueCat original_app_user_id>").
-- granted: total credits from purchases (computed from RevenueCat); used: credits consumed.
-- Kept as long as the purchases exist: without it we could not know how many credits are left.
CREATE TABLE IF NOT EXISTS photo_credits (
  usage_key TEXT PRIMARY KEY,
  granted INTEGER NOT NULL,
  used INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER
);

-- RevenueCat cache (only a cache: safe to recreate). Now also stores the credits granted by the
-- purchases and the end of stacked Coach months. `tier` is the entitlement tier; the effective
-- tier is recomputed on read (Coach months can end while the row is cached).
DROP TABLE IF EXISTS entitlement_cache;

CREATE TABLE entitlement_cache (
  app_user_id TEXT PRIMARY KEY,
  tier TEXT NOT NULL,
  canonical_id TEXT,
  granted INTEGER NOT NULL DEFAULT 0,
  coach_until INTEGER,
  checked_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
