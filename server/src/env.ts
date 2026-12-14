import { MACROS_INCLUDED_PHOTOS, PHOTO_PACK_SIZE } from "../../src/lib/serviceCatalog";

/** Bindings, variables and secrets available to the Worker. */
export interface Env {
  DB: D1Database;
  /**
   * Optional: branded products by barcode (separate D1 database come-feliz-productos, see
   * migrations-products/ and products/build.ts). Unset → GET /v1/products/:code answers 503.
   */
  PRODUCTS?: D1Database;
  /**
   * Optional: R2 bucket come-feliz-backups for the daily database backup (lib/backup.ts, L1-10). Unset → the backup is
   * skipped without error.
   */
  BACKUPS?: R2Bucket;
  /**
   * Optional: Cloudflare Email Routing `send_email` binding for the owner's alerts (lib/alerts.ts, point 258). Together with
   * ALERT_TO (the verified address). Unset → no alert mail is sent.
   */
  ALERT_EMAIL?: SendEmail;
  /** Where the alerts go: the owner's verified Email Routing address. */
  ALERT_TO?: string;

  // Variables (wrangler.jsonc → vars)
  CLAUDE_MODEL?: string;
  CLAUDE_EFFORT?: string;
  /** Output cap per photo (thinking + JSON). Default 2000, clamped to 1000–16000. */
  CLAUDE_MAX_TOKENS?: string;
  /** Timeout of the Claude call in ms. Default 30000, clamped to 5000–120000. */
  CLAUDE_TIMEOUT_MS?: string;
  /** RevenueCat time budget per request in ms (each call and all calls together). Default 8000, clamped to 100–30000. */
  RC_TIMEOUT_MS?: string;
  DAILY_PHOTO_LIMIT?: string;
  GLOBAL_DAILY_PHOTO_LIMIT?: string;
  /**
   * D-2: photos per day paid with store sandbox purchases (testers, App Review), on their own counter,
   * never the production one. Default 30; 0 turns sandbox photos off.
   */
  SANDBOX_DAILY_PHOTO_LIMIT?: string;
  /** D-2: photos per day for one sandbox user. Default 10 (never above DAILY_PHOTO_LIMIT). */
  SANDBOX_USER_DAILY_PHOTO_LIMIT?: string;
  /**
   * D-3: calls per user and day that may have been billed without giving a result (refusal, cut-off or
   * invalid answer, timeout). The credit is given back, but after this many no new attempt starts that
   * day. Default 5.
   */
  FAILED_PHOTOS_PER_USER_PER_DAY?: string;
  /** D-3: photos one user may have being analyzed at once. Default 2. */
  PARALLEL_PHOTOS_PER_USER?: string;
  PLUS_INCLUDED_PHOTOS?: string;
  /** AI photos included with Macros Avanzada / the Versión completa (one pool per account). Default 10 (owner, 7 Dec 2026). */
  MACROS_INCLUDED_PHOTOS?: string;
  PACK_PHOTOS?: string;
  COACH_MONTH_PHOTOS?: string;
  COACH_MONTH_DAYS?: string;
  /** "true" re-enables the legacy MF-XXXX coach codes and the /admin panel. Default "false". */
  COACH_CODES_ENABLED?: string;
  /**
   * "true" turns on coach messages: the /panel page, POST /v1/coach/messages and POST /v1/push/register.
   * Default "false" (/panel answers 404, the app gets `{ enabled: false }`).
   */
  COACH_MESSAGES_ENABLED?: string;
  /**
   * "true" turns on «Retos y planes» phase B (docs/FASE_B.md): /v1/plans/*. Default "false": those routes
   * answer 503 not_enabled before touching anything.
   */
  PLANS_ENABLED?: string;
  /** "true" turns on the chat with the coach (docs/CENTRAL_COACH.md): /v1/chat/* and /v1/coach-app/*. Default "false". */
  CHAT_ENABLED?: string;
  /**
   * "true" gives a plan bought in the STORE SANDBOX (RevenueCat `is_sandbox`: App Review, TestFlight, Google test accounts)
   * a demo plan at once instead of the 2-business-day wait (decision of 8 Dec 2026, L2-27; docs/REVISION_TIENDAS_DEMO.md).
   * Production purchases never get it, whatever this says. Default "false"; on only while a version is in store review.
   */
  REVIEW_DEMO_ENABLED?: string;
  /** Ed25519 public key (raw, base64url) of the coach's desktop program: it signs every /v1/coach-app request. */
  COACH_APP_PUBLIC_KEY?: string;
  /** X25519 public key (base64url) the clients encrypt their messages to (cf-box-v1). Only Marcos has its pair. */
  COACH_BOX_KEY?: string;
  /** Ed25519 private key (PKCS#8, base64url) that signs each service's validity for the app. Secret. */
  PLANS_SIGNING_KEY?: string;
  /**
   * "true" turns on Marcos's assistant (docs/ASISTENTE_COACH_CLAUDE.md): /v1/coach-app/assistant/*. Needs ANTHROPIC_API_KEY.
   * Default "false": those routes answer 503 not_enabled.
   */
  ASSISTANT_ENABLED?: string;
  /** Model of the assistant (default: DEFAULT_MODEL). Change it here, no code change needed. */
  COACH_ASSISTANT_MODEL?: string;
  /** Assistant requests per hour for the whole coach program. Default 300, clamped to 1–10000. */
  ASSISTANT_REQUESTS_PER_HOUR?: string;
  WHATSAPP_NUMBER?: string;
  /** Email for refunds of challenges and plans, shown in the terms (owner, 5 October 2026). Empty: not shown yet. */
  CONTACT_EMAIL?: string;
  APP_NAME?: string;
  COACH_NAME?: string;
  /** Sign in with Apple: accepted `aud` (the iOS bundle id; comma-separated for several). Unset → 503. */
  APPLE_BUNDLE_ID?: string;
  /** Google Sign-In: accepted `aud` OAuth client ids, comma-separated. Unset → 503. */
  GOOGLE_CLIENT_IDS?: string;
  /**
   * Per-IP hourly limits (anti-abuse). Mobile carriers share one IP among many customers (CGNAT),
   * so they must be generous; see the defaults in lib/session.ts, lib/identity.ts, routes/account.ts.
   */
  SESSIONS_PER_IP_PER_HOUR?: string;
  /** New phones per IPv6 /48 network per hour (audit of 19 October 2026, M-1). */
  SESSIONS_PER_NETWORK_PER_HOUR?: string;
  /** New phones per hour in total, all networks together (M-1). Known phones are not counted. */
  NEW_SESSIONS_PER_HOUR?: string;
  SESSIONS_PER_DEVICE_PER_HOUR?: string;
  RC_LOOKUPS_PER_IP_PER_HOUR?: string;
  /** RevenueCat cache misses per IPv6 /48 network per hour (M-1). */
  RC_LOOKUPS_PER_NETWORK_PER_HOUR?: string;
  /** RevenueCat cache misses per hour in total (M-1): keeps RevenueCat and D1 within their quotas. */
  RC_LOOKUPS_PER_HOUR_TOTAL?: string;
  ACCOUNT_REQUESTS_PER_IP_PER_HOUR?: string;
  /** Public reads without a session (security audit of 7 December 2026): barcode lookups and the published challenge, per IP and hour. */
  PRODUCT_LOOKUPS_PER_IP_PER_HOUR?: string;
  CONTENT_READS_PER_IP_PER_HOUR?: string;

  // Secrets (npx wrangler secret put NAME)
  ANTHROPIC_API_KEY?: string;
  REVENUECAT_SECRET_KEY?: string;
  /** Signs session tokens (and the legacy coach tokens). Required for AI photos and credits. */
  TOKEN_SECRET?: string;
  /** Password of the /panel (coach messages) and legacy /admin pages. Unset → their APIs answer 503. */
  ADMIN_PASSWORD?: string;
  /**
   * Optional: Expo access token, sent as `Authorization: Bearer` to Expo's push API (required by Expo only
   * when "Enhanced push security" is on for the project).
   */
  EXPO_ACCESS_TOKEN?: string;
  /** RevenueCat webhook: RevenueCat sends `Authorization: Bearer <this>`. Unset → the webhook answers 503. */
  REVENUECAT_WEBHOOK_SECRET?: string;
  /**
   * Optional: revoke Sign in with Apple tokens when a linked account is deleted. All three are needed
   * (Apple Developer team id, and the id and .p8 contents of a key with "Sign in with Apple" enabled).
   */
  APPLE_TEAM_ID?: string;
  APPLE_SIGNIN_KEY_ID?: string;
  APPLE_SIGNIN_PRIVATE_KEY?: string;

  /**
   * TEST ONLY: sends Claude requests to a fake local server (e.g. http://127.0.0.1:8788).
   * Ignored unless the host is localhost / 127.0.0.1 / [::1], so it can never leak the API key.
   */
  ANTHROPIC_BASE_URL?: string;
}

export const DEFAULT_MODEL = "claude-opus-5-5";
/** Per-user daily anti-abuse cap (photos are paid with credits). */
export const DEFAULT_DAILY_LIMIT = 30;
export const DEFAULT_GLOBAL_DAILY_LIMIT = 300;

export function appName(env: Env): string {
  return env.APP_NAME?.trim() || "Come Feliz";
}

export function coachName(env: Env): string {
  return env.COACH_NAME?.trim() || "Marcos Feliz";
}

/** CONTACT_EMAIL if it looks like an address, else "" (the terms then say it is not published yet). */
export function contactEmail(env: Env): string {
  const email = (env.CONTACT_EMAIL ?? "").trim();
  return /^[^\s@<>"']+@[^\s@<>"']+\.[a-z]{2,}$/i.test(email) ? email : "";
}

export function whatsappNumber(env: Env): string {
  const digits = (env.WHATSAPP_NUMBER ?? "").replace(/\D/g, "");
  return digits || "18296101655";
}

export function dailyPhotoLimit(env: Env): number {
  const n = Number.parseInt(env.DAILY_PHOTO_LIMIT ?? "", 10);
  return Number.isFinite(n) && n > 0 ? n : DEFAULT_DAILY_LIMIT;
}

/** Non-negative integer var with a default for missing/invalid values. */
function intVar(value: string | undefined, fallback: number): number {
  const raw = (value ?? "").trim();
  if (raw === "") return fallback;
  const n = Number(raw);
  return Number.isInteger(n) && n >= 0 ? n : fallback;
}

export interface CreditConfig {
  /** Credits included with an active plus or coach entitlement (RETIRED tiers: only QA/test data). */
  plusIncludedPhotos: number;
  /** Credits included with comefeliz_macros_avanzada / comefeliz_completa (once per account). Default 10. */
  macrosIncludedPhotos?: number;
  /** Credits per (retired) comefeliz_fotos_100 purchase. */
  packPhotos: number;
  /** Credits per comefeliz_fotos_30 purchase. Default 30. */
  pack30Photos?: number;
  /** Credits per comefeliz_coach_1m purchase. */
  coachMonthPhotos: number;
  /** Days of Coach access per comefeliz_coach_1m purchase. */
  coachMonthDays: number;
}

export function creditConfig(env: Env): CreditConfig {
  return {
    plusIncludedPhotos: intVar(env.PLUS_INCLUDED_PHOTOS, 150),
    macrosIncludedPhotos: intVar(env.MACROS_INCLUDED_PHOTOS, MACROS_INCLUDED_PHOTOS),
    packPhotos: intVar(env.PACK_PHOTOS, 100),
    pack30Photos: PHOTO_PACK_SIZE,
    coachMonthPhotos: intVar(env.COACH_MONTH_PHOTOS, 60),
    coachMonthDays: intVar(env.COACH_MONTH_DAYS, 30),
  };
}

/** Integer var clamped to [min, max], with a default for missing/invalid values. */
function clampedIntVar(value: string | undefined, fallback: number, min: number, max: number): number {
  const raw = (value ?? "").trim();
  const n = raw === "" ? Number.NaN : Number(raw);
  if (!Number.isInteger(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

export const DEFAULT_CLAUDE_TIMEOUT_MS = 30_000;
export const DEFAULT_RC_TIMEOUT_MS = 8_000;

/** A per-IP hourly limit from its variable: the default when unset or invalid, between 1 and 100000. */
export function perIpHourlyLimit(value: string | undefined, fallback: number): number {
  return clampedIntVar(value, fallback, 1, 100_000);
}

/** Timeout of the Claude call (CLAUDE_TIMEOUT_MS): default 30 s, clamped to 5–120 s. */
export function claudeTimeoutMs(env: Pick<Env, "CLAUDE_TIMEOUT_MS">): number {
  return clampedIntVar(env.CLAUDE_TIMEOUT_MS, DEFAULT_CLAUDE_TIMEOUT_MS, 5_000, 120_000);
}

/** RevenueCat time budget per request (RC_TIMEOUT_MS): default 8 s, clamped to 0.1–30 s. */
export function revenueCatTimeoutMs(env: Pick<Env, "RC_TIMEOUT_MS">): number {
  return clampedIntVar(env.RC_TIMEOUT_MS, DEFAULT_RC_TIMEOUT_MS, 100, 30_000);
}

/** Legacy MF-XXXX codes already redeemed: /v1/code-status and X-Coach-Token. Off unless "true". Redeeming and /admin are retired (L3-49). */
export function coachCodesEnabled(env: Env): boolean {
  return ["true", "1", "yes"].includes((env.COACH_CODES_ENABLED ?? "").trim().toLowerCase());
}

/** Coach messages: /panel, POST /v1/coach/messages and POST /v1/push/register. Off unless "true". */
/** «Retos y planes» phase B routes (/v1/plans/*). */
export function plansEnabled(env: Env): boolean {
  return ["true", "1", "yes"].includes((env.PLANS_ENABLED ?? "").trim().toLowerCase());
}

export function chatEnabled(env: Env): boolean {
  return ["true", "1", "yes"].includes((env.CHAT_ENABLED ?? "").trim().toLowerCase());
}

/** Marcos's assistant (/v1/coach-app/assistant/*). Off unless "true". */
/** L2-27: the store-review demo plan for sandbox purchases. Off unless REVIEW_DEMO_ENABLED is "true". */
export function reviewDemoEnabled(env: Pick<Env, "REVIEW_DEMO_ENABLED">): boolean {
  return ["true", "1", "yes"].includes((env.REVIEW_DEMO_ENABLED ?? "").trim().toLowerCase());
}

export function assistantEnabled(env: Pick<Env, "ASSISTANT_ENABLED">): boolean {
  return ["true", "1", "yes"].includes((env.ASSISTANT_ENABLED ?? "").trim().toLowerCase());
}

export function assistantRequestsPerHour(env: Pick<Env, "ASSISTANT_REQUESTS_PER_HOUR">): number {
  return clampedIntVar(env.ASSISTANT_REQUESTS_PER_HOUR, 300, 1, 10_000);
}

export function coachMessagesEnabled(env: Env): boolean {
  return ["true", "1", "yes"].includes((env.COACH_MESSAGES_ENABLED ?? "").trim().toLowerCase());
}

/**
 * Maximum AI photos per day for the whole service (all users). 0 = unlimited.
 * Missing or invalid values fall back to the default (300).
 */
export function globalDailyPhotoLimit(env: Env): number {
  const raw = (env.GLOBAL_DAILY_PHOTO_LIMIT ?? "").trim();
  if (raw === "") return DEFAULT_GLOBAL_DAILY_LIMIT;
  const n = Number(raw);
  return Number.isInteger(n) && n >= 0 ? n : DEFAULT_GLOBAL_DAILY_LIMIT;
}

export const DEFAULT_SANDBOX_DAILY_LIMIT = 30;
export const DEFAULT_SANDBOX_USER_DAILY_LIMIT = 10;
export const DEFAULT_FAILED_PHOTOS_PER_USER = 5;
export const DEFAULT_PARALLEL_PHOTOS_PER_USER = 2;

/** D-2: daily photos of the sandbox budget (0 = sandbox photos off). Default 30, at most 100000. */
export function sandboxDailyPhotoLimit(env: Pick<Env, "SANDBOX_DAILY_PHOTO_LIMIT">): number {
  return clampedIntVar(env.SANDBOX_DAILY_PHOTO_LIMIT, DEFAULT_SANDBOX_DAILY_LIMIT, 0, 100_000);
}

/** D-2: one sandbox user's daily photos (1 to the normal per-user limit). */
export function sandboxUserDailyPhotoLimit(env: Env): number {
  const normal = dailyPhotoLimit(env);
  return Math.min(normal, clampedIntVar(env.SANDBOX_USER_DAILY_PHOTO_LIMIT, DEFAULT_SANDBOX_USER_DAILY_LIMIT, 1, 100_000));
}

/** D-3: billed calls without a result per user and day before attempts stop (1–1000, default 5). */
export function failedPhotosPerUser(env: Pick<Env, "FAILED_PHOTOS_PER_USER_PER_DAY">): number {
  return clampedIntVar(env.FAILED_PHOTOS_PER_USER_PER_DAY, DEFAULT_FAILED_PHOTOS_PER_USER, 1, 1_000);
}

/** D-3: photos of one user analyzed at once (1–100, default 2). */
export function parallelPhotosPerUser(env: Pick<Env, "PARALLEL_PHOTOS_PER_USER">): number {
  return clampedIntVar(env.PARALLEL_PHOTOS_PER_USER, DEFAULT_PARALLEL_PHOTOS_PER_USER, 1, 100);
}

/** Comma-separated variable → trimmed non-empty values. */
export function listVar(value: string | undefined): string[] {
  return (value ?? "")
    .split(",")
    .map((v) => v.trim())
    .filter((v) => v.length > 0);
}

/** Returns the secret if it is set to a non-empty value. */
export function secret(value: string | undefined): string | null {
  return value && value.trim() !== "" ? value : null;
}

/** Shortest TOKEN_SECRET accepted (`openssl rand -hex 32` gives 64 characters). */
export const MIN_TOKEN_SECRET_LENGTH = 32;
const PLACEHOLDER_TOKEN_SECRET = "cambia-esto-por-una-cadena-larga-y-aleatoria";

/**
 * TOKEN_SECRET only if it is long enough and not the example's placeholder: a weak one could be guessed
 * and used to forge sessions (audit, 3 October 2026). Otherwise the server works as if it were missing
 * (503 not_configured), like the admin password.
 */
export function usableTokenSecret(value: string | undefined): string | null {
  const v = secret(value);
  if (!v) return null;
  if (v.trim().length < MIN_TOKEN_SECRET_LENGTH || v.trim() === PLACEHOLDER_TOKEN_SECRET) {
    console.warn({ event: "token_secret_weak" });
    return null;
  }
  return v;
}
