/**
 * Come Feliz API — Cloudflare Worker.
 * Contract: docs/API.md (repository root).
 */
import type { Env } from "./env";
import { coachCodesEnabled } from "./env";
import { cleanupAccounts } from "./lib/accounts";
import { bytesToBase64Url } from "./lib/base64url";
import { randomBytes } from "./lib/crypto";
import { errorResponse, html, HttpError, json } from "./lib/http";
import { runScheduled } from "./lib/maintenance";
import { adminCsp, renderAdminPage } from "./pages/admin";
import { PUBLIC_PAGE_CSP } from "./pages/layout";
import { type PageKind, renderLegalPage } from "./pages/legal";
import { Router } from "./router";
import {
  handleCreateCode,
  handleDeleteCode,
  handleExtendCode,
  handleListCodes,
  handleResetDevices,
  handleRevokeCode,
  requireAdmin,
} from "./routes/admin";
import {
  handleAccountDelete,
  handleAccountDevices,
  handleAccountLink,
  handleAccountNonce,
  handleAccountRevoke,
  handleAccountUnlink,
} from "./routes/account";
import { handleAnalyzePhoto } from "./routes/analyze";
import { handleCodeStatus, handleRedeemCode } from "./routes/coach";
import { handleCredits } from "./routes/credits";
import { handleProduct } from "./routes/products";
import { handleSession } from "./routes/session";
import { handleRevenueCatWebhook } from "./routes/webhooks";

/**
 * Legacy MF-XXXX coach codes, off unless COACH_CODES_ENABLED is "true" (any method):
 * /v1/redeem-code and /v1/code-status ("codes") answer 503 maintenance; /admin and /admin/* ("admin")
 * answer 404. The path is percent-decoded and lower-cased and empty segments are ignored before
 * comparing, so no spelling of these paths (//, trailing /, %2D, upper case) gets past the flag.
 */
export function legacyCoachRoute(pathname: string): "codes" | "admin" | null {
  let path = pathname;
  try {
    path = decodeURIComponent(pathname);
  } catch {
    // malformed escapes: compare the raw path
  }
  const parts = path.toLowerCase().split("/").filter((p) => p.length > 0);
  if (parts[0] === "admin") return "admin";
  if (parts.length === 2 && parts[0] === "v1" && (parts[1] === "redeem-code" || parts[1] === "code-status")) {
    return "codes";
  }
  return null;
}

// Not exported: workerd only accepts functions and handlers as named exports of the main module.
const CODES_MAINTENANCE_MESSAGE = "El canje de códigos se encuentra temporalmente en mantenimiento";

function legalPage(kind: PageKind) {
  return (request: Request, env: Env) => {
    const lang = new URL(request.url).searchParams.get("lang")?.toLowerCase().startsWith("en") ? "en" : "es";
    return html(renderLegalPage(kind, lang, env), 200, {
      "Content-Security-Policy": PUBLIC_PAGE_CSP,
      "Cache-Control": "public, max-age=3600",
      "Content-Language": lang,
    });
  };
}

/** Wraps an admin API handler with the password check. */
function admin(handler: (request: Request, env: Env, id: string) => Promise<Response>) {
  return async (request: Request, env: Env, _ctx: ExecutionContext, params: Record<string, string>) => {
    await requireAdmin(request, env);
    return handler(request, env, params.id ?? "");
  };
}

const router = new Router<Env>()
  .get("/health", () => json({ ok: true }))
  .post("/v1/session", (req, env) => handleSession(req, env))
  .post("/v1/analyze-photo", (req, env) => handleAnalyzePhoto(req, env))
  .post("/v1/credits", (req, env) => handleCredits(req, env))
  .get("/v1/products/:code", (_req, env, _ctx, params) => handleProduct(env, params.code ?? ""))
  .post("/v1/webhooks/revenuecat", (req, env) => handleRevenueCatWebhook(req, env))
  .post("/v1/account/nonce", (req, env) => handleAccountNonce(req, env))
  .post("/v1/account/link", (req, env) => handleAccountLink(req, env))
  .post("/v1/account/unlink", (req, env) => handleAccountUnlink(req, env))
  .post("/v1/account/delete", (req, env) => handleAccountDelete(req, env))
  .post("/v1/account/devices", (req, env) => handleAccountDevices(req, env))
  .post("/v1/account/revoke", (req, env) => handleAccountRevoke(req, env))
  .post("/v1/redeem-code", (req, env) => handleRedeemCode(req, env))
  .post("/v1/code-status", (req, env) => handleCodeStatus(req, env))
  .get("/privacy", legalPage("privacy"))
  .get("/terms", legalPage("terms"))
  .get("/support", legalPage("support"))
  .get("/data", legalPage("data"))
  .get("/admin", (_req, env) => {
    const nonce = bytesToBase64Url(randomBytes(18));
    return html(renderAdminPage(env, nonce), 200, {
      "Content-Security-Policy": adminCsp(nonce),
      "Cache-Control": "no-store",
    });
  })
  .get("/admin/api/codes", admin((req, env) => handleListCodes(req, env)))
  .post("/admin/api/codes", admin((req, env) => handleCreateCode(req, env)))
  .post("/admin/api/codes/:id/extend", admin(handleExtendCode))
  .post("/admin/api/codes/:id/revoke", admin(handleRevokeCode))
  .post("/admin/api/codes/:id/reset-devices", admin(handleResetDevices))
  .post("/admin/api/codes/:id/delete", admin(handleDeleteCode));

export default {
  async fetch(request, env, ctx): Promise<Response> {
    try {
      const url = new URL(request.url);
      if (url.pathname === "/") return Response.redirect(new URL("/support", url).toString(), 302);
      const legacy = coachCodesEnabled(env) ? null : legacyCoachRoute(url.pathname);
      // The owner's literal message in `error`, plus a machine-readable `code`.
      if (legacy === "codes") return json({ error: CODES_MAINTENANCE_MESSAGE, code: "maintenance" }, 503);
      if (legacy === "admin") return errorResponse(404, "not_found", "Ruta no encontrada.");
      return await router.handle(request, env, ctx);
    } catch (err) {
      if (err instanceof HttpError) return errorResponse(err.status, err.code, err.message, err.extra);
      console.error("Unhandled error", err instanceof Error ? (err.stack ?? err.message) : String(err));
      return errorResponse(500, "internal_error", "Error interno del servidor.");
    }
  },

  async scheduled(controller, env, ctx): Promise<void> {
    // runScheduled: attempt reconciliation on every trigger, the daily cleanup on the daily one.
    ctx.waitUntil(Promise.all([runScheduled(env, controller.cron), cleanupAccounts(env.DB)]));
  },
} satisfies ExportedHandler<Env>;
