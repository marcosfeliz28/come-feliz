/**
 * Claude through the production code path: `analyzePhoto` from server/src/ai/analyze.ts builds the
 * request (prompt, JSON schema, effort only where supported, refusal fallbacks only where
 * supported), calls the API with no automatic retries, and runs the production sanitizer. The
 * benchmark only swaps the transport to read the raw usage (per-model tokens) and the timeout.
 */
import Anthropic from "@anthropic-ai/sdk";
import { AiError, analyzePhoto } from "../../src/ai/analyze";
import type { Env } from "../../src/env";
import type { CallFn, CallResult, Outcome, ProviderDeps, RunConfig, UsagePart } from "../config";
import { asFetch, defaultFetch, parseRetryAfter, simulatedLatency } from "../util";

interface Captured {
  body: Record<string, unknown> | null;
  retryAfterMs: number | null;
  simulatedLatencyMs: number | null;
}

/** Wraps the transport to keep a copy of the JSON answer (usage, served model). Nothing is logged. */
function capturing(inner: typeof fetch, sink: Captured): typeof fetch {
  return asFetch(async (input, init) => {
    const res = await inner(input, init);
    sink.retryAfterMs = parseRetryAfter(res.headers.get("retry-after"));
    sink.simulatedLatencyMs = simulatedLatency(res);
    if (res.ok) {
      try {
        sink.body = (await res.clone().json()) as Record<string, unknown>;
      } catch {
        sink.body = null;
      }
    }
    return res;
  });
}

const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : 0);

/**
 * Billed tokens per model. `usage.iterations` is the per-attempt source of truth when a refusal
 * fallback ran (the top-level usage covers only the attempt that produced the answer).
 */
export function anthropicUsage(
  body: Record<string, unknown> | null,
  requestedModel: string,
): { usage: UsagePart[] | null; fallback: boolean; servedModel: string | null } {
  if (!body || typeof body.usage !== "object" || body.usage === null) return { usage: null, fallback: false, servedModel: null };
  const usage = body.usage as Record<string, unknown>;
  const servedModel = typeof body.model === "string" ? body.model : null;
  const part = (u: Record<string, unknown>, model: string): UsagePart => ({
    model,
    inputTokens: num(u.input_tokens),
    outputTokens: num(u.output_tokens),
    cacheWriteTokens: num(u.cache_creation_input_tokens),
    cacheReadTokens: num(u.cache_read_input_tokens),
  });
  const iterations = (Array.isArray(usage.iterations) ? usage.iterations : []).filter(
    (it): it is Record<string, unknown> => typeof it === "object" && it !== null,
  );
  const fallback = iterations.some((it) => it.type === "fallback_message");
  const parts = iterations.length
    ? iterations.map((it) => part(it, typeof it.model === "string" ? it.model : requestedModel))
    : [part(usage, servedModel ?? requestedModel)];
  return { usage: parts, fallback, servedModel };
}

export function outcomeOfDetail(detail: string): Outcome {
  if (detail === "max_tokens" || detail === "timeout" || detail === "invalid_json" || detail === "invalid_shape") return detail;
  if (detail.startsWith("refusal")) return "refusal";
  if (detail === "rate_limit") return "rate_limit";
  return "error";
}

export function makeAnthropicCaller(apiKey: string, deps: ProviderDeps = {}): CallFn {
  const scale = deps.timeScale ?? 1;
  return async (req): Promise<CallResult> => {
    const { config, photo, locale } = req;
    const sink: Captured = { body: null, retryAfterMs: null, simulatedLatencyMs: null };
    const transport = capturing(deps.fetchFor?.(req) ?? defaultFetch(), sink);
    // Same variables as the Worker. The timeout also goes as a client option (it wins over the env).
    const env = {
      CLAUDE_MODEL: config.model,
      CLAUDE_EFFORT: config.effort ?? undefined,
      CLAUDE_MAX_TOKENS: String(config.maxTokens),
      ...(scale === 1 ? { CLAUDE_TIMEOUT_MS: String(config.timeoutMs) } : {}),
    } as unknown as Env;
    const started = performance.now();
    const elapsed = () => sink.simulatedLatencyMs ?? (performance.now() - started) / scale;
    try {
      const ok = await analyzePhoto(
        env,
        apiKey,
        { image: photo.base64, mediaType: "image/jpeg", locale },
        { fetch: transport, timeout: Math.max(1, Math.round(config.timeoutMs * scale)) },
      );
      return { outcome: "ok", detail: "ok", items: ok.result.items, latencyMs: elapsed(), retryAfterMs: null, ...anthropicUsage(sink.body, config.model) };
    } catch (err) {
      if (!(err instanceof AiError)) {
        return { outcome: "error", detail: "unexpected", items: null, latencyMs: elapsed(), usage: null, fallback: false, servedModel: null, retryAfterMs: null };
      }
      const outcome = outcomeOfDetail(err.detail);
      return {
        outcome,
        detail: err.detail,
        items: null,
        latencyMs: outcome === "timeout" ? config.timeoutMs : elapsed(),
        retryAfterMs: outcome === "rate_limit" ? sink.retryAfterMs : null,
        ...anthropicUsage(sink.body, config.model),
      };
    }
  };
}

/**
 * Start-up check with the Models API (free): each model must exist for this key, accept images
 * and structured outputs, and accept the effort levels that production would send it.
 */
export async function checkAnthropicModels(
  apiKey: string,
  configs: readonly RunConfig[],
  deps: ProviderDeps = {},
): Promise<{ errors: string[]; warnings: string[] }> {
  const errors: string[] = [];
  const warnings: string[] = [];
  const transport = deps.fetchFor?.(null);
  const client = new Anthropic({ apiKey, maxRetries: 1, timeout: 20_000, ...(transport ? { fetch: transport } : {}) });
  const efforts = new Map<string, Set<string>>();
  for (const c of configs) {
    if (c.provider !== "anthropic") continue;
    const set = efforts.get(c.model) ?? new Set<string>();
    if (c.effort) set.add(c.effort);
    efforts.set(c.model, set);
  }
  for (const [model, levels] of efforts) {
    let info;
    try {
      info = await client.models.retrieve(model);
    } catch (err) {
      if (err instanceof Anthropic.NotFoundError) errors.push(`El modelo "${model}" no existe o tu clave no tiene acceso (404).`);
      else if (err instanceof Anthropic.AuthenticationError) errors.push("ANTHROPIC_API_KEY no es válida (401).");
      else if (err instanceof Anthropic.PermissionDeniedError) errors.push(`Tu clave no tiene permiso para "${model}" (403).`);
      else if (err instanceof Anthropic.APIError) errors.push(`No se pudo consultar "${model}" en la API de modelos (error ${err.status ?? "de conexión"}).`);
      else errors.push(`No se pudo consultar "${model}" en la API de modelos.`);
      continue;
    }
    const caps = info.capabilities;
    if (!caps) {
      warnings.push(`La API no informó las capacidades de "${model}": no se pudo confirmar que acepte imágenes.`);
      continue;
    }
    if (!caps.image_input?.supported) errors.push(`"${model}" no acepta imágenes (capabilities.image_input).`);
    if (!caps.structured_outputs?.supported) errors.push(`"${model}" no admite salida con esquema JSON (structured outputs), que usa producción.`);
    for (const level of levels) {
      const support = (caps.effort as unknown as Record<string, { supported?: boolean } | null> | null)?.[level];
      if (!caps.effort?.supported || !support?.supported) errors.push(`"${model}" no acepta effort "${level}".`);
    }
  }
  return { errors, warnings };
}
