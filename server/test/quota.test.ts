/**
 * Daily quota, global cap, refund policy and attempts cap for POST /v1/analyze-photo.
 * Runs the real route and the real SQL (SQLite via test/helpers/d1.ts) with a fake Claude transport.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { handleAnalyzePhoto } from "../src/routes/analyze";
import {
  addCoach,
  claudeMessage,
  fakeClaude,
  makeEnv,
  NOW,
  photoRequest,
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
    const token = await addCoach(d1);
    d1.execSql("INSERT INTO usage (usage_key, day, count) VALUES ('code:code-1', ?, 9)", TODAY);
    const claude = fakeClaude({ delayMs: 30 });

    const responses = await Promise.all(
      Array.from({ length: 20 }, () =>
        handleAnalyzePhoto(photoRequest({ "X-Coach-Token": token }), env, { ai: { fetch: claude.fetch }, now }),
      ),
    );

    expect(claude.calls.n).toBe(1);
    expect(await statuses(responses)).toEqual({ "200": 1, "429 daily_limit": 19 });
    expect(usageOf(d1, "code:code-1")).toBe(10);
    expect(usageOf(d1, "global")).toBe(1);
  });

  it("from 0/10, 25 concurrent requests → exactly 10 AI calls and remainingToday counts down", async () => {
    const { d1, env } = makeEnv();
    const token = await addCoach(d1);
    const claude = fakeClaude({ delayMs: 10 });
    const responses = await Promise.all(
      Array.from({ length: 25 }, () =>
        handleAnalyzePhoto(photoRequest({ "X-Coach-Token": token }), env, { ai: { fetch: claude.fetch }, now }),
      ),
    );
    expect(claude.calls.n).toBe(10);
    const ok = responses.filter((r) => r.status === 200);
    expect(ok).toHaveLength(10);
    const remaining = await Promise.all(ok.map(async (r) => ((await r.json()) as { remainingToday: number }).remainingToday));
    expect(remaining.sort((a, b) => a - b)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(usageOf(d1, "code:code-1")).toBe(10);
  });

  it("the 429 carries the limit", async () => {
    const { d1, env } = makeEnv({ DAILY_PHOTO_LIMIT: "2" });
    const token = await addCoach(d1);
    d1.execSql("INSERT INTO usage (usage_key, day, count) VALUES ('code:code-1', ?, 2)", TODAY);
    const res = await handleAnalyzePhoto(photoRequest({ "X-Coach-Token": token }), env, { ai: { fetch: fakeClaude().fetch }, now });
    expect(res.status).toBe(429);
    expect(await res.json()).toMatchObject({ error: "daily_limit", limit: 2 });
  });
});

describe("global daily cap", () => {
  it("when exhausted → 503 service_busy and the user's reservation is released", async () => {
    const { d1, env } = makeEnv({ GLOBAL_DAILY_PHOTO_LIMIT: "300" });
    d1.execSql("INSERT INTO usage (usage_key, day, count) VALUES ('global', ?, 299)", TODAY);
    const tokens = await Promise.all(
      Array.from({ length: 5 }, (_, i) => addCoach(d1, { id: `code-${i}`, deviceId: `device-000${i}` })),
    );
    const claude = fakeClaude({ delayMs: 30 });
    const responses = await Promise.all(
      tokens.map((t) => handleAnalyzePhoto(photoRequest({ "X-Coach-Token": t }), env, { ai: { fetch: claude.fetch }, now })),
    );
    expect(claude.calls.n).toBe(1);
    expect(await statuses(responses)).toEqual({ "200": 1, "503 service_busy": 4 });
    expect(usageOf(d1, "global")).toBe(300);
    const perUser = tokens.map((_, i) => usageOf(d1, `code:code-${i}`));
    expect(perUser.reduce((a, b) => a + b, 0)).toBe(1); // losers were refunded
  });

  it('"0" means unlimited (no global counter)', async () => {
    const { d1, env } = makeEnv({ GLOBAL_DAILY_PHOTO_LIMIT: "0" });
    const token = await addCoach(d1);
    const res = await handleAnalyzePhoto(photoRequest({ "X-Coach-Token": token }), env, { ai: { fetch: fakeClaude().fetch }, now });
    expect(res.status).toBe(200);
    expect(usageOf(d1, "global")).toBe(0);
  });
});

describe("refund policy", () => {
  async function runOnce(claude: ReturnType<typeof fakeClaude>) {
    const { d1, env } = makeEnv();
    const token = await addCoach(d1);
    d1.execSql("INSERT INTO usage (usage_key, day, count) VALUES ('code:code-1', ?, 4)", TODAY);
    d1.execSql("INSERT INTO usage (usage_key, day, count) VALUES ('global', ?, 40)", TODAY);
    const res = await handleAnalyzePhoto(photoRequest({ "X-Coach-Token": token }), env, { ai: { fetch: claude.fetch }, now });
    return {
      status: res.status,
      body: (await res.json()) as Record<string, unknown>,
      user: usageOf(d1, "code:code-1"),
      global: usageOf(d1, "global"),
      attempts: usageOf(d1, "attempts:code:code-1"),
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
  ])("%s → 502 ai_error and the reservation is released", async (_name, claude) => {
    const r = await runOnce(claude);
    expect(r.status).toBe(502);
    expect(r.body.error).toBe("ai_error");
    expect(r.user).toBe(4);
    expect(r.global).toBe(40);
    expect(r.attempts).toBe(1); // attempts are never refunded
  });

  it.each([
    ["refusal", fakeClaude({ payload: claudeMessage("", "refusal", { stop_details: { type: "refusal", category: "cyber", explanation: null } }) })],
    ["max_tokens", fakeClaude({ payload: claudeMessage('{"items":[', "max_tokens") })],
    ["unparseable output", fakeClaude({ payload: claudeMessage("not json") })],
    ["invalid shape", fakeClaude({ payload: claudeMessage('{"foo":1}') })],
  ])("%s (billed) → 502 ai_error and the reservation is kept", async (_name, claude) => {
    const r = await runOnce(claude);
    expect(r.status).toBe(502);
    expect(r.user).toBe(5);
    expect(r.global).toBe(41);
  });

  it("success keeps the reservation", async () => {
    const r = await runOnce(fakeClaude());
    expect(r.status).toBe(200);
    expect(r.body.remainingToday).toBe(5);
    expect(r.user).toBe(5);
    expect(r.global).toBe(41);
  });
});

describe("attempts cap", () => {
  it("bounds failure loops at 3 × the daily limit", async () => {
    const { d1, env } = makeEnv({ DAILY_PHOTO_LIMIT: "2" });
    const token = await addCoach(d1);
    const claude = fakeClaude({ delayMs: 0, status: 529, payload: { type: "error", error: { type: "overloaded_error", message: "x" } } });
    const results: number[] = [];
    for (let i = 0; i < 8; i++) {
      const res = await handleAnalyzePhoto(photoRequest({ "X-Coach-Token": token }), env, { ai: { fetch: claude.fetch }, now });
      results.push(res.status);
    }
    expect(results).toEqual([502, 502, 502, 502, 502, 502, 429, 429]);
    expect(claude.calls.n).toBe(6);
    expect(usageOf(d1, "code:code-1")).toBe(0); // every failure was refunded
    expect(usageOf(d1, "attempts:code:code-1")).toBe(6);
  });
});

describe("telemetry", () => {
  it("logs one structured line with tokens, model and duration, and stores tokens", async () => {
    const log = vi.spyOn(console, "log").mockImplementation(() => undefined);
    const { d1, env } = makeEnv();
    const token = await addCoach(d1);
    const res = await handleAnalyzePhoto(
      photoRequest({ "X-Coach-Token": token, "Idempotency-Key": "abcdef12-3456" }),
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
      identity: "coach",
      model: "claude-opus-5-5",
      input_tokens: 1800,
      output_tokens: 950,
      cache_read_input_tokens: 0,
    });
    expect(typeof line.ai_ms).toBe("number");
    expect(JSON.stringify(line)).not.toContain(VALID_IMAGE_PREFIX);
    expect(JSON.stringify(line)).not.toContain("sk-ant");
    const row = d1.query("SELECT status, model, input_tokens, output_tokens FROM ai_requests")[0];
    expect(row).toEqual({ status: "done", model: "claude-opus-5-5", input_tokens: 1800, output_tokens: 950 });
  });
});

const VALID_IMAGE_PREFIX = "/9j/4AAQ";
