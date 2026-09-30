/** POST /v1/webhooks/revenuecat: auth, validation, cache invalidation, idempotency, logs, pruning. */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import worker from "../src/index";
import type { Env } from "../src/env";
import { cleanup } from "../src/lib/usage";
import { handleAnalyzePhoto } from "../src/routes/analyze";
import { WEBHOOK_MAX_BODY_BYTES } from "../src/routes/webhooks";
import { auth, DAY_MS, fakeClaude, makeEnv, NOW, photoRequest, seedRcUser, subscriber } from "./helpers/setup";

const SECRET = "whsec-test-0123456789abcdef";
const ctx = { waitUntil: () => undefined, passThroughOnException: () => undefined } as unknown as ExecutionContext;

let logs: unknown[] = [];
beforeEach(() => {
  logs = [];
  for (const level of ["log", "error", "warn"] as const) {
    vi.spyOn(console, level).mockImplementation((...args: unknown[]) => {
      logs.push(args);
    });
  }
});
afterEach(() => vi.restoreAllMocks());

async function post(env: Env, body: unknown, authorization: string | null = `Bearer ${SECRET}`, raw?: string) {
  const request = new Request("https://worker.test/v1/webhooks/revenuecat", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(authorization === null ? {} : { Authorization: authorization }) },
    body: raw ?? JSON.stringify(body),
  });
  const res = await worker.fetch(request as Parameters<typeof worker.fetch>[0], env, ctx);
  return { status: res.status, json: (await res.json()) as Record<string, unknown> };
}

function event(overrides: Record<string, unknown> = {}) {
  return {
    api_version: "1.0",
    event: {
      id: "EVT-0001",
      type: "CANCELLATION",
      app_user_id: "cf_device_a",
      original_app_user_id: "$RCAnonymousID:orig",
      aliases: ["cf_device_a", "cf_device_b"],
      cancel_reason: "CUSTOMER_SUPPORT",
      product_id: "comefeliz_fotos_100",
      transaction_id: "TXN-SECRET-1",
      ...overrides,
    },
  };
}

function cached(d1: ReturnType<typeof makeEnv>["d1"]): string[] {
  return d1.query("SELECT app_user_id FROM entitlement_cache ORDER BY app_user_id").map((r) => r.app_user_id as string);
}

describe("POST /v1/webhooks/revenuecat", () => {
  it("503 not_configured without REVENUECAT_WEBHOOK_SECRET", async () => {
    const { env } = makeEnv();
    const res = await post(env, event());
    expect(res.status).toBe(503);
    expect(res.json).toMatchObject({ error: "not_configured" });
  });

  it.each([
    ["missing", null],
    ["wrong secret", "Bearer nope"],
    ["secret without Bearer", SECRET],
    ["empty bearer", "Bearer "],
    ["longer secret", `Bearer ${SECRET}x`],
  ])("401 unauthorized: %s", async (_name, header) => {
    const { d1, env } = makeEnv({ REVENUECAT_WEBHOOK_SECRET: SECRET });
    await seedRcUser(d1, { id: "cf_device_a" });
    const res = await post(env, event(), header);
    expect(res.status).toBe(401);
    expect(cached(d1)).toEqual(["cf_device_a"]); // nothing invalidated
  });

  it("400 for a body that is not an event; 413 above the size limit", async () => {
    const { env } = makeEnv({ REVENUECAT_WEBHOOK_SECRET: SECRET });
    expect((await post(env, {}, undefined)).status).toBe(400);
    expect((await post(env, { event: { type: "TEST" } })).status).toBe(400);
    expect((await post(env, null, undefined, "{not json")).status).toBe(400);
    const big = JSON.stringify(event({ padding: "x".repeat(WEBHOOK_MAX_BODY_BYTES) }));
    expect((await post(env, null, undefined, big)).status).toBe(413);
  });

  it("drops the cached lookups of every id in the event (app user id, original, aliases, transfers)", async () => {
    const { d1, env } = makeEnv({ REVENUECAT_WEBHOOK_SECRET: SECRET });
    await seedRcUser(d1, { id: "cf_device_a", canonical: "$RCAnonymousID:orig" });
    await seedRcUser(d1, { id: "cf_device_b", canonical: "$RCAnonymousID:orig" });
    await seedRcUser(d1, { id: "cf_other_alias", canonical: "$RCAnonymousID:orig" }); // same canonical id
    await seedRcUser(d1, { id: "cf_transfer_from" });
    await seedRcUser(d1, { id: "cf_transfer_to" });
    await seedRcUser(d1, { id: "cf_unrelated" });

    const res = await post(env, event());
    expect(res).toEqual({ status: 200, json: { ok: true, duplicate: false } });
    expect(cached(d1)).toEqual(["cf_transfer_from", "cf_transfer_to", "cf_unrelated"]);

    const transfer = await post(
      env,
      event({ id: "EVT-0002", type: "TRANSFER", app_user_id: undefined, original_app_user_id: undefined, aliases: undefined, transferred_from: ["cf_transfer_from"], transferred_to: ["cf_transfer_to"] }),
    );
    expect(transfer.status).toBe(200);
    expect(cached(d1)).toEqual(["cf_unrelated"]);
    // Credits and pools are never touched by the webhook.
    expect(d1.query("SELECT COUNT(*) AS n FROM credit_pools WHERE used <> 0")).toEqual([{ n: 0 }]);
  });

  it("is idempotent by event id: a repeated delivery does nothing", async () => {
    const { d1, env } = makeEnv({ REVENUECAT_WEBHOOK_SECRET: SECRET });
    await seedRcUser(d1, { id: "cf_device_a" });
    expect((await post(env, event())).json).toEqual({ ok: true, duplicate: false });
    await seedRcUser(d1, { id: "cf_device_a" }); // cached again after the first delivery
    expect((await post(env, event())).json).toEqual({ ok: true, duplicate: true });
    expect(cached(d1)).toEqual(["cf_device_a"]);
    expect(d1.query("SELECT event_id FROM revenuecat_events")).toEqual([{ event_id: "EVT-0001" }]);
  });

  it("after a refund event the next photo reads RevenueCat again and the refunded pack stops counting", async () => {
    const { d1, env } = makeEnv({ REVENUECAT_WEBHOOK_SECRET: SECRET, PLUS_INCLUDED_PHOTOS: "0" });
    const base = { original: "u", entitlements: ["plus"] };
    let refunded = false;
    const rc = {
      calls: 0,
      fetch: (async () => {
        rc.calls++;
        const body = subscriber({ ...base, packs: [{ date: "2026-09-01T00:00:00Z", txn: "pack-r", refunded }] });
        return new Response(JSON.stringify(body), { status: 200 });
      }) as unknown as typeof fetch,
    };
    const deps = { ai: { fetch: fakeClaude().fetch }, fetchImpl: rc.fetch, now: () => NOW };
    expect((await handleAnalyzePhoto(photoRequest(await auth("u")), env, deps)).status).toBe(200);
    refunded = true;
    expect((await post(env, event({ app_user_id: "u", original_app_user_id: "u", aliases: ["u"] }))).status).toBe(200);
    const after = await handleAnalyzePhoto(photoRequest(await auth("u")), env, deps);
    expect(rc.calls).toBe(2); // the cache was dropped
    expect(after.status).toBe(402);
  });

  it("logs the event type only (no ids)", async () => {
    const { env } = makeEnv({ REVENUECAT_WEBHOOK_SECRET: SECRET });
    await post(env, event());
    const text = JSON.stringify(logs);
    expect(text).toContain("revenuecat_webhook");
    expect(text).toContain("CANCELLATION");
    for (const secret of ["cf_device_a", "RCAnonymousID", "TXN-SECRET-1", "EVT-0001", SECRET]) expect(text).not.toContain(secret);
  });

  it("the daily cleanup prunes events older than 30 days", async () => {
    const { d1, env } = makeEnv({ REVENUECAT_WEBHOOK_SECRET: SECRET });
    d1.execSql("INSERT INTO revenuecat_events (event_id, received_at) VALUES ('old', ?), ('new', ?)", NOW - 31 * DAY_MS, NOW - DAY_MS);
    await cleanup(env.DB, NOW);
    expect(d1.query("SELECT event_id FROM revenuecat_events")).toEqual([{ event_id: "new" }]);
  });
});
