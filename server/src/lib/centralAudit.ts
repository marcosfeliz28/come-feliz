/**
 * Insert-only record of the Central's actions (migration 0024; audits DS-026, GPT-060, GEM-057): «Entregar» and «No viable»
 * (state changes), the weekly limit on new plans, who attends a plan and each new version of a delivered plan, plus the two
 * state changes the Central sees but does not make (a store refund, a renewal asked for its form again; `source`). Every
 * statement here only INSERTs; the server has no route that updates or deletes a row (a trigger refuses updates), and rows
 * go only with the client's account deletion (lib/accounts.ts). No content is recorded: states, numbers and coach ids.
 *
 * Each row is written in the same batch (one transaction) as the change it records, with INSERT … SELECT on the same
 * condition as the change, so a change that does not happen leaves no row and a row never exists without its change.
 */
import { DEFAULT_COACH } from "./coaches";

export type AuditAction = "state" | "plan_limit" | "coach" | "plan_version";
/** Who made the change: the Central, a store refund (RevenueCat), or the server on its own (a renewal asked for its form again). */
export type AuditSource = "central" | "store" | "server";

export type AuditRow = {
  seq: number;
  action: AuditAction;
  from: string | null;
  to: string | null;
  coach: string | null;
  source: AuditSource;
  at: number;
};

/** How many rows of one plan's history the Central reads (newest first). */
export const AUDIT_HISTORY_LIMIT = 50;

/**
 * The row for a state change of a service, recorded only if the service is in `from` now (the same condition as the
 * UPDATE that follows it in the batch). The coach is the one attending the plan (a label).
 */
export function auditStateChange(db: D1Database, serviceId: string, from: string, to: string, now: number): D1PreparedStatement {
  return db
    .prepare(
      `INSERT INTO central_audit (service_id, app_user_id, action, from_value, to_value, coach, created_at)
       SELECT id, app_user_id, 'state', state, ?, COALESCE(coach, ?), ? FROM plan_services WHERE id = ? AND state = ?`,
    )
    .bind(to, DEFAULT_COACH, now, serviceId, from);
}

/**
 * The rows for a store refund of an account's services (lib/planStore.ts applyRefunds): every plan service the refund ends,
 * on exactly the UPDATE's condition. Must run before that UPDATE in the same batch.
 */
export function auditRefunds(db: D1Database, appUserId: string, now: number): D1PreparedStatement {
  return db
    .prepare(
      `INSERT INTO central_audit (service_id, app_user_id, action, from_value, to_value, coach, source, created_at)
       SELECT id, app_user_id, 'state', state, 'refunded', COALESCE(coach, ?), 'store', ? FROM plan_services
        WHERE app_user_id = ? AND kind = 'plan' AND state NOT IN ('refunded', 'deleted')
          AND purchase_key IN (SELECT purchase_key FROM plan_purchases WHERE refunded_at IS NOT NULL)`,
    )
    .bind(DEFAULT_COACH, now, appUserId);
}

/** The row for a renewal sent back to «form_pending» by the server (its reused form was deleted), on the UPDATE's condition. */
export function auditReaskForm(db: D1Database, serviceId: string, now: number): D1PreparedStatement {
  return db
    .prepare(
      `INSERT INTO central_audit (service_id, app_user_id, action, from_value, to_value, coach, source, created_at)
       SELECT id, app_user_id, 'state', state, 'form_pending', COALESCE(coach, ?), 'server', ? FROM plan_services WHERE id = ? AND state = 'in_review'`,
    )
    .bind(DEFAULT_COACH, now, serviceId);
}

/** The row for a change of who attends a plan, recorded only if it really changes (same condition as the UPDATE). */
export function auditCoachChange(db: D1Database, serviceId: string, to: string, now: number): D1PreparedStatement {
  return db
    .prepare(
      `INSERT INTO central_audit (service_id, app_user_id, action, from_value, to_value, coach, created_at)
       SELECT id, app_user_id, 'coach', COALESCE(coach, ?1), ?2, ?2, ?3 FROM plan_services
        WHERE id = ?4 AND kind = 'plan' AND state <> 'deleted' AND COALESCE(coach, ?1) <> ?2`,
    )
    .bind(DEFAULT_COACH, to, now, serviceId);
}

/**
 * The row for a change of the weekly limit (no client): from the stored value (NULL = the default in code) to `to`,
 * recorded only when the value changes. Must run before the upsert of coach_settings in the same batch.
 */
export function auditPlanLimit(db: D1Database, key: string, to: number, now: number): D1PreparedStatement {
  return db
    .prepare(
      `INSERT INTO central_audit (service_id, app_user_id, action, from_value, to_value, coach, created_at)
       SELECT NULL, NULL, 'plan_limit', (SELECT value FROM coach_settings WHERE key = ?1), ?2, NULL, ?3
        WHERE COALESCE((SELECT value FROM coach_settings WHERE key = ?1), '') <> ?2`,
    )
    .bind(key, String(to), now);
}

/**
 * The row for a new version of a plan linked to a service (plans without a service have no Central history). Runs after the
 * UPDATE of coach_plans in the same batch: recorded only if the plan now is version `to`.
 */
export function auditPlanVersion(db: D1Database, planId: string, from: number, to: number, now: number): D1PreparedStatement {
  return db
    .prepare(
      `INSERT INTO central_audit (service_id, app_user_id, action, from_value, to_value, coach, created_at)
       SELECT s.id, s.app_user_id, 'plan_version', ?, ?, COALESCE(s.coach, ?), ? FROM coach_plans p
         JOIN plan_services s ON s.id = p.service_id AND s.app_user_id = p.app_user_id
        WHERE p.id = ? AND p.version = ? AND p.updated_at = ? AND p.deleted_at IS NULL`,
    )
    .bind(String(from), String(to), DEFAULT_COACH, now, planId, to, now);
}

/** One plan's history for the Central, newest first (the weekly-limit changes belong to no plan). */
export async function serviceHistory(db: D1Database, serviceId: string): Promise<AuditRow[]> {
  const { results } = await db
    .prepare(
      `SELECT seq, action, from_value, to_value, coach, source, created_at FROM central_audit WHERE service_id = ?
        ORDER BY seq DESC LIMIT ?`,
    )
    .bind(serviceId, AUDIT_HISTORY_LIMIT)
    .all<{ seq: number; action: AuditAction; from_value: string | null; to_value: string | null; coach: string | null; source: AuditSource; created_at: number }>();
  return results.map((r) => ({ seq: r.seq, action: r.action, from: r.from_value, to: r.to_value, coach: r.coach, source: r.source, at: r.created_at }));
}

/** The last changes of the weekly limit, newest first. */
export async function planLimitHistory(db: D1Database, limit = 10): Promise<AuditRow[]> {
  const { results } = await db
    .prepare("SELECT seq, action, from_value, to_value, coach, source, created_at FROM central_audit WHERE action = 'plan_limit' ORDER BY seq DESC LIMIT ?")
    .bind(limit)
    .all<{ seq: number; action: AuditAction; from_value: string | null; to_value: string | null; coach: string | null; source: AuditSource; created_at: number }>();
  return results.map((r) => ({ seq: r.seq, action: r.action, from: r.from_value, to: r.to_value, coach: r.coach, source: r.source, at: r.created_at }));
}
