/**
 * Legacy MF-XXXX codes. Redeeming (/v1/redeem-code) and the code admin (/admin) were retired (decision of 8 Dec 2026, L3-49):
 * they never answer again, whatever COACH_CODES_ENABLED says. /v1/code-status and the X-Coach-Token of a code already
 * redeemed still follow COACH_CODES_ENABLED (off in production).
 */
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
    expect(res.text).toBe('{"error":"El canje de códigos se encuentra temporalmente en mantenimiento","code":"maintenance"}');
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
  it("L3-49: redeeming and the code admin stay retired; only /v1/code-status answers again for codes already redeemed", async () => {
    const { d1, env } = makeEnv({ COACH_CODES_ENABLED: "true" });
    const before = d1.statements;
    const redeem = await call(env, "POST", "/v1/redeem-code", { code: "MF-2222-2222", deviceId: "11111111-2222-3333-4444-555555555555" });
    expect(redeem.status).toBe(503);
    expect(redeem.json).toMatchObject({ code: "maintenance" });
    for (const [method, path, body] of ADMIN_ROUTES) {
      expect((await call(env, method, path, body, { Authorization: "Bearer admin-pass-for-tests" })).status).toBe(404);
    }
    // Nothing was read or written for them (no code bound, no device, no counter).
    expect(d1.statements).toBe(before);
    expect((await call(env, "POST", "/v1/code-status", { token: "x.y" })).json).toEqual({ valid: false, reason: "invalid" });
  });

  it("L3-49: a code already redeemed still renews its token and its devices stay", async () => {
    const { d1, env } = makeEnv({ COACH_CODES_ENABLED: "true" });
    // /v1/code-status reads the real clock: a code that ends 30 days from now.
    const token = await addCoach(d1, { expiresAt: Date.now() + 30 * 86_400_000 });
    const res = await call(env, "POST", "/v1/code-status", { token });
    expect(res.json).toMatchObject({ valid: true, tier: "coach" });
    expect((d1.query("SELECT COUNT(*) AS n FROM code_devices")[0] as { n: number }).n).toBeGreaterThan(0);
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
    for (const p of ["/v1/redeem-code", "/V1/Redeem-Code/", "//v1//redeem-code"]) expect(legacyCoachRoute(p)).toBe("redeem");
    for (const p of ["/v1/code-status", "/v1/code-status/", "//v1//code-status"]) expect(legacyCoachRoute(p)).toBe("codes");
    for (const p of ["/", "/administrator", "/v1/credits", "/v1/analyze-photo", "/v1/session", "/v1/redeem-code/x", "/support"]) {
      expect(legacyCoachRoute(p)).toBeNull();
    }
  });
});

describe("normalized path variants cannot bypass COACH_CODES_ENABLED = false", () => {
  const MAINTENANCE = '{"error":"El canje de códigos se encuentra temporalmente en mantenimiento","code":"maintenance"}';

  async function raw(env: Env, method: string, path: string, headers: Record<string, string> = {}) {
    const request = new Request(`https://worker.test${path}`, {
      method,
      headers,
      ...(method === "POST" ? { body: JSON.stringify({ code: "MF-2222-2222", deviceId: "11111111-2222-3333-4444-555555555555", token: "x.y" }) } : {}),
    });
    const res = await worker.fetch(request as Parameters<typeof worker.fetch>[0], env, ctx);
    return { status: res.status, text: await res.text() };
  }

  const CODE_VARIANTS = [
    "/v1/redeem-code/",
    "//v1//redeem-code",
    "/v1/redeem-code//",
    "/V1/REDEEM-CODE",
    "/v1/Redeem-Code",
    "/v1/redeem%2Dcode",
    "/v1/redeem%2dcode",
    "/%76%31/code-status",
    "/v1/code%2Dstatus/",
    "/v1/redeem-code%2F",
    "/v1/./redeem-code",
    "/v1/x/../code-status",
    "/v1/redeem-code?x=1",
  ];
  const ADMIN_VARIANTS = ["/ADMIN", "/Admin/api/codes", "/%61dmin", "//admin//api//codes", "/admin/", "/admin%2Fapi/codes", "/x/../admin"];

  it.each(CODE_VARIANTS.flatMap((p) => ["GET", "POST", "HEAD", "OPTIONS", "PUT"].map((m) => [m, p] as const)))(
    "%s %s → 503 maintenance",
    async (method, path) => {
      const { d1, env } = makeEnv();
      const res = await raw(env, method, path);
      expect(res.status).toBe(503);
      if (method !== "HEAD") expect(res.text).toBe(MAINTENANCE);
      expect(d1.statements).toBe(0); // never touches D1 (no balances, no counters)
    },
  );

  it.each(ADMIN_VARIANTS.flatMap((p) => ["GET", "POST", "HEAD", "OPTIONS"].map((m) => [m, p] as const)))(
    "%s %s → 404",
    async (method, path) => {
      const { d1, env } = makeEnv();
      const res = await raw(env, method, path, { Authorization: "Bearer admin-pass-for-tests" });
      expect(res.status).toBe(404);
      expect(d1.statements).toBe(0);
    },
  );

  it("never calls RevenueCat nor changes balances, even with a session, a coach token and credits", async () => {
    const { d1, env } = makeEnv();
    const token = await addCoach(d1);
    const who = await auth("user-1");
    d1.execSql("INSERT INTO credit_pools (pool_key, product_id, granted, used, purchased_at, updated_at) VALUES ('p', 'comefeliz_plus', 150, 3, 0, 0)");
    const before = d1.statements;
    const spy = vi.spyOn(globalThis, "fetch");
    for (const path of ["/v1/redeem-code", "/v1/code-status", "/V1/Redeem-Code/"]) {
      const res = await raw(env, "POST", path, { ...who, "X-Coach-Token": token, "Content-Type": "application/json" });
      expect(res.status).toBe(503);
    }
    expect(spy).not.toHaveBeenCalled();
    expect(d1.statements).toBe(before);
    expect(d1.query("SELECT used FROM credit_pools")).toEqual([{ used: 3 }]);
    expect(d1.query("SELECT COUNT(*) AS n FROM usage")).toEqual([{ n: 0 }]);
  });

  it("does not catch other routes", () => {
    for (const p of ["/v1/redeem-codes", "/v1/credits", "/v1/webhooks/revenuecat", "/administrator", "/v2/redeem-code", "/v1/redeem-code/extra"]) {
      expect(legacyCoachRoute(p)).toBeNull();
    }
  });
});
