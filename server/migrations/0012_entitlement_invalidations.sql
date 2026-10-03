-- When a RevenueCat webhook last invalidated each purchases id (audit of 3 October 2026). A read of
-- RevenueCat that started before that moment must not put its (older) answer back in the cache: a
-- refund landing during the read would otherwise stay cached for up to an hour. Ids only; rows older
-- than two hours are deleted by the daily cleanup (the cache lives at most one hour).
CREATE TABLE IF NOT EXISTS entitlement_invalidations (
  app_user_id TEXT PRIMARY KEY,
  invalidated_at INTEGER NOT NULL
);
