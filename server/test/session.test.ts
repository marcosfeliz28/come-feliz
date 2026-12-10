/**
 * Proof-of-possession sessions: POST /v1/session (Ed25519 over Web Crypto, anti-replay in D1, per-IP
 * limit), session tokens on the protected routes, and domain separation from the legacy coach tokens.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import worker from "../src/index";
import type { Env } from "../src/env";
import { bytesToBase64Url, stringToBase64Url } from "../src/lib/base64url";
import { hmacSha256 } from "../src/lib/crypto";
import { HttpError } from "../src/lib/http";
import { MAX_CLOCK_SKEW_MS, SESSION_TTL_MS, SESSIONS_PER_DEVICE_PER_HOUR, SESSIONS_PER_IP_PER_HOUR } from "../src/lib/session";
import { signSessionToken, signToken, verifySessionToken, verifyToken } from "../src/lib/token";
import { cleanup } from "../src/lib/usage";
import { handleAnalyzePhoto } from "../src/routes/analyze";
import { handleCredits } from "../src/routes/credits";
import { handleSession } from "../src/routes/session";
import {
  addCoach,
  auth,
  type Device,
  fakeClaude,
  fakeRevenueCat,
  makeEnv,
  newDevice,
  NOW,
  photoRequest,
  poolOf,
  sessionBody,
  sessionRequest,
  subscriber,
  TOKEN_SECRET,
} from "./helpers/setup";

const now = () => NOW;

beforeEach(() => {
  vi.spyOn(console, "log").mockImplementation(() => undefined);
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});
afterEach(() => vi.restoreAllMocks());

/** Calls POST /v1/session at `at` and returns status + JSON (errors included). */
async function session(env: Env, body: unknown, at = NOW, headers: Record<string, string> = {}) {
  try {
    const res = await handleSession(sessionRequest(body, headers), env, { now: () => at });
    return { status: res.status, json: (await res.json()) as Record<string, unknown> };
  } catch (err) {
    if (!(err instanceof HttpError)) throw err;
    return { status: err.status, json: { error: err.code, ...err.extra } as Record<string, unknown> };
  }
}

async function bearer(env: Env, device: Device, at = NOW): Promise<Record<string, string>> {
  const res = await session(env, await sessionBody(device, at), at);
  expect(res.status).toBe(200);
  return { Authorization: `Bearer ${res.json.token as string}` };
}

function creditsRequest(headers: Record<string, string>): Request {
  return new Request("https://worker.test/v1/credits", {
    method: "POST",
    headers: { "Content-Type": "application/json", "CF-Connecting-IP": "203.0.113.10", "cf-ray": "test-ray", ...headers },
  });
}

async function creditsStatus(env: Env, headers: Record<string, string>, fetchImpl: typeof fetch) {
  try {
    const res = await handleCredits(creditsRequest(headers), env, { fetchImpl, now });
    return { status: res.status, json: (await res.json()) as Record<string, unknown> };
  } catch (err) {
    if (!(err instanceof HttpError)) throw err;
    return { status: err.status, json: { error: err.code } as Record<string, unknown> };
  }
}

describe("POST /v1/session", () => {
  it("happy path: a valid signature gets a 1-hour session token for that app user id", async () => {
    const { d1, env } = makeEnv();
    const device = await newDevice();
    expect(device.appUserId).toMatch(/^cf_[A-Za-z0-9_-]{43}$/);

    const res = await session(env, await sessionBody(device));
    expect(res.status).toBe(200);
    expect(Object.keys(res.json).sort()).toEqual(["expiresAt", "token"]);
    expect(res.json.expiresAt).toBe(new Date(NOW + SESSION_TTL_MS).toISOString());
    const check = await verifySessionToken(res.json.token as string, TOKEN_SECRET, NOW);
    // Every token names its device, so each request can check that the device may still use the id.
    expect(check).toEqual({
      ok: true,
      payload: { typ: "session", sub: device.appUserId, dev: device.appUserId.slice(3), iat: NOW, exp: NOW + SESSION_TTL_MS },
    });
    expect(d1.query("SELECT app_user_id, last_timestamp FROM session_timestamps")).toEqual([
      { app_user_id: device.appUserId, last_timestamp: NOW },
    ]);
  });

  it("the token opens /v1/credits for that app user id (RevenueCat is asked with it)", async () => {
    const { env } = makeEnv();
    const device = await newDevice();
    const rc = fakeRevenueCat({ [device.appUserId]: subscriber({ original: device.appUserId, entitlements: ["basic", "plus"] }) });
    const res = await creditsStatus(env, await bearer(env, device), rc.fetch);
    expect(res).toMatchObject({ status: 200, json: { tier: "plus", credits: { granted: 150, remaining: 150 } } });
    expect(rc.calls).toEqual([device.appUserId]);
  });

  it("is routed by the Worker (real clock)", async () => {
    const { env } = makeEnv();
    const device = await newDevice();
    const ctx = { waitUntil: () => undefined, passThroughOnException: () => undefined } as unknown as ExecutionContext;
    const ok = await worker.fetch(sessionRequest(await sessionBody(device, Date.now())) as never, env, ctx);
    expect(ok.status).toBe(200);
    const stale = await worker.fetch(sessionRequest(await sessionBody(device, Date.now() - 10 * 60_000)) as never, env, ctx);
    expect(stale.status).toBe(401);
    expect(await stale.json()).toMatchObject({ error: "session_invalid", reason: "timestamp" });
    const get = await worker.fetch(new Request("https://worker.test/v1/session") as never, env, ctx);
    expect(get.status).toBe(405);
  });

  it("wrong signature → 401 session_invalid (signature); nothing is stored", async () => {
    const { d1, env } = makeEnv();
    const device = await newDevice();
    const other = await newDevice();
    // Signed over another timestamp.
    const moved = { ...(await sessionBody(device, NOW - 1)), timestamp: NOW };
    expect(await session(env, moved)).toMatchObject({ status: 401, json: { error: "session_invalid", reason: "signature" } });
    // Signed by another key.
    const forged = { ...(await sessionBody(device)), signature: (await sessionBody(other, NOW, { appUserId: device.appUserId })).signature };
    expect(await session(env, forged)).toMatchObject({ status: 401, json: { reason: "signature" } });
    // All-zero signature.
    const zeros = { ...(await sessionBody(device)), signature: bytesToBase64Url(new Uint8Array(64)) };
    expect(await session(env, zeros)).toMatchObject({ status: 401, json: { reason: "signature" } });
    expect(d1.query("SELECT * FROM session_timestamps")).toEqual([]);
  });

  it("appUserId that is not derived from the public key → 401 session_invalid (key_mismatch)", async () => {
    const { env } = makeEnv();
    const device = await newDevice();
    const victim = await newDevice();
    // Correctly signed by `device`, but claiming the victim's id.
    const body = await sessionBody(device, NOW, { appUserId: victim.appUserId });
    expect(await session(env, body)).toMatchObject({ status: 401, json: { error: "session_invalid", reason: "key_mismatch" } });
  });

  it("stale or future timestamps (more than 5 min away) → 401 with the server time", async () => {
    const { env } = makeEnv();
    const device = await newDevice();
    for (const ts of [NOW - MAX_CLOCK_SKEW_MS - 1, NOW + MAX_CLOCK_SKEW_MS + 1, NOW - 86_400_000]) {
      expect(await session(env, await sessionBody(device, ts))).toEqual({
        status: 401,
        json: { error: "session_invalid", reason: "timestamp", serverTime: NOW },
      });
    }
    // The edges are accepted.
    expect((await session(env, await sessionBody(device, NOW - MAX_CLOCK_SKEW_MS))).status).toBe(200);
    expect((await session(env, await sessionBody(device, NOW + MAX_CLOCK_SKEW_MS))).status).toBe(200);
  });

  it("replayed or older timestamps → 401 session_invalid (replay)", async () => {
    const { d1, env } = makeEnv();
    const device = await newDevice();
    const body = await sessionBody(device, NOW);
    expect((await session(env, body)).status).toBe(200);
    expect(await session(env, body)).toMatchObject({
      status: 401,
      json: { error: "session_invalid", reason: "replay", lastTimestamp: NOW },
    });
    expect(await session(env, await sessionBody(device, NOW - 1000))).toMatchObject({ status: 401, json: { reason: "replay" } });
    expect((await session(env, await sessionBody(device, NOW + 1))).status).toBe(200);
    expect(d1.query("SELECT last_timestamp FROM session_timestamps")).toEqual([{ last_timestamp: NOW + 1 }]);
  });

  it("the same signed request sent concurrently is accepted exactly once", async () => {
    const { env } = makeEnv();
    const device = await newDevice();
    const body = await sessionBody(device, NOW);
    const results = await Promise.all(Array.from({ length: 8 }, () => session(env, body)));
    expect(results.filter((r) => r.status === 200)).toHaveLength(1);
    expect(results.filter((r) => r.json.reason === "replay")).toHaveLength(7);
  });

  it("malformed bodies → 400 bad_request", async () => {
    const { env } = makeEnv();
    const device = await newDevice();
    const good = await sessionBody(device);
    const pub = good.publicKey as string;
    const sig = good.signature as string;
    const bad: unknown[] = [
      null,
      [],
      {},
      { ...good, appUserId: undefined },
      { ...good, appUserId: "user-1" },
      { ...good, appUserId: `${device.appUserId}A` },
      { ...good, appUserId: device.appUserId.replace("cf_", "CF_") },
      { ...good, publicKey: pub.slice(0, -1) },
      { ...good, publicKey: `${pub}AA` },
      { ...good, publicKey: pub.replace(/[A-Za-z0-9]$/, (c) => (c === "A" ? "B" : "A")) + "=" },
      { ...good, signature: sig.slice(0, -2) },
      { ...good, signature: 123 },
      { ...good, timestamp: String(NOW) },
      { ...good, timestamp: NOW + 0.5 },
      { ...good, timestamp: -1 },
      { ...good, timestamp: 0 },
      { ...good, timestamp: Number.MAX_SAFE_INTEGER + 2 },
    ];
    for (const body of bad) {
      expect(await session(env, body), JSON.stringify(body)).toMatchObject({ status: 400, json: { error: "bad_request" } });
    }
    // Non-canonical base64url: same bytes, different unused trailing bits (32 bytes → 2 spare bits).
    const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
    const spare = (text: string) => text.slice(0, -1) + ALPHABET[ALPHABET.indexOf(text.at(-1)!) ^ 1];
    expect(await session(env, { ...good, publicKey: spare(pub) })).toMatchObject({ status: 400, json: { error: "bad_request" } });
    expect(await session(env, { ...good, signature: spare(sig) })).toMatchObject({ status: 400, json: { error: "bad_request" } });
  });

  it(`allows ${SESSIONS_PER_IP_PER_HOUR} new devices per IP per hour by default; devices seen before don't use that budget (V07)`, async () => {
    expect(SESSIONS_PER_IP_PER_HOUR).toBeGreaterThanOrEqual(300);
    const limit = 5;
    const { env } = makeEnv({ SESSIONS_PER_IP_PER_HOUR: String(limit) });
    // A phone already in use behind the carrier's shared IP.
    const regular = await newDevice();
    expect((await session(env, await sessionBody(regular, NOW))).status).toBe(200);
    // New installs from the same IP: the budget fills up (the regular phone's first session counted).
    const statuses: number[] = [];
    for (let i = 0; i < limit + 1; i++) statuses.push((await session(env, await sessionBody(await newDevice(), NOW + i))).status);
    expect(statuses.filter((s) => s === 200)).toHaveLength(limit - 1);
    expect(statuses.slice(-2)).toEqual([429, 429]);
    // The phone seen before still gets its sessions from that IP.
    expect((await session(env, await sessionBody(regular, NOW + 100))).status).toBe(200);
    // Another IP is not affected; the next clock hour starts over.
    const other = await session(env, await sessionBody(await newDevice(), NOW + 200), NOW, { "CF-Connecting-IP": "198.51.100.7" , "cf-ray": "test-ray"});
    expect(other.status).toBe(200);
    expect((await session(env, await sessionBody(await newDevice(), NOW + 3_600_000), NOW + 3_600_000)).status).toBe(200);
  });

  it(`a known device has its own limit (${SESSIONS_PER_DEVICE_PER_HOUR} per hour by default)`, async () => {
    expect(SESSIONS_PER_DEVICE_PER_HOUR).toBe(30);
    const { env } = makeEnv({ SESSIONS_PER_DEVICE_PER_HOUR: "3" });
    const device = await newDevice();
    const statuses: number[] = [];
    // The first session is a new device (IP budget); then 3 as a known device.
    for (let i = 0; i < 5; i++) statuses.push((await session(env, await sessionBody(device, NOW + i))).status);
    expect(statuses).toEqual([200, 200, 200, 200, 429]);
    // Other phones are not affected.
    expect((await session(env, await sessionBody(await newDevice(), NOW + 10))).status).toBe(200);
  });

  it("a 429 is logged with the limiter's name only, never the IP or the device", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const { env } = makeEnv({ SESSIONS_PER_IP_PER_HOUR: "1" });
    expect((await session(env, await sessionBody(await newDevice(), NOW))).status).toBe(200);
    const device = await newDevice();
    expect((await session(env, await sessionBody(device, NOW + 1))).status).toBe(429);
    expect(warn).toHaveBeenCalledWith({ event: "rate_limited", limiter: "session_ip" });
    const logged = JSON.stringify(warn.mock.calls);
    expect(logged).not.toContain("203.0.113.10");
    expect(logged).not.toContain(device.appUserId.slice(3));
    warn.mockRestore();
  });

  it("bad signatures count against the IP's budget", async () => {
    const { env } = makeEnv({ SESSIONS_PER_IP_PER_HOUR: "2" });
    const device = await newDevice();
    const forged = { ...(await sessionBody(device, NOW)), timestamp: NOW + 1 };
    expect(await session(env, forged)).toMatchObject({ status: 401, json: { reason: "signature" } });
    expect(await session(env, forged)).toMatchObject({ status: 401, json: { reason: "signature" } });
    expect((await session(env, forged)).status).toBe(429);
    expect((await session(env, await sessionBody(await newDevice(), NOW))).status).toBe(429);
  });

  it("the daily cleanup drops timestamps older than 1 day (their replays are stale anyway)", async () => {
    const { d1, env } = makeEnv();
    d1.execSql("INSERT INTO session_timestamps VALUES ('cf_old', ?, ?)", NOW - 2 * 86_400_000, NOW - 2 * 86_400_000);
    d1.execSql("INSERT INTO session_timestamps VALUES ('cf_new', ?, ?)", NOW - 3_600_000, NOW - 3_600_000);
    await cleanup(env.DB, NOW);
    expect(d1.query("SELECT app_user_id FROM session_timestamps")).toEqual([{ app_user_id: "cf_new" }]);
  });

  it("without TOKEN_SECRET → 503 not_configured", async () => {
    const { env } = makeEnv({ TOKEN_SECRET: "" });
    const device = await newDevice();
    expect(await session(env, await sessionBody(device))).toMatchObject({ status: 503, json: { error: "not_configured" } });
  });
});

describe("session tokens on the protected routes", () => {
  const rcFor = (id: string) => fakeRevenueCat({ [id]: subscriber({ original: id, entitlements: ["basic", "plus"] }) });

  async function analyzeError(env: Env, headers: Record<string, string>) {
    const claude = fakeClaude();
    const res = await handleAnalyzePhoto(photoRequest(headers), env, { ai: { fetch: claude.fetch }, fetchImpl: rcFor("u").fetch, now });
    expect(claude.calls.n).toBe(0);
    return { status: res.status, error: ((await res.json()) as { error: string }).error };
  }

  it("missing bearer → 401 session_required (X-App-User-Id and other schemes do not count)", async () => {
    const { env } = makeEnv();
    const cases: Array<Record<string, string>> = [
      {},
      { "X-App-User-Id": "u" },
      { Authorization: "Basic dTpw" },
      { Authorization: "Bearer" },
      { Authorization: "Bearer " },
      { Authorization: "u" },
    ];
    for (const headers of cases) {
      expect(await analyzeError(env, headers)).toEqual({ status: 401, error: "session_required" });
      expect((await creditsStatus(env, headers, rcFor("u").fetch)).json.error).toBe("session_required");
    }
  });

  it("the Bearer scheme is case-insensitive", async () => {
    const { env } = makeEnv();
    const token = (await auth("u")).Authorization!.slice("Bearer ".length);
    const res = await creditsStatus(env, { Authorization: `bearer ${token}` }, rcFor("u").fetch);
    expect(res.status).toBe(200);
  });

  it("expired token → 401 session_expired", async () => {
    const { env } = makeEnv();
    const expired = await auth("u", { iat: NOW - SESSION_TTL_MS, exp: NOW });
    expect(await analyzeError(env, expired)).toEqual({ status: 401, error: "session_expired" });
    expect((await creditsStatus(env, expired, rcFor("u").fetch)).json.error).toBe("session_expired");
  });

  it("tampered token or another secret → 401 session_invalid", async () => {
    const { env } = makeEnv();
    const token = (await auth("u")).Authorization!.slice("Bearer ".length);
    const [, sig] = token.split(".");
    const otherSub = stringToBase64Url(JSON.stringify({ typ: "session", sub: "victim", iat: NOW, exp: NOW + SESSION_TTL_MS }));
    const otherSecret = await signSessionToken({ typ: "session", sub: "u", iat: NOW, exp: NOW + SESSION_TTL_MS }, "another-secret");
    const flipped = token.slice(0, 10) + (token[10] === "A" ? "B" : "A") + token.slice(11);
    for (const bad of [`${otherSub}.${sig}`, otherSecret, flipped, `${token}.x`, `${otherSub}.`, "x".repeat(3000)]) {
      expect(await analyzeError(env, { Authorization: `Bearer ${bad}` })).toEqual({ status: 401, error: "session_invalid" });
    }
  });

  it("domain separation: a legacy coach token is never a session, and a session is never a coach token", async () => {
    const { d1, env } = makeEnv({ COACH_CODES_ENABLED: "true" });
    const coachToken = await addCoach(d1);
    // Coach token as a session.
    expect(await analyzeError(env, { Authorization: `Bearer ${coachToken}` })).toEqual({ status: 401, error: "session_invalid" });
    expect((await verifySessionToken(coachToken, TOKEN_SECRET, NOW)).ok).toBe(false);

    // Session token as a coach token: not a coach identity, and without a bearer → session_required.
    const sessionToken = (await auth("u")).Authorization!.slice("Bearer ".length);
    expect((await verifyToken(sessionToken, TOKEN_SECRET, NOW)).ok).toBe(false);
    expect(await analyzeError(env, { "X-Coach-Token": sessionToken })).toEqual({ status: 401, error: "session_required" });

    // Same secret, session-shaped payload but a coach-domain MAC (no "session." prefix) → invalid.
    const body = stringToBase64Url(JSON.stringify({ typ: "session", sub: "u", iat: NOW, exp: NOW + SESSION_TTL_MS }));
    const coachMac = bytesToBase64Url(await hmacSha256(TOKEN_SECRET, body));
    expect((await verifySessionToken(`${body}.${coachMac}`, TOKEN_SECRET, NOW)).ok).toBe(false);

    // Session-domain MAC but the wrong typ → invalid.
    const refresh = stringToBase64Url(JSON.stringify({ typ: "refresh", sub: "u", iat: NOW, exp: NOW + SESSION_TTL_MS }));
    const sessionMac = bytesToBase64Url(await hmacSha256(TOKEN_SECRET, `session.${refresh}`));
    expect((await verifySessionToken(`${refresh}.${sessionMac}`, TOKEN_SECRET, NOW)).ok).toBe(false);

    // Coach payload with a session-domain MAC → not a coach token either.
    const coachBody = stringToBase64Url(JSON.stringify({ cid: "code-1", did: "device-0001", tier: "coach", exp: NOW + 1000 }));
    const crossMac = bytesToBase64Url(await hmacSha256(TOKEN_SECRET, `session.${coachBody}`));
    expect((await verifyToken(`${coachBody}.${crossMac}`, TOKEN_SECRET, NOW)).ok).toBe(false);
    expect((await verifyToken(await signToken({ cid: "code-1", did: "device-0001", tier: "coach", exp: NOW + 1000 }, TOKEN_SECRET), TOKEN_SECRET, NOW)).ok).toBe(true);
  });

  it("identity comes from headers before the body is read", async () => {
    const { env } = makeEnv();
    const expired = await auth("u", { exp: NOW });
    let pulled = 0;
    const stream = new ReadableStream<Uint8Array>({
      pull(controller) {
        pulled++;
        controller.enqueue(new Uint8Array(64 * 1024));
      },
    });
    const request = new Request("https://worker.test/v1/analyze-photo", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Idempotency-Key": "abcdef12-0000", ...expired },
      body: stream,
      duplex: "half",
    } as RequestInit);
    const res = await handleAnalyzePhoto(request, env, { ai: { fetch: fakeClaude().fetch }, now });
    expect(res.status).toBe(401);
    expect(pulled).toBeLessThanOrEqual(1);
  });

  it("TOKEN_SECRET missing → 503 not_configured", async () => {
    const { env } = makeEnv({ TOKEN_SECRET: undefined });
    expect(await analyzeError(env, await auth("u"))).toEqual({ status: 503, error: "not_configured" });
  });
});

describe("audit acceptance: knowing a real appUserId without the private key gives no access", () => {
  it("to credits or analysis, whatever the attacker tries", async () => {
    const { d1, env } = makeEnv();
    const victim = await newDevice();
    const attacker = await newDevice();
    const plans = {
      [victim.appUserId]: subscriber({
        original: victim.appUserId,
        entitlements: ["basic", "plus"],
        plus: [{ date: "2026-09-01T00:00:00Z", txn: "victim-plus" }],
        packs: [{ date: "2026-09-10T00:00:00Z", txn: "victim-pack" }],
      }),
    };
    const rc = fakeRevenueCat(plans);
    const claude = fakeClaude({ delayMs: 0 });
    const deps = { ai: { fetch: claude.fetch }, fetchImpl: rc.fetch, now };

    // The victim, with the key, uses one credit.
    const capturedBody = await sessionBody(victim, NOW);
    const victimAuth = { Authorization: `Bearer ${((await session(env, capturedBody)).json.token as string)}` };
    expect((await handleAnalyzePhoto(photoRequest(victimAuth), env, deps)).status).toBe(200);
    expect(poolOf(d1, "app_store:victim-plus")).toEqual({ granted: 150, used: 1 });
    expect(claude.calls.n).toBe(1);

    // The attacker knows the victim's appUserId (and even the public key), not the private key.
    const attempts: Array<[string, Record<string, string>]> = [
      ["X-App-User-Id", { "X-App-User-Id": victim.appUserId }],
      ["forged token (wrong secret)", { Authorization: `Bearer ${await signSessionToken({ typ: "session", sub: victim.appUserId, iat: NOW, exp: NOW + SESSION_TTL_MS }, "guess")}` }],
      ["unsigned token", { Authorization: `Bearer ${stringToBase64Url(JSON.stringify({ typ: "session", sub: victim.appUserId, iat: NOW, exp: NOW + 3_600_000 }))}.` }],
    ];
    for (const [name, headers] of attempts) {
      const analyze = await handleAnalyzePhoto(photoRequest(headers), env, deps);
      expect(analyze.status, name).toBe(401);
      expect((await creditsStatus(env, headers, rc.fetch)).status, name).toBe(401);
    }

    // No session can be obtained for the victim's id without the key.
    const withOwnKey = await sessionBody(attacker, NOW + 1, { appUserId: victim.appUserId });
    expect((await session(env, withOwnKey, NOW + 1)).json.reason).toBe("key_mismatch");
    const withVictimKey = { ...(await sessionBody(attacker, NOW + 2, { appUserId: victim.appUserId })), publicKey: victim.publicKey };
    expect((await session(env, withVictimKey, NOW + 2)).json.reason).toBe("signature");
    // A captured session request cannot be replayed (not even a minute later, within the window).
    expect((await session(env, capturedBody, NOW + 60_000)).json.reason).toBe("replay");

    // The attacker's own valid session only reaches the attacker's own (empty) RevenueCat account.
    const attackerAuth = await bearer(env, attacker, NOW + 3);
    const own = await handleAnalyzePhoto(photoRequest(attackerAuth), env, deps);
    expect(own.status).toBe(401);
    expect(await own.json()).toMatchObject({ error: "not_entitled" });
    expect((await creditsStatus(env, attackerAuth, rc.fetch)).json).toMatchObject({ tier: "free", credits: { granted: 0 } });

    // Nothing of the victim's was touched.
    expect(claude.calls.n).toBe(1);
    expect(poolOf(d1, "app_store:victim-plus")).toEqual({ granted: 150, used: 1 });
    expect(poolOf(d1, "app_store:victim-pack")).toEqual({ granted: 100, used: 0 });
    expect(d1.query("SELECT usage_key, count FROM usage WHERE usage_key NOT LIKE 'attempts:%' AND usage_key != 'global'")).toEqual([
      { usage_key: `rc:${victim.appUserId}`, count: 1 },
    ]);
  });
});
