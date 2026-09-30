/**
 * SIMULATION ONLY — no network, no keys, no cost. Fake transports that answer like the Anthropic
 * and Gemini APIs with MADE-UP predictions (the labels plus noise), made-up tokens and latencies,
 * and occasional truncation, timeouts and 429s. The real request builders, error mapping,
 * production sanitizer, scoring and report all run on top of them. Their numbers mean nothing
 * about the real models.
 */
import type { FoodItem } from "../../src/ai/sanitize";
import type { CallRequest, RunConfig, TruthItem } from "../config";
import { asFetch, SIMULATED_LATENCY_HEADER } from "../util";

/** Outcome a test can force for one call. */
export type ForcedOutcome = "ok" | "timeout" | "max_tokens" | "rate_limit" | "invalid_json" | "refusal" | "server_error";

export interface MockOptions {
  /** Forces the outcome of specific calls (tests). Undefined = random, seeded by photo/config. */
  force?: (req: CallRequest) => ForcedOutcome | undefined;
  /** Gemini model ids the fake models list reports. Default: every id asked for. */
  geminiModels?: string[];
  /** Anthropic models that answer 404 in the fake Models API. */
  missingAnthropicModels?: string[];
  /** Overrides the capabilities the fake Models API reports. */
  anthropicCapabilities?: (model: string) => Record<string, unknown> | null;
  /** Called for every request (tests count calls; never contains more than url/method/body). */
  onRequest?: (info: { url: string; method: string; body: string | null; headers: Headers }) => void;
  /** Chance of a 429 on a first attempt when not forced (default 0.03). */
  rateLimitChance?: number;
}

interface MockProfile {
  noise: number;
  dropRate: number;
  extraRate: number;
  outTokens: [number, number];
  latencyS: [number, number];
}

/** Invented quality/speed per model family, so the simulated report is not flat. */
export function mockProfile(config: RunConfig): MockProfile {
  if (/opus/.test(config.model)) {
    return config.effort === "low"
      ? { noise: 0.16, dropRate: 0.06, extraRate: 0.1, outTokens: [350, 1050], latencyS: [4, 13] }
      : { noise: 0.12, dropRate: 0.04, extraRate: 0.1, outTokens: [450, 1250], latencyS: [5, 17] };
  }
  if (/haiku/.test(config.model)) return { noise: 0.26, dropRate: 0.12, extraRate: 0.15, outTokens: [250, 650], latencyS: [2, 6] };
  return { noise: 0.2, dropRate: 0.08, extraRate: 0.12, outTokens: [400, 1300], latencyS: [3, 12] };
}

export function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Small deterministic PRNG (mulberry32). */
export function seededRandom(seed: number): () => number {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const round1 = (n: number) => Math.round(n * 10) / 10;
const between = (rand: () => number, [lo, hi]: [number, number]) => lo + (hi - lo) * rand();

/** Made-up prediction: each labelled food with noise, some missed, sometimes an extra one. */
export function simulatePrediction(truth: readonly TruthItem[], profile: MockProfile, rand: () => number): FoodItem[] {
  const items: FoodItem[] = [];
  for (const t of truth) {
    if (rand() < profile.dropRate) continue;
    const grams = 1 + (rand() * 2 - 1) * profile.noise * 1.5;
    const energy = grams * (1 + (rand() * 2 - 1) * profile.noise * 0.5);
    const plain = t.name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    items.push({
      name: rand() < 0.5 ? t.name : plain,
      portion: "1 porción",
      grams: round1(Math.max(1, t.grams * grams)),
      calories: round1(t.kcal * energy),
      protein: round1(t.protein * energy),
      carbs: round1(t.carbs * energy),
      fat: round1(t.fat * energy),
      confidence: "medium",
    });
  }
  if (rand() < profile.extraRate) {
    items.push({ name: "Aceite de cocina", portion: "1 cucharadita", grams: 5, calories: 44, protein: 0, carbs: 0, fat: 5, confidence: "low" });
  }
  return items;
}

function json(status: number, payload: unknown, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(payload), { status, headers: { "content-type": "application/json", ...headers } });
}

/** A request that never answers: it fails when the caller's timeout aborts it. */
function hangUntilAborted(signal: AbortSignal | null | undefined): Promise<Response> {
  return new Promise((_resolve, reject) => {
    const fail = () => reject(new DOMException("The operation was aborted.", "AbortError"));
    if (!signal || signal.aborted) fail();
    else signal.addEventListener("abort", fail, { once: true });
  });
}

interface Simulated {
  forced: ForcedOutcome | undefined;
  rateLimited: boolean;
  latencyMs: number;
  outputTokens: number;
  inputTokens: number;
  items: FoodItem[];
}

function simulate(req: CallRequest, maxTokens: number, options: MockOptions): Simulated {
  const rand = seededRandom(hashString(`${req.photo.entry.file}|${req.config.id}|${req.repeat}|${req.attempt}`));
  const profile = mockProfile(req.config);
  const forced = options.force?.(req);
  const rateLimited = forced === "rate_limit" || (!forced && req.attempt === 1 && rand() < (options.rateLimitChance ?? 0.03));
  const random = Math.round(between(rand, profile.latencyS) * 1000);
  const latencyMs = forced === "timeout" ? req.config.timeoutMs * 1.5 : forced ? Math.min(random, req.config.timeoutMs * 0.9) : random;
  const outputTokens = forced === "max_tokens" ? maxTokens + 200 : Math.round(between(rand, profile.outTokens));
  const pixels = req.photo.width * req.photo.height;
  return {
    forced,
    rateLimited,
    latencyMs,
    outputTokens,
    inputTokens: Math.ceil(pixels / 750) + 900,
    items: simulatePrediction(req.photo.entry.items, profile, rand),
  };
}

function answerText(sim: Simulated, truncated: boolean): string {
  const full = JSON.stringify({ items: sim.items, notes: "Simulación: datos inventados." });
  if (sim.forced === "invalid_json") return "{esto no es JSON";
  return truncated ? full.slice(0, Math.floor(full.length / 2)) : full;
}

function defaultAnthropicCapabilities(model: string): Record<string, unknown> {
  const yes = { supported: true };
  const no = { supported: false };
  const effort = /haiku/.test(model)
    ? { supported: false, low: no, medium: no, high: no, max: no, xhigh: null }
    : { supported: true, low: yes, medium: yes, high: yes, max: yes, xhigh: yes };
  return { image_input: yes, structured_outputs: yes, effort, pdf_input: yes, batch: yes, citations: yes, code_execution: yes };
}

function anthropicAnswer(req: CallRequest | null, url: string, init: RequestInit | undefined, options: MockOptions): Promise<Response> | Response {
  const modelInfo = /\/v1\/models\/([^/?]+)/.exec(url);
  if (modelInfo) {
    const id = decodeURIComponent(modelInfo[1]!);
    if (options.missingAnthropicModels?.includes(id)) {
      return json(404, { type: "error", error: { type: "not_found_error", message: `model: ${id}` } });
    }
    const capabilities = options.anthropicCapabilities ? options.anthropicCapabilities(id) : defaultAnthropicCapabilities(id);
    return json(200, { type: "model", id, display_name: id, created_at: "2026-01-01T00:00:00Z", max_input_tokens: 200000, max_tokens: 64000, capabilities });
  }
  if (!/\/v1\/messages/.test(url) || !req) return json(404, { type: "error", error: { type: "not_found_error", message: "simulación" } });

  const body = JSON.parse(String(init?.body ?? "{}")) as { max_tokens?: number };
  const maxTokens = body.max_tokens ?? req.config.maxTokens;
  const sim = simulate(req, maxTokens, options);
  if (sim.rateLimited) {
    return json(429, { type: "error", error: { type: "rate_limit_error", message: "simulación" } }, { "retry-after": "1" });
  }
  if (sim.forced === "server_error") return json(529, { type: "error", error: { type: "overloaded_error", message: "simulación" } });
  if (sim.latencyMs > req.config.timeoutMs) return hangUntilAborted(init?.signal);
  const truncated = sim.outputTokens > maxTokens;
  const refused = sim.forced === "refusal";
  return json(
    200,
    {
      id: "msg_simulado",
      type: "message",
      role: "assistant",
      model: req.config.model,
      content: refused
        ? []
        : [...(req.config.effort ? [{ type: "thinking", thinking: "", signature: "simulado" }] : []), { type: "text", text: answerText(sim, truncated) }],
      stop_reason: refused ? "refusal" : truncated ? "max_tokens" : "end_turn",
      stop_sequence: null,
      stop_details: refused ? { type: "refusal", category: null, explanation: null } : null,
      usage: {
        input_tokens: sim.inputTokens,
        output_tokens: refused ? 0 : Math.min(sim.outputTokens, maxTokens),
        cache_creation_input_tokens: 0,
        cache_read_input_tokens: 0,
      },
    },
    { [SIMULATED_LATENCY_HEADER]: String(sim.latencyMs), "request-id": "req_simulado" },
  );
}

function geminiAnswer(req: CallRequest | null, url: string, init: RequestInit | undefined, options: MockOptions): Promise<Response> | Response {
  const path = new URL(url).pathname;
  if (/\/models$/.test(path)) {
    const ids = options.geminiModels ?? (req ? [req.config.model] : []);
    return json(200, {
      models: ids.map((id) => ({ name: `models/${id}`, supportedGenerationMethods: ["generateContent", "countTokens"], outputTokenLimit: 65536 })),
    });
  }
  if (path.endsWith(":countTokens")) {
    return json(200, { totalTokens: 260, promptTokensDetails: [{ modality: "TEXT", tokenCount: 2 }, { modality: "IMAGE", tokenCount: 258 }] });
  }
  if (!path.endsWith(":generateContent") || !req) return json(404, { error: { code: 404, status: "NOT_FOUND", message: "simulación" } });

  const body = JSON.parse(String(init?.body ?? "{}")) as { generationConfig?: { maxOutputTokens?: number } };
  const maxTokens = body.generationConfig?.maxOutputTokens ?? req.config.maxTokens;
  const sim = simulate(req, maxTokens, options);
  if (sim.rateLimited) {
    return json(429, {
      error: { code: 429, status: "RESOURCE_EXHAUSTED", message: "simulación", details: [{ "@type": "type.googleapis.com/google.rpc.RetryInfo", retryDelay: "1s" }] },
    });
  }
  if (sim.forced === "server_error") return json(503, { error: { code: 503, status: "UNAVAILABLE", message: "simulación" } });
  if (sim.latencyMs > req.config.timeoutMs) return hangUntilAborted(init?.signal);
  const truncated = sim.outputTokens > maxTokens;
  const output = Math.min(sim.outputTokens, maxTokens);
  const thoughts = Math.round(output * 0.6);
  return json(
    200,
    {
      candidates: [
        {
          content: { role: "model", parts: [{ text: answerText(sim, truncated) }] },
          finishReason: sim.forced === "refusal" ? "SAFETY" : truncated ? "MAX_TOKENS" : "STOP",
          index: 0,
        },
      ],
      usageMetadata: {
        promptTokenCount: sim.inputTokens,
        candidatesTokenCount: output - thoughts,
        thoughtsTokenCount: thoughts,
        totalTokenCount: sim.inputTokens + output,
      },
      modelVersion: req.config.model,
    },
    { [SIMULATED_LATENCY_HEADER]: String(sim.latencyMs) },
  );
}

/** Transport factory for `ProviderDeps.fetchFor`: routes by host to the fake Anthropic or Gemini API. */
export function mockFetchFor(options: MockOptions = {}): (req: CallRequest | null) => typeof fetch {
  return (req) =>
    asFetch(async (input, init) => {
      const url = input instanceof Request ? input.url : String(input);
      const method = init?.method ?? (input instanceof Request ? input.method : "GET");
      options.onRequest?.({ url, method, body: typeof init?.body === "string" ? init.body : null, headers: new Headers(init?.headers) });
      const host = new URL(url).hostname;
      if (host === "api.anthropic.com") return anthropicAnswer(req, url, init, options);
      if (host === "generativelanguage.googleapis.com") return geminiAnswer(req, url, init, options);
      throw new Error(`Simulación: host inesperado ${host}`);
    });
}
