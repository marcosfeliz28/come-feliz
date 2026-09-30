/** Bindings, variables and secrets available to the Worker. */
export interface Env {
  DB: D1Database;

  // Variables (wrangler.jsonc → vars)
  CLAUDE_MODEL?: string;
  CLAUDE_EFFORT?: string;
  DAILY_PHOTO_LIMIT?: string;
  WHATSAPP_NUMBER?: string;
  APP_NAME?: string;
  COACH_NAME?: string;

  // Secrets (npx wrangler secret put NAME)
  ANTHROPIC_API_KEY?: string;
  REVENUECAT_SECRET_KEY?: string;
  TOKEN_SECRET?: string;
  ADMIN_PASSWORD?: string;
}

export const DEFAULT_MODEL = "claude-opus-5-5";
export const DEFAULT_DAILY_LIMIT = 10;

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

/** Returns the secret if it is set to a non-empty value. */
export function secret(value: string | undefined): string | null {
  return value && value.trim() !== "" ? value : null;
}
