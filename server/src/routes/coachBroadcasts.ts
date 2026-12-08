/**
 * L3-30 (decision of 8 Dec 2026): the coach messages of the web panel (/panel), from the Central instead, with signed
 * requests (the Central's key, like every /v1/coach-app route) rather than the panel password.
 *
 *   POST /v1/coach-app/broadcast-list    {}                                       → { messages: [...] } the 30 newest
 *   POST /v1/coach-app/broadcast-create  { textEs, textEn?, audience, days, push } → 201 { message }
 *   POST /v1/coach-app/broadcast-delete  { id }                                   → { message }  (soft delete)
 *
 * The same switch as /panel: while COACH_MESSAGES_ENABLED is off these answer 503 not_enabled before reading anything,
 * so this is never a way around it (the guard: it is not switched on in production first). /panel stays as it is,
 * behind its flag, until the Central's screen is checked on the PC; only then is /panel turned off (another change).
 */
import type { Env } from "../env";
import { coachMessagesEnabled } from "../env";
import { listMessages, softDeleteMessage, toPanelMessage } from "../lib/coachMessages";
import { HttpError, json } from "../lib/http";
import { type ChatDeps, coachRequest } from "./chat";
import { createMessageFromBody, type PanelDeps } from "./panel";

const MAX_BODY_BYTES = 16 * 1024;
const MESSAGE_ID = /^[A-Za-z0-9_-]{1,64}$/;

export type BroadcastDeps = ChatDeps & PanelDeps;

function enabledOrFail(env: Env): void {
  if (!coachMessagesEnabled(env)) throw new HttpError(503, "not_enabled", "Los mensajes del coach están apagados en el servidor.");
}

export async function handleCoachBroadcastList(request: Request, env: Env, deps: BroadcastDeps = {}): Promise<Response> {
  enabledOrFail(env);
  const c = await coachRequest(request, env, deps, MAX_BODY_BYTES);
  const rows = await listMessages(env.DB);
  return json({ messages: rows.map((row) => toPanelMessage(row, c.now)) });
}

export async function handleCoachBroadcastCreate(request: Request, env: Env, ctx: ExecutionContext, deps: BroadcastDeps = {}): Promise<Response> {
  enabledOrFail(env);
  const c = await coachRequest(request, env, deps, MAX_BODY_BYTES);
  return createMessageFromBody(c.body, env, ctx, { ...deps, now: () => c.now });
}

export async function handleCoachBroadcastDelete(request: Request, env: Env, deps: BroadcastDeps = {}): Promise<Response> {
  enabledOrFail(env);
  const c = await coachRequest(request, env, deps, MAX_BODY_BYTES);
  const id = c.body.id;
  if (typeof id !== "string" || !MESSAGE_ID.test(id)) throw new HttpError(400, "bad_request", "Falta el mensaje.");
  const row = await softDeleteMessage(env.DB, id, c.now);
  if (!row) throw new HttpError(404, "not_found", "Mensaje no encontrado.");
  return json({ message: toPanelMessage(row, c.now) });
}
