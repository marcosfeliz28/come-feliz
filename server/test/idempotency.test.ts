/** Idempotency-Key handling for POST /v1/analyze-photo (real SQL on SQLite, fake Claude). */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { IN_PROGRESS_TTL_MS } from "../src/lib/idempotency";
import { handleAnalyzePhoto } from "../src/routes/analyze";
import { addCoach, fakeClaude, makeEnv, NOW, photoRequest, TODAY, usageOf } from "./helpers/setup";

const now = () => NOW;
const KEY = "0f8fad5b-d9cb-469f-a165-70867728950e";

beforeEach(() => {
  vi.spyOn(console, "log").mockImplementation(() => undefined);
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});
afterEach(() => vi.restoreAllMocks());

describe("Idempotency-Key", () => {
  it("same key twice → one AI call, same result, quota counted once", async () => {
    const { d1, env } = makeEnv();
    const token = await addCoach(d1);
    const claude = fakeClaude();
    const send = () =>
      handleAnalyzePhoto(photoRequest({ "X-Coach-Token": token, "Idempotency-Key": KEY }), env, {
        ai: { fetch: claude.fetch },
        now,
      });

    const first = await send();
    const second = await send();
    expect(first.status).toBe(200);
    expect(second.status).toBe(200);
    expect(claude.calls.n).toBe(1);
    const a = (await first.json()) as Record<string, unknown>;
    const b = (await second.json()) as Record<string, unknown>;
    expect(b).toEqual(a);
    expect(b.remainingToday).toBe(9);
    expect(usageOf(d1, "code:code-1")).toBe(1);
  });

  it("replay recomputes remainingToday from the current counter", async () => {
    const { d1, env } = makeEnv();
    const token = await addCoach(d1);
    const claude = fakeClaude();
    const opts = { ai: { fetch: claude.fetch }, now };
    await handleAnalyzePhoto(photoRequest({ "X-Coach-Token": token, "Idempotency-Key": KEY }), env, opts);
    await handleAnalyzePhoto(photoRequest({ "X-Coach-Token": token }), env, opts); // another photo
    const replay = await handleAnalyzePhoto(photoRequest({ "X-Coach-Token": token, "Idempotency-Key": KEY }), env, opts);
    expect(((await replay.json()) as { remainingToday: number }).remainingToday).toBe(8);
    expect(claude.calls.n).toBe(2);
  });

  it("concurrent requests with the same key → one AI call, the others get 409 in_progress", async () => {
    const { d1, env } = makeEnv();
    const token = await addCoach(d1);
    const claude = fakeClaude({ delayMs: 50 });
    const responses = await Promise.all(
      Array.from({ length: 5 }, () =>
        handleAnalyzePhoto(photoRequest({ "X-Coach-Token": token, "Idempotency-Key": KEY }), env, {
          ai: { fetch: claude.fetch },
          now,
        }),
      ),
    );
    expect(claude.calls.n).toBe(1);
    const codes = await Promise.all(responses.map(async (r) => `${r.status} ${((await r.json()) as { error?: string }).error ?? ""}`.trim()));
    expect(codes.sort()).toEqual(["200", "409 in_progress", "409 in_progress", "409 in_progress", "409 in_progress"]);
    expect(usageOf(d1, "code:code-1")).toBe(1);
  });

  it("a failed request can be retried with the same key", async () => {
    const { d1, env } = makeEnv();
    const token = await addCoach(d1);
    const failing = fakeClaude({ status: 529, payload: { type: "error", error: { type: "overloaded_error", message: "x" } } });
    const ok = fakeClaude();
    const req = () => photoRequest({ "X-Coach-Token": token, "Idempotency-Key": KEY });
    expect((await handleAnalyzePhoto(req(), env, { ai: { fetch: failing.fetch }, now })).status).toBe(502);
    expect(d1.query("SELECT status FROM ai_requests")[0]).toEqual({ status: "failed" });
    expect((await handleAnalyzePhoto(req(), env, { ai: { fetch: ok.fetch }, now })).status).toBe(200);
    expect(ok.calls.n).toBe(1);
    expect(d1.query("SELECT status FROM ai_requests")[0]).toEqual({ status: "done" });
  });

  it("a stale pending request (> 3 min) is taken over", async () => {
    const { d1, env } = makeEnv();
    const token = await addCoach(d1);
    d1.execSql(
      "INSERT INTO ai_requests (usage_key, idem_key, status, created_at, updated_at) VALUES ('code:code-1', ?, 'pending', ?, ?)",
      KEY,
      NOW - IN_PROGRESS_TTL_MS - 1000,
      NOW - IN_PROGRESS_TTL_MS - 1000,
    );
    const claude = fakeClaude();
    const res = await handleAnalyzePhoto(photoRequest({ "X-Coach-Token": token, "Idempotency-Key": KEY }), env, {
      ai: { fetch: claude.fetch },
      now,
    });
    expect(res.status).toBe(200);
    expect(claude.calls.n).toBe(1);
  });

  it("a recent pending request → 409 in_progress without reserving quota", async () => {
    const { d1, env } = makeEnv();
    const token = await addCoach(d1);
    d1.execSql(
      "INSERT INTO ai_requests (usage_key, idem_key, status, created_at, updated_at) VALUES ('code:code-1', ?, 'pending', ?, ?)",
      KEY,
      NOW - 10_000,
      NOW - 10_000,
    );
    const claude = fakeClaude();
    const res = await handleAnalyzePhoto(photoRequest({ "X-Coach-Token": token, "Idempotency-Key": KEY }), env, {
      ai: { fetch: claude.fetch },
      now,
    });
    expect(res.status).toBe(409);
    expect(claude.calls.n).toBe(0);
    expect(usageOf(d1, "code:code-1")).toBe(0);
    expect(usageOf(d1, `attempts:code:code-1`, TODAY)).toBe(0);
  });

  it("keys are scoped per user", async () => {
    const { d1, env } = makeEnv();
    const t1 = await addCoach(d1, { id: "code-a", deviceId: "device-000a" });
    const t2 = await addCoach(d1, { id: "code-b", deviceId: "device-000b" });
    const claude = fakeClaude();
    await handleAnalyzePhoto(photoRequest({ "X-Coach-Token": t1, "Idempotency-Key": KEY }), env, { ai: { fetch: claude.fetch }, now });
    await handleAnalyzePhoto(photoRequest({ "X-Coach-Token": t2, "Idempotency-Key": KEY }), env, { ai: { fetch: claude.fetch }, now });
    expect(claude.calls.n).toBe(2);
  });

  it("an invalid key → 400 bad_request", async () => {
    const { d1, env } = makeEnv();
    const token = await addCoach(d1);
    for (const bad of ["short", "has spaces in it", "x".repeat(65), "üñíçødé-key"]) {
      const res = await handleAnalyzePhoto(photoRequest({ "X-Coach-Token": token, "Idempotency-Key": bad }), env, {
        ai: { fetch: fakeClaude().fetch },
        now,
      });
      expect(res.status).toBe(400);
    }
  });

  it("without a key every request is separate (and still recorded for telemetry)", async () => {
    const { d1, env } = makeEnv();
    const token = await addCoach(d1);
    const claude = fakeClaude();
    await handleAnalyzePhoto(photoRequest({ "X-Coach-Token": token }), env, { ai: { fetch: claude.fetch }, now });
    await handleAnalyzePhoto(photoRequest({ "X-Coach-Token": token }), env, { ai: { fetch: claude.fetch }, now });
    expect(claude.calls.n).toBe(2);
    const rows = d1.query("SELECT idem_key, status, input_tokens FROM ai_requests");
    expect(rows).toHaveLength(2);
    for (const row of rows) {
      expect(String(row.idem_key)).toMatch(/^srv_/);
      expect(row.status).toBe("done");
      expect(row.input_tokens).toBe(1800);
    }
    expect(JSON.stringify(rows)).not.toContain("/9j/");
  });
});
