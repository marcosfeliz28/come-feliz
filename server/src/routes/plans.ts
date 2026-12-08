/**
 * «Retos y planes», phase B (docs/FASE_B.md, docs/API.md «Retos y planes»). All POST, with the phone's
 * session (`Authorization: Bearer`) and a linked account: the session's `sub` must be an account.
 *
 *   POST /v1/plans/sync      { refresh? }                     → { serverTime, accountEpoch, purchasesChecked, services }
 *   POST /v1/plans/activate  { serviceId, startDate }         → { serverTime, service }
 *   POST /v1/plans/pause     { serviceId }                    → { serverTime, service }
 *   POST /v1/plans/resume    { serviceId }                    → { serverTime, service }
 *   POST /v1/plans/events    { events: [...] }                → { serverTime, accepted, rejected }
 *   POST /v1/plans/delete    { serviceId }                    → { ok: true, epoch }
 *   POST /v1/plans/capacity  { product, hold? }               → { serverTime, limit, used, full, resetsAt, held, limited }
 *   POST /v1/plans/capacity/release {}                         → { serverTime, released }
 *
 * With PLANS_ENABLED off every route answers 503 not_enabled before anything else. The purchases come from
 * RevenueCat, never from the phone; if RevenueCat fails, sync still answers with what the server has
 * (`purchasesChecked: false`). Each service carries a «valid until» signed with PLANS_SIGNING_KEY.
 * Nothing identifying is logged.
 */
import type { Env } from "../env";
import { plansEnabled, revenueCatTimeoutMs, reviewDemoEnabled, secret } from "../env";
import { hourBucket } from "../lib/dates";
import { HttpError, isRecord, json, rateLimited, readJsonBody } from "../lib/http";
import {
  accountEpoch,
  activate,
  applyEvents,
  applyRefunds,
  applyTime,
  deleteServiceData,
  deleteServiceIntake,
  deliveryStart,
  ensureServices,
  getService,
  isAccount,
  listServices,
  marksOf,
  type MarkRow,
  otherRunningPlan,
  pause,
  recordPurchases,
  reaskMissingRenewalForms,
  recordToolPurchases,
  renewalFormTooOld,
  resume,
  type ServiceRow,
} from "../lib/planStore";
import { coachIdOf } from "../lib/coaches";
import { checkCapacity, releaseHold } from "../lib/planCapacity";
import { isAllowedStartDate, MAX_EVENTS_PER_REQUEST, parseEvent, productInfo, signFields, signingKey, validUntil } from "../lib/plans";
import { fetchSubscriber, RevenueCatError } from "../lib/revenuecat";
import { requireSession } from "../lib/session";
import { reserveAttempt } from "../lib/usage";

const SMALL_BODY_BYTES = 2 * 1024;
const EVENTS_BODY_BYTES = 96 * 1024;

/** Requests per app user id per clock hour. */
export const PLANS_LIMITS = { sync: 60, events: 240, change: 30, intake: 10 } as const;

export interface PlansDeps {
  now?: () => number;
  fetchImpl?: typeof fetch;
}

interface Caller {
  appUserId: string;
  now: number;
}

async function start(request: Request, env: Env, deps: PlansDeps, limiter: keyof typeof PLANS_LIMITS): Promise<Caller> {
  if (!plansEnabled(env)) throw new HttpError(503, "not_enabled", "Los retos y planes todavía no están disponibles.");
  const now = (deps.now ?? Date.now)();
  const appUserId = await requireSession(request, env, now);
  if (!(await isAccount(env.DB, appUserId))) {
    throw new HttpError(403, "account_required", "Para los retos y planes necesitas iniciar sesión con Apple o Google.");
  }
  if ((await reserveAttempt(env.DB, `plans-${limiter}:${appUserId}`, hourBucket(now), PLANS_LIMITS[limiter])) === null) {
    throw rateLimited(`plans_${limiter}`);
  }
  return { appUserId, now };
}

async function keyOrFail(env: Env): Promise<CryptoKey> {
  const key = await signingKey(env.PLANS_SIGNING_KEY);
  if (!key) throw new HttpError(503, "not_configured", "El servidor no está configurado.");
  return key;
}

/** A service as the app receives it, with its marks and its signed validity. */
async function view(db: D1Database, s: ServiceRow, marks: readonly MarkRow[], key: CryptoKey, now: number) {
  const until = validUntil(s.state, s.end_date, now);
  const fields = {
    appUserId: s.app_user_id,
    id: s.id,
    product: s.product,
    state: s.state,
    startDate: s.start_date,
    endDate: s.end_date,
    validUntil: until,
    epoch: s.epoch,
    serverTime: now,
  };
  return {
    id: s.id,
    product: s.product,
    kind: s.kind,
    state: s.state,
    round: s.round,
    template: s.template,
    startDate: s.start_date,
    endDate: s.end_date,
    pausesUsed: s.pauses_used,
    pausedAt: s.paused_at,
    epoch: s.epoch,
    validUntil: until,
    serverTime: now,
    signature: await signFields(key, fields),
    // Who attends it (audit point 65): shown to the client, outside the signed text on purpose (a display label; adding
    // it to the signature would make every installed app reject the services as «bad_signature»).
    coach: coachIdOf(s.coach),
    // Outside the signature too (display only): when the 2-business-day delivery countdown started (its own form, or the
    // payment of a renewal that reuses the earlier form; null while a form is still needed), and whether it renews a plan.
    dueFrom: await deliveryStart(db, s),
    renewal: !!s.renewal_of,
    // DM-03, display only: a renewal whose earlier form was more than 6 months old asks for a new one (the app says why).
    formTooOld: !!s.renewal_of && s.state === "form_pending" ? await renewalFormTooOld(db, s.id) : false,
    marks: s.state === "deleted" ? [] : marks.map((m) => ({ target: m.target, done: m.done === 1 })),
  };
}

async function oneService(env: Env, caller: Caller, id: string, key: CryptoKey) {
  const s = await getService(env.DB, caller.appUserId, id);
  if (!s) throw new HttpError(404, "not_found", "No encontramos ese reto o plan.");
  const marks = (await marksOf(env.DB, [s.id])).get(s.id) ?? [];
  return { serverTime: caller.now, service: await view(env.DB, s, marks, key, caller.now) };
}

export function serviceIdOf(body: unknown): string {
  const id = isRecord(body) ? body.serviceId : undefined;
  if (typeof id !== "string" || !/^[A-Za-z0-9_-]{8,64}$/.test(id)) throw new HttpError(400, "bad_request", "Falta el reto o plan.");
  return id;
}

/**
 * Reads the account's purchases from RevenueCat and applies them: new purchases get their service, refunds end
 * theirs. Used by /v1/plans/sync and by the RevenueCat webhook (routes/webhooks.ts), so a refund or a purchase
 * reaches the Central without waiting for the client to open the app. Idempotent. Throws RevenueCatError.
 */
export async function refreshPlanPurchases(env: Env, appUserId: string, rcKey: string, fetchImpl: typeof fetch, now: number): Promise<void> {
  const info = await fetchSubscriber(appUserId, rcKey, fetchImpl, now, revenueCatTimeoutMs(env));
  await recordPurchases(env.DB, appUserId, info.planPurchases, now);
  await recordToolPurchases(env.DB, appUserId, info.toolPurchases ?? [], now);
  // A plan bought with a held slot (planCapacity.ts) now counts as a service: its hold is released.
  if ((await ensureServices(env.DB, appUserId, now, { reviewDemo: reviewDemoEnabled(env) })) > 0) await releaseHold(env.DB, appUserId);
  await applyRefunds(env.DB, appUserId, now);
}

/**
 * POST /v1/plans/capacity { product, hold? } — whether a new coach plan can be bought this week (owner, 7 Dec 2026: weekly
 * limit, 10 by default, set in the Central). With `hold: true` and a free slot, the slot is held for 30 minutes so the client
 * can pay; the app never opens the store's sheet when `full` is true. Retos: never limited.
 */
export async function handlePlansCapacity(request: Request, env: Env, deps: PlansDeps = {}): Promise<Response> {
  const caller = await start(request, env, deps, "change");
  const body = await readJsonBody(request, SMALL_BODY_BYTES, "payload_too_large");
  const product = isRecord(body) ? body.product : undefined;
  if (typeof product !== "string" || !productInfo(product)) throw new HttpError(400, "bad_request", "Producto no válido.");
  const hold = isRecord(body) && body.hold === true;
  const cap = await checkCapacity(env.DB, caller.appUserId, product, hold, caller.now);
  return json({ serverTime: caller.now, ...cap });
}

/**
 * POST /v1/plans/capacity/release {} — the app gives back its weekly slot as soon as the store's payment was cancelled or
 * certainly failed (decision of 8 Dec 2026, L1-07), instead of waiting for the 30-minute expiry. Same session, account and
 * rate limit as the hold. Only the caller's own hold, chosen by its session, never by anything in the body: nobody can
 * release another client's slot. Idempotent: releasing nothing answers `released: false`.
 */
export async function handlePlansReleaseHold(request: Request, env: Env, deps: PlansDeps = {}): Promise<Response> {
  const caller = await start(request, env, deps, "change");
  await readJsonBody(request, SMALL_BODY_BYTES, "payload_too_large", true);
  const released = await releaseHold(env.DB, caller.appUserId);
  return json({ serverTime: caller.now, released });
}

/** POST /v1/plans/sync — registers new purchases and refunds, then lists the account's services. */
export async function handlePlansSync(request: Request, env: Env, deps: PlansDeps = {}): Promise<Response> {
  const caller = await start(request, env, deps, "sync");
  await readJsonBody(request, SMALL_BODY_BYTES, "payload_too_large", true);
  const key = await keyOrFail(env);
  const rcKey = secret(env.REVENUECAT_SECRET_KEY);
  if (!rcKey) throw new HttpError(503, "not_configured", "El servidor no está configurado.");

  let purchasesChecked = true;
  try {
    await refreshPlanPurchases(env, caller.appUserId, rcKey, deps.fetchImpl ?? fetch, caller.now);
  } catch (err) {
    if (!(err instanceof RevenueCatError)) throw err;
    // What the server already has is still valid; new purchases and refunds wait for the next sync.
    console.error({ event: "plans_revenuecat_error", kind: err.kind, status: err.status ?? null });
    purchasesChecked = false;
  }
  await applyTime(env.DB, caller.appUserId, caller.now);
  // A renewal whose reused form was deleted asks for the form again (it never waits «in review» with no form).
  await reaskMissingRenewalForms(env.DB, caller.now, caller.appUserId);

  const services = await listServices(env.DB, caller.appUserId);
  const marks = await marksOf(env.DB, services.map((s) => s.id));
  return json({
    serverTime: caller.now,
    accountEpoch: await accountEpoch(env.DB, caller.appUserId),
    purchasesChecked,
    services: await Promise.all(services.map((s) => view(env.DB, s, marks.get(s.id) ?? [], key, caller.now))),
  });
}

/** POST /v1/plans/activate — the client chooses day 1 (today or tomorrow). */
export async function handlePlansActivate(request: Request, env: Env, deps: PlansDeps = {}): Promise<Response> {
  const caller = await start(request, env, deps, "change");
  const body = await readJsonBody(request, SMALL_BODY_BYTES, "payload_too_large");
  const id = serviceIdOf(body);
  const startDate = isRecord(body) ? body.startDate : undefined;
  if (typeof startDate !== "string" || !isAllowedStartDate(startDate, caller.now)) {
    throw new HttpError(400, "bad_start_date", "El día 1 tiene que ser hoy o mañana.");
  }
  const key = await keyOrFail(env);
  const s = await getService(env.DB, caller.appUserId, id);
  if (!s) throw new HttpError(404, "not_found", "No encontramos ese reto o plan.");
  // Never two plans at once (audit E9): a renewal starts once the plan it continues has ended.
  if (s.state === "delivered" && (await otherRunningPlan(env.DB, s))) {
    throw new HttpError(409, "plan_running", "Ya tienes otro plan en curso. Este empieza cuando termine el actual.", { state: s.state });
  }
  if (!(await activate(env.DB, s, startDate, caller.now))) {
    throw new HttpError(409, "wrong_state", "Este reto o plan no se puede empezar ahora.", { state: s.state });
  }
  return json(await oneService(env, caller, id, key));
}

/** POST /v1/plans/pause — a running plan, once, up to 14 days. */
export async function handlePlansPause(request: Request, env: Env, deps: PlansDeps = {}): Promise<Response> {
  const caller = await start(request, env, deps, "change");
  const id = serviceIdOf(await readJsonBody(request, SMALL_BODY_BYTES, "payload_too_large"));
  const key = await keyOrFail(env);
  const s = await getService(env.DB, caller.appUserId, id);
  if (!s) throw new HttpError(404, "not_found", "No encontramos ese reto o plan.");
  if (!(await pause(env.DB, s, caller.now))) {
    throw new HttpError(409, "cannot_pause", "Solo un plan en curso se puede pausar, y una sola vez.", { state: s.state });
  }
  return json(await oneService(env, caller, id, key));
}

/** POST /v1/plans/resume — ends the pause; the days it lasted move the last day. */
export async function handlePlansResume(request: Request, env: Env, deps: PlansDeps = {}): Promise<Response> {
  const caller = await start(request, env, deps, "change");
  const id = serviceIdOf(await readJsonBody(request, SMALL_BODY_BYTES, "payload_too_large"));
  const key = await keyOrFail(env);
  const s = await getService(env.DB, caller.appUserId, id);
  if (!s) throw new HttpError(404, "not_found", "No encontramos ese reto o plan.");
  if (!(await resume(env.DB, s, caller.now))) {
    throw new HttpError(409, "wrong_state", "Este plan no está pausado.", { state: s.state });
  }
  return json(await oneService(env, caller, id, key));
}

/** POST /v1/plans/events — the phone's queue of marks; each event applied once, in the server's order. */
export async function handlePlansEvents(request: Request, env: Env, deps: PlansDeps = {}): Promise<Response> {
  const caller = await start(request, env, deps, "events");
  const body = await readJsonBody(request, EVENTS_BODY_BYTES, "payload_too_large");
  const list = isRecord(body) ? body.events : undefined;
  if (!Array.isArray(list)) throw new HttpError(400, "bad_request", "Faltan los eventos.");
  if (list.length > MAX_EVENTS_PER_REQUEST) throw new HttpError(413, "too_many_events", "Demasiados eventos en un envío.", { max: MAX_EVENTS_PER_REQUEST });
  const events = [];
  const rejected: { id: string; reason: string }[] = [];
  for (const raw of list) {
    const e = parseEvent(raw);
    if (e) events.push(e);
    else if (isRecord(raw) && typeof raw.id === "string" && raw.id.length <= 64) rejected.push({ id: raw.id, reason: "bad_event" });
  }
  const result = await applyEvents(env.DB, caller.appUserId, events, caller.now);
  return json({ serverTime: caller.now, accepted: result.accepted, rejected: [...rejected, ...result.rejected] });
}

/** POST /v1/plans/delete — «Borrar mis datos del plan». */
export async function handlePlansDelete(request: Request, env: Env, deps: PlansDeps = {}): Promise<Response> {
  const caller = await start(request, env, deps, "change");
  const id = serviceIdOf(await readJsonBody(request, SMALL_BODY_BYTES, "payload_too_large"));
  const s = await getService(env.DB, caller.appUserId, id);
  if (!s) throw new HttpError(404, "not_found", "No encontramos ese reto o plan.");
  const epoch = s.state === "deleted" ? s.epoch : await deleteServiceData(env.DB, s, caller.now);
  // The health form goes too (migration 0018), in its own statement; it runs even when the service was already
  // deleted, so a retry after a failure finishes the job. A failure is said, so the phone asks again.
  try {
    await deleteServiceIntake(env.DB, s.id);
  } catch {
    console.error({ event: "plan_intake_delete_failed" });
    throw new HttpError(503, "delete_failed", "No pudimos borrar todo. Inténtalo de nuevo.");
  }
  // A renewal that was reusing this form now needs a new one: the app asks for it (the next sync repeats this if it fails).
  await reaskMissingRenewalForms(env.DB, caller.now, caller.appUserId).catch(() => undefined);
  return json({ ok: true, epoch });
}
