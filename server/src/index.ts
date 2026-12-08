/**
 * Come Feliz API — Cloudflare Worker.
 * Contract: docs/API.md (repository root).
 */
import type { Env } from "./env";
import { coachCodesEnabled, coachMessagesEnabled } from "./env";
import { cleanupAccounts } from "./lib/accounts";
import { bytesToBase64Url } from "./lib/base64url";
import { randomBytes } from "./lib/crypto";
import { errorResponse, html, HttpError, json } from "./lib/http";
import { runScheduled } from "./lib/maintenance";
import { adminCsp, renderAdminPage } from "./pages/admin";
import { PUBLIC_PAGE_CSP } from "./pages/layout";
import { type PageKind, renderLegalPage } from "./pages/legal";
import { renderPanelPage } from "./pages/panel";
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
  handleDeviceDataDelete,
  handleAccountDevices,
  handleAccountLink,
  handleAccountNonce,
  handleAccountRevoke,
  handleAccountUnlink,
} from "./routes/account";
import { handleAiReport } from "./routes/aiReport";
import { handleGuideTemplate, handleTemplatePut } from "./routes/content";
import {
  handleChatFile,
  handleChatPhotoPart,
  handleChatInfo,
  handleChatPlanFile,
  handleChatPlans,
  handleChatPlanVersion,
  handleChatPlanVersions,
  handleCoachPlanDelete,
  handleCoachPlanList,
  handleCoachPlanPut,
  handleCoachPlanVersion,
  handleChatKey,
  handleChatList,
  handleChatRead,
  handleChatSend,
  handleCoachFilePart,
  handleCoachPhotoPart,
  handleCoachMessages,
  handleCoachRead,
  handleCoachSend,
  handleCoachThreads,
} from "./routes/chat";
import { handleAssistantClassify, handleAssistantDraft, handleAssistantSummary } from "./routes/assistant";
import { handleAnalyzePhoto } from "./routes/analyze";
import { handleCodeStatus, handleRedeemCode } from "./routes/coach";
import { handleCoachMessage, handlePushRegister, handlePushUnregister } from "./routes/coachMessages";
import { handleCredits } from "./routes/credits";
import { handleCoachIntake, handleCoachPlanLimit, handleCoachServiceCoach, handleCoachServiceHistory, handleCoachServices, handleCoachServiceStatus, handlePlansIntake } from "./routes/intake";
import { handlePlansActivate, handlePlansDelete, handlePlansEvents, handlePlansPause, handlePlansCapacity, handlePlansReleaseHold, handlePlansResume, handlePlansSync } from "./routes/plans";
import { handleCreateMessage, handleDeleteMessage, handleListMessages } from "./routes/panel";
import { handleCoachBroadcastCreate, handleCoachBroadcastDelete, handleCoachBroadcastList } from "./routes/coachBroadcasts";
import { handleProduct } from "./routes/products";
import { handleSession } from "./routes/session";
import { handleRevenueCatWebhook } from "./routes/webhooks";

/**
 * Path segments as the feature flags compare them: percent-decoded, lower-cased, empty segments dropped,
 * so no spelling of a path (//, trailing /, %2D, upper case) gets past a flag.
 */
function flagPathParts(pathname: string): string[] {
  let path = pathname;
  try {
    path = decodeURIComponent(pathname);
  } catch {
    // malformed escapes: compare the raw path
  }
  return path.toLowerCase().split("/").filter((p) => p.length > 0);
}

/**
 * Legacy MF-XXXX coach codes, off unless COACH_CODES_ENABLED is "true" (any method):
 * /v1/redeem-code and /v1/code-status ("codes") answer 503 maintenance; /admin and /admin/* ("admin")
 * answer 404. Paths are compared as `flagPathParts` gives them.
 */
export function legacyCoachRoute(pathname: string): "codes" | "admin" | null {
  const parts = flagPathParts(pathname);
  if (parts[0] === "admin") return "admin";
  if (parts.length === 2 && parts[0] === "v1" && (parts[1] === "redeem-code" || parts[1] === "code-status")) {
    return "codes";
  }
  return null;
}

/**
 * The coach messages panel, /panel and /panel/*: answers 404 (any method) unless COACH_MESSAGES_ENABLED is
 * "true". Paths are compared as `flagPathParts` gives them.
 */
export function coachPanelRoute(pathname: string): boolean {
  return flagPathParts(pathname)[0] === "panel";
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

/** Wraps an admin API handler (/admin/api/*, /panel/api/*) with the password check. */
function admin(handler: (request: Request, env: Env, id: string, ctx: ExecutionContext) => Promise<Response>) {
  return async (request: Request, env: Env, ctx: ExecutionContext, params: Record<string, string>) => {
    await requireAdmin(request, env);
    return handler(request, env, params.id ?? "", ctx);
  };
}

/** An HTML panel page with a fresh nonce for its inline script and style. */
function panelPage(render: (env: Env, nonce: string) => string) {
  return (_request: Request, env: Env) => {
    const nonce = bytesToBase64Url(randomBytes(18));
    return html(render(env, nonce), 200, {
      "Content-Security-Policy": adminCsp(nonce),
      "Cache-Control": "no-store",
    });
  };
}

const router = new Router<Env>()
  .get("/health", () => json({ ok: true }))
  .post("/v1/session", (req, env) => handleSession(req, env))
  .post("/v1/analyze-photo", (req, env) => handleAnalyzePhoto(req, env))
  .post("/v1/ai/report", (req, env) => handleAiReport(req, env))
  .post("/v1/chat/info", (req, env) => handleChatInfo(req, env))
  .post("/v1/chat/key", (req, env) => handleChatKey(req, env))
  .post("/v1/chat/send", (req, env) => handleChatSend(req, env))
  .post("/v1/chat/list", (req, env) => handleChatList(req, env))
  .post("/v1/chat/read", (req, env) => handleChatRead(req, env))
  .post("/v1/chat/file", (req, env) => handleChatFile(req, env))
  .post("/v1/chat/photo-part", (req, env) => handleChatPhotoPart(req, env))
  .post("/v1/chat/plans", (req, env) => handleChatPlans(req, env))
  .post("/v1/chat/plan-file", (req, env) => handleChatPlanFile(req, env))
  .post("/v1/chat/plan-versions", (req, env) => handleChatPlanVersions(req, env))
  .post("/v1/chat/plan-version", (req, env) => handleChatPlanVersion(req, env))
  .post("/v1/coach-app/template-put", (req, env) => handleTemplatePut(req, env))
  .get("/v1/content/guide-template", (req, env) => handleGuideTemplate(env, req))
  .post("/v1/coach-app/plan-put", (req, env) => handleCoachPlanPut(req, env))
  .post("/v1/coach-app/plan-version", (req, env) => handleCoachPlanVersion(req, env))
  .post("/v1/coach-app/plan-list", (req, env) => handleCoachPlanList(req, env))
  .post("/v1/coach-app/plan-delete", (req, env) => handleCoachPlanDelete(req, env))
  .post("/v1/coach-app/threads", (req, env) => handleCoachThreads(req, env))
  .post("/v1/coach-app/messages", (req, env) => handleCoachMessages(req, env))
  .post("/v1/coach-app/send", (req, env) => handleCoachSend(req, env))
  .post("/v1/coach-app/file-part", (req, env) => handleCoachFilePart(req, env))
  .post("/v1/coach-app/photo-part", (req, env) => handleCoachPhotoPart(req, env))
  .post("/v1/coach-app/read", (req, env) => handleCoachRead(req, env))
  .post("/v1/coach-app/services", (req, env) => handleCoachServices(req, env))
  .post("/v1/coach-app/intake", (req, env) => handleCoachIntake(req, env))
  .post("/v1/coach-app/service-status", (req, env) => handleCoachServiceStatus(req, env))
  .post("/v1/coach-app/service-coach", (req, env) => handleCoachServiceCoach(req, env))
  .post("/v1/coach-app/service-history", (req, env) => handleCoachServiceHistory(req, env))
  .post("/v1/coach-app/plan-limit", (req, env) => handleCoachPlanLimit(req, env))
  // L3-30: the coach messages of /panel, from the Central (signed; off with COACH_MESSAGES_ENABLED, like /panel).
  .post("/v1/coach-app/broadcast-list", (req, env) => handleCoachBroadcastList(req, env))
  .post("/v1/coach-app/broadcast-create", (req, env, ctx) => handleCoachBroadcastCreate(req, env, ctx))
  .post("/v1/coach-app/broadcast-delete", (req, env) => handleCoachBroadcastDelete(req, env))
  .post("/v1/coach-app/assistant/draft", (req, env) => handleAssistantDraft(req, env))
  .post("/v1/coach-app/assistant/summary", (req, env) => handleAssistantSummary(req, env))
  .post("/v1/coach-app/assistant/classify", (req, env) => handleAssistantClassify(req, env))
  .post("/v1/credits", (req, env) => handleCredits(req, env))
  .get("/v1/products/:code", (req, env, _ctx, params) => handleProduct(req, env, params.code ?? ""))
  .post("/v1/webhooks/revenuecat", (req, env) => handleRevenueCatWebhook(req, env))
  .post("/v1/account/nonce", (req, env) => handleAccountNonce(req, env))
  .post("/v1/account/link", (req, env) => handleAccountLink(req, env))
  .post("/v1/account/unlink", (req, env) => handleAccountUnlink(req, env))
  .post("/v1/account/delete", (req, env) => handleAccountDelete(req, env))
  .post("/v1/device/delete-data", (req, env) => handleDeviceDataDelete(req, env))
  .post("/v1/account/devices", (req, env) => handleAccountDevices(req, env))
  .post("/v1/account/revoke", (req, env) => handleAccountRevoke(req, env))
  .post("/v1/coach/messages", (req, env) => handleCoachMessage(req, env))
  .post("/v1/push/register", (req, env) => handlePushRegister(req, env))
  .post("/v1/push/unregister", (req, env) => handlePushUnregister(req, env))
  .post("/v1/plans/sync", (req, env) => handlePlansSync(req, env))
  .post("/v1/plans/capacity", (req, env) => handlePlansCapacity(req, env))
  .post("/v1/plans/capacity/release", (req, env) => handlePlansReleaseHold(req, env))
  .post("/v1/plans/activate", (req, env) => handlePlansActivate(req, env))
  .post("/v1/plans/pause", (req, env) => handlePlansPause(req, env))
  .post("/v1/plans/resume", (req, env) => handlePlansResume(req, env))
  .post("/v1/plans/events", (req, env) => handlePlansEvents(req, env))
  .post("/v1/plans/delete", (req, env) => handlePlansDelete(req, env))
  .post("/v1/plans/intake", (req, env) => handlePlansIntake(req, env))
  .post("/v1/redeem-code", (req, env) => handleRedeemCode(req, env))
  .post("/v1/code-status", (req, env) => handleCodeStatus(req, env))
  .get("/privacy", legalPage("privacy"))
  .get("/terms", legalPage("terms"))
  .get("/support", legalPage("support"))
  .get("/data", legalPage("data"))
  .get("/delete-account", legalPage("delete-account"))
  .get("/admin", panelPage(renderAdminPage))
  .get("/admin/api/codes", admin((req, env) => handleListCodes(req, env)))
  .post("/admin/api/codes", admin((req, env) => handleCreateCode(req, env)))
  .post("/admin/api/codes/:id/extend", admin(handleExtendCode))
  .post("/admin/api/codes/:id/revoke", admin(handleRevokeCode))
  .post("/admin/api/codes/:id/reset-devices", admin(handleResetDevices))
  .post("/admin/api/codes/:id/delete", admin(handleDeleteCode))
  .get("/panel", panelPage(renderPanelPage))
  .get("/panel/api/messages", admin((req, env) => handleListMessages(req, env)))
  .post("/panel/api/messages", admin((req, env, _id, ctx) => handleCreateMessage(req, env, ctx)))
  .post("/panel/api/messages/:id/delete", admin((req, env, id) => handleDeleteMessage(req, env, id)));

export default {
  async fetch(request, env, ctx): Promise<Response> {
    try {
      const url = new URL(request.url);
      if (url.pathname === "/") return Response.redirect(new URL("/support", url).toString(), 302);
      const legacy = coachCodesEnabled(env) ? null : legacyCoachRoute(url.pathname);
      // The owner's literal message in `error`, plus a machine-readable `code`.
      if (legacy === "codes") return json({ error: CODES_MAINTENANCE_MESSAGE, code: "maintenance" }, 503);
      if (legacy === "admin") return errorResponse(404, "not_found", "Ruta no encontrada.");
      if (!coachMessagesEnabled(env) && coachPanelRoute(url.pathname)) {
        return errorResponse(404, "not_found", "Ruta no encontrada.");
      }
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
