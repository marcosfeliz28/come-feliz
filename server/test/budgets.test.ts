/**
 * Audit points D-2 and D-3: a separate budget for store sandbox purchases (testers, App Review), and
 * per-user gates on billed failures and on photos in progress, on top of the global daily cap.
 * Real route and SQL on SQLite; fake Claude and RevenueCat transports (no real API is called).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  DEFAULT_FAILED_PHOTOS_PER_USER,
  DEFAULT_PARALLEL_PHOTOS_PER_USER,
  DEFAULT_SANDBOX_DAILY_LIMIT,
  DEFAULT_SANDBOX_USER_DAILY_LIMIT,
  failedPhotosPerUser,
  parallelPhotosPerUser,
  sandboxDailyPhotoLimit,
  sandboxUserDailyPhotoLimit,
} from "../src/env";
import { computeAccess, parseCreditPurchases, spendablePools } from "../src/lib/credits";
import { abandonAttempt, claimRequest, markCalling, reserveUnits, staleAfterMs } from "../src/lib/idempotency";
import { handleAnalyzePhoto } from "../src/routes/analyze";
import { handleCredits } from "../src/routes/credits";
import { FakeD1 } from "./helpers/d1";
import {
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
const iso = (ms: number) => new Date(ms).toISOString();

beforeEach(() => {
  vi.spyOn(console, "log").mockImplementation(() => undefined);
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  vi.spyOn(console, "warn").mockImplementation(() => undefined);
});
afterEach(() => vi.restoreAllMocks());

/** A tester / App Review account: Plus bought in the store's sandbox. */
const SANDBOX_PLUS = subscriber({
  original: "tester",
  entitlements: ["basic", "plus"],
  plus: [{ date: "2026-09-01T00:00:00Z", txn: "sbx-plus", sandbox: true }],
});
/** A real customer: Plus bought in production. */
const REAL_PLUS = subscriber({
  original: "real",
  entitlements: ["basic", "plus"],
  plus: [{ date: "2026-09-01T00:00:00Z", txn: "real-plus" }],
});

function creditsRequest(headers: Record<string, string>): Request {
  return new Request("https://worker.test/v1/credits", {
    method: "POST",
    headers: { "Content-Type": "application/json", "CF-Connecting-IP": "203.0.113.10", "cf-ray": "test-ray", ...headers },
    body: "{}",
  });
}

async function analyze(user: string, env: ReturnType<typeof makeEnv>["env"], claude: { fetch: typeof fetch }, rc = fakeRevenueCat({ tester: SANDBOX_PLUS, real: REAL_PLUS })) {
  return handleAnalyzePhoto(photoRequest(await auth(user)), env, { ai: { fetch: claude.fetch }, fetchImpl: rc.fetch, now });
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

describe("D-2: sandbox purchases run on their own budget", () => {
  it("pools carry the sandbox mark; a user whose pools are all sandbox runs on the sandbox budget", () => {
    const purchases = parseCreditPurchases(
      (SANDBOX_PLUS as { subscriber: Record<string, unknown> }).subscriber,
    );
    expect(purchases.included[0]).toMatchObject({ key: "app_store:sbx-plus", sandbox: true });
    const access = computeAccess("plus", purchases, { plusIncludedPhotos: 150, packPhotos: 100, coachMonthPhotos: 60, coachMonthDays: 30 }, NOW, "x");
    expect(access.pools).toEqual([expect.objectContaining({ key: "app_store:sbx-plus", sandbox: true })]);
    expect(spendablePools(access.pools)).toMatchObject({ budget: "sandbox" });
    expect(spendablePools([])).toEqual({ budget: "production", pools: [] });
  });

  it("a sandbox photo counts on global:sandbox, never on the production counter, and its rows say so", async () => {
    const { d1, env } = makeEnv();
    const res = await analyze("tester", env, fakeClaude());
    expect(res.status).toBe(200);
    expect(usageOf(d1, "global:sandbox")).toBe(1);
    expect(usageOf(d1, "global")).toBe(0);
    expect(d1.query("SELECT budget FROM ai_requests")).toEqual([{ budget: "sandbox" }]);
    expect(d1.query("SELECT budget FROM ai_calls")).toEqual([{ budget: "sandbox" }]);
    expect(poolOf(d1, "app_store:sbx-plus")).toEqual({ granted: 150, used: 1 });
    // From the cache too (the pools' sandbox mark is cached).
    expect((await analyze("tester", env, fakeClaude())).status).toBe(200);
    expect(usageOf(d1, "global:sandbox")).toBe(2);
    expect(usageOf(d1, "global")).toBe(0);
  });

  it("the sandbox budget running out never touches real customers, and the production cap never blocks testers", async () => {
    const { d1, env } = makeEnv({ SANDBOX_DAILY_PHOTO_LIMIT: "2", GLOBAL_DAILY_PHOTO_LIMIT: "1" });
    const claude = fakeClaude();
    expect((await analyze("tester", env, claude)).status).toBe(200);
    expect((await analyze("tester", env, claude)).status).toBe(200);
    const third = await analyze("tester", env, claude);
    expect(third.status).toBe(503);
    expect(await third.json()).toMatchObject({ error: "service_busy" });
    // The real customer still has the whole production budget (1 here).
    expect((await analyze("real", env, claude)).status).toBe(200);
    expect(usageOf(d1, "global")).toBe(1);
    expect(usageOf(d1, "global:sandbox")).toBe(2);
    // Production now full: the next real photo is refused; the refused tester's credit and daily unit are back.
    expect((await analyze("real", env, claude)).status).toBe(503);
    expect(claude.calls.n).toBe(3);
    expect(poolOf(d1, "app_store:sbx-plus")).toEqual({ granted: 150, used: 2 });
    expect(usageOf(d1, "rc:tester")).toBe(2);
  });

  it("one sandbox user gets SANDBOX_USER_DAILY_PHOTO_LIMIT photos a day", async () => {
    const { env } = makeEnv({ SANDBOX_USER_DAILY_PHOTO_LIMIT: "2" });
    const claude = fakeClaude();
    expect((await analyze("tester", env, claude)).status).toBe(200);
    expect((await analyze("tester", env, claude)).status).toBe(200);
    const res = await analyze("tester", env, claude);
    expect(res.status).toBe(429);
    expect(await res.json()).toMatchObject({ error: "daily_limit", limit: 2 });
  });

  it("SANDBOX_DAILY_PHOTO_LIMIT=0 turns sandbox photos off without spending anything", async () => {
    const { d1, env } = makeEnv({ SANDBOX_DAILY_PHOTO_LIMIT: "0" });
    const claude = fakeClaude();
    expect((await analyze("tester", env, claude)).status).toBe(503);
    expect(claude.calls.n).toBe(0);
    expect(poolOf(d1, "app_store:sbx-plus")).toEqual({ granted: 150, used: 0 });
    expect((await analyze("real", env, claude)).status).toBe(200);
  });

  it("a release goes back to the sandbox counter it came from", async () => {
    const { d1, env } = makeEnv();
    const overloaded = fakeClaude({ status: 529, payload: { type: "error", error: { type: "overloaded_error", message: "x" } } });
    expect((await analyze("tester", env, overloaded)).status).toBe(502);
    expect(usageOf(d1, "global:sandbox")).toBe(0);
    expect(usageOf(d1, "global")).toBe(0);
    expect(poolOf(d1, "app_store:sbx-plus")!.used).toBe(0);
  });

  it("a real customer with a stray sandbox purchase stays on production and never spends the sandbox credits", async () => {
    const { d1, env } = makeEnv();
    const rc = fakeRevenueCat({
      mixed: subscriber({
        original: "mixed",
        entitlements: ["basic", "plus"],
        // A TestFlight Plus before the real one, and a sandbox pack.
        plus: [
          { date: "2026-08-01T00:00:00Z", txn: "sbx-plus", sandbox: true },
          { date: "2026-09-01T00:00:00Z", txn: "real-plus" },
        ],
        packs: [{ date: "2026-09-05T00:00:00Z", txn: "sbx-pack", sandbox: true }],
      }),
    });
    const credits = await handleCredits(creditsRequest(await auth("mixed")), env, { fetchImpl: rc.fetch, now });
    expect(await credits.json()).toMatchObject({ sandbox: false, credits: { granted: 150, remaining: 150 } });
    const res = await handleAnalyzePhoto(photoRequest(await auth("mixed")), env, { ai: { fetch: fakeClaude().fetch }, fetchImpl: rc.fetch, now });
    expect(res.status).toBe(200);
    expect(poolOf(d1, "app_store:real-plus")).toEqual({ granted: 150, used: 1 });
    expect(poolOf(d1, "app_store:sbx-pack")).toEqual({ granted: 100, used: 0 });
    expect(usageOf(d1, "global")).toBe(1);
    expect(usageOf(d1, "global:sandbox")).toBe(0);
  });

  it("/v1/credits tells the app when it runs on the sandbox budget", async () => {
    const { env } = makeEnv();
    const rc = fakeRevenueCat({ tester: SANDBOX_PLUS });
    const res = await handleCredits(creditsRequest(await auth("tester")), env, { fetchImpl: rc.fetch, now });
    expect(await res.json()).toMatchObject({ tier: "plus", sandbox: true, credits: { granted: 150, remaining: 150 } });
  });

  it("defaults and bounds of the sandbox limits", () => {
    const { env } = makeEnv();
    expect(sandboxDailyPhotoLimit(env)).toBe(DEFAULT_SANDBOX_DAILY_LIMIT);
    expect(sandboxUserDailyPhotoLimit(env)).toBe(DEFAULT_SANDBOX_USER_DAILY_LIMIT); // DAILY_PHOTO_LIMIT is 10 here
    expect(sandboxDailyPhotoLimit({ SANDBOX_DAILY_PHOTO_LIMIT: "x" })).toBe(DEFAULT_SANDBOX_DAILY_LIMIT);
    expect(sandboxDailyPhotoLimit({ SANDBOX_DAILY_PHOTO_LIMIT: "-5" })).toBe(0);
    expect(sandboxUserDailyPhotoLimit({ ...env, DAILY_PHOTO_LIMIT: "3", SANDBOX_USER_DAILY_PHOTO_LIMIT: "50" })).toBe(3);
  });
});

describe("D-3: per-user gates on billed failures and on photos in progress", () => {
  const cutOff = () => fakeClaude({ payload: claudeMessage('{"items":[', "max_tokens") });

  it("each billed failure gives the credit back but keeps the attempt, its mark and the call's cost; at the limit no new call starts", async () => {
    const { d1, env } = makeEnv({ FAILED_PHOTOS_PER_USER_PER_DAY: "2" });
    const who = await seedRcUser(d1, { granted: 10, used: 0 });
    const claude = cutOff();
    for (let i = 0; i < 2; i++) {
      const res = await handleAnalyzePhoto(photoRequest(who), env, { ai: { fetch: claude.fetch }, now });
      expect(res.status).toBe(502);
      expect(await res.json()).toMatchObject({ error: "ai_error" });
    }
    // Credits and the daily unit are back...
    expect(poolOf(d1, "test:user-1")).toEqual({ granted: 10, used: 0 });
    expect(usageOf(d1, "rc:user-1")).toBe(0);
    // ...but the attempts, the failure marks, the global unit and the cost rows stay.
    expect(usageOf(d1, "attempts:rc:user-1")).toBe(2);
    expect(usageOf(d1, "global")).toBe(2);
    expect(d1.query("SELECT status, attempt_unit, credit_unit, billed_failure, outcome FROM ai_requests")).toEqual([
      { status: "failed", attempt_unit: 1, credit_unit: 3, billed_failure: 1, outcome: "ai_error:max_tokens" },
      { status: "failed", attempt_unit: 1, credit_unit: 3, billed_failure: 1, outcome: "ai_error:max_tokens" },
    ]);
    const calls = d1.query("SELECT outcome, cost_micro_usd FROM ai_calls");
    expect(calls).toHaveLength(2);
    for (const call of calls) expect(call).toMatchObject({ outcome: "ai_error:max_tokens", cost_micro_usd: 26200 });

    const blocked = await handleAnalyzePhoto(photoRequest(who), env, { ai: { fetch: claude.fetch }, now });
    expect(blocked.status).toBe(429);
    expect(await blocked.json()).toMatchObject({ error: "too_many_failures" });
    expect(claude.calls.n).toBe(2);
    expect(poolOf(d1, "test:user-1")!.used).toBe(0);

    // Another user is not affected, and the gate opens again the next day.
    const other = await seedRcUser(d1, { id: "user-2", granted: 10, used: 0 });
    expect((await handleAnalyzePhoto(photoRequest(other), env, { ai: { fetch: fakeClaude().fetch }, now })).status).toBe(200);
    d1.execSql("UPDATE entitlement_cache SET expires_at = ?", NOW + 3 * DAY_MS);
    const tomorrow = await handleAnalyzePhoto(photoRequest(who), env, { ai: { fetch: fakeClaude().fetch }, now: () => NOW + DAY_MS });
    expect(tomorrow.status).toBe(200);
  });

  it("invalid answers and timeouts count as billed failures; not-billed errors (overloaded) don't", async () => {
    const { d1, env } = makeEnv({ FAILED_PHOTOS_PER_USER_PER_DAY: "2" });
    const who = await seedRcUser(d1, { granted: 10, used: 0 });
    const overloaded = fakeClaude({ status: 529, payload: { type: "error", error: { type: "overloaded_error", message: "x" } } });
    for (let i = 0; i < 3; i++) expect((await handleAnalyzePhoto(photoRequest(who), env, { ai: { fetch: overloaded.fetch }, now })).status).toBe(502);
    expect(d1.query("SELECT COUNT(*) AS n FROM ai_requests WHERE billed_failure = 1")).toEqual([{ n: 0 }]);

    const invalid = fakeClaude({ payload: claudeMessage("not json at all") });
    expect((await handleAnalyzePhoto(photoRequest(who), env, { ai: { fetch: invalid.fetch }, now })).status).toBe(502);
    // Never answers: the SDK gives up after `timeout` (a timeout may still be billed).
    const hanging = ((_url: unknown, init?: RequestInit) =>
      new Promise((_resolve, reject) => {
        init?.signal?.addEventListener("abort", () => reject(new DOMException("aborted", "AbortError")));
      })) as unknown as typeof globalThis.fetch;
    expect((await handleAnalyzePhoto(photoRequest(who), env, { ai: { fetch: hanging, timeout: 20 }, now })).status).toBe(502);
    expect(d1.query("SELECT outcome FROM ai_requests WHERE billed_failure = 1 ORDER BY outcome")).toEqual([
      { outcome: "ai_error:invalid_json" },
      { outcome: "ai_error:timeout" },
    ]);
    const blocked = await handleAnalyzePhoto(photoRequest(who), env, { ai: { fetch: fakeClaude().fetch }, now });
    expect(await blocked.json()).toMatchObject({ error: "too_many_failures" });
    expect(poolOf(d1, "test:user-1")!.used).toBe(0);
  });

  it("an attempt lost while calling (ended as ambiguous) is a billed failure", async () => {
    const { d1, env } = makeEnv();
    const attempt = await claimRequest(env.DB, "rc:user-9", "key-ambiguous-1", NOW, { day: TODAY, staleMs: staleAfterMs(env) });
    if (attempt.kind !== "new") throw new Error("expected a new claim");
    const reservation = await reserveUnits(env.DB, attempt.attempt, { attemptsLimit: 30, dailyLimit: 10, globalLimit: 300, pools: null }, NOW);
    expect(reservation.status).toBe("reserved");
    expect(await markCalling(env.DB, attempt.attempt, "claude-opus-5-5", NOW)).toBe(true);
    expect(await abandonAttempt(env.DB, attempt.attempt, "calling", NOW, NOW + staleAfterMs(env) + 1)).toBe(true);
    expect(d1.query("SELECT status, billed_failure, global_unit FROM ai_requests")).toEqual([
      { status: "ambiguous", billed_failure: 1, global_unit: 1 },
    ]);
  });

  it("only PARALLEL_PHOTOS_PER_USER photos of one user are analyzed at once; the refused one takes nothing", async () => {
    const { d1, env } = makeEnv({ PARALLEL_PHOTOS_PER_USER: "1" });
    const who = await seedRcUser(d1, { granted: 10, used: 0 });
    const gate = gatedClaude();
    const first = handleAnalyzePhoto(photoRequest(who), env, { ai: { fetch: gate.fetch }, now });
    await vi.waitFor(() => expect(gate.calls.n).toBe(1));

    const second = await handleAnalyzePhoto(photoRequest(who), env, { ai: { fetch: gate.fetch }, now });
    expect(second.status).toBe(429);
    expect(await second.json()).toMatchObject({ error: "too_many_in_progress" });
    expect(gate.calls.n).toBe(1);
    expect(poolOf(d1, "test:user-1")!.used).toBe(1);
    expect(usageOf(d1, "attempts:rc:user-1")).toBe(1);
    expect(usageOf(d1, "rc:user-1")).toBe(1);

    // Another user is not affected.
    const other = await seedRcUser(d1, { id: "user-2", granted: 10, used: 0 });
    expect((await handleAnalyzePhoto(photoRequest(other), env, { ai: { fetch: fakeClaude().fetch }, now })).status).toBe(200);

    gate.open();
    expect((await first).status).toBe(200);
    expect((await handleAnalyzePhoto(photoRequest(who), env, { ai: { fetch: fakeClaude().fetch }, now })).status).toBe(200);
  });

  it("a stale attempt in progress (crashed Worker) doesn't block the user", async () => {
    const { d1, env } = makeEnv({ PARALLEL_PHOTOS_PER_USER: "1" });
    const who = await seedRcUser(d1, { granted: 10, used: 0 });
    d1.execSql(
      `INSERT INTO ai_requests (usage_key, idem_key, attempt_id, status, day, created_at, updated_at)
       VALUES ('rc:user-1', 'old-key-0001', 'a1', 'calling', ?, ?, ?)`,
      TODAY,
      NOW - staleAfterMs(env) - 1000,
      NOW - staleAfterMs(env) - 1000,
    );
    expect((await handleAnalyzePhoto(photoRequest(who), env, { ai: { fetch: fakeClaude().fetch }, now })).status).toBe(200);
  });

  it("defaults and bounds of the per-user gates", () => {
    expect(failedPhotosPerUser({})).toBe(DEFAULT_FAILED_PHOTOS_PER_USER);
    expect(parallelPhotosPerUser({})).toBe(DEFAULT_PARALLEL_PHOTOS_PER_USER);
    expect(failedPhotosPerUser({ FAILED_PHOTOS_PER_USER_PER_DAY: "0" })).toBe(1);
    expect(parallelPhotosPerUser({ PARALLEL_PHOTOS_PER_USER: "1000" })).toBe(100);
    expect(parallelPhotosPerUser({ PARALLEL_PHOTOS_PER_USER: "dos" })).toBe(DEFAULT_PARALLEL_PHOTOS_PER_USER);
  });
});

describe("V12 with sandbox and Coach months", () => {
  it("a tester's Coach month photos stay usable after its 30 days, on the sandbox budget", async () => {
    const { d1, env } = makeEnv();
    const rc = fakeRevenueCat({
      t: subscriber({ original: "t", coachMonths: [{ date: iso(NOW - 45 * DAY_MS), txn: "sbx-month", sandbox: true }] }),
    });
    const res = await handleAnalyzePhoto(photoRequest(await auth("t")), env, { ai: { fetch: fakeClaude().fetch }, fetchImpl: rc.fetch, now });
    expect(res.status).toBe(200);
    expect(poolOf(d1, "app_store:sbx-month")).toEqual({ granted: 60, used: 1 });
    expect(usageOf(d1, "global:sandbox")).toBe(1);
  });
});

describe("migration 0009 on existing data", () => {
  it("rows written before it are production and not billed failures", () => {
    const d1 = new FakeD1({ upTo: "0008_request_hash.sql" });
    d1.execSql(
      `INSERT INTO ai_requests (usage_key, idem_key, attempt_id, status, day, created_at, updated_at)
       VALUES ('rc:old', 'key-before-0009', 'a1', 'failed', ?, ?, ?)`,
      TODAY,
      NOW,
      NOW,
    );
    d1.execSql("INSERT INTO ai_calls (attempt_id, model, started_at) VALUES ('a1', 'claude-opus-5-5', ?)", NOW);
    d1.migrate("0009_budgets.sql");
    expect(d1.query("SELECT budget, billed_failure FROM ai_requests")).toEqual([{ budget: "production", billed_failure: 0 }]);
    expect(d1.query("SELECT budget FROM ai_calls")).toEqual([{ budget: "production" }]);
    expect(d1.query("SELECT name FROM pragma_index_list('ai_requests') WHERE name = 'idx_ai_requests_user_day'")).toHaveLength(1);
  });
});
