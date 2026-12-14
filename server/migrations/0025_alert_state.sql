-- Server alerts by email (lib/alerts.ts, point 258): when the scheduled run finds a problem it emails the owner once per
-- 6 hours per problem, and writes one all-clear mail when it ends. This table only remembers WHEN each problem was last
-- reported (a label such as "reconcile" or "backup", never content). ONLY ADDS: no other table is touched.
CREATE TABLE IF NOT EXISTS alert_state (
  key TEXT PRIMARY KEY,
  last_sent_at INTEGER NOT NULL
);
