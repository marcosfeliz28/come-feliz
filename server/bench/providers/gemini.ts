/**
 * Google Gemini through its REST API (generateContent), used only by the benchmark.
 *
 * A VERIFICAR — everything in this file. The official docs (ai.google.dev) could not be opened
 * from the environment where this was written (2026-09-30), so the URLs, headers and field names
 * below are the request/response shapes the author is confident about, not checked against the
 * current reference. Check them in https://ai.google.dev/api/generate-content,
 * https://ai.google.dev/api/models and https://ai.google.dev/gemini-api/docs/structured-output
 * before trusting the results. A wrong field shows up as an HTTP 400 in the report ("detalle").
 *
 * The prompt, the JSON schema and the sanitizer are the production ones (server/src/ai), so the
 * comparison with Claude is on the same task and the same output checks.
 */
import { ANALYSIS_SCHEMA, SYSTEM_PROMPT, userPrompt } from "../../src/ai/prompt";
import { type FoodItem, sanitizeAnalysis } from "../../src/ai/sanitize";
import type { Locale } from "../../src/lib/validation";
import type { CallFn, CallResult, Outcome, ProviderDeps, RunConfig } from "../config";
import { PLACEHOLDER_JPEG_BASE64 } from "../jpeg";
import { defaultFetch, parseRetryAfter, safeErrorText, simulatedLatency } from "../util";

/** A VERIFICAR: base URL and API version. */
export const GEMINI_API_BASE = "https://generativelanguage.googleapis.com/v1beta";

/**
 * A VERIFICAR: the key goes in the `x-goog-api-key` header (never in the URL, so it cannot end up
 * in logs or error messages).
 */
function headers(apiKey: string): Record<string, string> {
  return { "content-type": "application/json", "x-goog-api-key": apiKey };
}

/**
 * A VERIFICAR: `responseJsonSchema` takes a standard JSON Schema (like ANALYSIS_SCHEMA);
 * `responseSchema` is the older field that takes an OpenAPI subset (no `additionalProperties`).
 */
export type GeminiSchemaField = "responseJsonSchema" | "responseSchema";

/** Removes keywords the OpenAPI-subset `responseSchema` does not take (A VERIFICAR which ones). */
export function toOpenApiSchema(schema: unknown): unknown {
  if (Array.isArray(schema)) return schema.map(toOpenApiSchema);
  if (typeof schema !== "object" || schema === null) return schema;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(schema)) if (k !== "additionalProperties") out[k] = toOpenApiSchema(v);
  return out;
}

/**
 * A VERIFICAR: thinking control. "budget:N" sends `thinkingBudget: N` (Gemini 2.5 style); any
 * other value is sent as `thinkingLevel` (Gemini 3 style, e.g. "low" / "high"). null = send
 * nothing (the model's default).
 */
export function geminiThinkingConfig(thinking: string | null): Record<string, unknown> | null {
  if (!thinking) return null;
  const budget = /^budget:(-?\d+)$/.exec(thinking);
  return budget ? { thinkingBudget: Number(budget[1]) } : { thinkingLevel: thinking };
}

export interface GeminiRequestInput {
  imageBase64: string;
  locale: Locale;
  maxTokens: number;
  thinking: string | null;
  schemaField: GeminiSchemaField;
}

/** Body of POST /models/{model}:generateContent. Every field name: A VERIFICAR. */
export function buildGeminiRequest(input: GeminiRequestInput): Record<string, unknown> {
  const thinkingConfig = geminiThinkingConfig(input.thinking);
  return {
    systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
    contents: [
      {
        role: "user",
        parts: [{ inlineData: { mimeType: "image/jpeg", data: input.imageBase64 } }, { text: userPrompt(input.locale) }],
      },
    ],
    generationConfig: {
      // A VERIFICAR: on thinking models this cap includes the thinking tokens, as max_tokens does on Claude.
      maxOutputTokens: input.maxTokens,
      responseMimeType: "application/json",
      [input.schemaField]: input.schemaField === "responseSchema" ? toOpenApiSchema(ANALYSIS_SCHEMA) : ANALYSIS_SCHEMA,
      ...(thinkingConfig ? { thinkingConfig } : {}),
    },
  };
}

const obj = (v: unknown): Record<string, unknown> => (typeof v === "object" && v !== null && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const str = (v: unknown): string | null => (typeof v === "string" && v !== "" ? v : null);
const num = (v: unknown): number => (typeof v === "number" && Number.isFinite(v) ? v : 0);

export interface ParsedGemini {
  hasCandidate: boolean;
  /** Answer text without "thought" parts. */
  text: string;
  finishReason: string | null;
  /** Set when the prompt itself was blocked. */
  blockReason: string | null;
  promptTokens: number;
  candidatesTokens: number;
  thoughtsTokens: number;
  modelVersion: string | null;
}

/** Reads a generateContent answer. Field names: A VERIFICAR. */
export function parseGeminiResponse(json: unknown): ParsedGemini {
  const r = obj(json);
  const candidates = arr(r.candidates);
  const first = obj(candidates[0]);
  const parts = arr(obj(first.content).parts).map(obj);
  const usage = obj(r.usageMetadata);
  return {
    hasCandidate: candidates.length > 0,
    text: parts
      .filter((p) => p.thought !== true)
      .map((p) => (typeof p.text === "string" ? p.text : ""))
      .join("")
      .trim(),
    finishReason: str(first.finishReason),
    blockReason: str(obj(r.promptFeedback).blockReason),
    promptTokens: num(usage.promptTokenCount),
    candidatesTokens: num(usage.candidatesTokenCount),
    thoughtsTokens: num(usage.thoughtsTokenCount),
    modelVersion: str(r.modelVersion),
  };
}

/** A VERIFICAR: finish reasons that mean the answer was withheld for policy reasons. */
const REFUSAL_FINISH = new Set(["SAFETY", "RECITATION", "BLOCKLIST", "PROHIBITED_CONTENT", "SPII", "IMAGE_SAFETY"]);

/** Same rules as production: a cut answer is a failure, never partial JSON. */
export function classifyGemini(p: ParsedGemini): { outcome: Outcome; detail: string; items: FoodItem[] | null } {
  if (p.blockReason) return { outcome: "refusal", detail: `blocked:${p.blockReason}`, items: null };
  if (!p.hasCandidate) return { outcome: "error", detail: "no_candidates", items: null };
  if (p.finishReason === "MAX_TOKENS") return { outcome: "max_tokens", detail: "max_tokens", items: null };
  if (p.finishReason && REFUSAL_FINISH.has(p.finishReason)) return { outcome: "refusal", detail: `finish:${p.finishReason}`, items: null };
  if (p.finishReason && p.finishReason !== "STOP") return { outcome: "error", detail: `finish:${p.finishReason}`, items: null };
  let parsed: unknown;
  try {
    parsed = JSON.parse(p.text);
  } catch {
    return { outcome: "invalid_json", detail: "invalid_json", items: null };
  }
  const result = sanitizeAnalysis(parsed);
  return result ? { outcome: "ok", detail: "ok", items: result.items } : { outcome: "invalid_shape", detail: "invalid_shape", items: null };
}

/** A VERIFICAR: Google puts the suggested wait of a 429 in error.details[].retryDelay ("12s"). */
function retryDelayFromBody(body: unknown): number | null {
  for (const d of arr(obj(obj(body).error).details)) {
    const m = /^(\d+(?:\.\d+)?)s$/.exec(String(obj(d).retryDelay ?? ""));
    if (m) return Number(m[1]) * 1000;
  }
  return null;
}

function errorInfo(body: unknown, apiKey: string): { status: string; message: string } {
  const e = obj(obj(body).error);
  return { status: str(e.status) ?? "", message: safeErrorText(e.message, [apiKey]) };
}

function parseJson(text: string): unknown {
  try {
    return text ? JSON.parse(text) : null;
  } catch {
    return null;
  }
}

export function makeGeminiCaller(apiKey: string, deps: ProviderDeps = {}, options: { schemaField?: GeminiSchemaField } = {}): CallFn {
  const scale = deps.timeScale ?? 1;
  const schemaField = options.schemaField ?? "responseJsonSchema";
  return async (req): Promise<CallResult> => {
    const { config, photo, locale } = req;
    const transport = deps.fetchFor?.(req) ?? defaultFetch();
    const url = `${GEMINI_API_BASE}/models/${encodeURIComponent(config.model)}:generateContent`;
    const body = JSON.stringify(
      buildGeminiRequest({ imageBase64: photo.base64, locale, maxTokens: config.maxTokens, thinking: config.effort, schemaField }),
    );
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), Math.max(1, Math.round(config.timeoutMs * scale)));
    const started = performance.now();
    const base = { items: null, usage: null, fallback: false, servedModel: null, retryAfterMs: null };
    let res: Response;
    let text: string;
    try {
      res = await transport(url, { method: "POST", headers: headers(apiKey), body, signal: controller.signal });
      text = await res.text(); // the timeout covers reading the answer too
    } catch {
      const timedOut = controller.signal.aborted;
      return {
        ...base,
        outcome: timedOut ? "timeout" : "error",
        detail: timedOut ? "timeout" : "connection",
        latencyMs: timedOut ? config.timeoutMs : (performance.now() - started) / scale,
      };
    } finally {
      clearTimeout(timer);
    }
    const latencyMs = simulatedLatency(res) ?? (performance.now() - started) / scale;
    const json = parseJson(text);
    if (res.status === 429) {
      return {
        ...base,
        outcome: "rate_limit",
        detail: "rate_limit",
        latencyMs,
        retryAfterMs: parseRetryAfter(res.headers.get("retry-after")) ?? retryDelayFromBody(json),
      };
    }
    if (!res.ok) {
      const e = errorInfo(json, apiKey);
      return { ...base, outcome: "error", detail: `http_${res.status}${e.status ? `:${e.status}` : ""}`, note: e.message, latencyMs };
    }
    const parsed = parseGeminiResponse(json);
    const verdict = classifyGemini(parsed);
    return {
      ...verdict,
      latencyMs,
      servedModel: parsed.modelVersion,
      fallback: false,
      retryAfterMs: null,
      // A VERIFICAR: thinking tokens are billed at the output price.
      usage: [
        {
          model: config.model,
          inputTokens: parsed.promptTokens,
          outputTokens: parsed.candidatesTokens + parsed.thoughtsTokens,
          cacheWriteTokens: 0,
          cacheReadTokens: 0,
        },
      ],
    };
  };
}

export interface GeminiModelInfo {
  /** Id without the "models/" prefix. */
  id: string;
  supportedGenerationMethods: string[];
  outputTokenLimit: number | null;
}

export class GeminiHttpError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

/** GET /models (paginated). Field names: A VERIFICAR. */
export async function listGeminiModels(apiKey: string, transport: typeof fetch): Promise<GeminiModelInfo[]> {
  const models: GeminiModelInfo[] = [];
  let pageToken = "";
  for (let page = 0; page < 20; page++) {
    const url = `${GEMINI_API_BASE}/models?pageSize=1000${pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : ""}`;
    const res = await transport(url, { method: "GET", headers: headers(apiKey) });
    const json = parseJson(await res.text());
    if (!res.ok) throw new GeminiHttpError(res.status, errorInfo(json, apiKey).message);
    // A VERIFICAR: { models: [{ name: "models/<id>", supportedGenerationMethods: [...], outputTokenLimit }], nextPageToken }
    for (const m of arr(obj(json).models).map(obj)) {
      const name = str(m.name);
      if (!name) continue;
      models.push({
        id: name.replace(/^models\//, ""),
        supportedGenerationMethods: arr(m.supportedGenerationMethods).filter((x): x is string => typeof x === "string"),
        outputTokenLimit: typeof m.outputTokenLimit === "number" ? m.outputTokenLimit : null,
      });
    }
    pageToken = str(obj(json).nextPageToken) ?? "";
    if (!pageToken) break;
  }
  return models;
}

/**
 * Start-up check (free calls): each configured model must be in the models list for this key,
 * support generateContent, allow the max_tokens being tested, and accept an image — checked by
 * counting the tokens of a tiny JPEG with countTokens (A VERIFICAR: countTokens is free and
 * answers 400, or no IMAGE tokens, for models without image input).
 */
export async function checkGeminiModels(
  apiKey: string,
  configs: readonly RunConfig[],
  deps: ProviderDeps = {},
): Promise<{ errors: string[]; warnings: string[] }> {
  const errors: string[] = [];
  const warnings: string[] = [];
  const wanted = new Map<string, number>();
  for (const c of configs) if (c.provider === "gemini") wanted.set(c.model, Math.max(wanted.get(c.model) ?? 0, c.maxTokens));
  if (wanted.size === 0) return { errors, warnings };
  const transport = deps.fetchFor?.(null) ?? defaultFetch();

  let available: GeminiModelInfo[];
  try {
    available = await listGeminiModels(apiKey, transport);
  } catch (err) {
    const status = err instanceof GeminiHttpError ? err.status : null;
    errors.push(
      status === 400 || status === 401 || status === 403
        ? `GEMINI_API_KEY no es válida o no tiene acceso a la API de Gemini (error ${status}).`
        : `No se pudo leer la lista de modelos de Gemini (${status ? `error ${status}` : "sin conexión"}).`,
    );
    return { errors, warnings };
  }
  const usable = available.filter((m) => m.id.startsWith("gemini") && m.supportedGenerationMethods.includes("generateContent"));

  for (const [model, maxTokens] of wanted) {
    const info = available.find((m) => m.id === model);
    if (!info) {
      const list = usable.map((m) => m.id).slice(0, 25).join(", ");
      errors.push(`El modelo "${model}" no existe para tu clave de Gemini. Disponibles: ${list || "(ninguno)"}.`);
      continue;
    }
    if (!info.supportedGenerationMethods.includes("generateContent")) {
      errors.push(`"${model}" no admite generateContent.`);
      continue;
    }
    if (info.outputTokenLimit !== null && maxTokens > info.outputTokenLimit) {
      errors.push(`"${model}" admite como máximo ${info.outputTokenLimit} tokens de salida (pediste ${maxTokens}).`);
    }
    let res: Response;
    let json: unknown;
    try {
      res = await transport(`${GEMINI_API_BASE}/models/${encodeURIComponent(model)}:countTokens`, {
        method: "POST",
        headers: headers(apiKey),
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ inlineData: { mimeType: "image/jpeg", data: PLACEHOLDER_JPEG_BASE64 } }, { text: "." }] }],
        }),
      });
      json = parseJson(await res.text());
    } catch {
      errors.push(`No se pudo comprobar si "${model}" acepta imágenes (sin conexión).`);
      continue;
    }
    if (!res.ok) {
      const e = errorInfo(json, apiKey);
      errors.push(`"${model}" no aceptó una imagen de prueba (countTokens respondió ${res.status}${e.message ? `: ${e.message}` : ""}).`);
      continue;
    }
    const details = arr(obj(json).promptTokensDetails).map(obj);
    const image = details.find((d) => d.modality === "IMAGE");
    if (details.length === 0) warnings.push(`"${model}": countTokens no desglosó los tokens por tipo; no se pudo confirmar que acepte imágenes.`);
    else if (!(num(image?.tokenCount) > 0)) errors.push(`"${model}" no contó tokens de imagen: parece que no acepta imágenes.`);
  }
  return { errors, warnings };
}
