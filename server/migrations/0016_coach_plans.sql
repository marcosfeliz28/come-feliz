-- Plans Marcos sends to one client from his desktop program (docs/CENTRAL_COACH.md, batch C6): diets and routines,
-- end-to-end encrypted (cf-box-v1); the server cannot read them. A plan can be replaced (same id) or withdrawn.
-- Deleted with the account.
CREATE TABLE IF NOT EXISTS coach_plans (
  id TEXT PRIMARY KEY,                    -- chosen by the program
  app_user_id TEXT NOT NULL,              -- the client
  kind TEXT NOT NULL CHECK (kind IN ('diet', 'routine')),
  box TEXT NOT NULL,
  bytes INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  deleted_at INTEGER
);
CREATE INDEX IF NOT EXISTS coach_plans_by_client ON coach_plans (app_user_id, updated_at);
