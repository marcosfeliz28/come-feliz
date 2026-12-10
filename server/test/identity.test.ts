/**
 * Identity resolution: both headers, canonical RevenueCat id, caches and the per-IP lookup limit.
 * Also checks the order of work in analyze-photo (identity before the body is read).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { hourBucket } from "../src/lib/dates";
import { readBodyLimited } from "../src/lib/http";
import { RC_LOOKUPS_PER_HOUR, resolveIdentity } from "../src/lib/identity";
import { cacheExpiry, NEGATIVE_CACHE_MS, parseSubscriber, POSITIVE_CACHE_MS } from "../src/lib/revenuecat";
import { handleAnalyzePhoto } from "../src/routes/analyze";
import {
  addCoach,
  auth,
  fakeClaude,
  fakeRevenueCat,
  makeEnv,
  NOW,
  photoRequest,
  plusSubscriber,
  seedRcUser,
  usageOf,
} from "./helpers/setup";

beforeEach(() => {
  vi.spyOn(console, "log").mockImplementation(() => undefined);
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});
afterEach(() => vi.restoreAllMocks());

const req = (headers: Record<string, string>) =>
  new Request("https://worker.test/v1/analyze-photo", {
    method: "POST",
    headers: { "CF-Connecting-IP": "198.51.100.20", "cf-ray": "test-ray", ...headers },
  });

describe("both identity headers (legacy coach codes enabled)", () => {
  it("valid coach token wins; RevenueCat is not called", async () => {
    const { d1, env } = makeEnv({ COACH_CODES_ENABLED: "true" });
    const token = await addCoach(d1);
    const rc = fakeRevenueCat({ user1: plusSubscriber("user1") });
    const id = await resolveIdentity(req({ "X-Coach-Token": token, ...(await auth("user1")) }), env, NOW, { fetchImpl: rc.fetch });
    expect(id).toMatchObject({ kind: "coach", usageKey: "code:code-1" });
    expect(rc.calls).toHaveLength(0);
  });

  it("invalid/revoked coach token falls back to RevenueCat", async () => {
    const { d1, env } = makeEnv({ COACH_CODES_ENABLED: "true" });
    const token = await addCoach(d1);
    d1.execSql("UPDATE codes SET revoked = 1");
    const rc = fakeRevenueCat({ user1: plusSubscriber("user1") });
    const id = await resolveIdentity(req({ "X-Coach-Token": token, ...(await auth("user1")) }), env, NOW, { fetchImpl: rc.fetch });
    expect(id).toMatchObject({ kind: "revenuecat", usageKey: "rc:user1" });
    expect(rc.calls).toEqual(["user1"]);

    const garbage = await resolveIdentity(req({ "X-Coach-Token": "not.a-token", ...(await auth("user1")) }), env, NOW, {
      fetchImpl: rc.fetch,
    });
    expect(garbage.kind).toBe("revenuecat");
  });

  it("invalid coach token and a free RevenueCat user → 401 not_entitled", async () => {
    const { env } = makeEnv();
    const rc = fakeRevenueCat();
    await expect(
      resolveIdentity(req({ "X-Coach-Token": "x.y", ...(await auth("free-user")) }), env, NOW, { fetchImpl: rc.fetch }),
    ).rejects.toMatchObject({ status: 401, code: "not_entitled" });
  });
});

describe("canonical RevenueCat id", () => {
  it("uses subscriber.original_app_user_id as the quota key, so aliases share one quota", async () => {
    const { d1, env } = makeEnv();
    const original = "$RCAnonymousID:original123";
    const rc = fakeRevenueCat({
      "$RCAnonymousID:alias-a": plusSubscriber(original),
      "$RCAnonymousID:alias-b": plusSubscriber(original),
    });
    const a = await resolveIdentity(req(await auth("$RCAnonymousID:alias-a")), env, NOW, { fetchImpl: rc.fetch });
    const b = await resolveIdentity(req(await auth("$RCAnonymousID:alias-b")), env, NOW, { fetchImpl: rc.fetch });
    expect(a.usageKey).toBe(`rc:${original}`);
    expect(b.usageKey).toBe(`rc:${original}`);

    // Cached with the canonical id.
    const cached = d1.query("SELECT app_user_id, tier, canonical_id FROM entitlement_cache ORDER BY app_user_id");
    expect(cached).toEqual([
      { app_user_id: "$RCAnonymousID:alias-a", tier: "plus", canonical_id: original },
      { app_user_id: "$RCAnonymousID:alias-b", tier: "plus", canonical_id: original },
    ]);
    const again = await resolveIdentity(req(await auth("$RCAnonymousID:alias-a")), env, NOW + 1000, { fetchImpl: rc.fetch });
    expect(again.usageKey).toBe(`rc:${original}`);
    expect(rc.calls).toHaveLength(2);
  });

  it("aliases hit one shared daily quota in analyze-photo", async () => {
    const { d1, env } = makeEnv({ DAILY_PHOTO_LIMIT: "1" });
    const rc = fakeRevenueCat({ alias1: plusSubscriber("canon"), alias2: plusSubscriber("canon") });
    const claude = fakeClaude();
    const deps = { fetchImpl: rc.fetch, ai: { fetch: claude.fetch }, now: () => NOW };
    const r1 = await handleAnalyzePhoto(photoRequest(await auth("alias1")), env, deps);
    const r2 = await handleAnalyzePhoto(photoRequest(await auth("alias2")), env, deps);
    expect([r1.status, r2.status]).toEqual([200, 429]);
    expect(usageOf(d1, "rc:canon")).toBe(1);
  });

  it("falls back to the sent id when original_app_user_id is missing", () => {
    expect(parseSubscriber({ subscriber: { entitlements: {} } }, NOW).canonicalId).toBeNull();
  });
});

describe("RevenueCat cache", () => {
  it("negative results are cached for 60 s", async () => {
    const { env } = makeEnv();
    const rc = fakeRevenueCat();
    const who = await auth("free-user");
    const call = (t: number) =>
      resolveIdentity(req(who), env, t, { fetchImpl: rc.fetch }).catch((e: { code: string }) => e.code);
    expect(await call(NOW)).toBe("not_entitled");
    expect(await call(NOW + 30_000)).toBe("not_entitled");
    expect(rc.calls).toHaveLength(1);
    expect(await call(NOW + NEGATIVE_CACHE_MS + 1)).toBe("not_entitled");
    expect(rc.calls).toHaveLength(2);
  });

  it("positive results are cached for 1 hour at most", async () => {
    const { env } = makeEnv();
    const rc = fakeRevenueCat({ u: plusSubscriber("u") });
    const who = await auth("u");
    const call = (t: number) => resolveIdentity(req(who), env, t, { fetchImpl: rc.fetch });
    await call(NOW);
    await call(NOW + POSITIVE_CACHE_MS - 1);
    expect(rc.calls).toHaveLength(1);
    await call(NOW + POSITIVE_CACHE_MS + 1);
    expect(rc.calls).toHaveLength(2);
  });

  it("never caches beyond the end of access (entitlement expiry or Coach months)", () => {
    const soon = new Date(NOW + 10 * 60_000).toISOString();
    expect(cacheExpiry(parseSubscriber(plusSubscriber("u", soon), NOW), null, NOW)).toBe(Date.parse(soon));
    expect(cacheExpiry(parseSubscriber(plusSubscriber("u", null), NOW), null, NOW)).toBe(NOW + POSITIVE_CACHE_MS);
    const far = new Date(NOW + 30 * 86_400_000).toISOString();
    expect(cacheExpiry(parseSubscriber(plusSubscriber("u", far), NOW), null, NOW)).toBe(NOW + POSITIVE_CACHE_MS);
    const none = parseSubscriber({ subscriber: { entitlements: {} } }, NOW);
    expect(cacheExpiry(none, null, NOW)).toBe(NOW + NEGATIVE_CACHE_MS);
    // Coach months only: capped by their end.
    expect(cacheExpiry(none, NOW + 20 * 60_000, NOW)).toBe(NOW + 20 * 60_000);
    expect(cacheExpiry(none, NOW - 1, NOW)).toBe(NOW + NEGATIVE_CACHE_MS);
  });
});

describe("per-IP RevenueCat lookup limit", () => {
  it(`allows ${RC_LOOKUPS_PER_HOUR} cache misses per IP per hour, even concurrently`, async () => {
    const { d1, env } = makeEnv();
    const rc = fakeRevenueCat();
    const callers = await Promise.all(Array.from({ length: RC_LOOKUPS_PER_HOUR + 10 }, (_, i) => auth(`random-${i}`)));
    const results = await Promise.all(
      callers.map((who) =>
        resolveIdentity(req(who), env, NOW, { fetchImpl: rc.fetch }).catch((e: { code: string }) => e.code),
      ),
    );
    expect(rc.calls).toHaveLength(RC_LOOKUPS_PER_HOUR);
    expect(results.filter((r) => r === "too_many_requests")).toHaveLength(10);
    expect(results.filter((r) => r === "not_entitled")).toHaveLength(RC_LOOKUPS_PER_HOUR);
    expect(d1.query("SELECT count FROM redeem_attempts WHERE ip = ? AND hour = ?", "rc-lookup:198.51.100.20", hourBucket(NOW)))
      .toEqual([{ count: RC_LOOKUPS_PER_HOUR }]);
  });

  it("cache hits do not count", async () => {
    const { d1, env } = makeEnv();
    const rc = fakeRevenueCat({ u: plusSubscriber("u") });
    for (let i = 0; i < 5; i++) await resolveIdentity(req(await auth("u")), env, NOW, { fetchImpl: rc.fetch });
    // One cache miss: counted once per IP and once in the hourly total (M-1).
    expect(d1.query("SELECT ip, count FROM redeem_attempts ORDER BY ip")).toEqual([
      { ip: "rc-lookup-total", count: 1 },
      { ip: expect.stringMatching(/^rc-lookup:/), count: 1 },
    ]);
  });
});

describe("order of work in analyze-photo", () => {
  function trackedBody(totalBytes: number, chunk = 64 * 1024) {
    const state = { pulled: 0 };
    let sent = 0;
    const stream = new ReadableStream<Uint8Array>({
      pull(controller) {
        state.pulled++;
        if (sent >= totalBytes) return controller.close();
        const size = Math.min(chunk, totalBytes - sent);
        sent += size;
        controller.enqueue(new Uint8Array(size).fill(0x41));
      },
    });
    return { stream, state };
  }

  it("rejects a caller without identity before reading the body", async () => {
    const { env } = makeEnv();
    const { stream, state } = trackedBody(10_000_000);
    const request = new Request("https://worker.test/v1/analyze-photo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: stream,
      duplex: "half",
    } as RequestInit);
    const res = await handleAnalyzePhoto(request, env, { ai: { fetch: fakeClaude().fetch }, now: () => NOW });
    expect(res.status).toBe(401);
    expect(state.pulled).toBeLessThanOrEqual(1); // at most the stream's initial pull; never drained
  });

  it("stops reading a streamed body as soon as it exceeds the byte limit", async () => {
    const { d1, env } = makeEnv();
    const who = await seedRcUser(d1);
    const { stream, state } = trackedBody(50_000_000);
    const request = new Request("https://worker.test/v1/analyze-photo", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Idempotency-Key": "stream-test-0001", ...who },
      body: stream,
      duplex: "half",
    } as RequestInit);
    const claude = fakeClaude();
    const res = await handleAnalyzePhoto(request, env, { ai: { fetch: claude.fetch }, now: () => NOW });
    expect(res.status).toBe(413);
    expect(((await res.json()) as { error: string }).error).toBe("image_too_large");
    expect(state.pulled).toBeLessThan(40); // ~2.06 MB / 64 KB ≈ 33 chunks, not 760
    expect(claude.calls.n).toBe(0);
  });

  it("counts bytes, not characters", async () => {
    const text = "ñ".repeat(600); // 600 characters, 1200 bytes
    const ok = new Request("https://w.test/", { method: "POST", body: text });
    expect((await readBodyLimited(ok, 1200)).byteLength).toBe(1200);
    const tooBig = new Request("https://w.test/", { method: "POST", body: text });
    await expect(readBodyLimited(tooBig, 1000)).rejects.toMatchObject({ status: 413 });
  });

  it("rejects a declared Content-Length above the limit without reading", async () => {
    const request = new Request("https://w.test/", {
      method: "POST",
      headers: { "Content-Length": "5000000" },
      body: "{}",
    });
    await expect(readBodyLimited(request, 1000, "image_too_large")).rejects.toMatchObject({
      status: 413,
      code: "image_too_large",
    });
  });
});
