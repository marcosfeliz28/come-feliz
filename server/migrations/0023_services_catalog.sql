-- The new services catalogue (owner, 7 Dec 2026; src/lib/serviceCatalog.ts): 2 retos, Plan completo, Plan Glúteos, Solo
-- rutina and Solo dieta, plus the tools Macros Avanzada / Rutina Avanzada / Versión completa and the photo packs.
-- ONLY ADDS: no table is rebuilt, no row is changed or deleted, no earlier migration is touched.
--
-- plan_services.kind keeps its CHECK (kind IN ('guide', 'plan')) from 0013, which SQLite cannot widen without rebuilding the
-- table: Solo rutina and Solo dieta are stored as kind 'plan', and the line (plan, gluteos, solo-rutina, solo-dieta) comes
-- from the product through the catalogue. plan_services.product never had a CHECK, so the new product ids (rutina_4,
-- dieta_4) need no change.

-- A renewal (re-buying the same line, audit §7.14): the service it continues. The Central opens that earlier service's form
-- instead of asking the client again (nothing is copied: «Borrar mis datos del plan» keeps deleting one form per service),
-- and the renewal can only start once the plan it continues is no longer running. NULL for every existing row.
ALTER TABLE plan_services ADD COLUMN renewal_of TEXT;

-- Tool and photo purchases seen for an account when its plans are read from RevenueCat (/v1/plans/sync and the webhook), so the
-- Central can show them per client, read-only (audit §5.5.3). One row per store transaction; a refund is added once and the
-- row is kept (history). Never used to grant anything: access always comes from RevenueCat's own answer.
CREATE TABLE IF NOT EXISTS tool_purchases (
  purchase_key TEXT PRIMARY KEY,          -- "<store>:<store_transaction_id>", or "rc:<RevenueCat id>" (like plan_purchases)
  app_user_id TEXT NOT NULL,              -- the account that first had it (a transaction is never moved to another account)
  product TEXT NOT NULL,                  -- store product id: comefeliz_macros_avanzada, comefeliz_completa, comefeliz_fotos_100…
  store TEXT NOT NULL,
  sandbox INTEGER NOT NULL DEFAULT 0,
  purchased_at INTEGER NOT NULL,
  refunded_at INTEGER,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS tool_purchases_by_user ON tool_purchases (app_user_id);
CREATE INDEX IF NOT EXISTS plan_services_renewal ON plan_services (renewal_of);

-- Weekly limit on NEW coach plans (owner, 7 Dec 2026): default 10, editable in the Central. Retos are not limited.
-- Settings the Central can change (one row per key). Missing row = the default in code (lib/planCapacity.ts).
CREATE TABLE IF NOT EXISTS coach_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);

-- A slot held for a client who is about to pay for a plan (30 minutes), so nobody pays when the week is full: the app asks
-- for a hold before the store's purchase sheet. Removed once the purchase becomes a service, or when it expires.
CREATE TABLE IF NOT EXISTS plan_slot_holds (
  app_user_id TEXT PRIMARY KEY,
  product TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
