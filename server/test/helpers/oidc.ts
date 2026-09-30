/**
 * Fake Sign in with Apple / Google: locally generated RSA keys, ID tokens signed like the providers'
 * (RS256 JWTs) and a fake JWKS transport. No network.
 */
import { stringToBase64Url, bytesToBase64Url } from "../../src/lib/base64url";
import { APPLE_JWKS_URL, GOOGLE_JWKS_URL, type Provider } from "../../src/lib/oidc";
import { NOW } from "./setup";

export const APPLE_AUD = "com.marcosfeliz.comefeliz";
export const GOOGLE_WEB_CLIENT = "1234-web.apps.googleusercontent.com";
export const GOOGLE_IOS_CLIENT = "1234-ios.apps.googleusercontent.com";

export interface RsaKey {
  kid: string;
  privateKey: CryptoKey;
  jwk: JsonWebKey & { kid: string };
}

export async function rsaKey(kid: string): Promise<RsaKey> {
  const pair = (await crypto.subtle.generateKey(
    { name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" },
    true,
    ["sign", "verify"],
  )) as CryptoKeyPair;
  const pub = (await crypto.subtle.exportKey("jwk", pair.publicKey)) as JsonWebKey;
  return { kid, privateKey: pair.privateKey, jwk: { kty: "RSA", n: pub.n, e: pub.e, alg: "RS256", use: "sig", kid } };
}

/** Signs `claims` as an RS256 JWT with `key` (header fields can be overridden, e.g. alg or kid). */
export async function signJwt(key: RsaKey, claims: Record<string, unknown>, header: Record<string, unknown> = {}): Promise<string> {
  const h = stringToBase64Url(JSON.stringify({ alg: "RS256", kid: key.kid, typ: "JWT", ...header }));
  const p = stringToBase64Url(JSON.stringify(claims));
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key.privateKey, new TextEncoder().encode(`${h}.${p}`));
  return `${h}.${p}.${bytesToBase64Url(new Uint8Array(sig))}`;
}

const sec = (ms: number) => Math.floor(ms / 1000);

/** Claims like the provider's for `subject` (Apple: 10 min token; Google: 1 hour). */
export function claimsFor(
  provider: Provider,
  subject: string,
  opts: { nonce?: string | null; iat?: number; aud?: string; extra?: Record<string, unknown> } = {},
): Record<string, unknown> {
  const iat = opts.iat ?? NOW;
  const base =
    provider === "apple"
      ? {
          iss: "https://appleid.apple.com",
          aud: opts.aud ?? APPLE_AUD,
          exp: sec(iat) + 600,
          iat: sec(iat),
          sub: subject,
          c_hash: "abc",
          email: "someone@privaterelay.appleid.com",
          email_verified: true,
          is_private_email: true,
          auth_time: sec(iat),
          nonce_supported: true,
        }
      : {
          iss: "https://accounts.google.com",
          azp: "1234-android.apps.googleusercontent.com",
          aud: opts.aud ?? GOOGLE_WEB_CLIENT,
          sub: subject,
          email: "someone@gmail.com",
          email_verified: true,
          name: "Some One",
          iat: sec(iat),
          exp: sec(iat) + 3600,
          // Every real sign-in gives a different token (RSA PKCS#1 v1.5 signatures are deterministic).
          jti: crypto.randomUUID(),
        };
  const nonce = opts.nonce === undefined ? {} : opts.nonce === null ? {} : { nonce: opts.nonce };
  return { ...base, ...nonce, ...opts.extra };
}

/**
 * Fake JWKS endpoints for Apple and Google. `keys` can be changed between calls (key rotation);
 * `fail` makes every request fail; `calls` lists the URLs fetched.
 */
export function fakeJwks(initial: { apple?: RsaKey[]; google?: RsaKey[] }, opts: { maxAge?: number } = {}) {
  const state = {
    keys: { apple: initial.apple ?? [], google: initial.google ?? [] } as Record<Provider, RsaKey[]>,
    fail: false,
    calls: [] as string[],
  };
  const impl = async (url: string | URL | Request) => {
    const u = String(url instanceof Request ? url.url : url);
    state.calls.push(u);
    if (state.fail) throw new TypeError("network down");
    const provider = u === APPLE_JWKS_URL ? "apple" : u === GOOGLE_JWKS_URL ? "google" : null;
    if (!provider) return new Response("not found", { status: 404 });
    return new Response(JSON.stringify({ keys: state.keys[provider].map((k) => k.jwk) }), {
      status: 200,
      headers: { "content-type": "application/json", "cache-control": `public, max-age=${opts.maxAge ?? 3600}` },
    });
  };
  return { state, fetch: impl as unknown as typeof fetch };
}
