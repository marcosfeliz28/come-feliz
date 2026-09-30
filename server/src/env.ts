/** Bindings, variables and secrets available to the Worker. */
export interface Env {
  DB: D1Database;

  // Variables (wrangler.jsonc → vars)
  CLAUDE_MODEL?: string;
  CLAUDE_EFFORT?: string;
  DAILY_PHOTO_LIMIT?: string;
  GLOBAL_DAILY_PHOTO_LIMIT?: string;
  WHATSAPP_NUMBER?: string;
  APP_NAME?: string;
  COACH_NAME?: string;

  // Secrets (npx wrangler secret put NAME)
  ANTHROPIC_API_KEY?: string;
  REVENUECAT_SECRET_KEY?: string;
  TOKEN_SECRET?: string;
  ADMIN_PASSWORD?: string;

  /**
   * TEST ONLY: sends Claude requests to a fake local server (e.g. http://127.0.0.1:8788).
   * Ignored unless the host is localhost / 127.0.0.1 / [::1], so it can never leak the API key.
   */
  ANTHROPIC_BASE_URL?: string;
}

export const DEFAULT_MODEL = "claude-opus-5-5";
export const DEFAULT_DAILY_LIMIT = 10;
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
