/**
 * Coach messages panel API (/panel/api/*). src/index.ts puts every route behind `requireAdmin`
 * (routes/admin.ts: `Authorization: Bearer <ADMIN_PASSWORD>`, brute-force limit) and answers 404 for
 * /panel and /panel/* while COACH_MESSAGES_ENABLED is off.
 *
 *   GET  /panel/api/messages             → { messages: [...] }  the 30 newest, deleted ones included
 *   POST /panel/api/messages             { textEs, textEn?, audience, days, push } → 201 { message }
 *   POST /panel/api/messages/:id/delete  → { message }  soft delete: the app stops showing it at once
 *
 * With `push: true` the notification is sent after the answer, in ctx.waitUntil (lib/push.ts); the panel
 * sees push_sent / push_failed grow when it reloads the list.
 */
import type { Env } from "../env";
import { coachName, secret } from "../env";
import {
  type Audience,
  AUDIENCES,
  cleanMessageText,
  DEFAULT_DISPLAY_DAYS,
  DISPLAY_DAYS,
  insertMessage,
  isTooLong,
  listMessages,
  MESSAGE_MAX_CHARS,
  softDeleteMessage,
  toPanelMessage,
} from "../lib/coachMessages";
import { errorResponse, HttpError, isRecord, json, readJsonBody } from "../lib/http";
import { sendCoachPush } from "../lib/push";

const MAX_BODY_BYTES = 16 * 1024;

export interface PanelDeps {
  now?: () => number;
  /** Transport for Expo's push API (tests). */
  fetchImpl?: typeof fetch;
}

export async function handleListMessages(_request: Request, env: Env, deps: PanelDeps = {}): Promise<Response> {
  const now = (deps.now ?? Date.now)();
  const rows = await listMessages(env.DB);
  return json({ messages: rows.map((row) => toPanelMessage(row, now)) });
}

function parseDays(value: unknown): number | null {
  if (value === undefined || value === null || value === "") return DEFAULT_DISPLAY_DAYS;
  const n = typeof value === "number" ? value : typeof value === "string" ? Number(value) : Number.NaN;
  return DISPLAY_DAYS.includes(n) ? n : null;
}

export async function handleCreateMessage(
  request: Request,
  env: Env,
  ctx: ExecutionContext,
  deps: PanelDeps = {},
): Promise<Response> {
  return createMessageFromBody(await readJsonBody(request, MAX_BODY_BYTES), env, ctx, deps);
}

/**
 * Checks and saves one coach message from its JSON body (and sends its push after the answer). Shared by /panel and by
 * the Central's signed route (routes/coachBroadcasts.ts, L3-30), so both accept exactly the same messages.
 */
export async function createMessageFromBody(body: unknown, env: Env, ctx: ExecutionContext, deps: PanelDeps = {}): Promise<Response> {
  if (!isRecord(body)) return errorResponse(400, "bad_request", "Datos no válidos.");

  const textEs = cleanMessageText(body.textEs);
  if (!textEs) return errorResponse(400, "bad_request", "Escribe el mensaje en español.");
  if (isTooLong(textEs)) {
    return errorResponse(400, "bad_request", `El mensaje en español tiene más de ${MESSAGE_MAX_CHARS} caracteres.`);
  }
  const textEn = cleanMessageText(body.textEn) || null;
  if (textEn && isTooLong(textEn)) {
    return errorResponse(400, "bad_request", `El mensaje en inglés tiene más de ${MESSAGE_MAX_CHARS} caracteres.`);
  }
  if (!AUDIENCES.includes(body.audience as Audience)) {
    return errorResponse(400, "bad_request", "Elige para quién es el mensaje.");
  }
  const audience = body.audience as Audience;
  const days = parseDays(body.days);
  if (days === null) return errorResponse(400, "bad_request", "Elige cuántos días se muestra: 1, 3 o 7.");
  if (body.push !== undefined && typeof body.push !== "boolean") return errorResponse(400, "bad_request", "Datos no válidos.");
  const push = body.push === true;

  const now = (deps.now ?? Date.now)();
  const row = await insertMessage(env.DB, { textEs, textEn, audience, days, push }, now);
  if (push) {
    const sending = sendCoachPush(env.DB, row, {
      title: coachName(env),
      accessToken: secret(env.EXPO_ACCESS_TOKEN)?.trim() || null,
      fetchImpl: deps.fetchImpl,
      now,
    }).catch((err: unknown) => {
      // The error kind only (never tokens or ids).
      console.error({ event: "coach_push_error", kind: err instanceof Error ? err.name : "unknown" });
    });
    ctx.waitUntil(sending);
  }
  return json({ message: toPanelMessage(row, now) }, 201);
}

export async function handleDeleteMessage(_request: Request, env: Env, id: string, deps: PanelDeps = {}): Promise<Response> {
  const now = (deps.now ?? Date.now)();
  const row = id ? await softDeleteMessage(env.DB, id, now) : null;
  if (!row) throw new HttpError(404, "not_found", "Mensaje no encontrado.");
  return json({ message: toPanelMessage(row, now) });
}
