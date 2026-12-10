/**
 * Chat between Marcos and his clients (docs/CENTRAL_COACH.md, batch C2; docs/API.md «Chat con el coach»). The
 * server stores cf-box-v1 boxes it cannot read. With CHAT_ENABLED off every route answers 503 not_enabled first.
 *
 * Client (phone session + linked account):
 *   POST /v1/chat/info                         → { coachBoxKey, myKey }
 *   POST /v1/chat/key   { publicKey }          → { ok }
 *   POST /v1/chat/send  { id, kind, box }      → { seq, createdAt }
 *   POST /v1/chat/list  { after? | latest? | before? } → { messages, more }  (after: forward from a cursor, more = newer exist;
 *                                              latest / before: the newest page / the page before a message, more = older exist)
 *   POST /v1/chat/read  { upTo }               → { ok }
 *   POST /v1/chat/file  { id, idx }            → { box, total }   one sealed part of a PDF (docs/CHAT_PLANES_PDF.md)
 *   POST /v1/chat/plan-file { id, idx }        → { box, total }   one sealed part of a plan's PDF (audit point 53), only
 *                                              while that plan is visible to the client (same rule as /v1/chat/plans)
 *   POST /v1/chat/photo-part { id, idx, total, box } → { ok }    one sealed part of a check-in photo (point 60)
 *   /v1/chat/info also says who attends the client: coach { id, name } (audit point 65, docs/DISENO-DOS-COACHES.md).
 * Every client route except info (two public keys), /v1/chat/plans (diets already delivered) and /v1/chat/plan-file answers 403 plan_required without a personalized plan (chatEligible).
 * Coach's desktop program (Ed25519 signature, X-Coach-Timestamp / X-Coach-Signature):
 *   POST /v1/coach-app/threads                     → { threads }
 *   POST /v1/coach-app/messages { client, after? } → { messages, more, clientKey }
 *   POST /v1/coach-app/send { client, id, kind, box } → { seq, createdAt, notified }
 *   POST /v1/coach-app/read { client, upTo }       → { ok }
 *   POST /v1/coach-app/file-part { client, id, idx, total, box, planId? } → { ok }   then /send with kind "pdf" and the same id;
 *     with planId the file is that plan's PDF instead (no message, no notice; the plan's content carries its header)
 *   POST /v1/coach-app/photo-part { client, id, idx } → { box, total }   a part of a client's check-in photo (point 60)
 *   POST /v1/coach-app/plan-put { client, id, kind: diet|routine|full, box, serviceId? } → { ok, notified }
 *   POST /v1/coach-app/plan-list { client }        → { plans }
 *   POST /v1/coach-app/plan-delete { client, id }  → { ok }   (its earlier versions go too)
 *   POST /v1/coach-app/plan-version { client, serviceId, version, box } → { ok, version, notified, replay? }   (point 48)
 *   plan-put takes an optional serviceId (routes/intake.ts): the plan is then linked to that client's purchase.
 *   While that purchase is still «in_review» the client is not notified and does not see the plan yet: the one
 *   notice is the delivery's (service-status → delivered). Replacing a plan the client already sees makes a new
 *   version (the earlier ones are kept, never changed) and notifies «Tu plan se actualizó», without content.
 * Client: POST /v1/chat/plans → { plans } (diets and routines from the coach, encrypted; each with its `version`).
 *   POST /v1/chat/plan-versions { id } → { versions }   POST /v1/chat/plan-version { id, version } → { version, box, createdAt }
 *   POST /v1/chat/plan-resend { publicKey } → { needed, plans }   L1-17: a plan this phone's key can't open (key changed)
 * Central: POST /v1/coach-app/plan-resend-list → { requests }   the plans to re-seal for each client's current key (L1-17)
 * The coach's plan services and health forms: routes/intake.ts.
 *
 * When Marcos answers, the client's phone gets «Marcos te respondió», never the text. Nothing identifying is logged.
 */
import type { Env } from "../env";
import { chatEnabled, secret } from "../env";
import {
  acceptCoachTimestamp,
  CHAT_KINDS,
  CHAT_LIMITS,
  type ChatKind,
  type ChatRow,
  chatView,
  checkParties,
  chatEligible,
  isBoxKey,
  MESSAGE_ID,
  parseBox,
  SERVICE_ID,
  verifyCoachRequest,
} from "../lib/chat";
import { auditPlanVersion } from "../lib/centralAudit";
import { attendingCoach, coachFullName } from "../lib/coaches";
import { hourBucket } from "../lib/dates";
import { HttpError, isRecord, json, limiterIp, rateLimited, readBodyLimited } from "../lib/http";
import { isAccount } from "../lib/planStore";
import { EXPO_PUSH_URL, PUSH_TIMEOUT_MS } from "../lib/push";
import { requireSession } from "../lib/session";
import { reserveAttempt } from "../lib/usage";

const SMALL_BODY = 4 * 1024;
const SEND_BODY = 600 * 1024;

export interface ChatDeps {
  now?: () => number;
  fetchImpl?: typeof fetch;
}

function enabledOrFail(env: Env): void {
  if (!chatEnabled(env)) throw new HttpError(503, "not_enabled", "El chat con el coach todavía no está disponible.");
}

export function coachBoxKey(env: Env): string {
  const key = secret(env.COACH_BOX_KEY)?.trim() ?? "";
  if (!isBoxKey(key)) throw new HttpError(503, "not_configured", "El servidor no está configurado.");
  return key;
}

function parseJson(bytes: Uint8Array, allowEmpty = false): unknown {
  const text = new TextDecoder().decode(bytes);
  if (text.trim() === "") {
    if (allowEmpty) return {};
    throw new HttpError(400, "bad_request", "Falta el cuerpo de la solicitud.");
  }
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new HttpError(400, "bad_request", "El cuerpo no es JSON válido.");
  }
}

const seqOf = (v: unknown): number => (Number.isSafeInteger(v) && (v as number) >= 0 ? (v as number) : 0);

function kindOf(v: unknown): ChatKind {
  if (typeof v !== "string" || !(CHAT_KINDS as readonly string[]).includes(v)) throw new HttpError(400, "bad_request", "Tipo de mensaje no válido.");
  return v as ChatKind;
}

function idOf(v: unknown): string {
  if (typeof v !== "string" || !MESSAGE_ID.test(v)) throw new HttpError(400, "bad_request", "Falta el identificador del mensaje.");
  return v;
}

async function clientKey(db: D1Database, appUserId: string): Promise<string | null> {
  const row = await db.prepare("SELECT box_public_key FROM chat_keys WHERE app_user_id = ?").bind(appUserId).first<{ box_public_key: string }>();
  return row?.box_public_key ?? null;
}

async function listMessages(db: D1Database, appUserId: string, after: number) {
  const { results } = await db
    .prepare("SELECT seq, id, app_user_id, sender, kind, box, created_at, read_at FROM chat_messages WHERE app_user_id = ? AND seq > ? ORDER BY seq LIMIT ?")
    .bind(appUserId, after, CHAT_LIMITS.listPage + 1)
    .all<ChatRow>();
  return { messages: results.slice(0, CHAT_LIMITS.listPage).map(chatView), more: results.length > CHAT_LIMITS.listPage };
}

/**
 * The newest page of a conversation: the last `listPage` messages (before `before` when given), oldest first.
 * `more` tells whether there are older messages. The phone opens a long chat with this, then follows by cursor.
 */
async function listRecent(db: D1Database, appUserId: string, before: number | null) {
  const { results } = await db
    .prepare("SELECT seq, id, app_user_id, sender, kind, box, created_at, read_at FROM chat_messages WHERE app_user_id = ? AND (? IS NULL OR seq < ?) ORDER BY seq DESC LIMIT ?")
    .bind(appUserId, before, before, CHAT_LIMITS.listPage + 1)
    .all<ChatRow>();
  return { messages: results.slice(0, CHAT_LIMITS.listPage).reverse().map(chatView), more: results.length > CHAT_LIMITS.listPage };
}

/** Stores a message once: a retry with the same id answers the stored one. */
async function store(db: D1Database, appUserId: string, sender: "client" | "coach", id: string, kind: ChatKind, box: unknown, now: number) {
  const text = JSON.stringify(box);
  await db
    .prepare("INSERT OR IGNORE INTO chat_messages (id, app_user_id, sender, kind, box, bytes, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)")
    .bind(id, appUserId, sender, kind, text, text.length, now)
    .run();
  const row = await db
    .prepare("SELECT seq, created_at, app_user_id, sender FROM chat_messages WHERE id = ?")
    .bind(id)
    .first<{ seq: number; created_at: number; app_user_id: string; sender: string }>();
  if (!row || row.app_user_id !== appUserId || row.sender !== sender) throw new HttpError(409, "id_in_use", "Ese identificador ya se usó.");
  return { seq: row.seq, createdAt: row.created_at, fresh: row.created_at === now };
}

async function markRead(db: D1Database, appUserId: string, sender: "client" | "coach", upTo: number, now: number): Promise<void> {
  await db
    .prepare("UPDATE chat_messages SET read_at = ? WHERE app_user_id = ? AND sender = ? AND seq <= ? AND read_at IS NULL")
    .bind(now, appUserId, sender, upTo)
    .run();
}

/* ---------- client ---------- */

async function client(request: Request, env: Env, deps: ChatDeps, maxBody: number, needPlan = true) {
  enabledOrFail(env);
  const now = (deps.now ?? Date.now)();
  const appUserId = await requireSession(request, env, now);
  if (!(await isAccount(env.DB, appUserId))) {
    throw new HttpError(403, "account_required", "Para escribirle al coach necesitas iniciar sesión con Apple o Google.");
  }
  // The chat belongs to the clients of a personalized plan; the server decides, not the phone (docs/CHAT_PLANES_PDF.md).
  if (needPlan && !(await chatEligible(env.DB, appUserId, now))) {
    throw new HttpError(403, "plan_required", "El chat está disponible con un plan.");
  }
  const body = parseJson(await readBodyLimited(request, maxBody, "payload_too_large"), true);
  if (!isRecord(body)) throw new HttpError(400, "bad_request", "El cuerpo no es válido.");
  return { now, appUserId, body };
}

export async function handleChatInfo(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
  // Not gated: «Mi plan» needs the coach's public key to open diets already delivered, also after a plan lapsed.
  const c = await client(request, env, deps, SMALL_BODY, false);
  const coachId = await attendingCoach(env.DB, c.appUserId);
  return json({ coachBoxKey: coachBoxKey(env), myKey: await clientKey(env.DB, c.appUserId), coach: { id: coachId, name: coachFullName(env, coachId) } });
}

export async function handleChatKey(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
  const c = await client(request, env, deps, SMALL_BODY);
  if (!isBoxKey(c.body.publicKey)) throw new HttpError(400, "bad_request", "La llave no es válida.");
  if ((await reserveAttempt(env.DB, `chat-key:${c.appUserId}`, hourBucket(c.now), 10)) === null) throw rateLimited("chat_key");
  await env.DB.prepare(
    "INSERT INTO chat_keys (app_user_id, box_public_key, updated_at) VALUES (?, ?, ?) ON CONFLICT(app_user_id) DO UPDATE SET box_public_key = excluded.box_public_key, updated_at = excluded.updated_at",
  )
    .bind(c.appUserId, c.body.publicKey, c.now)
    .run();
  return json({ ok: true });
}

export async function handleChatSend(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
  const c = await client(request, env, deps, SEND_BODY);
  const coach = coachBoxKey(env);
  const kind = kindOf(c.body.kind);
  // Files come from Marcos only: a client sends text and voice notes.
  if (kind === "pdf") throw new HttpError(403, "coach_only", "Solo el coach envía archivos.");
  const id = idOf(c.body.id);
  const mine = await clientKey(env.DB, c.appUserId);
  if (!mine) throw new HttpError(409, "key_required", "Primero registra la llave del teléfono.");
  const box = parseBox(c.body.box, kind);
  checkParties(box, mine, coach);
  const limit = kind === "audio" ? CHAT_LIMITS.audioPerHour : CHAT_LIMITS.textPerHour;
  if ((await reserveAttempt(env.DB, `chat-${kind}:${c.appUserId}`, hourBucket(c.now), limit)) === null) throw rateLimited(`chat_${kind}`);
  const saved = await store(env.DB, c.appUserId, "client", id, kind, box, c.now);
  return json({ seq: saved.seq, createdAt: saved.createdAt });
}

export async function handleChatList(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
  const c = await client(request, env, deps, SMALL_BODY);
  if ((await reserveAttempt(env.DB, `chat-list:${c.appUserId}`, hourBucket(c.now), 240)) === null) throw rateLimited("chat_list");
  // `latest: true` → the newest page; `before: seq` → the page just before that message (older history on demand).
  if (c.body.latest === true) return json(await listRecent(env.DB, c.appUserId, null));
  if (Number.isSafeInteger(c.body.before) && (c.body.before as number) > 0) return json(await listRecent(env.DB, c.appUserId, c.body.before as number));
  return json(await listMessages(env.DB, c.appUserId, seqOf(c.body.after)));
}

export async function handleChatRead(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
  const c = await client(request, env, deps, SMALL_BODY);
  await markRead(env.DB, c.appUserId, "coach", seqOf(c.body.upTo), c.now);
  return json({ ok: true });
}

/* ---------- coach's desktop program ---------- */

/**
 * A signed request of the coach's program for content that is not the chat (routes/content.ts): it needs the
 * program's key, not CHAT_ENABLED.
 */
export async function coachRequest(request: Request, env: Env, deps: ChatDeps, maxBody: number) {
  return coach(request, env, deps, maxBody, false);
}

/** Requests per minute per address to /v1/coach-app/* (checked before the signature). */
export const COACH_APP_IP_LIMIT_PER_MINUTE = 300;
const minuteBucket = (ms: number) => new Date(ms).toISOString().slice(0, 16);

async function coach(request: Request, env: Env, deps: ChatDeps, maxBody: number, chatOnly = true) {
  if (chatOnly) enabledOrFail(env);
  const now = (deps.now ?? Date.now)();
  // Cheap per-address limit BEFORE reading the body or checking the signature, so garbage cannot make the Worker
  // do signature and D1 work for free. Generous: the Central syncs a few requests per second at most.
  if ((await reserveAttempt(env.DB, `coach-ip:${limiterIp(request)}`, minuteBucket(now), COACH_APP_IP_LIMIT_PER_MINUTE)) === null) {
    throw rateLimited("coach_app_ip");
  }
  const bytes = await readBodyLimited(request, maxBody, "payload_too_large");
  const ts = await verifyCoachRequest(request, bytes, secret(env.COACH_APP_PUBLIC_KEY)?.trim() ?? null, now);
  if (!(await acceptCoachTimestamp(env.DB, ts))) throw new HttpError(401, "coach_replay", "Esta petición ya se usó.");
  if ((await reserveAttempt(env.DB, "coach-app", hourBucket(now), CHAT_LIMITS.coachRequestsPerHour)) === null) throw rateLimited("coach_app");
  const body = parseJson(bytes, true);
  if (!isRecord(body)) throw new HttpError(400, "bad_request", "El cuerpo no es válido.");
  return { now, body };
}

async function clientOf(db: D1Database, v: unknown): Promise<{ id: string; key: string }> {
  if (typeof v !== "string" || v.length > 128) throw new HttpError(400, "bad_request", "Falta el cliente.");
  const key = await clientKey(db, v);
  if (!key) throw new HttpError(404, "not_found", "Ese cliente no tiene chat.");
  return { id: v, key };
}

export async function handleCoachThreads(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
  await coach(request, env, deps, SMALL_BODY);
  const { results } = await env.DB.prepare(
    `SELECT k.app_user_id AS client, k.box_public_key AS clientKey,
            MAX(m.seq) AS lastSeq, MAX(m.created_at) AS lastAt,
            SUM(CASE WHEN m.sender = 'client' AND m.read_at IS NULL THEN 1 ELSE 0 END) AS unread
       FROM chat_keys k LEFT JOIN chat_messages m ON m.app_user_id = k.app_user_id
      GROUP BY k.app_user_id ORDER BY lastAt IS NULL, lastAt DESC LIMIT 1000`,
  ).all();
  return json({ threads: results });
}

export async function handleCoachMessages(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
  const c = await coach(request, env, deps, SMALL_BODY);
  const who = await clientOf(env.DB, c.body.client);
  // Same cursors as /v1/chat/list: `latest: true` → newest page; `before: seq` → the page before it; else by `after`.
  if (c.body.latest === true) return json({ ...(await listRecent(env.DB, who.id, null)), clientKey: who.key });
  if (Number.isSafeInteger(c.body.before) && (c.body.before as number) > 0) {
    return json({ ...(await listRecent(env.DB, who.id, c.body.before as number)), clientKey: who.key });
  }
  return json({ ...(await listMessages(env.DB, who.id, seqOf(c.body.after))), clientKey: who.key });
}

export async function handleCoachSend(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
  const c = await coach(request, env, deps, SEND_BODY);
  const kind = kindOf(c.body.kind);
  const id = idOf(c.body.id);
  const who = await clientOf(env.DB, c.body.client);
  const box = parseBox(c.body.box, kind);
  checkParties(box, coachBoxKey(env), who.key);
  if (kind === "pdf") await requireCompleteFile(env.DB, id, who.id);
  const saved = await store(env.DB, who.id, "coach", id, kind, box, c.now);
  const notified = saved.fresh ? await notifyClient(env, who.id, deps.fetchImpl ?? fetch) : false;
  return json({ seq: saved.seq, createdAt: saved.createdAt, notified });
}

export async function handleCoachRead(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
  const c = await coach(request, env, deps, SMALL_BODY);
  const who = await clientOf(env.DB, c.body.client);
  await markRead(env.DB, who.id, "client", seqOf(c.body.upTo), c.now);
  return json({ ok: true });
}

/* ---------- PDF files (docs/CHAT_PLANES_PDF.md) ---------- */

/** A file must have all its parts before the message that carries it can be stored. */
async function requireCompleteFile(db: D1Database, id: string, appUserId: string): Promise<void> {
  // A plan's PDF (plan_id set) never becomes a chat message, nor does a client's check-in photo.
  const file = await db.prepare("SELECT total FROM chat_files WHERE id = ? AND app_user_id = ? AND plan_id IS NULL AND sender = 'coach'").bind(id, appUserId).first<{ total: number }>();
  const have = await db.prepare("SELECT COUNT(*) AS n FROM chat_file_parts WHERE file_id = ?").bind(id).first<{ n: number }>();
  if (!file || (have?.n ?? 0) !== file.total) throw new HttpError(409, "file_incomplete", "El archivo no se subió completo.");
}

/** Coach: one part of a file, sealed for the client and for him. Retrying a part replaces it. */
export async function handleCoachFilePart(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
  const c = await coach(request, env, deps, SEND_BODY);
  const id = idOf(c.body.id);
  const who = await clientOf(env.DB, c.body.client);
  const { idx, total } = c.body;
  if (!Number.isSafeInteger(idx) || !Number.isSafeInteger(total) || (total as number) < 1 || (total as number) > CHAT_LIMITS.pdfMaxParts || (idx as number) < 0 || (idx as number) >= (total as number)) {
    throw new HttpError(400, "bad_request", "La parte del archivo no es válida.");
  }
  const box = parseBox(c.body.box, "pdfpart");
  checkParties(box, coachBoxKey(env), who.key);
  // A plan's PDF (audit point 53): linked to the plan's id, never to a chat message.
  const planId = c.body.planId === undefined || c.body.planId === null ? null : idOf(c.body.planId);
  if ((await env.DB.prepare("SELECT 1 AS ok FROM chat_messages WHERE id = ?").bind(id).first()) !== null) {
    throw new HttpError(409, "id_in_use", "Ese identificador ya se usó.");
  }
  const text = JSON.stringify(box);
  const prior = await env.DB.prepare("SELECT app_user_id, total, plan_id, sender FROM chat_files WHERE id = ?").bind(id).first<{ app_user_id: string; total: number; plan_id: string | null; sender: string }>();
  if (prior && (prior.app_user_id !== who.id || (prior.plan_id ?? null) !== planId || prior.sender !== "coach")) throw new HttpError(409, "id_in_use", "Ese identificador ya se usó.");
  // A chat file keeps its number of parts; a plan's PDF may be generated again (a retried delivery, a new version):
  // with another number of parts its old parts go first, so a shorter file never keeps a stale tail.
  if (prior && prior.total !== total) {
    if (planId === null) throw new HttpError(409, "id_in_use", "Ese identificador ya se usó.");
    await env.DB.batch([
      env.DB.prepare("DELETE FROM chat_file_parts WHERE file_id = ?").bind(id),
      env.DB.prepare("UPDATE chat_files SET total = ?, bytes = 0, created_at = ? WHERE id = ?").bind(total, c.now, id),
    ]);
  }
  // Quota: everything already stored for this client (including the parts of THIS file id), minus only the
  // part being replaced, plus the new part (audit G04: the current file's own bytes used to be left out).
  // The client's own check-in photos have their own quota (point 60).
  const used = await env.DB.prepare("SELECT COALESCE(SUM(bytes), 0) AS n FROM chat_files WHERE app_user_id = ? AND sender = 'coach'").bind(who.id).first<{ n: number }>();
  const replaced = prior
    ? await env.DB.prepare("SELECT LENGTH(box) AS n FROM chat_file_parts WHERE file_id = ? AND idx = ?").bind(id, idx).first<{ n: number }>()
    : null;
  if ((used?.n ?? 0) - (replaced?.n ?? 0) + text.length > CHAT_LIMITS.pdfBytesPerClient) throw new HttpError(409, "too_many_files", "Este cliente ya tiene demasiados archivos: espera a que se borren los viejos.");
  if ((await reserveAttempt(env.DB, "coach-file-parts", hourBucket(c.now), CHAT_LIMITS.pdfPartsPerHour)) === null) throw rateLimited("coach_file_parts");
  await env.DB.batch([
    env.DB.prepare("INSERT OR IGNORE INTO chat_files (id, app_user_id, total, bytes, created_at, plan_id) VALUES (?, ?, ?, 0, ?, ?)").bind(id, who.id, total, c.now, planId),
    env.DB.prepare("INSERT OR REPLACE INTO chat_file_parts (file_id, idx, box) VALUES (?, ?, ?)").bind(id, idx, text),
    env.DB.prepare("UPDATE chat_files SET bytes = COALESCE((SELECT SUM(LENGTH(box)) FROM chat_file_parts WHERE file_id = ?), 0) WHERE id = ?").bind(id, id),
  ]);
  return json({ ok: true });
}

/** Client: one part of a file of its own conversation. Another client's file answers 404. */
export async function handleChatFile(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
  const c = await client(request, env, deps, SMALL_BODY);
  const id = idOf(c.body.id);
  const idx = c.body.idx;
  if (!Number.isSafeInteger(idx) || (idx as number) < 0 || (idx as number) >= CHAT_LIMITS.pdfMaxParts) throw new HttpError(400, "bad_request", "La parte del archivo no es válida.");
  if ((await reserveAttempt(env.DB, `chat-file:${c.appUserId}`, hourBucket(c.now), CHAT_LIMITS.pdfPartsPerHour)) === null) throw rateLimited("chat_file");
  const row = await env.DB.prepare(
    `SELECT p.box, f.total FROM chat_file_parts p JOIN chat_files f ON f.id = p.file_id
       JOIN chat_messages m ON m.id = f.id AND m.kind = 'pdf'
      WHERE p.file_id = ? AND p.idx = ? AND f.app_user_id = ? AND m.app_user_id = ? AND f.sender = 'coach'`,
  )
    .bind(id, idx, c.appUserId, c.appUserId)
    .first<{ box: string; total: number }>();
  if (!row) throw new HttpError(404, "not_found", "Ese archivo ya no está disponible.");
  return json({ box: JSON.parse(row.box) as unknown, total: row.total });
}

/**
 * Client: one part of the PDF of one of its plans (audit point 53). Not gated by the chat's plan rule, like
 * /v1/chat/plans: the PDF goes with a plan the client can already read. Hidden while that purchase is still being
 * prepared or was not viable (the same rule as plansOf), and gone when the plan is withdrawn or after 90 days.
 */
export async function handleChatPlanFile(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
  const c = await client(request, env, deps, SMALL_BODY, false);
  const id = idOf(c.body.id);
  const idx = c.body.idx;
  if (!Number.isSafeInteger(idx) || (idx as number) < 0 || (idx as number) >= CHAT_LIMITS.pdfMaxParts) throw new HttpError(400, "bad_request", "La parte del archivo no es válida.");
  if ((await reserveAttempt(env.DB, `chat-file:${c.appUserId}`, hourBucket(c.now), CHAT_LIMITS.pdfPartsPerHour)) === null) throw rateLimited("chat_file");
  const row = await env.DB.prepare(
    `SELECT p.box, f.total FROM chat_file_parts p JOIN chat_files f ON f.id = p.file_id
       JOIN coach_plans cp ON cp.id = f.plan_id AND cp.app_user_id = f.app_user_id AND cp.deleted_at IS NULL
      WHERE p.file_id = ? AND p.idx = ? AND f.app_user_id = ?
        AND NOT EXISTS (SELECT 1 FROM plan_services s WHERE s.id = cp.service_id AND s.state IN ('form_pending', 'in_review', 'not_viable'))`,
  )
    .bind(id, idx, c.appUserId)
    .first<{ box: string; total: number }>();
  if (!row) throw new HttpError(404, "not_found", "Ese archivo ya no está disponible.");
  return json({ box: JSON.parse(row.box) as unknown, total: row.total });
}

/* ---------- check-in photos from the client (point 60) ---------- */

function partOf(body: Record<string, unknown>, maxParts: number): { idx: number; total: number } {
  const { idx, total } = body;
  if (!Number.isSafeInteger(idx) || !Number.isSafeInteger(total) || (total as number) < 1 || (total as number) > maxParts || (idx as number) < 0 || (idx as number) >= (total as number)) {
    throw new HttpError(400, "bad_request", "La parte del archivo no es válida.");
  }
  return { idx: idx as number, total: total as number };
}

/**
 * Client: POST /v1/chat/photo-part { id, idx, total, box } → { ok }. One part of a check-in photo, sealed by the phone
 * for Marcos and for itself (the server can't open it). The photo is named only inside the encrypted check-in text
 * (src/lib/checkin.ts), so nothing here says what it shows or which check-in it belongs to. Retrying a part replaces it.
 */
export async function handleChatPhotoPart(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
  const c = await client(request, env, deps, SEND_BODY);
  const coach = coachBoxKey(env);
  const id = idOf(c.body.id);
  const { idx, total } = partOf(c.body, CHAT_LIMITS.photoMaxParts);
  const mine = await clientKey(env.DB, c.appUserId);
  if (!mine) throw new HttpError(409, "key_required", "Primero registra la llave del teléfono.");
  const box = parseBox(c.body.box, "pdfpart");
  checkParties(box, mine, coach);
  if ((await env.DB.prepare("SELECT 1 AS ok FROM chat_messages WHERE id = ?").bind(id).first()) !== null) throw new HttpError(409, "id_in_use", "Ese identificador ya se usó.");
  const prior = await env.DB.prepare("SELECT app_user_id, total, sender FROM chat_files WHERE id = ?").bind(id).first<{ app_user_id: string; total: number; sender: string }>();
  if (prior && (prior.app_user_id !== c.appUserId || prior.total !== total || prior.sender !== "client")) throw new HttpError(409, "id_in_use", "Ese identificador ya se usó.");
  const text = JSON.stringify(box);
  const used = await env.DB.prepare("SELECT COALESCE(SUM(bytes), 0) AS n FROM chat_files WHERE app_user_id = ? AND sender = 'client'").bind(c.appUserId).first<{ n: number }>();
  const replaced = prior ? await env.DB.prepare("SELECT LENGTH(box) AS n FROM chat_file_parts WHERE file_id = ? AND idx = ?").bind(id, idx).first<{ n: number }>() : null;
  if ((used?.n ?? 0) - (replaced?.n ?? 0) + text.length > CHAT_LIMITS.photoBytesPerClient) throw new HttpError(409, "too_many_files", "Ya hay demasiadas fotos guardadas: espera a que se borren las viejas.");
  if ((await reserveAttempt(env.DB, `chat-photo:${c.appUserId}`, hourBucket(c.now), CHAT_LIMITS.photoPartsPerHour)) === null) throw rateLimited("chat_photo");
  await env.DB.batch([
    env.DB.prepare("INSERT OR IGNORE INTO chat_files (id, app_user_id, total, bytes, created_at, sender) VALUES (?, ?, ?, 0, ?, 'client')").bind(id, c.appUserId, total, c.now),
    env.DB.prepare("INSERT OR REPLACE INTO chat_file_parts (file_id, idx, box) VALUES (?, ?, ?)").bind(id, idx, text),
    env.DB.prepare("UPDATE chat_files SET bytes = COALESCE((SELECT SUM(LENGTH(box)) FROM chat_file_parts WHERE file_id = ?), 0) WHERE id = ?").bind(id, id),
  ]);
  return json({ ok: true });
}

/** Coach: POST /v1/coach-app/photo-part { client, id, idx } → { box, total }: one part of that client's check-in photo. */
export async function handleCoachPhotoPart(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
  const c = await coach(request, env, deps, SMALL_BODY);
  const who = await clientOf(env.DB, c.body.client);
  const id = idOf(c.body.id);
  const idx = c.body.idx;
  if (!Number.isSafeInteger(idx) || (idx as number) < 0 || (idx as number) >= CHAT_LIMITS.photoMaxParts) throw new HttpError(400, "bad_request", "La parte del archivo no es válida.");
  const row = await env.DB.prepare(
    `SELECT p.box, f.total FROM chat_file_parts p JOIN chat_files f ON f.id = p.file_id
      WHERE p.file_id = ? AND p.idx = ? AND f.app_user_id = ? AND f.sender = 'client'`,
  )
    .bind(id, idx, who.id)
    .first<{ box: string; total: number }>();
  if (!row) throw new HttpError(404, "not_found", "Esa foto ya no está disponible.");
  return json({ box: JSON.parse(row.box) as unknown, total: row.total });
}

/** «Marcos te respondió», without the text: the notification goes through Apple, Google and Expo. */
export async function notifyClient(env: Env, appUserId: string, fetchImpl: typeof fetch, what: "chat" | "plan" | "plan_update" | "status" = "chat"): Promise<boolean> {
  const row = await env.DB.prepare("SELECT token, locale FROM push_tokens WHERE app_user_id = ?").bind(appUserId).first<{ token: string; locale: string }>();
  if (!row) return false;
  // The coach who attends this client (audit point 65): Génesis's clients read her name, not Marcos's.
  const name = coachFullName(env, await attendingCoach(env.DB, appUserId));
  const en = row.locale === "en";
  const bodies = {
    // A new version (point 48): generic, without the coach's name or any content.
    plan_update: en ? "Your plan was updated." : "Tu plan se actualizó.",
    plan: en ? `${name} sent you a plan.` : `${name} te envió un plan.`,
    status: en ? `There is news about your plan.` : `Hay novedades sobre tu plan.`,
    chat: en ? `${name} replied in the chat.` : `${name} te respondió en el chat.`,
  } as const;
  const body = bodies[what];
  const headers: Record<string, string> = { "Content-Type": "application/json", Accept: "application/json" };
  const access = secret(env.EXPO_ACCESS_TOKEN);
  if (access) headers.Authorization = `Bearer ${access}`;
  try {
    const res = await fetchImpl(EXPO_PUSH_URL, {
      method: "POST",
      headers,
      // A new version opens «Mi plan» like a delivery: older apps know the type «plan», not a new one.
      body: JSON.stringify([{ to: row.token, title: name, body, sound: "default", data: { type: what === "plan_update" ? "plan" : what } }]),
      signal: AbortSignal.timeout(PUSH_TIMEOUT_MS),
    });
    return res.ok;
  } catch {
    console.warn({ event: "chat_push_failed" });
    return false;
  }
}

/* ---------- plans per client (batch C6) ---------- */

type PlanRow = { id: string; kind: "diet" | "routine" | "full"; box: string; created_at: number; updated_at: number; version: number | null };
const planView = (r: PlanRow) => ({ id: r.id, kind: r.kind, box: JSON.parse(r.box) as unknown, createdAt: r.created_at, updatedAt: r.updated_at, version: r.version ?? 1 });

/** States of a purchase whose plan the client does not see yet (or will never see). */
const HIDDEN_STATES = "('form_pending', 'in_review', 'not_viable')";

/** The client's plans; for the client (`forClient`), not those of a purchase Marcos has not delivered yet. */
async function plansOf(db: D1Database, appUserId: string, forClient = false) {
  const hidden = forClient ? ` AND NOT EXISTS (SELECT 1 FROM plan_services s WHERE s.id = coach_plans.service_id AND s.state IN ${HIDDEN_STATES})` : "";
  const { results } = await db
    .prepare(`SELECT id, kind, box, created_at, updated_at, version FROM coach_plans WHERE app_user_id = ? AND deleted_at IS NULL${hidden} ORDER BY updated_at DESC LIMIT ?`)
    .bind(appUserId, CHAT_LIMITS.plansPerClient)
    .all<PlanRow>();
  return results.map(planView);
}

export async function handleChatPlans(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
  const c = await client(request, env, deps, SMALL_BODY, false);
  if ((await reserveAttempt(env.DB, `chat-plans:${c.appUserId}`, hourBucket(c.now), 120)) === null) throw rateLimited("chat_plans");
  return json({ plans: await plansOf(env.DB, c.appUserId, true) });
}

type PlanState = { app_user_id: string; version: number; deleted_at: number | null; service_id: string | null };

/** Whether the client already sees this purchase's plan (no purchase, or one past «in_review»). */
async function serviceVisible(db: D1Database, serviceId: string | null): Promise<boolean> {
  if (serviceId === null) return true;
  const row = await db.prepare(`SELECT 1 AS hidden FROM plan_services WHERE id = ? AND state IN ${HIDDEN_STATES}`).bind(serviceId).first();
  return row === null;
}

/**
 * Point 48: the plan the client already sees becomes version `row.version + 1`. In one transaction, conditional on
 * the version read: the version it replaces is kept in coach_plan_versions (only inserted, never changed), then the
 * latest is replaced in coach_plans and copied to the history too. False when another upload got there first.
 */
async function putNextVersion(db: D1Database, id: string, from: number, kind: string, text: string, serviceId: string | null, now: number): Promise<boolean> {
  const copy = `INSERT OR IGNORE INTO coach_plan_versions (plan_id, version, app_user_id, box, bytes, created_at)
    SELECT id, version, app_user_id, box, bytes, updated_at FROM coach_plans WHERE id = ? AND version = ? AND deleted_at IS NULL`;
  const res = await db.batch([
    db.prepare(copy).bind(id, from),
    db
      .prepare("UPDATE coach_plans SET kind = ?, box = ?, bytes = ?, updated_at = ?, version = ?, service_id = COALESCE(?, service_id) WHERE id = ? AND version = ? AND deleted_at IS NULL")
      .bind(kind, text, text.length, now, from + 1, serviceId, id, from),
    db.prepare(copy).bind(id, from + 1),
    // The Central's audit (migration 0024): only if this batch made the new version.
    auditPlanVersion(db, id, from, from + 1, now),
  ]);
  return (res[1]?.meta.changes ?? 0) === 1;
}

export async function handleCoachPlanPut(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
  const c = await coach(request, env, deps, SEND_BODY);
  const who = await clientOf(env.DB, c.body.client);
  const id = idOf(c.body.id);
  const kind = c.body.kind;
  if (kind !== "diet" && kind !== "routine" && kind !== "full") throw new HttpError(400, "bad_request", "Tipo de plan no válido.");
  const box = parseBox(c.body.box, "plan");
  checkParties(box, coachBoxKey(env), who.key);
  // An optional purchase («Retos y planes», phase C): it must be one of this client's services.
  const serviceId = c.body.serviceId === undefined || c.body.serviceId === null ? null : c.body.serviceId;
  let preparing = false;
  if (serviceId !== null) {
    if (typeof serviceId !== "string" || !SERVICE_ID.test(serviceId)) throw new HttpError(400, "bad_request", "El servicio no es válido.");
    const own = await env.DB.prepare("SELECT kind, state FROM plan_services WHERE id = ? AND app_user_id = ?").bind(serviceId, who.id).first<{ kind: string; state: string }>();
    if (!own) throw new HttpError(404, "not_found", "Ese servicio no es de este cliente.");
    // Only a personalized plan Marcos is preparing or has delivered: never one the client deleted or got refunded.
    if (own.kind !== "plan" || (own.state !== "in_review" && own.state !== "delivered" && own.state !== "active" && own.state !== "paused")) {
      throw new HttpError(409, "wrong_state", "Ese plan ya no admite cambios.", { state: own.state });
    }
    preparing = own.state === "in_review";
  }
  const owner = await env.DB.prepare("SELECT app_user_id, version, deleted_at, service_id FROM coach_plans WHERE id = ?").bind(id).first<PlanState>();
  if (owner && owner.app_user_id !== who.id) throw new HttpError(409, "id_in_use", "Ese identificador ya se usó.");
  const text = JSON.stringify(box);
  // Point 48: replacing a plan the client already sees makes a new version and keeps the one before, never overwrites it.
  if (owner && owner.deleted_at === null) {
    if (serviceId !== null && owner.service_id !== null && owner.service_id !== serviceId) throw new HttpError(409, "id_in_use", "Ese identificador ya se usó.");
    if (!preparing && (await serviceVisible(env.DB, owner.service_id ?? serviceId))) {
      const version = await nextVersion(env.DB, id, owner.version, kind, text, serviceId, c.now);
      const notified = await notifyClient(env, who.id, deps.fetchImpl ?? fetch, "plan_update");
      return json({ ok: true, notified, version });
    }
  }
  if (!owner) {
    const count = await env.DB.prepare("SELECT COUNT(*) AS n FROM coach_plans WHERE app_user_id = ? AND deleted_at IS NULL").bind(who.id).first<{ n: number }>();
    if ((count?.n ?? 0) >= CHAT_LIMITS.plansPerClient) throw new HttpError(409, "too_many_plans", "Este cliente ya tiene demasiados planes: retira alguno.");
  }
  // The checks above give clear errors; this write repeats them atomically, so two uploads at the same moment
  // can't put a plan under another client's id or go past the limit. A withdrawn plan starts again at version 1.
  const put = await env.DB.prepare(
    `INSERT INTO coach_plans (id, app_user_id, kind, box, bytes, created_at, updated_at, service_id)
     SELECT ?, ?, ?, ?, ?, ?, ?, ? WHERE (SELECT COUNT(*) FROM coach_plans WHERE app_user_id = ? AND deleted_at IS NULL AND id <> ?) < ?
     ON CONFLICT(id) DO UPDATE SET kind = excluded.kind, box = excluded.box, bytes = excluded.bytes, updated_at = excluded.updated_at,
       version = CASE WHEN coach_plans.deleted_at IS NULL THEN coach_plans.version ELSE 1 END, deleted_at = NULL,
       service_id = COALESCE(excluded.service_id, coach_plans.service_id)
     WHERE coach_plans.app_user_id = excluded.app_user_id`,
  )
    .bind(id, who.id, kind, text, text.length, c.now, c.now, serviceId, who.id, id, CHAT_LIMITS.plansPerClient)
    .run();
  if (!put.meta.changes) {
    const latest = await env.DB.prepare("SELECT app_user_id FROM coach_plans WHERE id = ?").bind(id).first<{ app_user_id: string }>();
    if (latest && latest.app_user_id !== who.id) throw new HttpError(409, "id_in_use", "Ese identificador ya se usó.");
    throw new HttpError(409, "too_many_plans", "Este cliente ya tiene demasiados planes: retira alguno.");
  }
  // Still being prepared: no notice now (the client can't see it yet); «Entregar» sends the only one.
  const notified = preparing ? false : await notifyClient(env, who.id, deps.fetchImpl ?? fetch, "plan");
  return json({ ok: true, notified });
}

/** The next version of a plan the client sees, or 409 when the history is full or another upload got there first. */
async function nextVersion(db: D1Database, id: string, from: number, kind: string, text: string, serviceId: string | null, now: number): Promise<number> {
  if (from >= CHAT_LIMITS.planVersions) throw new HttpError(409, "too_many_versions", "Este plan ya tiene demasiadas versiones.", { version: from });
  if (!(await putNextVersion(db, id, from, kind, text, serviceId, now))) {
    const latest = await db.prepare("SELECT version FROM coach_plans WHERE id = ?").bind(id).first<{ version: number }>();
    throw new HttpError(409, "version_conflict", "Otra versión de este plan se subió a la vez. Vuelve a abrirlo.", { version: latest?.version ?? null });
  }
  return from + 1;
}

/**
 * POST /v1/coach-app/plan-version { client, serviceId, version, box } → { ok, version, notified } (point 48): «Entregar
 * versión N» of the plan delivered for a purchase that is delivered, active or paused. `version` is the one the Central
 * means to create (the current one + 1). Retrying after a lost answer is safe: a version that already exists answers
 * ok again, stores nothing and sends no second notice. The client's phone gets «Tu plan se actualizó», no content.
 */
export async function handleCoachPlanVersion(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
  const c = await coach(request, env, deps, SEND_BODY);
  const who = await clientOf(env.DB, c.body.client);
  const serviceId = c.body.serviceId;
  if (typeof serviceId !== "string" || !SERVICE_ID.test(serviceId) || serviceId.length > 56) throw new HttpError(400, "bad_request", "El servicio no es válido.");
  const version = c.body.version;
  if (!Number.isSafeInteger(version) || (version as number) < 2) throw new HttpError(400, "bad_request", "La versión no es válida.");
  const own = await env.DB.prepare("SELECT kind, state FROM plan_services WHERE id = ? AND app_user_id = ?").bind(serviceId, who.id).first<{ kind: string; state: string }>();
  if (!own) throw new HttpError(404, "not_found", "Ese servicio no es de este cliente.");
  if (own.kind !== "plan" || (own.state !== "delivered" && own.state !== "active" && own.state !== "paused")) {
    throw new HttpError(409, "wrong_state", "Solo un plan entregado, activo o en pausa admite una versión nueva.", { state: own.state });
  }
  const id = `svcplan_${serviceId}`;
  const row = await env.DB.prepare("SELECT app_user_id, version, deleted_at, service_id FROM coach_plans WHERE id = ? AND app_user_id = ? AND deleted_at IS NULL")
    .bind(id, who.id)
    .first<PlanState>();
  if (!row) throw new HttpError(404, "not_found", "Ese plan no está entregado.");
  // A retry of a version that was already stored: the same answer, nothing new, no second notice.
  // `replay: true`: the version number alone can't tell a retry from a different draft, so the Central compares the
  // stored plan with the one it meant to send before it calls it delivered.
  if ((version as number) <= row.version) return json({ ok: true, version: row.version, notified: false, replay: true });
  if (version !== row.version + 1) throw new HttpError(409, "version_conflict", "La versión no sigue a la última entregada. Vuelve a abrir el plan.", { version: row.version });
  const box = parseBox(c.body.box, "plan");
  checkParties(box, coachBoxKey(env), who.key);
  try {
    await nextVersion(env.DB, id, row.version, "full", JSON.stringify(box), null, c.now);
  } catch (e) {
    // Two clicks of the same delivery at once: the one that lost finds its version stored by the other.
    const now = await env.DB.prepare("SELECT version FROM coach_plans WHERE id = ?").bind(id).first<{ version: number }>();
    if (e instanceof HttpError && e.code === "version_conflict" && (now?.version ?? 0) >= (version as number)) return json({ ok: true, version: now!.version, notified: false, replay: true });
    throw e;
  }
  const notified = await notifyClient(env, who.id, deps.fetchImpl ?? fetch, "plan_update");
  return json({ ok: true, version, notified });
}

/** A plan of this client that the client may read (not withdrawn, not of a purchase still being prepared). */
async function readablePlan(db: D1Database, appUserId: string, raw: unknown) {
  const id = idOf(raw);
  const row = await db
    .prepare(`SELECT id, kind, box, created_at, updated_at, version FROM coach_plans WHERE id = ? AND app_user_id = ? AND deleted_at IS NULL
       AND NOT EXISTS (SELECT 1 FROM plan_services s WHERE s.id = coach_plans.service_id AND s.state IN ${HIDDEN_STATES})`)
    .bind(id, appUserId)
    .first<PlanRow>();
  if (!row) throw new HttpError(404, "not_found", "Ese plan ya no está disponible.");
  return row;
}

/**
 * POST /v1/chat/plan-versions { id } → { versions: [{ version, createdAt }] } (newest first): the versions of one of
 * the client's plans, without their content. Like /v1/chat/plans it needs no current plan: history stays readable.
 */
export async function handleChatPlanVersions(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
  const c = await client(request, env, deps, SMALL_BODY, false);
  if ((await reserveAttempt(env.DB, `chat-plan-versions:${c.appUserId}`, hourBucket(c.now), 120)) === null) throw rateLimited("chat_plan_versions");
  const row = await readablePlan(env.DB, c.appUserId, c.body.id);
  const { results } = await env.DB.prepare("SELECT version, created_at FROM coach_plan_versions WHERE plan_id = ? AND app_user_id = ? ORDER BY version DESC LIMIT ?")
    .bind(row.id, c.appUserId, CHAT_LIMITS.planVersions)
    .all<{ version: number; created_at: number }>();
  const versions = results.map((r) => ({ version: r.version, createdAt: r.created_at }));
  // A plan never revised has no history rows: its only version is the one in coach_plans.
  if (!versions.some((v) => v.version === (row.version ?? 1))) versions.unshift({ version: row.version ?? 1, createdAt: row.updated_at });
  return json({ versions });
}

/** POST /v1/chat/plan-version { id, version } → { version, box, createdAt }: one earlier version, sealed as it was sent. */
export async function handleChatPlanVersion(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
  const c = await client(request, env, deps, SMALL_BODY, false);
  if ((await reserveAttempt(env.DB, `chat-plan-version:${c.appUserId}`, hourBucket(c.now), 240)) === null) throw rateLimited("chat_plan_version");
  const row = await readablePlan(env.DB, c.appUserId, c.body.id);
  const version = c.body.version;
  if (!Number.isSafeInteger(version) || (version as number) < 1) throw new HttpError(400, "bad_request", "La versión no es válida.");
  if (version === (row.version ?? 1)) return json({ version, box: JSON.parse(row.box) as unknown, createdAt: row.updated_at });
  const old = await env.DB.prepare("SELECT box, created_at FROM coach_plan_versions WHERE plan_id = ? AND app_user_id = ? AND version = ?")
    .bind(row.id, c.appUserId, version)
    .first<{ box: string; created_at: number }>();
  if (!old) throw new HttpError(404, "not_found", "Esa versión ya no está disponible.");
  return json({ version, box: JSON.parse(old.box) as unknown, createdAt: old.created_at });
}

export async function handleCoachPlanList(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
  const c = await coach(request, env, deps, SMALL_BODY);
  const who = await clientOf(env.DB, c.body.client);
  return json({ plans: await plansOf(env.DB, who.id), clientKey: who.key });
}

export async function handleCoachPlanDelete(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
  const c = await coach(request, env, deps, SMALL_BODY);
  const who = await clientOf(env.DB, c.body.client);
  const id = idOf(c.body.id);
  // Withdrawn plans keep no content: the box is replaced by an empty object, every earlier version goes too, and so
  // does the plan's PDF (audit point 53).
  await env.DB.batch([
    env.DB.prepare("UPDATE coach_plans SET deleted_at = ?, box = '{}', bytes = 2, version = 1 WHERE id = ? AND app_user_id = ?").bind(c.now, id, who.id),
    env.DB.prepare("DELETE FROM coach_plan_versions WHERE plan_id = ? AND app_user_id = ?").bind(id, who.id),
    env.DB.prepare("DELETE FROM chat_file_parts WHERE file_id IN (SELECT id FROM chat_files WHERE plan_id = ? AND app_user_id = ?)").bind(id, who.id),
    env.DB.prepare("DELETE FROM chat_files WHERE plan_id = ? AND app_user_id = ?").bind(id, who.id),
  ]);
  return json({ ok: true });
}


/* ---------- L1-17: re-sending a plan after the client's key changed ---------- */

/**
 * A sealed box (stored JSON text) that does not list `key` among its readers. Pure SQL on the box's public `keys[].to`
 * (the recipients' public keys, never content), so the server decides without reading anything.
 */
const NOT_FOR_KEY = (box: string, key: string) => `NOT EXISTS (SELECT 1 FROM json_each(${box}, '$.keys') j WHERE json_extract(j.value, '$.to') = ${key})`;

/**
 * The plans of every client that their current chat key cannot open: the plan's latest box, or the
 * first part of its PDF, is not sealed for the key in chat_keys. Withdrawn plans and purchases declared not viable are
 * left out (the client never sees them). Earlier versions (coach_plan_versions) are not listed: they stay as they were sent.
 */
async function stalePlans(db: D1Database) {
  const { results } = await db
    .prepare(
      `SELECT cp.app_user_id AS client, k.box_public_key AS clientKey, k.updated_at AS keyChangedAt,
              cp.id, cp.kind, cp.version, cp.service_id AS serviceId, s.state AS serviceState, cp.updated_at AS updatedAt,
              ${NOT_FOR_KEY("cp.box", "k.box_public_key")} AS planStale,
              EXISTS (SELECT 1 FROM chat_files f WHERE f.plan_id = cp.id AND f.app_user_id = cp.app_user_id) AS pdf,
              EXISTS (SELECT 1 FROM chat_files f JOIN chat_file_parts p ON p.file_id = f.id AND p.idx = 0
                       WHERE f.plan_id = cp.id AND f.app_user_id = cp.app_user_id AND ${NOT_FOR_KEY("p.box", "k.box_public_key")}) AS pdfStale
         FROM coach_plans cp
         JOIN chat_keys k ON k.app_user_id = cp.app_user_id
         LEFT JOIN plan_services s ON s.id = cp.service_id
        WHERE cp.deleted_at IS NULL
          AND (s.state IS NULL OR s.state <> 'not_viable')
          AND (${NOT_FOR_KEY("cp.box", "k.box_public_key")}
               OR EXISTS (SELECT 1 FROM chat_files f JOIN chat_file_parts p ON p.file_id = f.id AND p.idx = 0
                           WHERE f.plan_id = cp.id AND f.app_user_id = cp.app_user_id AND ${NOT_FOR_KEY("p.box", "k.box_public_key")}))
        ORDER BY k.updated_at DESC, cp.updated_at DESC LIMIT ?`,
    )
    .bind(RESEND_LIST_LIMIT)
    .all<{
      client: string;
      clientKey: string;
      keyChangedAt: number;
      id: string;
      kind: string;
      version: number | null;
      serviceId: string | null;
      serviceState: string | null;
      updatedAt: number;
      planStale: number;
      pdf: number;
      pdfStale: number;
    }>();
  return results;
}

/** At most this many plans in one answer of the Central's list (newest key changes first). */
export const RESEND_LIST_LIMIT = 500;

/**
 * POST /v1/chat/plan-resend { publicKey } → { needed, plans } (L1-17). «Mi plan» could not open a plan because it is not
 * sealed for this phone's chat key (new phone, reinstall, restore). Not gated by the chat's plan rule, like /v1/chat/plans:
 * a lapsed plan stays readable. The server checks the claim itself, from the boxes' public recipients:
 *  - no visible plan of this client misses `publicKey` → `needed: false`, nothing is written;
 *  - otherwise the key is recorded in chat_keys (only if it is new: `updated_at` then says when it changed) and the answer
 *    lists the plans to re-send. That row IS the request: the Central's /v1/coach-app/plan-resend-list computes the
 *    pending ones from it, and a plan leaves that list by itself once Marcos re-seals it for the new key.
 * Nothing is deleted or re-sealed here, and the server never sees content. The Central still compares the safety codes
 * (L3-32) before it seals anything for a changed key (coach-app ClientKeyChanged).
 */
export async function handleChatPlanResend(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
  const c = await client(request, env, deps, SMALL_BODY, false);
  if (!isBoxKey(c.body.publicKey)) throw new HttpError(400, "bad_request", "La llave no es válida.");
  const publicKey = c.body.publicKey;
  if ((await reserveAttempt(env.DB, `chat-plan-resend:${c.appUserId}`, hourBucket(c.now), 30)) === null) throw rateLimited("chat_plan_resend");
  // The client's visible plans (same rule as /v1/chat/plans) that `publicKey` cannot open.
  const { results } = await env.DB.prepare(
    `SELECT cp.id FROM coach_plans cp
      WHERE cp.app_user_id = ? AND cp.deleted_at IS NULL
        AND NOT EXISTS (SELECT 1 FROM plan_services s WHERE s.id = cp.service_id AND s.state IN ${HIDDEN_STATES})
        AND ${NOT_FOR_KEY("cp.box", "?")}
      ORDER BY cp.updated_at DESC LIMIT ?`,
  )
    .bind(c.appUserId, publicKey, CHAT_LIMITS.plansPerClient)
    .all<{ id: string }>();
  if (results.length === 0) return json({ needed: false, plans: [] });
  const known = await clientKey(env.DB, c.appUserId);
  if (known !== publicKey) {
    // The same limit as /v1/chat/key: a key change is rare.
    if ((await reserveAttempt(env.DB, `chat-key:${c.appUserId}`, hourBucket(c.now), 10)) === null) throw rateLimited("chat_key");
    await env.DB.prepare(
      `INSERT INTO chat_keys (app_user_id, box_public_key, updated_at) VALUES (?, ?, ?)
       ON CONFLICT(app_user_id) DO UPDATE SET box_public_key = excluded.box_public_key, updated_at = excluded.updated_at
        WHERE chat_keys.box_public_key <> excluded.box_public_key`,
    )
      .bind(c.appUserId, publicKey, c.now)
      .run();
  }
  return json({ needed: true, plans: results.map((r) => r.id) });
}

/**
 * POST /v1/coach-app/plan-resend-list {} → { requests: [{ client, clientKey, keyChangedAt, plans: [{ id, kind, version,
 * serviceId, serviceState, updatedAt, planStale, pdf, pdfStale }] }] } (L1-17). Every client whose current chat key
 * cannot open the latest version of a plan (`planStale`) or its PDF (`pdfStale`), newest key change first. Computed,
 * not stored: a plan leaves the list once it is re-sealed for the client's key (plan-put / plan-version, and file-part
 * with planId for its PDF). Off with CHAT_ENABLED like the rest of the Central's chat routes.
 */
export async function handleCoachPlanResendList(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
  await coach(request, env, deps, SMALL_BODY);
  const rows = await stalePlans(env.DB);
  const byClient = new Map<string, { client: string; clientKey: string; keyChangedAt: number; plans: unknown[] }>();
  for (const r of rows) {
    const entry = byClient.get(r.client) ?? { client: r.client, clientKey: r.clientKey, keyChangedAt: r.keyChangedAt, plans: [] };
    entry.plans.push({
      id: r.id,
      kind: r.kind,
      version: r.version ?? 1,
      serviceId: r.serviceId,
      serviceState: r.serviceState,
      updatedAt: r.updatedAt,
      planStale: r.planStale === 1,
      pdf: r.pdf === 1,
      pdfStale: r.pdfStale === 1,
    });
    byClient.set(r.client, entry);
  }
  return json({ requests: [...byClient.values()] });
}
