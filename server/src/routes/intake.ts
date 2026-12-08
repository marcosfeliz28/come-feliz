/**
 * «Retos y planes», phase C (docs/FASE_C_PLAN_PERSONALIZADO.md, «Datos y servidor»): the health form of a
 * personalized plan and the coach's side of its service. The phone encrypts the form (cf-box-v1) for Marcos and
 * for the client; the server stores the box and cannot read it. With PLANS_ENABLED off every route answers 503
 * not_enabled before anything else.
 *
 *   Client (phone session + linked account):
 *   POST /v1/plans/intake { serviceId, box }                      → { ok, state, serverTime, intakeAt }
 *     intakeAt: when the server first received this plan's form (a corrected form does not move it): the client
 *     shows «Tu plan llega a más tardar el …» from it (src/lib/planDelivery.ts, 2 business days).
 *   Coach's desktop program (signed, like /v1/coach-app/threads):
 *   POST /v1/coach-app/services                                   → { services }
 *     each { id, client, product, state, weeks, createdAt, startDate, endDate, hasIntake, intakeAt, dueFrom, reusesForm, formTooOld, coach, locale,
 *            adjustmentDays, nextAdjustment }
 *     adjustmentDays: the plan days of the coach's adjustment, every 28 days from day 1 and never the last day ([] for 4
 *     weeks, [28] for 8, [28, 56] for 12; L3-05, src/lib/planAdjustments.ts); nextAdjustment: { day, date } of the next one
 *     for a running or paused plan (date YYYY-MM-DD in Dominican time, null while paused), or null
 *     dueFrom: when the 2-business-day delivery countdown started: the form's arrival, or the payment of a renewal that
 *     reuses the earlier form (reusesForm: true); null while a form is still needed
 *     formTooOld: a renewal whose earlier form was more than 6 months old when it was paid, so a new form was asked (DM-03)
 *     coach: "marcos" | "genesis", who attends it (audit point 65); locale: the language of the client's phone as its
 *     push registration said ("es" | "en"), or null when unknown (the Central's plan PDF follows it, audit point 53)
 *   POST /v1/coach-app/intake { serviceId }                       → { box, updatedAt } or 404
 *   POST /v1/coach-app/service-status { serviceId, to }           → { ok, state, notified }
 *     to: "delivered" | "not_viable", only from «in_review» (src/lib/planService.ts, the server's steps)
 *   POST /v1/coach-app/service-coach { serviceId, coach }         → { ok, coach }
 *     who attends a personalized plan: "marcos" | "genesis" (docs/DISENO-DOS-COACHES.md). Any state but «deleted».
 *   POST /v1/coach-app/service-history { serviceId }              → { history }
 *     what the Central did on that plan (state changes, coach, new versions), newest first; insert-only (migration 0024)
 *
 * The notice to the client carries no content. Nothing identifying is logged.
 */
import type { Env } from "../env";
import { plansEnabled } from "../env";
import { parseBox, SERVICE_ID } from "../lib/chat";
import { auditCoachChange, auditStateChange, planLimitHistory, serviceHistory } from "../lib/centralAudit";
import { coachIdOf, isCoachId } from "../lib/coaches";
import { hourBucket } from "../lib/dates";
import { HttpError, isRecord, json, rateLimited, readJsonBody } from "../lib/http";
import { getService, intakeOwner, isAccount, reaskMissingRenewalForms, renewalFormTooOld } from "../lib/planStore";
import { drDate, productInfo } from "../lib/plans";
import { isPlanLimit, setWeeklyPlanLimit, weekBounds, weeklyPlanLimit } from "../lib/planCapacity";
import { lineOf, serviceLabel, toolLabel } from "../../../src/lib/serviceCatalog";
import { adjustmentDays, nextAdjustment } from "../../../src/lib/planAdjustments";
import { requireSession } from "../lib/session";
import { reserveAttempt } from "../lib/usage";
import { type ChatDeps, coachBoxKey, coachRequest, notifyClient } from "./chat";
import { PLANS_LIMITS, serviceIdOf, type PlansDeps } from "./plans";

/** The form's box is at most 60 000 characters of ciphertext; the JSON around it fits in 96 KB. */
const INTAKE_BODY_BYTES = 96 * 1024;
const SMALL_BODY_BYTES = 2 * 1024;

/** The coach's moves on a service of a plan: in_review → delivered | not_viable (src/lib/planService.ts). */
const COACH_TARGETS = ["delivered", "not_viable"] as const;

/** Whether the coach's program may move a service from `from` to `to`: only the two steps out of «in_review». */
export function coachMayMove(from: string, to: string): boolean {
  return from === "in_review" && (COACH_TARGETS as readonly string[]).includes(to);
}

function enabledOrFail(env: Env): void {
  if (!plansEnabled(env)) throw new HttpError(503, "not_enabled", "Los retos y planes todavía no están disponibles.");
}

async function chatKeyOf(db: D1Database, appUserId: string): Promise<string | null> {
  const row = await db.prepare("SELECT box_public_key FROM chat_keys WHERE app_user_id = ?").bind(appUserId).first<{ box_public_key: string }>();
  return row?.box_public_key ?? null;
}

/**
 * Stores the form and moves the service from «form_pending» to «in_review» in one transaction. The insert only
 * happens while the service is still waiting for its form (a delivered plan keeps its form), so a race with the
 * coach's program can't change a delivered plan. Returns false if the service was not in one of those states.
 */
async function saveIntake(db: D1Database, serviceId: string, appUserId: string, box: string, now: number): Promise<boolean> {
  const [saved] = await db.batch([
    db
      .prepare(
        `INSERT INTO plan_intakes (service_id, box, created_at, updated_at)
         SELECT ?, ?, ?, ? FROM plan_services
          WHERE id = ? AND app_user_id = ? AND kind = 'plan' AND state IN ('form_pending', 'in_review')
         ON CONFLICT(service_id) DO UPDATE SET box = excluded.box, updated_at = excluded.updated_at`,
      )
      .bind(serviceId, box, now, now, serviceId, appUserId),
    db
      .prepare("UPDATE plan_services SET state = 'in_review', updated_at = ? WHERE id = ? AND app_user_id = ? AND state = 'form_pending'")
      .bind(now, serviceId, appUserId),
  ]);
  return (saved?.meta.changes ?? 0) > 0;
}

/** POST /v1/plans/intake — the client's health form (a new one replaces the last while the plan is not delivered). */
export async function handlePlansIntake(request: Request, env: Env, deps: PlansDeps = {}): Promise<Response> {
  enabledOrFail(env);
  const now = (deps.now ?? Date.now)();
  const appUserId = await requireSession(request, env, now);
  if (!(await isAccount(env.DB, appUserId))) {
    throw new HttpError(403, "account_required", "Para los retos y planes necesitas iniciar sesión con Apple o Google.");
  }
  if ((await reserveAttempt(env.DB, `plans-intake:${appUserId}`, hourBucket(now), PLANS_LIMITS.intake)) === null) {
    throw rateLimited("plans_intake");
  }
  const body = await readJsonBody(request, INTAKE_BODY_BYTES, "payload_too_large");
  const id = serviceIdOf(body);
  const s = await getService(env.DB, appUserId, id);
  if (!s) throw new HttpError(404, "not_found", "No encontramos ese reto o plan.");
  if (s.kind !== "plan") throw new HttpError(409, "not_a_plan", "Solo un plan personalizado tiene formulario.", { state: s.state });
  if (s.state !== "form_pending" && s.state !== "in_review") {
    throw new HttpError(409, "wrong_state", "El formulario ya no se puede cambiar.", { state: s.state });
  }
  const raw = isRecord(body) ? body.box : undefined;
  const box = parseBox(raw, "intake");
  const mine = await chatKeyOf(env.DB, appUserId);
  if (!mine) throw new HttpError(409, "key_required", "Primero registra la llave del teléfono.");
  if (box.from !== mine) throw new HttpError(400, "wrong_sender", "El formulario no viene de la llave registrada.");
  if (!box.keys.some((k) => k.to === coachBoxKey(env))) {
    throw new HttpError(400, "wrong_recipient", "El formulario no está cifrado para el coach.");
  }
  if (!(await saveIntake(env.DB, id, appUserId, JSON.stringify(box), now))) {
    const latest = await getService(env.DB, appUserId, id);
    throw new HttpError(409, "wrong_state", "El formulario ya no se puede cambiar.", { state: latest?.state ?? null });
  }
  const first = await env.DB.prepare("SELECT created_at FROM plan_intakes WHERE service_id = ?").bind(id).first<{ created_at: number }>();
  return json({ ok: true, state: s.state === "form_pending" ? "in_review" : s.state, serverTime: now, intakeAt: first?.created_at ?? now });
}

/* ---------- coach's desktop program ---------- */

/** The coach's routes: the plans switch first, then the signed request. */
async function coachGate(request: Request, env: Env, deps: ChatDeps, maxBody: number) {
  enabledOrFail(env);
  return coachRequest(request, env, deps, maxBody);
}

function serviceIdFromCoach(body: Record<string, unknown>): string {
  const id = body.serviceId;
  if (typeof id !== "string" || !SERVICE_ID.test(id)) throw new HttpError(400, "bad_request", "Falta el reto o plan.");
  return id;
}

/** Length of a plan product in weeks (a plan_8 is 8 weeks); null for an unknown product. */
function productWeeks(product: string): number | null {
  const days = productInfo(product)?.days;
  return days ? days / 7 : null;
}

/**
 * POST /v1/coach-app/services { includeTest? } — the plans to work on: their state, whether they have a form and when it
 * first arrived (the Central counts the 2 business days from it), and the dates of a started plan. Never their content.
 *
 * Sandbox purchases (Apple's reviewer, TestFlight, Google's test accounts: `plan_purchases.sandbox`, planStore.ts) are not
 * real jobs: left out unless `includeTest: true`, and then marked `test: true` so the Central shows them as «Prueba» and
 * never counts them as late. A service whose purchase row is missing (none today) counts as real.
 */
export async function handleCoachServices(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
  const c = await coachGate(request, env, deps, SMALL_BODY_BYTES);
  const includeTest = c.body.includeTest === true;
  // A renewal whose reused form was deleted goes back to «form_pending» first: the client is asked for the form again, so
  // the list never shows a renewal «in review» with no form to work from.
  await reaskMissingRenewalForms(env.DB, c.now);
  const { results } = await env.DB.prepare(
    `SELECT s.id, s.app_user_id AS client, s.product, s.state, s.created_at AS createdAt, s.start_date AS startDate,
            s.end_date AS endDate, i.created_at AS intakeAt, s.coach AS coach, t.locale AS locale,
            COALESCE(p.sandbox, 0) AS sandbox, s.renewal_of AS renewalOf, p.purchased_at AS purchasedAt
       FROM plan_services s LEFT JOIN plan_intakes i ON i.service_id = s.id
       LEFT JOIN push_tokens t ON t.app_user_id = s.app_user_id
       LEFT JOIN plan_purchases p ON p.purchase_key = s.purchase_key
      WHERE s.kind = 'plan' AND s.state <> 'deleted' AND (? = 1 OR COALESCE(p.sandbox, 0) = 0)
      ORDER BY s.created_at DESC, s.id LIMIT 1000`,
  )
    .bind(includeTest ? 1 : 0)
    .all<{ id: string; client: string; product: string; state: string; createdAt: number; startDate: string | null; endDate: string | null; intakeAt: number | null; coach: string | null; locale: string | null; sandbox: number; renewalOf: string | null; purchasedAt: number | null }>();
  // Plans that are still open, per client: a second one at the same time is flagged (audit E9) unless it renews the first.
  const open = new Map<string, { id: string; renewalOf: string | null }[]>();
  for (const r of results) {
    if (!OPEN_PLAN_STATES.includes(r.state)) continue;
    open.set(r.client, [...(open.get(r.client) ?? []), { id: r.id, renewalOf: r.renewalOf }]);
  }
  const concurrent = (r: { id: string; client: string; renewalOf: string | null; state: string }) =>
    OPEN_PLAN_STATES.includes(r.state) && (open.get(r.client) ?? []).some((o) => o.id !== r.id && o.id !== r.renewalOf && o.renewalOf !== r.id);
  // A renewal uses the form of the plan it renews (followed back through renewal_of). If that form was deleted after the
  // renewal was paid, reaskMissingRenewalForms above already moved it back to «form_pending» (the client fills it again).
  const renewalForm = new Map<string, boolean>();
  // DM-03: a renewal whose earlier form was more than 6 months old when it was paid asked for a new one (Central note).
  const formTooOld = new Set<string>();
  for (const r of results) {
    if (r.renewalOf === null || r.intakeAt !== null) continue;
    renewalForm.set(r.id, (await intakeOwner(env.DB, r.id)) !== null);
    if (await renewalFormTooOld(env.DB, r.id)) formTooOld.add(r.id);
  }
  const today = drDate(c.now);
  return json({
    services: results.map((r) => ({
      id: r.id,
      client: r.client,
      product: r.product,
      // The plan type (Plan completo, Plan Glúteos, Solo rutina, Solo dieta) and its Central label, from the one catalogue.
      line: lineOf(r.product),
      label: serviceLabel(r.product),
      renewalOf: r.renewalOf,
      concurrent: concurrent(r),
      state: r.state,
      weeks: productWeeks(r.product),
      createdAt: r.createdAt,
      startDate: r.startDate,
      endDate: r.endDate,
      // A renewal reuses the form of the plan it renews: it has a form to work from without one of its own.
      hasIntake: r.intakeAt !== null || renewalForm.get(r.id) === true,
      intakeAt: r.intakeAt,
      // When the 2-business-day countdown started (owner, 7 Dec 2026): its own form's arrival, or, for a renewal that reuses
      // the earlier form, the moment the renewal was paid. Null while a form is still needed.
      dueFrom: r.intakeAt ?? (renewalForm.get(r.id) === true ? (r.purchasedAt ?? r.createdAt) : null),
      // The renewal uses the earlier form only while it has none of its own (a form sent again replaces it).
      reusesForm: r.intakeAt === null && renewalForm.get(r.id) === true,
      // DM-03: its earlier form was more than 6 months old, so the client was asked for a new one (still without it).
      formTooOld: formTooOld.has(r.id),
      coach: coachIdOf(r.coach),
      locale: r.locale === "en" || r.locale === "es" ? r.locale : null,
      test: r.sandbox === 1,
      // L3-05: the coach's adjustment every 28 days, and the next one of a running or paused plan (the Central shows it).
      adjustmentDays: adjustmentDays(productInfo(r.product)?.days ?? 0),
      nextAdjustment: nextAdjustment({ state: r.state, startDate: r.startDate, endDate: r.endDate, totalDays: productInfo(r.product)?.days ?? 0, today }),
    })),
    clientPurchases: await clientPurchases(env.DB, includeTest),
  });
}

/** Plan states in which a plan is still open (paid and not over). */
const OPEN_PLAN_STATES = ["form_pending", "in_review", "delivered", "active", "paused"];

/**
 * What else each client bought, for the Central to show read-only (audit §5.5.3): retos (with their state) and tools / photo
 * packs (tool_purchases, migration 0023; refunded ones kept and marked). Test purchases only with includeTest, marked.
 */
async function clientPurchases(db: D1Database, includeTest: boolean) {
  const retos = (
    await db
      .prepare(
        `SELECT s.app_user_id AS client, s.product, s.state, COALESCE(p.purchased_at, s.created_at) AS purchasedAt, p.refunded_at AS refundedAt,
                COALESCE(p.sandbox, 0) AS sandbox
           FROM plan_services s LEFT JOIN plan_purchases p ON p.purchase_key = s.purchase_key
          WHERE s.kind = 'guide' AND s.state <> 'deleted' AND (? = 1 OR COALESCE(p.sandbox, 0) = 0)
          ORDER BY purchasedAt DESC LIMIT 1000`,
      )
      .bind(includeTest ? 1 : 0)
      .all<{ client: string; product: string; state: string; purchasedAt: number; refundedAt: number | null; sandbox: number }>()
  ).results;
  const tools = (
    await db
      .prepare(
        `SELECT app_user_id AS client, product, purchased_at AS purchasedAt, refunded_at AS refundedAt, sandbox FROM tool_purchases
          WHERE (? = 1 OR sandbox = 0) ORDER BY purchased_at DESC LIMIT 1000`,
      )
      .bind(includeTest ? 1 : 0)
      .all<{ client: string; product: string; purchasedAt: number; refundedAt: number | null; sandbox: number }>()
  ).results;
  return [
    ...retos.map((r) => ({ client: r.client, kind: "reto" as const, product: r.product, label: serviceLabel(r.product), state: r.state, purchasedAt: r.purchasedAt, refunded: r.refundedAt !== null, test: r.sandbox === 1 })),
    ...tools.map((r) => ({ client: r.client, kind: "tool" as const, product: r.product, label: toolLabel(r.product), state: null, purchasedAt: r.purchasedAt, refunded: r.refundedAt !== null, test: r.sandbox === 1 })),
  ];
}

/** POST /v1/coach-app/intake — the box of a plan's health form, for the coach to open. */
export async function handleCoachIntake(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
  const c = await coachGate(request, env, deps, SMALL_BODY_BYTES);
  const id = serviceIdFromCoach(c.body);
  // A renewal has no form of its own: it reuses the one of the plan it renews (migration 0023).
  const owner = (await intakeOwner(env.DB, id)) ?? id;
  const row = await env.DB.prepare("SELECT box, updated_at AS updatedAt FROM plan_intakes WHERE service_id = ?").bind(owner).first<{ box: string; updatedAt: number }>();
  if (!row) throw new HttpError(404, "not_found", "Ese plan no tiene formulario.");
  return json({ box: JSON.parse(row.box) as unknown, updatedAt: row.updatedAt });
}

/** POST /v1/coach-app/service-status — «Entregar» (delivered) or «No viable» (not_viable), only from «in_review». */
export async function handleCoachServiceStatus(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
  const c = await coachGate(request, env, deps, SMALL_BODY_BYTES);
  const id = serviceIdFromCoach(c.body);
  const to = c.body.to;
  if (typeof to !== "string" || !(COACH_TARGETS as readonly string[]).includes(to)) {
    throw new HttpError(400, "bad_request", "Estado no válido.");
  }
  const s = await env.DB.prepare("SELECT app_user_id, kind, state, renewal_of FROM plan_services WHERE id = ?")
    .bind(id)
    .first<{ app_user_id: string; kind: string; state: string; renewal_of: string | null }>();
  if (!s || s.kind !== "plan") throw new HttpError(404, "not_found", "No encontramos ese plan.");
  if (!coachMayMove(s.state, to)) throw new HttpError(409, "wrong_state", "Este plan no se puede cambiar a ese estado.", { state: s.state });
  // Never two plans at once for the same client (audit E9): another plan delivered or running blocks delivering this one,
  // unless this one renews it (the renewal then starts when that one ends).
  if (to === "delivered") {
    const other = await env.DB.prepare(
      `SELECT product FROM plan_services WHERE app_user_id = ? AND kind = 'plan' AND state IN ('delivered', 'active', 'paused')
         AND id <> ? AND id IS NOT ? LIMIT 1`,
    )
      .bind(s.app_user_id, id, s.renewal_of)
      .first<{ product: string }>();
    if (other) {
      throw new HttpError(
        409,
        "plan_concurrent",
        `Este cliente ya tiene otro plan en curso (${serviceLabel(other.product)}). Un cliente no puede tener dos planes a la vez: espera a que termine o márcalo como no viable antes de entregar este.`,
        { other: other.product },
      );
    }
  }
  // «Entregar» only once the plan itself was sent and linked to this purchase (plan-put with serviceId).
  if (to === "delivered") {
    const plan = await env.DB.prepare("SELECT 1 AS one FROM coach_plans WHERE service_id = ? AND deleted_at IS NULL LIMIT 1").bind(id).first<{ one: number }>();
    if (!plan) throw new HttpError(409, "plan_missing", "Primero envía el plan de este cliente.");
  }
  // The record of the Central's action (migration 0024) goes in the same transaction, on the same condition.
  const [, moved] = await env.DB.batch([
    auditStateChange(env.DB, id, "in_review", to, c.now),
    env.DB.prepare("UPDATE plan_services SET state = ?, updated_at = ? WHERE id = ? AND state = 'in_review'").bind(to, c.now, id),
  ]);
  if ((moved!.meta.changes ?? 0) === 0) throw new HttpError(409, "wrong_state", "Este plan no se puede cambiar a ese estado.", { state: s.state });
  // The notice says that a plan arrived or was answered, never what is in it.
  const notified = await notifyClient(env, s.app_user_id, deps.fetchImpl ?? fetch, to === "delivered" ? "plan" : "status");
  return json({ ok: true, state: to, notified });
}

/**
 * POST /v1/coach-app/service-coach — who attends a personalized plan (audit point 65). A label: it changes the name the
 * client sees and the Central's «Mis clientes» filter, not who can read anything (one shared Central key).
 */
export async function handleCoachServiceCoach(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
  const c = await coachGate(request, env, deps, SMALL_BODY_BYTES);
  const id = serviceIdFromCoach(c.body);
  const coach = c.body.coach;
  if (!isCoachId(coach)) throw new HttpError(400, "bad_request", "Coach no válido.");
  const [, moved] = await env.DB.batch([
    auditCoachChange(env.DB, id, coach, c.now),
    env.DB.prepare("UPDATE plan_services SET coach = ?, updated_at = ? WHERE id = ? AND kind = 'plan' AND state <> 'deleted'").bind(coach, c.now, id),
  ]);
  if ((moved!.meta.changes ?? 0) === 0) throw new HttpError(404, "not_found", "No encontramos ese plan.");
  return json({ ok: true, coach });
}

/**
 * POST /v1/coach-app/plan-limit { limit? } — the weekly limit on new coach plans (owner, 7 Dec 2026; default 10). Without
 * `limit` it only reads it; with an integer 0–500 it changes it. Also says how many plans were created this week.
 */
export async function handleCoachPlanLimit(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
  const c = await coachGate(request, env, deps, SMALL_BODY_BYTES);
  if (c.body.limit !== undefined) {
    if (!isPlanLimit(c.body.limit)) throw new HttpError(400, "bad_request", "El cupo debe ser un número entero entre 0 y 500.");
    await setWeeklyPlanLimit(env.DB, c.body.limit, c.now);
  }
  const { start, end } = weekBounds(c.now);
  const created = await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM plan_services s LEFT JOIN plan_purchases p ON p.purchase_key = s.purchase_key
      WHERE s.kind = 'plan' AND s.created_at >= ? AND s.created_at < ? AND COALESCE(p.sandbox, 0) = 0`,
  )
    .bind(start, end)
    .first<{ n: number }>();
  return json({ limit: await weeklyPlanLimit(env.DB), usedThisWeek: created?.n ?? 0, resetsAt: end, history: await planLimitHistory(env.DB) });
}

/**
 * POST /v1/coach-app/service-history { serviceId } → { history: [{ seq, action, from, to, coach, source, at }] }, newest first: what
 * the Central did on one plan (migration 0024, read-only). There is no route that changes or deletes these rows.
 */
export async function handleCoachServiceHistory(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
  const c = await coachGate(request, env, deps, SMALL_BODY_BYTES);
  const id = serviceIdFromCoach(c.body);
  return json({ history: await serviceHistory(env.DB, id) });
}
