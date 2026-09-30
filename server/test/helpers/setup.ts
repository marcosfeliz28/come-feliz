/** Shared fixtures for the route-level tests (real SQL on SQLite, fake Claude/RevenueCat transports). */
import type { Env } from "../../src/env";
import { drDayString } from "../../src/lib/dates";
import { signToken } from "../../src/lib/token";
import { FakeD1 } from "./d1";

export const NOW = Date.UTC(2026, 9, 1, 15, 0, 0); // 2026-10-01 11:00 in the Dominican Republic
export const DAY_MS = 24 * 3600 * 1000;
export const TODAY = drDayString(NOW);
export const TOKEN_SECRET = "test-token-secret-0123456789";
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

export function photoRequest(headers: Record<string, string>, body: unknown = VALID_BODY): Request {
  return new Request("https://worker.test/v1/analyze-photo", {
    method: "POST",
    headers: { "Content-Type": "application/json", "CF-Connecting-IP": "203.0.113.10", ...headers },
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
