/**
 * «Retos y planes», phase B: the database side (migration 0013). Purchases are recorded once per store
 * transaction, each creates at most one service, refunds and time move the services, progress events are
 * applied once each in the server's order, and deleting bumps the epoch so an old phone cannot bring the
 * data back. docs/FASE_B.md.
 */
import { bytesToBase64Url } from "./base64url";
import { auditReaskForm, auditRefunds } from "./centralAudit";
import { randomBytes } from "./crypto";
import {
  drDate,
  endDate,
  GUIDE_TEMPLATE,
  PAUSE_MAX_DAYS,
  REVIEW_DEMO_TEMPLATE,
  pauseDaysUsed,
  type PlanEventInput,
  type PlanPurchase,
  productInfo,
  type ToolPurchase,
  targetDay,
} from "./plans";
import { intakeTooOld } from "../../../src/lib/planPolicy";

export interface ServiceRow {
  id: string;
  app_user_id: string;
  purchase_key: string;
  product: string;
  kind: "guide" | "plan";
  state: string;
  round: number;
  template: string | null;
  start_date: string | null;
  end_date: string | null;
  pauses_used: number;
  pause_days: number;
  paused_at: number | null;
  epoch: number;
  created_at: number;
  updated_at: number;
  /** Who attends it (migration 0020, audit point 65); NULL or missing = the default coach. */
  coach?: string | null;
  /** The service this one renews (migration 0023): same line, the earlier form is reused. */
  renewal_of?: string | null;
}

export interface MarkRow {
  service_id: string;
  target: string;
  done: number;
}

/** Whether the app user id is a linked account (buying a challenge or plan needs one). */
export async function isAccount(db: D1Database, appUserId: string): Promise<boolean> {
  return (await db.prepare("SELECT 1 AS ok FROM accounts WHERE app_user_id = ?").bind(appUserId).first()) !== null;
}

export async function accountEpoch(db: D1Database, appUserId: string): Promise<number> {
  const row = await db.prepare("SELECT epoch FROM plan_accounts WHERE app_user_id = ?").bind(appUserId).first<{ epoch: number }>();
  return row?.epoch ?? 0;
}

/**
 * Records the purchases RevenueCat lists for this account. A transaction seen before keeps its first owner
 * (it is never moved to another account); a refund is added once.
 */
export async function recordPurchases(db: D1Database, appUserId: string, purchases: readonly PlanPurchase[], now: number): Promise<void> {
  if (purchases.length === 0) return;
  await db.batch(
    purchases.map((p) =>
      db
        .prepare(
          `INSERT INTO plan_purchases (purchase_key, app_user_id, product, store, sandbox, purchased_at, refunded_at, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT(purchase_key) DO UPDATE SET refunded_at = excluded.refunded_at
           WHERE plan_purchases.refunded_at IS NULL AND excluded.refunded_at IS NOT NULL`,
        )
        .bind(p.key, appUserId, p.product, p.store, p.sandbox ? 1 : 0, p.purchasedAt, p.refundedAt, now),
    ),
  );
}

/**
 * Records the tool and photo purchases RevenueCat lists for this account (migration 0023), for the Central to show, read-only.
 * Like plan purchases: a transaction keeps its first owner, a refund is added once, nothing is ever deleted here.
 */
export async function recordToolPurchases(db: D1Database, appUserId: string, purchases: readonly ToolPurchase[], now: number): Promise<void> {
  if (purchases.length === 0) return;
  await db.batch(
    purchases.map((p) =>
      db
        .prepare(
          `INSERT INTO tool_purchases (purchase_key, app_user_id, product, store, sandbox, purchased_at, refunded_at, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT(purchase_key) DO UPDATE SET refunded_at = excluded.refunded_at
           WHERE tool_purchases.refunded_at IS NULL AND excluded.refunded_at IS NOT NULL`,
        )
        .bind(p.key, appUserId, p.storeProduct, p.store, p.sandbox ? 1 : 0, p.purchasedAt, p.refundedAt, now),
    ),
  );
}

/** Most hops followed through renewal_of (a chain of renewals) before giving up. */
const MAX_RENEWAL_HOPS = 24;

/** The nearest form along a service's renewal chain (its own first), with when the client last sent it. Null if none. */
async function chainIntake(db: D1Database, serviceId: string): Promise<{ owner: string; sentAt: number } | null> {
  let id: string | null = serviceId;
  for (let hop = 0; id && hop < MAX_RENEWAL_HOPS; hop++) {
    const form: { updated_at: number } | null = await db.prepare("SELECT updated_at FROM plan_intakes WHERE service_id = ?").bind(id).first<{ updated_at: number }>();
    if (form) return { owner: id, sentAt: form.updated_at };
    const row: { renewal_of: string | null } | null = await db.prepare("SELECT renewal_of FROM plan_services WHERE id = ?").bind(id).first<{ renewal_of: string | null }>();
    id = row?.renewal_of ?? null;
  }
  return null;
}

/** When a service was paid: its purchase, or its creation if the purchase row is missing. */
async function paidAt(db: D1Database, serviceId: string): Promise<number | null> {
  const row = await db
    .prepare("SELECT COALESCE(p.purchased_at, s.created_at) AS at FROM plan_services s LEFT JOIN plan_purchases p ON p.purchase_key = s.purchase_key WHERE s.id = ?")
    .bind(serviceId)
    .first<{ at: number }>();
  return row?.at ?? null;
}

/**
 * A renewal whose earlier form was more than INTAKE_REFRESH_MONTHS old when it was paid (owner, DM-03): it does not
 * reuse that form; the client fills a new one. False for a service with its own form or with no earlier form at all.
 */
export async function renewalFormTooOld(db: D1Database, serviceId: string): Promise<boolean> {
  const form = await chainIntake(db, serviceId);
  if (!form || form.owner === serviceId) return false;
  const at = await paidAt(db, serviceId);
  return at !== null && intakeTooOld(form.sentAt, at);
}

/**
 * The service whose health form a service uses: its own, or the one of the plan it renews (followed back). Null if none,
 * or if that earlier form was more than INTAKE_REFRESH_MONTHS old when this renewal was paid (DM-03: a new one is asked).
 */
export async function intakeOwner(db: D1Database, serviceId: string): Promise<string | null> {
  const form = await chainIntake(db, serviceId);
  if (!form) return null;
  if (form.owner === serviceId) return form.owner;
  const at = await paidAt(db, serviceId);
  return at !== null && intakeTooOld(form.sentAt, at) ? null : form.owner;
}

/**
 * When a plan's 2-business-day delivery countdown starts (owner, 7 Dec 2026; src/lib/planDelivery.ts): the moment the server
 * first received its own form, or, for a renewal that reuses the form of the plan it renews, the moment the renewal was paid
 * (its purchase; the service's creation if the purchase row is missing). Null while there is no form to work from (a plan
 * waiting for its form, or a renewal whose earlier form was deleted) and for retos.
 */
export async function deliveryStart(db: D1Database, s: Pick<ServiceRow, "id" | "kind" | "purchase_key" | "created_at" | "renewal_of">): Promise<number | null> {
  if (s.kind !== "plan") return null;
  const own = await db.prepare("SELECT created_at FROM plan_intakes WHERE service_id = ?").bind(s.id).first<{ created_at: number }>();
  if (own) return own.created_at;
  if (!s.renewal_of || (await intakeOwner(db, s.id)) === null) return null;
  const paid = await db.prepare("SELECT purchased_at FROM plan_purchases WHERE purchase_key = ?").bind(s.purchase_key).first<{ purchased_at: number }>();
  return paid?.purchased_at ?? s.created_at;
}

/**
 * A renewal waiting in «in_review» whose reused form is gone (the client deleted the earlier plan's data after paying the
 * renewal) goes back to «form_pending», so the app asks for the form again instead of the Central showing «sin formulario».
 * One rule, applied after «Borrar mis datos del plan», on every sync and when the Central lists the plans. Returns the ids
 * moved.
 */
export async function reaskMissingRenewalForms(db: D1Database, now: number, appUserId?: string): Promise<string[]> {
  const rows = (
    await db
      .prepare(
        `SELECT s.id FROM plan_services s LEFT JOIN plan_intakes i ON i.service_id = s.id
          WHERE s.kind = 'plan' AND s.state = 'in_review' AND s.renewal_of IS NOT NULL AND i.service_id IS NULL
            AND (?1 IS NULL OR s.app_user_id = ?1)`,
      )
      .bind(appUserId ?? null)
      .all<{ id: string }>()
  ).results;
  const moved: string[] = [];
  for (const r of rows) {
    if ((await intakeOwner(db, r.id)) !== null) continue;
    const [, res] = await db.batch([
      auditReaskForm(db, r.id, now),
      db.prepare("UPDATE plan_services SET state = 'form_pending', updated_at = ? WHERE id = ? AND state = 'in_review'").bind(now, r.id),
    ]);
    if ((res!.meta.changes ?? 0) > 0) moved.push(r.id);
  }
  return moved;
}

/** Plan states from which a re-buy of the same line is a renewal: the earlier plan was delivered (running or over). */
const RENEWABLE_STATES = ["delivered", "active", "paused", "finished"];

/**
 * The service a new plan purchase renews (owner, 7 Dec 2026; audit §7.14): the account's latest plan of the SAME line that
 * was delivered (running, paused or finished) and whose form can still be found. Null: not a renewal, the form is asked.
 * `formTooOld` (owner, DM-03): that form was last sent more than INTAKE_REFRESH_MONTHS before `paidAt`, so the renewal
 * keeps its link (it still continues that plan) but asks for a new form instead of reusing it.
 */
async function renewalSource(db: D1Database, appUserId: string, product: string, paidAt: number): Promise<{ id: string; formTooOld: boolean } | null> {
  const line = productInfo(product)?.line;
  if (!line) return null;
  const rows = (
    await db
      .prepare(
        `SELECT s.id, s.product FROM plan_services s LEFT JOIN plan_purchases p ON p.purchase_key = s.purchase_key
         WHERE s.app_user_id = ? AND s.kind = 'plan' AND s.state IN (${RENEWABLE_STATES.map(() => "?").join(",")})
         ORDER BY p.purchased_at DESC, s.created_at DESC`,
      )
      .bind(appUserId, ...RENEWABLE_STATES)
      .all<{ id: string; product: string }>()
  ).results;
  for (const r of rows) {
    if (productInfo(r.product)?.line !== line) continue;
    if (!(await intakeOwner(db, r.id))) continue;
    const form = await chainIntake(db, r.id);
    return { id: r.id, formTooOld: form !== null && intakeTooOld(form.sentAt, paidAt) };
  }
  return null;
}

/**
 * Another plan of the same account that is running (active or paused), other than `s`: a client never has two plans at
 * once, so a renewal starts only once the plan it continues has ended.
 */
export async function otherRunningPlan(db: D1Database, s: Pick<ServiceRow, "id" | "app_user_id" | "kind">): Promise<string | null> {
  if (s.kind !== "plan") return null;
  const row = await db
    .prepare("SELECT product FROM plan_services WHERE app_user_id = ? AND kind = 'plan' AND state IN ('active', 'paused') AND id <> ? LIMIT 1")
    .bind(s.app_user_id, s.id)
    .first<{ product: string }>();
  return row?.product ?? null;
}

function newServiceId(): string {
  return bytesToBase64Url(randomBytes(18));
}

/**
 * One service per purchase this account owns and that is not refunded: a challenge starts «assigned» with
 * its template, a plan «form pending». The challenge's round is the order of its valid purchases. A
 * concurrent sync cannot create a second one (purchase_key is unique).
 *
 * `reviewDemo` (REVIEW_DEMO_ENABLED, L2-27): a plan bought in the store's SANDBOX (RevenueCat `is_sandbox`, recorded by the
 * server, never sent by the phone) starts «delivered» with template REVIEW_DEMO_TEMPLATE, so the store reviewer sees a plan
 * at once without waiting 2 business days or filling in the health form. A production purchase never gets it.
 */
export async function ensureServices(db: D1Database, appUserId: string, now: number, opts: { reviewDemo?: boolean } = {}): Promise<number> {
  const purchases = (
    await db
      .prepare("SELECT purchase_key, product, purchased_at, refunded_at, sandbox FROM plan_purchases WHERE app_user_id = ? ORDER BY purchased_at, purchase_key")
      .bind(appUserId)
      .all<{ purchase_key: string; product: string; purchased_at: number; refunded_at: number | null; sandbox: number | null }>()
  ).results;
  const existing = new Set(
    (await db.prepare("SELECT purchase_key FROM plan_services WHERE app_user_id = ?").bind(appUserId).all<{ purchase_key: string }>()).results.map(
      (r) => r.purchase_key,
    ),
  );
  const inserts: D1PreparedStatement[] = [];
  let guideRound = 0;
  for (const p of purchases) {
    const info = productInfo(p.product);
    if (!info || p.refunded_at !== null) continue;
    if (info.kind === "guide") guideRound++;
    if (existing.has(p.purchase_key)) continue;
    const guide = info.kind === "guide";
    const demo = !guide && opts.reviewDemo === true && p.sandbox === 1;
    // Re-buying the same plan line is a renewal: the earlier form is reused (not copied) and it goes straight to review,
    // unless that form is more than INTAKE_REFRESH_MONTHS old at the purchase (DM-03): then a new form is asked.
    const renews = guide || demo ? null : await renewalSource(db, appUserId, p.product, p.purchased_at);
    const state = guide ? "assigned" : demo ? "delivered" : renews && !renews.formTooOld ? "in_review" : "form_pending";
    const template = guide ? GUIDE_TEMPLATE : demo ? REVIEW_DEMO_TEMPLATE : null;
    inserts.push(
      db
        .prepare(
          `INSERT INTO plan_services (id, app_user_id, purchase_key, product, kind, state, round, template, created_at, updated_at, renewal_of)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT(purchase_key) DO NOTHING`,
        )
        .bind(newServiceId(), appUserId, p.purchase_key, p.product, info.kind, state, guide ? guideRound : 1, template, now, now, renews?.id ?? null),
    );
  }
  if (inserts.length > 0) await db.batch(inserts);
  return inserts.length;
}

/** A refunded purchase ends its service (the diary on the phone is never touched). */
export async function applyRefunds(db: D1Database, appUserId: string, now: number): Promise<void> {
  // The plans it ends are recorded in the Central's audit (migration 0024) in the same transaction.
  await db.batch([
    auditRefunds(db, appUserId, now),
    db
      .prepare(
        `UPDATE plan_services SET state = 'refunded', updated_at = ?
         WHERE app_user_id = ? AND state NOT IN ('refunded', 'deleted')
           AND purchase_key IN (SELECT purchase_key FROM plan_purchases WHERE refunded_at IS NOT NULL)`,
      )
      .bind(now, appUserId),
  ]);
}

/**
 * What time changes: a pause that reached its maximum ends by itself (its days are added), and an active
 * service whose last day is over is finished.
 */
export async function applyTime(db: D1Database, appUserId: string, now: number): Promise<void> {
  const rows = (
    await db.prepare("SELECT * FROM plan_services WHERE app_user_id = ? AND state IN ('active', 'paused')").bind(appUserId).all<ServiceRow>()
  ).results;
  const today = drDate(now);
  const updates: D1PreparedStatement[] = [];
  for (const s of rows) {
    const info = productInfo(s.product);
    if (!info || !s.start_date) continue;
    if (s.state === "paused" && s.paused_at !== null && pauseDaysUsed(s.paused_at, now) >= PAUSE_MAX_DAYS) {
      const pauseDays = s.pause_days + PAUSE_MAX_DAYS;
      const end = endDate(s.start_date, info.days, pauseDays);
      const state = end < today ? "finished" : "active";
      updates.push(
        db
          .prepare("UPDATE plan_services SET state = ?, pause_days = ?, paused_at = NULL, end_date = ?, updated_at = ? WHERE id = ? AND state = 'paused'")
          .bind(state, pauseDays, end, now, s.id),
      );
    } else if (s.state === "active" && s.end_date && s.end_date < today) {
      updates.push(db.prepare("UPDATE plan_services SET state = 'finished', updated_at = ? WHERE id = ? AND state = 'active'").bind(now, s.id));
    }
  }
  if (updates.length > 0) await db.batch(updates);
}

export async function listServices(db: D1Database, appUserId: string): Promise<ServiceRow[]> {
  // Oldest purchase first (several services can be created in the same sync).
  return (
    await db
      .prepare(
        `SELECT s.* FROM plan_services s LEFT JOIN plan_purchases p ON p.purchase_key = s.purchase_key
         WHERE s.app_user_id = ? ORDER BY p.purchased_at, s.created_at, s.id`,
      )
      .bind(appUserId)
      .all<ServiceRow>()
  ).results;
}

export async function getService(db: D1Database, appUserId: string, id: string): Promise<ServiceRow | null> {
  return db.prepare("SELECT * FROM plan_services WHERE id = ? AND app_user_id = ?").bind(id, appUserId).first<ServiceRow>();
}

export async function marksOf(db: D1Database, serviceIds: readonly string[]): Promise<Map<string, MarkRow[]>> {
  const map = new Map<string, MarkRow[]>(serviceIds.map((id) => [id, []]));
  if (serviceIds.length === 0) return map;
  const rows = (
    await db
      .prepare(`SELECT service_id, target, done FROM plan_marks WHERE service_id IN (${serviceIds.map(() => "?").join(",")}) ORDER BY service_id, target`)
      .bind(...serviceIds)
      .all<MarkRow>()
  ).results;
  for (const r of rows) map.get(r.service_id)?.push(r);
  return map;
}

/** Day 1 chosen by the client: «assigned» (challenge) or «delivered» (plan) → «active». False if it moved meanwhile. */
export async function activate(db: D1Database, s: ServiceRow, startDate: string, now: number): Promise<boolean> {
  const info = productInfo(s.product);
  if (!info) return false;
  const from = s.kind === "guide" ? "assigned" : "delivered";
  const result = await db
    .prepare("UPDATE plan_services SET state = 'active', start_date = ?, end_date = ?, updated_at = ? WHERE id = ? AND state = ?")
    .bind(startDate, endDate(startDate, info.days, s.pause_days), now, s.id, from)
    .run();
  return (result.meta.changes ?? 0) > 0;
}

export async function pause(db: D1Database, s: ServiceRow, now: number): Promise<boolean> {
  const result = await db
    .prepare("UPDATE plan_services SET state = 'paused', paused_at = ?, pauses_used = pauses_used + 1, updated_at = ? WHERE id = ? AND state = 'active' AND kind = 'plan' AND pauses_used < 1")
    .bind(now, now, s.id)
    .run();
  return (result.meta.changes ?? 0) > 0;
}

/** Ends a pause: the days it lasted (counted up, at most 14) move the last day. */
export async function resume(db: D1Database, s: ServiceRow, now: number): Promise<boolean> {
  const info = productInfo(s.product);
  if (!info || s.state !== "paused" || s.paused_at === null || !s.start_date) return false;
  const pauseDays = s.pause_days + pauseDaysUsed(s.paused_at, now);
  const result = await db
    .prepare("UPDATE plan_services SET state = 'active', paused_at = NULL, pause_days = ?, end_date = ?, updated_at = ? WHERE id = ? AND state = 'paused'")
    .bind(pauseDays, endDate(s.start_date, info.days, pauseDays), now, s.id)
    .run();
  return (result.meta.changes ?? 0) > 0;
}

/** States in which marks are taken: while it runs, while paused, and after it ends (to fix a past day). */
const MARKABLE = new Set(["active", "paused", "finished"]);

export type EventVerdict = "accepted" | "not_found" | "not_markable" | "stale_epoch" | "bad_day" | "id_in_use";

/**
 * Applies progress events in order. Each is stored once (its id); its mark changes only if it is newer in
 * the server's order than the one that set it. An event for another account's service, a service that is
 * not running, an old epoch or a day outside the service is rejected with its reason (and changes nothing).
 */
export async function applyEvents(
  db: D1Database,
  appUserId: string,
  events: readonly PlanEventInput[],
  now: number,
): Promise<{ accepted: string[]; rejected: { id: string; reason: EventVerdict }[] }> {
  const ids = [...new Set(events.map((e) => e.serviceId))];
  const services = new Map<string, ServiceRow>();
  if (ids.length > 0) {
    const rows = (
      await db
        .prepare(`SELECT * FROM plan_services WHERE app_user_id = ? AND id IN (${ids.map(() => "?").join(",")})`)
        .bind(appUserId, ...ids)
        .all<ServiceRow>()
    ).results;
    for (const r of rows) services.set(r.id, r);
  }
  // An id another account already used would be skipped by ON CONFLICT DO NOTHING: say so instead of "accepted".
  const eventIds = [...new Set(events.map((e) => e.id))];
  const taken = new Set<string>();
  if (eventIds.length > 0) {
    const rows = (
      await db
        .prepare(`SELECT id FROM plan_events WHERE app_user_id <> ? AND id IN (${eventIds.map(() => "?").join(",")})`)
        .bind(appUserId, ...eventIds)
        .all<{ id: string }>()
    ).results;
    for (const r of rows) taken.add(r.id);
  }
  const accepted: string[] = [];
  const rejected: { id: string; reason: EventVerdict }[] = [];
  const statements: D1PreparedStatement[] = [];
  for (const e of events) {
    const s = services.get(e.serviceId);
    const info = s ? productInfo(s.product) : null;
    const day = targetDay(e.target);
    let verdict: EventVerdict = "accepted";
    if (taken.has(e.id)) verdict = "id_in_use";
    else if (!s || !info) verdict = "not_found";
    else if (e.epoch !== s.epoch) verdict = "stale_epoch";
    else if (!MARKABLE.has(s.state)) verdict = "not_markable";
    else if (day === null || day > info.days + s.pause_days) verdict = "bad_day";
    if (verdict !== "accepted") {
      rejected.push({ id: e.id, reason: verdict });
      continue;
    }
    accepted.push(e.id);
    statements.push(
      db
        .prepare(
          `INSERT INTO plan_events (id, service_id, app_user_id, target, done, epoch, client_at, server_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO NOTHING`,
        )
        .bind(e.id, e.serviceId, appUserId, e.target, e.done ? 1 : 0, e.epoch, e.at, now),
      // The mark takes the event's value only if that event is the newest for the mark (a repeated or
      // late event never overwrites a newer one). The event must belong to this account and service.
      db
        .prepare(
          `INSERT INTO plan_marks (service_id, target, done, seq)
           SELECT service_id, target, done, seq FROM plan_events WHERE id = ? AND app_user_id = ? AND service_id = ?
           ON CONFLICT(service_id, target) DO UPDATE SET done = excluded.done, seq = excluded.seq WHERE excluded.seq > plan_marks.seq`,
        )
        .bind(e.id, appUserId, e.serviceId),
    );
  }
  if (statements.length > 0) await db.batch(statements);
  return { accepted, rejected };
}

/**
 * «Delete my plan data»: the marks and events go, the service stays as «deleted» (so its purchase never
 * creates another) with a higher epoch, so an old phone's events are rejected. Atomic.
 */
export async function deleteServiceData(db: D1Database, s: ServiceRow, now: number): Promise<number> {
  const epoch = s.epoch + 1;
  await db.batch([
    db.prepare("DELETE FROM plan_marks WHERE service_id = ?").bind(s.id),
    db.prepare("DELETE FROM plan_events WHERE service_id = ?").bind(s.id),
    db
      .prepare(
        `UPDATE plan_services SET state = 'deleted', epoch = ?, template = NULL, start_date = NULL, end_date = NULL,
           paused_at = NULL, updated_at = ? WHERE id = ?`,
      )
      .bind(epoch, now, s.id),
  ]);
  return epoch;
}

/** Statements that delete every service's data of an account and bump its epoch (account deletion). */
export function deleteAccountPlanStatements(db: D1Database, appUserId: string, now: number): D1PreparedStatement[] {
  return [
    db.prepare("DELETE FROM plan_marks WHERE service_id IN (SELECT id FROM plan_services WHERE app_user_id = ?)").bind(appUserId),
    db.prepare("DELETE FROM plan_events WHERE app_user_id = ?").bind(appUserId),
    db
      .prepare(
        `UPDATE plan_services SET state = 'deleted', epoch = epoch + 1, template = NULL, start_date = NULL, end_date = NULL,
           paused_at = NULL, updated_at = ? WHERE app_user_id = ?`,
      )
      .bind(now, appUserId),
    db
      .prepare(
        `INSERT INTO plan_accounts (app_user_id, epoch, deleted_at) VALUES (?, 1, ?)
         ON CONFLICT(app_user_id) DO UPDATE SET epoch = plan_accounts.epoch + 1, deleted_at = excluded.deleted_at`,
      )
      .bind(appUserId, now),
  ];
}

/** «Borrar mis datos del plan»: its health form and the plan Marcos delivered for it, every version and its PDF (all health content). */
export async function deleteServiceIntake(db: D1Database, serviceId: string): Promise<void> {
  // The plan's PDF (migration 0020, audit point 53) goes first: it is found through the plan deleted below.
  const planFiles = "SELECT f.id FROM chat_files f JOIN coach_plans p ON p.id = f.plan_id AND p.app_user_id = f.app_user_id WHERE p.service_id = ?";
  await db.batch([
    db.prepare(`DELETE FROM chat_file_parts WHERE file_id IN (${planFiles})`).bind(serviceId),
    db.prepare(`DELETE FROM chat_files WHERE id IN (${planFiles})`).bind(serviceId),
    db.prepare("DELETE FROM plan_intakes WHERE service_id = ?").bind(serviceId),
    db.prepare("DELETE FROM coach_plan_versions WHERE plan_id IN (SELECT id FROM coach_plans WHERE service_id = ?)").bind(serviceId),
    db.prepare("DELETE FROM coach_plans WHERE service_id = ?").bind(serviceId),
  ]);
}

/** Account deletion (phase C): the health forms of every service of the account. */
export function deleteAccountIntakeStatement(db: D1Database, appUserId: string): D1PreparedStatement {
  return db.prepare("DELETE FROM plan_intakes WHERE service_id IN (SELECT id FROM plan_services WHERE app_user_id = ?)").bind(appUserId);
}
