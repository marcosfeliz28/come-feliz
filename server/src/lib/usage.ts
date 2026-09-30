/** Daily photo counters and simple per-IP rate limiting, stored in D1. */

export async function getUsage(db: D1Database, usageKey: string, day: string): Promise<number> {
  const row = await db
    .prepare("SELECT count FROM usage WHERE usage_key = ? AND day = ?")
    .bind(usageKey, day)
    .first<{ count: number }>();
  return row?.count ?? 0;
}

/** Increments the counter and returns the new value. */
export async function incrementUsage(db: D1Database, usageKey: string, day: string): Promise<number> {
  const row = await db
    .prepare(
      `INSERT INTO usage (usage_key, day, count) VALUES (?, ?, 1)
       ON CONFLICT(usage_key, day) DO UPDATE SET count = count + 1
       RETURNING count`,
    )
    .bind(usageKey, day)
    .first<{ count: number }>();
  return row?.count ?? 1;
}

/** Records one attempt for `key` in the given hour bucket and returns the attempts so far. */
export async function recordAttempt(db: D1Database, key: string, hour: string): Promise<number> {
  const row = await db
    .prepare(
      `INSERT INTO redeem_attempts (ip, hour, count) VALUES (?, ?, 1)
       ON CONFLICT(ip, hour) DO UPDATE SET count = count + 1
       RETURNING count`,
    )
    .bind(key, hour)
    .first<{ count: number }>();
  return row?.count ?? 1;
}

export async function getAttempts(db: D1Database, key: string, hour: string): Promise<number> {
  const row = await db
    .prepare("SELECT count FROM redeem_attempts WHERE ip = ? AND hour = ?")
    .bind(key, hour)
    .first<{ count: number }>();
  return row?.count ?? 0;
}

/** Deletes stale rows. Called by the daily cron trigger. */
export async function cleanup(db: D1Database, now: number = Date.now()): Promise<void> {
  const dayCutoff = new Date(now - 45 * 24 * 3600 * 1000).toISOString().slice(0, 10);
  const hourCutoff = new Date(now - 48 * 3600 * 1000).toISOString().slice(0, 13);
  const cacheCutoff = now - 24 * 3600 * 1000;
  await db.batch([
    db.prepare("DELETE FROM usage WHERE day < ?").bind(dayCutoff),
    db.prepare("DELETE FROM redeem_attempts WHERE hour < ?").bind(hourCutoff),
    db.prepare("DELETE FROM entitlement_cache WHERE checked_at < ?").bind(cacheCutoff),
  ]);
}
