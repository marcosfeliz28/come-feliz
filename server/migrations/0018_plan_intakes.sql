-- Phase C of «Retos y planes» (docs/FASE_C_PLAN_PERSONALIZADO.md, «Datos y servidor»): the health form of a
-- personalized plan. The phone encrypts it (cf-box-v1) for Marcos and for the client; the server stores the box and
-- cannot read it. One form per service; it is replaced when the client corrects it before the plan is delivered.
-- Deleted with the plan's data and with the account.

CREATE TABLE IF NOT EXISTS plan_intakes (
  service_id TEXT PRIMARY KEY NOT NULL,   -- plan_services.id of the purchase this form belongs to
  box TEXT NOT NULL,                      -- JSON cf-box-v1, unreadable by the server (at most 60 000 characters of ciphertext)
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

-- coach_plans is rebuilt (SQLite can't change a CHECK): kind also allows 'full' (plan v:2, meals and exercises in
-- the same day), and the plan Marcos delivers is linked to the purchase it answers (service_id; optional, plans sent
-- before phase C have none). Every existing row is copied as it is.
CREATE TABLE coach_plans_new (
  id TEXT PRIMARY KEY,
  app_user_id TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('diet', 'routine', 'full')),
  box TEXT NOT NULL,
  bytes INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  deleted_at INTEGER,
  service_id TEXT
);
INSERT INTO coach_plans_new (id, app_user_id, kind, box, bytes, created_at, updated_at, deleted_at)
  SELECT id, app_user_id, kind, box, bytes, created_at, updated_at, deleted_at FROM coach_plans;
DROP TABLE coach_plans;
ALTER TABLE coach_plans_new RENAME TO coach_plans;
CREATE INDEX IF NOT EXISTS coach_plans_by_client ON coach_plans (app_user_id, updated_at);
CREATE INDEX IF NOT EXISTS coach_plans_by_service ON coach_plans (service_id);
