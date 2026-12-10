/**
 * Coach messages: COACH_MESSAGES_ENABLED, POST /v1/coach/messages, POST /v1/push/register|unregister and
 * the /panel page and API. Real SQL on SQLite, fake RevenueCat and Expo transports (no network).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Env } from "../src/env";
import worker, { coachPanelRoute } from "../src/index";
import { hourBucket } from "../src/lib/dates";
import { EXPO_PUSH_URL } from "../src/lib/push";
import {
  handleCoachMessage,
  handlePushRegister,
  handlePushUnregister,
  PUSH_REGISTRATIONS_PER_USER_PER_HOUR,
} from "../src/routes/coachMessages";
import { handleCreateMessage, handleDeleteMessage, handleListMessages } from "../src/routes/panel";
import type { FakeD1 } from "./helpers/d1";
import { ADMIN_PASSWORD, auth, DAY_MS, fakeRevenueCat, makeEnv, NOW, seedRcUser, subscriber } from "./helpers/setup";

const ON = { COACH_MESSAGES_ENABLED: "true" } as const;
const now = () => NOW;
const HOUR = 3600_000;
const TOKEN_A = "ExponentPushToken[aaaaaaaaaaaaaaaaaaaaaa]";
const TOKEN_B = "ExpoPushToken[bbbbbbbbbb-_BBBBBBB123]";
const ADMIN = { Authorization: `Bearer ${ADMIN_PASSWORD}` };

beforeEach(() => {
  vi.spyOn(console, "log").mockImplementation(() => undefined);
  vi.spyOn(console, "warn").mockImplementation(() => undefined);
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});
afterEach(() => vi.restoreAllMocks());

function collectingCtx(): { ctx: ExecutionContext; waits: Promise<unknown>[] } {
  const waits: Promise<unknown>[] = [];
  const ctx = { waitUntil: (p: Promise<unknown>) => waits.push(p), passThroughOnException: () => undefined };
  return { ctx: ctx as unknown as ExecutionContext, waits };
}

async function call(env: Env, method: string, path: string, body?: unknown, headers: Record<string, string> = {}, ctx?: ExecutionContext) {
  const request = new Request(`https://worker.test${path}`, {
    method,
    headers: { "Content-Type": "application/json", "CF-Connecting-IP": "203.0.113.10", "cf-ray": "test-ray", ...headers },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const res = await worker.fetch(request as Parameters<typeof worker.fetch>[0], env, ctx ?? collectingCtx().ctx);
  const text = await res.text();
  let json: unknown = null;
  try {
    json = JSON.parse(text);
  } catch {
    // HTML
  }
  return { status: res.status, headers: res.headers, json, text };
}

/** POST to an app route, handled directly (clock NOW). */
function appRequest(path: string, headers: Record<string, string>, body?: unknown): Request {
  return new Request(`https://worker.test${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "CF-Connecting-IP": "203.0.113.10", "cf-ray": "test-ray", ...headers },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}

function seedMessage(
  d1: FakeD1,
  opts: { id: string; textEs?: string; textEn?: string | null; audience?: "all" | "coach"; createdAt?: number; expiresAt?: number; deleted?: boolean },
): void {
  const createdAt = opts.createdAt ?? NOW - HOUR;
  d1.execSql(
    `INSERT INTO coach_messages (id, text_es, text_en, audience, created_at, expires_at, deleted) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    opts.id,
    opts.textEs ?? `es:${opts.id}`,
    opts.textEn === undefined ? `en:${opts.id}` : opts.textEn,
    opts.audience ?? "all",
    createdAt,
    opts.expiresAt ?? createdAt + DAY_MS,
    opts.deleted ? 1 : 0,
  );
}

function seedToken(
  d1: FakeD1,
  appUserId: string,
  token: string,
  opts: { locale?: string; isCoach?: boolean; coachUntil?: number | null; updatedAt?: number } = {},
): void {
  const updatedAt = opts.updatedAt ?? NOW - DAY_MS;
  d1.execSql(
    `INSERT INTO push_tokens (app_user_id, token, locale, is_coach, coach_until, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    appUserId,
    token,
    opts.locale ?? "es",
    opts.isCoach ? 1 : 0,
    opts.coachUntil ?? null,
    updatedAt,
    updatedAt,
  );
}

function tokenRows(d1: FakeD1) {
  return d1.query("SELECT app_user_id, token, locale, is_coach, coach_until, created_at, updated_at FROM push_tokens ORDER BY app_user_id");
}

/** Session headers valid at the real clock (for requests through worker.fetch). */
function liveAuth(sub: string) {
  return auth(sub, { iat: Date.now() - 1000, exp: Date.now() + DAY_MS });
}

describe("COACH_MESSAGES_ENABLED off (default)", () => {
  const PANEL_PATHS = [
    "/panel",
    "/panel/",
    "//panel",
    "/PANEL",
    "/Panel/api/messages",
    "/%70anel",
    "/panel%2Fapi/messages",
    "/panel/api/messages",
    "/panel/api/messages/abc/delete",
    "//panel//api//messages",
    "/x/../panel",
  ];

  it.each(PANEL_PATHS.flatMap((p) => ["GET", "POST", "HEAD", "OPTIONS"].map((m) => [m, p] as const)))(
    "%s %s → 404 without touching D1",
    async (method, path) => {
      const { d1, env } = makeEnv();
      const res = await call(env, method, path, method === "POST" ? { textEs: "Hola", audience: "all" } : undefined, ADMIN);
      expect(res.status).toBe(404);
      if (method !== "HEAD") expect(res.json).toMatchObject({ error: "not_found" });
      expect(d1.statements).toBe(0);
    },
  );

  it("POST /v1/coach/messages → { enabled: false, message: null }: no session check, no D1, no RevenueCat", async () => {
    const { d1, env } = makeEnv();
    seedMessage(d1, { id: "m1" });
    const spy = vi.spyOn(globalThis, "fetch");
    const rc = fakeRevenueCat();
    const direct = await handleCoachMessage(appRequest("/v1/coach/messages", await auth("user-1"), { locale: "es" }), env, {
      fetchImpl: rc.fetch,
      now,
    });
    expect(direct.status).toBe(200);
    expect(await direct.json()).toEqual({ enabled: false, message: null });

    const anonymous = await call(env, "POST", "/v1/coach/messages", { locale: "en" });
    expect(anonymous.status).toBe(200);
    expect(anonymous.json).toEqual({ enabled: false, message: null });
    const withSession = await call(env, "POST", "/v1/coach/messages", {}, await liveAuth("user-1"));
    expect(withSession.json).toEqual({ enabled: false, message: null });

    expect(rc.calls).toEqual([]);
    expect(spy).not.toHaveBeenCalled();
    expect(d1.statements).toBe(0);
  });

  it("POST /v1/push/register → 503 not_enabled, nothing stored", async () => {
    const { d1, env } = makeEnv();
    const res = await handlePushRegister(appRequest("/v1/push/register", await auth("user-1"), { token: TOKEN_A, locale: "es" }), env, {
      fetchImpl: fakeRevenueCat().fetch,
      now,
    }).catch((e: unknown) => e);
    expect(res).toMatchObject({ status: 503, code: "not_enabled" });
    const viaWorker = await call(env, "POST", "/v1/push/register", { token: TOKEN_A }, await liveAuth("user-1"));
    expect(viaWorker.status).toBe(503);
    expect(viaWorker.json).toMatchObject({ error: "not_enabled" });
    expect(tokenRows(d1)).toEqual([]);
  });

  it("POST /v1/push/unregister still works (deletes the user's token)", async () => {
    const { d1, env } = makeEnv();
    seedToken(d1, "user-1", TOKEN_A);
    seedToken(d1, "user-2", TOKEN_B);
    const res = await call(env, "POST", "/v1/push/unregister", undefined, await liveAuth("user-1"));
    expect(res.status).toBe(200);
    expect(res.json).toEqual({ ok: true });
    expect(tokenRows(d1).map((r) => r.app_user_id)).toEqual(["user-2"]);
  });

  it("coachPanelRoute matches /panel and /panel/* only", () => {
    for (const p of ["/panel", "/panel/", "/PANEL/api", "//panel", "/%50anel/x"]) expect(coachPanelRoute(p)).toBe(true);
    for (const p of ["/", "/panels", "/paneles", "/v1/panel", "/admin", "/v1/coach/messages", "/support"]) {
      expect(coachPanelRoute(p)).toBe(false);
    }
  });

  it("wrangler.jsonc ships it off", async () => {
    const { readFileSync } = await import("node:fs");
    const config = readFileSync(new URL("../wrangler.jsonc", import.meta.url), "utf8");
    expect(config).toContain('"COACH_MESSAGES_ENABLED": "false"');
  });
});

describe("panel page and API (enabled)", () => {
  it("GET /panel: Spanish page, nonce CSP, no-store", async () => {
    const { env } = makeEnv(ON);
    const res = await call(env, "GET", "/panel");
    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toContain("text/html");
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    const csp = res.headers.get("Content-Security-Policy") ?? "";
    const nonce = /script-src 'nonce-([^']+)'/.exec(csp)?.[1];
    expect(nonce).toBeTruthy();
    expect(csp).toContain("default-src 'none'");
    expect(csp).toContain("frame-ancestors 'none'");
    // Every executable script carries the nonce; the data block is JSON.
    const scripts = [...res.text.matchAll(/<script([^>]*)>/g)].map((m) => m[1]);
    expect(scripts).toEqual([' type="application/json" id="config"', ` nonce="${nonce}"`]);
    for (const text of [
      "Mensaje (español)",
      "Mensaje en inglés (opcional)",
      "¿Para quién?",
      "Todos los que usan la app",
      "Solo quien conserva el Coach antiguo (ya no se vende)",
      "se atienden por el chat de la Central",
      "Mostrar durante",
      "Enviar también como notificación",
      "Enviar mensaje",
      "Mensajes recientes",
      'maxlength="280"',
      "sessionStorage",
    ]) {
      expect(res.text).toContain(text);
    }
    expect(res.text).not.toContain("innerHTML");
    // A second load gets another nonce.
    const again = await call(env, "GET", "/panel");
    expect(again.headers.get("Content-Security-Policy")).not.toBe(csp);
  });

  const API: Array<[string, string, unknown?]> = [
    ["GET", "/panel/api/messages"],
    ["POST", "/panel/api/messages", { textEs: "Hola", audience: "all", days: 1 }],
    ["POST", "/panel/api/messages/m1/delete", {}],
  ];

  it.each(API)("%s %s needs the admin password", async (method, path, body) => {
    const { d1, env } = makeEnv(ON);
    seedMessage(d1, { id: "m1" });
    expect((await call(env, method, path, body)).status).toBe(401);
    const wrong = await call(env, method, path, body, { Authorization: "Bearer nope" });
    expect(wrong.status).toBe(401);
    expect(wrong.json).toMatchObject({ error: "unauthorized" });
    const { env: noPassword } = makeEnv({ ...ON, ADMIN_PASSWORD: undefined });
    expect((await call(noPassword, method, path, body, ADMIN)).json).toMatchObject({ error: "not_configured" });
    // Nothing created or deleted.
    expect(d1.query("SELECT id, deleted FROM coach_messages")).toEqual([{ id: "m1", deleted: 0 }]);
  });

  it("wrong passwords hit the progressive admin lock (5 failures lock that address)", async () => {
    const { env } = makeEnv(ON);
    for (let i = 0; i < 5; i++) expect((await call(env, "GET", "/panel/api/messages", undefined, { Authorization: "Bearer x" })).status).toBe(401);
    expect((await call(env, "GET", "/panel/api/messages", undefined, ADMIN)).status).toBe(429);
  });

  it("create → list → delete (soft) through the Worker", async () => {
    const { d1, env } = makeEnv(ON);
    const created = await call(
      env,
      "POST",
      "/panel/api/messages",
      { textEs: "  ¡Hoy toca agua! 💧 ", textEn: "Water today! 💧", audience: "coach", days: 3, push: false },
      ADMIN,
    );
    expect(created.status).toBe(201);
    const message = (created.json as { message: Record<string, unknown> }).message;
    expect(message).toMatchObject({
      textEs: "¡Hoy toca agua! 💧",
      textEn: "Water today! 💧",
      audience: "coach",
      push: false,
      pushSent: 0,
      pushFailed: 0,
      status: "active",
    });
    expect(Date.parse(message.expiresAt as string) - Date.parse(message.createdAt as string)).toBe(3 * DAY_MS);

    const list = await call(env, "GET", "/panel/api/messages", undefined, ADMIN);
    expect(list.status).toBe(200);
    expect((list.json as { messages: unknown[] }).messages).toEqual([message]);

    const deleted = await call(env, "POST", `/panel/api/messages/${message.id as string}/delete`, {}, ADMIN);
    expect(deleted.status).toBe(200);
    const after = (deleted.json as { message: Record<string, unknown> }).message;
    expect(after).toMatchObject({ id: message.id, status: "deleted" });
    // Stops being shown now: expires_at moved to the deletion.
    expect(Date.parse(after.expiresAt as string)).toBeLessThanOrEqual(Date.now());
    expect(d1.query("SELECT deleted FROM coach_messages")).toEqual([{ deleted: 1 }]);
    // Deleting again is harmless; an unknown id is 404.
    expect((await call(env, "POST", `/panel/api/messages/${message.id as string}/delete`, {}, ADMIN)).status).toBe(200);
    const missing = await call(env, "POST", "/panel/api/messages/nope/delete", {}, ADMIN);
    expect(missing.status).toBe(404);
    expect(missing.json).toMatchObject({ error: "not_found", message: "Mensaje no encontrado." });
    // The list keeps it, marked deleted.
    const listed = (await call(env, "GET", "/panel/api/messages", undefined, ADMIN)).json as { messages: Array<{ status: string }> };
    expect(listed.messages.map((m) => m.status)).toEqual(["deleted"]);
  });

  it("the list has the 30 newest with their status and counts", async () => {
    const { d1, env } = makeEnv(ON);
    for (let i = 0; i < 35; i++) seedMessage(d1, { id: `m${String(i).padStart(2, "0")}`, createdAt: NOW - (35 - i) * HOUR, expiresAt: NOW - (35 - i) * HOUR + 2 * HOUR });
    d1.execSql("UPDATE coach_messages SET push = 1, push_sent = 7, push_failed = 2 WHERE id = 'm34'");
    d1.execSql("UPDATE coach_messages SET deleted = 1 WHERE id = 'm33'");
    const res = await handleListMessages(new Request("https://worker.test/panel/api/messages"), env, { now });
    const { messages } = (await res.json()) as { messages: Array<Record<string, unknown>> };
    expect(messages).toHaveLength(30);
    expect(messages[0]).toMatchObject({ id: "m34", status: "active", push: true, pushSent: 7, pushFailed: 2 });
    expect(messages[1]).toMatchObject({ id: "m33", status: "deleted" });
    expect(messages[2]).toMatchObject({ id: "m32", status: "expired", push: false });
    expect(messages[29]).toMatchObject({ id: "m05" });
  });

  describe("validation and cleaning", () => {
    async function create(body: unknown) {
      const { d1, env } = makeEnv(ON);
      const req = new Request("https://worker.test/panel/api/messages", { method: "POST", body: JSON.stringify(body) });
      const res = await handleCreateMessage(req, env, collectingCtx().ctx, { now });
      return { status: res.status, json: (await res.json()) as Record<string, unknown>, rows: d1.query("SELECT * FROM coach_messages") };
    }
    const ok = { textEs: "Hola", audience: "all", days: 1 };

    it.each([
      [{ ...ok, textEs: undefined }, "Escribe el mensaje en español."],
      [{ ...ok, textEs: "  \n\t " }, "Escribe el mensaje en español."],
      [{ ...ok, textEs: 42 }, "Escribe el mensaje en español."],
      [{ ...ok, textEs: "a".repeat(281) }, "El mensaje en español tiene más de 280 caracteres."],
      [{ ...ok, textEn: "b".repeat(281) }, "El mensaje en inglés tiene más de 280 caracteres."],
      [{ ...ok, audience: undefined }, "Elige para quién es el mensaje."],
      [{ ...ok, audience: "vip" }, "Elige para quién es el mensaje."],
      [{ ...ok, days: 2 }, "Elige cuántos días se muestra: 1, 3 o 7."],
      [{ ...ok, days: 30 }, "Elige cuántos días se muestra: 1, 3 o 7."],
      [{ ...ok, days: "x" }, "Elige cuántos días se muestra: 1, 3 o 7."],
      [{ ...ok, push: "yes" }, "Datos no válidos."],
      [["Hola"], "Datos no válidos."],
    ])("%j → 400 %s", async (body, message) => {
      const res = await create(body);
      expect(res.status).toBe(400);
      expect(res.json).toEqual({ error: "bad_request", message });
      expect(res.rows).toEqual([]);
    });

    it("strips control characters, trims, counts code points (280 emoji fit), empty English → null", async () => {
      const res = await create({ ...ok, textEs: "\u0007 Hola\n\nmundo\r\n hoy\u0000 ", textEn: " \n " });
      expect(res.status).toBe(201);
      expect(res.rows[0]).toMatchObject({ text_es: "Hola mundo hoy", text_en: null, push: 0, deleted: 0 });

      const emoji = "💪".repeat(280);
      expect(emoji.length).toBe(560); // UTF-16 code units
      const long = await create({ ...ok, textEs: emoji, textEn: "é".repeat(280) });
      expect(long.status).toBe(201);
      expect(long.rows[0]).toMatchObject({ text_es: emoji });
    });

    it("days: 1 by default; numbers as strings are accepted", async () => {
      const def = await create(ok);
      expect((def.rows[0]!.expires_at as number) - NOW).toBe(DAY_MS);
      const seven = await create({ ...ok, days: "7" });
      expect((seven.rows[0]!.expires_at as number) - NOW).toBe(7 * DAY_MS);
    });
  });

  it("delete handler: soft delete keeps the row and moves expires_at to now", async () => {
    const { d1, env } = makeEnv(ON);
    seedMessage(d1, { id: "m1", createdAt: NOW - HOUR, expiresAt: NOW + 5 * DAY_MS });
    seedMessage(d1, { id: "old", createdAt: NOW - 3 * DAY_MS, expiresAt: NOW - 2 * DAY_MS });
    const res = await handleDeleteMessage(new Request("https://worker.test/x", { method: "POST" }), env, "m1", { now });
    expect(await res.json()).toMatchObject({ message: { id: "m1", status: "deleted", expiresAt: new Date(NOW).toISOString() } });
    // An already expired message keeps its real end.
    await handleDeleteMessage(new Request("https://worker.test/x", { method: "POST" }), env, "old", { now });
    expect(d1.query("SELECT id, deleted, expires_at FROM coach_messages ORDER BY id")).toEqual([
      { id: "m1", deleted: 1, expires_at: NOW },
      { id: "old", deleted: 1, expires_at: NOW - 2 * DAY_MS },
    ]);
  });

  it("push: true sends after the answer (ctx.waitUntil) through Expo and stores the counts", async () => {
    const { d1, env } = makeEnv({ ...ON, COACH_NAME: "Marcos Feliz", EXPO_ACCESS_TOKEN: "expo-secret" });
    const fresh = Date.now() - HOUR;
    seedToken(d1, "user-1", TOKEN_A, { updatedAt: fresh, locale: "en" });
    seedToken(d1, "user-2", TOKEN_B, { updatedAt: fresh - 1000, isCoach: true }); // most recently updated first
    const bodies: unknown[] = [];
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockImplementation(async (url, init) => {
      expect(String(url)).toBe(EXPO_PUSH_URL);
      expect(new Headers(init?.headers).get("Authorization")).toBe("Bearer expo-secret");
      const messages = JSON.parse(String(init?.body)) as unknown[];
      bodies.push(messages);
      return new Response(JSON.stringify({ data: messages.map(() => ({ status: "ok", id: crypto.randomUUID() })) }), { status: 200 });
    });
    const { ctx, waits } = collectingCtx();
    const res = await call(
      env,
      "POST",
      "/panel/api/messages",
      { textEs: "¡Vamos!", textEn: "Let's go!", audience: "all", days: 1, push: true },
      ADMIN,
      ctx,
    );
    expect(res.status).toBe(201);
    expect((res.json as { message: Record<string, unknown> }).message).toMatchObject({ push: true, pushSent: 0, pushFailed: 0 });
    expect(waits).toHaveLength(1);
    await Promise.all(waits);
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const id = (res.json as { message: { id: string } }).message.id;
    expect(bodies[0]).toEqual([
      { to: TOKEN_A, title: "Marcos Feliz", body: "Let's go!", sound: "default", data: { type: "coach_message", id } },
      { to: TOKEN_B, title: "Marcos Feliz", body: "¡Vamos!", sound: "default", data: { type: "coach_message", id } },
    ]);
    expect(d1.query("SELECT push, push_sent, push_failed FROM coach_messages")).toEqual([{ push: 1, push_sent: 2, push_failed: 0 }]);
  });

  it("push: false never calls Expo", async () => {
    const { d1, env } = makeEnv(ON);
    seedToken(d1, "user-1", TOKEN_A, { updatedAt: Date.now() });
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const { ctx, waits } = collectingCtx();
    expect((await call(env, "POST", "/panel/api/messages", { textEs: "Hola", audience: "all" }, ADMIN, ctx)).status).toBe(201);
    expect(waits).toEqual([]);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("a failing send is logged without details and never breaks the answer", async () => {
    const { d1, env } = makeEnv(ON);
    seedToken(d1, "user-1", TOKEN_A, { updatedAt: NOW });
    d1.fault = (sql) => (/UPDATE coach_messages SET push_sent/.test(sql) ? new Error("D1 down") : null);
    const { ctx, waits } = collectingCtx();
    const expo = vi.fn(async () => new Response(JSON.stringify({ data: [{ status: "ok" }] }), { status: 200 }));
    const req = new Request("https://worker.test/panel/api/messages", {
      method: "POST",
      body: JSON.stringify({ textEs: "Hola", audience: "all", push: true }),
    });
    const res = await handleCreateMessage(req, env, ctx, { now, fetchImpl: expo as unknown as typeof fetch });
    expect(res.status).toBe(201);
    await expect(Promise.all(waits)).resolves.toBeDefined();
    expect(expo).toHaveBeenCalledTimes(1);
    expect(console.error).toHaveBeenCalledWith({ event: "coach_push_error", kind: "Error" });
  });
});

describe("POST /v1/coach/messages (enabled)", () => {
  async function ask(env: Env, headers: Record<string, string>, body?: unknown, fetchImpl?: typeof fetch) {
    const res = await handleCoachMessage(appRequest("/v1/coach/messages", headers, body), env, {
      fetchImpl: fetchImpl ?? fakeRevenueCat().fetch,
      now,
    });
    return { status: res.status, json: (await res.json()) as { enabled: boolean; message: Record<string, unknown> | null } };
  }

  it("needs a session", async () => {
    const { env } = makeEnv(ON);
    const res = await call(env, "POST", "/v1/coach/messages", { locale: "es" });
    expect(res.status).toBe(401);
    expect(res.json).toMatchObject({ error: "session_required" });
  });

  it("no message → { enabled: true, message: null }", async () => {
    const { d1, env } = makeEnv(ON);
    const who = await seedRcUser(d1, { id: "user-1", tier: "plus" });
    expect((await ask(env, who, { locale: "es" })).json).toEqual({ enabled: true, message: null });
  });

  describe("audience", () => {
    function seedBoth(d1: FakeD1) {
      seedMessage(d1, { id: "for-all", textEs: "Para todos", audience: "all", createdAt: NOW - 2 * HOUR });
      seedMessage(d1, { id: "for-coach", textEs: "Solo Coach", audience: "coach", createdAt: NOW - HOUR });
    }

    it("a user who is not Coach gets the newest message for everyone, never a Coach one", async () => {
      const { d1, env } = makeEnv(ON);
      seedBoth(d1);
      for (const tier of ["free", "basic", "plus"] as const) {
        const who = await seedRcUser(d1, { id: `u-${tier}`, tier });
        const res = await ask(env, who, { locale: "es" });
        expect(res.json).toEqual({
          enabled: true,
          message: { id: "for-all", text: "Para todos", createdAt: new Date(NOW - 2 * HOUR).toISOString(), audience: "all" },
        });
      }
    });

    it("a Coach client (one-time Coach or active Coach months) gets the newest of both", async () => {
      const { d1, env } = makeEnv(ON);
      seedBoth(d1);
      const lifetime = await seedRcUser(d1, { id: "coach-1", tier: "coach" });
      expect((await ask(env, lifetime)).json.message).toMatchObject({ id: "for-coach", text: "Solo Coach", audience: "coach" });
      const months = await seedRcUser(d1, { id: "coach-2", tier: "plus", coachUntil: NOW + 5 * DAY_MS });
      expect((await ask(env, months)).json.message).toMatchObject({ id: "for-coach" });
      // Coach months that ended: not Coach any more.
      const ended = await seedRcUser(d1, { id: "coach-3", tier: "plus", coachUntil: NOW - DAY_MS });
      expect((await ask(env, ended)).json.message).toMatchObject({ id: "for-all" });
      // A newer message for everyone wins for Coach clients too.
      seedMessage(d1, { id: "newest", audience: "all", createdAt: NOW - 60_000 });
      expect((await ask(env, lifetime)).json.message).toMatchObject({ id: "newest" });
    });

    it("the tier comes from RevenueCat on a cache miss (once; then cached)", async () => {
      const { d1, env } = makeEnv(ON);
      seedBoth(d1);
      const rc = fakeRevenueCat({ "coach-x": subscriber({ original: "coach-x", entitlements: ["basic", "plus", "coach"] }) });
      const who = await auth("coach-x");
      expect((await ask(env, who, {}, rc.fetch)).json.message).toMatchObject({ id: "for-coach" });
      expect((await ask(env, who, {}, rc.fetch)).json.message).toMatchObject({ id: "for-coach" });
      expect(rc.calls).toEqual(["coach-x"]);
    });
  });

  it("skips deleted and expired messages", async () => {
    const { d1, env } = makeEnv(ON);
    const who = await seedRcUser(d1, { id: "user-1", tier: "plus" });
    seedMessage(d1, { id: "visible", createdAt: NOW - 3 * HOUR });
    seedMessage(d1, { id: "deleted", createdAt: NOW - 2 * HOUR, deleted: true });
    seedMessage(d1, { id: "expired", createdAt: NOW - DAY_MS - HOUR, expiresAt: NOW });
    seedMessage(d1, { id: "expired-late", createdAt: NOW - HOUR, expiresAt: NOW - 1 });
    expect((await ask(env, who)).json.message).toMatchObject({ id: "visible" });
  });

  it("language: English when asked for and written, Spanish otherwise", async () => {
    const { d1, env } = makeEnv(ON);
    const who = await seedRcUser(d1, { id: "user-1", tier: "plus" });
    seedMessage(d1, { id: "m1", textEs: "Hola", textEn: "Hello" });
    expect((await ask(env, who, { locale: "en" })).json.message!.text).toBe("Hello");
    expect((await ask(env, who, { locale: "en-US" })).json.message!.text).toBe("Hello");
    expect((await ask(env, who, { locale: "es" })).json.message!.text).toBe("Hola");
    expect((await ask(env, who, { locale: "fr" })).json.message!.text).toBe("Hola");
    expect((await ask(env, who, { locale: 7 })).json.message!.text).toBe("Hola");
    expect((await ask(env, who)).json.message!.text).toBe("Hola"); // empty body
    d1.execSql("UPDATE coach_messages SET text_en = NULL");
    expect((await ask(env, who, { locale: "en" })).json.message!.text).toBe("Hola");
    d1.execSql("UPDATE coach_messages SET text_en = '   '");
    expect((await ask(env, who, { locale: "en" })).json.message!.text).toBe("Hola");
  });

  it("invalid JSON → 400, oversized body → 413", async () => {
    const { d1, env } = makeEnv(ON);
    const who = await seedRcUser(d1, { id: "user-1" });
    const bad = await handleCoachMessage(
      new Request("https://worker.test/v1/coach/messages", { method: "POST", headers: who, body: "{" }),
      env,
      { now },
    ).catch((e: unknown) => e);
    expect(bad).toMatchObject({ status: 400, code: "bad_request" });
    const big = await handleCoachMessage(appRequest("/v1/coach/messages", who, { locale: "es", x: "y".repeat(5000) }), env, { now }).catch(
      (e: unknown) => e,
    );
    expect(big).toMatchObject({ status: 413 });
  });

  describe("RevenueCat unavailable → treated as not Coach, never an error", () => {
    function seedBoth(d1: FakeD1) {
      seedMessage(d1, { id: "for-all", audience: "all", createdAt: NOW - 2 * HOUR });
      seedMessage(d1, { id: "for-coach", audience: "coach", createdAt: NOW - HOUR });
    }

    it("REVENUECAT_SECRET_KEY not configured", async () => {
      const { d1, env } = makeEnv({ ...ON, REVENUECAT_SECRET_KEY: undefined });
      seedBoth(d1);
      const res = await ask(env, await auth("coach-x"));
      expect(res.status).toBe(200);
      expect(res.json.message).toMatchObject({ id: "for-all" });
    });

    it.each([
      ["HTTP 500", async () => new Response("down", { status: 500 })],
      ["network error", async () => Promise.reject(new TypeError("fetch failed"))],
      ["invalid JSON", async () => new Response("{", { status: 200 })],
    ])("%s", async (_name, impl) => {
      const { d1, env } = makeEnv(ON);
      seedBoth(d1);
      const res = await ask(env, await auth("coach-x"), { locale: "es" }, impl as unknown as typeof fetch);
      expect(res.status).toBe(200);
      expect(res.json.message).toMatchObject({ id: "for-all" });
    });

    it("the per-IP RevenueCat limit", async () => {
      const { d1, env } = makeEnv({ ...ON, RC_LOOKUPS_PER_IP_PER_HOUR: "1" });
      seedBoth(d1);
      d1.execSql("INSERT INTO redeem_attempts (ip, hour, count) VALUES (?, ?, 1)", "rc-lookup:203.0.113.10", hourBucket(NOW));
      const res = await ask(env, await auth("coach-x"));
      expect(res.status).toBe(200);
      expect(res.json.message).toMatchObject({ id: "for-all" });
    });
  });

  describe("keeps the push token row current", () => {
    it("Coach status, locale and updated_at are refreshed when there is a row", async () => {
      const { d1, env } = makeEnv(ON);
      seedToken(d1, "coach-1", TOKEN_A, { locale: "es", isCoach: false, updatedAt: NOW - 30 * DAY_MS });
      seedToken(d1, "coach-2", TOKEN_B, { locale: "en", isCoach: false, updatedAt: NOW - 30 * DAY_MS });
      await ask(env, await seedRcUser(d1, { id: "coach-1", tier: "coach" }), { locale: "en" });
      await ask(env, await seedRcUser(d1, { id: "coach-2", tier: "plus", coachUntil: NOW + 9 * DAY_MS }));
      expect(tokenRows(d1)).toEqual([
        { app_user_id: "coach-1", token: TOKEN_A, locale: "en", is_coach: 1, coach_until: null, created_at: NOW - 30 * DAY_MS, updated_at: NOW },
        // No locale in the body: the stored one stays.
        { app_user_id: "coach-2", token: TOKEN_B, locale: "en", is_coach: 1, coach_until: NOW + 9 * DAY_MS, created_at: NOW - 30 * DAY_MS, updated_at: NOW },
      ]);
      // Coach ended → is_coach 0.
      d1.execSql("UPDATE entitlement_cache SET coach_until = ? WHERE app_user_id = 'coach-2'", NOW - 1);
      await ask(env, await auth("coach-2"), { locale: "es" });
      expect(tokenRows(d1)[1]).toMatchObject({ locale: "es", is_coach: 0, coach_until: null });
    });

    it("RevenueCat unavailable: only updated_at (and locale) change", async () => {
      const { d1, env } = makeEnv({ ...ON, REVENUECAT_SECRET_KEY: undefined });
      seedToken(d1, "coach-1", TOKEN_A, { isCoach: true, coachUntil: NOW + DAY_MS, updatedAt: NOW - 5 * DAY_MS });
      await ask(env, await auth("coach-1"), { locale: "en" });
      expect(tokenRows(d1)).toEqual([
        { app_user_id: "coach-1", token: TOKEN_A, locale: "en", is_coach: 1, coach_until: NOW + DAY_MS, created_at: NOW - 5 * DAY_MS, updated_at: NOW },
      ]);
    });

    it("no row → none is created", async () => {
      const { d1, env } = makeEnv(ON);
      await ask(env, await seedRcUser(d1, { id: "user-1", tier: "coach" }), { locale: "es" });
      expect(tokenRows(d1)).toEqual([]);
    });
  });
});

describe("POST /v1/push/register and /v1/push/unregister (enabled)", () => {
  async function register(env: Env, headers: Record<string, string>, body: unknown, opts: { fetchImpl?: typeof fetch; at?: number } = {}) {
    try {
      const res = await handlePushRegister(appRequest("/v1/push/register", headers, body), env, {
        fetchImpl: opts.fetchImpl ?? fakeRevenueCat().fetch,
        now: () => opts.at ?? NOW,
      });
      return { status: res.status, json: (await res.json()) as unknown };
    } catch (err) {
      const e = err as { status: number; code: string; message: string };
      return { status: e.status, json: { error: e.code, message: e.message } };
    }
  }

  it.each([
    ["missing", {}],
    ["empty", { token: "" }],
    ["not a string", { token: 12345678901 }],
    ["no prefix", { token: "aaaaaaaaaaaaaaaaaaaaaa" }],
    ["FCM token", { token: "dQw4w9WgXcQ:APA91bHun4MxP5egoKMwt2KZFBaFUH-1RYqx" }],
    ["too short", { token: "ExponentPushToken[short]" }],
    ["too long", { token: `ExponentPushToken[${"a".repeat(201)}]` }],
    ["space inside", { token: "ExponentPushToken[abc def ghijklmn]" }],
    ["markup inside", { token: "ExponentPushToken[<script>alert(1)</script>]" }],
    ["extra text", { token: `${TOKEN_A}x` }],
    ["lower case prefix", { token: "exponentpushtoken[aaaaaaaaaaaaaaaaaaaaaa]" }],
  ])("%s → 400", async (_name, body) => {
    const { d1, env } = makeEnv(ON);
    const res = await register(env, await auth("user-1"), body);
    expect(res).toEqual({ status: 400, json: { error: "bad_request", message: "El token de notificaciones no es válido." } });
    expect(tokenRows(d1)).toEqual([]);
  });

  it("stores the token with locale and Coach status; the latest token wins", async () => {
    const { d1, env } = makeEnv(ON);
    const who = await seedRcUser(d1, { id: "coach-1", tier: "plus", coachUntil: NOW + 10 * DAY_MS });
    expect(await register(env, who, { token: TOKEN_A, locale: "en" })).toEqual({ status: 200, json: { ok: true } });
    expect(tokenRows(d1)).toEqual([
      { app_user_id: "coach-1", token: TOKEN_A, locale: "en", is_coach: 1, coach_until: NOW + 10 * DAY_MS, created_at: NOW, updated_at: NOW },
    ]);
    // ExpoPushToken[...] is accepted too; surrounding spaces are ignored; no locale → es.
    expect((await register(env, who, { token: ` ${TOKEN_B} ` }, { at: NOW + 60_000 })).status).toBe(200);
    expect(tokenRows(d1)).toEqual([
      { app_user_id: "coach-1", token: TOKEN_B, locale: "es", is_coach: 1, coach_until: NOW + 10 * DAY_MS, created_at: NOW, updated_at: NOW + 60_000 },
    ]);
  });

  it("a token moves to the app user id that registers it last (one row per phone)", async () => {
    const { d1, env } = makeEnv(ON);
    await register(env, await seedRcUser(d1, { id: "own-id", tier: "free" }), { token: TOKEN_A });
    await register(env, await seedRcUser(d1, { id: "linked-id", tier: "plus" }), { token: TOKEN_A });
    expect(tokenRows(d1).map((r) => [r.app_user_id, r.token])).toEqual([["linked-id", TOKEN_A]]);
  });

  it("RevenueCat unavailable: a new row gets is_coach 0; an existing row keeps its status", async () => {
    const { d1, env } = makeEnv(ON);
    const down = (async () => new Response("down", { status: 503 })) as unknown as typeof fetch;
    expect((await register(env, await auth("new-user"), { token: TOKEN_A }, { fetchImpl: down })).status).toBe(200);
    seedToken(d1, "coach-1", TOKEN_B, { isCoach: true, coachUntil: null, updatedAt: NOW - DAY_MS });
    const other = "ExponentPushToken[cccccccccccccccccccc]";
    expect((await register(env, await auth("coach-1"), { token: other, locale: "en" }, { fetchImpl: down })).status).toBe(200);
    expect(tokenRows(d1)).toEqual([
      { app_user_id: "coach-1", token: other, locale: "en", is_coach: 1, coach_until: null, created_at: NOW - DAY_MS, updated_at: NOW },
      { app_user_id: "new-user", token: TOKEN_A, locale: "es", is_coach: 0, coach_until: null, created_at: NOW, updated_at: NOW },
    ]);
  });

  it(`at most ${PUSH_REGISTRATIONS_PER_USER_PER_HOUR} per app user id and hour (invalid ones count)`, async () => {
    const { d1, env } = makeEnv(ON);
    const who = await seedRcUser(d1, { id: "user-1" });
    for (let i = 0; i < PUSH_REGISTRATIONS_PER_USER_PER_HOUR - 1; i++) expect((await register(env, who, { token: TOKEN_A })).status).toBe(200);
    expect((await register(env, who, { token: "bad" })).status).toBe(400);
    const over = await register(env, who, { token: TOKEN_A });
    expect(over).toEqual({ status: 429, json: { error: "too_many_requests", message: "Demasiadas solicitudes. Inténtalo de nuevo más tarde." } });
    expect(console.warn).toHaveBeenCalledWith({ event: "rate_limited", limiter: "push_register_user" });
    // Another user is not affected; the next hour works again.
    expect((await register(env, await seedRcUser(d1, { id: "user-2" }), { token: TOKEN_B })).status).toBe(200);
    expect((await register(env, who, { token: TOKEN_A }, { at: NOW + HOUR })).status).toBe(200);
  });

  it("both need a session", async () => {
    const { env } = makeEnv(ON);
    for (const path of ["/v1/push/register", "/v1/push/unregister"]) {
      const res = await call(env, "POST", path, { token: TOKEN_A });
      expect(res.status).toBe(401);
      expect(res.json).toMatchObject({ error: "session_required" });
    }
  });

  it("unregister deletes only the caller's token (and is fine without one)", async () => {
    const { d1, env } = makeEnv(ON);
    seedToken(d1, "user-1", TOKEN_A);
    seedToken(d1, "user-2", TOKEN_B);
    const res = await handlePushUnregister(appRequest("/v1/push/unregister", await auth("user-1")), env, { now });
    expect(await res.json()).toEqual({ ok: true });
    expect(tokenRows(d1).map((r) => r.app_user_id)).toEqual(["user-2"]);
    const again = await handlePushUnregister(appRequest("/v1/push/unregister", await auth("user-1")), env, { now });
    expect(again.status).toBe(200);
  });

  it("never logs tokens or app user ids", async () => {
    const { d1, env } = makeEnv(ON);
    const down = (async () => new Response("down", { status: 500 })) as unknown as typeof fetch;
    await register(env, await auth("user-secret-id"), { token: TOKEN_A }, { fetchImpl: down });
    seedMessage(d1, { id: "m1" });
    await handleCoachMessage(appRequest("/v1/coach/messages", await auth("user-secret-id"), { locale: "es" }), env, { now, fetchImpl: down });
    const logged = JSON.stringify([
      ...vi.mocked(console.log).mock.calls,
      ...vi.mocked(console.warn).mock.calls,
      ...vi.mocked(console.error).mock.calls,
    ]);
    expect(logged).not.toContain("user-secret-id");
    expect(logged).not.toContain("PushToken");
  });
});
