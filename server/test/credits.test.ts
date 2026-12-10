/**
 * AI photo credits kept per store purchase ("pools"): computation from RevenueCat, transfers between
 * RevenueCat ids (restore / alias), atomic reservation, refresh-on-empty, refunds and POST /v1/credits.
 * Real SQL on SQLite, fake Claude and RevenueCat transports.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { creditConfig } from "../src/env";
import { coachUntil, computeAccess, parseCreditPurchases, purchaseKey } from "../src/lib/credits";
import { hourBucket } from "../src/lib/dates";
import { RC_LOOKUPS_PER_HOUR, RC_REFRESHES_PER_HOUR } from "../src/lib/identity";
import { parseSubscriber } from "../src/lib/revenuecat";
import { handleAnalyzePhoto } from "../src/routes/analyze";
import { handleCredits } from "../src/routes/credits";
import {
  allPools,
  auth,
  claudeMessage,
  DAY_MS,
  fakeClaude,
  fakeRevenueCat,
  makeEnv,
  NOW,
  photoRequest,
  poolOf,
  seedRcUser,
  subscriber,
  usageOf,
} from "./helpers/setup";

const now = () => NOW;
const CONFIG = creditConfig({} as never); // defaults: 150 / 100 / 60 / 30
const iso = (ms: number) => new Date(ms).toISOString();

beforeEach(() => {
  vi.spyOn(console, "log").mockImplementation(() => undefined);
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});
afterEach(() => vi.restoreAllMocks());

function creditsRequest(headers: Record<string, string>, body?: unknown, query = ""): Request {
  return new Request(`https://worker.test/v1/credits${query}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "CF-Connecting-IP": "203.0.113.10", "cf-ray": "test-ray", ...headers },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}

/** RevenueCat view of the user created by seedRcUser (same included pool `test:user-1`). */
const SEEDED_USER_1 = subscriber({
  original: "user-1",
  entitlements: ["basic", "plus"],
  plus: [{ date: iso(NOW - 30 * DAY_MS), store: "test", txn: "user-1" }],
});

describe("pools computed from a RevenueCat response", () => {
  // NOW = 2026-10-01T15:00Z
  const sample = subscriber({
    original: "$RCAnonymousID:orig",
    entitlements: ["basic", "plus"],
    plus: [{ date: "2026-08-15T10:00:00Z", txn: "plus-1" }],
    packs: [
      { date: "2026-09-10T10:00:00Z", txn: "p2", sandbox: true },
      { date: "2026-09-01T10:00:00Z", txn: "p1" },
      { date: "2026-09-20T10:00:00Z", txn: "p3", refunded: true },
    ],
    coachMonths: [
      { date: "2026-09-15T12:00:00Z", txn: "m3" }, // listed out of order on purpose
      { date: "2026-08-01T12:00:00Z", txn: "m1" },
      { date: "2026-08-10T12:00:00Z", txn: "m2" },
      { date: "2026-09-25T12:00:00Z", txn: "m4", refunded: true },
    ],
  });

  it("uses the defaults 150 / 100 / 60 / 30", () => {
    // 10 photos with Macros Avanzada / the Versión completa and 30 per pack (owner, 7 Dec 2026); the retired products keep theirs.
    expect(CONFIG).toEqual({ plusIncludedPhotos: 150, macrosIncludedPhotos: 10, packPhotos: 100, pack30Photos: 30, coachMonthPhotos: 60, coachMonthDays: 30 });
  });

  it("one pool per purchase (sandbox yes, refunded no) and stacked Coach months", () => {
    const info = parseSubscriber(sample, NOW);
    const access = computeAccess(info.tier, info.purchases, CONFIG, NOW, "entitlement:x");
    expect(access.pools.map((p) => [p.key, p.product, p.granted])).toEqual([
      ["app_store:plus-1", "comefeliz_plus", 150],
      ["app_store:p1", "comefeliz_fotos_100", 100],
      ["app_store:p2", "comefeliz_fotos_100", 100],
      ["app_store:m1", "comefeliz_coach_1m", 60],
      ["app_store:m2", "comefeliz_coach_1m", 60],
      ["app_store:m3", "comefeliz_coach_1m", 60],
    ]);
    expect(access.granted).toBe(530);
    // Aug 1 + 30 d = Aug 31; max(Aug 31, Aug 10) + 30 d = Sep 30; max(Sep 30, Sep 15) + 30 d = Oct 30.
    expect(iso(access.coachUntil!)).toBe("2026-10-30T12:00:00.000Z");
    expect(access.tier).toBe("coach");
  });

  it("an owner of both Plus and Coach gets a single included pool (earliest purchase)", () => {
    const both = subscriber({
      original: "b",
      entitlements: ["basic", "plus", "coach"],
      plus: [{ date: "2026-05-01T00:00:00Z", txn: "plus-A" }],
      coach: [{ date: "2026-06-01T00:00:00Z", txn: "coach-B" }],
    });
    const info = parseSubscriber(both, NOW);
    const access = computeAccess(info.tier, info.purchases, CONFIG, NOW, "entitlement:b");
    expect(access.pools).toEqual([
      { key: "app_store:plus-A", product: "comefeliz_plus", granted: 150, purchasedAt: Date.parse("2026-05-01T00:00:00Z") },
    ]);
    // If the Plus purchase is refunded, the Coach purchase keys the included pool.
    const refunded = subscriber({
      original: "b",
      entitlements: ["basic", "plus", "coach"],
      plus: [{ date: "2026-05-01T00:00:00Z", txn: "plus-A", refunded: true }],
      coach: [{ date: "2026-06-01T00:00:00Z", txn: "coach-B" }],
    });
    const info2 = parseSubscriber(refunded, NOW);
    expect(computeAccess(info2.tier, info2.purchases, CONFIG, NOW, "entitlement:b").pools.map((p) => p.key)).toEqual([
      "app_store:coach-B",
    ]);
  });

  it("no included pool without an active plus/coach entitlement; promo entitlement uses a fallback key", () => {
    const lapsed = subscriber({ original: "l", plus: [{ date: "2026-05-01T00:00:00Z", txn: "plus-L" }] }); // no entitlement
    const info = parseSubscriber(lapsed, NOW);
    expect(computeAccess(info.tier, info.purchases, CONFIG, NOW, "entitlement:l").pools).toEqual([]);

    const promo = parseSubscriber(subscriber({ original: "p", entitlements: ["plus"] }), NOW);
    expect(computeAccess(promo.tier, promo.purchases, CONFIG, NOW, "entitlement:p").pools.map((p) => p.key)).toEqual([
      "entitlement:p",
    ]);
  });

  it("expired Coach months keep their credits but not the Coach tier", () => {
    const old = subscriber({ original: "x", coachMonths: [{ date: "2026-06-01T00:00:00Z" }, { date: "2026-06-05T00:00:00Z" }] });
    const info = parseSubscriber(old, NOW);
    const access = computeAccess(info.tier, info.purchases, CONFIG, NOW, "entitlement:x");
    expect(iso(access.coachUntil!)).toBe("2026-07-31T00:00:00.000Z");
    expect(access.tier).toBe("free");
    expect(access.granted).toBe(120);
  });

  it("a gap between months restarts from the purchase date", () => {
    const d = (s: string) => Date.parse(s);
    expect(iso(coachUntil([d("2026-01-01T00:00:00Z"), d("2026-05-01T00:00:00Z")], 30)!)).toBe("2026-05-31T00:00:00.000Z");
    expect(coachUntil([], 30)).toBeNull();
  });

  it("pool keys: store transaction id, else RevenueCat id, else none (no product + date fallback)", () => {
    expect(purchaseKey({ store: "play_store", store_transaction_id: "GPA.123", id: "x" })).toBe("play_store:GPA.123");
    expect(purchaseKey({ store_transaction_id: 1000000123 })).toBe("store:1000000123");
    expect(purchaseKey({ id: "rc-9" })).toBe("rc:rc-9");
    expect(purchaseKey({ purchase_date: "2026-01-01T00:00:00Z" })).toBeNull();
    expect(purchaseKey({ store_transaction_id: "  ", id: "" })).toBeNull();
  });

  it("ignores malformed non_subscriptions", () => {
    const empty = { included: [], packs: [], coachMonths: [], macrosIncluded: [], skipped: 0 };
    expect(parseCreditPurchases(null)).toEqual(empty);
    expect(parseCreditPurchases({ non_subscriptions: [] })).toEqual(empty);
    expect(parseCreditPurchases({ non_subscriptions: { comefeliz_fotos_100: "x", comefeliz_coach_1m: [null, 3] } })).toEqual(
      empty,
    );
  });
});

describe("restore / alias: pools follow the purchase, not the RevenueCat id", () => {
  it("Plus: A used 40 of 150; new id B restores the same transaction → B has 110, not 150", async () => {
    const { env } = makeEnv({ DAILY_PHOTO_LIMIT: "100" });
    const plusT = [{ date: "2026-09-01T00:00:00Z", txn: "plus-T" }];
    const rc = fakeRevenueCat({
      userA: subscriber({ original: "userA", entitlements: ["basic", "plus"], plus: plusT }),
      userB: subscriber({ original: "userB", entitlements: ["basic", "plus"], plus: plusT }),
    });
    const deps = { fetchImpl: rc.fetch, now };
    const a = await handleCredits(creditsRequest(await auth("userA")), env, deps);
    expect(await a.json()).toMatchObject({ credits: { granted: 150, used: 0, remaining: 150 } });

    const claude = fakeClaude({ delayMs: 0 });
    for (let i = 0; i < 40; i++) {
      const res = await handleAnalyzePhoto(photoRequest(await auth("userA")), env, {
        ai: { fetch: claude.fetch },
        fetchImpl: rc.fetch,
        now,
      });
      expect(res.status).toBe(200);
    }

    const b = await handleCredits(creditsRequest(await auth("userB")), env, deps);
    expect(await b.json()).toMatchObject({ tier: "plus", credits: { granted: 150, used: 40, remaining: 110 } });
    const photoB = await handleAnalyzePhoto(photoRequest(await auth("userB")), env, {
      ai: { fetch: claude.fetch },
      fetchImpl: rc.fetch,
      now,
    });
    expect(await photoB.json()).toMatchObject({ creditsRemaining: 109 });
  });

  it("Coach month: the same comefeliz_coach_1m transaction on a new id does not grant 60 again", async () => {
    const { d1, env } = makeEnv();
    const month = [{ date: "2026-09-25T00:00:00Z", txn: "cm-1" }];
    const rc = fakeRevenueCat({
      userA: subscriber({ original: "userA", coachMonths: month }),
      userB: subscriber({ original: "userB", coachMonths: month }),
    });
    await handleCredits(creditsRequest(await auth("userA")), env, { fetchImpl: rc.fetch, now });
    d1.execSql("UPDATE credit_pools SET used = 10 WHERE pool_key = 'app_store:cm-1'");
    const b = await handleCredits(creditsRequest(await auth("userB")), env, { fetchImpl: rc.fetch, now });
    expect(await b.json()).toEqual({
      tier: "coach",
      credits: { granted: 60, used: 10, remaining: 50 },
      creditSources: { macros: 0, pack: 0, legacy: 50 },
      coachUntil: "2026-10-25T00:00:00.000Z",
      refreshed: true,
      sandbox: false,
    });
    expect(allPools(d1)).toHaveLength(1);
  });

  it("two packs → two pools, consumed oldest first", async () => {
    const { d1, env } = makeEnv({ PLUS_INCLUDED_PHOTOS: "0", PACK_PHOTOS: "2" });
    const rc = fakeRevenueCat({
      u: subscriber({
        original: "u",
        entitlements: ["basic", "plus"],
        plus: [{ date: "2026-01-01T00:00:00Z", txn: "plus-u" }],
        packs: [
          { date: "2026-09-20T00:00:00Z", txn: "pack-new" },
          { date: "2026-09-01T00:00:00Z", txn: "pack-old" },
        ],
      }),
    });
    const claude = fakeClaude({ delayMs: 0 });
    const send = async () =>
      handleAnalyzePhoto(photoRequest(await auth("u")), env, { ai: { fetch: claude.fetch }, fetchImpl: rc.fetch, now });
    const remaining: unknown[] = [];
    for (let i = 0; i < 3; i++) remaining.push(((await (await send()).json()) as { creditsRemaining: unknown }).creditsRemaining);
    expect(remaining).toEqual([3, 2, 1]);
    expect(allPools(d1).map((p) => [p.pool_key, p.used])).toEqual([
      ["app_store:pack-old", 2],
      ["app_store:pack-new", 1],
    ]);
  });

  it("a refunded pack's pool is no longer counted after a fresh read", async () => {
    const { d1, env } = makeEnv();
    const base = { original: "r", entitlements: ["basic", "plus"], plus: [{ date: "2026-08-01T00:00:00Z", txn: "plus-r" }] };
    let refunded = false;
    const rc = {
      calls: 0,
      fetch: (async () => {
        rc.calls++;
        const body = subscriber({ ...base, packs: [{ date: "2026-09-01T00:00:00Z", txn: "pack-r", refunded }] });
        return new Response(JSON.stringify(body), { status: 200, headers: { "content-type": "application/json" } });
      }) as unknown as typeof fetch,
    };
    const first = await handleCredits(creditsRequest(await auth("r")), env, { fetchImpl: rc.fetch, now });
    expect(await first.json()).toMatchObject({ credits: { granted: 250, remaining: 250 } });

    refunded = true;
    // A stale cache still shows the pack (the cache never removes access by itself)…
    const cached = await handleCredits(creditsRequest(await auth("r")), env, { fetchImpl: rc.fetch, now });
    expect(await cached.json()).toMatchObject({ credits: { granted: 250 }, refreshed: false });
    // …a fresh read reflects the refund.
    const fresh = await handleCredits(creditsRequest(await auth("r"), { refresh: true }), env, { fetchImpl: rc.fetch, now });
    expect(await fresh.json()).toMatchObject({ credits: { granted: 150, used: 0, remaining: 150 }, refreshed: true });
    expect(poolOf(d1, "app_store:pack-r")).toEqual({ granted: 100, used: 0 }); // row kept, just not counted
  });
});

describe("atomic credit reservation", () => {
  it("3 credits left + 10 concurrent requests → exactly 3 AI calls, the rest 402 no_credits", async () => {
    // Parallel cap lifted: this checks the credit counter alone (the cap has its own tests).
    const { d1, env } = makeEnv({ PLUS_INCLUDED_PHOTOS: "13", PARALLEL_PHOTOS_PER_USER: "100" });
    const who = await seedRcUser(d1, { granted: 13, used: 10 });
    // RevenueCat agrees (same included pool), so the refresh-on-empty finds nothing new.
    const rc = fakeRevenueCat({ "user-1": SEEDED_USER_1 });
    const claude = fakeClaude({ delayMs: 30 });
    const responses = await Promise.all(
      Array.from({ length: 10 }, () =>
        handleAnalyzePhoto(photoRequest(who), env, { ai: { fetch: claude.fetch }, fetchImpl: rc.fetch, now }),
      ),
    );
    expect(claude.calls.n).toBe(3);
    const bodies = await Promise.all(responses.map(async (r) => ({ status: r.status, body: (await r.json()) as Record<string, unknown> })));
    const ok = bodies.filter((b) => b.status === 200);
    const denied = bodies.filter((b) => b.status === 402);
    expect(ok).toHaveLength(3);
    expect(denied).toHaveLength(7);
    for (const d of denied) expect(d.body).toMatchObject({ error: "no_credits", remaining: 0 });
    for (const o of ok) expect([0, 1, 2]).toContain(o.body.creditsRemaining);
    expect(poolOf(d1, "test:user-1")).toEqual({ granted: 13, used: 13 });
    expect(allPools(d1)).toHaveLength(1);
    expect(usageOf(d1, "rc:user-1")).toBe(3); // daily reservations of the 402s were released
    expect(usageOf(d1, "global")).toBe(3);
  });

  it("200 includes creditsRemaining and remainingToday", async () => {
    const { d1, env } = makeEnv();
    const who = await seedRcUser(d1, { granted: 150, used: 40 });
    const res = await handleAnalyzePhoto(photoRequest(who), env, { ai: { fetch: fakeClaude().fetch }, now });
    expect(await res.json()).toMatchObject({ creditsRemaining: 109, remainingToday: 9 });
  });
});

describe("refresh on empty", () => {
  it("re-reads RevenueCat once when out of credits and uses a just-bought pack", async () => {
    const { d1, env } = makeEnv();
    const who = await seedRcUser(d1, { granted: 150, used: 150 }); // cached: plus, no credits left
    const rc = fakeRevenueCat({
      "user-1": subscriber({
        original: "user-1",
        entitlements: ["basic", "plus"],
        plus: [{ date: iso(NOW - 30 * DAY_MS), store: "test", txn: "user-1" }],
        packs: [{ date: "2026-10-01T14:59:00Z", txn: "pack-new" }],
      }),
    });
    const claude = fakeClaude();
    const deps = { ai: { fetch: claude.fetch }, fetchImpl: rc.fetch, now };

    const first = await handleAnalyzePhoto(photoRequest(who), env, deps);
    expect(first.status).toBe(200);
    expect(((await first.json()) as { creditsRemaining: number }).creditsRemaining).toBe(99);
    expect(rc.calls).toEqual(["user-1"]);
    expect(poolOf(d1, "app_store:pack-new")).toEqual({ granted: 100, used: 1 });

    // The cache now holds the fresh result: no new RevenueCat call.
    const second = await handleAnalyzePhoto(photoRequest(who), env, deps);
    expect(second.status).toBe(200);
    expect(rc.calls).toHaveLength(1);
  });

  it("nothing new → 402 no_credits after exactly one RevenueCat read, quota released", async () => {
    const { d1, env } = makeEnv();
    const who = await seedRcUser(d1, { granted: 150, used: 150 });
    const rc = fakeRevenueCat({ "user-1": SEEDED_USER_1 });
    const claude = fakeClaude();
    const res = await handleAnalyzePhoto(photoRequest(who), env, { ai: { fetch: claude.fetch }, fetchImpl: rc.fetch, now });
    expect(res.status).toBe(402);
    expect(await res.json()).toMatchObject({ error: "no_credits", remaining: 0 });
    expect(rc.calls).toHaveLength(1);
    expect(claude.calls.n).toBe(0);
    expect(usageOf(d1, "rc:user-1")).toBe(0);
    expect(usageOf(d1, "global")).toBe(0);
  });

  it(`refreshes are limited to ${RC_REFRESHES_PER_HOUR} per user and hour`, async () => {
    const { d1, env } = makeEnv({ DAILY_PHOTO_LIMIT: "100" });
    const who = await seedRcUser(d1, { granted: 150, used: 150 });
    const rc = fakeRevenueCat({ "user-1": SEEDED_USER_1 });
    for (let i = 0; i < RC_REFRESHES_PER_HOUR + 3; i++) {
      // Every request starts from a cached (not fresh) lookup.
      d1.execSql("UPDATE entitlement_cache SET expires_at = ? WHERE app_user_id = 'user-1'", NOW + 3600_000);
      const res = await handleAnalyzePhoto(photoRequest(who), env, { ai: { fetch: fakeClaude().fetch }, fetchImpl: rc.fetch, now });
      expect(res.status).toBe(402);
    }
    expect(rc.calls).toHaveLength(RC_REFRESHES_PER_HOUR);
  });
});

describe("credit refunds: a credit is spent only for a result (exact pool)", () => {
  it("API error and refusal → credit given back to its pool; success → credit used and its pool recorded", async () => {
    const { d1, env } = makeEnv();
    const who = await seedRcUser(d1, { granted: 150, used: 0 });
    const overloaded = fakeClaude({ status: 529, payload: { type: "error", error: { type: "overloaded_error", message: "x" } } });
    expect((await handleAnalyzePhoto(photoRequest(who), env, { ai: { fetch: overloaded.fetch }, now })).status).toBe(502);
    expect(poolOf(d1, "test:user-1")).toEqual({ granted: 150, used: 0 });

    const refusal = fakeClaude({ payload: claudeMessage("", "refusal") });
    expect((await handleAnalyzePhoto(photoRequest(who), env, { ai: { fetch: refusal.fetch }, now })).status).toBe(502);
    expect(poolOf(d1, "test:user-1")).toEqual({ granted: 150, used: 0 });

    expect((await handleAnalyzePhoto(photoRequest(who), env, { ai: { fetch: fakeClaude().fetch }, now })).status).toBe(200);
    expect(poolOf(d1, "test:user-1")).toEqual({ granted: 150, used: 1 });
    // Failed attempts keep the pool in the ledger, with the credit marked released (3); the done one holds it (1).
    const rows = d1.query("SELECT status, pool_key, credit_unit FROM ai_requests ORDER BY created_at, status");
    expect(rows.map((r) => `${r.status}:${r.pool_key}:${r.credit_unit}`).sort()).toEqual([
      "done:test:user-1:1",
      "failed:test:user-1:3",
      "failed:test:user-1:3",
    ]);
  });

  it("an empty result (no food, with notes) is a result: the credit is spent", async () => {
    const { d1, env } = makeEnv();
    const who = await seedRcUser(d1, { granted: 150, used: 0 });
    const empty = fakeClaude({ payload: claudeMessage(JSON.stringify({ items: [], notes: "No veo comida en la foto." })) });
    const res = await handleAnalyzePhoto(photoRequest(who), env, { ai: { fetch: empty.fetch }, now });
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ items: [], notes: "No veo comida en la foto.", creditsRemaining: 149 });
    expect(poolOf(d1, "test:user-1")).toEqual({ granted: 150, used: 1 });
    expect(usageOf(d1, "rc:user-1")).toBe(1);
  });

  it("gives the credit back to the exact pool it came from", async () => {
    const { d1, env } = makeEnv({ PLUS_INCLUDED_PHOTOS: "0", PACK_PHOTOS: "1" });
    const rc = fakeRevenueCat({
      u: subscriber({
        original: "u",
        entitlements: ["plus"],
        packs: [
          { date: "2026-09-01T00:00:00Z", txn: "a" },
          { date: "2026-09-02T00:00:00Z", txn: "b" },
        ],
      }),
    });
    const overloaded = fakeClaude({ status: 529, payload: { type: "error", error: { type: "overloaded_error", message: "x" } } });
    await handleAnalyzePhoto(photoRequest(await auth("u")), env, { ai: { fetch: fakeClaude().fetch }, fetchImpl: rc.fetch, now });
    await handleAnalyzePhoto(photoRequest(await auth("u")), env, { ai: { fetch: overloaded.fetch }, fetchImpl: rc.fetch, now });
    expect(allPools(d1).map((p) => [p.pool_key, p.used])).toEqual([
      ["app_store:a", 1],
      ["app_store:b", 0],
    ]);
  });

  it("idempotent replay reports current credits without using another", async () => {
    const { d1, env } = makeEnv();
    const who = { ...(await seedRcUser(d1, { granted: 150, used: 0 })), "Idempotency-Key": "4b5e2f9a-1111-2222-3333-444455556666" };
    const claude = fakeClaude();
    await handleAnalyzePhoto(photoRequest(who), env, { ai: { fetch: claude.fetch }, now });
    const replay = await handleAnalyzePhoto(photoRequest(who), env, { ai: { fetch: claude.fetch }, now });
    expect(await replay.json()).toMatchObject({ creditsRemaining: 149 });
    expect(claude.calls.n).toBe(1);
    expect(poolOf(d1, "test:user-1")).toEqual({ granted: 150, used: 1 });
  });

  it("V12: credits from packs stay usable without Plus/Coach; once spent, the user is not entitled", async () => {
    const { d1, env } = makeEnv({ PACK_PHOTOS: "1" });
    const rc = fakeRevenueCat({ u: subscriber({ original: "u", packs: [{ date: "2026-09-01T00:00:00Z", txn: "pk" }] }) });
    const deps = { ai: { fetch: fakeClaude().fetch }, fetchImpl: rc.fetch, now };
    const first = await handleAnalyzePhoto(photoRequest(await auth("u")), env, deps);
    expect(first.status).toBe(200);
    expect(await first.json()).toMatchObject({ creditsRemaining: 0 });
    expect(poolOf(d1, "app_store:pk")).toEqual({ granted: 1, used: 1 });
    const second = await handleAnalyzePhoto(photoRequest(await auth("u")), env, deps);
    expect(second.status).toBe(401);
    expect(await second.json()).toMatchObject({ error: "not_entitled" });
  });

  it("V12: after the Coach days end, the month's unused photos and a pack bought meanwhile are still usable", async () => {
    const { d1, env } = makeEnv();
    // Coach month redeemed 40 days ago (its 30 days are over), a pack bought during it. No Plus.
    const rc = fakeRevenueCat({
      c: subscriber({
        original: "c",
        entitlements: ["basic"],
        coachMonths: [{ date: iso(NOW - 40 * DAY_MS), txn: "cm" }],
        packs: [{ date: iso(NOW - 35 * DAY_MS), txn: "pk" }],
      }),
    });
    const credits = await handleCredits(creditsRequest(await auth("c")), env, { fetchImpl: rc.fetch, now });
    expect(await credits.json()).toMatchObject({ tier: "basic", coachUntil: null, credits: { granted: 160, remaining: 160 } });
    d1.execSql("DELETE FROM entitlement_cache");
    const res = await handleAnalyzePhoto(photoRequest(await auth("c")), env, { ai: { fetch: fakeClaude().fetch }, fetchImpl: rc.fetch, now });
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ creditsRemaining: 159 });
    // Oldest pool first: the Coach month's.
    expect(poolOf(d1, "app_store:cm")).toEqual({ granted: 60, used: 1 });
    expect(poolOf(d1, "app_store:pk")).toEqual({ granted: 100, used: 0 });
  });

  it("a Coach month alone gives access and its 60 credits", async () => {
    const { d1, env } = makeEnv();
    const rc = fakeRevenueCat({ c: subscriber({ original: "c", coachMonths: [{ date: "2026-09-20T00:00:00Z", txn: "cm" }] }) });
    const res = await handleAnalyzePhoto(photoRequest(await auth("c")), env, { ai: { fetch: fakeClaude().fetch }, fetchImpl: rc.fetch, now });
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ creditsRemaining: 59 });
    expect(poolOf(d1, "app_store:cm")).toEqual({ granted: 60, used: 1 });
  });
});

describe("POST /v1/credits", () => {
  it("free user → tier free and zeros (no pool created)", async () => {
    const { d1, env } = makeEnv();
    const rc = fakeRevenueCat();
    const res = await handleCredits(creditsRequest(await auth("nobody")), env, { fetchImpl: rc.fetch, now });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      tier: "free",
      credits: { granted: 0, used: 0, remaining: 0 },
      creditSources: { macros: 0, pack: 0, legacy: 0 },
      coachUntil: null,
      refreshed: true,
      sandbox: false,
    });
    expect(allPools(d1)).toEqual([]);
  });

  it("plus user → 150 credits; used credits are reported", async () => {
    const { d1, env } = makeEnv();
    const rc = fakeRevenueCat({
      p: subscriber({ original: "p", entitlements: ["basic", "plus"], plus: [{ date: "2026-09-01T00:00:00Z", txn: "pp" }] }),
    });
    const first = await handleCredits(creditsRequest(await auth("p")), env, { fetchImpl: rc.fetch, now });
    expect(await first.json()).toEqual({
      tier: "plus",
      credits: { granted: 150, used: 0, remaining: 150 },
      creditSources: { macros: 0, pack: 0, legacy: 150 },
      coachUntil: null,
      refreshed: true,
      sandbox: false,
    });
    d1.execSql("UPDATE credit_pools SET used = 20 WHERE pool_key = 'app_store:pp'");
    const second = await handleCredits(creditsRequest(await auth("p")), env, { fetchImpl: rc.fetch, now });
    expect(await second.json()).toEqual({
      tier: "plus",
      credits: { granted: 150, used: 20, remaining: 130 },
      creditSources: { macros: 0, pack: 0, legacy: 130 },
      coachUntil: null,
      refreshed: false,
      sandbox: false,
    });
    expect(rc.calls).toHaveLength(1); // second call served from the cache
  });

  it("an owner of both Plus and Coach gets 150, not 300", async () => {
    const { d1, env } = makeEnv();
    const rc = fakeRevenueCat({
      k: subscriber({
        original: "k",
        entitlements: ["basic", "plus", "coach"],
        plus: [{ date: "2026-05-01T00:00:00Z", txn: "plus-k" }],
        coach: [{ date: "2026-06-01T00:00:00Z", txn: "coach-k" }],
      }),
    });
    const res = await handleCredits(creditsRequest(await auth("k")), env, { fetchImpl: rc.fetch, now });
    expect(await res.json()).toMatchObject({ tier: "coach", credits: { granted: 150 }, coachUntil: null });
    expect(allPools(d1).map((p) => p.pool_key)).toEqual(["app_store:plus-k"]);
  });

  it("coach via stacked Coach months → tier coach, coachUntil and 60 credits per month", async () => {
    const { env } = makeEnv();
    const rc = fakeRevenueCat({
      c: subscriber({ original: "c", coachMonths: [{ date: "2026-09-20T00:00:00Z" }, { date: "2026-09-25T00:00:00Z" }] }),
    });
    const res = await handleCredits(creditsRequest(await auth("c")), env, { fetchImpl: rc.fetch, now });
    expect(await res.json()).toEqual({
      tier: "coach",
      credits: { granted: 120, used: 0, remaining: 120 },
      creditSources: { macros: 0, pack: 0, legacy: 120 },
      coachUntil: "2026-11-19T00:00:00.000Z",
      refreshed: true,
      sandbox: false,
    });
  });

  it("refresh (body or query) bypasses the cache, limited per user and hour", async () => {
    const { env } = makeEnv();
    const rc = fakeRevenueCat({ p: subscriber({ original: "p", entitlements: ["plus"] }) });
    const deps = { fetchImpl: rc.fetch, now };
    await handleCredits(creditsRequest(await auth("p")), env, deps); // cache miss
    expect(rc.calls).toHaveLength(1);
    await handleCredits(creditsRequest(await auth("p"), { refresh: true }), env, deps);
    await handleCredits(creditsRequest(await auth("p"), undefined, "?refresh=1"), env, deps);
    expect(rc.calls).toHaveLength(3);
    for (let i = 2; i < RC_REFRESHES_PER_HOUR; i++) {
      await handleCredits(creditsRequest(await auth("p"), { refresh: true }), env, deps);
    }
    expect(rc.calls).toHaveLength(1 + RC_REFRESHES_PER_HOUR);
    const over = await handleCredits(creditsRequest(await auth("p"), { refresh: true }), env, deps);
    expect(await over.json()).toMatchObject({ refreshed: false, tier: "plus" });
    expect(rc.calls).toHaveLength(1 + RC_REFRESHES_PER_HOUR);
  });

  it("no session → 401 session_required; X-App-User-Id or X-Coach-Token alone are not an identity here", async () => {
    const { env } = makeEnv({ COACH_CODES_ENABLED: "true" });
    const rc = fakeRevenueCat({ p: subscriber({ original: "p", entitlements: ["plus"] }) });
    const cases: Array<Record<string, string>> = [{}, { "X-App-User-Id": "p" }, { "X-Coach-Token": "x.y" }];
    for (const headers of cases) {
      await expect(handleCredits(creditsRequest(headers), env, { fetchImpl: rc.fetch, now })).rejects.toMatchObject({
        status: 401,
        code: "session_required",
      });
    }
    expect(rc.calls).toHaveLength(0);
  });

  it("cache misses share the per-IP RevenueCat limit (cache hits are free)", async () => {
    const { d1, env } = makeEnv();
    d1.execSql(
      "INSERT INTO redeem_attempts (ip, hour, count) VALUES (?, ?, ?)",
      "rc-lookup:203.0.113.10",
      hourBucket(NOW),
      RC_LOOKUPS_PER_HOUR,
    );
    await seedRcUser(d1, { id: "cached" });
    const rc = fakeRevenueCat();
    const hit = await handleCredits(creditsRequest(await auth("cached")), env, { fetchImpl: rc.fetch, now });
    expect(hit.status).toBe(200);
    await expect(handleCredits(creditsRequest(await auth("new-user")), env, { fetchImpl: rc.fetch, now })).rejects.toMatchObject({
      status: 429,
      code: "too_many_requests",
    });
    expect(rc.calls).toHaveLength(0);
  });

  it("expired Coach months → coachUntil null (their credits still count)", async () => {
    const { env } = makeEnv();
    const rc = fakeRevenueCat({ o: subscriber({ original: "o", entitlements: ["plus"], coachMonths: [{ date: iso(NOW - 40 * DAY_MS) }] }) });
    const res = await handleCredits(creditsRequest(await auth("o")), env, { fetchImpl: rc.fetch, now });
    expect(await res.json()).toMatchObject({ tier: "plus", coachUntil: null, credits: { granted: 210 } });
  });
});

describe("purchases with neither a store transaction id nor a RevenueCat id", () => {
  const raw = (entries: unknown[]) => ({
    subscriber: {
      original_app_user_id: "s",
      entitlements: { plus: { expires_date: null } },
      non_subscriptions: { comefeliz_fotos_100: entries },
    },
  });

  it("are skipped (no pool), counted, and logged without ids", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const body = raw([
      { purchase_date: "2026-09-01T00:00:00Z", store: "app_store" }, // no ids → skipped
      { purchase_date: "2026-09-02T00:00:00Z", store: "app_store", id: "rcid-2" }, // rc:rcid-2
      { purchase_date: "2026-09-03T00:00:00Z", store: "play_store", store_transaction_id: "GPA.3" },
      { purchase_date: "2026-09-04T00:00:00Z", refunded_at: "2026-09-05T00:00:00Z" }, // refunded: not counted as skipped
    ]);
    expect(parseCreditPurchases(body.subscriber).skipped).toBe(1);
    expect(parseCreditPurchases(body.subscriber).packs.map((p) => p.key)).toEqual(["rc:rcid-2", "play_store:GPA.3"]);

    const { d1, env } = makeEnv({ PLUS_INCLUDED_PHOTOS: "0" });
    const rc = fakeRevenueCat({ s: body });
    const res = await handleCredits(creditsRequest(await auth("s")), env, { fetchImpl: rc.fetch, now });
    expect(await res.json()).toMatchObject({ credits: { granted: 200, used: 0, remaining: 200 } });
    expect(allPools(d1).map((p) => p.pool_key)).toEqual(["rc:rcid-2", "play_store:GPA.3"]);
    expect(d1.query("SELECT COUNT(*) AS n FROM credit_pools WHERE pool_key LIKE 'rc:comefeliz_%'")).toEqual([{ n: 0 }]);
    expect(warn).toHaveBeenCalledWith({ event: "revenuecat_purchases_skipped", reason: "missing_ids", count: 1 });
    expect(JSON.stringify(warn.mock.calls)).not.toMatch(/"s"|app_store|2026-09-01/);
  });
});
