/**
 * Asistente de Marcos (docs/ASISTENTE_COACH_CLAUDE.md). Signed requests of the coach's program, like the rest of
 * /v1/coach-app/*. The program decrypts the chat and sends the text it needs help with; this server asks Claude and
 * answers. It stores NOTHING and logs no content.
 *
 *   POST /v1/coach-app/assistant/draft    { name?, messages, note?, faq?, hint? } → { draft, warnings, label }
 *   POST /v1/coach-app/assistant/summary  { name?, messages, note?, tags?, faq?, facts } → { summary, actions }
 *   POST /v1/coach-app/assistant/classify { name?, messages, faq? } → { decision: auto|marcos|crisis, category, reply?, reason? }
 *
 * Off unless ASSISTANT_ENABLED=true (503 not_enabled) and ANTHROPIC_API_KEY is set (503 not_configured).
 */
import type { Env } from "../env";
import { assistantEnabled, assistantRequestsPerHour, secret } from "../env";
import type { ClientOverrides } from "../ai/analyze";
import {
  ASSISTANT_LABEL,
  ASSISTANT_LIMITS,
  classifyAndAnswer,
  draftReply,
  type Facts,
  parseCommon,
  parseMessages,
  summarizeClient,
} from "../lib/assistant";
import { hourBucket } from "../lib/dates";
import { HttpError, isRecord, json, rateLimited } from "../lib/http";
import { reserveAttempt } from "../lib/usage";
import { type ChatDeps, coachRequest } from "./chat";

export interface AssistantDeps extends ChatDeps {
  /** TEST ONLY: a fake transport for the Anthropic SDK. */
  claude?: ClientOverrides;
}

async function start(request: Request, env: Env, deps: AssistantDeps) {
  if (!assistantEnabled(env)) throw new HttpError(503, "not_enabled", "El asistente todavía no está encendido.");
  const key = secret(env.ANTHROPIC_API_KEY);
  if (!key) throw new HttpError(503, "not_configured", "El asistente no está configurado en el servidor.");
  const c = await coachRequest(request, env, deps, ASSISTANT_LIMITS.body);
  // One budget per coach: the program is the only caller.
  if ((await reserveAttempt(env.DB, "assistant", hourBucket(c.now), assistantRequestsPerHour(env))) === null) throw rateLimited("assistant");
  return { key, body: c.body };
}

const refused = () => new HttpError(422, "ai_refused", "Claude no pudo trabajar con este mensaje. Escríbelo tú.");

export async function handleAssistantDraft(request: Request, env: Env, deps: AssistantDeps = {}): Promise<Response> {
  const { key, body } = await start(request, env, deps);
  const common = parseCommon(body);
  const lines = parseMessages(body.messages);
  const hint = typeof body.hint === "string" ? body.hint.slice(0, 300).trim() : "";
  const res = await draftReply(env, key, { ...common, lines, hint }, deps.claude);
  if (res.refused) throw refused();
  return json({ draft: res.draft, warnings: res.warnings, label: ASSISTANT_LABEL, mode: "draft" });
}

function parseFacts(raw: unknown): Facts {
  const f = isRecord(raw) ? raw : {};
  const n = (v: unknown) => (typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= 100_000 ? v : null);
  return {
    daysSinceClient: n(f.daysSinceClient),
    daysSinceCoach: n(f.daysSinceCoach),
    unread: n(f.unread) ?? 0,
    plan: typeof f.plan === "string" ? f.plan.slice(0, 300).trim() : "",
  };
}

export async function handleAssistantSummary(request: Request, env: Env, deps: AssistantDeps = {}): Promise<Response> {
  const { key, body } = await start(request, env, deps);
  const common = parseCommon(body);
  const lines = parseMessages(body.messages, 0);
  const res = await summarizeClient(env, key, { ...common, lines, facts: parseFacts(body.facts) }, deps.claude);
  if (res.refused) throw refused();
  return json({ summary: res.summary, actions: res.actions, mode: "followup" });
}

export async function handleAssistantClassify(request: Request, env: Env, deps: AssistantDeps = {}): Promise<Response> {
  const { key, body } = await start(request, env, deps);
  const { name, faq } = parseCommon(body);
  const lines = parseMessages(body.messages);
  const d = await classifyAndAnswer(env, key, { name, faq, lines }, deps.claude);
  return json({ ...d, label: ASSISTANT_LABEL, mode: "auto" });
}
