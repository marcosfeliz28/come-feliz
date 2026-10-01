/**
 * Daily quota, global cap, refund policy and attempts cap for POST /v1/analyze-photo.
 * Runs the real route and the real SQL (SQLite via test/helpers/d1.ts) with a fake Claude transport.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { handleAnalyzePhoto } from "../src/routes/analyze";
import {
  seedRcUser,
  claudeMessage,
  fakeClaude,
  makeEnv,
  NOW,
  photoRequest,
  poolOf,
  TODAY,
  usageOf,
} from "./helpers/setup";

const now = () => NOW;

beforeEach(() => {
  vi.spyOn(console, "log").mockImplementation(() => undefined);
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});
afterEach(() => vi.restoreAllMocks());

async function statuses(responses: Response[]): Promise<Record<string, number>> {
  const out: Record<string, number> = {};
  for (const res of responses) {
    const body = (await res.json()) as { error?: string };
    const key = `${res.status}${body.error ? ` ${body.error}` : ""}`;
    out[key] = (out[key] ?? 0) + 1;
  }
  return out;
}

describe("atomic daily quota", () => {
  it("at 9/10, 20 concurrent requests → exactly 1 reaches the AI layer", async () => {
    const { d1, env } = makeEnv();
    const who = await seedRcUser(d1);
    d1.execSql("INSERT INTO usage (usage_key, day, count) VALUES ('rc:user-1', ?, 9)", TODAY);
    const claude = fakeClaude({ delayMs: 30 });

    const responses = await Promise.all(
      Array.from({ length: 20 }, () =>
        handleAnalyzePhoto(photoRequest(who), env, { ai: { fetch: claude.fetch }, now }),
      ),
    );

    expect(claude.calls.n).toBe(1);
    expect(await statuses(responses)).toEqual({ "200": 1, "429 daily_limit": 19 });
    expect(usageOf(d1, "rc:user-1")).toBe(10);
    expect(usageOf(d1, "global")).toBe(1);
  });

  it("from 0/10, 25 concurrent requests → exactly 10 AI calls and remainingToday counts down", async () => {
    // Parallel cap lifted: this checks the daily counter alone (the cap has its own tests).
    const { d1, env } = makeEnv({ PARALLEL_PHOTOS_PER_USER: "100" });
    const who = await seedRcUser(d1);
    const claude = fakeClaude({ delayMs: 10 });
    const responses = await Promise.all(
      Array.from({ length: 25 }, () =>
        handleAnalyzePhoto(photoRequest(who), env, { ai: { fetch: claude.fetch }, now }),
      ),
    );
    expect(claude.calls.n).toBe(10);
    const ok = responses.filter((r) => r.status === 200);
    expect(ok).toHaveLength(10);
    const remaining = await Promise.all(ok.map(async (r) => ((await r.json()) as { remainingToday: number }).remainingToday));
    expect(remaining.sort((a, b) => a - b)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(usageOf(d1, "rc:user-1")).toBe(10);
  });

  it("the 429 carries the limit", async () => {
    const { d1, env } = makeEnv({ DAILY_PHOTO_LIMIT: "2" });
    const who = await seedRcUser(d1);
    d1.execSql("INSERT INTO usage (usage_key, day, count) VALUES ('rc:user-1', ?, 2)", TODAY);
    const res = await handleAnalyzePhoto(photoRequest(who), env, { ai: { fetch: fakeClaude().fetch }, now });
    expect(res.status).toBe(429);
    expect(await res.json()).toMatchObject({ error: "daily_limit", limit: 2 });
  });
});

describe("global daily cap", () => {
  it("when exhausted → 503 service_busy and the user's reservation is released", async () => {
    const { d1, env } = makeEnv({ GLOBAL_DAILY_PHOTO_LIMIT: "300" });
    d1.execSql("INSERT INTO usage (usage_key, day, count) VALUES ('global', ?, 299)", TODAY);
    const users = await Promise.all(Array.from({ length: 5 }, (_, i) => seedRcUser(d1, { id: `user-${i}` })));
    const claude = fakeClaude({ delayMs: 30 });
    const responses = await Promise.all(
      users.map((u) => handleAnalyzePhoto(photoRequest(u), env, { ai: { fetch: claude.fetch }, now })),
    );
    expect(claude.calls.n).toBe(1);
    expect(await statuses(responses)).toEqual({ "200": 1, "503 service_busy": 4 });
    expect(usageOf(d1, "global")).toBe(300);
    const perUser = users.map((_, i) => usageOf(d1, `rc:user-${i}`));
    expect(perUser.reduce((a, b) => a + b, 0)).toBe(1); // losers were refunded
  });

  it('"0" means unlimited (no global counter)', async () => {
    const { d1, env } = makeEnv({ GLOBAL_DAILY_PHOTO_LIMIT: "0" });
    const who = await seedRcUser(d1);
    const res = await handleAnalyzePhoto(photoRequest(who), env, { ai: { fetch: fakeClaude().fetch }, now });
    expect(res.status).toBe(200);
    expect(usageOf(d1, "global")).toBe(0);
  });
});

describe("refund policy", () => {
  async function runOnce(claude: { fetch: typeof fetch }, ai: { timeout?: number } = {}) {
    const { d1, env } = makeEnv();
    const who = await seedRcUser(d1, { granted: 150, used: 20 });
    d1.execSql("INSERT INTO usage (usage_key, day, count) VALUES ('rc:user-1', ?, 4)", TODAY);
    d1.execSql("INSERT INTO usage (usage_key, day, count) VALUES ('global', ?, 40)", TODAY);
    const res = await handleAnalyzePhoto(photoRequest(who), env, { ai: { fetch: claude.fetch, ...ai }, now });
    return {
      status: res.status,
      body: (await res.json()) as Record<string, unknown>,
      user: usageOf(d1, "rc:user-1"),
      global: usageOf(d1, "global"),
      attempts: usageOf(d1, "attempts:rc:user-1"),
      creditsUsed: poolOf(d1, "test:user-1")!.used,
      row: d1.query(
        "SELECT status, pool_key, outcome, credit_unit, daily_unit, global_unit, attempt_unit, release_pending FROM ai_requests",
      )[0],
    };
  }

  const apiError = (status: number, type: string) =>
    fakeClaude({ status, payload: { type: "error", error: { type, message: "boom" } } });

  it.each([
    ["429 rate limit", apiError(429, "rate_limit_error")],
    ["401 authentication", apiError(401, "authentication_error")],
    ["403 permission", apiError(403, "permission_error")],
    ["400 bad request", apiError(400, "invalid_request_error")],
    ["529 overloaded", apiError(529, "overloaded_error")],
    ["500 internal", apiError(500, "api_error")],
    ["connection error", fakeClaude({ throwError: new TypeError("network down") })],
  ])("%s (not billed) → 502 ai_error; credit, daily unit and global cap are given back", async (_name, claude) => {
    const r = await runOnce(claude);
    expect(r.status).toBe(502);
    expect(r.body.error).toBe("ai_error");
    expect(r.user).toBe(4);
    expect(r.global).toBe(40);
    expect(r.creditsUsed).toBe(20);
    expect(r.attempts).toBe(1); // attempts are never refunded
    // The ledger keeps the pool the credit came from; every owed unit is marked released (3).
    expect(r.row).toMatchObject({
      status: "failed",
      pool_key: "test:user-1",
      credit_unit: 3,
      daily_unit: 3,
      global_unit: 3,
      attempt_unit: 1,
      release_pending: 0,
    });
  });

  it.each([
    ["refusal", fakeClaude({ payload: claudeMessage("", "refusal", { stop_details: { type: "refusal", category: "cyber", explanation: null } }) })],
    ["max_tokens", fakeClaude({ payload: claudeMessage('{"items":[', "max_tokens") })],
    ["unparseable output", fakeClaude({ payload: claudeMessage("not json") })],
    ["invalid shape", fakeClaude({ payload: claudeMessage('{"foo":1}') })],
  ])("%s (billed) → 502 ai_error; credit and daily unit given back, global cap and attempt kept", async (_name, claude) => {
    const r = await runOnce(claude);
    expect(r.status).toBe(502);
    expect(r.body.error).toBe("ai_error");
    expect(r.user).toBe(4);
    expect(r.creditsUsed).toBe(20);
    expect(r.global).toBe(41);
    expect(r.attempts).toBe(1);
    expect(r.row).toMatchObject({
      status: "failed",
      pool_key: "test:user-1",
      credit_unit: 3,
      daily_unit: 3,
      global_unit: 1, // kept: the call was billed
      release_pending: 0,
    });
  });

  it("timeout (may be billed) → 502 ai_error; credit and daily unit given back, global cap and attempt kept", async () => {
    const hanging = {
      fetch: ((_url: unknown, init?: RequestInit) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () => reject(new DOMException("aborted", "AbortError")));
        })) as unknown as typeof fetch,
    };
    const r = await runOnce(hanging, { timeout: 20 });
    expect(r.status).toBe(502);
    expect(r.user).toBe(4);
    expect(r.creditsUsed).toBe(20);
    expect(r.global).toBe(41);
    expect(r.attempts).toBe(1);
    expect(r.row).toMatchObject({ status: "failed", outcome: "ai_error:timeout", credit_unit: 3, global_unit: 1 });
  });

  it("success spends the credit and the daily unit", async () => {
    const r = await runOnce(fakeClaude());
    expect(r.status).toBe(200);
    expect(r.body.remainingToday).toBe(5);
    expect(r.body.creditsRemaining).toBe(129);
    expect(r.user).toBe(5);
    expect(r.global).toBe(41);
    expect(r.creditsUsed).toBe(21);
    expect(r.row).toMatchObject({ status: "done", pool_key: "test:user-1", outcome: "ok", credit_unit: 1, daily_unit: 1 });
  });

  it("repeated truncations never spend credits but are bounded by attempts and the global cap", async () => {
    const { d1, env } = makeEnv({ DAILY_PHOTO_LIMIT: "2", GLOBAL_DAILY_PHOTO_LIMIT: "4" });
    const who = await seedRcUser(d1, { granted: 150, used: 0 });
    const truncated = fakeClaude({ delayMs: 0, payload: claudeMessage('{"items":[', "max_tokens") });
    const results: string[] = [];
    for (let i = 0; i < 7; i++) {
      const res = await handleAnalyzePhoto(photoRequest(who), env, { ai: { fetch: truncated.fetch }, now });
      results.push(`${res.status} ${((await res.json()) as { error: string }).error}`);
    }
    expect(results).toEqual([
      "502 ai_error",
      "502 ai_error",
      "502 ai_error",
      "502 ai_error",
      "503 service_busy", // the global cap is not given back for billed failures
      "503 service_busy",
      "429 daily_limit", // 3 × 2 attempts
    ]);
    expect(truncated.calls.n).toBe(4);
    expect(poolOf(d1, "test:user-1")).toEqual({ granted: 150, used: 0 });
    expect(usageOf(d1, "rc:user-1")).toBe(0);
  });
});

describe("attempts cap", () => {
  it("bounds failure loops at 3 × the daily limit", async () => {
    const { d1, env } = makeEnv({ DAILY_PHOTO_LIMIT: "2" });
    const who = await seedRcUser(d1);
    const claude = fakeClaude({ delayMs: 0, status: 529, payload: { type: "error", error: { type: "overloaded_error", message: "x" } } });
    const results: number[] = [];
    for (let i = 0; i < 8; i++) {
      const res = await handleAnalyzePhoto(photoRequest(who), env, { ai: { fetch: claude.fetch }, now });
      results.push(res.status);
    }
    expect(results).toEqual([502, 502, 502, 502, 502, 502, 429, 429]);
    expect(claude.calls.n).toBe(6);
    expect(usageOf(d1, "rc:user-1")).toBe(0); // every failure was refunded
    expect(usageOf(d1, "attempts:rc:user-1")).toBe(6);
  });
});

describe("telemetry", () => {
  it("logs one structured line with tokens, model and duration, and stores tokens", async () => {
    const log = vi.spyOn(console, "log").mockImplementation(() => undefined);
    const { d1, env } = makeEnv();
    const who = await seedRcUser(d1);
    const res = await handleAnalyzePhoto(
      photoRequest({ ...who, "Idempotency-Key": "abcdef12-3456" }),
      env,
      { ai: { fetch: fakeClaude().fetch }, now },
    );
    expect(res.status).toBe(200);
    expect(log).toHaveBeenCalledTimes(1);
    const line = log.mock.calls[0]![0] as Record<string, unknown>;
    expect(line).toMatchObject({
      event: "analyze_photo",
      outcome: "ok",
      status: 200,
      identity: "revenuecat",
      credits_remaining: 999,
      model: "claude-opus-5-5",
      input_tokens: 1800,
      output_tokens: 950,
      cache_read_input_tokens: 0,
    });
    expect(typeof line.ai_ms).toBe("number");
    expect(JSON.stringify(line)).not.toContain(VALID_IMAGE_PREFIX);
    expect(JSON.stringify(line)).not.toContain("sk-ant");
    const row = d1.query("SELECT status, model, input_tokens, output_tokens, outcome FROM ai_requests")[0];
    expect(row).toEqual({ status: "done", model: "claude-opus-5-5", input_tokens: 1800, output_tokens: 950, outcome: "ok" });
  });

  it("stores model, tokens and outcome for every Claude call that returned usage, failures included", async () => {
    const { d1, env } = makeEnv();
    const who = await seedRcUser(d1);
    const send = async (key: string, claude: ReturnType<typeof fakeClaude>) =>
      (await handleAnalyzePhoto(photoRequest({ ...who, "Idempotency-Key": key }), env, { ai: { fetch: claude.fetch }, now })).status;
    const truncated = claudeMessage('{"items":[', "max_tokens", {
      model: "claude-opus-5-5",
      usage: { input_tokens: 1700, output_tokens: 2000 },
    });
    const refusal = claudeMessage("", "refusal", {
      stop_details: { type: "refusal", category: "cyber", explanation: null },
      usage: { input_tokens: 1600, output_tokens: 12 },
    });
    expect(await send("key-ok-000001", fakeClaude())).toBe(200);
    expect(await send("key-maxtok-01", fakeClaude({ payload: truncated }))).toBe(502);
    expect(await send("key-refusal-1", fakeClaude({ payload: refusal }))).toBe(502);
    expect(await send("key-badjson-1", fakeClaude({ payload: claudeMessage("not json") }))).toBe(502);
    expect(
      await send("key-overload1", fakeClaude({ status: 529, payload: { type: "error", error: { type: "overloaded_error", message: "x" } } })),
    ).toBe(502);

    const rows = d1.query("SELECT idem_key, status, model, input_tokens, output_tokens, outcome FROM ai_requests ORDER BY idem_key");
    expect(rows).toEqual([
      { idem_key: "key-badjson-1", status: "failed", model: "claude-opus-5-5", input_tokens: 1800, output_tokens: 950, outcome: "ai_error:invalid_json" },
      { idem_key: "key-maxtok-01", status: "failed", model: "claude-opus-5-5", input_tokens: 1700, output_tokens: 2000, outcome: "ai_error:max_tokens" },
      { idem_key: "key-ok-000001", status: "done", model: "claude-opus-5-5", input_tokens: 1800, output_tokens: 950, outcome: "ok" },
      // No response body: the requested model, no usage.
      { idem_key: "key-overload1", status: "failed", model: "claude-opus-5-5", input_tokens: null, output_tokens: null, outcome: "ai_error:api_error_529" },
      { idem_key: "key-refusal-1", status: "failed", model: "claude-opus-5-5", input_tokens: 1600, output_tokens: 12, outcome: "ai_error:refusal:cyber" },
    ]);
  });

  it("requests that never reached Claude record why", async () => {
    const { d1, env } = makeEnv({ DAILY_PHOTO_LIMIT: "1" });
    const who = await seedRcUser(d1);
    d1.execSql("INSERT INTO usage (usage_key, day, count) VALUES ('rc:user-1', ?, 1)", TODAY);
    const claude = fakeClaude();
    const res = await handleAnalyzePhoto(photoRequest({ ...who, "Idempotency-Key": "over-limit-01" }), env, {
      ai: { fetch: claude.fetch },
      now,
    });
    expect(res.status).toBe(429);
    expect(claude.calls.n).toBe(0);
    expect(d1.query("SELECT status, model, input_tokens, outcome FROM ai_requests")).toEqual([
      { status: "failed", model: null, input_tokens: null, outcome: "daily_limit" },
    ]);
  });

  it("logs the outcome of a truncated response", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined); // 5xx lines go to console.error
    const { d1, env } = makeEnv();
    const who = await seedRcUser(d1);
    const claude = fakeClaude({ payload: claudeMessage('{"items":[', "max_tokens") });
    await handleAnalyzePhoto(photoRequest(who), env, { ai: { fetch: claude.fetch }, now });
    expect(log.mock.calls[0]![0]).toMatchObject({
      outcome: "ai_error:max_tokens",
      status: 502,
      billable: true,
      stop_reason: "max_tokens",
      input_tokens: 1800,
      output_tokens: 950,
    });
  });
});

const VALID_IMAGE_PREFIX = "/9j/4AAQ";
