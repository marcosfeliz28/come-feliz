/**
 * Weekly limit on new coach plans (owner, 7 Dec 2026): at most `limit` new plans per week (Monday 00:00 to Sunday 23:59,
 * Dominican time), 10 by default, editable in the Central (coach_settings, migration 0023). Retos are never limited.
 *
 * The store cannot refuse a purchase once paid, so the limit is enforced BEFORE paying: the app asks POST /v1/plans/capacity
 * with `hold: true`, and the server holds a slot for that client for HOLD_MS only if one is free. Taken slots = plans created
 * this week (test purchases left out) + slots other clients hold right now. A hold is released when the purchase becomes a
 * service (refreshPlanPurchases), when the app reports the payment cancelled or failed (POST /v1/plans/capacity/release) or
 * when it expires.
 */
import { auditPlanLimit } from "./centralAudit";
import { productInfo } from "./plans";

export const DEFAULT_WEEKLY_PLAN_LIMIT = 10;
export const MAX_WEEKLY_PLAN_LIMIT = 500;
export const HOLD_MS = 30 * 60 * 1000;
const LIMIT_KEY = "weekly_plan_limit";
const DAY_MS = 24 * 3600 * 1000;
const DR_OFFSET_MS = -4 * 3600 * 1000;

/** Monday 00:00 Dominican time of the week of `now` (epoch ms), and the next Monday. */
export function weekBounds(now: number): { start: number; end: number } {
  const dr = new Date(now + DR_OFFSET_MS);
  const sinceMonday = (dr.getUTCDay() + 6) % 7;
  const midnight = Date.UTC(dr.getUTCFullYear(), dr.getUTCMonth(), dr.getUTCDate()) - DR_OFFSET_MS;
  const start = midnight - sinceMonday * DAY_MS;
  return { start, end: start + 7 * DAY_MS };
}

export function isPlanLimit(value: unknown): value is number {
  return Number.isInteger(value) && (value as number) >= 0 && (value as number) <= MAX_WEEKLY_PLAN_LIMIT;
}

export async function weeklyPlanLimit(db: D1Database): Promise<number> {
  const row = await db.prepare("SELECT value FROM coach_settings WHERE key = ?").bind(LIMIT_KEY).first<{ value: string }>();
  const n = row ? Number(row.value) : Number.NaN;
  return isPlanLimit(n) ? n : DEFAULT_WEEKLY_PLAN_LIMIT;
}

/** Changes the weekly limit, with its record in the Central's audit (migration 0024) in the same transaction. */
export async function setWeeklyPlanLimit(db: D1Database, limit: number, now: number): Promise<void> {
  await db.batch([
    auditPlanLimit(db, LIMIT_KEY, limit, now),
    db
      .prepare("INSERT INTO coach_settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at")
      .bind(LIMIT_KEY, String(limit), now),
  ]);
}

export interface Capacity {
  limit: number;
  /** Slots taken for this client: plans created this week + other clients' live holds. */
  used: number;
  full: boolean;
  /** When the count starts again (next Monday 00:00 Dominican time). */
  resetsAt: number;
  /** This client holds a slot now. */
  held: boolean;
}

/** Plans created this week (test purchases left out) and other clients' live holds, as seen by `appUserId`. */
export async function capacityFor(db: D1Database, appUserId: string, now: number): Promise<Capacity> {
  const { start, end } = weekBounds(now);
  const limit = await weeklyPlanLimit(db);
  const created = await db
    .prepare(
      `SELECT COUNT(*) AS n FROM plan_services s LEFT JOIN plan_purchases p ON p.purchase_key = s.purchase_key
        WHERE s.kind = 'plan' AND s.created_at >= ? AND s.created_at < ? AND COALESCE(p.sandbox, 0) = 0`,
    )
    .bind(start, end)
    .first<{ n: number }>();
  const holds = await db
    .prepare("SELECT COUNT(*) AS n FROM plan_slot_holds WHERE expires_at > ? AND app_user_id <> ?")
    .bind(now, appUserId)
    .first<{ n: number }>();
  const mine = await db.prepare("SELECT 1 AS one FROM plan_slot_holds WHERE app_user_id = ? AND expires_at > ?").bind(appUserId, now).first();
  const used = (created?.n ?? 0) + (holds?.n ?? 0);
  return { limit, used, full: used >= limit, resetsAt: end, held: mine !== null };
}

/**
 * The capacity for buying `product` now; with `hold`, also holds a slot for this client when one is free. Retos (and any
 * non-plan product) are never limited.
 */
export async function checkCapacity(db: D1Database, appUserId: string, product: string, hold: boolean, now: number): Promise<Capacity & { limited: boolean }> {
  const info = productInfo(product);
  if (!info || info.kind !== "plan") {
    return { limit: 0, used: 0, full: false, resetsAt: weekBounds(now).end, held: false, limited: false };
  }
  await db.prepare("DELETE FROM plan_slot_holds WHERE expires_at <= ?").bind(now).run();
  const cap = await capacityFor(db, appUserId, now);
  if (cap.held || cap.full || !hold) return { ...cap, full: cap.full && !cap.held, limited: true };
  // One statement: the count and the insert cannot interleave with another buyer's (two buyers at limit − 1 never both
  // get the last slot). Inserted only while plans this week + other live holds < limit.
  const { start, end } = weekBounds(now);
  const res = await db
    .prepare(
      `INSERT INTO plan_slot_holds (app_user_id, product, created_at, expires_at)
       SELECT ?1, ?2, ?3, ?4
        WHERE (SELECT COUNT(*) FROM plan_services s LEFT JOIN plan_purchases p ON p.purchase_key = s.purchase_key
                WHERE s.kind = 'plan' AND s.created_at >= ?5 AND s.created_at < ?6 AND COALESCE(p.sandbox, 0) = 0)
            + (SELECT COUNT(*) FROM plan_slot_holds WHERE expires_at > ?3 AND app_user_id <> ?1) < ?7
       ON CONFLICT(app_user_id) DO UPDATE SET product = excluded.product, expires_at = excluded.expires_at`,
    )
    .bind(appUserId, product, now, now + HOLD_MS, start, end, cap.limit)
    .run();
  const held = (res.meta.changes ?? 0) > 0;
  return { ...cap, used: held ? cap.used : Math.max(cap.used, cap.limit), full: !held, held, limited: true };
}

/**
 * A purchase that became a service no longer needs its hold, nor one whose payment was cancelled or failed (the app asks
 * POST /v1/plans/capacity/release). True when a hold was there.
 */
export async function releaseHold(db: D1Database, appUserId: string): Promise<boolean> {
  const res = await db.prepare("DELETE FROM plan_slot_holds WHERE app_user_id = ?").bind(appUserId).run();
  return (res.meta.changes ?? 0) > 0;
}
