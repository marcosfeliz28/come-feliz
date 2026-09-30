/**
 * ID token verification (lib/oidc.ts): RS256 over Web Crypto against a fake JWKS, standard claims,
 * the nonce rule per provider, and the JWKS cache (max-age, key rotation, failures).
 */
import { beforeAll, describe, expect, it } from "vitest";
import { stringToBase64Url } from "../src/lib/base64url";
import { hmacSha256 } from "../src/lib/crypto";
import {
  checkNonce,
  GOOGLE_JWKS_URL,
  IdTokenError,
  JwksCache,
  JwksUnavailableError,
  type ProviderConfig,
  providerConfig,
  verifyIdToken,
} from "../src/lib/oidc";
import { APPLE_AUD, claimsFor, fakeJwks, GOOGLE_IOS_CLIENT, GOOGLE_WEB_CLIENT, type RsaKey, rsaKey, signJwt } from "./helpers/oidc";
import { makeEnv, NOW } from "./helpers/setup";

let apple: RsaKey;
let appleOld: RsaKey;
let google: RsaKey;
let stranger: RsaKey;

beforeAll(async () => {
  [apple, appleOld, google, stranger] = await Promise.all([rsaKey("apple-1"), rsaKey("apple-0"), rsaKey("google-1"), rsaKey("apple-1")]);
});

const { env } = makeEnv({ APPLE_BUNDLE_ID: APPLE_AUD, GOOGLE_CLIENT_IDS: `${GOOGLE_WEB_CLIENT}, ${GOOGLE_IOS_CLIENT}` });
const appleCfg = () => providerConfig(env, "apple") as ProviderConfig;
const googleCfg = () => providerConfig(env, "google") as ProviderConfig;

async function reason(promise: Promise<unknown>): Promise<string> {
  try {
    await promise;
    return "accepted";
  } catch (err) {
    if (err instanceof IdTokenError) return err.reason;
    if (err instanceof JwksUnavailableError) return "jwks_unavailable";
    throw err;
  }
}

function setup(keys: { apple?: RsaKey[]; google?: RsaKey[] } = {}) {
  const jwks = fakeJwks({ apple: keys.apple ?? [apple, appleOld], google: keys.google ?? [google] });
  const cache = new JwksCache();
  const verify = (token: string, cfg = appleCfg(), now = NOW) => verifyIdToken(token, cfg, { now, fetchImpl: jwks.fetch, cache });
  return { jwks, cache, verify };
}

describe("providerConfig", () => {
  it("is null (→ 503) until the audience is configured; lists are comma-separated", () => {
    const { env: bare } = makeEnv();
    expect(providerConfig(bare, "apple")).toBeNull();
    expect(providerConfig(bare, "google")).toBeNull();
    expect(providerConfig(makeEnv({ GOOGLE_CLIENT_IDS: " , " }).env, "google")).toBeNull();
    expect(appleCfg()).toMatchObject({ issuers: ["https://appleid.apple.com"], audiences: [APPLE_AUD] });
    expect(googleCfg()).toMatchObject({
      jwksUrl: GOOGLE_JWKS_URL,
      issuers: ["https://accounts.google.com", "accounts.google.com"],
      audiences: [GOOGLE_WEB_CLIENT, GOOGLE_IOS_CLIENT],
    });
  });
});

describe("verifyIdToken", () => {
  it("accepts a valid Apple token (also signed with an older key still in the JWKS) and returns its claims", async () => {
    const { verify } = setup();
    const claims = await verify(await signJwt(apple, claimsFor("apple", "001234.abcd.0999", { nonce: "n" })));
    expect(claims).toEqual({
      iss: "https://appleid.apple.com",
      aud: APPLE_AUD,
      sub: "001234.abcd.0999",
      iat: NOW / 1000,
      exp: NOW / 1000 + 600,
      nonce: "n",
    });
    expect((await verify(await signJwt(appleOld, claimsFor("apple", "s")))).sub).toBe("s");
  });

  it("accepts Google tokens with either issuer form and any configured client id", async () => {
    const { verify } = setup();
    for (const iss of ["https://accounts.google.com", "accounts.google.com"]) {
      for (const aud of [GOOGLE_WEB_CLIENT, GOOGLE_IOS_CLIENT]) {
        const token = await signJwt(google, claimsFor("google", "10987654321", { aud, extra: { iss } }));
        expect((await verify(token, googleCfg())).sub).toBe("10987654321");
      }
    }
  });

  it("bad signature → signature", async () => {
    const { verify } = setup();
    // Same kid, but signed by another key.
    expect(await reason(verify(await signJwt(stranger, claimsFor("apple", "s"))))).toBe("signature");
    // Payload swapped after signing.
    const good = await signJwt(apple, claimsFor("apple", "victim"));
    const other = stringToBase64Url(JSON.stringify(claimsFor("apple", "attacker")));
    const [h, , s] = good.split(".");
    expect(await reason(verify(`${h}.${other}.${s}`))).toBe("signature");
    // A Google key does not sign Apple tokens (kid unknown to Apple's JWKS).
    expect(await reason(verify(await signJwt(google, claimsFor("apple", "s"))))).toBe("unknown_key");
  });

  it("wrong issuer or audience → issuer / audience", async () => {
    const { verify } = setup();
    const t = (extra: Record<string, unknown>) => signJwt(apple, claimsFor("apple", "s", { extra }));
    expect(await reason(verify(await t({ iss: "https://accounts.google.com" })))).toBe("issuer");
    expect(await reason(verify(await t({ iss: "https://appleid.apple.com/" })))).toBe("issuer");
    expect(await reason(verify(await t({ aud: "com.other.app" })))).toBe("audience");
    expect(await reason(verify(await t({ aud: [APPLE_AUD] })))).toBe("audience");
    expect(await reason(verify(await t({ aud: undefined })))).toBe("audience");
    // A Google token for another app.
    const g = await signJwt(google, claimsFor("google", "1", { aud: "999-other.apps.googleusercontent.com" }));
    expect(await reason(verify(g, googleCfg()))).toBe("audience");
    // An Apple token presented as Google.
    expect(await reason(verify(await signJwt(apple, claimsFor("apple", "s")), googleCfg()))).toBe("unknown_key");
  });

  it("expired, not yet valid or issued in the future → rejected (60 s of skew)", async () => {
    const { verify } = setup();
    const token = await signJwt(apple, claimsFor("apple", "s")); // exp = NOW + 600 s
    expect(await reason(verify(token, appleCfg(), NOW + 600_000 + 59_000))).toBe("accepted");
    expect(await reason(verify(token, appleCfg(), NOW + 600_000 + 60_000))).toBe("expired");
    const future = await signJwt(apple, claimsFor("apple", "s", { iat: NOW + 61_000 }));
    expect(await reason(verify(future))).toBe("issued_at");
    const nbf = await signJwt(apple, claimsFor("apple", "s", { extra: { nbf: NOW / 1000 + 120 } }));
    expect(await reason(verify(nbf))).toBe("not_yet_valid");
    expect(await reason(verify(await signJwt(apple, claimsFor("apple", "s", { extra: { exp: "soon" } }))))).toBe("expired");
    expect(await reason(verify(await signJwt(apple, claimsFor("apple", "s", { extra: { iat: undefined } }))))).toBe("issued_at");
  });

  it("only RS256: none, HS256 with the public key as secret, RS512 or a missing kid are rejected", async () => {
    const { verify } = setup();
    const payload = stringToBase64Url(JSON.stringify(claimsFor("apple", "s")));
    const none = `${stringToBase64Url(JSON.stringify({ alg: "none", kid: apple.kid }))}.${payload}.`;
    expect(await reason(verify(none))).toBe("format");
    const noneSig = `${stringToBase64Url(JSON.stringify({ alg: "none", kid: apple.kid }))}.${payload}.AAAA`;
    expect(await reason(verify(noneSig))).toBe("algorithm");
    // Classic confusion attack: HMAC keyed with the (public) JWK.
    const hsHeader = stringToBase64Url(JSON.stringify({ alg: "HS256", kid: apple.kid }));
    const hsSig = await hmacSha256(JSON.stringify(apple.jwk), `${hsHeader}.${payload}`);
    const { bytesToBase64Url } = await import("../src/lib/base64url");
    expect(await reason(verify(`${hsHeader}.${payload}.${bytesToBase64Url(hsSig)}`))).toBe("algorithm");
    expect(await reason(verify(await signJwt(apple, claimsFor("apple", "s"), { alg: "RS512" })))).toBe("algorithm");
    expect(await reason(verify(await signJwt(apple, claimsFor("apple", "s"), { kid: undefined })))).toBe("unknown_key");
  });

  it("unknown kid → unknown_key", async () => {
    const { verify } = setup();
    expect(await reason(verify(await signJwt(apple, claimsFor("apple", "s"), { kid: "nope" })))).toBe("unknown_key");
  });

  it("malformed tokens and subjects → format / subject", async () => {
    const { verify } = setup();
    for (const bad of ["", "a.b", "a.b.c.d", "x".repeat(9000), "e30.e30.", "%%%.e30.AAAA"]) {
      expect(await reason(verify(bad)), bad.slice(0, 20)).toBe("format");
    }
    expect(await reason(verify(await signJwt(apple, claimsFor("apple", ""))))).toBe("subject");
    expect(await reason(verify(await signJwt(apple, claimsFor("apple", "x".repeat(256)))))).toBe("subject");
    expect(await reason(verify(await signJwt(apple, claimsFor("apple", "s", { extra: { nonce: 5 } }))))).toBe("nonce");
  });
});

describe("checkNonce", () => {
  const nonce = "Zm9vYmFyYmF6cXV4MDEyMzQ1Njc4OWFiY2RlZmdoaWo";
  const sha256hex = async (t: string) =>
    Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t))), (b) => b.toString(16).padStart(2, "0")).join("");
  const claims = (n: string | null, iat = NOW / 1000) => ({ iss: "", aud: "", sub: "s", iat, exp: iat + 600, nonce: n });

  it("accepts the raw nonce or its lowercase hex SHA-256, and nothing else", async () => {
    for (const provider of ["apple", "google"] as const) {
      await expect(checkNonce(provider, claims(nonce), nonce, NOW)).resolves.toBeUndefined();
      await expect(checkNonce(provider, claims(await sha256hex(nonce)), nonce, NOW)).resolves.toBeUndefined();
      for (const wrong of ["other", (await sha256hex(nonce)).toUpperCase(), await sha256hex("other"), ""]) {
        await expect(checkNonce(provider, claims(wrong), nonce, NOW)).rejects.toMatchObject({ reason: "nonce" });
      }
    }
  });

  it("Apple requires the nonce; Google without one must be at most 5 minutes old", async () => {
    await expect(checkNonce("apple", claims(null), nonce, NOW)).rejects.toMatchObject({ reason: "nonce" });
    await expect(checkNonce("google", claims(null), nonce, NOW)).resolves.toBeUndefined();
    await expect(checkNonce("google", claims(null, NOW / 1000 - 300), nonce, NOW)).resolves.toBeUndefined();
    await expect(checkNonce("google", claims(null, NOW / 1000 - 301), nonce, NOW)).rejects.toMatchObject({ reason: "stale" });
  });
});

describe("JWKS cache", () => {
  it("fetches once, honours max-age, and shares one request between concurrent callers", async () => {
    const { jwks, verify } = setup();
    const token = await signJwt(apple, claimsFor("apple", "s"));
    await Promise.all([verify(token), verify(token), verify(token)]);
    expect(jwks.state.calls).toHaveLength(1);
    const stillCached = await signJwt(apple, claimsFor("apple", "s", { iat: NOW + 3_500_000 }));
    await verify(stillCached, appleCfg(), NOW + 3_599_000);
    expect(jwks.state.calls).toHaveLength(1);
    const later = await signJwt(apple, claimsFor("apple", "s", { iat: NOW + 3_600_000 }));
    await verify(later, appleCfg(), NOW + 3_600_000);
    expect(jwks.state.calls).toHaveLength(2);
  });

  it("an unknown kid (key rotation) re-fetches, at most once a minute", async () => {
    const { jwks, verify } = setup({ apple: [appleOld] });
    await verify(await signJwt(appleOld, claimsFor("apple", "s")));
    jwks.state.keys.apple = [appleOld, apple];
    const rotated = await signJwt(apple, claimsFor("apple", "s"));
    // Within a minute of the last fetch: no new request, the kid is unknown.
    expect(await reason(verify(rotated, appleCfg(), NOW + 30_000))).toBe("unknown_key");
    expect(jwks.state.calls).toHaveLength(1);
    expect(await reason(verify(rotated, appleCfg(), NOW + 60_000))).toBe("accepted");
    expect(jwks.state.calls).toHaveLength(2);
    // A bogus kid cannot make the server fetch on every request.
    for (let i = 0; i < 5; i++) {
      expect(await reason(verify(await signJwt(apple, claimsFor("apple", "s"), { kid: `x${i}` }), appleCfg(), NOW + 61_000))).toBe("unknown_key");
    }
    expect(jwks.state.calls).toHaveLength(2);
  });

  it("provider unreachable → JwksUnavailableError; a stale copy (< 24 h) is used meanwhile", async () => {
    const { jwks, verify } = setup();
    jwks.state.fail = true;
    const token = await signJwt(apple, claimsFor("apple", "s"));
    expect(await reason(verify(token))).toBe("jwks_unavailable");
    jwks.state.fail = false;
    expect(await reason(verify(token))).toBe("accepted");
    jwks.state.fail = true;
    const later = await signJwt(apple, claimsFor("apple", "s", { iat: NOW + 2 * 3_600_000 }));
    expect(await reason(verify(later, appleCfg(), NOW + 2 * 3_600_000))).toBe("accepted");
    const muchLater = await signJwt(apple, claimsFor("apple", "s", { iat: NOW + 25 * 3_600_000 }));
    expect(await reason(verify(muchLater, appleCfg(), NOW + 25 * 3_600_000))).toBe("jwks_unavailable");
  });

  it("HTTP errors, oversized or malformed JWKS → JwksUnavailableError; fetches are aborted after 5 s", async () => {
    const token = await signJwt(apple, claimsFor("apple", "s"));
    const responses: Array<() => Response> = [
      () => new Response("oops", { status: 500 }),
      () => new Response("x".repeat(70_000), { status: 200 }),
      () => new Response("{not json", { status: 200 }),
      () => new Response(JSON.stringify({ nokeys: true }), { status: 200 }),
    ];
    for (const make of responses) {
      const fetchImpl = (async () => make()) as unknown as typeof fetch;
      expect(await reason(verifyIdToken(token, appleCfg(), { now: NOW, fetchImpl, cache: new JwksCache() }))).toBe("jwks_unavailable");
    }
    // The request gets an AbortSignal that fires after 5 s.
    let signal: AbortSignal | undefined;
    const hanging = ((_url: string, init?: RequestInit) => {
      signal = init?.signal ?? undefined;
      return new Promise((_resolve, reject) => signal?.addEventListener("abort", () => reject(new DOMException("aborted", "AbortError"))));
    }) as unknown as typeof fetch;
    const { vi } = await import("vitest");
    vi.useFakeTimers();
    try {
      const pending = reason(verifyIdToken(token, appleCfg(), { now: NOW, fetchImpl: hanging, cache: new JwksCache() }));
      await vi.advanceTimersByTimeAsync(5_000);
      expect(await pending).toBe("jwks_unavailable");
      expect(signal?.aborted).toBe(true);
    } finally {
      vi.useRealTimers();
    }
  });
});
