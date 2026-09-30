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

/** Error surfaced to the app as 502 ai_error. `message` is user-facing (Spanish). */
export class AiError extends Error {
  constructor(
    message: string,
    readonly detail: string,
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
    max_tokens: 16000,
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

/** Extra client options, used by tests to point the SDK at a fake server. */
export type ClientOverrides = Pick<ConstructorParameters<typeof Anthropic>[0] & {}, "baseURL" | "fetch" | "maxRetries">;

export async function analyzePhoto(
  env: Env,
  apiKey: string,
  input: AnalyzeInput,
  overrides: ClientOverrides = {},
): Promise<AnalysisResult> {
  const client = new Anthropic({ apiKey, maxRetries: 1, timeout: 120_000, ...overrides });
  const model = env.CLAUDE_MODEL?.trim() || DEFAULT_MODEL;

  let response;
  try {
    response = await client.beta.messages.create(buildRequest(model, env.CLAUDE_EFFORT, input));
  } catch (err) {
    // Most specific first. Never log the API key or the image.
    if (err instanceof Anthropic.RateLimitError) {
      console.error("Claude rate limited", { status: err.status, requestId: err.requestID });
      throw new AiError("El servicio de análisis está muy ocupado. Inténtalo de nuevo en un momento.", "rate_limit");
    }
    if (err instanceof Anthropic.AuthenticationError) {
      console.error("Claude authentication failed (check ANTHROPIC_API_KEY)", { requestId: err.requestID });
      throw new AiError(GENERIC_AI_MESSAGE, "authentication");
    }
    if (err instanceof Anthropic.PermissionDeniedError) {
      console.error("Claude permission denied", { requestId: err.requestID, message: err.message });
      throw new AiError(GENERIC_AI_MESSAGE, "permission_denied");
    }
    if (err instanceof Anthropic.BadRequestError) {
      console.error("Claude bad request", { requestId: err.requestID, message: err.message });
      throw new AiError("No pudimos leer esta foto. Intenta con otra imagen.", "bad_request");
    }
    if (err instanceof Anthropic.APIConnectionError) {
      console.error("Claude connection error", { message: err.message });
      throw new AiError(GENERIC_AI_MESSAGE, "connection");
    }
    if (err instanceof Anthropic.APIError) {
      console.error("Claude API error", { status: err.status, requestId: err.requestID, message: err.message });
      throw new AiError(GENERIC_AI_MESSAGE, `api_error_${err.status ?? "unknown"}`);
    }
    console.error("Unexpected error calling Claude", err instanceof Error ? err.message : String(err));
    throw new AiError(GENERIC_AI_MESSAGE, "unexpected");
  }

  if (response.stop_reason === "refusal") {
    console.error("Claude refused", {
      id: response.id,
      model: response.model,
      category: response.stop_details?.category ?? null,
    });
    throw new AiError("No pudimos analizar esta foto. Intenta con otra foto de tu plato.", "refusal");
  }
  if (response.stop_reason === "max_tokens") {
    console.error("Claude hit max_tokens", { id: response.id, model: response.model });
    throw new AiError(GENERIC_AI_MESSAGE, "max_tokens");
  }

  const text = extractText(response.content);
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    console.error("Claude returned non-JSON output", { id: response.id, stop: response.stop_reason, length: text.length });
    throw new AiError(GENERIC_AI_MESSAGE, "invalid_json");
  }
  const result = sanitizeAnalysis(parsed);
  if (!result) {
    console.error("Claude output did not match the schema", { id: response.id });
    throw new AiError(GENERIC_AI_MESSAGE, "invalid_shape");
  }
  return result;
}
