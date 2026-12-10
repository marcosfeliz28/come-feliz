/**
 * N14: RevenueCat timeouts and controlled failures. Every call has an AbortController deadline, all
 * calls of a request share one budget (RC_TIMEOUT_MS), nothing is retried, and any failure is
 * 502 entitlement_error without consuming credits.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { revenueCatTimeoutMs } from "../src/env";
import { RC_REFRESHES_PER_HOUR } from "../src/lib/identity";
import { fetchSubscriber, RcBudget, RevenueCatError } from "../src/lib/revenuecat";
import { handleAnalyzePhoto } from "../src/routes/analyze";
import { handleCredits } from "../src/routes/credits";
import {
  auth,
  DAY_MS,
  fakeClaude,
  makeEnv,
  NOW,
  photoRequest,
  plusSubscriber,
  poolOf,
  seedRcUser,
  subscriber,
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

/** A RevenueCat transport that never answers, but honours the abort signal (like fetch). */
function hanging() {
  const seen: { signals: AbortSignal[]; aborted: number } = { signals: [], aborted: 0 };
  const fetch = ((_url: unknown, init?: RequestInit) =>
    new Promise((_resolve, reject) => {
      const signal = init?.signal;
      if (signal) {
        seen.signals.push(signal);
        signal.addEventListener("abort", () => {
          seen.aborted++;
          reject(new DOMException("aborted", "AbortError"));
        });
      }
    })) as unknown as typeof globalThis.fetch;
  return { seen, fetch };
}

function answering(status: number, body: string, calls = { n: 0 }) {
  const fetch = (async () => {
    calls.n++;
    return new Response(body, { status, headers: { "content-type": "application/json" } });
  }) as unknown as typeof globalThis.fetch;
  return { calls, fetch };
}

function creditsRequest(headers: Record<string, string>, body?: unknown): Request {
  return new Request("https://worker.test/v1/credits", {
    method: "POST",
    headers: { "Content-Type": "application/json", "CF-Connecting-IP": "203.0.113.10", "cf-ray": "test-ray", ...headers },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}

describe("fetchSubscriber", () => {
  it("aborts a hanging call at its deadline and clears the timer", async () => {
    const rc = hanging();
    const clear = vi.spyOn(globalThis, "clearTimeout");
    const started = Date.now();
    const err = await fetchSubscriber("u", "sk", rc.fetch, NOW, 60).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(RevenueCatError);
    expect((err as RevenueCatError).kind).toBe("timeout");
    expect(rc.seen.aborted).toBe(1);
    expect(Date.now() - started).toBeLessThan(1000);
    expect(clear).toHaveBeenCalled();
  });

  it("still times out when the transport ignores the signal", async () => {
    const deaf = (() => new Promise(() => undefined)) as unknown as typeof fetch;
    const err = await fetchSubscriber("u", "sk", deaf, NOW, 50).catch((e: unknown) => e);
    expect(err).toMatchObject({ kind: "timeout" });
  });

  it("times out while reading a body that never ends", async () => {
    const stalled = (async () =>
      new Response(new ReadableStream({ start() {} }), { status: 200, headers: { "content-type": "application/json" } })) as unknown as typeof fetch;
    const err = await fetchSubscriber("u", "sk", stalled, NOW, 50).catch((e: unknown) => e);
    expect(err).toMatchObject({ kind: "timeout" });
  });

  it.each([
    ["429", 429, '{"code":7117}', "http"],
    ["500", 500, "oops", "http"],
    ["503", 503, "", "http"],
    ["invalid JSON", 200, "{not json", "invalid_json"],
    ["no subscriber", 200, '{"request_date":"x"}', "unexpected_shape"],
    ["array body", 200, "[]", "unexpected_shape"],
    ["entitlements not an object", 200, '{"subscriber":{"entitlements":[1,2]}}', "unexpected_shape"],
    ["non_subscriptions not an object", 200, '{"subscriber":{"entitlements":{},"non_subscriptions":"x"}}', "unexpected_shape"],
  ])("%s → RevenueCatError(%s)", async (_name, status, body, kind) => {
    const calls = { n: 0 };
    const err = await fetchSubscriber("u", "sk", answering(status, body, calls).fetch, NOW, 1000).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(RevenueCatError);
    expect((err as RevenueCatError).kind).toBe(kind);
    expect(calls.n).toBe(1); // never retried
  });

  it("network errors never carry the transport's message (it may contain the app user id)", async () => {
    const broken = (async (url: string) => {
      throw new TypeError(`fetch failed for ${url}`);
    }) as unknown as typeof fetch;
    const err = (await fetchSubscriber("cf_private-user", "sk", broken, NOW, 1000).catch((e: unknown) => e)) as RevenueCatError;
    expect(err.kind).toBe("network");
    expect(err.message).not.toContain("cf_private-user");
  });

  it("a spent budget fails without calling", async () => {
    const calls = { n: 0 };
    await expect(fetchSubscriber("u", "sk", answering(200, "{}", calls).fetch, NOW, 0)).rejects.toMatchObject({ kind: "timeout" });
    expect(calls.n).toBe(0);
  });
});

describe("RcBudget and RC_TIMEOUT_MS", () => {
  it("each call gets min(per-call timeout, time left)", () => {
    let t = 1000;
    const budget = new RcBudget(8000, 8000, () => t);
    expect(budget.nextTimeoutMs()).toBe(8000);
    t += 6500;
    expect(budget.nextTimeoutMs()).toBe(1500);
    t += 5000;
    expect(budget.nextTimeoutMs()).toBe(0);
  });

  it("RC_TIMEOUT_MS defaults to 8000 and is clamped", () => {
    expect(revenueCatTimeoutMs({})).toBe(8000);
    expect(revenueCatTimeoutMs({ RC_TIMEOUT_MS: "abc" })).toBe(8000);
    expect(revenueCatTimeoutMs({ RC_TIMEOUT_MS: "5000" })).toBe(5000);
    expect(revenueCatTimeoutMs({ RC_TIMEOUT_MS: "1" })).toBe(100);
    expect(revenueCatTimeoutMs({ RC_TIMEOUT_MS: "999999" })).toBe(30_000);
  });

  it("the refresh-on-empty only gets what is left of the request's budget", async () => {
    const { d1, env } = makeEnv();
    const who = await seedRcUser(d1, { granted: 5, used: 5 }); // cached, no credit left → refresh
    let t = 0;
    const budget = new RcBudget(5000, 5000, () => t);
    t = 4950; // 50 ms left of 5 s
    const rc = hanging();
    const started = Date.now();
    const res = await handleAnalyzePhoto(photoRequest(who), env, { ai: { fetch: fakeClaude().fetch }, fetchImpl: rc.fetch, rcBudget: budget, now });
    expect(res.status).toBe(502);
    expect(await res.json()).toMatchObject({ error: "entitlement_error" });
    expect(rc.seen.aborted).toBe(1);
    expect(Date.now() - started).toBeLessThan(2000); // ~50 ms, far from the 5 s per-call timeout
    expect(poolOf(d1, "test:user-1")).toEqual({ granted: 5, used: 5 });
    expect(usageOf(d1, "rc:user-1")).toBe(0);
    expect(usageOf(d1, "global")).toBe(0);
  });

  it("an analyze-photo request makes at most one RevenueCat call (a fresh lookup is never refreshed again)", async () => {
    const { d1, env } = makeEnv();
    await seedRcUser(d1, { granted: 5, used: 5, cacheExpiresAt: NOW - 1 }); // expired: the lookup is a call
    const calls = { n: 0 };
    const rc = answering(
      200,
      JSON.stringify(subscriber({ original: "user-1", entitlements: ["plus"], plus: [{ date: iso(NOW - 30 * DAY_MS), store: "test", txn: "user-1" }] })),
      calls,
    );
    const res = await handleAnalyzePhoto(photoRequest(await auth("user-1")), env, { ai: { fetch: fakeClaude().fetch }, fetchImpl: rc.fetch, now });
    expect(res.status).toBe(402);
    expect(calls.n).toBe(1);
  });
});

describe("routes: controlled failures, no credit consumed", () => {
  it.each([
    ["hanging", () => hanging().fetch],
    ["429", () => answering(429, "{}").fetch],
    ["500", () => answering(500, "x").fetch],
    ["invalid JSON", () => answering(200, "{nope").fetch],
    ["unexpected shape", () => answering(200, '{"subscriber":null}').fetch],
  ])("analyze-photo, cache miss, RevenueCat %s → 502 entitlement_error before anything is claimed", async (_name, make) => {
    const { d1, env } = makeEnv({ RC_TIMEOUT_MS: "100" });
    const claude = fakeClaude();
    const res = await handleAnalyzePhoto(photoRequest(await auth("new-user")), env, { ai: { fetch: claude.fetch }, fetchImpl: make(), now });
    expect(res.status).toBe(502);
    expect(await res.json()).toMatchObject({ error: "entitlement_error" });
    expect(claude.calls.n).toBe(0);
    expect(d1.query("SELECT COUNT(*) AS n FROM ai_requests")).toEqual([{ n: 0 }]);
    expect(d1.query("SELECT COUNT(*) AS n FROM usage")).toEqual([{ n: 0 }]);
    expect(d1.query("SELECT COUNT(*) AS n FROM entitlement_cache")).toEqual([{ n: 0 }]); // nothing cached
  });

  it("an expired cache is never served when RevenueCat fails", async () => {
    const { d1, env } = makeEnv({ RC_TIMEOUT_MS: "100" });
    const who = await seedRcUser(d1, { granted: 10, used: 0, cacheExpiresAt: NOW - 1 });
    const claude = fakeClaude();
    const res = await handleAnalyzePhoto(photoRequest(who), env, { ai: { fetch: claude.fetch }, fetchImpl: hanging().fetch, now });
    expect(res.status).toBe(502);
    expect(claude.calls.n).toBe(0);
    expect(poolOf(d1, "test:user-1")).toEqual({ granted: 10, used: 0 });
    // …and with RevenueCat back, the expired cache is refreshed.
    const ok = answering(200, JSON.stringify(plusSubscriber("user-1")));
    const again = await handleAnalyzePhoto(photoRequest(who), env, { ai: { fetch: claude.fetch }, fetchImpl: ok.fetch, now });
    expect(ok.calls.n).toBe(1);
    expect(again.status).toBe(200); // fresh data: an active Plus entitlement (its included pool)
    expect(poolOf(d1, "entitlement:user-1")).toEqual({ granted: 150, used: 1 });
  });

  it("/v1/credits: a hanging RevenueCat → 502 entitlement_error within the budget", async () => {
    const { env } = makeEnv({ RC_TIMEOUT_MS: "100" });
    const started = Date.now();
    await expect(handleCredits(creditsRequest(await auth("u")), env, { fetchImpl: hanging().fetch, now })).rejects.toMatchObject({
      status: 502,
      code: "entitlement_error",
    });
    expect(Date.now() - started).toBeLessThan(1000);
  });

  it(`refreshes stay limited (${RC_REFRESHES_PER_HOUR}/hour) even when RevenueCat fails; each failure is one call`, async () => {
    const { d1, env } = makeEnv({ DAILY_PHOTO_LIMIT: "100" });
    const who = await seedRcUser(d1, { granted: 5, used: 5 });
    const calls = { n: 0 };
    const failing = answering(500, "x", calls);
    const statuses: number[] = [];
    for (let i = 0; i < RC_REFRESHES_PER_HOUR + 2; i++) {
      d1.execSql("UPDATE entitlement_cache SET expires_at = ? WHERE app_user_id = 'user-1'", NOW + 3600_000);
      statuses.push((await handleAnalyzePhoto(photoRequest(who), env, { ai: { fetch: fakeClaude().fetch }, fetchImpl: failing.fetch, now })).status);
    }
    expect(calls.n).toBe(RC_REFRESHES_PER_HOUR);
    expect(statuses.slice(0, RC_REFRESHES_PER_HOUR).every((s) => s === 502)).toBe(true);
    expect(statuses.slice(RC_REFRESHES_PER_HOUR)).toEqual([402, 402]);
    expect(poolOf(d1, "test:user-1")).toEqual({ granted: 5, used: 5 });
    expect(usageOf(d1, "rc:user-1")).toBe(0);
    expect(usageOf(d1, "global")).toBe(0);
  });
});
