/**
 * Seeded "simulated user" stress tests for the Worker (real SQL on SQLite, fake Claude/RevenueCat/Expo).
 * Every failure prints the seed and iteration so it can be replayed. No real network: globalThis.fetch is
 * replaced by a fake that answers Anthropic, RevenueCat and Expo and throws for anything else.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import worker from "../src/index";
import type { Env } from "../src/env";
import { bytesToBase64Url } from "../src/lib/base64url";
import { coachSignedText } from "../src/lib/chat";
import { HttpError } from "../src/lib/http";
import { handleAnalyzePhoto } from "../src/routes/analyze";
import { handleAiReport } from "../src/routes/aiReport";
import { handleChatList, handleChatPlans, handleChatSend, handleChatKey, handleCoachPlanPut, handleCoachSend } from "../src/routes/chat";
import { signSessionToken } from "../src/lib/token";
import { auth, claudeMessage, DAY_MS, GOOD_JSON, makeEnv, NOW, seedRcUser, TOKEN_SECRET, VALID_BODY } from "./helpers/setup";

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
type Rng = () => number;
const pick = <T>(r: Rng, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)]!;
const int = (r: Rng, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
const SEED = Number(process.env.STRESS_SEED ?? 20261107);
const ITER = Number(process.env.STRESS_ITER ?? 1000);

const rand = (n: number) => bytesToBase64Url(crypto.getRandomValues(new Uint8Array(n)));

/* ---------- fake network ---------- */
const claudeMode = { kind: "ok" as "ok" | "500" | "garbage" | "refusal" | "throw" | "maxtokens" };
let claudeCalls = 0;
async function fakeNet(input: RequestInfo | URL, _init?: RequestInit): Promise<Response> {
  const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
  if (url.includes("anthropic.com")) {
    claudeCalls++;
    await new Promise((r) => setTimeout(r, 1));
    switch (claudeMode.kind) {
      case "500":
        return new Response(JSON.stringify({ type: "error", error: { type: "api_error", message: "x" } }), { status: 500, headers: { "content-type": "application/json" } });
      case "garbage":
        return new Response(JSON.stringify(claudeMessage("not json at all {")), { status: 200, headers: { "content-type": "application/json" } });
      case "refusal":
        return new Response(JSON.stringify(claudeMessage("", "refusal")), { status: 200, headers: { "content-type": "application/json" } });
      case "maxtokens":
        return new Response(JSON.stringify(claudeMessage(GOOD_JSON.slice(0, 40), "max_tokens")), { status: 200, headers: { "content-type": "application/json" } });
      case "throw":
        throw new TypeError("network down");
      default:
        return new Response(JSON.stringify(claudeMessage(GOOD_JSON)), { status: 200, headers: { "content-type": "application/json", "request-id": "req" } });
    }
  }
  if (url.includes("revenuecat.com")) {
    const id = decodeURIComponent(url.split("/subscribers/")[1] ?? "");
    return new Response(JSON.stringify({ subscriber: { original_app_user_id: id, entitlements: {}, non_subscriptions: {} } }), { status: 200 });
  }
  if (url.includes("exp.host")) return new Response("{}", { status: 200 });
  throw new Error(`unexpected network call: ${url}`);
}

let coachKeys: CryptoKeyPair;
let coachPublic = "";
let plansPrivate = "";
beforeAll(async () => {
  coachKeys = (await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"])) as CryptoKeyPair;
  coachPublic = bytesToBase64Url(new Uint8Array(await crypto.subtle.exportKey("raw", coachKeys.publicKey)));
  const p = (await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"])) as CryptoKeyPair;
  plansPrivate = bytesToBase64Url(new Uint8Array(await crypto.subtle.exportKey("pkcs8", p.privateKey)));
});
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(NOW);
  vi.stubGlobal("fetch", fakeNet);
  vi.spyOn(console, "log").mockImplementation(() => undefined);
  vi.spyOn(console, "warn").mockImplementation(() => undefined);
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  claudeMode.kind = "ok";
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
afterAll(() => undefined);

const COACH_BOX = rand(32);
const ctx = { waitUntil: () => undefined, passThroughOnCheckpoint: () => undefined } as unknown as ExecutionContext;

/* ---------- A. router fuzz through the real fetch handler ---------- */
const PATHS = [
  "/", "/health", "/v1/session", "/v1/analyze-photo", "/v1/ai/report", "/v1/chat/info", "/v1/chat/key", "/v1/chat/send",
  "/v1/chat/list", "/v1/chat/read", "/v1/chat/plans", "/v1/coach-app/template-put", "/v1/content/guide-template",
  "/v1/coach-app/plan-put", "/v1/coach-app/plan-list", "/v1/coach-app/plan-delete", "/v1/coach-app/threads",
  "/v1/coach-app/messages", "/v1/coach-app/send", "/v1/coach-app/read", "/v1/credits", "/v1/products/7501055300075",
  "/v1/products/%E0%A4%A", "/v1/webhooks/revenuecat", "/v1/account/nonce", "/v1/account/link", "/v1/account/unlink",
  "/v1/account/delete", "/v1/account/devices", "/v1/account/revoke", "/v1/coach/messages", "/v1/push/register",
  "/v1/push/unregister", "/v1/plans/sync", "/v1/plans/activate", "/v1/plans/pause", "/v1/plans/resume", "/v1/plans/events",
  "/v1/plans/delete", "/v1/redeem-code", "/v1/code-status", "/privacy", "/terms", "/support", "/data", "/delete-account",
  "/admin", "/admin/api/codes", "/admin/api/codes/x/extend", "/panel", "/panel/api/messages", "/panel/api/messages/1/delete",
];
function mutatePath(r: Rng, p: string): string {
  switch (int(r, 0, 7)) {
    case 0: return p.toUpperCase();
    case 1: return p + "/";
    case 2: return p.replace(/\//g, "//");
    case 3: return p.replace(/-/g, "%2D");
    case 4: return p + "?refresh=1&lang=en";
    case 5: return p + "/" + "a".repeat(int(r, 1, 5000));
    case 6: return "/%ZZ" + p;
    default: return p;
  }
}
const IDS = ["user-1", "cf_" + "A".repeat(43), "acct-1", "", "../../etc", "' OR 1=1 --"];
async function randomHeaders(r: Rng): Promise<Record<string, string>> {
  const h: Record<string, string> = {};
  const a = int(r, 0, 7);
  if (a === 1) Object.assign(h, await auth(pick(r, IDS) || "x"));
  if (a === 2) Object.assign(h, await auth("user-1", { exp: NOW - 1 }));
  if (a === 3) h.Authorization = "Bearer " + rand(int(r, 1, 200));
  if (a === 4) h.Authorization = "Bearer eyJhbGciOiJub25lIn0.eyJzdWIiOiJ1c2VyLTEifQ.";
  if (a === 5) h.Authorization = "Basic " + btoa("admin:admin-pass-for-tests");
  if (a === 6) h.Authorization = `Bearer ${await signSessionToken({ typ: "session", sub: "user-1", iat: NOW, exp: NOW + DAY_MS }, "wrong-secret-0123456789-abcdefghijklmnop")}`;
  if (a === 7) h.Authorization = "Bearer  " + "é".repeat(10);
  if (r() < 0.5) h["Idempotency-Key"] = pick(r, [crypto.randomUUID(), "short", "x".repeat(65), "ñññññññññ", "abc def ghi"]);
  if (r() < 0.6) { h["cf-ray"] = "test-ray"; h["CF-Connecting-IP"] = pick(r, ["203.0.113.1", "2001:db8::1", "::ffff:1.2.3.4", "garbage", "1:2:3:4:5:6:7:8:9", "fe80::1%eth0", ""]) }
  if (r() < 0.3) h["Content-Type"] = pick(r, ["text/plain", "application/json", "multipart/form-data"]);
  if (r() < 0.2) h["X-Coach-Timestamp"] = String(pick(r, [NOW, 0, -1, 1e20, NaN]));
  if (r() < 0.2) h["X-Coach-Signature"] = rand(64);
  if (r() < 0.1) h["X-App-User-Id"] = pick(r, IDS);
  return h;
}
function randomBody(r: Rng): BodyInit | null {
  switch (int(r, 0, 13)) {
    case 0: return null;
    case 1: return "";
    case 2: return "{";
    case 3: return JSON.stringify(VALID_BODY);
    case 4: return JSON.stringify({ __proto__: { admin: true }, constructor: { prototype: { x: 1 } } });
    case 5: return "[".repeat(int(r, 10, 5000)) + "]".repeat(int(r, 0, 5000));
    case 6: return new Uint8Array([0xff, 0xfe, 0xc3, 0x28, 0x7b, 0x7d]);
    case 7: return JSON.stringify({ image: "A".repeat(int(r, 0, 3000)), mediaType: "image/gif", reason: "other", events: [{}], refresh: true });
    case 8: return "x".repeat(int(r, 1000, 200_000));
    case 9: return JSON.stringify(pick(r, [null, 1, "s", true, [], {}]));
    case 10: return JSON.stringify({ event: { id: "e" + int(r, 0, 5), type: "TEST", app_user_id: pick(r, IDS), aliases: [1, null, {}] } });
    case 11: return JSON.stringify({ serviceId: pick(r, ["abcdefgh", "x", 5, null]), startDate: pick(r, ["2026-10-01", "2026-13-40", "", 1]), events: Array.from({ length: int(r, 0, 300) }, (_, i) => ({ id: "e" + i, target: "x", done: r() < 0.5 })) });
    case 12: return JSON.stringify({ client: pick(r, IDS), id: rand(20), kind: pick(r, ["text", "audio", "plan", "diet"]), box: { v: 1 }, after: pick(r, [-1, 1e300, "1", null]), upTo: 1e20 });
    default: return JSON.stringify({ template: { v: 1, id: "abc", title: "t", cut: Array(21).fill({}) }, publicKey: rand(32), token: "ExponentPushToken[x]", identityToken: "a.b.c", provider: pick(r, ["apple", "google", "x"]) });
  }
}

describe("A. router fuzz (real fetch handler, all flags randomized)", () => {
  it(`never answers 500 nor throws over ${ITER * 2} random requests`, async () => {
    const r = mulberry32(SEED);
    const failures: string[] = [];
    let ran = 0;
    for (let i = 0; i < ITER * 2; i++) {
      const flags = { CHAT_ENABLED: r() < 0.7 ? "true" : "false", PLANS_ENABLED: r() < 0.7 ? "true" : "false", COACH_MESSAGES_ENABLED: r() < 0.5 ? "true" : "false", COACH_CODES_ENABLED: r() < 0.5 ? "true" : "false" };
      const { d1, env } = makeEnv({ ...flags, COACH_BOX_KEY: COACH_BOX, COACH_APP_PUBLIC_KEY: coachPublic, PLANS_SIGNING_KEY: plansPrivate, REVENUECAT_WEBHOOK_SECRET: "whsec-test-123" } as Partial<Env>);
      if (r() < 0.5) await seedRcUser(d1);
      d1.execSql("INSERT INTO accounts (id, app_user_id, created_at) VALUES ('acct-1', 'user-1', ?) ON CONFLICT DO NOTHING", NOW);
      const method = pick(r, ["GET", "POST", "POST", "POST", "HEAD", "PUT", "DELETE", "OPTIONS", "PATCH"]);
      const path = mutatePath(r, pick(r, PATHS));
      const headers = await randomHeaders(r);
      if (path.includes("webhooks") && r() < 0.5) headers.Authorization = "Bearer whsec-test-123";
      const body = method === "GET" || method === "HEAD" ? null : randomBody(r);
      if (r() < 0.05 && body !== null) headers["Content-Length"] = pick(r, ["0", "-5", "99999999999", "abc"]);
      claudeMode.kind = pick(r, ["ok", "500", "garbage", "refusal", "throw", "maxtokens"] as const);
      let status = 0;
      try {
        const req = new Request("https://worker.test" + path, { method, headers, body });
        const res = await worker.fetch(req as Parameters<typeof worker.fetch>[0], env, ctx);
        status = res.status;
        await res.text();
      } catch (e) {
        failures.push(`seed=${SEED} i=${i} THREW ${method} ${path.slice(0, 80)}: ${(e as Error).message}`);
        continue;
      }
      ran++;
      if (status >= 500 && status !== 502 && status !== 503) failures.push(`seed=${SEED} i=${i} ${status} ${method} ${path.slice(0, 80)} auth=${headers.Authorization?.slice(0, 20)}`);
    }
    console.info(`router fuzz: ${ran} requests`);
    expect(failures).toEqual([]);
  }, 600_000);
});

/* ---------- B. analyze-photo: idempotency, concurrency, credits ---------- */
describe("B. analyze-photo money invariants", () => {
  it(`${ITER} random sessions: no double charge, no charge without stored result, never negative`, async () => {
    const r = mulberry32(SEED + 1);
    const failures: string[] = [];
    let requests = 0;
    let stored = 0;
    for (let i = 0; i < ITER; i++) {
      const granted = int(r, 0, 4);
      const { d1, env } = makeEnv({ DAILY_PHOTO_LIMIT: String(int(r, 1, 6)) });
      const who = await seedRcUser(d1, { granted, id: "user-1" });
      const keys = Array.from({ length: int(r, 1, 3) }, () => crypto.randomUUID());
      const ok = new Map<string, string>();
      const seen500: string[] = [];
      const send = async (key: string, mode: typeof claudeMode.kind, body: unknown = VALID_BODY) => {
        const calls = { n: 0 };
        const res = await handleAnalyzePhoto(
          new Request("https://worker.test/v1/analyze-photo", { method: "POST", headers: { "Content-Type": "application/json", "CF-Connecting-IP": "203.0.113.10", "cf-ray": "test-ray", "Idempotency-Key": key, ...who }, body: JSON.stringify(body) }),
          env,
          {
            now: () => NOW,
            ai: {
              maxRetries: 0,
              fetch: (async (u: RequestInfo | URL, init?: RequestInit) => {
                calls.n++;
                claudeMode.kind = mode;
                return fakeNet(u, init);
              }) as unknown as typeof fetch,
            },
            fetchImpl: fakeNet as unknown as typeof fetch,
          },
        ).catch((e: unknown) => (e instanceof HttpError ? new Response(JSON.stringify({ error: e.code }), { status: e.status }) : Promise.reject(e)));
        requests++;
        const text = await res.text();
        if (res.status === 500) seen500.push(text);
        if (res.status === 200) {
          const prev = ok.get(key);
          const items = JSON.stringify((JSON.parse(text) as { items: unknown }).items);
          if (prev && prev !== items) failures.push(`seed i=${i}: replay of ${key} returned other items`);
          ok.set(key, items);
        }
        return res.status;
      };
      const steps = int(r, 1, 6);
      try {
        for (let s = 0; s < steps; s++) {
          const mode = pick(r, ["ok", "ok", "ok", "500", "garbage", "refusal", "throw", "maxtokens"] as const);
          if (r() < 0.35) {
            const n = int(r, 2, 4);
            await Promise.all(Array.from({ length: n }, () => send(pick(r, keys), mode)));
          } else {
            const body = r() < 0.1 ? { ...VALID_BODY, locale: "en" } : VALID_BODY;
            await send(pick(r, keys), mode, body);
          }
        }
      } catch (e) {
        failures.push(`seed=${SEED + 1} i=${i}: threw ${(e as Error).message}`);
        continue;
      }
      const pool = d1.query("SELECT granted, used FROM credit_pools WHERE pool_key = 'test:user-1'")[0] as { granted: number; used: number };
      const done = d1.query("SELECT COUNT(*) AS n FROM ai_requests WHERE status = 'done' AND credit_unit = 1")[0]!.n as number;
      const doneAll = d1.query("SELECT COUNT(*) AS n FROM ai_requests WHERE status = 'done'")[0]!.n as number;
      stored += doneAll;
      if (pool.used < 0 || pool.used > pool.granted) failures.push(`seed=${SEED + 1} i=${i}: used=${pool.used} granted=${pool.granted}`);
      if (pool.used !== done) failures.push(`seed=${SEED + 1} i=${i}: used=${pool.used} but done-with-credit rows=${done}`);
      if (ok.size !== doneAll) failures.push(`seed=${SEED + 1} i=${i}: ${ok.size} keys answered 200 but ${doneAll} stored results`);
      if (seen500.length) failures.push(`seed=${SEED + 1} i=${i}: 500 ${seen500[0]}`);
      const calls = d1.query("SELECT COUNT(*) AS n FROM ai_calls")[0]!.n as number;
      const attempts = d1.query("SELECT COUNT(*) AS n FROM ai_requests WHERE model IS NOT NULL")[0]!.n as number;
      if (calls > attempts) failures.push(`seed=${SEED + 1} i=${i}: ${calls} Claude calls for ${attempts} attempts (a key called twice)`);
    }
    console.info(`analyze: ${requests} requests in ${ITER} sessions`);
    expect(failures.slice(0, 20)).toEqual([]);
    expect(stored).toBeGreaterThan(ITER / 4); // the sessions really reached Claude and stored results
  }, 900_000);
});

/* ---------- C. chat / coach plans / reports: cross-user isolation and garbage ---------- */
async function coachReq(path: string, body: unknown, ts: number) {
  const text = JSON.stringify(body);
  const bytes = new TextEncoder().encode(text);
  const sig = new Uint8Array(await crypto.subtle.sign({ name: "Ed25519" }, coachKeys.privateKey, new TextEncoder().encode(await coachSignedText(path, ts, bytes))));
  return new Request(`https://worker.test${path}`, { method: "POST", headers: { "Content-Type": "application/json", "X-Coach-Timestamp": String(ts), "X-Coach-Signature": bytesToBase64Url(sig) }, body: text });
}
const box = (from: string, to: string[], ct = 64) => ({ v: 1, from, eph: rand(32), nonce: rand(24), ct: rand(ct), keys: to.map((t) => ({ to: t, nonce: rand(24), key: rand(48) })) });

describe("C. chat, coach plans and AI reports", () => {
  it(`${ITER} random sessions: nobody reads another client's messages or plans; no 500`, async () => {
    const r = mulberry32(SEED + 2);
    const failures: string[] = [];
    for (let i = 0; i < ITER; i++) {
      const { d1, env } = makeEnv({ CHAT_ENABLED: "true", COACH_BOX_KEY: COACH_BOX, COACH_APP_PUBLIC_KEY: coachPublic } as Partial<Env>);
      const users = ["cf_alice", "cf_bob"];
      const keys: Record<string, string> = { cf_alice: rand(32), cf_bob: rand(32) };
      for (const [n, u] of users.entries()) d1.execSql("INSERT INTO accounts (id, app_user_id, created_at) VALUES (?, ?, ?)", `a${n}`, u, NOW);
      let ts = NOW - 60_000;
      const deps = { now: () => NOW, fetchImpl: fakeNet as unknown as typeof fetch };
      const call = async (h: (r: Request, e: Env, d?: typeof deps) => Promise<Response>, req: Request) => {
        try {
          const res = await h(req, env, deps);
          return { status: res.status, data: (await res.json()) as Record<string, unknown> };
        } catch (e) {
          if (e instanceof HttpError) return { status: e.status, data: { error: e.code } };
          failures.push(`seed=${SEED + 2} i=${i}: threw ${(e as Error).message}`);
          return { status: 500, data: {} };
        }
      };
      const asUser = async (u: string, body: unknown) => new Request("https://worker.test/v1/chat/x", { method: "POST", headers: { "Content-Type": "application/json", ...(await auth(u)) }, body: JSON.stringify(body) });
      const sentBy: Record<string, string> = {};
      for (let s = 0; s < int(r, 3, 12); s++) {
        const u = pick(r, users);
        const other = users.find((x) => x !== u)!;
        const op = int(r, 0, 6);
        if (op === 0) await call(handleChatKey, await asUser(u, { publicKey: keys[u] }));
        else if (op === 1) {
          const id = r() < 0.3 && Object.keys(sentBy).length ? pick(r, Object.keys(sentBy)) : rand(18);
          // sometimes forge: claim to be the other user's key, or encrypt only for the other client
          const from = r() < 0.2 ? keys[other]! : keys[u]!;
          const res = await call(handleChatSend, await asUser(u, { id, kind: pick(r, ["text", "audio"]), box: box(from, r() < 0.2 ? [keys[other]!] : [COACH_BOX, from]) }));
          if (res.status === 200) sentBy[id] ??= u;
          if (res.status === 200 && sentBy[id] !== u) failures.push(`seed=${SEED + 2} i=${i}: ${u} reused ${sentBy[id]}'s message id and got 200`);
        } else if (op === 2) {
          const res = await call(handleChatList, await asUser(u, { after: pick(r, [0, -1, 1e300, "0", null]) }));
          for (const m of (res.data.messages as { id: string }[] | undefined) ?? []) {
            if (sentBy[m.id] && sentBy[m.id] !== u) failures.push(`seed=${SEED + 2} i=${i}: ${u} listed ${sentBy[m.id]}'s message`);
          }
        } else if (op === 3) {
          const target = pick(r, users);
          const res = await call(handleCoachSend, await coachReq("/v1/coach-app/send", { client: target, id: rand(18), kind: "text", box: box(COACH_BOX, [keys[target]!, COACH_BOX]) }, ++ts));
          if (res.status === 500) failures.push(`seed=${SEED + 2} i=${i}: coach send 500`);
        } else if (op === 4) {
          const target = pick(r, users);
          const id = pick(r, ["plan-0000000000000001", rand(18)]);
          await call(handleCoachPlanPut, await coachReq("/v1/coach-app/plan-put", { client: target, id, kind: pick(r, ["diet", "routine"]), box: box(COACH_BOX, [keys[target]!]) }, ++ts));
        } else if (op === 5) {
          const res = await call(handleChatPlans, await asUser(u, {}));
          const mine = (res.data.plans as { box: { keys: { to: string }[] } }[] | undefined) ?? [];
          for (const p of mine) {
            if (p.box?.keys && !p.box.keys.some((k) => k.to === keys[u])) failures.push(`seed=${SEED + 2} i=${i}: ${u} received a plan box not encrypted for them (plan id shared across clients)`);
          }
        } else {
          const res = await call(handleAiReport, await asUser(u, { reason: pick(r, ["wrong_food", "other", "x"]), note: "\u0000".repeat(int(r, 0, 600)) + "é".repeat(int(r, 0, 520)), items: [{ name: "a", grams: pick(r, [1, -1, 1e9, NaN]), kcal: 5 }] }));
          if (res.status === 500) failures.push(`seed=${SEED + 2} i=${i}: report 500`);
        }
      }
    }
    expect([...new Set(failures)].slice(0, 20)).toEqual([]);
  }, 900_000);
});
