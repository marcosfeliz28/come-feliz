/**
 * Counters stored in D1: daily photo quotas (table `usage`) and hourly per-key attempt limits
 * (table `redeem_attempts`). Every limit is enforced with a single atomic statement that reserves
 * a slot only if one is free, so concurrent requests can never overshoot a limit.
 */

import { CHAT_GRACE_DAYS } from "./chat";
import { drDayString } from "./dates";

const RESERVE_USAGE_SQL = `INSERT INTO usage (usage_key, day, count) VALUES (?1, ?2, 1)
  ON CONFLICT(usage_key, day) DO UPDATE SET count = count + 1 WHERE count < ?3
  RETURNING count`;

const RESERVE_ATTEMPT_SQL = `INSERT INTO redeem_attempts (ip, hour, count) VALUES (?1, ?2, 1)
  ON CONFLICT(ip, hour) DO UPDATE SET count = count + 1 WHERE count < ?3
  RETURNING count`;

export async function getUsage(db: D1Database, usageKey: string, day: string): Promise<number> {
  const row = await db
    .prepare("SELECT count FROM usage WHERE usage_key = ? AND day = ?")
    .bind(usageKey, day)
    .first<{ count: number }>();
  return row?.count ?? 0;
}

/**
 * Atomically reserves one unit of `usageKey` for `day` if fewer than `limit` are used.
 * Returns the new count, or null when the limit has been reached.
 */
export async function reserveUsage(
  db: D1Database,
  usageKey: string,
  day: string,
  limit: number,
): Promise<number | null> {
  if (!(limit > 0)) return null;
  const row = await db.prepare(RESERVE_USAGE_SQL).bind(usageKey, day, limit).first<{ count: number }>();
  return row ? row.count : null;
}

/** Gives back one reserved unit (never goes below 0). */
export async function releaseUsage(db: D1Database, usageKey: string, day: string): Promise<void> {
  await db
    .prepare("UPDATE usage SET count = count - 1 WHERE usage_key = ? AND day = ? AND count > 0")
    .bind(usageKey, day)
    .run();
}

/**
 * Atomically records one attempt for `key` in the hour bucket if fewer than `limit` were made.
 * Returns the new count, or null when the limit has been reached (the caller must reject).
 */
export async function reserveAttempt(
  db: D1Database,
  key: string,
  hour: string,
  limit: number,
): Promise<number | null> {
  if (!(limit > 0)) return null;
  const row = await db.prepare(RESERVE_ATTEMPT_SQL).bind(key, hour, limit).first<{ count: number }>();
  return row ? row.count : null;
}

/** Gives back one attempt (e.g. after a correct admin password). Never goes below 0. */
export async function releaseAttempt(db: D1Database, key: string, hour: string): Promise<void> {
  await db
    .prepare("UPDATE redeem_attempts SET count = count - 1 WHERE ip = ? AND hour = ? AND count > 0")
    .bind(key, hour)
    .run();
}

export async function getAttempts(db: D1Database, key: string, hour: string): Promise<number> {
  const row = await db
    .prepare("SELECT count FROM redeem_attempts WHERE ip = ? AND hour = ?")
    .bind(key, hour)
    .first<{ count: number }>();
  return row?.count ?? 0;
}

export const RETENTION = {
  /** Daily photo counters. */
  usageDays: 45,
  /** Hourly attempt counters (redeem, admin login, RevenueCat lookups, sessions). */
  attemptHours: 48,
  /**
   * AI request records (idempotency ledger: usage key with the app user id, Idempotency-Key, pool key,
   * result, stored error, token counts). Rows still open or owing a compensation are kept until settled.
   */
  aiRequestDays: 2,
  /** Per-call AI telemetry (`ai_calls`: model, tokens, cost, times; no ids). */
  aiCallDays: 90,
  /** Processed RevenueCat webhook event ids (deduplication). */
  webhookEventDays: 30,
  /** Last accepted session timestamp per app user id (older ones are outside the ±5 min window anyway). */
  sessionTimestampDays: 1,
  /**
   * Expo push tokens (`push_tokens`: app user id, token, locale, Coach status) not updated for this long:
   * the app was not opened in that time. Older tokens are not used for sending either.
   */
  pushTokenDays: 60,
  /** Coach messages, counted from when they stopped being shown (expired or deleted). */
  coachMessageDays: 30,
  /** Reports of an AI photo result (reason, note and what the app showed; never the photo). */
  aiReportDays: 180,
  /** Chat with the coach (encrypted; docs/CENTRAL_COACH.md): texts and voice notes. A VERIFICAR with the lawyer. */
  chatTextDays: 365,
  chatAudioDays: 90,
  /**
   * PDF files (diets): the message and its parts. Parts of a file that never got its message go after a day. A plan's PDF
   * is kept longer while its service runs, plus CHAT_GRACE_DAYS after its last day (see cleanup).
   */
  chatPdfDays: 90,
  /** Check-in photos sent by the client (point 60). */
  checkinPhotoDays: 90,
} as const;

/**
 * A plan's PDF whose service still runs: the plan is current and linked to a service of the same client that is waiting
 * for the form, in review, delivered, paused, or active/finished with its last day (`end_date`, YYYY-MM-DD in DR time)
 * at most CHAT_GRACE_DAYS ago (?3). An active service whose last day passed long ago counts as finished even when no
 * phone synced it since. Refunded, not viable and deleted services do not count.
 */
const PLAN_FILE_SERVICE_RUNNING = `SELECT 1 FROM coach_plans p JOIN plan_services s ON s.id = p.service_id AND s.app_user_id = p.app_user_id
  WHERE p.id = chat_files.plan_id AND p.app_user_id = chat_files.app_user_id AND p.deleted_at IS NULL
    AND (s.state IN ('form_pending', 'in_review', 'delivered', 'paused')
      OR (s.state IN ('active', 'finished') AND (s.end_date IS NULL OR s.end_date >= ?3)))`;

/** Deletes stale rows. Called once a day by the cron trigger. */
export async function cleanup(db: D1Database, now: number = Date.now()): Promise<void> {
  const day = 24 * 3600 * 1000;
  const dayCutoff = new Date(now - RETENTION.usageDays * day).toISOString().slice(0, 10);
  const hourCutoff = new Date(now - RETENTION.attemptHours * 3600 * 1000).toISOString().slice(0, 13);
  await db.batch([
    db.prepare("DELETE FROM usage WHERE day < ?").bind(dayCutoff),
    db.prepare("DELETE FROM redeem_attempts WHERE hour < ?").bind(hourCutoff),
    db.prepare("DELETE FROM entitlement_cache WHERE expires_at <= ?").bind(now),
    db
      .prepare(
        "DELETE FROM ai_requests WHERE created_at < ? AND status IN ('done', 'failed', 'ambiguous') AND release_pending = 0",
      )
      .bind(now - RETENTION.aiRequestDays * day),
    db.prepare("DELETE FROM ai_calls WHERE started_at < ?").bind(now - RETENTION.aiCallDays * day),
    db.prepare("DELETE FROM revenuecat_events WHERE received_at < ?").bind(now - RETENTION.webhookEventDays * day),
    db.prepare("DELETE FROM session_timestamps WHERE last_timestamp < ?").bind(now - RETENTION.sessionTimestampDays * day),
  ]);
  // A batch of its own: if migration 0010 is not applied yet, only this one fails (the deletions above
  // are already committed). A soft delete moves expires_at to the moment of the deletion.
  await db.batch([
    db.prepare("DELETE FROM push_tokens WHERE updated_at < ?").bind(now - RETENTION.pushTokenDays * day),
    db.prepare("DELETE FROM coach_messages WHERE expires_at < ?").bind(now - RETENTION.coachMessageDays * day),
  ]);
  // Its own batch too (migration 0012). The cache lives at most an hour: two hours is enough.
  await db.batch([db.prepare("DELETE FROM entitlement_invalidations WHERE invalidated_at < ?").bind(now - 2 * 3600 * 1000)]);
  // Its own batch too (migration 0014).
  await db.batch([db.prepare("DELETE FROM ai_reports WHERE created_at < ?").bind(now - RETENTION.aiReportDays * day)]);
  // Its own batch too (migration 0015).
  await db.batch([
    db.prepare("DELETE FROM chat_messages WHERE kind = 'text' AND created_at < ?").bind(now - RETENTION.chatTextDays * day),
    db.prepare("DELETE FROM chat_messages WHERE kind = 'audio' AND created_at < ?").bind(now - RETENTION.chatAudioDays * day),
  ]);
  // Its own batch too (migration 0019): old PDF messages, their parts, and uploads that never became a message.
  // A plan's PDF (migration 0020, plan_id set) is not a message: it has its own rule below.
  await db.batch([
    db.prepare("DELETE FROM chat_messages WHERE kind = 'pdf' AND created_at < ?").bind(now - RETENTION.chatPdfDays * day),
    db.prepare("DELETE FROM chat_file_parts WHERE file_id NOT IN (SELECT id FROM chat_messages WHERE kind = 'pdf') AND file_id IN (SELECT id FROM chat_files WHERE sender = 'coach' AND created_at < ? AND plan_id IS NULL)").bind(now - day),
    db.prepare("DELETE FROM chat_files WHERE sender = 'coach' AND id NOT IN (SELECT id FROM chat_messages WHERE kind = 'pdf') AND created_at < ? AND plan_id IS NULL").bind(now - day),
  ]);
  // Its own batch too (migration 0020): a plan's PDF stays while its service runs (form, review, delivered, active or
  // paused) and through the chat's CHAT_GRACE_DAYS after the plan's last day (end_date, pauses included); after that it
  // goes 90 days after upload like the chat's. It goes a day after upload when its plan is gone (withdrawn, or an upload
  // whose plan never arrived). A plan without a service (sent before phase C), refunded, not viable or deleted: 90 days.
  const planFileGone = `plan_id IS NOT NULL AND (
      (created_at < ?1 AND NOT EXISTS (${PLAN_FILE_SERVICE_RUNNING}))
      OR (created_at < ?2 AND NOT EXISTS (SELECT 1 FROM coach_plans p WHERE p.id = chat_files.plan_id AND p.app_user_id = chat_files.app_user_id AND p.deleted_at IS NULL)))`;
  const graceCutoff = drDayString(now - CHAT_GRACE_DAYS * day);
  await db.batch([
    db.prepare(`DELETE FROM chat_file_parts WHERE file_id IN (SELECT id FROM chat_files WHERE ${planFileGone})`).bind(now - RETENTION.chatPdfDays * day, now - day, graceCutoff),
    db.prepare(`DELETE FROM chat_files WHERE ${planFileGone}`).bind(now - RETENTION.chatPdfDays * day, now - day, graceCutoff),
  ]);
  // Its own batch too (migration 0022): the client's check-in photos are not carried by a message; they go by age.
  await db.batch([
    db.prepare("DELETE FROM chat_file_parts WHERE file_id IN (SELECT id FROM chat_files WHERE sender = 'client' AND created_at < ?)").bind(now - RETENTION.checkinPhotoDays * day),
    db.prepare("DELETE FROM chat_files WHERE sender = 'client' AND created_at < ?").bind(now - RETENTION.checkinPhotoDays * day),
  ]);
}
