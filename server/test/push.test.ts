/**
 * Expo push sending for coach messages (lib/push.ts) and the retention of push tokens and coach messages
 * (lib/usage.ts cleanup). Real SQL on SQLite and a fake Expo transport: no network.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { coachStatus, EXPO_BATCH_SIZE, EXPO_PUSH_URL, isValidPushToken, sendCoachPush } from "../src/lib/push";
import { cleanup, RETENTION } from "../src/lib/usage";
import { FakeD1 } from "./helpers/d1";
import { DAY_MS, makeEnv, NOW } from "./helpers/setup";

beforeEach(() => {
  vi.spyOn(console, "log").mockImplementation(() => undefined);
  vi.spyOn(console, "warn").mockImplementation(() => undefined);
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});
afterEach(() => vi.restoreAllMocks());

const tokenOf = (i: number) => `ExponentPushToken[tok${String(i).padStart(12, "0")}]`;

interface ExpoCall {
  url: string;
  headers: Headers;
  messages: Array<{ to: string; title: string; body: string; sound: string; data: unknown }>;
}

/** Fake Expo push API. `ticket` decides each message's ticket (default: ok). */
function fakeExpo(opts: { ticket?: (to: string) => unknown; respond?: (call: ExpoCall) => Response | Promise<Response> } = {}) {
  const calls: ExpoCall[] = [];
  const impl = async (url: string | URL, init?: RequestInit) => {
    const call: ExpoCall = { url: String(url), headers: new Headers(init?.headers), messages: JSON.parse(String(init?.body)) };
    calls.push(call);
    if (opts.respond) return opts.respond(call);
    const data = call.messages.map((m, i) => opts.ticket?.(m.to) ?? { status: "ok", id: `ticket-${i}` });
    return new Response(JSON.stringify({ data }), { status: 200, headers: { "content-type": "application/json" } });
  };
  return { calls, fetch: impl as unknown as typeof fetch };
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

function seedMessage(d1: FakeD1, id: string, audience: "all" | "coach" = "all", textEn: string | null = "Hello") {
  d1.execSql(
    `INSERT INTO coach_messages (id, text_es, text_en, audience, created_at, expires_at, push) VALUES (?, 'Hola', ?, ?, ?, ?, 1)`,
    id,
    textEn,
    audience,
    NOW,
    NOW + DAY_MS,
  );
  return { id, text_es: "Hola", text_en: textEn, audience };
}

const counts = (d1: FakeD1, id: string) => d1.query("SELECT push_sent, push_failed FROM coach_messages WHERE id = ?", id)[0];

describe("sendCoachPush", () => {
  it("150 tokens → 2 requests to Expo (100 + 50) with the right headers and messages", async () => {
    const { d1, env } = makeEnv();
    for (let i = 0; i < 150; i++) seedToken(d1, `u${i}`, tokenOf(i), { locale: i % 2 ? "en" : "es", updatedAt: NOW - i * 1000 });
    const message = seedMessage(d1, "m1");
    const expo = fakeExpo();
    const result = await sendCoachPush(env.DB, message, { title: "Marcos Feliz", fetchImpl: expo.fetch, now: NOW });

    expect(result).toEqual({ targets: 150, sent: 150, failed: 0, removed: 0, capped: false });
    expect(expo.calls.map((c) => c.messages.length).sort((a, b) => b - a)).toEqual([EXPO_BATCH_SIZE, 50]);
    for (const call of expo.calls) {
      expect(call.url).toBe(EXPO_PUSH_URL);
      expect(call.url).toBe("https://exp.host/--/api/v2/push/send");
      expect(call.headers.get("Accept")).toBe("application/json");
      expect(call.headers.get("Content-Type")).toBe("application/json");
      expect(call.headers.has("Authorization")).toBe(false);
    }
    const all = expo.calls.flatMap((c) => c.messages);
    expect(new Set(all.map((m) => m.to)).size).toBe(150);
    expect(all.find((m) => m.to === tokenOf(0))).toEqual({
      to: tokenOf(0),
      title: "Marcos Feliz",
      body: "Hola",
      sound: "default",
      data: { type: "coach_message", id: "m1" },
    });
    expect(all.find((m) => m.to === tokenOf(1))!.body).toBe("Hello");
    expect(counts(d1, "m1")).toEqual({ push_sent: 150, push_failed: 0 });
    expect(console.log).toHaveBeenCalledWith({ event: "coach_push", audience: "all", targets: 150, sent: 150, failed: 0, removed: 0, requests: 2 });
  });

  it("EXPO_ACCESS_TOKEN goes as Authorization: Bearer", async () => {
    const { d1, env } = makeEnv();
    seedToken(d1, "u1", tokenOf(1));
    const expo = fakeExpo();
    await sendCoachPush(env.DB, seedMessage(d1, "m1"), { title: "T", accessToken: "expo-secret", fetchImpl: expo.fetch, now: NOW });
    expect(expo.calls[0]!.headers.get("Authorization")).toBe("Bearer expo-secret");
  });

  it("English without an English text → Spanish", async () => {
    const { d1, env } = makeEnv();
    seedToken(d1, "u1", tokenOf(1), { locale: "en" });
    const expo = fakeExpo();
    await sendCoachPush(env.DB, seedMessage(d1, "m1", "all", null), { title: "T", fetchImpl: expo.fetch, now: NOW });
    expect(expo.calls[0]!.messages[0]!.body).toBe("Hola");
  });

  it("targets: tokens updated in the last 60 days; 'coach' only Coach clients whose months have not ended", async () => {
    const { d1, env } = makeEnv();
    const limit = NOW - RETENTION.pushTokenDays * DAY_MS;
    seedToken(d1, "coach-lifetime", tokenOf(1), { isCoach: true, coachUntil: null });
    seedToken(d1, "coach-months", tokenOf(2), { isCoach: true, coachUntil: NOW + DAY_MS });
    seedToken(d1, "coach-ended", tokenOf(3), { isCoach: true, coachUntil: NOW - 1 });
    seedToken(d1, "plus", tokenOf(4), { isCoach: false });
    seedToken(d1, "coach-stale", tokenOf(5), { isCoach: true, updatedAt: limit - 1 });
    seedToken(d1, "plus-edge", tokenOf(6), { updatedAt: limit });

    const coachExpo = fakeExpo();
    const coach = await sendCoachPush(env.DB, seedMessage(d1, "m-coach", "coach"), { title: "T", fetchImpl: coachExpo.fetch, now: NOW });
    expect(coach.targets).toBe(2);
    expect(coachExpo.calls.flatMap((c) => c.messages.map((m) => m.to)).sort()).toEqual([tokenOf(1), tokenOf(2)]);

    const allExpo = fakeExpo();
    const all = await sendCoachPush(env.DB, seedMessage(d1, "m-all"), { title: "T", fetchImpl: allExpo.fetch, now: NOW });
    expect(all.targets).toBe(5);
    expect(allExpo.calls.flatMap((c) => c.messages.map((m) => m.to)).sort()).toEqual([1, 2, 3, 4, 6].map(tokenOf));
  });

  it("no tokens → no request, nothing counted", async () => {
    const { d1, env } = makeEnv();
    const expo = fakeExpo();
    expect(await sendCoachPush(env.DB, seedMessage(d1, "m1"), { title: "T", fetchImpl: expo.fetch, now: NOW })).toEqual({
      targets: 0,
      sent: 0,
      failed: 0,
      removed: 0,
      capped: false,
    });
    expect(expo.calls).toEqual([]);
    expect(counts(d1, "m1")).toEqual({ push_sent: 0, push_failed: 0 });
  });

  it("DeviceNotRegistered deletes the token; other ticket errors only count as failed", async () => {
    const { d1, env } = makeEnv();
    for (let i = 0; i < 120; i++) seedToken(d1, `u${i}`, tokenOf(i), { updatedAt: NOW - i * 1000 });
    const gone = new Set([tokenOf(3), tokenOf(110)]);
    const expo = fakeExpo({
      ticket: (to) =>
        gone.has(to)
          ? { status: "error", message: `"${to}" is not a registered push notification recipient`, details: { error: "DeviceNotRegistered" } }
          : to === tokenOf(7)
            ? { status: "error", message: "Message too big", details: { error: "MessageTooBig" } }
            : to === tokenOf(8)
              ? "garbage"
              : { status: "ok", id: "x" },
    });
    const result = await sendCoachPush(env.DB, seedMessage(d1, "m1"), { title: "T", fetchImpl: expo.fetch, now: NOW });
    expect(result).toEqual({ targets: 120, sent: 116, failed: 4, removed: 2, capped: false });
    expect(counts(d1, "m1")).toEqual({ push_sent: 116, push_failed: 4 });
    const left = d1.query("SELECT token FROM push_tokens").map((r) => r.token);
    expect(left).toHaveLength(118);
    expect(left).not.toContain(tokenOf(3));
    expect(left).not.toContain(tokenOf(110));
    expect(left).toContain(tokenOf(7));
  });

  it.each([
    ["HTTP 500", async () => new Response("oops", { status: 500 })],
    ["HTTP 401 (access token required)", async () => new Response(JSON.stringify({ errors: [{ code: "UNAUTHORIZED" }] }), { status: 401 })],
    ["invalid JSON", async () => new Response("{", { status: 200 })],
    ["request-level errors", async () => new Response(JSON.stringify({ errors: [{ code: "PUSH_TOO_MANY_EXPERIENCE_IDS" }] }), { status: 200 })],
    ["network error", async () => Promise.reject(new TypeError("fetch failed"))],
  ])("%s → the whole request counts as failed, no token deleted", async (_name, respond) => {
    const { d1, env } = makeEnv();
    for (let i = 0; i < 3; i++) seedToken(d1, `u${i}`, tokenOf(i));
    const expo = fakeExpo({ respond });
    const result = await sendCoachPush(env.DB, seedMessage(d1, "m1"), { title: "T", fetchImpl: expo.fetch, now: NOW });
    expect(result).toMatchObject({ targets: 3, sent: 0, failed: 3, removed: 0 });
    expect(counts(d1, "m1")).toEqual({ push_sent: 0, push_failed: 3 });
    expect(d1.query("SELECT COUNT(*) AS n FROM push_tokens")).toEqual([{ n: 3 }]);
    expect(vi.mocked(console.warn).mock.calls.map((c) => (c[0] as { event: string }).event)).toContain("coach_push_request_failed");
  });

  it("one failed request does not stop the others", async () => {
    const { d1, env } = makeEnv();
    for (let i = 0; i < 250; i++) seedToken(d1, `u${i}`, tokenOf(i), { updatedAt: NOW - i * 1000 });
    let n = 0;
    const expo = fakeExpo({
      respond: (call) =>
        n++ === 1
          ? new Response("busy", { status: 503 })
          : new Response(JSON.stringify({ data: call.messages.map(() => ({ status: "ok" })) }), { status: 200 }),
    });
    const result = await sendCoachPush(env.DB, seedMessage(d1, "m1"), { title: "T", fetchImpl: expo.fetch, now: NOW, concurrency: 1 });
    expect(expo.calls.map((c) => c.messages.length)).toEqual([100, 100, 50]);
    expect(result).toMatchObject({ targets: 250, sent: 150, failed: 100 });
    expect(counts(d1, "m1")).toEqual({ push_sent: 150, push_failed: 100 });
  });

  it("a request that never answers is aborted after the timeout", async () => {
    const { d1, env } = makeEnv();
    seedToken(d1, "u1", tokenOf(1));
    const hang = ((_url: string, init?: RequestInit) =>
      new Promise((_resolve, reject) => {
        init?.signal?.addEventListener("abort", () => reject(new DOMException("aborted", "AbortError")));
      })) as unknown as typeof fetch;
    const result = await sendCoachPush(env.DB, seedMessage(d1, "m1"), { title: "T", fetchImpl: hang, now: NOW, timeoutMs: 20 });
    expect(result).toMatchObject({ sent: 0, failed: 1 });
    expect(console.warn).toHaveBeenCalledWith({ event: "coach_push_request_failed", kind: "timeout", messages: 1 });
  });

  it("caps the tokens per message (most recently updated first) and logs the count", async () => {
    const { d1, env } = makeEnv();
    for (let i = 0; i < 5; i++) seedToken(d1, `u${i}`, tokenOf(i), { updatedAt: NOW - i * 1000 });
    const expo = fakeExpo();
    const result = await sendCoachPush(env.DB, seedMessage(d1, "m1"), { title: "T", fetchImpl: expo.fetch, now: NOW, maxTokens: 3 });
    expect(result).toEqual({ targets: 3, sent: 3, failed: 0, removed: 0, capped: true });
    expect(expo.calls[0]!.messages.map((m) => m.to)).toEqual([0, 1, 2].map(tokenOf));
    expect(console.warn).toHaveBeenCalledWith({ event: "coach_push_capped", eligible: 5, cap: 3 });
  });

  it("one notification per token even if a token were stored twice", async () => {
    const { d1, env } = makeEnv();
    seedToken(d1, "u1", tokenOf(1));
    seedToken(d1, "u2", tokenOf(1));
    const expo = fakeExpo();
    expect((await sendCoachPush(env.DB, seedMessage(d1, "m1"), { title: "T", fetchImpl: expo.fetch, now: NOW })).targets).toBe(1);
  });

  it("logs counts only: never tokens, app user ids or the text", async () => {
    const { d1, env } = makeEnv();
    for (let i = 0; i < 4; i++) seedToken(d1, `secret-user-${i}`, tokenOf(i), { updatedAt: NOW - i * 1000 });
    const expo = fakeExpo({ ticket: (to) => (to === tokenOf(0) ? { status: "error", details: { error: "DeviceNotRegistered" } } : { status: "ok" }) });
    await sendCoachPush(env.DB, seedMessage(d1, "m1"), { title: "T", fetchImpl: expo.fetch, now: NOW, maxTokens: 2 });
    await sendCoachPush(env.DB, seedMessage(d1, "m2"), { title: "T", fetchImpl: fakeExpo({ respond: async () => new Response("x", { status: 500 }) }).fetch, now: NOW });
    const logged = JSON.stringify([...vi.mocked(console.log).mock.calls, ...vi.mocked(console.warn).mock.calls, ...vi.mocked(console.error).mock.calls]);
    expect(logged).not.toMatch(/PushToken|secret-user|Hola|Hello/);
  });
});

describe("push token helpers", () => {
  it("token format", () => {
    expect(isValidPushToken("ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]")).toBe(true);
    expect(isValidPushToken("ExpoPushToken[AbC_-1234567]")).toBe(true);
    expect(isValidPushToken(`ExpoPushToken[${"a".repeat(200)}]`)).toBe(true);
    expect(isValidPushToken(`ExpoPushToken[${"a".repeat(201)}]`)).toBe(false);
    expect(isValidPushToken("ExpoPushToken[123456789]")).toBe(false);
    expect(isValidPushToken("ExpoPushToken[aaaaaaaaaa]\n")).toBe(false);
    expect(isValidPushToken(null)).toBe(false);
  });

  it("Coach status from a RevenueCat lookup", () => {
    expect(coachStatus({ tier: "coach", entitlementTier: "coach", coachUntil: null })).toEqual({ isCoach: true, coachUntil: null });
    // Coach entitlement plus months that ended long ago: no end.
    expect(coachStatus({ tier: "coach", entitlementTier: "coach", coachUntil: NOW - DAY_MS })).toEqual({ isCoach: true, coachUntil: null });
    expect(coachStatus({ tier: "coach", entitlementTier: "plus", coachUntil: NOW + DAY_MS })).toEqual({ isCoach: true, coachUntil: NOW + DAY_MS });
    expect(coachStatus({ tier: "plus", entitlementTier: "plus", coachUntil: NOW - DAY_MS })).toEqual({ isCoach: false, coachUntil: null });
  });
});

describe("schema (migration 0010)", () => {
  it("audience is 'all' or 'coach'; one token row per app user id", () => {
    const d1 = new FakeD1();
    expect(() =>
      d1.execSql("INSERT INTO coach_messages (id, text_es, audience, created_at, expires_at) VALUES ('x', 'Hola', 'vip', 0, 1)"),
    ).toThrow(/CHECK/);
    d1.execSql("INSERT INTO coach_messages (id, text_es, audience, created_at, expires_at) VALUES ('x', 'Hola', 'coach', 0, 1)");
    expect(d1.query("SELECT push, push_sent, push_failed, deleted, text_en FROM coach_messages")).toEqual([
      { push: 0, push_sent: 0, push_failed: 0, deleted: 0, text_en: null },
    ]);
    seedToken(d1, "u1", tokenOf(1));
    expect(() => seedToken(d1, "u1", tokenOf(2))).toThrow(/UNIQUE|PRIMARY/);
  });
});

describe("cleanup retention", () => {
  it(`push tokens: deleted ${RETENTION.pushTokenDays} days after the last update`, async () => {
    const { d1, env } = makeEnv();
    seedToken(d1, "old", tokenOf(1), { updatedAt: NOW - 61 * DAY_MS });
    seedToken(d1, "edge", tokenOf(2), { updatedAt: NOW - 60 * DAY_MS });
    seedToken(d1, "recent", tokenOf(3), { updatedAt: NOW - 59 * DAY_MS });
    await cleanup(env.DB, NOW);
    expect(d1.query("SELECT app_user_id FROM push_tokens ORDER BY app_user_id")).toEqual([{ app_user_id: "edge" }, { app_user_id: "recent" }]);
  });

  it(`coach messages: deleted ${RETENTION.coachMessageDays} days after they stopped being shown (expired or deleted)`, async () => {
    const { d1, env } = makeEnv();
    const add = (id: string, expiresAt: number, deleted = 0) =>
      d1.execSql(
        "INSERT INTO coach_messages (id, text_es, audience, created_at, expires_at, deleted) VALUES (?, 'x', 'all', ?, ?, ?)",
        id,
        expiresAt - DAY_MS,
        expiresAt,
        deleted,
      );
    add("expired-31d", NOW - 31 * DAY_MS);
    add("expired-29d", NOW - 29 * DAY_MS);
    add("deleted-31d", NOW - 31 * DAY_MS, 1); // soft delete moved expires_at to the deletion
    add("deleted-2d", NOW - 2 * DAY_MS, 1);
    add("active", NOW + DAY_MS);
    await cleanup(env.DB, NOW);
    expect(d1.query("SELECT id FROM coach_messages ORDER BY id")).toEqual([{ id: "active" }, { id: "deleted-2d" }, { id: "expired-29d" }]);
  });

  it("without migration 0010 the older deletions still happen (then it reports the error)", async () => {
    const d1 = new FakeD1({ upTo: "0009_budgets.sql" });
    d1.execSql("INSERT INTO usage (usage_key, day, count) VALUES ('rc:u', '2020-01-01', 1)");
    await expect(cleanup(d1.asD1(), NOW)).rejects.toThrow(/no such table/);
    expect(d1.query("SELECT COUNT(*) AS n FROM usage")).toEqual([{ n: 0 }]);
  });
});
