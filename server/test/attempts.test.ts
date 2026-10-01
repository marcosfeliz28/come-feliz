/**
 * N1–N3: durable, owner-checked analyze-photo attempts. Real route, real SQL on SQLite (with fault
 * injection, test/helpers/d1.ts), fake Claude and RevenueCat transports. Every case counts the Claude
 * calls, the balances (pools, daily/global/attempt counters) and the ledger rows.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  abandonAttempt,
  type Attempt,
  completeAttempt,
  failAttempt,
  markCalling,
  reconcileAttempts,
  settleAttempt,
  staleAfterMs,
} from "../src/lib/idempotency";
import { handleAnalyzePhoto } from "../src/routes/analyze";
import { FakeD1, type FaultPhase } from "./helpers/d1";
import {
  allPools,
  auth,
  claudeMessage,
  DAY_MS,
  fakeClaude,
  fakeRevenueCat,
  GOOD_JSON,
  makeEnv,
  NOW,
  photoRequest,
  poolOf,
  seedRcUser,
  subscriber,
  TODAY,
  usageOf,
} from "./helpers/setup";

const now = () => NOW;
const KEY = "5d0c6a57-6f0e-4a55-9d2c-111122223333";
const KEY2 = "5d0c6a57-6f0e-4a55-9d2c-444455556666";
const iso = (ms: number) => new Date(ms).toISOString();
const overloaded = () => fakeClaude({ status: 529, payload: { type: "error", error: { type: "overloaded_error", message: "x" } } });

beforeEach(() => {
  vi.spyOn(console, "log").mockImplementation(() => undefined);
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  vi.spyOn(console, "warn").mockImplementation(() => undefined);
});
afterEach(() => vi.restoreAllMocks());

interface LedgerRow {
  idem_key: string;
  status: string;
  attempt_unit: number;
  daily_unit: number;
  global_unit: number;
  credit_unit: number;
  pool_key: string | null;
  release_pending: number;
  outcome: string | null;
}

function ledger(d1: FakeD1): LedgerRow[] {
  return d1.query(
    `SELECT idem_key, status, attempt_unit, daily_unit, global_unit, credit_unit, pool_key, release_pending, outcome
     FROM ai_requests ORDER BY idem_key`,
  ) as unknown as LedgerRow[];
}

function counters(d1: FakeD1, user = "rc:user-1") {
  return { daily: usageOf(d1, user), global: usageOf(d1, "global"), attempts: usageOf(d1, `attempts:${user}`) };
}

/** Fails matching statements (by SQL fragment) `times` times at `phase`, then lets them through. */
function failOn(d1: FakeD1, fragment: string, phase: FaultPhase, times = Number.POSITIVE_INFINITY) {
  let left = times;
  d1.fault = (sql, p) => {
    if (p !== phase || left <= 0 || !sql.includes(fragment)) return null;
    left--;
    return new Error(`D1 fault on ${fragment}`);
  };
}

/** A Claude transport that blocks every call until `open()`. */
function gatedClaude() {
  const calls = { n: 0 };
  let open!: () => void;
  const gate = new Promise<void>((resolve) => {
    open = resolve;
  });
  const fetch = (async () => {
    calls.n++;
    await gate;
    return new Response(JSON.stringify(claudeMessage(GOOD_JSON)), {
      status: 200,
      headers: { "content-type": "application/json", "request-id": "req_test" },
    });
  }) as unknown as typeof globalThis.fetch;
  return { calls, fetch, open };
}

async function statusCodes(responses: Response[]): Promise<Record<string, number>> {
  const out: Record<string, number> = {};
  for (const res of responses) {
    const body = (await res.json()) as { error?: string };
    const key = `${res.status}${body.error ? ` ${body.error}` : ""}`;
    out[key] = (out[key] ?? 0) + 1;
  }
  return out;
}

describe("atomic reservations with a durable ledger", () => {
  it("20 concurrent requests with 3 credits → exactly 3 results", async () => {
    // Parallel cap lifted: this checks the credit counter alone (the cap has its own tests).
    const { d1, env } = makeEnv({ DAILY_PHOTO_LIMIT: "100", PLUS_INCLUDED_PHOTOS: "3", PARALLEL_PHOTOS_PER_USER: "100" });
    const who = await seedRcUser(d1, { granted: 3, used: 0 });
    // RevenueCat agrees (same pool), so refresh-on-empty finds nothing new.
    const rc = fakeRevenueCat({
      "user-1": subscriber({
        original: "user-1",
        entitlements: ["basic", "plus"],
        plus: [{ date: iso(NOW - 30 * DAY_MS), store: "test", txn: "user-1" }],
      }),
    });
    const claude = fakeClaude({ delayMs: 15 });
    const responses = await Promise.all(
      Array.from({ length: 20 }, () =>
        handleAnalyzePhoto(photoRequest(who), env, { ai: { fetch: claude.fetch }, fetchImpl: rc.fetch, now }),
      ),
    );

    expect(await statusCodes(responses)).toEqual({ "200": 3, "402 no_credits": 17 });
    expect(claude.calls.n).toBe(3);
    expect(poolOf(d1, "test:user-1")).toEqual({ granted: 3, used: 3 });
    expect(counters(d1)).toEqual({ daily: 3, global: 3, attempts: 20 });
    const rows = ledger(d1);
    expect(rows).toHaveLength(20);
    const done = rows.filter((r) => r.status === "done");
    const failed = rows.filter((r) => r.status === "failed");
    expect(done).toHaveLength(3);
    expect(failed).toHaveLength(17);
    for (const r of done) expect(r).toMatchObject({ credit_unit: 1, daily_unit: 1, global_unit: 1, pool_key: "test:user-1" });
    for (const r of failed) {
      expect(r).toMatchObject({ outcome: "no_credits", credit_unit: 0, daily_unit: 3, global_unit: 3, attempt_unit: 1, release_pending: 0 });
    }
    expect(d1.query("SELECT COUNT(*) AS n FROM ai_calls")).toEqual([{ n: 3 }]);
  });

  it("concurrent requests with the same key → one Claude call, one unit of everything", async () => {
    const { d1, env } = makeEnv();
    const who = await seedRcUser(d1, { granted: 10, used: 0 });
    const claude = fakeClaude({ delayMs: 40 });
    const responses = await Promise.all(
      Array.from({ length: 6 }, () =>
        handleAnalyzePhoto(photoRequest({ ...who, "Idempotency-Key": KEY }), env, { ai: { fetch: claude.fetch }, now }),
      ),
    );
    expect(await statusCodes(responses)).toEqual({ "200": 1, "409 in_progress": 5 });
    expect(claude.calls.n).toBe(1);
    expect(poolOf(d1, "test:user-1")).toEqual({ granted: 10, used: 1 });
    expect(counters(d1)).toEqual({ daily: 1, global: 1, attempts: 1 });
    expect(ledger(d1)).toEqual([
      expect.objectContaining({ idem_key: KEY, status: "done", credit_unit: 1, daily_unit: 1, global_unit: 1, attempt_unit: 1 }),
    ]);
  });
});

describe("replay", () => {
  it("success: the same key replays the stored 200 without a second call or charge", async () => {
    const { d1, env } = makeEnv();
    const who = await seedRcUser(d1, { granted: 10, used: 0 });
    const claude = fakeClaude();
    const send = () => handleAnalyzePhoto(photoRequest({ ...who, "Idempotency-Key": KEY }), env, { ai: { fetch: claude.fetch }, now });
    const first = await send();
    const second = await send();
    expect(first.status).toBe(200);
    expect(second.status).toBe(200);
    expect(second.headers.get("Idempotency-Replayed")).toBe("true");
    expect(await second.json()).toEqual(await first.json());
    expect(claude.calls.n).toBe(1);
    expect(poolOf(d1, "test:user-1")!.used).toBe(1);
    expect(counters(d1)).toEqual({ daily: 1, global: 1, attempts: 1 });
  });

  it("error: the same key replays the stored error (status + code) and never calls Claude again", async () => {
    const { d1, env } = makeEnv();
    const who = await seedRcUser(d1, { granted: 10, used: 0 });
    const refusal = fakeClaude({ payload: claudeMessage("", "refusal") });
    const ok = fakeClaude();
    const first = await handleAnalyzePhoto(photoRequest({ ...who, "Idempotency-Key": KEY }), env, { ai: { fetch: refusal.fetch }, now });
    expect(first.status).toBe(502);
    const firstBody = await first.json();
    for (let i = 0; i < 3; i++) {
      const again = await handleAnalyzePhoto(photoRequest({ ...who, "Idempotency-Key": KEY }), env, { ai: { fetch: ok.fetch }, now });
      expect(again.status).toBe(502);
      expect(again.headers.get("Idempotency-Replayed")).toBe("true");
      expect(await again.json()).toEqual(firstBody);
    }
    expect(refusal.calls.n).toBe(1);
    expect(ok.calls.n).toBe(0);
    // Billed failure: credit and daily unit back; global and attempt kept (counted once).
    expect(poolOf(d1, "test:user-1")!.used).toBe(0);
    expect(counters(d1)).toEqual({ daily: 0, global: 1, attempts: 1 });
  });

  it("pre-call rejections are stored too (402 replayed with the same key; a new key is a new analysis)", async () => {
    const { d1, env } = makeEnv();
    const who = await seedRcUser(d1, { granted: 1, used: 1 });
    const rc = fakeRevenueCat({ "user-1": subscriber({ original: "user-1", entitlements: ["plus"], plus: [{ date: iso(NOW - 30 * DAY_MS), store: "test", txn: "user-1" }] }) });
    const claude = fakeClaude();
    const deps = { ai: { fetch: claude.fetch }, fetchImpl: rc.fetch, now };
    const first = await handleAnalyzePhoto(photoRequest({ ...who, "Idempotency-Key": KEY }), env, deps);
    expect(first.status).toBe(402);
    const again = await handleAnalyzePhoto(photoRequest({ ...who, "Idempotency-Key": KEY }), env, deps);
    expect(again.status).toBe(402);
    expect(await again.json()).toMatchObject({ error: "no_credits", remaining: 0 });
    expect(rc.calls).toHaveLength(1); // the replay did not refresh RevenueCat again
    expect(claude.calls.n).toBe(0);
    expect(counters(d1)).toEqual({ daily: 0, global: 0, attempts: 1 });
  });
});

describe("errors after reserving (N1)", () => {
  it("the balance read after a result fails → 200 with creditsRemaining null; the credit is spent exactly once", async () => {
    const { d1, env } = makeEnv();
    const who = await seedRcUser(d1, { granted: 10, used: 0 });
    failOn(d1, "SELECT pool_key, granted, used FROM credit_pools", "before");
    const claude = fakeClaude();
    const res = await handleAnalyzePhoto(photoRequest(who), env, { ai: { fetch: claude.fetch }, now });
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ creditsRemaining: null, remainingToday: 9 });
    expect(claude.calls.n).toBe(1);
    expect(poolOf(d1, "test:user-1")).toEqual({ granted: 10, used: 1 });
    expect(ledger(d1)[0]).toMatchObject({ status: "done", credit_unit: 1 });
  });

  it("a failure after the credit is taken gives it back to its own pool (not another one)", async () => {
    const { d1, env } = makeEnv({ PLUS_INCLUDED_PHOTOS: "0", PACK_PHOTOS: "2" });
    const rc = fakeRevenueCat({
      u: subscriber({
        original: "u",
        entitlements: ["plus"],
        packs: [
          { date: "2026-09-01T00:00:00Z", txn: "old" },
          { date: "2026-09-20T00:00:00Z", txn: "new" },
        ],
      }),
    });
    const claude = fakeClaude();
    const deps = { ai: { fetch: claude.fetch }, fetchImpl: rc.fetch, now };
    expect((await handleAnalyzePhoto(photoRequest(await auth("u")), env, deps)).status).toBe(200); // old: 1 used
    failOn(d1, "SET status = 'calling'", "before", 1);
    await expect(handleAnalyzePhoto(photoRequest({ ...(await auth("u")), "Idempotency-Key": KEY }), env, deps)).rejects.toThrow(
      /D1 fault/,
    );
    expect(claude.calls.n).toBe(1); // never called for the failed attempt
    expect(allPools(d1).map((p) => [p.pool_key, p.used])).toEqual([
      ["app_store:old", 1],
      ["app_store:new", 0],
    ]);
    expect(counters(d1, "rc:u")).toEqual({ daily: 1, global: 1, attempts: 2 });
    expect(ledger(d1).find((r) => r.idem_key === KEY)).toMatchObject({
      status: "failed",
      pool_key: "app_store:old",
      credit_unit: 3,
      daily_unit: 3,
      global_unit: 3,
      release_pending: 0,
      outcome: "internal_error",
    });
    // The same key replays the stored error: no second attempt.
    const again = await handleAnalyzePhoto(photoRequest({ ...(await auth("u")), "Idempotency-Key": KEY }), env, deps);
    expect(again.status).toBe(500);
    expect(claude.calls.n).toBe(1);
  });

  it("the reservation batch commits but its answer is lost → the ledger still releases exactly what was taken", async () => {
    const { d1, env } = makeEnv();
    const who = await seedRcUser(d1, { granted: 10, used: 4 });
    failOn(d1, "SET status = 'reserved'", "after", 1);
    const claude = fakeClaude();
    await expect(handleAnalyzePhoto(photoRequest({ ...who, "Idempotency-Key": KEY }), env, { ai: { fetch: claude.fetch }, now })).rejects.toThrow(
      /D1 fault/,
    );
    expect(claude.calls.n).toBe(0);
    expect(poolOf(d1, "test:user-1")).toEqual({ granted: 10, used: 4 });
    expect(counters(d1)).toEqual({ daily: 0, global: 0, attempts: 1 });
    expect(ledger(d1)[0]).toMatchObject({ status: "failed", credit_unit: 3, daily_unit: 3, global_unit: 3, release_pending: 0 });
  });

  it("a RevenueCat failure during refresh-on-empty ends the attempt without consuming anything", async () => {
    const { d1, env } = makeEnv();
    const who = await seedRcUser(d1, { granted: 5, used: 5 });
    const down = { calls: 0, fetch: (async () => {
      down.calls++;
      return new Response("unavailable", { status: 503 });
    }) as unknown as typeof fetch };
    const claude = fakeClaude();
    const res = await handleAnalyzePhoto(photoRequest({ ...who, "Idempotency-Key": KEY }), env, { ai: { fetch: claude.fetch }, fetchImpl: down.fetch, now });
    expect(res.status).toBe(502);
    expect(await res.json()).toMatchObject({ error: "entitlement_error" });
    expect(down.calls).toBe(1);
    expect(claude.calls.n).toBe(0);
    expect(poolOf(d1, "test:user-1")).toEqual({ granted: 5, used: 5 });
    expect(counters(d1)).toEqual({ daily: 0, global: 0, attempts: 1 });
    // Replayed for the same key without calling RevenueCat again.
    const again = await handleAnalyzePhoto(photoRequest({ ...who, "Idempotency-Key": KEY }), env, { ai: { fetch: claude.fetch }, fetchImpl: down.fetch, now });
    expect(again.status).toBe(502);
    expect(down.calls).toBe(1);
  });

  it("a credit found by the refresh comes from the new pack and goes back to it on failure", async () => {
    const { d1, env } = makeEnv();
    const who = await seedRcUser(d1, { granted: 5, used: 5 }); // cached: no credit left
    const rc = fakeRevenueCat({
      "user-1": subscriber({
        original: "user-1",
        entitlements: ["basic", "plus"],
        plus: [{ date: iso(NOW - 30 * DAY_MS), store: "test", txn: "user-1" }],
        packs: [{ date: "2026-10-01T14:59:00Z", txn: "pack-new" }],
      }),
    });
    const claude = overloaded();
    const res = await handleAnalyzePhoto(photoRequest(who), env, { ai: { fetch: claude.fetch }, fetchImpl: rc.fetch, now });
    expect(res.status).toBe(502);
    expect(claude.calls.n).toBe(1);
    expect(poolOf(d1, "app_store:pack-new")).toEqual({ granted: 100, used: 0 });
    expect(poolOf(d1, "test:user-1")).toEqual({ granted: 5, used: 5 });
    expect(ledger(d1)[0]).toMatchObject({ pool_key: "app_store:pack-new", credit_unit: 3 });
  });
});

describe("storing the result (N2)", () => {
  it("markDone fails once → retried → 200, charged once", async () => {
    const { d1, env } = makeEnv();
    const who = await seedRcUser(d1, { granted: 10, used: 0 });
    failOn(d1, "SET status = 'done'", "before", 1);
    const claude = fakeClaude();
    const res = await handleAnalyzePhoto(photoRequest(who), env, { ai: { fetch: claude.fetch }, now });
    expect(res.status).toBe(200);
    expect(claude.calls.n).toBe(1);
    expect(poolOf(d1, "test:user-1")!.used).toBe(1);
    expect(ledger(d1)[0]).toMatchObject({ status: "done" });
  });

  it("markDone commits but its answer is lost → recognised as stored → 200, charged once", async () => {
    const { d1, env } = makeEnv();
    const who = await seedRcUser(d1, { granted: 10, used: 0 });
    failOn(d1, "SET status = 'done'", "after", 1);
    const claude = fakeClaude();
    const res = await handleAnalyzePhoto(photoRequest(who), env, { ai: { fetch: claude.fetch }, now });
    expect(res.status).toBe(200);
    expect(poolOf(d1, "test:user-1")!.used).toBe(1);
    expect(counters(d1)).toEqual({ daily: 1, global: 1, attempts: 1 });
  });

  it("markDone keeps failing → no success without a stored result; later ambiguous, credit and daily unit back", async () => {
    const { d1, env } = makeEnv();
    const who = await seedRcUser(d1, { granted: 10, used: 0 });
    failOn(d1, "SET status = 'done'", "before");
    const claude = fakeClaude();
    const send = (at: number) =>
      handleAnalyzePhoto(photoRequest({ ...who, "Idempotency-Key": KEY }), env, { ai: { fetch: claude.fetch }, now: () => at });

    const first = await send(NOW);
    expect(first.status).toBe(409);
    expect(await first.json()).toMatchObject({ error: "in_progress" });
    expect(ledger(d1)[0]).toMatchObject({ status: "calling", credit_unit: 1, daily_unit: 1 });
    expect(poolOf(d1, "test:user-1")!.used).toBe(1); // still held: the outcome is unknown
    d1.fault = null;

    expect((await send(NOW + 5_000)).status).toBe(409); // fresh: in progress, not re-run
    const later = await send(NOW + staleAfterMs(env) + 1);
    expect(later.status).toBe(502);
    expect(await later.json()).toMatchObject({ error: "ambiguous" });
    expect(claude.calls.n).toBe(1);
    expect(poolOf(d1, "test:user-1")!.used).toBe(0);
    expect(counters(d1)).toEqual({ daily: 0, global: 1, attempts: 1 });
    expect(ledger(d1)[0]).toMatchObject({ status: "ambiguous", credit_unit: 3, daily_unit: 3, global_unit: 1, release_pending: 0 });
  });
});

describe("stale attempts are never re-run (TTL)", () => {
  it("a stale reserved attempt → 502 ambiguous; everything but the attempt is given back; no call", async () => {
    const { d1, env } = makeEnv();
    const who = await seedRcUser(d1, { granted: 10, used: 0 });
    // The Worker dies between reserving and calling: neither `calling` nor `failed` is ever written.
    d1.fault = (sql, phase) =>
      phase === "before" && (sql.includes("SET status = 'calling'") || sql.includes("SET status = 'failed'")) ? new Error("gone") : null;
    const claude = fakeClaude();
    await expect(handleAnalyzePhoto(photoRequest({ ...who, "Idempotency-Key": KEY }), env, { ai: { fetch: claude.fetch }, now })).rejects.toThrow();
    d1.fault = null;
    expect(ledger(d1)[0]).toMatchObject({ status: "reserved", credit_unit: 1, daily_unit: 1, global_unit: 1 });

    const fresh = await handleAnalyzePhoto(photoRequest({ ...who, "Idempotency-Key": KEY }), env, { ai: { fetch: claude.fetch }, now });
    expect(fresh.status).toBe(409);
    const stale = await handleAnalyzePhoto(photoRequest({ ...who, "Idempotency-Key": KEY }), env, {
      ai: { fetch: claude.fetch },
      now: () => NOW + staleAfterMs(env) + 1,
    });
    expect(stale.status).toBe(502);
    expect(await stale.json()).toMatchObject({ error: "ambiguous" });
    expect(claude.calls.n).toBe(0);
    expect(poolOf(d1, "test:user-1")!.used).toBe(0);
    expect(counters(d1)).toEqual({ daily: 0, global: 0, attempts: 1 }); // never called: global back too
    expect(ledger(d1)[0]).toMatchObject({ status: "failed", outcome: "interrupted", release_pending: 0 });
  });

  it("a lost response (the Worker dies after calling) ends ambiguous; the cron gives back credit and daily unit only", async () => {
    const { d1, env } = makeEnv();
    const who = await seedRcUser(d1, { granted: 10, used: 0 });
    const inner = fakeClaude();
    // From the moment Claude is called, this Worker never writes to D1 again.
    const dying = (async (...args: Parameters<typeof fetch>) => {
      d1.fault = () => new Error("worker gone");
      return inner.fetch(...args);
    }) as typeof fetch;
    await handleAnalyzePhoto(photoRequest({ ...who, "Idempotency-Key": KEY }), env, { ai: { fetch: dying }, now }).catch(() => undefined);
    d1.fault = null;
    expect(inner.calls.n).toBe(1);
    expect(ledger(d1)[0]).toMatchObject({ status: "calling", credit_unit: 1 });
    expect(poolOf(d1, "test:user-1")!.used).toBe(1);

    // Too early: nothing happens.
    expect(await reconcileAttempts(env.DB, NOW + 1000, { staleMs: staleAfterMs(env) })).toEqual({ abandoned: 0, settled: 0, errors: 0 });
    // After the AI timeout + margin: ambiguous, credit + daily unit back, global + attempt kept.
    const later = NOW + staleAfterMs(env) + 1;
    expect(await reconcileAttempts(env.DB, later, { staleMs: staleAfterMs(env) })).toEqual({ abandoned: 1, settled: 1, errors: 0 });
    expect(await reconcileAttempts(env.DB, later + 1, { staleMs: staleAfterMs(env) })).toEqual({ abandoned: 0, settled: 0, errors: 0 });
    expect(poolOf(d1, "test:user-1")!.used).toBe(0);
    expect(counters(d1)).toEqual({ daily: 0, global: 1, attempts: 1 });
    expect(ledger(d1)[0]).toMatchObject({ status: "ambiguous", credit_unit: 3, daily_unit: 3, global_unit: 1, release_pending: 0 });
    expect(d1.query("SELECT outcome, finished_at FROM ai_calls")).toEqual([{ outcome: "lost", finished_at: later }]);

    // The same key answers ambiguous (no second call); a new key is a new analysis.
    const again = await handleAnalyzePhoto(photoRequest({ ...who, "Idempotency-Key": KEY }), env, { ai: { fetch: inner.fetch }, now: () => later });
    expect(again.status).toBe(502);
    expect(await again.json()).toMatchObject({ error: "ambiguous" });
    const fresh = await handleAnalyzePhoto(photoRequest({ ...who, "Idempotency-Key": KEY2 }), env, { ai: { fetch: inner.fetch }, now: () => later });
    expect(fresh.status).toBe(200);
    expect(inner.calls.n).toBe(2);
    expect(poolOf(d1, "test:user-1")!.used).toBe(1);
  });
});

describe("compensation", () => {
  it("a failed compensation leaves release_pending; the cron completes it exactly once", async () => {
    const { d1, env } = makeEnv();
    const who = await seedRcUser(d1, { granted: 10, used: 3 });
    failOn(d1, "UPDATE credit_pools SET used = used - 1", "before");
    const claude = overloaded();
    const res = await handleAnalyzePhoto(photoRequest({ ...who, "Idempotency-Key": KEY }), env, { ai: { fetch: claude.fetch }, now });
    expect(res.status).toBe(502);
    expect(await res.json()).toMatchObject({ error: "ai_error" });
    // Nothing given back yet (the whole compensation batch failed), but it is durably owed.
    expect(poolOf(d1, "test:user-1")!.used).toBe(4);
    expect(counters(d1)).toEqual({ daily: 1, global: 1, attempts: 1 });
    expect(ledger(d1)[0]).toMatchObject({ status: "failed", credit_unit: 2, daily_unit: 2, global_unit: 2, release_pending: 1 });

    // Still failing: the cron counts an error and changes nothing.
    expect(await reconcileAttempts(env.DB, NOW + 60_000, { staleMs: staleAfterMs(env) })).toEqual({ abandoned: 0, settled: 0, errors: 1 });
    expect(poolOf(d1, "test:user-1")!.used).toBe(4);

    d1.fault = null;
    expect(await reconcileAttempts(env.DB, NOW + 120_000, { staleMs: staleAfterMs(env) })).toEqual({ abandoned: 0, settled: 1, errors: 0 });
    expect(await reconcileAttempts(env.DB, NOW + 180_000, { staleMs: staleAfterMs(env) })).toEqual({ abandoned: 0, settled: 0, errors: 0 });
    expect(poolOf(d1, "test:user-1")!.used).toBe(3);
    expect(counters(d1)).toEqual({ daily: 0, global: 0, attempts: 1 }); // non-billable: global back too
    expect(ledger(d1)[0]).toMatchObject({ credit_unit: 3, daily_unit: 3, global_unit: 3, release_pending: 0 });
    // Meanwhile and afterwards, the same key replays the stored error.
    expect((await handleAnalyzePhoto(photoRequest({ ...who, "Idempotency-Key": KEY }), env, { ai: { fetch: claude.fetch }, now })).status).toBe(502);
    expect(claude.calls.n).toBe(1);
  });

  it("the compensation goes to the day and pool recorded in the row, even after midnight", async () => {
    const { d1, env } = makeEnv();
    const who = await seedRcUser(d1, { granted: 10, used: 0 });
    const gate = gatedClaude();
    const pending = handleAnalyzePhoto(photoRequest({ ...who, "Idempotency-Key": KEY }), env, { ai: { fetch: gate.fetch }, now });
    await vi.waitFor(() => expect(gate.calls.n).toBe(1));
    // Reconciled the next day: the release goes to the original day's counters.
    const nextDay = NOW + DAY_MS;
    expect((await reconcileAttempts(env.DB, nextDay, { staleMs: staleAfterMs(env) })).abandoned).toBe(1);
    gate.open();
    expect((await pending).status).toBe(502);
    expect(usageOf(d1, "rc:user-1", TODAY)).toBe(0);
    expect(d1.query("SELECT COUNT(*) AS n FROM usage WHERE day <> ?", TODAY)).toEqual([{ n: 0 }]);
    expect(poolOf(d1, "test:user-1")!.used).toBe(0);
  });
});

describe("owner / generation token", () => {
  it("an old and a new attempt at the same time: the old one can neither complete nor release the new one", async () => {
    const { d1, env } = makeEnv({ PLUS_INCLUDED_PHOTOS: "1" });
    const who = await seedRcUser(d1, { granted: 1, used: 0 }); // exactly one credit
    const slow = gatedClaude();
    const oldRequest = handleAnalyzePhoto(photoRequest({ ...who, "Idempotency-Key": KEY }), env, { ai: { fetch: slow.fetch }, now });
    await vi.waitFor(() => expect(slow.calls.n).toBe(1));
    expect(poolOf(d1, "test:user-1")!.used).toBe(1);

    // The old attempt goes stale; the cron ends it and gives its credit back.
    const later = NOW + staleAfterMs(env) + 1;
    await reconcileAttempts(env.DB, later, { staleMs: staleAfterMs(env) });
    expect(poolOf(d1, "test:user-1")!.used).toBe(0);

    // A new attempt (new key) takes that same credit and succeeds.
    const fast = fakeClaude();
    const newRequest = await handleAnalyzePhoto(photoRequest({ ...who, "Idempotency-Key": KEY2 }), env, { ai: { fetch: fast.fetch }, now: () => later });
    expect(newRequest.status).toBe(200);
    expect(poolOf(d1, "test:user-1")!.used).toBe(1);

    // Now the old Worker gets its answer: it may not store it, deliver it or release anything.
    slow.open();
    const oldResponse = await oldRequest;
    expect(oldResponse.status).toBe(502);
    expect(await oldResponse.json()).toMatchObject({ error: "ambiguous" });
    expect(poolOf(d1, "test:user-1")).toEqual({ granted: 1, used: 1 }); // the new attempt's credit is intact
    expect(counters(d1)).toEqual({ daily: 1, global: 2, attempts: 2 });
    expect(ledger(d1).map((r) => [r.idem_key, r.status, r.credit_unit])).toEqual([
      [KEY, "ambiguous", 3],
      [KEY2, "done", 1],
    ]);
    expect(slow.calls.n + fast.calls.n).toBe(2);
  });

  it("every transition checks the attempt id", async () => {
    const { d1, env } = makeEnv();
    const who = await seedRcUser(d1, { granted: 10, used: 0 });
    const gate = gatedClaude();
    const pending = handleAnalyzePhoto(photoRequest({ ...who, "Idempotency-Key": KEY }), env, { ai: { fetch: gate.fetch }, now });
    await vi.waitFor(() => expect(gate.calls.n).toBe(1));
    const row = d1.query("SELECT attempt_id, updated_at FROM ai_requests")[0]!;
    const impostor: Attempt = { usageKey: "rc:user-1", idemKey: KEY, attemptId: "not-the-owner" };
    const call = { model: "claude-opus-5-5", outcome: "ok", stopReason: "end_turn", inputTokens: 1, outputTokens: 1 };
    const error = { status: 502, body: { error: "ai_error" } };

    expect(await markCalling(env.DB, impostor, "m", NOW)).toBe(false);
    expect(await completeAttempt(env.DB, impostor, { items: [] }, call, NOW)).toBe(false);
    expect(await failAttempt(env.DB, impostor, { error, outcome: "x", releaseGlobal: true }, NOW)).toBe(false);
    expect(await abandonAttempt(env.DB, impostor, "calling", row.updated_at as number, NOW)).toBe(false);
    expect(await settleAttempt(env.DB, impostor, NOW)).toBe(false);
    expect(ledger(d1)[0]).toMatchObject({ status: "calling", credit_unit: 1, daily_unit: 1, release_pending: 0 });
    expect(poolOf(d1, "test:user-1")!.used).toBe(1);

    gate.open();
    expect((await pending).status).toBe(200);
    // The real owner, now done, cannot be failed or settled either.
    const owner: Attempt = { ...impostor, attemptId: row.attempt_id as string };
    expect(await failAttempt(env.DB, owner, { error, outcome: "x", releaseGlobal: true }, NOW)).toBe(false);
    expect(await settleAttempt(env.DB, owner, NOW)).toBe(false);
    expect(poolOf(d1, "test:user-1")!.used).toBe(1);
  });
});

describe("per-call telemetry (ai_calls)", () => {
  it("one row per external call with model, outcome, stop reason, tokens, estimated cost and times", async () => {
    const { d1, env } = makeEnv();
    const who = await seedRcUser(d1, { granted: 10, used: 0 });
    await handleAnalyzePhoto(photoRequest({ ...who, "Idempotency-Key": KEY }), env, { ai: { fetch: fakeClaude().fetch }, now });
    const truncated = fakeClaude({ payload: claudeMessage('{"items":[', "max_tokens", { usage: { input_tokens: 1700, output_tokens: 2000 } }) });
    await handleAnalyzePhoto(photoRequest({ ...who, "Idempotency-Key": KEY2 }), env, { ai: { fetch: truncated.fetch }, now });
    await handleAnalyzePhoto(photoRequest({ ...who, "Idempotency-Key": KEY2 }), env, { ai: { fetch: truncated.fetch }, now }); // replay: no row
    expect(truncated.calls.n).toBe(1);

    const rows = d1.query(
      "SELECT model, outcome, stop_reason, input_tokens, output_tokens, cost_micro_usd, started_at, finished_at FROM ai_calls ORDER BY outcome",
    );
    expect(rows).toEqual([
      // 1700 × $4 + 2000 × $20 per MTok = 6800 + 40000 micro-USD
      { model: "claude-opus-5-5", outcome: "ai_error:max_tokens", stop_reason: "max_tokens", input_tokens: 1700, output_tokens: 2000, cost_micro_usd: 46800, started_at: NOW, finished_at: NOW },
      // 1800 × $4 + 950 × $20 per MTok = 7200 + 19000 micro-USD
      { model: "claude-opus-5-5", outcome: "ok", stop_reason: "end_turn", input_tokens: 1800, output_tokens: 950, cost_micro_usd: 26200, started_at: NOW, finished_at: NOW },
    ]);
    const columns = d1.query("SELECT name FROM pragma_table_info('ai_calls')").map((r) => r.name);
    for (const forbidden of ["usage_key", "pool_key", "app_user_id", "image", "prompt"]) expect(columns).not.toContain(forbidden);
  });

  it("logs never contain pool keys, app user ids, transaction ids or the image", async () => {
    const lines: unknown[] = [];
    for (const level of ["log", "error", "warn"] as const) {
      vi.spyOn(console, level).mockImplementation((...args: unknown[]) => {
        lines.push(args);
      });
    }
    const { d1, env } = makeEnv({ PLUS_INCLUDED_PHOTOS: "0", PACK_PHOTOS: "1" });
    const rc = fakeRevenueCat({
      "secret-user-id": subscriber({ original: "secret-original-id", entitlements: ["plus"], packs: [{ date: "2026-09-01T00:00:00Z", txn: "SECRET-TXN-1" }] }),
    });
    const deps = { fetchImpl: rc.fetch, now };
    await handleAnalyzePhoto(photoRequest(await auth("secret-user-id")), env, { ...deps, ai: { fetch: fakeClaude().fetch } });
    await handleAnalyzePhoto(photoRequest(await auth("secret-user-id")), env, { ...deps, ai: { fetch: overloaded().fetch } });
    await handleAnalyzePhoto(photoRequest(await auth("secret-user-id")), env, { ...deps, ai: { fetch: fakeClaude().fetch } }); // 402
    expect(allPools(d1)).toHaveLength(1);
    const text = JSON.stringify(lines);
    expect(lines.length).toBeGreaterThan(0);
    for (const secret of ["secret-user-id", "secret-original-id", "SECRET-TXN-1", "app_store:", "/9j/4AAQ", "sk-ant", "sk_rc"]) {
      expect(text).not.toContain(secret);
    }
  });
});

describe("migration 0006 from 0005", () => {
  it("keeps existing rows (replayable), accepts writes from the previous Worker version, and adds the new tables", async () => {
    const d1 = new FakeD1({ upTo: "0005_sessions.sql" });
    d1.execSql(
      `INSERT INTO ai_requests (usage_key, idem_key, status, response, model, input_tokens, output_tokens, created_at, updated_at, pool_key, outcome)
       VALUES ('rc:u', 'legacy-done-01', 'done', '{"items":[],"notes":"ok"}', 'claude-opus-5-5', 10, 20, ?, ?, 'app_store:t1', 'ok'),
              ('rc:u', 'legacy-fail-01', 'failed', NULL, NULL, NULL, NULL, ?, ?, NULL, 'ai_error:timeout'),
              ('rc:u', 'legacy-pend-01', 'pending', NULL, NULL, NULL, NULL, ?, ?, NULL, NULL)`,
      NOW, NOW, NOW, NOW, NOW, NOW,
    );
    d1.execSql("INSERT INTO credit_pools (pool_key, product_id, granted, used, purchased_at, updated_at) VALUES ('app_store:t1', 'comefeliz_plus', 150, 7, 0, 0)");
    d1.migrate("0006_attempts.sql");

    const rows = d1.query("SELECT idem_key, status, attempt_id, credit_unit, pool_key, release_pending, response FROM ai_requests ORDER BY idem_key");
    expect(rows.map((r) => [r.idem_key, r.status, r.credit_unit, r.pool_key, r.release_pending])).toEqual([
      ["legacy-done-01", "done", 1, "app_store:t1", 0],
      ["legacy-fail-01", "failed", 0, null, 0],
      ["legacy-pend-01", "pending", 0, null, 0],
    ]);
    for (const r of rows) expect(r.attempt_id).toMatch(/^[0-9a-f]{32}$/);
    expect(d1.query("SELECT used FROM credit_pools")).toEqual([{ used: 7 }]); // balances untouched
    // The previous Worker's statements still work during the deploy window.
    d1.execSql("INSERT INTO ai_requests (usage_key, idem_key, status, created_at, updated_at) VALUES ('rc:u', 'old-worker-01', 'pending', 1, 1)");
    d1.execSql("UPDATE ai_requests SET status = 'done', response = '{}', pool_key = NULL WHERE idem_key = 'old-worker-01'");
    for (const table of ["ai_calls", "revenuecat_events"]) {
      expect(d1.query("SELECT name FROM sqlite_master WHERE type = 'table' AND name = ?", table)).toHaveLength(1);
    }
  });
});
