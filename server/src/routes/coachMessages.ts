/**
 * Coach messages for the app (docs/API.md, «Mensajes del coach»). All need
 * `Authorization: Bearer <session token>`; the app user id is its `sub`.
 *
 *   POST /v1/coach/messages  { locale }         → { enabled, message: { id, text, createdAt, audience } | null }
 *   POST /v1/push/register   { token, locale }  → { ok: true }   (503 not_enabled with the feature off)
 *   POST /v1/push/unregister                    → { ok: true }   (also with the feature off)
 *
 * With COACH_MESSAGES_ENABLED off, /v1/coach/messages answers `{ enabled: false, message: null }` before
 * anything else (no session check, no D1, no RevenueCat). Otherwise the user's tier comes from the cached
 * RevenueCat lookup (as /v1/credits); if RevenueCat is not configured or fails, the user is treated as
 * not Coach: messages for everyone are still returned and the request never fails for that.
 * Nothing identifying (tokens, app user ids) is logged.
 */
import type { Env } from "../env";
import { coachMessagesEnabled } from "../env";
import { currentMessage, toAppMessage } from "../lib/coachMessages";
import { hourBucket } from "../lib/dates";
import { HttpError, isRecord, json, rateLimited, readJsonBody } from "../lib/http";
import { type IdentityDeps, lookupRevenueCat } from "../lib/identity";
import { type CoachStatus, coachStatus, deletePushToken, isValidPushToken, refreshPushToken, upsertPushToken } from "../lib/push";
import { requireSession, requireSessionIdentity } from "../lib/session";
import { reserveAttempt } from "../lib/usage";
import { normalizeLocale } from "../lib/validation";

const MAX_BODY_BYTES = 4 * 1024;
/** POST /v1/push/register requests per app user id per clock hour (invalid ones count too). */
export const PUSH_REGISTRATIONS_PER_USER_PER_HOUR = 10;

export interface CoachMessagesDeps extends IdentityDeps {
  now?: () => number;
}

/** Coach status from RevenueCat, or null when it can't be known (not configured, failure, limit). */
async function lookupCoachStatus(
  request: Request,
  env: Env,
  appUserId: string,
  now: number,
  deps: CoachMessagesDeps,
): Promise<CoachStatus | null> {
  try {
    const rc = await lookupRevenueCat(request, env, appUserId, now, { fetchImpl: deps.fetchImpl, budget: deps.rcBudget });
    return coachStatus(rc);
  } catch (err) {
    // RevenueCat failures are already logged by lookupRevenueCat; here only the error code (never ids).
    console.warn({ event: "coach_status_unknown", code: err instanceof HttpError ? err.code : "internal_error" });
    return null;
  }
}

/** POST /v1/coach/messages — the newest message for this user, in the app's language. */
export async function handleCoachMessage(request: Request, env: Env, deps: CoachMessagesDeps = {}): Promise<Response> {
  if (!coachMessagesEnabled(env)) return json({ enabled: false, message: null });
  const now = (deps.now ?? Date.now)();
  const appUserId = await requireSession(request, env, now);

  const body = await readJsonBody(request, MAX_BODY_BYTES, "payload_too_large", true);
  const given = isRecord(body) && typeof body.locale === "string" ? body.locale : null;
  const locale = normalizeLocale(given);

  const coach = await lookupCoachStatus(request, env, appUserId, now, deps);
  const row = await currentMessage(env.DB, now, coach?.isCoach ?? false);
  // Keeps push targeting current (and the token alive) for users who turned on notifications.
  await refreshPushToken(env.DB, appUserId, { coach, locale: given === null ? null : locale, now });

  return json({ enabled: true, message: row ? toAppMessage(row, locale) : null });
}

/** POST /v1/push/register — stores this user's Expo push token (replacing the previous one). */
export async function handlePushRegister(request: Request, env: Env, deps: CoachMessagesDeps = {}): Promise<Response> {
  if (!coachMessagesEnabled(env)) {
    throw new HttpError(503, "not_enabled", "Las notificaciones del coach no están activadas.");
  }
  const now = (deps.now ?? Date.now)();
  const { appUserId, keyHash } = await requireSessionIdentity(request, env, now);
  const key = `push-register:${appUserId}`;
  if ((await reserveAttempt(env.DB, key, hourBucket(now), PUSH_REGISTRATIONS_PER_USER_PER_HOUR)) === null) {
    throw rateLimited("push_register_user");
  }

  const body = await readJsonBody(request, MAX_BODY_BYTES);
  const token = isRecord(body) && typeof body.token === "string" ? body.token.trim() : "";
  if (!isValidPushToken(token)) throw new HttpError(400, "bad_request", "El token de notificaciones no es válido.");
  const locale = normalizeLocale(isRecord(body) ? body.locale : undefined);

  const coach = await lookupCoachStatus(request, env, appUserId, now, deps);
  await upsertPushToken(env.DB, { appUserId, token, locale, coach, now, keyHash });
  return json({ ok: true });
}

/** POST /v1/push/unregister — deletes this user's push token (the body is not read). */
export async function handlePushUnregister(request: Request, env: Env, deps: CoachMessagesDeps = {}): Promise<Response> {
  const now = (deps.now ?? Date.now)();
  const appUserId = await requireSession(request, env, now);
  await deletePushToken(env.DB, appUserId);
  return json({ ok: true });
}
