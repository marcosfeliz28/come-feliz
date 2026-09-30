/**
 * Exercises the real Anthropic SDK against a mocked fetch (no network, no API key) to check the
 * exact request we send and how responses and errors are handled.
 */
import { describe, expect, it, vi } from "vitest";
import {
  AiError,
  analyzePhoto,
  buildRequest,
  CLAUDE_TIMEOUT_MS,
  DEFAULT_MAX_TOKENS,
  resolveMaxTokens,
  testBaseUrl,
} from "../src/ai/analyze";
import type { Env } from "../src/env";
import type { AnalyzeInput } from "../src/lib/validation";

const env = { CLAUDE_MODEL: "claude-opus-5-5", CLAUDE_EFFORT: "medium" } as Env;
const input: AnalyzeInput = { image: "/9j/4AAQSkZJRgABAQAAAQABAAD/", mediaType: "image/jpeg", locale: "es" };

interface Captured {
  url: string;
  headers: Headers;
  body: Record<string, any>;
}

function mockFetch(status: number, payload: unknown, captured: Captured[] = []) {
  const fn = async (url: RequestInfo | URL, init?: RequestInit) => {
    captured.push({
      url: String(url),
      headers: new Headers(init?.headers),
      body: JSON.parse(String(init?.body ?? "{}")),
    });
    return new Response(JSON.stringify(payload), {
      status,
      headers: { "content-type": "application/json", "request-id": "req_test" },
    });
  };
  return fn as unknown as typeof fetch;
}

function message(content: unknown[], stop_reason = "end_turn", extra: Record<string, unknown> = {}) {
  return {
    id: "msg_test",
    type: "message",
    role: "assistant",
    model: "claude-opus-5-5",
    content,
    stop_reason,
    stop_sequence: null,
    stop_details: null,
    usage: { input_tokens: 1000, output_tokens: 200 },
    ...extra,
  };
}

const goodJson = JSON.stringify({
  items: [
    {
      name: "Mangú",
      portion: "1 taza",
      grams: 220,
      calories: 310.44,
      protein: 3.1,
      carbs: 62,
      fat: 6.2,
      confidence: "high",
    },
  ],
  notes: "Incluye mantequilla típica.",
});

describe("analyzePhoto (SDK with mocked transport)", () => {
  it("sends the expected request and parses structured output", async () => {
    const captured: Captured[] = [];
    const fetch = mockFetch(200, message([{ type: "thinking", thinking: "", signature: "x" }, { type: "text", text: goodJson }]), captured);
    const result = await analyzePhoto(env, "sk-ant-test", input, { fetch, maxRetries: 0 });

    expect(result.result.items[0]).toMatchObject({ name: "Mangú", calories: 310.4, confidence: "high" });
    expect(result.result.notes).toBe("Incluye mantequilla típica.");

    expect(captured).toHaveLength(1);
    const req = captured[0]!;
    expect(req.url).toBe("https://api.anthropic.com/v1/messages?beta=true");
    expect(req.headers.get("anthropic-beta")).toBe("server-side-fallback-2026-07-01");
    expect(req.headers.get("x-api-key")).toBe("sk-ant-test");
    expect(req.body.model).toBe("claude-opus-5-5");
    expect(req.body.max_tokens).toBe(2000);
    expect(DEFAULT_MAX_TOKENS).toBe(2000);
    expect(req.body.fallbacks).toBe("default");
    expect(req.body.output_config.effort).toBe("medium");
    expect(req.body.output_config.format.type).toBe("json_schema");
    expect(req.body.output_config.format.schema.required).toEqual(["items", "notes"]);
    for (const forbidden of ["thinking", "temperature", "top_p", "top_k", "tools", "tool_choice", "betas", "output_format"]) {
      expect(req.body).not.toHaveProperty(forbidden);
    }
    expect(req.body.messages).toHaveLength(1);
    const [image, text] = req.body.messages[0].content;
    expect(image).toEqual({ type: "image", source: { type: "base64", media_type: "image/jpeg", data: input.image } });
    expect(text.type).toBe("text");
    expect(typeof req.body.system).toBe("string");
  });

  it("uses the text after a fallback switch point", async () => {
    const fetch = mockFetch(
      200,
      message([
        { type: "fallback", from: { model: "claude-opus-5-5" }, to: { model: "claude-opus-5" } },
        { type: "text", text: goodJson },
      ]),
    );
    const result = await analyzePhoto(env, "k", input, { fetch, maxRetries: 0 });
    expect(result.result.items).toHaveLength(1);
  });

  it("treats a refusal as an ai error", async () => {
    const fetch = mockFetch(
      200,
      message([], "refusal", { stop_details: { type: "refusal", category: null, explanation: null } }),
    );
    await expect(analyzePhoto(env, "k", input, { fetch, maxRetries: 0 })).rejects.toMatchObject({ detail: "refusal" });
  });

  it("treats max_tokens as an ai error", async () => {
    const fetch = mockFetch(200, message([{ type: "text", text: '{"items":[' }], "max_tokens"));
    await expect(analyzePhoto(env, "k", input, { fetch, maxRetries: 0 })).rejects.toMatchObject({ detail: "max_tokens" });
  });

  it("rejects unparseable output", async () => {
    const fetch = mockFetch(200, message([{ type: "text", text: "not json" }]));
    await expect(analyzePhoto(env, "k", input, { fetch, maxRetries: 0 })).rejects.toMatchObject({ detail: "invalid_json" });
  });

  it.each([
    [429, "rate_limit_error", "rate_limit"],
    [401, "authentication_error", "authentication"],
    [400, "invalid_request_error", "bad_request"],
    [529, "overloaded_error", "api_error_529"],
  ])("maps HTTP %i to AiError(%s)", async (status, type, detail) => {
    const fetch = mockFetch(status, { type: "error", error: { type, message: "boom" } });
    const err = await analyzePhoto(env, "k", input, { fetch, maxRetries: 0 }).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(AiError);
    expect((err as AiError).detail).toBe(detail);
    expect((err as AiError).message).toMatch(/foto|ocupado|análisis/i);
  });

  it("maps connection failures to AiError", async () => {
    const fetch = (async () => {
      throw new TypeError("network down");
    }) as unknown as typeof globalThis.fetch;
    const err = await analyzePhoto(env, "k", input, { fetch, maxRetries: 0 }).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(AiError);
    expect((err as AiError).detail).toBe("connection");
  });
});

describe("request shape per model", () => {
  it("Opus 5.5 / Sonnet 5.5 use fallbacks and effort", () => {
    for (const model of ["claude-opus-5-5", "claude-sonnet-5-5"]) {
      const req = buildRequest(model, "high", input);
      expect(req.betas).toEqual(["server-side-fallback-2026-07-01"]);
      expect(req.fallbacks).toBe("default");
      expect(req.output_config?.effort).toBe("high");
    }
  });

  it("Haiku 4.5 gets neither fallbacks nor effort", () => {
    const req = buildRequest("claude-haiku-4-5", "medium", input);
    expect(req).not.toHaveProperty("betas");
    expect(req).not.toHaveProperty("fallbacks");
    expect(req.output_config).not.toHaveProperty("effort");
    expect(req.output_config?.format?.type).toBe("json_schema");
  });

  it("does not send the beta header when fallbacks are off", async () => {
    const captured: Captured[] = [];
    const fetch = mockFetch(200, message([{ type: "text", text: goodJson }]), captured);
    await analyzePhoto({ CLAUDE_MODEL: "claude-haiku-4-5" } as Env, "k", input, { fetch, maxRetries: 0 });
    expect(captured[0]!.headers.get("anthropic-beta")).toBeNull();
    expect(captured[0]!.body.model).toBe("claude-haiku-4-5");
  });
});

describe("CLAUDE_MAX_TOKENS", () => {
  it("defaults to 2000 and is clamped to 1000–16000", () => {
    expect(resolveMaxTokens(undefined)).toBe(2000);
    expect(resolveMaxTokens("")).toBe(2000);
    expect(resolveMaxTokens("abc")).toBe(2000);
    expect(resolveMaxTokens("2500.5")).toBe(2000);
    expect(resolveMaxTokens(" 3000 ")).toBe(3000);
    expect(resolveMaxTokens("500")).toBe(1000);
    expect(resolveMaxTokens("-1")).toBe(1000);
    expect(resolveMaxTokens("100000")).toBe(16_000);
  });

  it("is sent as max_tokens", async () => {
    const captured: Captured[] = [];
    const fetch = mockFetch(200, message([{ type: "text", text: goodJson }]), captured);
    await analyzePhoto({ ...env, CLAUDE_MAX_TOKENS: "4096" }, "k", input, { fetch, maxRetries: 0 });
    expect(captured[0]!.body.max_tokens).toBe(4096);
    expect(buildRequest("claude-opus-5-5", "medium", input).max_tokens).toBe(2000);
  });
});

describe("client settings", () => {
  it("uses a 30 s timeout and no automatic retries", async () => {
    expect(CLAUDE_TIMEOUT_MS).toBe(30_000);
    let calls = 0;
    const fetch = (async () => {
      calls++;
      return new Response(JSON.stringify({ type: "error", error: { type: "overloaded_error", message: "x" } }), {
        status: 529,
        headers: { "content-type": "application/json" },
      });
    }) as unknown as typeof globalThis.fetch;
    // No maxRetries override here: the production default must not retry.
    await expect(analyzePhoto(env, "k", input, { fetch })).rejects.toBeInstanceOf(AiError);
    expect(calls).toBe(1);
  });

  it("a client-side timeout is an ai error that may have been billed", async () => {
    const fetch = ((_url: unknown, init?: RequestInit) =>
      new Promise((_resolve, reject) => {
        init?.signal?.addEventListener("abort", () => reject(new DOMException("aborted", "AbortError")));
      })) as unknown as typeof globalThis.fetch;
    const err = (await analyzePhoto(env, "k", input, { fetch, timeout: 30 }).catch((e: unknown) => e)) as AiError;
    expect(err).toBeInstanceOf(AiError);
    expect(err.detail).toBe("timeout");
    expect(err.billable).toBe(true);
  });

  it("API errors are not billable, answered failures are", async () => {
    const e1 = (await analyzePhoto(env, "k", input, { fetch: mockFetch(529, { type: "error", error: { type: "overloaded_error", message: "x" } }) }).catch(
      (e: unknown) => e,
    )) as AiError;
    expect(e1.billable).toBe(false);
    const e2 = (await analyzePhoto(env, "k", input, { fetch: mockFetch(200, message([], "refusal")) }).catch((e: unknown) => e)) as AiError;
    expect(e2.billable).toBe(true);
    expect(e2.info.usage.inputTokens).toBe(1000);
    const e3 = (await analyzePhoto(env, "k", input, { fetch: mockFetch(200, message([{ type: "text", text: '{"items":[' }], "max_tokens")) }).catch(
      (e: unknown) => e,
    )) as AiError;
    expect(e3).toMatchObject({ detail: "max_tokens", billable: true });
    expect(e3.info.usage).toMatchObject({ inputTokens: 1000, outputTokens: 200 });
  });

  it("ANTHROPIC_BASE_URL is only honored for loopback hosts (test only)", () => {
    expect(testBaseUrl("http://127.0.0.1:8788")).toBe("http://127.0.0.1:8788");
    expect(testBaseUrl("http://localhost:9000/")).toBe("http://localhost:9000");
    expect(testBaseUrl("http://[::1]:9000")).toBe("http://[::1]:9000");
    expect(testBaseUrl("https://evil.example.com")).toBeUndefined();
    expect(testBaseUrl("https://127.0.0.1.evil.example.com")).toBeUndefined();
    expect(testBaseUrl("not a url")).toBeUndefined();
    expect(testBaseUrl(undefined)).toBeUndefined();
  });

  it("sends requests to the loopback base URL when configured", async () => {
    const captured: Captured[] = [];
    const fetch = mockFetch(200, message([{ type: "text", text: goodJson }]), captured);
    await analyzePhoto({ ...env, ANTHROPIC_BASE_URL: "http://127.0.0.1:8788" }, "k", input, { fetch });
    expect(captured[0]!.url).toBe("http://127.0.0.1:8788/v1/messages?beta=true");
  });
});

describe("CLAUDE_TIMEOUT_MS", () => {
  it("defaults to 30 s and is clamped to 5–120 s", async () => {
    const { claudeTimeoutMs } = await import("../src/env");
    expect(claudeTimeoutMs({})).toBe(30_000);
    expect(claudeTimeoutMs({ CLAUDE_TIMEOUT_MS: "" })).toBe(30_000);
    expect(claudeTimeoutMs({ CLAUDE_TIMEOUT_MS: "15000" })).toBe(15_000);
    expect(claudeTimeoutMs({ CLAUDE_TIMEOUT_MS: "1.5" })).toBe(30_000);
    expect(claudeTimeoutMs({ CLAUDE_TIMEOUT_MS: "100" })).toBe(5_000);
    expect(claudeTimeoutMs({ CLAUDE_TIMEOUT_MS: "999999" })).toBe(120_000);
  });

  it("is the SDK timeout of the call (an unanswered call ends as a billable timeout)", async () => {
    let aborted = 0;
    const fetch = ((_url: unknown, init?: RequestInit) =>
      new Promise((_resolve, reject) => {
        init?.signal?.addEventListener("abort", () => {
          aborted++;
          reject(new DOMException("aborted", "AbortError"));
        });
      })) as unknown as typeof globalThis.fetch;
    vi.useFakeTimers();
    try {
      const pending = analyzePhoto({ ...env, CLAUDE_TIMEOUT_MS: "15000" }, "k", input, { fetch }).catch((e: unknown) => e);
      await vi.advanceTimersByTimeAsync(14_000);
      expect(aborted).toBe(0);
      await vi.advanceTimersByTimeAsync(1_500);
      const err = (await pending) as AiError;
      expect(aborted).toBe(1);
      expect(err).toMatchObject({ detail: "timeout", billable: true });
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("estimated cost (src/ai/pricing.ts)", () => {
  it("prices Opus 5.5 at $4/$20 and Haiku 4.5 at $1/$5 per MTok, in micro-USD; unknown models → null", async () => {
    const { estimateCostMicroUsd } = await import("../src/ai/pricing");
    expect(estimateCostMicroUsd("claude-opus-5-5", 1_000_000, 0)).toBe(4_000_000);
    expect(estimateCostMicroUsd("claude-opus-5-5", 0, 1_000_000)).toBe(20_000_000);
    expect(estimateCostMicroUsd("claude-opus-5-5", 1800, 950)).toBe(26_200);
    expect(estimateCostMicroUsd("claude-haiku-4-5", 1800, 950)).toBe(6_550);
    expect(estimateCostMicroUsd("claude-unknown", 1800, 950)).toBeNull();
    expect(estimateCostMicroUsd("claude-opus-5-5", null, null)).toBeNull();
    expect(estimateCostMicroUsd(null, 1, 1)).toBeNull();
  });
});
