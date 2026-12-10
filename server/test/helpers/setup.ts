/** Shared fixtures for the route-level tests (real SQL on SQLite, fake Claude/RevenueCat transports). */
import type { Env } from "../../src/env";
import { bytesToBase64Url } from "../../src/lib/base64url";
import { drDayString } from "../../src/lib/dates";
import { appUserIdFromPublicKey, sessionMessage } from "../../src/lib/session";
import { signSessionToken, signToken } from "../../src/lib/token";
import { FakeD1 } from "./d1";

export const NOW = Date.UTC(2026, 9, 1, 15, 0, 0); // 2026-10-01 11:00 in the Dominican Republic
export const DAY_MS = 24 * 3600 * 1000;
export const TODAY = drDayString(NOW);
export const TOKEN_SECRET = "test-token-secret-0123456789-abcdefghij";
export const ADMIN_PASSWORD = "admin-pass-for-tests";

export const VALID_BODY = { image: "/9j/4AAQSkZJRgABAQAAAQABAAD/", mediaType: "image/jpeg", locale: "es" };

export const GOOD_JSON = JSON.stringify({
  items: [
    { name: "Moro de guandules", portion: "1 taza", grams: 180, calories: 320, protein: 9, carbs: 55, fat: 7, confidence: "medium" },
  ],
  notes: "",
});

export function makeEnv(overrides: Partial<Env> = {}): { d1: FakeD1; env: Env } {
  const d1 = new FakeD1();
  const env: Env = {
    DB: d1.asD1(),
    CLAUDE_MODEL: "claude-opus-5-5",
    CLAUDE_EFFORT: "medium",
    DAILY_PHOTO_LIMIT: "10",
    GLOBAL_DAILY_PHOTO_LIMIT: "300",
    ANTHROPIC_API_KEY: "sk-ant-test",
    TOKEN_SECRET,
    REVENUECAT_SECRET_KEY: "sk_rc_test",
    ADMIN_PASSWORD,
    COACH_CODES_ENABLED: "false",
    ...overrides,
  };
  return { d1, env };
}

/** Inserts an active coach code with one bound device and returns a valid token for it. */
export async function addCoach(
  d1: FakeD1,
  opts: { id?: string; deviceId?: string; expiresAt?: number } = {},
): Promise<string> {
  const id = opts.id ?? "code-1";
  const deviceId = opts.deviceId ?? "device-0001";
  const expiresAt = opts.expiresAt ?? NOW + 30 * DAY_MS;
  d1.execSql(
    `INSERT INTO codes (id, code, display_code, client_name, note, created_at, expires_at, revoked, max_devices)
     VALUES (?, ?, ?, 'Cliente', NULL, ?, ?, 0, 2)`,
    id,
    `MF${id.replace(/\W/g, "").toUpperCase().padEnd(8, "2").slice(0, 8)}`,
    `MF-${id}`,
    NOW - DAY_MS,
    expiresAt,
  );
  d1.execSql("INSERT INTO code_devices (code_id, device_id, first_seen) VALUES (?, ?, ?)", id, deviceId, NOW);
  return signToken({ cid: id, did: deviceId, tier: "coach", exp: expiresAt }, TOKEN_SECRET);
}

/**
 * `Authorization: Bearer <session token>` for `sub`, minted directly with the real signer (fixtures).
 * Valid for 30 days from NOW unless `exp` is given, so tests can move the clock around.
 */
export async function auth(sub: string, opts: { iat?: number; exp?: number } = {}): Promise<Record<string, string>> {
  const token = await signSessionToken(
    { typ: "session", sub, iat: opts.iat ?? NOW, exp: opts.exp ?? NOW + 30 * DAY_MS },
    TOKEN_SECRET,
  );
  return { Authorization: `Bearer ${token}` };
}

/** A device key like the app's (Ed25519, Web Crypto) with its app user id. */
export interface Device {
  appUserId: string;
  publicKey: string;
  sign(message: string): Promise<string>;
}

export async function newDevice(): Promise<Device> {
  const pair = (await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"])) as CryptoKeyPair;
  const raw = new Uint8Array((await crypto.subtle.exportKey("raw", pair.publicKey)) as ArrayBuffer);
  return {
    appUserId: await appUserIdFromPublicKey(raw),
    publicKey: bytesToBase64Url(raw),
    sign: async (message) =>
      bytesToBase64Url(new Uint8Array(await crypto.subtle.sign({ name: "Ed25519" }, pair.privateKey, new TextEncoder().encode(message)))),
  };
}

/** Body of POST /v1/session signed by `device` (fields can be overridden). */
export async function sessionBody(
  device: Device,
  timestamp: number = NOW,
  overrides: Record<string, unknown> = {},
): Promise<Record<string, unknown>> {
  const appUserId = (overrides.appUserId as string | undefined) ?? device.appUserId;
  return {
    appUserId,
    publicKey: device.publicKey,
    timestamp,
    signature: await device.sign(sessionMessage(appUserId, timestamp)),
    ...overrides,
  };
}

export function sessionRequest(body: unknown, headers: Record<string, string> = {}): Request {
  return new Request("https://worker.test/v1/session", {
    method: "POST",
    headers: { "Content-Type": "application/json", "CF-Connecting-IP": "203.0.113.10", "cf-ray": "test-ray", ...headers },
    body: JSON.stringify(body),
  });
}

/** POST /v1/analyze-photo. A fresh Idempotency-Key is added unless one is given (either header name). */
export function photoRequest(headers: Record<string, string>, body: unknown = VALID_BODY): Request {
  const hasKey = "Idempotency-Key" in headers || "X-Idempotency-Key" in headers;
  return new Request("https://worker.test/v1/analyze-photo", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "CF-Connecting-IP": "203.0.113.10", "cf-ray": "test-ray",
      ...(hasKey ? {} : { "Idempotency-Key": crypto.randomUUID() }),
      ...headers,
    },
    body: JSON.stringify(body),
  });
}

export function claudeMessage(
  text: string,
  stopReason = "end_turn",
  extra: Record<string, unknown> = {},
): Record<string, unknown> {
  return {
    id: "msg_test",
    type: "message",
    role: "assistant",
    model: "claude-opus-5-5",
    content: text ? [{ type: "text", text }] : [],
    stop_reason: stopReason,
    stop_sequence: null,
    stop_details: null,
    usage: { input_tokens: 1800, output_tokens: 950, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 },
    ...extra,
  };
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Fake Anthropic transport for the SDK: counts calls, waits `delayMs`, returns a canned reply. */
export function fakeClaude(
  opts: { delayMs?: number; status?: number; payload?: unknown; throwError?: Error } = {},
): { calls: { n: number }; fetch: typeof fetch } {
  const calls = { n: 0 };
  const status = opts.status ?? 200;
  const payload = opts.payload ?? claudeMessage(GOOD_JSON);
  const impl = async () => {
    calls.n++;
    await sleep(opts.delayMs ?? 20);
    if (opts.throwError) throw opts.throwError;
    return new Response(JSON.stringify(payload), {
      status,
      headers: { "content-type": "application/json", "request-id": "req_test" },
    });
  };
  return { calls, fetch: impl as unknown as typeof fetch };
}

/** Fake RevenueCat transport. `plans` maps app user id → subscriber JSON (default: no entitlements). */
export function fakeRevenueCat(plans: Record<string, unknown> = {}): { calls: string[]; fetch: typeof fetch } {
  const calls: string[] = [];
  const impl = async (url: string | URL) => {
    const id = decodeURIComponent(String(url).split("/subscribers/")[1] ?? "");
    calls.push(id);
    const body = plans[id] ?? { subscriber: { original_app_user_id: id, entitlements: {} } };
    return new Response(JSON.stringify(body), { status: 200, headers: { "content-type": "application/json" } });
  };
  return { calls, fetch: impl as unknown as typeof fetch };
}

export function plusSubscriber(original: string, expires: string | null = null): unknown {
  return {
    subscriber: {
      original_app_user_id: original,
      entitlements: {
        basic: { expires_date: expires, grace_period_expires_date: null },
        plus: { expires_date: expires, grace_period_expires_date: null },
      },
    },
  };
}

export function usageOf(d1: FakeD1, key: string, day = TODAY): number {
  const row = d1.query("SELECT count FROM usage WHERE usage_key = ? AND day = ?", key, day)[0];
  return (row?.count as number | undefined) ?? 0;
}

/**
 * Seeds a RevenueCat user straight into D1: a valid cache row (so no RevenueCat call is needed) with
 * one credit pool `test:<canonical>` (granted/used as given). Returns the session headers to send.
 */
export async function seedRcUser(
  d1: FakeD1,
  opts: {
    id?: string;
    canonical?: string;
    tier?: "free" | "basic" | "plus" | "coach";
    granted?: number;
    used?: number;
    coachUntil?: number | null;
    cacheExpiresAt?: number;
  } = {},
): Promise<Record<string, string>> {
  const id = opts.id ?? "user-1";
  const canonical = opts.canonical ?? id;
  const granted = opts.granted ?? 1000;
  const pool = { key: `test:${canonical}`, product: "comefeliz_plus", granted, purchasedAt: NOW - 30 * DAY_MS };
  d1.execSql(
    `INSERT INTO entitlement_cache (app_user_id, tier, canonical_id, pools, coach_until, checked_at, expires_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    id,
    opts.tier ?? "plus",
    canonical,
    JSON.stringify([pool]),
    opts.coachUntil ?? null,
    NOW,
    opts.cacheExpiresAt ?? NOW + 3600_000,
  );
  d1.execSql(
    `INSERT INTO credit_pools (pool_key, product_id, granted, used, purchased_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(pool_key) DO NOTHING`,
    pool.key,
    pool.product,
    granted,
    opts.used ?? 0,
    pool.purchasedAt,
    NOW,
  );
  return auth(id);
}

/** One pool row, or null. */
export function poolOf(d1: FakeD1, poolKey: string): { granted: number; used: number } | null {
  const row = d1.query("SELECT granted, used FROM credit_pools WHERE pool_key = ?", poolKey)[0];
  return row ? { granted: row.granted as number, used: row.used as number } : null;
}

/** All pools, oldest first. */
export function allPools(d1: FakeD1): Array<{ pool_key: string; product_id: string; granted: number; used: number }> {
  return d1.query("SELECT pool_key, product_id, granted, used FROM credit_pools ORDER BY purchased_at, pool_key") as Array<{
    pool_key: string;
    product_id: string;
    granted: number;
    used: number;
  }>;
}

export interface FakePurchase {
  date: string;
  /** store_transaction_id (default: derived from the date). */
  txn?: string;
  store?: string;
  refunded?: boolean;
  sandbox?: boolean;
}

/** A RevenueCat v1 subscriber with optional entitlements and non_subscriptions purchases. */
export function subscriber(opts: {
  original: string;
  entitlements?: string[];
  plus?: FakePurchase[];
  coach?: FakePurchase[];
  packs?: FakePurchase[];
  coachMonths?: FakePurchase[];
}): unknown {
  const purchase = (p: FakePurchase, i: number) => ({
    id: `rcid_${i}_${Date.parse(p.date)}`,
    purchase_date: p.date,
    store: p.store ?? "app_store",
    is_sandbox: p.sandbox ?? false,
    store_transaction_id: p.txn ?? `txn${Date.parse(p.date)}`,
    ...(p.refunded ? { refunded_at: p.date } : {}),
  });
  const entitlements: Record<string, unknown> = {};
  for (const e of opts.entitlements ?? []) entitlements[e] = { expires_date: null, grace_period_expires_date: null };
  const nonSubs: Record<string, unknown> = {};
  if (opts.plus) nonSubs.comefeliz_plus = opts.plus.map(purchase);
  if (opts.coach) nonSubs.comefeliz_coach = opts.coach.map(purchase);
  if (opts.packs) nonSubs.comefeliz_fotos_100 = opts.packs.map(purchase);
  if (opts.coachMonths) nonSubs.comefeliz_coach_1m = opts.coachMonths.map(purchase);
  return { subscriber: { original_app_user_id: opts.original, entitlements, non_subscriptions: nonSubs } };
}

/** A bought personalized plan for `appUserId` (what the chat checks): its purchase and its service. */
export function seedPlan(d1: FakeD1, appUserId: string, state = "form_pending", opts: { refunded?: boolean; kind?: "plan" | "guide"; updatedAt?: number } = {}): void {
  const key = `test:${appUserId}:${state}:${opts.kind ?? "plan"}`;
  d1.execSql(
    "INSERT INTO plan_purchases (purchase_key, app_user_id, product, store, sandbox, purchased_at, refunded_at, created_at) VALUES (?, ?, 'plan_4', 'test', 1, ?, ?, ?)",
    key,
    appUserId,
    NOW,
    opts.refunded ? NOW : null,
    NOW,
  );
  d1.execSql(
    "INSERT INTO plan_services (id, app_user_id, purchase_key, product, kind, state, created_at, updated_at) VALUES (?, ?, ?, 'plan_4', ?, ?, ?, ?)",
    `svc-${key}`.slice(0, 60),
    appUserId,
    key,
    opts.kind ?? "plan",
    state,
    NOW,
    opts.updatedAt ?? NOW,
  );
}
