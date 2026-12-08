-- Insert-only record of what the Central did (audits DS-026, GPT-060, GEM-057): «Entregar», «No viable» (the state
-- changes the coach's program makes), the weekly limit on new plans, who attends a plan and each new version of a
-- delivered plan. Also the two state changes of a plan that the Central sees but does not make (`source`): a store refund
-- (→ refunded) and a renewal whose reused form was deleted going back to «form_pending». One row per action, written in the
-- same transaction as the change. ONLY ADDS: no table is rebuilt, no
-- row of another table is changed, no earlier migration is touched.
--
-- Nothing here is content: no form, no chat, no plan, no receipt. `coach` is a label, not proof of who acted (both coaches
-- share one Central key, docs/DISENO-DOS-COACHES.md): the coach attending the plan when the action was made.
--
-- Rows are never updated (the trigger below refuses it) and the server has no route that updates or deletes them. They go
-- only with the client's account deletion (lib/accounts.ts deleteAccount); the rows of the weekly limit belong to no client.
CREATE TABLE IF NOT EXISTS central_audit (
  seq INTEGER PRIMARY KEY AUTOINCREMENT,
  service_id TEXT,                        -- plan_services.id; NULL for the weekly limit
  app_user_id TEXT,                       -- the client; NULL for the weekly limit
  action TEXT NOT NULL CHECK (action IN ('state', 'plan_limit', 'coach', 'plan_version')),
  from_value TEXT,                        -- before: a state, a limit, a coach id or a version number (NULL: none or default)
  to_value TEXT,                          -- after
  coach TEXT,                             -- "marcos" | "genesis": who attends the plan (label); NULL for the weekly limit
  source TEXT NOT NULL DEFAULT 'central' CHECK (source IN ('central', 'store', 'server')),
                                          -- who made the change: the Central, a store refund, or the server on its own
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS central_audit_by_service ON central_audit (service_id, seq);
CREATE INDEX IF NOT EXISTS central_audit_by_client ON central_audit (app_user_id);

CREATE TRIGGER IF NOT EXISTS central_audit_insert_only BEFORE UPDATE ON central_audit
BEGIN
  SELECT RAISE(ABORT, 'central_audit is insert-only');
END;
