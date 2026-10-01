/** Idempotency-Key handling for POST /v1/analyze-photo (real SQL on SQLite, fake Claude). */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { staleAfterMs } from "../src/lib/idempotency";
import { handleAnalyzePhoto } from "../src/routes/analyze";
import { seedRcUser, fakeClaude, makeEnv, NOW, photoRequest, TODAY, usageOf, VALID_BODY } from "./helpers/setup";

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
    const who = await seedRcUser(d1);
    const claude = fakeClaude();
    const send = () =>
      handleAnalyzePhoto(photoRequest({ ...who, "Idempotency-Key": KEY }), env, {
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
    expect(usageOf(d1, "rc:user-1")).toBe(1);
  });

  it("the same key with another photo or language is refused, never answered with the first result", async () => {
    const { d1, env } = makeEnv();
    const who = await seedRcUser(d1);
    const claude = fakeClaude();
    const send = (body: unknown) =>
      handleAnalyzePhoto(photoRequest({ ...who, "Idempotency-Key": KEY }, body), env, { ai: { fetch: claude.fetch }, now });

    expect((await send(VALID_BODY)).status).toBe(200);
    for (const other of [{ ...VALID_BODY, image: "/9j/4AAQSkZJRgABAQAAAQABAAE/" }, { ...VALID_BODY, locale: "en" }]) {
      const res = await send(other);
      expect(res.status).toBe(422);
      expect(await res.json()).toMatchObject({ error: "idempotency_key_reused" });
    }
    // The original photo with its key still replays, and nothing else was billed or counted.
    expect((await send(VALID_BODY)).status).toBe(200);
    expect(claude.calls.n).toBe(1);
    expect(usageOf(d1, "rc:user-1")).toBe(1);
  });

  it("rows from before request hashes keep replaying as before", async () => {
    const { d1, env } = makeEnv();
    const who = await seedRcUser(d1);
    const claude = fakeClaude();
    const send = () =>
      handleAnalyzePhoto(photoRequest({ ...who, "Idempotency-Key": KEY }), env, { ai: { fetch: claude.fetch }, now });
    expect((await send()).status).toBe(200);
    d1.execSql("UPDATE ai_requests SET request_hash = NULL");
    expect((await send()).status).toBe(200);
    expect(claude.calls.n).toBe(1);
  });

  it("replay recomputes remainingToday from the current counter", async () => {
    const { d1, env } = makeEnv();
    const who = await seedRcUser(d1);
    const claude = fakeClaude();
    const opts = { ai: { fetch: claude.fetch }, now };
    await handleAnalyzePhoto(photoRequest({ ...who, "Idempotency-Key": KEY }), env, opts);
    await handleAnalyzePhoto(photoRequest(who), env, opts); // another photo
    const replay = await handleAnalyzePhoto(photoRequest({ ...who, "Idempotency-Key": KEY }), env, opts);
    expect(((await replay.json()) as { remainingToday: number }).remainingToday).toBe(8);
    expect(claude.calls.n).toBe(2);
  });

  it("concurrent requests with the same key → one AI call, the others get 409 in_progress", async () => {
    const { d1, env } = makeEnv();
    const who = await seedRcUser(d1);
    const claude = fakeClaude({ delayMs: 50 });
    const responses = await Promise.all(
      Array.from({ length: 5 }, () =>
        handleAnalyzePhoto(photoRequest({ ...who, "Idempotency-Key": KEY }), env, {
          ai: { fetch: claude.fetch },
          now,
        }),
      ),
    );
    expect(claude.calls.n).toBe(1);
    const codes = await Promise.all(responses.map(async (r) => `${r.status} ${((await r.json()) as { error?: string }).error ?? ""}`.trim()));
    expect(codes.sort()).toEqual(["200", "409 in_progress", "409 in_progress", "409 in_progress", "409 in_progress"]);
    expect(usageOf(d1, "rc:user-1")).toBe(1);
  });

  it("a failed request is not run again: the same key replays the stored error", async () => {
    const { d1, env } = makeEnv();
    const who = await seedRcUser(d1);
    const failing = fakeClaude({ status: 529, payload: { type: "error", error: { type: "overloaded_error", message: "x" } } });
    const ok = fakeClaude();
    const req = () => photoRequest({ ...who, "Idempotency-Key": KEY });
    const first = await handleAnalyzePhoto(req(), env, { ai: { fetch: failing.fetch }, now });
    expect(first.status).toBe(502);
    expect(d1.query("SELECT status FROM ai_requests")[0]).toEqual({ status: "failed" });
    const again = await handleAnalyzePhoto(req(), env, { ai: { fetch: ok.fetch }, now });
    expect(again.status).toBe(502);
    expect(again.headers.get("Idempotency-Replayed")).toBe("true");
    expect(await again.json()).toEqual(await first.json());
    expect(ok.calls.n).toBe(0);
    expect(failing.calls.n).toBe(1);
    // A new key is a new analysis.
    expect((await handleAnalyzePhoto(photoRequest(who), env, { ai: { fetch: ok.fetch }, now })).status).toBe(200);
    expect(ok.calls.n).toBe(1);
  });

  it("a stale pending request is not run again: 502 ambiguous, nothing reserved", async () => {
    const { d1, env } = makeEnv();
    const who = await seedRcUser(d1);
    const stale = NOW - staleAfterMs(env) - 1000;
    d1.execSql(
      "INSERT INTO ai_requests (usage_key, idem_key, status, created_at, updated_at) VALUES ('rc:user-1', ?, 'pending', ?, ?)",
      KEY,
      stale,
      stale,
    );
    const claude = fakeClaude();
    const res = await handleAnalyzePhoto(photoRequest({ ...who, "Idempotency-Key": KEY }), env, {
      ai: { fetch: claude.fetch },
      now,
    });
    expect(res.status).toBe(502);
    expect(await res.json()).toMatchObject({ error: "ambiguous" });
    expect(claude.calls.n).toBe(0);
    expect(usageOf(d1, "rc:user-1")).toBe(0);
    expect(d1.query("SELECT status, outcome FROM ai_requests")).toEqual([{ status: "failed", outcome: "interrupted" }]);
  });

  it("a recent pending request → 409 in_progress without reserving quota", async () => {
    const { d1, env } = makeEnv();
    const who = await seedRcUser(d1);
    d1.execSql(
      "INSERT INTO ai_requests (usage_key, idem_key, status, created_at, updated_at) VALUES ('rc:user-1', ?, 'pending', ?, ?)",
      KEY,
      NOW - 10_000,
      NOW - 10_000,
    );
    const claude = fakeClaude();
    const res = await handleAnalyzePhoto(photoRequest({ ...who, "Idempotency-Key": KEY }), env, {
      ai: { fetch: claude.fetch },
      now,
    });
    expect(res.status).toBe(409);
    expect(claude.calls.n).toBe(0);
    expect(usageOf(d1, "rc:user-1")).toBe(0);
    expect(usageOf(d1, `attempts:rc:user-1`, TODAY)).toBe(0);
  });

  it("keys are scoped per user", async () => {
    const { d1, env } = makeEnv();
    const u1 = await seedRcUser(d1, { id: "user-a" });
    const u2 = await seedRcUser(d1, { id: "user-b" });
    const claude = fakeClaude();
    await handleAnalyzePhoto(photoRequest({ ...u1, "Idempotency-Key": KEY }), env, { ai: { fetch: claude.fetch }, now });
    await handleAnalyzePhoto(photoRequest({ ...u2, "Idempotency-Key": KEY }), env, { ai: { fetch: claude.fetch }, now });
    expect(claude.calls.n).toBe(2);
  });

  it("an invalid key → 400 bad_request", async () => {
    const { d1, env } = makeEnv();
    const who = await seedRcUser(d1);
    for (const bad of ["short", "has spaces in it", "x".repeat(65), "üñíçødé-key"]) {
      const res = await handleAnalyzePhoto(photoRequest({ ...who, "Idempotency-Key": bad }), env, {
        ai: { fetch: fakeClaude().fetch },
        now,
      });
      expect(res.status).toBe(400);
    }
  });

  it("without a key → 400 idempotency_key_required, before reading the body or reserving anything", async () => {
    const { d1, env } = makeEnv();
    const who = await seedRcUser(d1);
    const claude = fakeClaude();
    for (const key of [undefined, "", "   "]) {
      const request = new Request("https://worker.test/v1/analyze-photo", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...who, ...(key === undefined ? {} : { "Idempotency-Key": key }) },
        body: "not even json",
      });
      const res = await handleAnalyzePhoto(request, env, { ai: { fetch: claude.fetch }, now });
      expect(res.status).toBe(400);
      expect(await res.json()).toMatchObject({ error: "idempotency_key_required" });
    }
    expect(claude.calls.n).toBe(0);
    expect(d1.query("SELECT * FROM ai_requests")).toEqual([]);
    expect(usageOf(d1, "attempts:rc:user-1")).toBe(0);
  });

  it("X-Idempotency-Key works the same way", async () => {
    const { d1, env } = makeEnv();
    const who = await seedRcUser(d1);
    const claude = fakeClaude();
    const send = () => handleAnalyzePhoto(photoRequest({ ...who, "X-Idempotency-Key": KEY }), env, { ai: { fetch: claude.fetch }, now });
    expect((await send()).status).toBe(200);
    expect((await send()).status).toBe(200);
    expect(claude.calls.n).toBe(1);
    expect(d1.query("SELECT idem_key, status, input_tokens FROM ai_requests")).toEqual([
      { idem_key: KEY, status: "done", input_tokens: 1800 },
    ]);
    const bad = await handleAnalyzePhoto(photoRequest({ ...who, "X-Idempotency-Key": "short" }), env, { ai: { fetch: claude.fetch }, now });
    expect(await bad.json()).toMatchObject({ error: "bad_request" });
  });
});
