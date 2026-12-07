/**
 * POST /v1/webhooks/revenuecat — RevenueCat webhook (RevenueCat → Project settings → Integrations →
 * Webhooks). Setup: server/README.md.
 *
 *   - Authorization: RevenueCat sends the configured "Authorization header value" as is; it must be
 *     `Bearer <REVENUECAT_WEBHOOK_SECRET>` (compared in constant time) → otherwise 401 unauthorized.
 *     Secret not configured → 503 not_configured.
 *   - Body: JSON `{ "event": { "id", "type", "app_user_id", "original_app_user_id", "aliases",
 *     "transferred_from", "transferred_to", ... } }`, at most 128 KiB (413) → otherwise 400 bad_request.
 *   - Any event type (INITIAL_PURCHASE, NON_RENEWING_PURCHASE, RENEWAL, CANCELLATION — refunds included —,
 *     EXPIRATION, TRANSFER, TEST, …) drops the cached RevenueCat lookups of every id in the event, so the
 *     next request reads RevenueCat again (and a refunded purchase stops counting). Credits are never
 *     changed here.
 *   - «Retos y planes» (audit point 47): with PLANS_ENABLED and REVENUECAT_SECRET_KEY, each id of the event
 *     that is a linked account (at most WEBHOOK_PLAN_ACCOUNTS) is read again from RevenueCat and its plan
 *     purchases applied at once, as /v1/plans/sync does (routes/plans.ts, refreshPlanPurchases): a refund
 *     ends its service and a new purchase gets one without waiting for the client to open the app. The
 *     server still never believes the event's body: only RevenueCat's own answer counts. If RevenueCat
 *     can't be read, the answer is 503 so RevenueCat delivers the event again; the repeat (a duplicate)
 *     runs this step again, which is idempotent. Otherwise nothing calls RevenueCat here.
 *   - Idempotent by event id (table revenuecat_events): a repeated delivery answers 200 with
 *     `duplicate: true` and changes nothing else.
 * Logs the event type only (never ids).
 */
import type { Env } from "../env";
import { plansEnabled, secret } from "../env";
import { timingSafeEqualStrings } from "../lib/crypto";
import { HttpError, isRecord, json, readJsonBody } from "../lib/http";
import { isAccount } from "../lib/planStore";
import { eventUserIds, RevenueCatError, recordWebhookEvent } from "../lib/revenuecat";
import { refreshPlanPurchases } from "./plans";

export const WEBHOOK_MAX_BODY_BYTES = 128 * 1024;
/** At most this many linked accounts of one event are read again from RevenueCat. */
export const WEBHOOK_PLAN_ACCOUNTS = 3;

export interface WebhookDeps {
  now?: () => number;
  fetchImpl?: typeof fetch;
}

/** Applies the plan purchases and refunds of the event's linked accounts. Returns how many were refreshed. */
async function refreshPlans(env: Env, ids: readonly string[], now: number, fetchImpl: typeof fetch): Promise<number> {
  const rcKey = secret(env.REVENUECAT_SECRET_KEY);
  if (!plansEnabled(env) || !rcKey) return 0;
  const accounts: string[] = [];
  for (const id of ids) {
    if (accounts.length >= WEBHOOK_PLAN_ACCOUNTS) break;
    // Only a linked account can own a plan purchase: an alias or an anonymous id is never given one.
    if (await isAccount(env.DB, id)) accounts.push(id);
  }
  for (const id of accounts) await refreshPlanPurchases(env, id, rcKey, fetchImpl, now);
  return accounts.length;
}

export async function handleRevenueCatWebhook(request: Request, env: Env, deps: WebhookDeps = {}): Promise<Response> {
  const now = (deps.now ?? Date.now)();
  const expected = secret(env.REVENUECAT_WEBHOOK_SECRET)?.trim();
  if (!expected) throw new HttpError(503, "not_configured", "El servidor no está configurado.");

  const header = request.headers.get("Authorization")?.trim() ?? "";
  const given = /^Bearer[ \t]+(.+)$/i.exec(header)?.[1]?.trim() ?? "";
  // Both sides are hashed before comparing, so neither the content nor the length leaks.
  if (!(await timingSafeEqualStrings(given, expected))) {
    throw new HttpError(401, "unauthorized", "No autorizado.");
  }

  const body = await readJsonBody(request, WEBHOOK_MAX_BODY_BYTES);
  const event = isRecord(body) && isRecord(body.event) ? body.event : null;
  const eventId = typeof event?.id === "string" ? event.id.trim() : "";
  if (!event || eventId === "" || eventId.length > 200) throw new HttpError(400, "bad_request", "Evento no válido.");

  const ids = eventUserIds(event);
  const { duplicate, invalidated } = await recordWebhookEvent(env.DB, eventId, ids, now);
  const type = typeof event.type === "string" && /^[A-Z_]{1,64}$/.test(event.type) ? event.type : "unknown";
  let plans = 0;
  try {
    plans = await refreshPlans(env, ids, now, deps.fetchImpl ?? fetch);
  } catch (err) {
    if (!(err instanceof RevenueCatError)) throw err;
    console.error({ event: "revenuecat_webhook_plans_error", type, kind: err.kind, status: err.status ?? null });
    throw new HttpError(503, "revenuecat_unavailable", "No se pudo leer la compra. RevenueCat volverá a enviar el evento.");
  }
  console.log({ event: "revenuecat_webhook", type, duplicate, invalidated, plans });
  return json({ ok: true, duplicate });
}
