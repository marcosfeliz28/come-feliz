/**
 * The 28-day challenge as Marcos publishes it (docs/CENTRAL_COACH.md, batch C7; app: src/lib/guideTemplate.ts).
 *
 *   POST /v1/coach-app/template-put { template } → { ok, id, publishedAt }   (coach's program, signed)
 *   GET  /v1/content/guide-template               → { body, signature, publishedAt } or 404 none
 *
 * The body is served exactly as stored and signed with PLANS_SIGNING_KEY over «come-feliz/guide-template/v1\n<body>»;
 * the app checks it with its PLANS_PUBLIC_KEY and checks every food and exercise before using it. Public: it is the
 * same for everyone and has nothing personal.
 */
import { type Env, perIpHourlyLimit } from "../env";
import { bytesToBase64Url } from "../lib/base64url";
import { hourBucket } from "../lib/dates";
import { HttpError, isRecord, json, limiterIp, rateLimited } from "../lib/http";
import { GUIDE_DAYS, signingKey } from "../lib/plans";
import { reserveAttempt } from "../lib/usage";
import { type ChatDeps, coachRequest } from "./chat";

const MAX_TEMPLATE_CHARS = 300_000;
const PREFIX = "come-feliz/guide-template/v1";
/** Longest daily tip per language (app: TIP_MAX_CHARS in src/lib/guideTips.ts). */
export const TIP_MAX_CHARS = 160;

/**
 * A day's optional tip (`tip`, and `tipBulk` for Aumento when it is derived): absent, or { es, en } strings of at most
 * TIP_MAX_CHARS. Challenges published before tips existed have none and stay valid.
 */
const validTip = (v: unknown) =>
  v === undefined || (isRecord(v) && typeof v.es === "string" && typeof v.en === "string" && v.es.trim().length <= TIP_MAX_CHARS && v.en.trim().length <= TIP_MAX_CHARS);
const validTips = (days: unknown[]) => days.every((d) => !isRecord(d) || (validTip(d.tip) && validTip(d.tipBulk)));

export async function handleTemplatePut(request: Request, env: Env, deps: ChatDeps = {}): Promise<Response> {
  const c = await coachRequest(request, env, deps, MAX_TEMPLATE_CHARS + 4096);
  const t = c.body.template;
  // A light check here; the app checks every food and exercise against its own lists.
  if (!isRecord(t) || t.v !== 1 || typeof t.id !== "string" || !/^[a-z0-9-]{3,40}$/.test(t.id) || typeof t.title !== "string") {
    throw new HttpError(400, "bad_request", "El reto no es válido.");
  }
  if (!Array.isArray(t.cut) || t.cut.length !== GUIDE_DAYS || (t.bulk !== undefined && (!Array.isArray(t.bulk) || t.bulk.length !== GUIDE_DAYS))) {
    throw new HttpError(400, "bad_request", `El reto debe tener ${GUIDE_DAYS} días.`);
  }
  if (t.messages !== undefined && (!Array.isArray(t.messages) || t.messages.length !== GUIDE_DAYS || t.messages.some((m) => typeof m !== "string" || m.length > 600))) {
    throw new HttpError(400, "bad_request", "Los mensajes del reto no son válidos.");
  }
  if (!validTips(t.cut) || (Array.isArray(t.bulk) && !validTips(t.bulk))) {
    throw new HttpError(400, "bad_request", `Los consejos del reto no son válidos (máximo ${TIP_MAX_CHARS} caracteres en cada idioma).`);
  }
  const body = JSON.stringify(t);
  if (body.length > MAX_TEMPLATE_CHARS) throw new HttpError(413, "payload_too_large", "El reto es demasiado grande.");
  await env.DB.prepare("INSERT INTO content_templates (kind, template_id, body, published_at) VALUES ('guide', ?, ?, ?)").bind(t.id, body, c.now).run();
  return json({ ok: true, id: t.id, publishedAt: c.now });
}

/**
 * Reads of the published challenge per IP per clock hour (CONTENT_READS_PER_IP_PER_HOUR overrides it). The app reads it
 * a few times a day and phones keep it for five minutes; the limit only stops a script (audit of 7 December 2026).
 */
export const CONTENT_READS_PER_IP_PER_HOUR = 120;

export async function handleGuideTemplate(env: Env, request: Request, now: number = Date.now()): Promise<Response> {
  const limit = perIpHourlyLimit(env.CONTENT_READS_PER_IP_PER_HOUR, CONTENT_READS_PER_IP_PER_HOUR);
  if ((await reserveAttempt(env.DB, `content:${limiterIp(request)}`, hourBucket(now), limit)) === null) throw rateLimited("content_ip");
  const row = await env.DB.prepare("SELECT body, published_at FROM content_templates WHERE kind = 'guide' ORDER BY seq DESC LIMIT 1").first<{ body: string; published_at: number }>();
  if (!row) return json({ error: "not_found", message: "Todavía no hay un reto publicado." }, 404);
  const key = await signingKey(env.PLANS_SIGNING_KEY);
  if (!key) throw new HttpError(503, "not_configured", "El servidor no está configurado.");
  const signature = await crypto.subtle.sign({ name: "Ed25519" }, key, new TextEncoder().encode(`${PREFIX}\n${row.body}`));
  return json({ body: row.body, signature: bytesToBase64Url(new Uint8Array(signature)), publishedAt: row.published_at }, 200, { "Cache-Control": "public, max-age=300" });
}
