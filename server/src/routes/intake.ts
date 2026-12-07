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
 *     each { id, client, product, state, weeks, createdAt, startDate, endDate, hasIntake, intakeAt, coach, locale }
 *     coach: "marcos" | "genesis", who attends it (audit point 65); locale: the language of the client's phone as its
 *     push registration said ("es" | "en"), or null when unknown (the Central's plan PDF follows it, audit point 53)
 *   POST /v1/coach-app/intake { serviceId }                       → { box, updatedAt } or 404
 *   POST /v1/coach-app/service-status { serviceId, to }           → { ok, state, notified }
 *     to: "delivered" | "not_viable", only from «in_review» (src/lib/planService.ts, the server's steps)
 *   POST /v1/coach-app/service-coach { serviceId, coach }         → { ok, coach }
 *     who attends a personalized plan: "marcos" | "genesis" (docs/DISENO-DOS-COACHES.md). Any state but «deleted».
 *
 * The notice to the client carries no content. Nothing identifying is logged.
 */
import type { Env } from "../env";
import { plansEnabled } from "../env";
import { parseBox, SERVICE_ID } from "../lib/chat";
import { coachIdOf, isCoachId } from "../lib/coaches";
import { hourBucket } from "../lib/dates";
import { HttpError, isRecord, json, rateLimited, readJsonBody } from "../lib/http";
import { getService, isAccount } from "../lib/planStore";
import { productInfo } from "../lib/plans";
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
  const { results } = await env.DB.prepare(
    `SELECT s.id, s.app_user_id AS client, s.product, s.state, s.created_at AS createdAt, s.start_date AS startDate,
            s.end_date AS endDate, i.created_at AS intakeAt, s.coach AS coach, t.locale AS locale,
            COALESCE(p.sandbox, 0) AS sandbox
       FROM plan_services s LEFT JOIN plan_intakes i ON i.service_id = s.id
       LEFT JOIN push_tokens t ON t.app_user_id = s.app_user_id
       LEFT JOIN plan_purchases p ON p.purchase_key = s.purchase_key
      WHERE s.kind = 'plan' AND s.state <> 'deleted' AND (? = 1 OR COALESCE(p.sandbox, 0) = 0)
      ORDER BY s.created_at DESC, s.id LIMIT 1000`,
  )
    .bind(includeTest ? 1 : 0)
    .all<{ id: string; client: string; product: string; state: string; createdAt: number; startDate: string | null; endDate: string | null; intakeAt: number | null; coach: string | null; locale: string | null; sandbox: number }>();
  return json({
    services: results.map((r) => ({
      id: r.id,
      client: r.client,
      product: r.product,
      state: r.state,
      weeks: productWeeks(r.product),
      createdAt: r.createdAt,
      startDate: r.startDate,
      endDate: r.endDate,
      hasIntake: r.intakeAt !== null,
      intakeAt: r.intakeAt,
      coach: coachIdOf(r.coach),
      locale: r.locale === "en" || r.locale === "es" ? r.locale : null,
      test: r.sandbox === 1,
    })),
  });
}

/** POST /v1/coach-app/intake — the box of a plan's health form, for the coach to open. */
export async function handleCoachIntake(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
  const c = await coachGate(request, env, deps, SMALL_BODY_BYTES);
  const id = serviceIdFromCoach(c.body);
  const row = await env.DB.prepare("SELECT box, updated_at AS updatedAt FROM plan_intakes WHERE service_id = ?").bind(id).first<{ box: string; updatedAt: number }>();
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
  const s = await env.DB.prepare("SELECT app_user_id, kind, state FROM plan_services WHERE id = ?")
    .bind(id)
    .first<{ app_user_id: string; kind: string; state: string }>();
  if (!s || s.kind !== "plan") throw new HttpError(404, "not_found", "No encontramos ese plan.");
  if (!coachMayMove(s.state, to)) throw new HttpError(409, "wrong_state", "Este plan no se puede cambiar a ese estado.", { state: s.state });
  // «Entregar» only once the plan itself was sent and linked to this purchase (plan-put with serviceId).
  if (to === "delivered") {
    const plan = await env.DB.prepare("SELECT 1 AS one FROM coach_plans WHERE service_id = ? AND deleted_at IS NULL LIMIT 1").bind(id).first<{ one: number }>();
    if (!plan) throw new HttpError(409, "plan_missing", "Primero envía el plan de este cliente.");
  }
  const moved = await env.DB.prepare("UPDATE plan_services SET state = ?, updated_at = ? WHERE id = ? AND state = 'in_review'")
    .bind(to, c.now, id)
    .run();
  if ((moved.meta.changes ?? 0) === 0) throw new HttpError(409, "wrong_state", "Este plan no se puede cambiar a ese estado.", { state: s.state });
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
  const moved = await env.DB.prepare("UPDATE plan_services SET coach = ?, updated_at = ? WHERE id = ? AND kind = 'plan' AND state <> 'deleted'")
    .bind(coach, c.now, id)
    .run();
  if ((moved.meta.changes ?? 0) === 0) throw new HttpError(404, "not_found", "No encontramos ese plan.");
  return json({ ok: true, coach });
}
