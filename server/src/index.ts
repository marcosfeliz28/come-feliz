/**
 * Come Feliz API — Cloudflare Worker.
 * Contract: docs/API.md (repository root).
 */
import type { Env } from "./env";
import { bytesToBase64Url } from "./lib/base64url";
import { randomBytes } from "./lib/crypto";
import { errorResponse, html, HttpError, json } from "./lib/http";
import { cleanup } from "./lib/usage";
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
import { handleAnalyzePhoto } from "./routes/analyze";
import { handleCodeStatus, handleRedeemCode } from "./routes/coach";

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
  .post("/v1/analyze-photo", (req, env) => handleAnalyzePhoto(req, env))
  .post("/v1/redeem-code", (req, env) => handleRedeemCode(req, env))
  .post("/v1/code-status", (req, env) => handleCodeStatus(req, env))
  .get("/privacy", legalPage("privacy"))
  .get("/terms", legalPage("terms"))
  .get("/support", legalPage("support"))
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
      return await router.handle(request, env, ctx);
    } catch (err) {
      if (err instanceof HttpError) return errorResponse(err.status, err.code, err.message, err.extra);
      console.error("Unhandled error", err instanceof Error ? (err.stack ?? err.message) : String(err));
      return errorResponse(500, "internal_error", "Error interno del servidor.");
    }
  },

  async scheduled(_controller, env, ctx): Promise<void> {
    ctx.waitUntil(cleanup(env.DB));
  },
} satisfies ExportedHandler<Env>;
