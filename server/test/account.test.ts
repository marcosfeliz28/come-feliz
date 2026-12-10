/**
 * Optional linked accounts (routes/account.ts, lib/accounts.ts) with real SQL on SQLite, fake
 * Apple/Google keys (test/helpers/oidc.ts) and real Ed25519 device keys: linking, switched devices
 * opening sessions for the account, the attacker who only knows an app user id, unlink, delete (with
 * optional Apple token revocation), single use of nonces and tokens, and rate limits.
 */
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import worker from "../src/index";
import type { Env } from "../src/env";
import { cleanupAccounts, NONCE_TTL_MS } from "../src/lib/accounts";
import { APPLE_REVOKE_URL, APPLE_TOKEN_URL } from "../src/lib/appleRevoke";
import { base64UrlToBytes, base64UrlToString } from "../src/lib/base64url";
import { HttpError } from "../src/lib/http";
import { JwksCache, type Provider } from "../src/lib/oidc";
import { signSessionToken, verifySessionToken } from "../src/lib/token";
import {
  ACCOUNT_REQUESTS_PER_IP_PER_HOUR,
  type AccountDeps,
  handleAccountDelete,
  handleAccountDevices,
  handleAccountLink,
  handleAccountNonce,
  handleAccountRevoke,
  handleAccountUnlink,
  NONCES_PER_USER_PER_HOUR,
} from "../src/routes/account";
import { handleCredits } from "../src/routes/credits";
import { handleSession } from "../src/routes/session";
import { APPLE_AUD, claimsFor, fakeJwks, GOOGLE_WEB_CLIENT, type RsaKey, rsaKey, signJwt } from "./helpers/oidc";
import { FakeD1 } from "./helpers/d1";
import { type Device, fakeRevenueCat, makeEnv, newDevice, NOW, sessionBody, sessionRequest, subscriber, TOKEN_SECRET } from "./helpers/setup";

type Handler = (request: Request, env: Env, deps?: AccountDeps) => Promise<Response>;
type Result = { status: number; json: Record<string, unknown> };

let appleKey: RsaKey;
let googleKey: RsaKey;
let forgedKey: RsaKey;

beforeAll(async () => {
  [appleKey, googleKey, forgedKey] = await Promise.all([rsaKey("apple-k1"), rsaKey("google-k1"), rsaKey("apple-k1")]);
});

const logs: unknown[][] = [];
beforeEach(() => {
  logs.length = 0;
  for (const level of ["log", "warn", "error"] as const) {
    vi.spyOn(console, level).mockImplementation((...args: unknown[]) => {
      logs.push(args);
    });
  }
});
afterEach(() => vi.restoreAllMocks());

let ipCounter = 0;
/** A new client IP for each request (so the per-IP limits only matter where a test wants them to). */
const freshIp = () => {
  ipCounter++;
  return `10.${(ipCounter >> 16) & 255}.${(ipCounter >> 8) & 255}.${ipCounter & 255}`;
};

function world(overrides: Partial<Env> = {}) {
  const { d1, env } = makeEnv({ APPLE_BUNDLE_ID: APPLE_AUD, GOOGLE_CLIENT_IDS: GOOGLE_WEB_CLIENT, ...overrides });
  const jwks = fakeJwks({ apple: [appleKey], google: [googleKey] });
  const state = { now: NOW, ts: NOW };
  const deps = (): AccountDeps => ({ now: () => state.now, fetchImpl: jwks.fetch, jwksCache: cache });
  const cache = new JwksCache();
  return { d1, env, jwks, state, deps };
}
type World = ReturnType<typeof world>;

async function run(fn: () => Promise<Response>): Promise<Result> {
  try {
    const res = await fn();
    return { status: res.status, json: (await res.json()) as Record<string, unknown> };
  } catch (err) {
    if (!(err instanceof HttpError)) throw err;
    return { status: err.status, json: { error: err.code, ...err.extra } };
  }
}

function post(path: string, headers: Record<string, string>, body?: unknown, ip = freshIp()): Request {
  return new Request(`https://worker.test${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "CF-Connecting-IP": ip, "cf-ray": "test-ray", ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

const call = (w: World, handler: Handler, path: string, headers: Record<string, string>, body?: unknown, ip?: string) =>
  run(() => handler(post(path, headers, body, ip), w.env, w.deps()));

/** POST /v1/session request signed by `device` for `appUserId`. */
async function sessionRequestFor(device: Device, ts: number, appUserId: string): Promise<Request> {
  return sessionRequest(await sessionBody(device, ts, { appUserId }), { "CF-Connecting-IP": freshIp() , "cf-ray": "test-ray"});
}

/** POST /v1/session signed by `device` for `appUserId` (its own id by default). */
async function openSession(w: World, device: Device, appUserId = device.appUserId): Promise<Result> {
  const ts = (w.state.ts = Math.max(w.state.ts + 1, w.state.now));
  const request = await sessionRequestFor(device, ts, appUserId);
  return run(() => handleSession(request, w.env, { now: () => w.state.now }));
}

async function bearer(w: World, device: Device, appUserId = device.appUserId): Promise<Record<string, string>> {
  const res = await openSession(w, device, appUserId);
  expect(res.status, JSON.stringify(res.json)).toBe(200);
  return { Authorization: `Bearer ${res.json.token as string}` };
}

async function nonceFor(w: World, auth: Record<string, string>): Promise<string> {
  const res = await call(w, handleAccountNonce, "/v1/account/nonce", auth);
  expect(res.status, JSON.stringify(res.json)).toBe(200);
  return res.json.nonce as string;
}

interface TokenOpts {
  key?: RsaKey;
  /** Nonce claim: default the server nonce for Apple and none for Google. */
  tokenNonce?: string | null;
  iat?: number;
  aud?: string;
}

async function idToken(w: World, provider: Provider, subject: string, nonce: string, opts: TokenOpts = {}): Promise<string> {
  const key = opts.key ?? (provider === "apple" ? appleKey : googleKey);
  const tokenNonce = opts.tokenNonce !== undefined ? opts.tokenNonce : provider === "apple" ? nonce : null;
  return signJwt(key, claimsFor(provider, subject, { nonce: tokenNonce, iat: opts.iat ?? w.state.now, aud: opts.aud }));
}

/** nonce → token → POST /v1/account/link. */
async function link(w: World, auth: Record<string, string>, provider: Provider, subject: string, opts: TokenOpts = {}): Promise<Result> {
  const nonce = await nonceFor(w, auth);
  const token = await idToken(w, provider, subject, nonce, opts);
  return call(w, handleAccountLink, "/v1/account/link", auth, { provider, idToken: token, nonce });
}

async function del(w: World, auth: Record<string, string>, provider: Provider, subject: string, extra: Record<string, unknown> = {}) {
  const nonce = await nonceFor(w, auth);
  const token = await idToken(w, provider, subject, nonce);
  return call(w, handleAccountDelete, "/v1/account/delete", auth, { provider, idToken: token, nonce, ...extra });
}

function creditsRequest(headers: Record<string, string>): Request {
  return new Request("https://worker.test/v1/credits", { method: "POST", headers: { "CF-Connecting-IP": freshIp(), "cf-ray": "test-ray", ...headers } });
}

const APPLE_SUB = "001234.5c6f0e0a7b1c4d7e8f9a0b1c2d3e4f50.1234";
const GOOGLE_SUB = "109876543210987654321";

describe("POST /v1/account/nonce", () => {
  it("returns a single-use 10-minute nonce bound to the session, stored only as a hash", async () => {
    const w = world();
    const a = await newDevice();
    const res = await call(w, handleAccountNonce, "/v1/account/nonce", await bearer(w, a));
    expect(res.status).toBe(200);
    expect(res.json.nonce).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(res.json.expiresAt).toBe(new Date(NOW + NONCE_TTL_MS).toISOString());
    const rows = w.d1.query("SELECT * FROM auth_nonces");
    expect(rows).toEqual([{ nonce_hash: expect.any(String), app_user_id: a.appUserId, expires_at: NOW + NONCE_TTL_MS }]);
    expect(JSON.stringify(rows)).not.toContain(res.json.nonce as string);
  });

  it("requires a session; a provider that is not configured → 503 before the user signs in", async () => {
    const w = world({ GOOGLE_CLIENT_IDS: "" });
    expect(await call(w, handleAccountNonce, "/v1/account/nonce", {})).toMatchObject({ status: 401, json: { error: "session_required" } });
    const auth = await bearer(w, await newDevice());
    expect(await call(w, handleAccountNonce, "/v1/account/nonce", auth, { provider: "google" })).toMatchObject({
      status: 503,
      json: { error: "not_configured" },
    });
    expect(await call(w, handleAccountNonce, "/v1/account/nonce", auth, { provider: "facebook" })).toMatchObject({ status: 400 });
    expect((await call(w, handleAccountNonce, "/v1/account/nonce", auth, { provider: "apple" })).status).toBe(200);
  });
});

describe("POST /v1/account/link", () => {
  it("a new Apple identity creates an account whose purchases id is this device's id (no email stored)", async () => {
    const w = world();
    const a = await newDevice();
    const res = await link(w, await bearer(w, a), "apple", APPLE_SUB);
    expect(res).toEqual({ status: 200, json: { appUserId: a.appUserId, switched: false } });
    expect(w.d1.query("SELECT app_user_id FROM accounts")).toEqual([{ app_user_id: a.appUserId }]);
    expect(w.d1.query("SELECT provider, subject FROM account_identities")).toEqual([{ provider: "apple", subject: APPLE_SUB }]);
    expect(w.d1.query("SELECT key_hash, last_seen FROM account_devices")).toEqual([{ key_hash: a.appUserId.slice(3), last_seen: NOW }]);
    const everything = JSON.stringify(
      ["accounts", "account_identities", "account_devices", "auth_nonces", "auth_used_tokens"].map((t) => w.d1.query(`SELECT * FROM ${t}`)),
    );
    expect(everything).not.toMatch(/@|privaterelay|Some One/);
    expect(w.d1.query("SELECT COUNT(*) AS n FROM auth_used_tokens")).toEqual([{ n: 1 }]);
  });

  it("the same identity on another phone switches it to the account: it opens sessions for X and sees X's purchases", async () => {
    const w = world();
    const a = await newDevice();
    const b = await newDevice();
    const x = a.appUserId;
    expect((await link(w, await bearer(w, a), "apple", APPLE_SUB)).json).toEqual({ appUserId: x, switched: false });

    const res = await link(w, await bearer(w, b), "apple", APPLE_SUB);
    expect(res).toEqual({ status: 200, json: { appUserId: x, switched: true } });
    expect(w.d1.query("SELECT key_hash FROM account_devices ORDER BY created_at, key_hash").map((r) => r.key_hash).sort()).toEqual(
      [a.appUserId.slice(3), b.appUserId.slice(3)].sort(),
    );

    // B signs for X with its own key: the token is for X and names B's key.
    const opened = await openSession(w, b, x);
    expect(opened.status).toBe(200);
    const check = await verifySessionToken(opened.json.token as string, TOKEN_SECRET, NOW);
    expect(check).toMatchObject({ ok: true, payload: { sub: x, dev: b.appUserId.slice(3) } });

    // /v1/credits asks RevenueCat for X.
    const rc = fakeRevenueCat({ [x]: subscriber({ original: x, entitlements: ["basic", "plus"] }) });
    const credits = await run(() =>
      handleCredits(creditsRequest({ Authorization: `Bearer ${opened.json.token as string}` }), w.env, { fetchImpl: rc.fetch, now: () => NOW }),
    );
    expect(credits).toMatchObject({ status: 200, json: { tier: "plus" } });
    expect(rc.calls).toEqual([x]);

    // B's own id keeps working (and has its own, empty, purchases).
    expect((await openSession(w, b)).status).toBe(200);
    // Linking again from B (now on X) is idempotent.
    expect((await link(w, await bearer(w, b, x), "apple", APPLE_SUB)).json).toEqual({ appUserId: x, switched: false });
    expect(w.d1.query("SELECT COUNT(*) AS n FROM account_devices")).toEqual([{ n: 2 }]);
  });

  it("anti-replay is per device key: two devices of X can sign the same timestamp; one key never reuses one", async () => {
    const w = world();
    const a = await newDevice();
    const b = await newDevice();
    await link(w, await bearer(w, a), "apple", APPLE_SUB);
    await link(w, await bearer(w, b), "apple", APPLE_SUB);
    const x = a.appUserId;
    const ts = w.state.ts + 100;
    const byA = await sessionRequestFor(a, ts, x);
    const byB = await sessionRequestFor(b, ts, x);
    expect((await run(() => handleSession(byA, w.env, { now: () => NOW }))).status).toBe(200);
    expect((await run(() => handleSession(byB, w.env, { now: () => NOW }))).status).toBe(200);
    // B signing its own id with the same timestamp is a replay of B's sequence.
    const own = await sessionRequestFor(b, ts, b.appUserId);
    expect(await run(() => handleSession(own, w.env, { now: () => NOW }))).toMatchObject({
      status: 401,
      json: { reason: "replay", lastTimestamp: ts },
    });
    expect(w.d1.query("SELECT app_user_id FROM session_timestamps ORDER BY app_user_id").map((r) => r.app_user_id)).toEqual(
      [a.appUserId, b.appUserId].sort(),
    );
  });

  it("a device already in an account → 409 already_linked (device): another account's identity, or a new one", async () => {
    const w = world();
    const a = await newDevice();
    const b = await newDevice();
    await link(w, await bearer(w, a), "apple", APPLE_SUB);
    await link(w, await bearer(w, b), "apple", "other-apple-user");
    // B (in its own account) tries A's identity.
    expect(await link(w, await bearer(w, b), "apple", APPLE_SUB)).toMatchObject({
      status: 409,
      json: { error: "already_linked", reason: "device" },
    });
    // A new identity from a phone already in an account (audit, 3 October 2026).
    expect(await link(w, await bearer(w, a), "apple", "third-apple-user")).toMatchObject({
      status: 409,
      json: { error: "already_linked", reason: "device" },
    });
    expect(w.d1.query("SELECT COUNT(*) AS n FROM account_identities")).toEqual([{ n: 2 }]);
  });

  it("a member phone can't add an identity of its own to the account (audit, 3 October 2026: it could take the account over)", async () => {
    const w = world();
    const owner = await newDevice();
    const member = await newDevice();
    const x = owner.appUserId;
    await link(w, await bearer(w, owner), "apple", APPLE_SUB);
    await link(w, await bearer(w, member), "apple", APPLE_SUB);
    // The member signs in with its own Google account: refused, nothing is added.
    expect(await link(w, await bearer(w, member, x), "google", GOOGLE_SUB)).toMatchObject({
      status: 409,
      json: { error: "already_linked", reason: "device" },
    });
    expect(w.d1.query("SELECT provider FROM account_identities")).toEqual([{ provider: "apple" }]);
    // So that Google account can't be used against the owner: on another phone it is its own new account.
    const other = await newDevice();
    expect((await link(w, await bearer(w, other), "google", GOOGLE_SUB)).json).toEqual({ appUserId: other.appUserId, switched: false });
    expect((await openSession(w, other, x)).status).toBe(401);
  });

  it("concurrent first links of one new identity from two phones end in a single account", async () => {
    const w = world();
    const [a, b] = [await newDevice(), await newDevice()];
    const [authA, authB] = [await bearer(w, a), await bearer(w, b)];
    const [nA, nB] = [await nonceFor(w, authA), await nonceFor(w, authB)];
    const [tA, tB] = [await idToken(w, "apple", APPLE_SUB, nA), await idToken(w, "apple", APPLE_SUB, nB)];
    const results = await Promise.all([
      call(w, handleAccountLink, "/v1/account/link", authA, { provider: "apple", idToken: tA, nonce: nA }),
      call(w, handleAccountLink, "/v1/account/link", authB, { provider: "apple", idToken: tB, nonce: nB }),
    ]);
    expect(results.map((r) => r.status)).toEqual([200, 200]);
    const ids = new Set(results.map((r) => r.json.appUserId));
    expect(ids.size).toBe(1);
    expect(w.d1.query("SELECT COUNT(*) AS n FROM accounts")).toEqual([{ n: 1 }]);
    expect(w.d1.query("SELECT COUNT(*) AS n FROM account_devices")).toEqual([{ n: 2 }]);
    expect(results.filter((r) => r.json.switched === true)).toHaveLength(1);
  });

  it("nonces and tokens are single-use; a nonce is bound to its session and expires after 10 minutes", async () => {
    const w = world();
    const a = await newDevice();
    const auth = await bearer(w, a);
    const nonce = await nonceFor(w, auth);
    const token = await idToken(w, "apple", APPLE_SUB, nonce);
    const body = { provider: "apple", idToken: token, nonce };
    expect((await call(w, handleAccountLink, "/v1/account/link", auth, body)).status).toBe(200);
    // Same nonce again.
    expect(await call(w, handleAccountLink, "/v1/account/link", auth, body)).toMatchObject({ status: 401, json: { error: "nonce_invalid" } });

    // Google (no nonce in the token): a token is accepted once, even with a new nonce (on a phone in no account).
    const g = await newDevice();
    const gAuth = await bearer(w, g);
    const n1 = await nonceFor(w, gAuth);
    const gToken = await idToken(w, "google", GOOGLE_SUB, n1);
    expect((await call(w, handleAccountLink, "/v1/account/link", gAuth, { provider: "google", idToken: gToken, nonce: n1 })).status).toBe(200);
    const n2 = await nonceFor(w, gAuth);
    expect(await call(w, handleAccountLink, "/v1/account/link", gAuth, { provider: "google", idToken: gToken, nonce: n2 })).toMatchObject({
      status: 401,
      json: { error: "identity_invalid", reason: "reused" },
    });

    // Expired nonce.
    const late = await nonceFor(w, auth);
    w.state.now = NOW + NONCE_TTL_MS;
    const lateToken = await idToken(w, "apple", APPLE_SUB, late);
    expect(await call(w, handleAccountLink, "/v1/account/link", auth, { provider: "apple", idToken: lateToken, nonce: late })).toMatchObject({
      status: 401,
      json: { error: "nonce_invalid" },
    });
  });

  it("Apple: the nonce claim must match (raw or hex SHA-256); Google without nonce must be under 5 minutes old", async () => {
    const w = world();
    const a = await newDevice();
    const auth = await bearer(w, a);
    expect(await link(w, auth, "apple", APPLE_SUB, { tokenNonce: "something-else" })).toMatchObject({
      status: 401,
      json: { error: "identity_invalid", reason: "nonce" },
    });
    expect(await link(w, auth, "apple", APPLE_SUB, { tokenNonce: null })).toMatchObject({ status: 401, json: { reason: "nonce" } });
    // Hashed form.
    const nonce = await nonceFor(w, auth);
    const hex = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(nonce))), (b) =>
      b.toString(16).padStart(2, "0"),
    ).join("");
    const token = await idToken(w, "apple", APPLE_SUB, nonce, { tokenNonce: hex });
    expect((await call(w, handleAccountLink, "/v1/account/link", auth, { provider: "apple", idToken: token, nonce })).status).toBe(200);

    const b = await newDevice();
    const bAuth = await bearer(w, b);
    expect(await link(w, bAuth, "google", GOOGLE_SUB, { iat: NOW - 5 * 60_000 - 1000 })).toMatchObject({
      status: 401,
      json: { reason: "stale" },
    });
    expect(await link(w, bAuth, "google", GOOGLE_SUB, { tokenNonce: "wrong" })).toMatchObject({ status: 401, json: { reason: "nonce" } });
    expect((await link(w, bAuth, "google", GOOGLE_SUB, { iat: NOW - 4 * 60_000 })).status).toBe(200);
  });

  it("provider not configured → 503 not_configured (the nonce is not used up)", async () => {
    const w = world({ APPLE_BUNDLE_ID: undefined });
    const auth = await bearer(w, await newDevice());
    const nonce = await nonceFor(w, auth);
    const token = await idToken(w, "apple", APPLE_SUB, nonce);
    expect(await call(w, handleAccountLink, "/v1/account/link", auth, { provider: "apple", idToken: token, nonce })).toMatchObject({
      status: 503,
      json: { error: "not_configured" },
    });
    expect(w.d1.query("SELECT COUNT(*) AS n FROM auth_nonces")).toEqual([{ n: 1 }]);
  });

  it("provider keys unreachable → 502 identity_unavailable", async () => {
    const w = world();
    w.jwks.state.fail = true;
    expect(await link(w, await bearer(w, await newDevice()), "apple", APPLE_SUB)).toMatchObject({
      status: 502,
      json: { error: "identity_unavailable" },
    });
    expect(w.d1.query("SELECT COUNT(*) AS n FROM accounts")).toEqual([{ n: 0 }]);
  });

  it("malformed bodies → 400 bad_request", async () => {
    const w = world();
    const auth = await bearer(w, await newDevice());
    const nonce = await nonceFor(w, auth);
    const token = await idToken(w, "apple", APPLE_SUB, nonce);
    const bad: unknown[] = [
      {},
      [],
      { provider: "facebook", idToken: token, nonce },
      { provider: "apple", idToken: "", nonce },
      { provider: "apple", idToken: "x".repeat(9000), nonce },
      { provider: "apple", idToken: token, nonce: "short" },
      { provider: "apple", idToken: token },
      { provider: "apple", idToken: 5, nonce },
    ];
    for (const body of bad) {
      expect((await call(w, handleAccountLink, "/v1/account/link", auth, body)).json.error, JSON.stringify(body).slice(0, 60)).toBe("bad_request");
    }
    expect((await call(w, handleAccountLink, "/v1/account/link", auth)).json.error).toBe("bad_request");
  });
});

describe("audit acceptance: knowing an app user id without a valid identity token of that account gives nothing", () => {
  it("no key can be registered and no session can be obtained for X", async () => {
    const w = world();
    const victim = await newDevice();
    const attacker = await newDevice();
    const x = victim.appUserId;
    const victimAuth = await bearer(w, victim);
    const victimNonce = await nonceFor(w, victimAuth);
    const victimToken = await idToken(w, "apple", APPLE_SUB, victimNonce);
    expect((await call(w, handleAccountLink, "/v1/account/link", victimAuth, { provider: "apple", idToken: victimToken, nonce: victimNonce })).status).toBe(200);

    // 1. A session for X signed with the attacker's own key.
    expect(await openSession(w, attacker, x)).toMatchObject({ status: 401, json: { error: "session_invalid", reason: "key_mismatch" } });

    const auth = await bearer(w, attacker);
    const attempts: Array<[string, () => Promise<Result>, string]> = [
      // 2. A token for the victim's subject, signed with a key that is not Apple's (same kid).
      ["forged signature", () => link(w, auth, "apple", APPLE_SUB, { key: forgedKey }), "signature"],
      // 3. A real token of the victim's identity, but for another app.
      ["another app's token", () => link(w, auth, "apple", APPLE_SUB, { aud: "com.evil.app" }), "audience"],
    ];
    for (const [name, attempt, reason] of attempts) {
      expect(await attempt(), name).toMatchObject({ status: 401, json: { error: "identity_invalid", reason } });
    }
    // 4. The victim's captured token (nonce claim = the victim's nonce) with the attacker's own nonce.
    const ownNonce = await nonceFor(w, auth);
    expect(await call(w, handleAccountLink, "/v1/account/link", auth, { provider: "apple", idToken: victimToken, nonce: ownNonce })).toMatchObject({
      status: 401,
      json: { error: "identity_invalid", reason: "nonce" },
    });
    // 5. The victim's token and nonce together: the nonce belongs to the victim's session (and is used up).
    expect(await call(w, handleAccountLink, "/v1/account/link", auth, { provider: "apple", idToken: victimToken, nonce: victimNonce })).toMatchObject({
      status: 401,
      json: { error: "nonce_invalid" },
    });
    // 6. A victim nonce that was never used, still bound to the victim's session.
    const unusedVictimNonce = await nonceFor(w, victimAuth);
    const withIt = await idToken(w, "apple", APPLE_SUB, unusedVictimNonce);
    expect(await call(w, handleAccountLink, "/v1/account/link", auth, { provider: "apple", idToken: withIt, nonce: unusedVictimNonce })).toMatchObject({
      status: 401,
      json: { error: "nonce_invalid" },
    });
    // 7. A forged session token for X (wrong secret) or claiming a device.
    const forged = await signSessionToken({ typ: "session", sub: x, dev: attacker.appUserId.slice(3), iat: NOW, exp: NOW + 3_600_000 }, "guess");
    expect(await call(w, handleAccountNonce, "/v1/account/nonce", { Authorization: `Bearer ${forged}` })).toMatchObject({
      status: 401,
      json: { error: "session_invalid" },
    });

    // Nothing changed: only the victim's device is registered, and still no session for X.
    expect(w.d1.query("SELECT key_hash FROM account_devices")).toEqual([{ key_hash: victim.appUserId.slice(3) }]);
    expect((await openSession(w, attacker, x)).json.reason).toBe("key_mismatch");
    // The attacker's own identity only ever gives the attacker's own account.
    expect(await link(w, auth, "apple", "attacker-apple-id")).toEqual({ status: 200, json: { appUserId: attacker.appUserId, switched: false } });
  });

  it("a validly signed session token that names an unregistered device for X is refused", async () => {
    const w = world();
    const victim = await newDevice();
    const attacker = await newDevice();
    await link(w, await bearer(w, victim), "apple", APPLE_SUB);
    // Even minted with the real secret (impossible without it), a dev not in X's account is not accepted.
    const token = await signSessionToken(
      { typ: "session", sub: victim.appUserId, dev: attacker.appUserId.slice(3), iat: NOW, exp: NOW + 3_600_000 },
      TOKEN_SECRET,
    );
    expect(await call(w, handleAccountNonce, "/v1/account/nonce", { Authorization: `Bearer ${token}` })).toMatchObject({
      status: 401,
      json: { error: "session_invalid" },
    });
  });
});

describe("POST /v1/account/unlink", () => {
  it("removes this phone: its sessions for X stop at once, new ones are refused, its own id keeps working", async () => {
    const w = world();
    const a = await newDevice();
    const b = await newDevice();
    const x = a.appUserId;
    await link(w, await bearer(w, a), "apple", APPLE_SUB);
    await link(w, await bearer(w, b), "apple", APPLE_SUB);
    const bOnX = await bearer(w, b, x);
    const rc = fakeRevenueCat();
    const creditsWith = (auth: Record<string, string>) =>
      run(() => handleCredits(creditsRequest(auth), w.env, { fetchImpl: rc.fetch, now: () => NOW }));
    expect((await creditsWith(bOnX)).status).toBe(200);

    expect(await call(w, handleAccountUnlink, "/v1/account/unlink", bOnX)).toEqual({
      status: 200,
      json: { appUserId: b.appUserId, unlinked: true },
    });
    expect(await creditsWith(bOnX)).toMatchObject({ status: 401, json: { error: "session_invalid" } });
    expect((await openSession(w, b, x)).json.reason).toBe("key_mismatch");
    expect((await creditsWith(await bearer(w, b))).status).toBe(200);
    // The account, its identity and A stay.
    expect(w.d1.query("SELECT key_hash FROM account_devices")).toEqual([{ key_hash: a.appUserId.slice(3) }]);
    expect(w.d1.query("SELECT COUNT(*) AS n FROM account_identities")).toEqual([{ n: 1 }]);
    // Unlinking again is harmless; linking again brings B back to X.
    expect((await call(w, handleAccountUnlink, "/v1/account/unlink", await bearer(w, b))).json).toEqual({ appUserId: b.appUserId, unlinked: false });
    expect((await link(w, await bearer(w, b), "apple", APPLE_SUB)).json).toEqual({ appUserId: x, switched: true });
  });

  it("a failing push-token cleanup never turns a completed unlink into an error (audit G02)", async () => {
    const w = world();
    const a = await newDevice();
    const b = await newDevice();
    const x = a.appUserId;
    await link(w, await bearer(w, a), "apple", APPLE_SUB);
    await link(w, await bearer(w, b), "apple", APPLE_SUB);
    w.d1.fault = (sql) => (sql.includes("push_tokens") ? new Error("boom: secret detail") : null);
    const logs: unknown[][] = [];
    const spy = vi.spyOn(console, "log").mockImplementation((...args: unknown[]) => void logs.push(args));
    try {
      const res = await call(w, handleAccountUnlink, "/v1/account/unlink", await bearer(w, b, x));
      expect(res.status).toBe(200);
      expect(res.json).toMatchObject({ unlinked: true });
    } finally {
      spy.mockRestore();
    }
    expect(w.d1.query("SELECT COUNT(*) AS n FROM device_revocations")).toEqual([{ n: 1 }]);
    // Only the error name is logged, never its message.
    expect(JSON.stringify(logs)).toContain("push_token_cleanup_failed");
    expect(JSON.stringify(logs)).not.toContain("secret detail");
  });

  it("deleting the account removes the account's push token in the same batch; a failure there rolls everything back (audit G02)", async () => {
    const w = world();
    const a = await newDevice();
    await link(w, await bearer(w, a), "apple", APPLE_SUB);
    await w.env.DB.prepare(
      `INSERT INTO push_tokens (app_user_id, token, locale, is_coach, coach_until, created_at, updated_at, key_hash)
       VALUES (?, 'ExponentPushToken[cccccccccccccccccccccc]', 'es', 0, NULL, ?, ?, ?)`,
    )
      .bind(a.appUserId, NOW, NOW, a.appUserId.slice(3))
      .run();
    w.d1.fault = (sql) => (sql.includes("DELETE FROM push_tokens") ? new Error("boom") : null);
    await expect(del(w, await bearer(w, a), "apple", APPLE_SUB)).rejects.toThrow("boom");
    expect(w.d1.query("SELECT COUNT(*) AS n FROM accounts")).toEqual([{ n: 1 }]);
    expect(w.d1.query("SELECT COUNT(*) AS n FROM push_tokens")).toEqual([{ n: 1 }]);
    w.d1.fault = null;
    expect((await del(w, await bearer(w, a), "apple", APPLE_SUB)).status).toBe(200);
    expect(w.d1.query("SELECT COUNT(*) AS n FROM accounts")).toEqual([{ n: 0 }]);
    expect(w.d1.query("SELECT COUNT(*) AS n FROM push_tokens")).toEqual([{ n: 0 }]);
  });

  it("leaving is recorded like a removal, and the phone's coach-notifications token on X goes (audit, 3 October 2026)", async () => {
    const w = world();
    const a = await newDevice();
    const b = await newDevice();
    const x = a.appUserId;
    await link(w, await bearer(w, a), "apple", APPLE_SUB);
    await link(w, await bearer(w, b), "apple", APPLE_SUB);
    await w.env.DB.prepare(
      `INSERT INTO push_tokens (app_user_id, token, locale, is_coach, coach_until, created_at, updated_at, key_hash)
       VALUES (?, 'ExponentPushToken[bbbbbbbbbbbbbbbbbbbbbb]', 'es', 0, NULL, ?, ?, ?)`,
    )
      .bind(x, NOW, NOW, b.appUserId.slice(3))
      .run();
    expect((await call(w, handleAccountUnlink, "/v1/account/unlink", await bearer(w, b, x))).status).toBe(200);
    expect(w.d1.query("SELECT app_user_id, key_hash FROM device_revocations")).toEqual([{ app_user_id: x, key_hash: b.appUserId.slice(3) }]);
    expect(w.d1.query("SELECT COUNT(*) AS n FROM push_tokens")).toEqual([{ n: 0 }]);
    // The founding phone leaves, then the account is deleted from B: A doesn't get X's purchases id back.
    const out = await call(w, handleAccountUnlink, "/v1/account/unlink", await bearer(w, a));
    expect(out.status).toBe(200);
    await link(w, await bearer(w, b), "apple", APPLE_SUB);
    expect((await del(w, await bearer(w, b, x), "apple", APPLE_SUB)).status).toBe(200);
    expect(await openSession(w, a, x)).toMatchObject({ status: 401, json: { reason: "device_revoked" } });
  });

  it("the phone that founded the account loses it when it unlinks, and gets back only with the account's identity", async () => {
    const w = world();
    const a = await newDevice();
    const b = await newDevice();
    const x = a.appUserId; // A founded the account: its id is A's own id
    await link(w, await bearer(w, a), "apple", APPLE_SUB);
    await link(w, await bearer(w, b), "apple", APPLE_SUB);
    const aOld = await bearer(w, a);

    const out = await call(w, handleAccountUnlink, "/v1/account/unlink", aOld);
    expect(out.status).toBe(200);
    const detached = out.json.appUserId as string;
    expect(detached).toMatch(/^cf_[A-Za-z0-9_-]{43}$/);
    expect(detached).not.toBe(x);
    // A's unexpired session for X stops at once, and new sessions for X are refused with the id to use.
    expect(await call(w, handleAccountNonce, "/v1/account/nonce", aOld)).toMatchObject({ status: 401, json: { reason: "device_revoked" } });
    expect(await openSession(w, a, x)).toMatchObject({ status: 401, json: { reason: "device_revoked", appUserId: detached } });
    // With its detached id A works on its own, with nothing of X.
    const aAlone = await bearer(w, a, detached);
    // Adding another identity does not put A back into X: it creates A's own new account.
    expect((await link(w, aAlone, "google", GOOGLE_SUB)).json).toEqual({ appUserId: detached, switched: false });
    // Compared as a set: the ids are random, and SQLite and JS sort mixed case differently.
    expect(new Set(w.d1.query("SELECT app_user_id FROM accounts").map((r) => r.app_user_id))).toEqual(new Set([x, detached]));
    // The account X, its identity and B stay; B still uses X.
    expect((await openSession(w, b, x)).status).toBe(200);
  });
});

describe("POST /v1/account/devices and /v1/account/revoke", () => {
  async function revoke(w: World, auth: Record<string, string>, deviceId: string, subject = APPLE_SUB) {
    const nonce = await nonceFor(w, auth);
    const token = await idToken(w, "apple", subject, nonce);
    return call(w, handleAccountRevoke, "/v1/account/revoke", auth, { deviceId, provider: "apple", idToken: token, nonce });
  }

  it("from B, the phone that founded the account (A) is removed: A loses access at once, the account and purchases stay", async () => {
    const w = world();
    const a = await newDevice();
    const b = await newDevice();
    const x = a.appUserId;
    await link(w, await bearer(w, a), "apple", APPLE_SUB);
    await link(w, await bearer(w, b), "apple", APPLE_SUB);
    const aOnX = await bearer(w, a);
    const bOnX = await bearer(w, b, x);

    const list = await call(w, handleAccountDevices, "/v1/account/devices", bOnX);
    expect(list.status).toBe(200);
    const devices = list.json.devices as { deviceId: string; thisDevice: boolean }[];
    expect(devices).toHaveLength(2);
    const aId = devices.find((d) => !d.thisDevice)!.deviceId;
    expect(aId).toBe(a.appUserId.slice(3, 19));

    expect(await revoke(w, bOnX, aId)).toEqual({ status: 200, json: { revoked: true, thisDevice: false, appUserId: x } });
    // A's session that had not expired stops working, and A cannot open a new one for X.
    expect(await call(w, handleAccountNonce, "/v1/account/nonce", aOnX)).toMatchObject({ status: 401, json: { reason: "device_revoked" } });
    const again = await openSession(w, a, x);
    expect(again).toMatchObject({ status: 401, json: { reason: "device_revoked" } });
    // Account, identity and B are untouched: purchases on X stay with the account.
    expect(w.d1.query("SELECT app_user_id FROM accounts")).toEqual([{ app_user_id: x }]);
    expect(w.d1.query("SELECT COUNT(*) AS n FROM account_identities")).toEqual([{ n: 1 }]);
    expect((await call(w, handleAccountNonce, "/v1/account/nonce", bOnX)).status).toBe(200);
    // A gets back in only by signing in with the account's identity again.
    const aAlone = await bearer(w, a, again.json.appUserId as string);
    expect((await link(w, aAlone, "apple", APPLE_SUB)).json).toEqual({ appUserId: x, switched: true });
  });

  it("needs a fresh token of this account; another account's phone or identity cannot remove devices", async () => {
    const w = world();
    const a = await newDevice();
    const b = await newDevice();
    const c = await newDevice();
    await link(w, await bearer(w, a), "apple", APPLE_SUB);
    await link(w, await bearer(w, b), "apple", APPLE_SUB);
    await link(w, await bearer(w, c), "google", GOOGLE_SUB);
    const aAuth = await bearer(w, a);
    const bId = b.appUserId.slice(3, 19);
    // C (another account) with X's identity token → 403; an identity that isn't linked → 404.
    expect(await revoke(w, await bearer(w, c), bId)).toMatchObject({ status: 403, json: { error: "account_mismatch" } });
    expect(await revoke(w, aAuth, bId, "nobody")).toMatchObject({ status: 404, json: { error: "account_not_found" } });
    // Without a token or with a malformed device → 400; a device of another account → 404.
    expect((await call(w, handleAccountRevoke, "/v1/account/revoke", aAuth, { deviceId: bId })).json.error).toBe("bad_request");
    expect((await call(w, handleAccountRevoke, "/v1/account/revoke", aAuth, { deviceId: "x" })).json.error).toBe("bad_request");
    expect(await revoke(w, aAuth, c.appUserId.slice(3, 19))).toMatchObject({ status: 404, json: { error: "device_not_found" } });
    // A phone in no account has no device list.
    const d = await newDevice();
    expect(await call(w, handleAccountDevices, "/v1/account/devices", await bearer(w, d))).toMatchObject({
      status: 404,
      json: { error: "account_not_found" },
    });
    expect(w.d1.query("SELECT COUNT(*) AS n FROM account_devices")).toEqual([{ n: 3 }]);
  });

  it("a phone that removes itself gets its standalone id back", async () => {
    const w = world();
    const a = await newDevice();
    const b = await newDevice();
    const x = a.appUserId;
    await link(w, await bearer(w, a), "apple", APPLE_SUB);
    await link(w, await bearer(w, b), "apple", APPLE_SUB);
    const bOnX = await bearer(w, b, x);
    const res = await revoke(w, bOnX, b.appUserId.slice(3, 19));
    expect(res).toEqual({ status: 200, json: { revoked: true, thisDevice: true, appUserId: b.appUserId } });
    expect(await call(w, handleAccountNonce, "/v1/account/nonce", bOnX)).toMatchObject({ status: 401 });
  });
});

describe("removing a phone is for good (security review, 3 October 2026)", () => {
  async function revoke(w: World, auth: Record<string, string>, deviceId: string) {
    const nonce = await nonceFor(w, auth);
    const token = await idToken(w, "apple", APPLE_SUB, nonce);
    return call(w, handleAccountRevoke, "/v1/account/revoke", auth, { deviceId, provider: "apple", idToken: token, nonce });
  }
  async function founderRemovedFromB(w: World) {
    const a = await newDevice();
    const b = await newDevice();
    const x = a.appUserId;
    await link(w, await bearer(w, a), "apple", APPLE_SUB);
    await link(w, await bearer(w, b), "apple", APPLE_SUB);
    const aOnX = await bearer(w, a);
    const bOnX = await bearer(w, b, x);
    expect((await revoke(w, bOnX, a.appUserId.slice(3, 19))).status).toBe(200);
    return { a, b, x, aOnX, bOnX };
  }

  it("a removed founding phone does not get the account's purchases id back when the account is deleted", async () => {
    const w = world();
    const { a, b, x, aOnX, bOnX } = await founderRemovedFromB(w);
    expect(w.d1.query("SELECT app_user_id, key_hash FROM device_revocations")).toEqual([{ app_user_id: x, key_hash: a.appUserId.slice(3) }]);
    expect((await del(w, bOnX, "apple", APPLE_SUB)).json).toMatchObject({ deleted: true, appUserId: b.appUserId });
    expect(w.d1.query("SELECT COUNT(*) AS n FROM accounts")).toEqual([{ n: 0 }]);
    // Its old session for X stays refused, and it cannot open a new one: X is no longer its id.
    expect(await call(w, handleAccountNonce, "/v1/account/nonce", aOnX)).toMatchObject({ status: 401, json: { reason: "device_revoked" } });
    const again = await openSession(w, a, x);
    expect(again).toMatchObject({ status: 401, json: { reason: "device_revoked" } });
    const own = again.json.appUserId as string;
    expect(own).not.toBe(x);
    // It keeps working with an id of its own, without the account's purchases.
    expect((await openSession(w, a, own)).status).toBe(200);
  });

  it("signing in again with the account's identity makes it a member again; after a delete it keeps its own id", async () => {
    const w = world();
    const { a, x, aOnX } = await founderRemovedFromB(w);
    const aAlone = await bearer(w, a, (await openSession(w, a, x)).json.appUserId as string);
    expect((await link(w, aAlone, "apple", APPLE_SUB)).json).toEqual({ appUserId: x, switched: true });
    expect(w.d1.query("SELECT COUNT(*) AS n FROM device_revocations")).toEqual([{ n: 0 }]);
    expect((await call(w, handleAccountNonce, "/v1/account/nonce", aOnX)).status).toBe(200);
    // Deleted from A itself: the founding phone keeps its own id (= X), as before this change.
    expect((await del(w, await bearer(w, a, x), "apple", APPLE_SUB)).json).toMatchObject({ deleted: true, appUserId: x });
    expect((await openSession(w, a, x)).status).toBe(200);
  });

  it("migration 0011 on a database at 0010 keeps every account, phone and notifications token", () => {
    const d1 = new FakeD1({ upTo: "0010_coach_messages.sql" });
    d1.execSql("INSERT INTO accounts (id, app_user_id, created_at) VALUES ('acc', 'cf_x', 1)");
    d1.execSql("INSERT INTO account_devices (account_id, key_hash, created_at, last_seen) VALUES ('acc', 'k1', 1, 2)");
    d1.execSql(
      "INSERT INTO push_tokens (app_user_id, token, locale, is_coach, coach_until, created_at, updated_at) VALUES ('cf_x', 'ExponentPushToken[aaaaaaaaaaaaaaaaaaaaaa]', 'es', 0, NULL, 1, 1)",
    );
    d1.migrate("0011_device_revocations.sql");
    expect(d1.query("SELECT app_user_id FROM accounts")).toEqual([{ app_user_id: "cf_x" }]);
    expect(d1.query("SELECT key_hash FROM account_devices")).toEqual([{ key_hash: "k1" }]);
    expect(d1.query("SELECT app_user_id, key_hash FROM push_tokens")).toEqual([{ app_user_id: "cf_x", key_hash: null }]);
    expect(d1.query("SELECT COUNT(*) AS n FROM device_revocations")).toEqual([{ n: 0 }]);
  });

  it("a coach-notifications token goes when the phone that registered it can no longer use the id", async () => {
    const w = world();
    const a = await newDevice();
    const b = await newDevice();
    const c = await newDevice();
    const x = a.appUserId;
    for (const d of [a, b, c]) await link(w, await bearer(w, d), "apple", APPLE_SUB);
    const bOnX = await bearer(w, b, x);
    const pushRow = (keyHash: string | null) =>
      w.env.DB.prepare(
        `INSERT OR REPLACE INTO push_tokens (app_user_id, token, locale, is_coach, coach_until, created_at, updated_at, key_hash)
         VALUES (?, 'ExponentPushToken[aaaaaaaaaaaaaaaaaaaaaa]', 'es', 0, NULL, ?, ?, ?)`,
      )
        .bind(x, NOW, NOW, keyHash)
        .run();
    const tokens = () => w.d1.query("SELECT key_hash FROM push_tokens");
    // Registered by B: removing A leaves it; removing C, who registered it, takes it away.
    await pushRow(b.appUserId.slice(3));
    expect((await revoke(w, bOnX, a.appUserId.slice(3, 19))).status).toBe(200);
    expect(tokens()).toEqual([{ key_hash: b.appUserId.slice(3) }]);
    await pushRow(c.appUserId.slice(3));
    expect((await revoke(w, bOnX, c.appUserId.slice(3, 19))).status).toBe(200);
    expect(tokens()).toEqual([]);
    // Registered by B, then the account is deleted: B goes back to its own id, so the token goes too.
    await pushRow(b.appUserId.slice(3));
    expect((await del(w, bOnX, "apple", APPLE_SUB)).status).toBe(200);
    expect(tokens()).toEqual([]);
  });
});

describe("POST /v1/account/delete", () => {
  it("needs a session for X plus a fresh token of that account; deletes the account, identities and devices", async () => {
    const w = world();
    const a = await newDevice();
    const b = await newDevice();
    const c = await newDevice();
    const x = a.appUserId;
    await link(w, await bearer(w, a), "apple", APPLE_SUB);
    await link(w, await bearer(w, b), "apple", APPLE_SUB);
    await link(w, await bearer(w, c), "google", GOOGLE_SUB); // another account (Y = c's id)
    const bOnX = await bearer(w, b, x);

    // An identity that is not linked → 404; the identity of another account → 403.
    expect(await del(w, bOnX, "apple", "nobody")).toMatchObject({ status: 404, json: { error: "account_not_found" } });
    expect(await del(w, bOnX, "google", GOOGLE_SUB)).toMatchObject({ status: 403, json: { error: "account_mismatch" } });
    // C (in Y) cannot delete X even with X's identity token.
    expect(await del(w, await bearer(w, c), "apple", APPLE_SUB)).toMatchObject({ status: 403, json: { error: "account_mismatch" } });
    // A token is required.
    expect((await call(w, handleAccountDelete, "/v1/account/delete", bOnX, {})).json.error).toBe("bad_request");

    expect(await del(w, bOnX, "apple", APPLE_SUB)).toEqual({
      status: 200,
      json: { deleted: true, appUserId: b.appUserId, appleTokenRevoked: null },
    });
    expect(w.d1.query("SELECT app_user_id FROM accounts")).toEqual([{ app_user_id: c.appUserId }]);
    expect(w.d1.query("SELECT provider FROM account_identities")).toEqual([{ provider: "google" }]);
    expect(w.d1.query("SELECT key_hash FROM account_devices")).toEqual([{ key_hash: c.appUserId.slice(3) }]);
    // B's sessions for X stop; B cannot open new ones. A keeps its own id (= X: purchases stay in the stores).
    expect(await call(w, handleAccountNonce, "/v1/account/nonce", bOnX)).toMatchObject({ status: 401, json: { error: "session_invalid" } });
    expect((await openSession(w, b, x)).json.reason).toBe("key_mismatch");
    expect((await openSession(w, a)).status).toBe(200);
    // The identity can start a new account later.
    expect((await link(w, await bearer(w, b), "apple", APPLE_SUB)).json).toEqual({ appUserId: b.appUserId, switched: false });
  });

  it("revokes the Sign in with Apple token only when the Apple key is configured", async () => {
    const pair = (await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"])) as CryptoKeyPair;
    const pkcs8 = new Uint8Array((await crypto.subtle.exportKey("pkcs8", pair.privateKey)) as ArrayBuffer);
    const pem = `-----BEGIN PRIVATE KEY-----\\n${btoa(String.fromCharCode(...pkcs8))}\\n-----END PRIVATE KEY-----`;
    const w = world({ APPLE_TEAM_ID: "TEAM123456", APPLE_SIGNIN_KEY_ID: "KEY1234567", APPLE_SIGNIN_PRIVATE_KEY: pem });
    const appleCalls: Array<{ url: string; form: URLSearchParams }> = [];
    const jwksFetch = w.jwks.fetch;
    let revokeStatus = 200;
    const fetchImpl = (async (url: string | URL, init?: RequestInit) => {
      const u = String(url);
      if (u !== APPLE_TOKEN_URL && u !== APPLE_REVOKE_URL) return jwksFetch(url, init);
      appleCalls.push({ url: u, form: new URLSearchParams(String(init?.body)) });
      if (u === APPLE_TOKEN_URL) return new Response(JSON.stringify({ refresh_token: "r-token", access_token: "a-token" }), { status: 200 });
      return new Response("", { status: revokeStatus });
    }) as unknown as typeof fetch;
    const deps = () => ({ now: () => NOW, fetchImpl, jwksCache: new JwksCache() });

    const a = await newDevice();
    const auth = await bearer(w, a);
    await link(w, auth, "apple", APPLE_SUB);
    const nonce = await nonceFor(w, auth);
    const token = await idToken(w, "apple", APPLE_SUB, nonce);
    const res = await run(() =>
      handleAccountDelete(post("/v1/account/delete", auth, { provider: "apple", idToken: token, nonce, authorizationCode: "c-code" }), w.env, deps()),
    );
    expect(res).toEqual({ status: 200, json: { deleted: true, appUserId: a.appUserId, appleTokenRevoked: true } });
    expect(appleCalls.map((c) => c.url)).toEqual([APPLE_TOKEN_URL, APPLE_REVOKE_URL]);
    expect(Object.fromEntries(appleCalls[0]!.form)).toMatchObject({ client_id: APPLE_AUD, code: "c-code", grant_type: "authorization_code" });
    expect(Object.fromEntries(appleCalls[1]!.form)).toMatchObject({ client_id: APPLE_AUD, token: "r-token", token_type_hint: "refresh_token" });

    // The client secret is an ES256 JWT signed with the configured key.
    const secret = appleCalls[0]!.form.get("client_secret")!;
    const [h, p, s] = secret.split(".") as [string, string, string];
    expect(JSON.parse(base64UrlToString(h)!)).toEqual({ alg: "ES256", kid: "KEY1234567" });
    expect(JSON.parse(base64UrlToString(p)!)).toEqual({
      iss: "TEAM123456",
      iat: NOW / 1000,
      exp: NOW / 1000 + 300,
      aud: "https://appleid.apple.com",
      sub: APPLE_AUD,
    });
    const ok = await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, pair.publicKey, base64UrlToBytes(s)!, new TextEncoder().encode(`${h}.${p}`));
    expect(ok).toBe(true);

    // If Apple refuses, the account is still deleted and the app is told.
    revokeStatus = 400;
    await link(w, auth, "apple", APPLE_SUB);
    const n2 = await nonceFor(w, auth);
    const t2 = await idToken(w, "apple", APPLE_SUB, n2);
    const failed = await run(() =>
      handleAccountDelete(post("/v1/account/delete", auth, { provider: "apple", idToken: t2, nonce: n2, authorizationCode: "c2" }), w.env, deps()),
    );
    expect(failed.json).toMatchObject({ deleted: true, appleTokenRevoked: false });
    expect(w.d1.query("SELECT COUNT(*) AS n FROM accounts")).toEqual([{ n: 0 }]);

    // Nothing about the tokens reaches the logs.
    expect(JSON.stringify(logs)).not.toMatch(/r-token|c-code|c2|a-token/);
  });
});

describe("limits, routing, cleanup and logs", () => {
  it(`${NONCES_PER_USER_PER_HOUR} nonces per user and ${ACCOUNT_REQUESTS_PER_IP_PER_HOUR} account requests per IP per hour`, async () => {
    const w = world();
    const auth = await bearer(w, await newDevice());
    const statuses: number[] = [];
    for (let i = 0; i < NONCES_PER_USER_PER_HOUR + 2; i++) {
      statuses.push((await call(w, handleAccountNonce, "/v1/account/nonce", auth)).status);
    }
    expect(statuses.slice(0, NONCES_PER_USER_PER_HOUR).every((s) => s === 200)).toBe(true);
    expect(statuses.slice(-2)).toEqual([429, 429]);
    w.state.now = NOW + 3_600_000;
    const renewed = await bearer(w, (await newDevice()));
    expect((await call(w, handleAccountNonce, "/v1/account/nonce", renewed)).status).toBe(200);

    const ipWorld = world();
    const ipAuth = await bearer(ipWorld, await newDevice());
    const ip = "198.51.100.77";
    const perIp: number[] = [];
    for (let i = 0; i < ACCOUNT_REQUESTS_PER_IP_PER_HOUR + 1; i++) {
      perIp.push((await call(ipWorld, handleAccountUnlink, "/v1/account/unlink", ipAuth, {}, ip)).status);
    }
    expect(perIp.filter((s) => s === 200)).toHaveLength(ACCOUNT_REQUESTS_PER_IP_PER_HOUR);
    expect(perIp.at(-1)).toBe(429);
    // The limit also covers link: rejected before the body is even read.
    expect((await call(ipWorld, handleAccountLink, "/v1/account/link", ipAuth, {}, ip)).status).toBe(429);
  });

  it("is routed by the Worker (GET → 405; no session → 401)", async () => {
    const w = world();
    const ctx = { waitUntil: () => undefined, passThroughOnException: () => undefined } as unknown as ExecutionContext;
    for (const path of ["/v1/account/nonce", "/v1/account/link", "/v1/account/unlink", "/v1/account/delete"]) {
      expect((await worker.fetch(new Request(`https://worker.test${path}`) as never, w.env, ctx)).status, path).toBe(405);
      const res = await worker.fetch(post(path, {}, {}) as never, w.env, ctx);
      expect(res.status, path).toBe(401);
      expect(await res.json()).toMatchObject({ error: "session_required" });
    }
  });

  it("the daily cleanup drops expired nonces and used-token records", async () => {
    const w = world();
    w.d1.execSql("INSERT INTO auth_nonces VALUES ('old', 'cf_x', ?), ('new', 'cf_x', ?)", NOW - 1, NOW + 1000);
    w.d1.execSql("INSERT INTO auth_used_tokens VALUES ('old', ?), ('new', ?)", NOW, NOW + 1000);
    await cleanupAccounts(w.env.DB, NOW);
    expect(w.d1.query("SELECT nonce_hash FROM auth_nonces")).toEqual([{ nonce_hash: "new" }]);
    expect(w.d1.query("SELECT token_hash FROM auth_used_tokens")).toEqual([{ token_hash: "new" }]);
  });

  it("logs never contain tokens, nonces, subjects or app user ids", async () => {
    const w = world();
    const a = await newDevice();
    const b = await newDevice();
    const authA = await bearer(w, a);
    await link(w, authA, "apple", APPLE_SUB);
    await link(w, await bearer(w, b), "apple", APPLE_SUB);
    await link(w, await bearer(w, b), "apple", "x", { key: forgedKey });
    await link(w, await bearer(w, b), "google", GOOGLE_SUB, { iat: NOW - 3_600_000 });
    await call(w, handleAccountUnlink, "/v1/account/unlink", await bearer(w, b, a.appUserId));
    await del(w, authA, "apple", APPLE_SUB);
    const text = JSON.stringify(logs);
    expect(logs.length).toBeGreaterThan(3);
    for (const secretish of [APPLE_SUB, GOOGLE_SUB, a.appUserId, b.appUserId, a.appUserId.slice(3), b.appUserId.slice(3), "eyJ"]) {
      expect(text).not.toContain(secretish);
    }
  });
});
