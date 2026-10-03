/**
 * Push notifications for coach messages through Expo's push service (docs/API.md, «Mensajes del coach»).
 *
 * Tokens (table push_tokens, migration 0010) exist only for people who turned on notifications in the
 * app (POST /v1/push/register): one Expo push token per app user id (the latest wins) and one app user
 * id per token. Each row also keeps whether the user was a Coach client at the last lookup, refreshed
 * every time the app asks for the current message.
 *
 * Sending (`sendCoachPush`, run in ctx.waitUntil after the coach creates a message with «Enviar también
 * como notificación»): POST https://exp.host/--/api/v2/push/send with a JSON array of at most 100
 * messages per request (`Authorization: Bearer <EXPO_ACCESS_TOKEN>` when that secret is set). Targets:
 * tokens updated in the last 60 days; for a 'coach' message only those with is_coach = 1 whose Coach
 * months have not ended (coach_until NULL = one-time Coach purchase). At most MAX_PUSH_TOKENS per
 * message, the most recently updated first. Each ticket counts as sent (status "ok") or failed; tokens
 * whose ticket says DeviceNotRegistered are deleted. Push receipts are not read.
 *
 * Expo forwards the message text to Apple (APNs) or Google (FCM). The logs only ever get counts, never a
 * token, an app user id or the text.
 */
import { type CoachMessageRow, messageText } from "./coachMessages";
import { isRecord } from "./http";
import type { RcLookup } from "./revenuecat";
import { RETENTION } from "./usage";
import type { Locale } from "./validation";

export const EXPO_PUSH_URL = "https://exp.host/--/api/v2/push/send";
/** Expo accepts at most 100 messages per request. */
export const EXPO_BATCH_SIZE = 100;
/** Most tokens one message is sent to (the most recently updated first). */
export const MAX_PUSH_TOKENS = 5000;
/** Timeout of each request to Expo. */
export const PUSH_TIMEOUT_MS = 10_000;
/** Requests to Expo in flight at once (Workers allow 6 open connections per request). */
export const PUSH_CONCURRENCY = 4;
export const PUSH_TOKEN_RE = /^Expo(nent)?PushToken\[[A-Za-z0-9_-]{10,200}\]$/;

const DAY_MS = 24 * 3600 * 1000;

export function isValidPushToken(token: unknown): token is string {
  return typeof token === "string" && PUSH_TOKEN_RE.test(token);
}

/** Whether a user gets 'coach' messages, as stored with the token. */
export interface CoachStatus {
  isCoach: boolean;
  /** End of the Coach months (epoch ms); null with a one-time Coach purchase or when not Coach. */
  coachUntil: number | null;
}

/** Coach status from a RevenueCat lookup (lib/identity.ts `lookupRevenueCat`). */
export function coachStatus(rc: Pick<RcLookup, "tier" | "entitlementTier" | "coachUntil">): CoachStatus {
  const isCoach = rc.tier === "coach";
  // A Coach entitlement (one-time purchase) has no end; otherwise Coach comes from months ending at coachUntil.
  return { isCoach, coachUntil: isCoach && rc.entitlementTier !== "coach" ? rc.coachUntil : null };
}

/**
 * Stores the token of `appUserId` (replacing the previous one) and removes it from any other app user id
 * (a phone that switched to a linked account's id), in one batch. Without a Coach status (RevenueCat
 * unavailable) a new row gets is_coach = 0 and an existing row keeps the status it had.
 */
export async function upsertPushToken(
  db: D1Database,
  input: { appUserId: string; token: string; locale: Locale; coach: CoachStatus | null; now: number; keyHash?: string | null },
): Promise<void> {
  const { appUserId, token, locale, coach, now } = input;
  // The phone that registered it (migration 0011): the token goes when that phone can no longer act as appUserId.
  const keyHash = input.keyHash ?? null;
  const upsert = coach
    ? db
        .prepare(
          `INSERT INTO push_tokens (app_user_id, token, locale, is_coach, coach_until, created_at, updated_at, key_hash)
           VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?6, ?7)
           ON CONFLICT(app_user_id) DO UPDATE SET token = excluded.token, locale = excluded.locale,
             is_coach = excluded.is_coach, coach_until = excluded.coach_until, updated_at = excluded.updated_at,
             key_hash = excluded.key_hash`,
        )
        .bind(appUserId, token, locale, coach.isCoach ? 1 : 0, coach.coachUntil, now, keyHash)
    : db
        .prepare(
          `INSERT INTO push_tokens (app_user_id, token, locale, is_coach, coach_until, created_at, updated_at, key_hash)
           VALUES (?1, ?2, ?3, 0, NULL, ?4, ?4, ?5)
           ON CONFLICT(app_user_id) DO UPDATE SET token = excluded.token, locale = excluded.locale,
             updated_at = excluded.updated_at, key_hash = excluded.key_hash`,
        )
        .bind(appUserId, token, locale, now, keyHash);
  await db.batch([
    db.prepare("DELETE FROM push_tokens WHERE token = ?1 AND app_user_id <> ?2").bind(token, appUserId),
    upsert,
  ]);
}

/**
 * Keeps the token row of `appUserId`, if there is one, current: updated_at always; the Coach status when
 * known; the locale when the app sent one. No row → nothing happens.
 */
export async function refreshPushToken(
  db: D1Database,
  appUserId: string,
  input: { coach: CoachStatus | null; locale: Locale | null; now: number },
): Promise<void> {
  const { coach, locale, now } = input;
  await db
    .prepare(
      `UPDATE push_tokens SET updated_at = ?2, locale = COALESCE(?3, locale),
         is_coach = CASE WHEN ?4 IS NULL THEN is_coach ELSE ?4 END,
         coach_until = CASE WHEN ?4 IS NULL THEN coach_until ELSE ?5 END
       WHERE app_user_id = ?1`,
    )
    .bind(appUserId, now, locale, coach ? (coach.isCoach ? 1 : 0) : null, coach?.coachUntil ?? null)
    .run();
}

export async function deletePushToken(db: D1Database, appUserId: string): Promise<void> {
  await db.prepare("DELETE FROM push_tokens WHERE app_user_id = ?").bind(appUserId).run();
}

export interface PushSendOptions {
  /** Notification title (the coach's name). */
  title: string;
  /** EXPO_ACCESS_TOKEN, if set. */
  accessToken?: string | null;
  fetchImpl?: typeof fetch;
  now?: number;
  /** Cap on tokens (default MAX_PUSH_TOKENS). */
  maxTokens?: number;
  timeoutMs?: number;
  concurrency?: number;
}

export interface PushResult {
  /** Distinct tokens the message was sent to. */
  targets: number;
  /** Tickets with status "ok". */
  sent: number;
  /** Tickets with an error, or messages of a request that failed as a whole. */
  failed: number;
  /** Tokens deleted because Expo answered DeviceNotRegistered. */
  removed: number;
  /** True when more tokens matched than the cap. */
  capped: boolean;
}

type Outcome = "ok" | "error" | "unregistered";

interface ExpoMessage {
  to: string;
  title: string;
  body: string;
  sound: "default";
  data: { type: "coach_message"; id: string };
}

const TARGETS_SQL = `FROM push_tokens
  WHERE updated_at >= ?1 AND (?2 = 0 OR (is_coach = 1 AND (coach_until IS NULL OR coach_until > ?3)))`;

/**
 * Sends `message` to its audience's tokens and stores the ticket counts in coach_messages (after each
 * request to Expo, so the panel sees them grow). Throws only if D1 fails.
 */
export async function sendCoachPush(
  db: D1Database,
  message: Pick<CoachMessageRow, "id" | "text_es" | "text_en" | "audience">,
  opts: PushSendOptions,
): Promise<PushResult> {
  const now = opts.now ?? Date.now();
  const cap = Math.max(1, opts.maxTokens ?? MAX_PUSH_TOKENS);
  const since = now - RETENTION.pushTokenDays * DAY_MS;
  const coachOnly = message.audience === "coach" ? 1 : 0;

  const { results } = await db
    .prepare(`SELECT token, locale ${TARGETS_SQL} ORDER BY updated_at DESC LIMIT ?4`)
    .bind(since, coachOnly, now, cap + 1)
    .all<{ token: string; locale: string }>();
  const capped = results.length > cap;
  if (capped) {
    const total = await db.prepare(`SELECT COUNT(*) AS n ${TARGETS_SQL}`).bind(since, coachOnly, now).first<{ n: number }>();
    console.warn({ event: "coach_push_capped", eligible: total?.n ?? null, cap });
  }

  // One notification per token, even if a token were stored twice.
  const byToken = new Map<string, string>();
  for (const row of results.slice(0, cap)) if (!byToken.has(row.token)) byToken.set(row.token, row.locale);
  const messages: ExpoMessage[] = [...byToken].map(([to, locale]) => ({
    to,
    title: opts.title,
    body: messageText(message, locale === "en" ? "en" : "es"),
    sound: "default",
    data: { type: "coach_message", id: message.id },
  }));

  const chunks: ExpoMessage[][] = [];
  for (let i = 0; i < messages.length; i += EXPO_BATCH_SIZE) chunks.push(messages.slice(i, i + EXPO_BATCH_SIZE));

  const result: PushResult = { targets: messages.length, sent: 0, failed: 0, removed: 0, capped };
  let next = 0;
  const worker = async () => {
    while (next < chunks.length) {
      const chunk = chunks[next++]!;
      const outcomes = await postToExpo(chunk, opts);
      const sent = outcomes.filter((o) => o === "ok").length;
      const gone = chunk.filter((_, i) => outcomes[i] === "unregistered").map((m) => m.to);
      const statements = [
        db
          .prepare("UPDATE coach_messages SET push_sent = push_sent + ?, push_failed = push_failed + ? WHERE id = ?")
          .bind(sent, chunk.length - sent, message.id),
      ];
      if (gone.length > 0) {
        statements.push(
          db.prepare("DELETE FROM push_tokens WHERE token IN (SELECT value FROM json_each(?))").bind(JSON.stringify(gone)),
        );
      }
      await db.batch(statements);
      result.sent += sent;
      result.failed += chunk.length - sent;
      result.removed += gone.length;
    }
  };
  await Promise.all(Array.from({ length: Math.min(opts.concurrency ?? PUSH_CONCURRENCY, chunks.length) }, worker));

  // Counts only (never tokens, ids or the text).
  const { targets, sent, failed, removed } = result;
  console.log({ event: "coach_push", audience: message.audience, targets, sent, failed, removed, requests: chunks.length });
  return result;
}

/** One request to Expo: an outcome per message, in order. A request that fails as a whole → all "error". */
async function postToExpo(chunk: ExpoMessage[], opts: PushSendOptions): Promise<Outcome[]> {
  const allFailed = (): Outcome[] => chunk.map(() => "error");
  const headers: Record<string, string> = { Accept: "application/json", "Content-Type": "application/json" };
  if (opts.accessToken) headers.Authorization = `Bearer ${opts.accessToken}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), opts.timeoutMs ?? PUSH_TIMEOUT_MS);
  let body: unknown;
  try {
    const res = await (opts.fetchImpl ?? fetch)(EXPO_PUSH_URL, {
      method: "POST",
      headers,
      body: JSON.stringify(chunk),
      signal: controller.signal,
    });
    if (!res.ok) {
      void res.body?.cancel().catch(() => undefined);
      console.warn({ event: "coach_push_request_failed", kind: "http", status: res.status, messages: chunk.length });
      return allFailed();
    }
    body = await res.json();
  } catch {
    // Not the error text (it could carry request details).
    console.warn({ event: "coach_push_request_failed", kind: controller.signal.aborted ? "timeout" : "network", messages: chunk.length });
    return allFailed();
  } finally {
    clearTimeout(timer);
  }

  const tickets = isRecord(body) && Array.isArray(body.data) ? body.data : null;
  if (!tickets) {
    console.warn({ event: "coach_push_request_failed", kind: "unexpected_shape", messages: chunk.length });
    return allFailed();
  }
  return chunk.map((_, i): Outcome => {
    const ticket = tickets[i];
    if (!isRecord(ticket)) return "error";
    if (ticket.status === "ok") return "ok";
    const details = isRecord(ticket.details) ? ticket.details : null;
    return details?.error === "DeviceNotRegistered" ? "unregistered" : "error";
  });
}
