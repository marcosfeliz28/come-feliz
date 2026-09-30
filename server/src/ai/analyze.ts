/** Calls Claude (Anthropic API) to estimate the nutrition of a meal photo. */
import Anthropic from "@anthropic-ai/sdk";
import type { MessageCreateParamsNonStreaming as BetaMessageCreateParamsNonStreaming } from "@anthropic-ai/sdk/resources/beta/messages/messages";
import type { Env } from "../env";
import { claudeTimeoutMs, DEFAULT_CLAUDE_TIMEOUT_MS, DEFAULT_MODEL } from "../env";
import type { AnalyzeInput } from "../lib/validation";
import { ANALYSIS_SCHEMA, SYSTEM_PROMPT, userPrompt } from "./prompt";
import { type AnalysisResult, sanitizeAnalysis } from "./sanitize";

type Effort = "low" | "medium" | "high" | "xhigh" | "max";
const EFFORTS: readonly Effort[] = ["low", "medium", "high", "xhigh", "max"];

/** Token usage as reported by the API (null when unknown). */
export interface AiUsage {
  inputTokens: number | null;
  outputTokens: number | null;
  cacheCreationInputTokens: number | null;
  cacheReadInputTokens: number | null;
}

export const NO_USAGE: AiUsage = {
  inputTokens: null,
  outputTokens: null,
  cacheCreationInputTokens: null,
  cacheReadInputTokens: null,
};

/** What happened in one Claude call, for telemetry. */
export interface AiCallInfo {
  model: string | null;
  usage: AiUsage;
  durationMs: number;
  stopReason: string | null;
  requestId: string | null;
}

export interface AiSuccess extends AiCallInfo {
  result: AnalysisResult;
}

/**
 * Error surfaced to the app as 502 ai_error. `message` is user-facing (Spanish).
 * `billable` is false only when the API produced no billable output (SDK API/connection errors); the
 * user's credit and daily unit are given back on every AiError, the global daily cap only when not billable.
 */
export class AiError extends Error {
  constructor(
    message: string,
    readonly detail: string,
    readonly billable: boolean,
    readonly info: AiCallInfo,
    readonly status: number | null = null,
  ) {
    super(message);
  }
}

const GENERIC_AI_MESSAGE = "No pudimos analizar la foto en este momento. Inténtalo de nuevo en unos minutos.";

export function resolveEffort(value: string | undefined): Effort {
  const v = (value ?? "").trim().toLowerCase();
  return (EFFORTS as readonly string[]).includes(v) ? (v as Effort) : "medium";
}

/**
 * Output cap per photo (thinking + JSON), from CLAUDE_MAX_TOKENS. The JSON (≤ 15 items + short notes)
 * is far smaller; the cap bounds the worst-case output cost of one photo. Thinking is always on with
 * Claude Opus 5.5 and counts toward it, so a response can be cut at this limit: that is an ai_error
 * (the user gets the credit back, the call is still billed) — watch `outcome: "ai_error:max_tokens"`.
 */
export const DEFAULT_MAX_TOKENS = 2000;
export const MIN_MAX_TOKENS = 1000;
export const MAX_MAX_TOKENS = 16_000;

export function resolveMaxTokens(value: string | undefined): number {
  const raw = (value ?? "").trim();
  const n = raw === "" ? Number.NaN : Number(raw);
  if (!Number.isInteger(n)) return DEFAULT_MAX_TOKENS;
  return Math.min(MAX_MAX_TOKENS, Math.max(MIN_MAX_TOKENS, n));
}

/**
 * Models that accept server-side refusal fallbacks in the `"default"` form
 * (beta header server-side-fallback-2026-07-01). Other models get neither the beta nor `fallbacks`.
 */
const FALLBACK_MODELS = ["claude-opus-5-5", "claude-opus-5", "claude-sonnet-5-5", "claude-fable-5-1", "claude-mythos-5-1"];

export function supportsFallbacks(model: string): boolean {
  return FALLBACK_MODELS.includes(model);
}

/** Claude Haiku 4.5 (and older models) reject `output_config.effort`. */
export function supportsEffort(model: string): boolean {
  return !/haiku|claude-3/.test(model);
}

/** Builds the Messages API request (beta endpoint). */
export function buildRequest(
  model: string,
  effortSetting: string | undefined,
  input: AnalyzeInput,
  maxTokens: number = DEFAULT_MAX_TOKENS,
): BetaMessageCreateParamsNonStreaming {
  return {
    model,
    max_tokens: maxTokens,
    ...(supportsFallbacks(model)
      ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const }
      : {}),
    output_config: {
      ...(supportsEffort(model) ? { effort: resolveEffort(effortSetting) } : {}),
      format: { type: "json_schema", schema: ANALYSIS_SCHEMA },
    },
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: [
          { type: "image", source: { type: "base64", media_type: input.mediaType, data: input.image } },
          { type: "text", text: userPrompt(input.locale) },
        ],
      },
    ],
  };
}

/** Extracts the JSON text: the text blocks after the last fallback switch point, if any. */
export function extractText(content: ReadonlyArray<{ type: string; text?: string }>): string {
  let start = 0;
  content.forEach((block, i) => {
    if (block.type === "fallback") start = i + 1;
  });
  return content
    .slice(start)
    .filter((block) => block.type === "text" && typeof block.text === "string")
    .map((block) => block.text)
    .join("")
    .trim();
}

/** Extra client options, used by tests to point the SDK at a fake transport. */
export type ClientOverrides = Pick<ConstructorParameters<typeof Anthropic>[0] & {}, "baseURL" | "fetch" | "maxRetries" | "timeout">;

/**
 * Default request timeout; CLAUDE_TIMEOUT_MS overrides it (see `claudeTimeoutMs` in env.ts). No automatic
 * retries: a retry could be billed twice without us knowing. A timeout does not prove Anthropic did not
 * process the request, so it is treated as possibly billed.
 */
export const CLAUDE_TIMEOUT_MS = DEFAULT_CLAUDE_TIMEOUT_MS;

/**
 * TEST ONLY: `ANTHROPIC_BASE_URL` is honored only for loopback hosts, so a misconfigured
 * production value can never send the API key elsewhere.
 */
export function testBaseUrl(value: string | undefined): string | undefined {
  if (!value?.trim()) return undefined;
  try {
    const url = new URL(value.trim());
    if (["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)) return url.toString().replace(/\/+$/, "");
  } catch {
    // ignore
  }
  return undefined;
}

function usageOf(usage: unknown): AiUsage {
  const u = (typeof usage === "object" && usage !== null ? usage : {}) as Record<string, unknown>;
  const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);
  return {
    inputTokens: num(u.input_tokens),
    outputTokens: num(u.output_tokens),
    cacheCreationInputTokens: num(u.cache_creation_input_tokens),
    cacheReadInputTokens: num(u.cache_read_input_tokens),
  };
}

export async function analyzePhoto(
  env: Env,
  apiKey: string,
  input: AnalyzeInput,
  overrides: ClientOverrides = {},
): Promise<AiSuccess> {
  const baseURL = testBaseUrl(env.ANTHROPIC_BASE_URL);
  const client = new Anthropic({
    apiKey,
    maxRetries: 0,
    timeout: claudeTimeoutMs(env),
    ...(baseURL ? { baseURL } : {}),
    ...overrides,
  });
  const requestedModel = env.CLAUDE_MODEL?.trim() || DEFAULT_MODEL;
  const started = Date.now();
  const failInfo = (): AiCallInfo => ({
    model: requestedModel,
    usage: NO_USAGE,
    durationMs: Date.now() - started,
    stopReason: null,
    requestId: null,
  });

  let response;
  try {
    response = await client.beta.messages.create(
      buildRequest(requestedModel, env.CLAUDE_EFFORT, input, resolveMaxTokens(env.CLAUDE_MAX_TOKENS)),
    );
  } catch (err) {
    // Most specific first. These produced no billable output (billable = false) — except a timeout:
    // the request may have reached the API and still be billed.
    const info = failInfo();
    if (err instanceof Anthropic.RateLimitError) {
      throw new AiError(
        "El servicio de análisis está muy ocupado. Inténtalo de nuevo en un momento.",
        "rate_limit",
        false,
        { ...info, requestId: err.requestID ?? null },
        err.status,
      );
    }
    if (err instanceof Anthropic.AuthenticationError) {
      throw new AiError(GENERIC_AI_MESSAGE, "authentication", false, { ...info, requestId: err.requestID ?? null }, err.status);
    }
    if (err instanceof Anthropic.PermissionDeniedError) {
      throw new AiError(GENERIC_AI_MESSAGE, "permission_denied", false, { ...info, requestId: err.requestID ?? null }, err.status);
    }
    if (err instanceof Anthropic.BadRequestError) {
      throw new AiError(
        "No pudimos leer esta foto. Intenta con otra imagen.",
        "bad_request",
        false,
        { ...info, requestId: err.requestID ?? null },
        err.status,
      );
    }
    if (err instanceof Anthropic.APIConnectionTimeoutError) {
      throw new AiError(GENERIC_AI_MESSAGE, "timeout", true, info);
    }
    if (err instanceof Anthropic.APIConnectionError) {
      throw new AiError(GENERIC_AI_MESSAGE, "connection", false, info);
    }
    if (err instanceof Anthropic.APIError) {
      throw new AiError(
        GENERIC_AI_MESSAGE,
        `api_error_${err.status ?? "unknown"}`,
        false,
        { ...info, requestId: err.requestID ?? null },
        err.status ?? null,
      );
    }
    console.error("Unexpected error calling Claude", err instanceof Error ? err.message : String(err));
    throw new AiError(GENERIC_AI_MESSAGE, "unexpected", true, info);
  }

  const info: AiCallInfo = {
    model: response.model ?? requestedModel,
    usage: usageOf(response.usage),
    durationMs: Date.now() - started,
    stopReason: response.stop_reason ?? null,
    requestId: response.id ?? null,
  };

  // From here on the call was billed.
  if (response.stop_reason === "refusal") {
    throw new AiError(
      "No pudimos analizar esta foto. Intenta con otra foto de tu plato.",
      `refusal${response.stop_details?.category ? `:${response.stop_details.category}` : ""}`,
      true,
      info,
    );
  }
  if (response.stop_reason === "max_tokens") {
    throw new AiError(GENERIC_AI_MESSAGE, "max_tokens", true, info);
  }

  const text = extractText(response.content);
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new AiError(GENERIC_AI_MESSAGE, "invalid_json", true, info);
  }
  const result = sanitizeAnalysis(parsed);
  if (!result) {
    throw new AiError(GENERIC_AI_MESSAGE, "invalid_shape", true, info);
  }
  return { ...info, result };
}
