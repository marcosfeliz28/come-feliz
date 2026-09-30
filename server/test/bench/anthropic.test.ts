/**
 * The Claude provider runs the production `analyzePhoto` over a fake transport: these tests check
 * the exact request production would send per model, and how truncation, timeouts, 429s and
 * refusal fallbacks are accounted for.
 */
import { describe, expect, it } from "vitest";
import { buildConfigs, type CallRequest, type RunConfig } from "../../bench/config";
import { anthropicUsage, checkAnthropicModels, makeAnthropicCaller } from "../../bench/providers/anthropic";
import { type ForcedOutcome, mockFetchFor, type MockOptions } from "../../bench/providers/mock";
import { ANALYSIS_SCHEMA, SYSTEM_PROMPT } from "../../src/ai/prompt";
import { makeConfig, makePhoto } from "./helpers";

const photo = makePhoto();
const request = (config: RunConfig, attempt = 1): CallRequest => ({ config, photo, locale: "es", repeat: 1, attempt });
const opus = makeConfig({ model: "claude-opus-5-5", effort: "low", maxTokens: 2000, timeoutMs: 15_000 });
const haiku = makeConfig({ model: "claude-haiku-4-5", effort: null, maxTokens: 1000, timeoutMs: 30_000 });

function setup(force?: ForcedOutcome, extra: MockOptions = {}) {
  const seen: { url: string; body: string | null; headers: Headers }[] = [];
  const fetchFor = mockFetchFor({ rateLimitChance: 0, ...(force ? { force: () => force } : {}), onRequest: (r) => seen.push(r), ...extra });
  return { seen, call: makeAnthropicCaller("sk-ant-test-key", { fetchFor, timeScale: 0.001 }) };
}

describe("Claude request (production buildRequest via analyzePhoto)", () => {
  it("Opus 5.5: effort, JSON schema, production prompt, max_tokens and refusal fallbacks", async () => {
    const { seen, call } = setup("ok");
    const r = await call(request(opus));
    expect(r.outcome).toBe("ok");
    expect(r.items!.length).toBeGreaterThan(0);
    const body = JSON.parse(seen[0]!.body!);
    expect(seen[0]!.url).toMatch(/^https:\/\/api\.anthropic\.com\/v1\/messages/);
    expect(body).toMatchObject({
      model: "claude-opus-5-5",
      max_tokens: 2000,
      system: SYSTEM_PROMPT,
      fallbacks: "default",
      output_config: { effort: "low", format: { type: "json_schema", schema: ANALYSIS_SCHEMA } },
    });
    expect(body.thinking).toBeUndefined(); // Opus 5.5: thinking is always on; it cannot be disabled
    expect(body.messages[0].content[0]).toEqual({ type: "image", source: { type: "base64", media_type: "image/jpeg", data: photo.base64 } });
    expect(seen[0]!.headers.get("anthropic-beta")).toContain("server-side-fallback-2026-07-01");
    expect(seen[0]!.headers.get("x-api-key")).toBe("sk-ant-test-key");
  });

  it("Haiku 4.5: no effort (it rejects it) and no fallbacks", async () => {
    const { seen, call } = setup("ok");
    expect((await call(request(haiku))).outcome).toBe("ok");
    const body = JSON.parse(seen[0]!.body!);
    expect(body.max_tokens).toBe(1000);
    expect(body.output_config.effort).toBeUndefined();
    expect(body.output_config.format.type).toBe("json_schema");
    expect(body.fallbacks).toBeUndefined();
    expect(seen[0]!.headers.get("anthropic-beta")).toBeNull();
  });

  it("reports billed usage and the simulated latency", async () => {
    const r = await setup("ok").call(request(haiku));
    expect(r.usage).toEqual([{ model: "claude-haiku-4-5", inputTokens: expect.any(Number), outputTokens: expect.any(Number), cacheWriteTokens: 0, cacheReadTokens: 0 }]);
    expect(r.latencyMs).toBeGreaterThanOrEqual(2000);
    expect(r.latencyMs).toBeLessThan(30_000);
  });
});

describe("Claude failures", () => {
  it("a response cut by max_tokens is a failure, billed for the whole cap", async () => {
    const r = await setup("max_tokens").call(request(haiku));
    expect(r).toMatchObject({ outcome: "max_tokens", detail: "max_tokens", items: null });
    expect(r.usage![0]!.outputTokens).toBe(1000);
  });

  it("a timeout comes from the client's own timer, with unknown usage", async () => {
    const started = Date.now();
    const r = await setup("timeout").call(request(opus));
    expect(r).toMatchObject({ outcome: "timeout", detail: "timeout", usage: null, latencyMs: 15_000 });
    expect(Date.now() - started).toBeLessThan(5000); // simulated time: 15 s -> 15 ms
  });

  it("429 is reported with the provider's suggested wait", async () => {
    expect(await setup("rate_limit").call(request(haiku))).toMatchObject({ outcome: "rate_limit", retryAfterMs: 1000, usage: null });
  });

  it("refusals, invalid JSON and overloads map to their own outcomes", async () => {
    expect((await setup("refusal").call(request(opus))).outcome).toBe("refusal");
    expect((await setup("invalid_json").call(request(opus))).outcome).toBe("invalid_json");
    expect(await setup("server_error").call(request(opus))).toMatchObject({ outcome: "error", detail: "api_error_529" });
  });
});

describe("anthropicUsage", () => {
  it("bills each model that ran when a refusal fallback answered", () => {
    const u = anthropicUsage(
      {
        model: "claude-opus-5",
        usage: {
          input_tokens: 1200,
          output_tokens: 700,
          iterations: [
            { type: "message", model: null, input_tokens: 1200, output_tokens: 0, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 },
            { type: "fallback_message", model: "claude-opus-5", input_tokens: 1200, output_tokens: 700, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 },
          ],
        },
      },
      "claude-opus-5-5",
    );
    expect(u.fallback).toBe(true);
    expect(u.servedModel).toBe("claude-opus-5");
    expect(u.usage!.map((p) => [p.model, p.inputTokens, p.outputTokens])).toEqual([
      ["claude-opus-5-5", 1200, 0],
      ["claude-opus-5", 1200, 700],
    ]);
  });

  it("uses the top-level usage without iterations, and null without a body", () => {
    expect(anthropicUsage({ model: "claude-haiku-4-5-20251001", usage: { input_tokens: 10, output_tokens: 5 } }, "claude-haiku-4-5").usage).toEqual([
      { model: "claude-haiku-4-5-20251001", inputTokens: 10, outputTokens: 5, cacheWriteTokens: 0, cacheReadTokens: 0 },
    ]);
    expect(anthropicUsage(null, "x")).toEqual({ usage: null, fallback: false, servedModel: null });
  });
});

describe("checkAnthropicModels (Models API, free)", () => {
  const configs = buildConfigs({ models: ["claude-opus-5-5", "claude-haiku-4-5"], efforts: ["low", "medium"], geminiThinking: ["default"], maxTokens: [1000], timeoutsMs: [15_000] });
  const check = (options: MockOptions) => checkAnthropicModels("sk-ant-test", configs, { fetchFor: mockFetchFor(options) });

  it("passes when both models exist and accept images, structured outputs and the efforts sent", async () => {
    const seen: string[] = [];
    expect(await check({ onRequest: (r) => seen.push(r.url) })).toEqual({ errors: [], warnings: [] });
    expect(seen.sort()).toEqual(["https://api.anthropic.com/v1/models/claude-haiku-4-5", "https://api.anthropic.com/v1/models/claude-opus-5-5"]);
  });

  it("stops on a model id that does not exist", async () => {
    const r = await check({ missingAnthropicModels: ["claude-haiku-4-5"] });
    expect(r.errors).toEqual([expect.stringContaining('"claude-haiku-4-5" no existe')]);
  });

  it("stops on a model without image input or structured outputs", async () => {
    const r = await check({ anthropicCapabilities: (m) => (m.includes("haiku") ? { image_input: { supported: false }, structured_outputs: { supported: false } } : { image_input: { supported: true }, structured_outputs: { supported: true }, effort: { supported: true, low: { supported: true }, medium: { supported: true } } }) });
    expect(r.errors).toEqual([expect.stringContaining("no acepta imágenes"), expect.stringContaining("structured outputs")]);
  });

  it("stops when an effort level being tested is not accepted", async () => {
    const r = await check({ anthropicCapabilities: () => ({ image_input: { supported: true }, structured_outputs: { supported: true }, effort: { supported: true, low: { supported: false }, medium: { supported: true } } }) });
    expect(r.errors).toEqual([expect.stringContaining('no acepta effort "low"')]);
  });

  it("only warns when the API does not report capabilities", async () => {
    const r = await check({ anthropicCapabilities: () => null });
    expect(r.errors).toEqual([]);
    expect(r.warnings).toHaveLength(2);
  });
});
