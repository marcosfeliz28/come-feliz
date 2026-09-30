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
 *     changed here and RevenueCat is not called.
 *   - Idempotent by event id (table revenuecat_events): a repeated delivery answers 200 with
 *     `duplicate: true` and does nothing.
 * Logs the event type only (never ids).
 */
import type { Env } from "../env";
import { secret } from "../env";
import { timingSafeEqualStrings } from "../lib/crypto";
import { HttpError, isRecord, json, readJsonBody } from "../lib/http";
import { eventUserIds, recordWebhookEvent } from "../lib/revenuecat";

export const WEBHOOK_MAX_BODY_BYTES = 128 * 1024;

export interface WebhookDeps {
  now?: () => number;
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

  const { duplicate, invalidated } = await recordWebhookEvent(env.DB, eventId, eventUserIds(event), now);
  const type = typeof event.type === "string" && /^[A-Z_]{1,64}$/.test(event.type) ? event.type : "unknown";
  console.log({ event: "revenuecat_webhook", type, duplicate, invalidated });
  return json({ ok: true, duplicate });
}
