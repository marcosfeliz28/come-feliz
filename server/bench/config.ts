/** Configurations to compare (model × effort × max_tokens × timeout) and shared benchmark types. */
import { supportsEffort } from "../src/ai/analyze";
import type { FoodItem } from "../src/ai/sanitize";
import type { Locale } from "../src/lib/validation";
import { BenchError } from "./util";

export type ProviderId = "anthropic" | "gemini";

export interface RunConfig {
  /** Stable, readable id, e.g. "claude-opus-5-5 · effort low · 1000 tok · 15 s". */
  id: string;
  provider: ProviderId;
  model: string;
  /**
   * Anthropic: `output_config.effort` (null when the model does not accept it, e.g. Haiku 4.5).
   * Gemini: thinking setting (null = the model's default, nothing sent). A VERIFICAR for Gemini.
   */
  effort: string | null;
  maxTokens: number;
  timeoutMs: number;
}

export interface TruthItem {
  name: string;
  grams: number;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface LabelEntry {
  file: string;
  dish: string;
  items: TruthItem[];
  notes?: string;
  /** Made-up entry shipped as an example: never used for real calls. */
  example?: boolean;
}

export interface BenchPhoto {
  entry: LabelEntry;
  /** JPEG without metadata, base64 (never logged). */
  base64: string;
  width: number;
  height: number;
  /** Bytes actually sent (after removing metadata). */
  bytes: number;
  /** Simulation only: the photo file was missing and a tiny stand-in image is used. */
  placeholder: boolean;
}

export interface CallRequest {
  config: RunConfig;
  photo: BenchPhoto;
  locale: Locale;
  repeat: number;
  /** 1 for the first try, 2+ when retrying after a 429. */
  attempt: number;
}

export type Outcome = "ok" | "max_tokens" | "timeout" | "invalid_json" | "invalid_shape" | "refusal" | "rate_limit" | "error";

/** Tokens billed for one model that ran during a call (a refusal fallback can involve two). */
export interface UsagePart {
  model: string;
  inputTokens: number;
  outputTokens: number;
  cacheWriteTokens: number;
  cacheReadTokens: number;
}

export interface CallResult {
  outcome: Outcome;
  /** Short technical code, never user content (e.g. "api_error_529", "http_400:INVALID_ARGUMENT"). */
  detail: string;
  /** Foods after the production sanitizer, only when outcome is "ok". */
  items: FoodItem[] | null;
  latencyMs: number;
  /** Model that answered (can differ from the requested one after a refusal fallback). */
  servedModel: string | null;
  /** Billed usage per model; null when unknown (timeouts, connection errors). */
  usage: UsagePart[] | null;
  fallback: boolean;
  /** For 429 answers: wait suggested by the provider. */
  retryAfterMs: number | null;
  /** Short provider error message, cleaned of keys and data (for the CSV). */
  note?: string;
}

export type CallFn = (req: CallRequest) => Promise<CallResult>;

export interface ProviderDeps {
  /** Transport for one call (simulation/tests); `null` for the start-up checks. Default: global fetch. */
  fetchFor?: (req: CallRequest | null) => typeof fetch;
  /** Multiplies timeouts and waits (the simulation uses a small factor so it runs in seconds). */
  timeScale?: number;
}

export function providerOf(model: string): ProviderId | null {
  if (/^claude-/.test(model)) return "anthropic";
  if (/^(models\/)?gemini-/.test(model)) return "gemini";
  return null;
}

export function configId(model: string, effort: string | null, provider: ProviderId, maxTokens: number, timeoutMs: number): string {
  const effortLabel =
    provider === "anthropic" ? (effort ? `effort ${effort}` : "sin effort") : `thinking ${effort ?? "por defecto"}`;
  return `${model} · ${effortLabel} · ${maxTokens} tok · ${Math.round(timeoutMs / 100) / 10} s`;
}

export interface GridOptions {
  models: string[];
  /** Effort levels for Anthropic models that accept `effort` (production's `supportsEffort`). */
  efforts: string[];
  /** Gemini thinking settings; "default" sends nothing. */
  geminiThinking: string[];
  maxTokens: number[];
  timeoutsMs: number[];
}

/** Every combination to run. Throws on a model id that is neither claude-* nor gemini-*. */
export function buildConfigs(grid: GridOptions): RunConfig[] {
  const configs: RunConfig[] = [];
  for (const rawModel of grid.models) {
    const provider = providerOf(rawModel);
    if (!provider) throw new BenchError(`No sé qué proveedor usa el modelo "${rawModel}" (debe empezar por claude- o gemini-).`);
    const model = provider === "gemini" ? rawModel.replace(/^models\//, "") : rawModel;
    const efforts: (string | null)[] =
      provider === "anthropic"
        ? supportsEffort(model)
          ? grid.efforts
          : [null]
        : grid.geminiThinking.map((t) => (t === "default" ? null : t));
    for (const effort of efforts.length ? efforts : [null]) {
      for (const maxTokens of grid.maxTokens) {
        for (const timeoutMs of grid.timeoutsMs) {
          configs.push({ id: configId(model, effort, provider, maxTokens, timeoutMs), provider, model, effort, maxTokens, timeoutMs });
        }
      }
    }
  }
  const seen = new Set<string>();
  return configs.filter((c) => (seen.has(c.id) ? false : (seen.add(c.id), true)));
}
