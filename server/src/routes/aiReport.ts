/**
 * POST /v1/ai/report — the person reports a result of the AI photo («Reportar un problema con este
 * resultado»). Header `Authorization: Bearer <session>`. Body:
 *
 *   { reason: "wrong_food" | "wrong_amount" | "offensive" | "other", note?: string (≤ 500),
 *     requestKey?: string (the analysis' Idempotency-Key), items?: [{ name, grams, kcal }] (≤ 20) }
 *
 * Answers `{ ok: true }`. Never receives the photo. At most AI_REPORTS_PER_HOUR per app user id. Kept for
 * RETENTION.aiReportDays (lib/usage.ts) and deleted with the account. Nothing identifying is logged.
 */
import type { Env } from "../env";
import { hourBucket } from "../lib/dates";
import { HttpError, isRecord, json, rateLimited, readJsonBody } from "../lib/http";
import { IDEMPOTENCY_KEY_RE } from "../lib/idempotency";
import { requireSession } from "../lib/session";
import { reserveAttempt } from "../lib/usage";

export const AI_REPORT_REASONS = ["wrong_food", "wrong_amount", "offensive", "other"] as const;
export type AiReportReason = (typeof AI_REPORT_REASONS)[number];

export const AI_REPORT_LIMITS = { perHour: 10, noteChars: 500, items: 20, nameChars: 120 } as const;
const MAX_BODY_BYTES = 8 * 1024;

export interface AiReportDeps {
  now?: () => number;
}

export type AiReportItem = { name: string; grams: number; kcal: number };
export type AiReportInput = { reason: AiReportReason; note: string | null; requestKey: string | null; items: AiReportItem[] };

const bad = (message: string) => new HttpError(400, "bad_request", message);

/** Text written by a person: no control characters except line breaks, trimmed. */
function cleanText(value: string): string {
  // eslint-disable-next-line no-control-regex
  return value.replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, "").trim();
}

const amount = (v: unknown, max: number): v is number => typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= max;

/** The report as sent by the app, or a 400 saying what is wrong. */
export function parseAiReport(body: unknown): AiReportInput {
  if (!isRecord(body)) throw bad("Falta el reporte.");
  const reason = body.reason;
  if (typeof reason !== "string" || !(AI_REPORT_REASONS as readonly string[]).includes(reason)) throw bad("Falta el motivo del reporte.");

  let note: string | null = null;
  if (body.note !== undefined && body.note !== null) {
    if (typeof body.note !== "string") throw bad("El comentario no es válido.");
    const text = cleanText(body.note);
    if ([...text].length > AI_REPORT_LIMITS.noteChars) throw bad("El comentario es demasiado largo.");
    note = text === "" ? null : text;
  }

  let requestKey: string | null = null;
  if (body.requestKey !== undefined && body.requestKey !== null) {
    if (typeof body.requestKey !== "string" || !IDEMPOTENCY_KEY_RE.test(body.requestKey)) throw bad("La foto reportada no es válida.");
    requestKey = body.requestKey;
  }

  const items: AiReportItem[] = [];
  if (body.items !== undefined && body.items !== null) {
    if (!Array.isArray(body.items) || body.items.length > AI_REPORT_LIMITS.items) throw bad("El resultado reportado no es válido.");
    for (const raw of body.items) {
      if (!isRecord(raw) || typeof raw.name !== "string") throw bad("El resultado reportado no es válido.");
      const name = cleanText(raw.name);
      if (name === "" || [...name].length > AI_REPORT_LIMITS.nameChars) throw bad("El resultado reportado no es válido.");
      if (!amount(raw.grams, 5000) || !amount(raw.kcal, 20000)) throw bad("El resultado reportado no es válido.");
      items.push({ name, grams: Math.round(raw.grams), kcal: Math.round(raw.kcal) });
    }
  }
  return { reason: reason as AiReportReason, note, requestKey, items };
}

export async function handleAiReport(request: Request, env: Env, deps: AiReportDeps = {}): Promise<Response> {
  const now = (deps.now ?? Date.now)();
  const appUserId = await requireSession(request, env, now);
  const report = parseAiReport(await readJsonBody(request, MAX_BODY_BYTES, "payload_too_large"));
  if ((await reserveAttempt(env.DB, `ai-report:${appUserId}`, hourBucket(now), AI_REPORT_LIMITS.perHour)) === null) {
    throw rateLimited("ai_report");
  }
  await env.DB.prepare(
    "INSERT INTO ai_reports (app_user_id, request_key, reason, note, result, created_at) VALUES (?, ?, ?, ?, ?, ?)",
  )
    .bind(appUserId, report.requestKey, report.reason, report.note, report.items.length > 0 ? JSON.stringify(report.items) : null, now)
    .run();
  console.log({ event: "ai_report", reason: report.reason });
  return json({ ok: true });
}
