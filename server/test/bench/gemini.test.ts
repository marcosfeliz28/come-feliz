/** Gemini REST provider. The request/response shapes themselves are A VERIFICAR against Google's docs. */
import { describe, expect, it } from "vitest";
import type { CallRequest, RunConfig } from "../../bench/config";
import {
  buildGeminiRequest,
  checkGeminiModels,
  GEMINI_API_BASE,
  makeGeminiCaller,
  parseGeminiResponse,
  toOpenApiSchema,
} from "../../bench/providers/gemini";
import { mockFetchFor } from "../../bench/providers/mock";
import { asFetch } from "../../bench/util";
import { ANALYSIS_SCHEMA, SYSTEM_PROMPT, userPrompt } from "../../src/ai/prompt";
import { makeConfig, makePhoto } from "./helpers";

const KEY = "test-gemini-key-not-real";
const config = makeConfig({ provider: "gemini", model: "gemini-test-flash", effort: null, maxTokens: 1000, timeoutMs: 15_000 });
const photo = makePhoto();
const request = (c: RunConfig = config): CallRequest => ({ config: c, photo, locale: "es", repeat: 1, attempt: 1 });

interface Seen {
  url: string;
  init: RequestInit | undefined;
}

/** A transport that answers every request with `respond`. */
function fixed(respond: (url: string, init?: RequestInit) => Response | Promise<Response>, seen: Seen[] = []) {
  return () =>
    asFetch(async (input, init) => {
      const url = String(input);
      seen.push({ url, init });
      return respond(url, init);
    });
}

const json = (status: number, body: unknown, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", ...headers } });

const answer = (text: string, finishReason = "STOP", extra: Record<string, unknown> = {}) => ({
  candidates: [{ content: { role: "model", parts: [{ text: "pensando…", thought: true }, { text }] }, finishReason }],
  usageMetadata: { promptTokenCount: 1300, candidatesTokenCount: 200, thoughtsTokenCount: 600, totalTokenCount: 2100 },
  modelVersion: "gemini-test-flash-001",
  ...extra,
});

const goodText = JSON.stringify({
  items: [{ name: "Moro de guandules", portion: "1 taza", grams: 200, calories: 330, protein: 8, carbs: 55, fat: 8, confidence: "medium" }],
  notes: "",
});

describe("buildGeminiRequest", () => {
  it("uses the production prompt, an inline JPEG and the production JSON schema", () => {
    const body = buildGeminiRequest({ imageBase64: "QUJD", locale: "es", maxTokens: 1000, thinking: null, schemaField: "responseJsonSchema" });
    expect(body).toEqual({
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: [{ role: "user", parts: [{ inlineData: { mimeType: "image/jpeg", data: "QUJD" } }, { text: userPrompt("es") }] }],
      generationConfig: { maxOutputTokens: 1000, responseMimeType: "application/json", responseJsonSchema: ANALYSIS_SCHEMA },
    });
  });

  it("sends thinking settings only when asked", () => {
    const low = buildGeminiRequest({ imageBase64: "x", locale: "en", maxTokens: 2000, thinking: "low", schemaField: "responseJsonSchema" });
    expect((low.generationConfig as Record<string, unknown>).thinkingConfig).toEqual({ thinkingLevel: "low" });
    const budget = buildGeminiRequest({ imageBase64: "x", locale: "en", maxTokens: 2000, thinking: "budget:512", schemaField: "responseJsonSchema" });
    expect((budget.generationConfig as Record<string, unknown>).thinkingConfig).toEqual({ thinkingBudget: 512 });
  });

  it("the older responseSchema field gets the schema without additionalProperties", () => {
    const body = buildGeminiRequest({ imageBase64: "x", locale: "es", maxTokens: 1000, thinking: null, schemaField: "responseSchema" });
    const gc = body.generationConfig as Record<string, unknown>;
    expect(gc.responseJsonSchema).toBeUndefined();
    expect(JSON.stringify(gc.responseSchema)).not.toContain("additionalProperties");
    expect(toOpenApiSchema({ a: [{ additionalProperties: false, b: 1 }] })).toEqual({ a: [{ b: 1 }] });
  });
});

describe("Gemini call", () => {
  it("sends the key in a header (never in the URL) and parses the answer with the production sanitizer", async () => {
    const seen: Seen[] = [];
    const call = makeGeminiCaller(KEY, { fetchFor: fixed(() => json(200, answer(goodText)), seen) });
    const r = await call(request());
    expect(seen[0]!.url).toBe(`${GEMINI_API_BASE}/models/gemini-test-flash:generateContent`);
    expect(seen[0]!.url).not.toContain(KEY);
    expect(new Headers(seen[0]!.init?.headers).get("x-goog-api-key")).toBe(KEY);
    expect(r).toMatchObject({ outcome: "ok", servedModel: "gemini-test-flash-001" });
    expect(r.items![0]).toMatchObject({ name: "Moro de guandules", calories: 330 });
    // Thinking tokens are billed as output.
    expect(r.usage).toEqual([{ model: "gemini-test-flash", inputTokens: 1300, outputTokens: 800, cacheWriteTokens: 0, cacheReadTokens: 0 }]);
  });

  it("maps finish reasons like production maps stop reasons", async () => {
    const run = async (body: unknown) => (await makeGeminiCaller(KEY, { fetchFor: fixed(() => json(200, body)) })(request())).outcome;
    expect(await run(answer(goodText.slice(0, 40), "MAX_TOKENS"))).toBe("max_tokens");
    expect(await run(answer("", "SAFETY"))).toBe("refusal");
    expect(await run({ promptFeedback: { blockReason: "OTHER" } })).toBe("refusal");
    expect(await run(answer("{no json"))).toBe("invalid_json");
    expect(await run(answer('{"foo":1}'))).toBe("invalid_shape");
    expect(await run({ candidates: [] })).toBe("error");
  });

  it("429 carries the suggested wait; other HTTP errors keep a short, key-free note", async () => {
    const limited = await makeGeminiCaller(KEY, {
      fetchFor: fixed(() => json(429, { error: { code: 429, status: "RESOURCE_EXHAUSTED", details: [{ retryDelay: "7s" }] } })),
    })(request());
    expect(limited).toMatchObject({ outcome: "rate_limit", retryAfterMs: 7000, usage: null });
    const bad = await makeGeminiCaller(KEY, {
      fetchFor: fixed(() => json(400, { error: { code: 400, status: "INVALID_ARGUMENT", message: `Unknown name "responseJsonSchema" for key ${KEY}` } })),
    })(request());
    expect(bad).toMatchObject({ outcome: "error", detail: "http_400:INVALID_ARGUMENT" });
    expect(bad.note).toContain("Unknown name");
    expect(bad.note).not.toContain(KEY);
  });

  it("times out with its own timer and reports the configured time", async () => {
    const r = await makeGeminiCaller(KEY, { fetchFor: mockFetchFor({ force: () => "timeout" }), timeScale: 0.001 })(request());
    expect(r).toMatchObject({ outcome: "timeout", latencyMs: 15_000, usage: null });
  });

  it("a network failure is an error, not a timeout", async () => {
    const r = await makeGeminiCaller(KEY, { fetchFor: fixed(() => Promise.reject(new TypeError("fetch failed"))) })(request());
    expect(r).toMatchObject({ outcome: "error", detail: "connection" });
  });

  it("parseGeminiResponse ignores thought parts", () => {
    expect(parseGeminiResponse(answer("{}")).text).toBe("{}");
  });
});

describe("checkGeminiModels (models list + free image check)", () => {
  const configs = [config, makeConfig({ provider: "gemini", model: "gemini-test-flash", maxTokens: 2000, id: "b" })];
  const model = (name: string, extra: Record<string, unknown> = {}) => ({ name: `models/${name}`, supportedGenerationMethods: ["generateContent", "countTokens"], outputTokenLimit: 65536, ...extra });
  const imageCount = { totalTokens: 260, promptTokensDetails: [{ modality: "TEXT", tokenCount: 2 }, { modality: "IMAGE", tokenCount: 258 }] };

  function transport(models: unknown[], count: (url: string) => Response = () => json(200, imageCount), seen: Seen[] = []) {
    return fixed((url) => (url.includes(":countTokens") ? count(url) : json(200, { models })), seen);
  }

  it("passes for an existing model that counts image tokens, without the key in any URL", async () => {
    const seen: Seen[] = [];
    const r = await checkGeminiModels(KEY, configs, { fetchFor: transport([model("gemini-test-flash")], undefined, seen) });
    expect(r).toEqual({ errors: [], warnings: [] });
    expect(seen.map((s) => s.url)).toEqual([`${GEMINI_API_BASE}/models?pageSize=1000`, `${GEMINI_API_BASE}/models/gemini-test-flash:countTokens`]);
    expect(seen.every((s) => !s.url.includes(KEY))).toBe(true);
    expect(JSON.parse(String(seen[1]!.init?.body)).contents[0].parts[0].inlineData.mimeType).toBe("image/jpeg");
  });

  it("stops on an unknown model id and lists the available ones", async () => {
    const r = await checkGeminiModels(KEY, configs, { fetchFor: transport([model("gemini-other-flash"), model("text-embedding-x", { supportedGenerationMethods: ["embedContent"] })]) });
    expect(r.errors).toEqual([expect.stringMatching(/"gemini-test-flash" no existe.*gemini-other-flash/)]);
    expect(r.errors[0]).not.toContain("text-embedding-x");
  });

  it("stops when the model does not accept images", async () => {
    const rejected = await checkGeminiModels(KEY, configs, {
      fetchFor: transport([model("gemini-test-flash")], () => json(400, { error: { message: "Image input not supported" } })),
    });
    expect(rejected.errors).toEqual([expect.stringContaining("no aceptó una imagen de prueba (countTokens respondió 400: Image input not supported)")]);
    const noImageTokens = await checkGeminiModels(KEY, configs, {
      fetchFor: transport([model("gemini-test-flash")], () => json(200, { totalTokens: 2, promptTokensDetails: [{ modality: "TEXT", tokenCount: 2 }] })),
    });
    expect(noImageTokens.errors).toEqual([expect.stringContaining("no contó tokens de imagen")]);
    const noDetails = await checkGeminiModels(KEY, configs, { fetchFor: transport([model("gemini-test-flash")], () => json(200, { totalTokens: 260 })) });
    expect(noDetails.errors).toEqual([]);
    expect(noDetails.warnings).toHaveLength(1);
  });

  it("stops on a model without generateContent or with a lower output limit", async () => {
    const noGen = await checkGeminiModels(KEY, configs, { fetchFor: transport([model("gemini-test-flash", { supportedGenerationMethods: ["countTokens"] })]) });
    expect(noGen.errors).toEqual([expect.stringContaining("no admite generateContent")]);
    const small = await checkGeminiModels(KEY, configs, { fetchFor: transport([model("gemini-test-flash", { outputTokenLimit: 1024 })]) });
    expect(small.errors).toEqual([expect.stringContaining("como máximo 1024 tokens")]);
  });

  it("follows pagination", async () => {
    const seen: Seen[] = [];
    const fetchFor = fixed((url) => {
      if (url.includes(":countTokens")) return json(200, imageCount);
      return url.includes("pageToken=p2") ? json(200, { models: [model("gemini-test-flash")] }) : json(200, { models: [model("gemini-a")], nextPageToken: "p2" });
    }, seen);
    expect((await checkGeminiModels(KEY, configs, { fetchFor })).errors).toEqual([]);
    expect(seen[1]!.url).toContain("pageToken=p2");
  });

  it("explains a rejected key", async () => {
    const r = await checkGeminiModels(KEY, configs, { fetchFor: fixed(() => json(400, { error: { message: "API key not valid" } })) });
    expect(r.errors).toEqual([expect.stringContaining("GEMINI_API_KEY no es válida")]);
  });
});
