/**
 * Sign in with Apple token revocation when a linked account is deleted (App Store Review Guideline
 * 5.1.1(v)). Only active when APPLE_TEAM_ID, APPLE_SIGNIN_KEY_ID and APPLE_SIGNIN_PRIVATE_KEY are set.
 *
 * Flow (A VERIFICAR against Apple's current documentation before relying on it):
 *   1. client_secret = ES256 JWT { iss: team id, iat, exp (+5 min), aud: "https://appleid.apple.com",
 *      sub: client id (the bundle id) }, header { alg: "ES256", kid: key id }, signed with the .p8 key.
 *   2. POST https://appleid.apple.com/auth/token (grant_type=authorization_code, code = the
 *      `authorizationCode` the app got from the re-authentication just before deleting) → refresh_token.
 *   3. POST https://appleid.apple.com/auth/revoke with that token.
 * Each call has a 5 s timeout. Nothing about the user or the tokens is logged.
 */
import type { Env } from "../env";
import { secret } from "../env";
import { bytesToBase64Url, stringToBase64Url } from "./base64url";

export const APPLE_TOKEN_URL = "https://appleid.apple.com/auth/token";
export const APPLE_REVOKE_URL = "https://appleid.apple.com/auth/revoke";
const TIMEOUT_MS = 5 * 1000;

export interface AppleRevokeConfig {
  teamId: string;
  keyId: string;
  privateKeyPem: string;
}

export function appleRevokeConfig(env: Env): AppleRevokeConfig | null {
  const teamId = secret(env.APPLE_TEAM_ID)?.trim();
  const keyId = secret(env.APPLE_SIGNIN_KEY_ID)?.trim();
  const privateKeyPem = secret(env.APPLE_SIGNIN_PRIVATE_KEY);
  return teamId && keyId && privateKeyPem ? { teamId, keyId, privateKeyPem } : null;
}

/** PKCS#8 PEM (the .p8 file; "\n" escapes accepted) → ECDSA P-256 signing key. */
async function importP8(pem: string): Promise<CryptoKey> {
  const body = pem
    .replace(/\\n/g, "\n")
    .replace(/-----(BEGIN|END) PRIVATE KEY-----/g, "")
    .replace(/\s+/g, "");
  const der = Uint8Array.from(atob(body), (c) => c.charCodeAt(0));
  return crypto.subtle.importKey("pkcs8", der, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
}

/** ES256 client secret for Apple's token endpoints (valid 5 minutes). */
export async function appleClientSecret(cfg: AppleRevokeConfig, clientId: string, now: number): Promise<string> {
  const iat = Math.floor(now / 1000);
  const header = stringToBase64Url(JSON.stringify({ alg: "ES256", kid: cfg.keyId }));
  const payload = stringToBase64Url(
    JSON.stringify({ iss: cfg.teamId, iat, exp: iat + 300, aud: "https://appleid.apple.com", sub: clientId }),
  );
  const key = await importP8(cfg.privateKeyPem);
  // Web Crypto returns the raw r || s form that JWS (ES256) expects.
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, new TextEncoder().encode(`${header}.${payload}`));
  return `${header}.${payload}.${bytesToBase64Url(new Uint8Array(sig))}`;
}

async function postForm(fetchImpl: typeof fetch, url: string, form: Record<string, string>): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    return await fetchImpl(url, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
      body: new URLSearchParams(form).toString(),
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Exchanges the authorization code and revokes the resulting token. Returns true when Apple confirmed
 * the revocation, false on any failure (the account is deleted anyway).
 */
export async function revokeAppleAuthorization(
  cfg: AppleRevokeConfig,
  clientId: string,
  authorizationCode: string,
  opts: { now: number; fetchImpl?: typeof fetch },
): Promise<boolean> {
  const fetchImpl = opts.fetchImpl ?? fetch;
  try {
    const clientSecret = await appleClientSecret(cfg, clientId, opts.now);
    const tokenRes = await postForm(fetchImpl, APPLE_TOKEN_URL, {
      client_id: clientId,
      client_secret: clientSecret,
      code: authorizationCode,
      grant_type: "authorization_code",
    });
    if (!tokenRes.ok) {
      console.warn("apple_revoke", { step: "token", status: tokenRes.status });
      return false;
    }
    const tokens = (await tokenRes.json()) as { refresh_token?: unknown; access_token?: unknown };
    const [token, hint] =
      typeof tokens.refresh_token === "string"
        ? [tokens.refresh_token, "refresh_token"]
        : typeof tokens.access_token === "string"
          ? [tokens.access_token, "access_token"]
          : [null, null];
    if (!token || !hint) {
      console.warn("apple_revoke", { step: "token", status: "no_token" });
      return false;
    }
    const revokeRes = await postForm(fetchImpl, APPLE_REVOKE_URL, {
      client_id: clientId,
      client_secret: clientSecret,
      token,
      token_type_hint: hint,
    });
    if (!revokeRes.ok) console.warn("apple_revoke", { step: "revoke", status: revokeRes.status });
    return revokeRes.ok;
  } catch (err) {
    console.warn("apple_revoke", { step: "error", error: err instanceof Error ? err.name : "unknown" });
    return false;
  }
}
