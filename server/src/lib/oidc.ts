/**
 * Verification of Sign in with Apple / Google ID tokens (OpenID Connect JWTs) with Web Crypto.
 *
 *   - RS256 only (RSASSA-PKCS1-v1_5 + SHA-256); `alg` must be exactly "RS256" and `kid` a known key.
 *   - Keys come from the provider's JWKS (Apple: https://appleid.apple.com/auth/keys, Google:
 *     https://www.googleapis.com/oauth2/v3/certs), cached in memory for their Cache-Control max-age
 *     (5 min – 24 h, default 1 h), re-fetched at most once a minute for an unknown `kid` (key rotation),
 *     with a 5 s timeout and a 64 KiB cap. If a refresh fails, a stale copy (< 24 h) is still used.
 *   - Claims: `iss` (exact), `aud` (a single string from the configured list), `exp` / `nbf` / `iat`
 *     with 60 s of clock skew, and a non-empty `sub`.
 *   - Nonce (`checkNonce`): see the comment there.
 *
 * Nothing here logs the token, its subject or any claim.
 */
import type { Env } from "../env";
import { listVar } from "../env";
import { base64UrlToBytes, base64UrlToString, bytesToBase64Url } from "./base64url";

export type Provider = "apple" | "google";
export const PROVIDERS: readonly Provider[] = ["apple", "google"];

export const APPLE_JWKS_URL = "https://appleid.apple.com/auth/keys";
export const GOOGLE_JWKS_URL = "https://www.googleapis.com/oauth2/v3/certs";
export const APPLE_ISSUERS = ["https://appleid.apple.com"];
export const GOOGLE_ISSUERS = ["https://accounts.google.com", "accounts.google.com"];

/** Accepted distance between the token's times and the server clock. */
export const ID_TOKEN_SKEW_MS = 60 * 1000;
/** Google tokens without our nonce must have been issued at most this long ago. */
export const GOOGLE_MAX_AGE_WITHOUT_NONCE_MS = 5 * 60 * 1000;
export const MAX_ID_TOKEN_LENGTH = 8 * 1024;

const JWKS_TIMEOUT_MS = 5 * 1000;
const JWKS_MAX_BYTES = 64 * 1024;
const JWKS_DEFAULT_TTL_MS = 60 * 60 * 1000;
const JWKS_MIN_TTL_MS = 5 * 60 * 1000;
const JWKS_MAX_TTL_MS = 24 * 60 * 60 * 1000;
/** A stale copy is still usable this long after it was fetched if the provider can't be reached. */
const JWKS_MAX_STALE_MS = 24 * 60 * 60 * 1000;
/** Minimum time between two fetches caused by an unknown `kid`. */
const JWKS_MIN_REFETCH_MS = 60 * 1000;

export interface ProviderConfig {
  provider: Provider;
  jwksUrl: string;
  issuers: readonly string[];
  audiences: readonly string[];
}

/** The provider's settings, or null when its audience (APPLE_BUNDLE_ID / GOOGLE_CLIENT_IDS) is not set. */
export function providerConfig(env: Env, provider: Provider): ProviderConfig | null {
  if (provider === "apple") {
    const audiences = listVar(env.APPLE_BUNDLE_ID);
    return audiences.length ? { provider, jwksUrl: APPLE_JWKS_URL, issuers: APPLE_ISSUERS, audiences } : null;
  }
  const audiences = listVar(env.GOOGLE_CLIENT_IDS);
  return audiences.length ? { provider, jwksUrl: GOOGLE_JWKS_URL, issuers: GOOGLE_ISSUERS, audiences } : null;
}

/** The token is not acceptable. `reason` is safe to return to the client (it contains no token data). */
export class IdTokenError extends Error {
  constructor(readonly reason: string) {
    super(`id token rejected: ${reason}`);
  }
}

/** The provider's keys could not be fetched (and there is no usable cached copy). */
export class JwksUnavailableError extends Error {}

interface JwksEntry {
  keys: JsonWebKey[];
  fetchedAt: number;
  expiresAt: number;
  imported: Map<string, Promise<CryptoKey>>;
}

/** In-memory JWKS cache (one per Worker isolate by default; tests pass their own). */
export class JwksCache {
  readonly entries = new Map<string, JwksEntry>();
  readonly pending = new Map<string, Promise<JwksEntry>>();
}

const defaultCache = new JwksCache();

export interface VerifyDeps {
  now: number;
  fetchImpl?: typeof fetch;
  cache?: JwksCache;
}

export interface IdTokenClaims {
  iss: string;
  aud: string;
  sub: string;
  /** Seconds since epoch, as in the token. */
  iat: number;
  exp: number;
  nonce: string | null;
}

function maxAgeMs(cacheControl: string | null): number {
  const match = /(?:^|,)\s*max-age\s*=\s*(\d+)/i.exec(cacheControl ?? "");
  if (!match) return JWKS_DEFAULT_TTL_MS;
  return Math.min(JWKS_MAX_TTL_MS, Math.max(JWKS_MIN_TTL_MS, Number(match[1]) * 1000));
}

async function fetchJwks(url: string, fetchImpl: typeof fetch, now: number): Promise<JwksEntry> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), JWKS_TIMEOUT_MS);
  try {
    const res = await fetchImpl(url, { headers: { Accept: "application/json" }, signal: controller.signal });
    if (!res.ok) throw new JwksUnavailableError(`JWKS HTTP ${res.status}`);
    const text = await res.text();
    if (text.length > JWKS_MAX_BYTES) throw new JwksUnavailableError("JWKS too large");
    const body = JSON.parse(text) as { keys?: unknown };
    if (!Array.isArray(body.keys)) throw new JwksUnavailableError("JWKS without keys");
    const keys = body.keys.filter((k): k is JsonWebKey => typeof k === "object" && k !== null);
    return { keys, fetchedAt: now, expiresAt: now + maxAgeMs(res.headers.get("Cache-Control")), imported: new Map() };
  } catch (err) {
    if (err instanceof JwksUnavailableError) throw err;
    throw new JwksUnavailableError(err instanceof Error ? err.name : "JWKS fetch failed");
  } finally {
    clearTimeout(timer);
  }
}

/** Fetches the JWKS once for concurrent callers; on failure falls back to a not-too-stale copy. */
async function refresh(url: string, cache: JwksCache, fetchImpl: typeof fetch, now: number): Promise<JwksEntry> {
  let pending = cache.pending.get(url);
  if (!pending) {
    pending = fetchJwks(url, fetchImpl, now)
      .then((entry) => {
        cache.entries.set(url, entry);
        return entry;
      })
      .finally(() => cache.pending.delete(url));
    cache.pending.set(url, pending);
  }
  try {
    return await pending;
  } catch (err) {
    const stale = cache.entries.get(url);
    if (stale && now - stale.fetchedAt < JWKS_MAX_STALE_MS) return stale;
    throw err;
  }
}

function importRsaKey(jwk: JsonWebKey): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "jwk",
    { kty: "RSA", n: jwk.n, e: jwk.e, alg: "RS256", ext: true },
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["verify"],
  );
}

function usableKey(jwk: JsonWebKey & { kid?: unknown }, kid: string): boolean {
  return (
    jwk.kid === kid &&
    jwk.kty === "RSA" &&
    typeof jwk.n === "string" &&
    typeof jwk.e === "string" &&
    (jwk.use === undefined || jwk.use === "sig") &&
    (jwk.alg === undefined || jwk.alg === "RS256")
  );
}

async function keyFor(cfg: ProviderConfig, kid: string, deps: VerifyDeps): Promise<CryptoKey> {
  const cache = deps.cache ?? defaultCache;
  const fetchImpl = deps.fetchImpl ?? fetch;
  let entry = cache.entries.get(cfg.jwksUrl);
  if (!entry || entry.expiresAt <= deps.now) entry = await refresh(cfg.jwksUrl, cache, fetchImpl, deps.now);
  let jwk = entry.keys.find((k) => usableKey(k, kid));
  if (!jwk && deps.now - entry.fetchedAt >= JWKS_MIN_REFETCH_MS) {
    entry = await refresh(cfg.jwksUrl, cache, fetchImpl, deps.now);
    jwk = entry.keys.find((k) => usableKey(k, kid));
  }
  if (!jwk) throw new IdTokenError("unknown_key");
  const imported = entry.imported;
  let key = imported.get(kid);
  if (!key) {
    key = importRsaKey(jwk);
    imported.set(kid, key);
    key.catch(() => imported.delete(kid));
  }
  try {
    return await key;
  } catch {
    throw new IdTokenError("unknown_key");
  }
}

function parseSegment(segment: string): Record<string, unknown> | null {
  const text = base64UrlToString(segment);
  if (text === null) return null;
  try {
    const value = JSON.parse(text) as unknown;
    return typeof value === "object" && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

const isTime = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v) && v > 0;

/**
 * Verifies signature and standard claims. Throws IdTokenError (reason: format, algorithm, unknown_key,
 * signature, issuer, audience, expired, not_yet_valid, issued_at, subject) or JwksUnavailableError.
 */
export async function verifyIdToken(token: string, cfg: ProviderConfig, deps: VerifyDeps): Promise<IdTokenClaims> {
  if (typeof token !== "string" || token.length === 0 || token.length > MAX_ID_TOKEN_LENGTH) throw new IdTokenError("format");
  const parts = token.split(".");
  if (parts.length !== 3) throw new IdTokenError("format");
  const [h, p, s] = parts as [string, string, string];
  const header = parseSegment(h);
  const claims = parseSegment(p);
  const signature = base64UrlToBytes(s);
  if (!header || !claims || !signature || signature.length === 0 || bytesToBase64Url(signature) !== s) {
    throw new IdTokenError("format");
  }
  // Only RS256: never "none", HS256 (a public key used as an HMAC secret) or anything else.
  if (header.alg !== "RS256") throw new IdTokenError("algorithm");
  if (typeof header.kid !== "string" || header.kid.length === 0 || header.kid.length > 256) throw new IdTokenError("unknown_key");

  const key = await keyFor(cfg, header.kid, deps);
  const ok = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, signature, new TextEncoder().encode(`${h}.${p}`));
  if (!ok) throw new IdTokenError("signature");

  if (typeof claims.iss !== "string" || !cfg.issuers.includes(claims.iss)) throw new IdTokenError("issuer");
  if (typeof claims.aud !== "string" || !cfg.audiences.includes(claims.aud)) throw new IdTokenError("audience");
  if (!isTime(claims.exp) || deps.now >= claims.exp * 1000 + ID_TOKEN_SKEW_MS) throw new IdTokenError("expired");
  if (claims.nbf !== undefined && (!isTime(claims.nbf) || claims.nbf * 1000 > deps.now + ID_TOKEN_SKEW_MS)) {
    throw new IdTokenError("not_yet_valid");
  }
  if (!isTime(claims.iat) || claims.iat * 1000 > deps.now + ID_TOKEN_SKEW_MS || claims.iat > claims.exp) {
    throw new IdTokenError("issued_at");
  }
  if (typeof claims.sub !== "string" || claims.sub.length === 0 || claims.sub.length > 255) throw new IdTokenError("subject");
  if (claims.nonce !== undefined && typeof claims.nonce !== "string") throw new IdTokenError("nonce");

  return {
    iss: claims.iss,
    aud: claims.aud,
    sub: claims.sub,
    iat: claims.iat,
    exp: claims.exp,
    nonce: typeof claims.nonce === "string" ? claims.nonce : null,
  };
}

async function sha256Hex(text: string): Promise<string> {
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)));
  return Array.from(digest, (b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * The token's `nonce` claim against the single-use server nonce N (the app sends N in the body).
 * Accepted forms of the claim: exactly N, or lowercase hex SHA-256(N) (what Apple returns when the
 * client passes the hashed nonce, as Firebase does). The app passes N itself (see src/lib/account.ts).
 *
 *   - Apple: the claim is required.
 *   - Google: @react-native-google-signin/google-signin (free version) cannot pass a nonce, so its
 *     tokens have none. Then the token must have been issued within the last 5 minutes; the caller
 *     also stores its hash so it is accepted only once. If a nonce is present it must match.
 *
 * Throws IdTokenError("nonce") or IdTokenError("stale").
 */
export async function checkNonce(provider: Provider, claims: IdTokenClaims, serverNonce: string, now: number): Promise<void> {
  if (claims.nonce !== null) {
    if (claims.nonce === serverNonce || claims.nonce === (await sha256Hex(serverNonce))) return;
    throw new IdTokenError("nonce");
  }
  if (provider === "apple") throw new IdTokenError("nonce");
  if (now - claims.iat * 1000 > GOOGLE_MAX_AGE_WITHOUT_NONCE_MS) throw new IdTokenError("stale");
}
