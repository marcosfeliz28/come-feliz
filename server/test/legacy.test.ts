/** COACH_CODES_ENABLED: legacy MF-XXXX codes, /v1/redeem-code, /v1/code-status and /admin. */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import worker, { legacyCoachRoute } from "../src/index";
import type { Env } from "../src/env";
import { handleAnalyzePhoto } from "../src/routes/analyze";
import { addCoach, auth, fakeClaude, fakeRevenueCat, makeEnv, NOW, photoRequest, plusSubscriber } from "./helpers/setup";

const ctx = { waitUntil: () => undefined, passThroughOnException: () => undefined } as unknown as ExecutionContext;
const now = () => NOW;

beforeEach(() => {
  vi.spyOn(console, "log").mockImplementation(() => undefined);
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});
afterEach(() => vi.restoreAllMocks());

async function call(env: Env, method: string, path: string, body?: unknown, headers: Record<string, string> = {}) {
  const request = new Request(`https://worker.test${path}`, {
    method,
    headers: { "Content-Type": "application/json", ...headers },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const res = await worker.fetch(request as Parameters<typeof worker.fetch>[0], env, ctx);
  const text = await res.text();
  let json: unknown = null;
  try {
    json = JSON.parse(text);
  } catch {
    // HTML
  }
  return { status: res.status, json, text };
}

const CODE_ROUTES: Array<[string, string, unknown?]> = [
  ["POST", "/v1/redeem-code", { code: "MF-2222-2222", deviceId: "11111111-2222-3333-4444-555555555555" }],
  ["POST", "/v1/code-status", { token: "x.y" }],
  ["GET", "/v1/redeem-code"], // any method
  ["PUT", "/v1/code-status/"],
];

const ADMIN_ROUTES: Array<[string, string, unknown?]> = [
  ["GET", "/admin"],
  ["GET", "/admin/"],
  ["GET", "//admin"],
  ["GET", "/admin/api/codes"],
  ["POST", "/admin/api/codes", { clientName: "Ana", months: 1 }],
  ["POST", "/admin/api/codes/abc/revoke"],
  ["DELETE", "/admin/api/codes/abc"],
];

describe("COACH_CODES_ENABLED = false (default)", () => {
  it.each(CODE_ROUTES)("%s %s → 503 maintenance", async (method, path, body) => {
    const { env } = makeEnv();
    const res = await call(env, method, path, body);
    expect(res.status).toBe(503);
    expect(res.json).toEqual({
      error: "maintenance",
      message: "El canje de códigos se encuentra temporalmente en mantenimiento",
    });
  });

  it.each(ADMIN_ROUTES)("%s %s → 404 not_found", async (method, path, body) => {
    const { env } = makeEnv();
    const res = await call(env, method, path, body, { Authorization: "Bearer admin-pass-for-tests" });
    expect(res.status).toBe(404);
    expect(res.json).toMatchObject({ error: "not_found" });
  });

  it("other routes still work", async () => {
    const { env } = makeEnv();
    expect((await call(env, "GET", "/health")).json).toEqual({ ok: true });
    expect((await call(env, "GET", "/privacy")).status).toBe(200);
    expect((await call(env, "GET", "/v1/credits")).status).toBe(405);
  });

  it("X-Coach-Token is ignored: alone → 401 session_required, with a session → RevenueCat decides", async () => {
    const { d1, env } = makeEnv();
    const token = await addCoach(d1);
    const claude = fakeClaude();
    const alone = await handleAnalyzePhoto(photoRequest({ "X-Coach-Token": token }), env, { ai: { fetch: claude.fetch }, now });
    expect(alone.status).toBe(401);
    expect(await alone.json()).toMatchObject({ error: "session_required" });

    const rc = fakeRevenueCat({ u: plusSubscriber("u") });
    const both = await handleAnalyzePhoto(photoRequest({ "X-Coach-Token": token, ...(await auth("u")) }), env, {
      ai: { fetch: claude.fetch },
      fetchImpl: rc.fetch,
      now,
    });
    expect(both.status).toBe(200);
    expect(rc.calls).toEqual(["u"]);
    expect(d1.query("SELECT usage_key FROM usage WHERE usage_key LIKE 'code:%'")).toEqual([]);
  });
});

describe("COACH_CODES_ENABLED = true", () => {
  it("legacy routes answer again", async () => {
    const { env } = makeEnv({ COACH_CODES_ENABLED: "true" });
    const admin = await call(env, "GET", "/admin");
    expect(admin.status).toBe(200);
    expect(admin.text).toContain("Panel del coach");
    expect((await call(env, "GET", "/admin/api/codes")).status).toBe(401);
    expect((await call(env, "POST", "/v1/redeem-code", { code: 1 })).status).toBe(400);
    expect((await call(env, "POST", "/v1/code-status", { token: "x.y" })).json).toEqual({ valid: false, reason: "invalid" });
  });

  it("a valid coach token is an identity again (no credits used)", async () => {
    const { d1, env } = makeEnv({ COACH_CODES_ENABLED: "true" });
    const token = await addCoach(d1);
    const res = await handleAnalyzePhoto(photoRequest({ "X-Coach-Token": token }), env, { ai: { fetch: fakeClaude().fetch }, now });
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ creditsRemaining: null, remainingToday: 9 });
  });
});

describe("legacyCoachRoute", () => {
  it("matches exactly the legacy routes", () => {
    for (const p of ["/admin", "/admin/", "/admin/api/codes", "//admin"]) expect(legacyCoachRoute(p)).toBe("admin");
    for (const p of ["/v1/redeem-code", "/v1/code-status/", "//v1//code-status"]) expect(legacyCoachRoute(p)).toBe("codes");
    for (const p of ["/", "/administrator", "/v1/credits", "/v1/analyze-photo", "/v1/session", "/v1/redeem-code/x", "/support"]) {
      expect(legacyCoachRoute(p)).toBeNull();
    }
  });
});
