-- New versions of a delivered plan (docs/AUDITORIA-PLANES.md, point 48). coach_plans keeps the latest version, as
-- before, so every reader that only wants the current plan is unchanged; `version` counts it (1 = as delivered).
-- coach_plan_versions keeps every version once the plan has a second one: rows are only inserted, never updated, so
-- the client can read the earlier versions as they were sent. The box is cf-box-v1, unreadable by the server, and the
-- change note («Qué cambió») travels inside it. Deleted with the plan (plan-delete, «Borrar mis datos del plan») and
-- with the account.
ALTER TABLE coach_plans ADD COLUMN version INTEGER NOT NULL DEFAULT 1;

CREATE TABLE IF NOT EXISTS coach_plan_versions (
  plan_id TEXT NOT NULL,                  -- coach_plans.id
  version INTEGER NOT NULL,               -- 1, 2, 3…
  app_user_id TEXT NOT NULL,              -- the client (for deletion with the account)
  box TEXT NOT NULL,
  bytes INTEGER NOT NULL,
  created_at INTEGER NOT NULL,            -- when this version was sent
  PRIMARY KEY (plan_id, version)
);
CREATE INDEX IF NOT EXISTS coach_plan_versions_by_client ON coach_plan_versions (app_user_id);
