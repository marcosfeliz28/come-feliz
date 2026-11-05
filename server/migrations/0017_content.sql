-- Content Marcos publishes for everyone from his desktop program (docs/CENTRAL_COACH.md, batch C7): the 21-day
-- challenge (meals and routines). Not personal data. The latest row is the one served, signed with PLANS_SIGNING_KEY.
CREATE TABLE IF NOT EXISTS content_templates (
  seq INTEGER PRIMARY KEY AUTOINCREMENT,
  kind TEXT NOT NULL CHECK (kind IN ('guide')),
  template_id TEXT NOT NULL,
  body TEXT NOT NULL,
  published_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS content_templates_by_kind ON content_templates (kind, seq);
