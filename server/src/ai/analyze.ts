/** Calls Claude (Anthropic API) to estimate the nutrition of a meal photo. */
import Anthropic from "@anthropic-ai/sdk";
import type { MessageCreateParamsNonStreaming as BetaMessageCreateParamsNonStreaming } from "@anthropic-ai/sdk/resources/beta/messages/messages";
import type { Env } from "../env";
import { DEFAULT_MODEL } from "../env";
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
 * `refundable` is true only when the API produced no billable output (SDK API/connection errors),
 * so the caller may give the quota back.
 */
export class AiError extends Error {
  constructor(
    message: string,
    readonly detail: string,
    readonly refundable: boolean,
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
 * Output cap per photo (thinking + JSON). The JSON (≤ 15 items + short notes) is far smaller; the cap
 * bounds the worst-case output cost of one photo. A response cut at this limit is an ai_error and,
 * being billed, keeps its credit — watch `outcome: "ai_error:max_tokens"` in the logs.
 */
export const MAX_OUTPUT_TOKENS = 4096;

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
): BetaMessageCreateParamsNonStreaming {
  return {
    model,
    max_tokens: MAX_OUTPUT_TOKENS,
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

/** Request timeout. No automatic retries: a retry could be billed twice without us knowing. */
export const CLAUDE_TIMEOUT_MS = 60_000;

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
    timeout: CLAUDE_TIMEOUT_MS,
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
    response = await client.beta.messages.create(buildRequest(requestedModel, env.CLAUDE_EFFORT, input));
  } catch (err) {
    // Most specific first. These produced no billable output, so the quota can be refunded —
    // except a timeout: the request may have reached the API and still be billed.
    const info = failInfo();
    if (err instanceof Anthropic.RateLimitError) {
      throw new AiError(
        "El servicio de análisis está muy ocupado. Inténtalo de nuevo en un momento.",
        "rate_limit",
        true,
        { ...info, requestId: err.requestID ?? null },
        err.status,
      );
    }
    if (err instanceof Anthropic.AuthenticationError) {
      throw new AiError(GENERIC_AI_MESSAGE, "authentication", true, { ...info, requestId: err.requestID ?? null }, err.status);
    }
    if (err instanceof Anthropic.PermissionDeniedError) {
      throw new AiError(GENERIC_AI_MESSAGE, "permission_denied", true, { ...info, requestId: err.requestID ?? null }, err.status);
    }
    if (err instanceof Anthropic.BadRequestError) {
      throw new AiError(
        "No pudimos leer esta foto. Intenta con otra imagen.",
        "bad_request",
        true,
        { ...info, requestId: err.requestID ?? null },
        err.status,
      );
    }
    if (err instanceof Anthropic.APIConnectionTimeoutError) {
      throw new AiError(GENERIC_AI_MESSAGE, "timeout", false, info);
    }
    if (err instanceof Anthropic.APIConnectionError) {
      throw new AiError(GENERIC_AI_MESSAGE, "connection", true, info);
    }
    if (err instanceof Anthropic.APIError) {
      throw new AiError(
        GENERIC_AI_MESSAGE,
        `api_error_${err.status ?? "unknown"}`,
        true,
        { ...info, requestId: err.requestID ?? null },
        err.status ?? null,
      );
    }
    console.error("Unexpected error calling Claude", err instanceof Error ? err.message : String(err));
    throw new AiError(GENERIC_AI_MESSAGE, "unexpected", false, info);
  }

  const info: AiCallInfo = {
    model: response.model ?? requestedModel,
    usage: usageOf(response.usage),
    durationMs: Date.now() - started,
    stopReason: response.stop_reason ?? null,
    requestId: response.id ?? null,
  };

  // From here on the call was billed: never refundable.
  if (response.stop_reason === "refusal") {
    throw new AiError(
      "No pudimos analizar esta foto. Intenta con otra foto de tu plato.",
      `refusal${response.stop_details?.category ? `:${response.stop_details.category}` : ""}`,
      false,
      info,
    );
  }
  if (response.stop_reason === "max_tokens") {
    throw new AiError(GENERIC_AI_MESSAGE, "max_tokens", false, info);
  }

  const text = extractText(response.content);
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new AiError(GENERIC_AI_MESSAGE, "invalid_json", false, info);
  }
  const result = sanitizeAnalysis(parsed);
  if (!result) {
    throw new AiError(GENERIC_AI_MESSAGE, "invalid_shape", false, info);
  }
  return { ...info, result };
}
