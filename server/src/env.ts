/** Bindings, variables and secrets available to the Worker. */
export interface Env {
  DB: D1Database;

  // Variables (wrangler.jsonc → vars)
  CLAUDE_MODEL?: string;
  CLAUDE_EFFORT?: string;
  /** Output cap per photo (thinking + JSON). Default 2000, clamped to 1000–16000. */
  CLAUDE_MAX_TOKENS?: string;
  DAILY_PHOTO_LIMIT?: string;
  GLOBAL_DAILY_PHOTO_LIMIT?: string;
  PLUS_INCLUDED_PHOTOS?: string;
  PACK_PHOTOS?: string;
  COACH_MONTH_PHOTOS?: string;
  COACH_MONTH_DAYS?: string;
  /** "true" re-enables the legacy MF-XXXX coach codes and the /admin panel. Default "false". */
  COACH_CODES_ENABLED?: string;
  WHATSAPP_NUMBER?: string;
  APP_NAME?: string;
  COACH_NAME?: string;

  // Secrets (npx wrangler secret put NAME)
  ANTHROPIC_API_KEY?: string;
  REVENUECAT_SECRET_KEY?: string;
  /** Signs session tokens (and the legacy coach tokens). Required for AI photos and credits. */
  TOKEN_SECRET?: string;
  ADMIN_PASSWORD?: string;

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
  /** Credits included with an active plus or coach entitlement. */
  plusIncludedPhotos: number;
  /** Credits per comefeliz_fotos_100 purchase. */
  packPhotos: number;
  /** Credits per comefeliz_coach_1m purchase. */
  coachMonthPhotos: number;
  /** Days of Coach access per comefeliz_coach_1m purchase. */
  coachMonthDays: number;
}

export function creditConfig(env: Env): CreditConfig {
  return {
    plusIncludedPhotos: intVar(env.PLUS_INCLUDED_PHOTOS, 150),
    packPhotos: intVar(env.PACK_PHOTOS, 100),
    coachMonthPhotos: intVar(env.COACH_MONTH_PHOTOS, 60),
    coachMonthDays: intVar(env.COACH_MONTH_DAYS, 30),
  };
}

/** Legacy MF-XXXX coach codes, /v1/redeem-code, /v1/code-status and /admin. Off unless "true". */
export function coachCodesEnabled(env: Env): boolean {
  return ["true", "1", "yes"].includes((env.COACH_CODES_ENABLED ?? "").trim().toLowerCase());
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

/** Returns the secret if it is set to a non-empty value. */
export function secret(value: string | undefined): string | null {
  return value && value.trim() !== "" ? value : null;
}
