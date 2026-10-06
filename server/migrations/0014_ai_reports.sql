-- Reports of an AI photo result («Reportar un problema con este resultado», docs/API.md «Reportes de la foto
-- con IA»). Google Play asks apps with AI-generated content to let people report it without leaving the
-- app; Apple reviews the same. What is kept: the reason, the person's optional note and what the app showed
-- (food names, grams, kcal). Never the photo. Deleted after RETENTION.aiReportDays, or with the account.
CREATE TABLE IF NOT EXISTS ai_reports (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  app_user_id TEXT NOT NULL,              -- the session's id (the account's when the phone is linked)
  request_key TEXT,                       -- Idempotency-Key of the reported analysis, if the app had it
  reason TEXT NOT NULL CHECK (reason IN ('wrong_food', 'wrong_amount', 'offensive', 'other')),
  note TEXT,                              -- up to 500 characters, written by the person
  result TEXT,                            -- JSON: [{ name, grams, kcal }], at most 20 items
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS ai_reports_by_created ON ai_reports (created_at);
CREATE INDEX IF NOT EXISTS ai_reports_by_user ON ai_reports (app_user_id);
