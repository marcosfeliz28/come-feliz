/**
 * L2-27: the store-review demo plan. With REVIEW_DEMO_ENABLED on, a plan bought in the store SANDBOX (RevenueCat
 * `is_sandbox`, read by the server, never sent by the phone) is «delivered» at once with template «review_demo», so the
 * reviewer does not wait 2 business days. A production purchase never gets it, with the switch on or off; retos never do.
 */
import { beforeAll, describe, expect, it } from "vitest";
import type { Env } from "../src/env";
import { reviewDemoEnabled } from "../src/env";
import { bytesToBase64Url } from "../src/lib/base64url";
import { HttpError } from "../src/lib/http";
import { REVIEW_DEMO_TEMPLATE } from "../src/lib/plans";
import { handlePlansActivate, handlePlansSync } from "../src/routes/plans";
import { auth, makeEnv, NOW } from "./helpers/setup";

const ACCOUNT = "acct-review-demo";
let privateKey = "";

beforeAll(async () => {
  const pair = (await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"])) as CryptoKeyPair;
  privateKey = bytesToBase64Url(new Uint8Array(await crypto.subtle.exportKey("pkcs8", pair.privateKey)));
});

type Purchase = { product: string; txn: string; sandbox: boolean };

function revenueCat(purchases: Purchase[]) {
  return (async () => {
    const nonSubs: Record<string, unknown[]> = {};
    for (const p of purchases) {
      (nonSubs[p.product] ??= []).push({ id: `rc_${p.txn}`, purchase_date: "2026-09-30T13:00:00Z", store: "app_store", is_sandbox: p.sandbox, store_transaction_id: p.txn });
    }
    return new Response(JSON.stringify({ subscriber: { original_app_user_id: ACCOUNT, entitlements: {}, non_subscriptions: nonSubs } }), { status: 200 });
  }) as unknown as typeof fetch;
}

function world(overrides: Partial<Env> = {}) {
  const { d1, env } = makeEnv({ PLANS_ENABLED: "true", PLANS_SIGNING_KEY: privateKey, ...overrides });
  d1.execSql("INSERT INTO accounts (id, app_user_id, created_at) VALUES (?, ?, ?)", "a0", ACCOUNT, NOW);
  return { d1, env };
}

async function call(handler: typeof handlePlansSync, env: Env, body: unknown, fetchImpl: typeof fetch) {
  const request = new Request("https://worker.test/v1/plans/x", {
    method: "POST",
    headers: { "Content-Type": "application/json", "CF-Connecting-IP": "203.0.113.10", "cf-ray": "test-ray", ...(await auth(ACCOUNT)) },
    body: JSON.stringify(body),
  });
  try {
    const res = await handler(request, env, { now: () => NOW, fetchImpl });
    return { status: res.status, json: (await res.json()) as Record<string, any> };
  } catch (err) {
    if (err instanceof HttpError) return { status: err.status, json: { error: err.code } as Record<string, any> };
    throw err;
  }
}

async function servicesAfterSync(env: Env, purchases: Purchase[]) {
  const res = await call(handlePlansSync, env, {}, revenueCat(purchases));
  expect(res.status).toBe(200);
  return res.json.services as Record<string, any>[];
}

describe("store-review demo plan (L2-27)", () => {
  it("the switch is off unless REVIEW_DEMO_ENABLED is true", () => {
    expect(reviewDemoEnabled({})).toBe(false);
    expect(reviewDemoEnabled({ REVIEW_DEMO_ENABLED: "false" })).toBe(false);
    expect(reviewDemoEnabled({ REVIEW_DEMO_ENABLED: "true" })).toBe(true);
  });

  it("switch on + sandbox plan: delivered at once, marked review_demo, no form asked", async () => {
    const { env } = world({ REVIEW_DEMO_ENABLED: "true" });
    const [s] = await servicesAfterSync(env, [{ product: "comefeliz_plan_4", txn: "sb-1", sandbox: true }]);
    expect(s).toMatchObject({ product: "plan_4", kind: "plan", state: "delivered", template: REVIEW_DEMO_TEMPLATE, renewal: false, dueFrom: null });
    // The reviewer can start it like any delivered plan.
    const started = await call(handlePlansActivate, env, { serviceId: s!.id, startDate: "2026-10-01" }, revenueCat([]));
    expect(started.status).toBe(200);
    expect(started.json.service).toMatchObject({ state: "active", template: REVIEW_DEMO_TEMPLATE });
  });

  it("a PRODUCTION purchase never gets the demo, even with the switch on: it waits for its form as always", async () => {
    const { env } = world({ REVIEW_DEMO_ENABLED: "true" });
    const [s] = await servicesAfterSync(env, [{ product: "comefeliz_plan_4", txn: "prod-1", sandbox: false }]);
    expect(s).toMatchObject({ state: "form_pending", template: null });
  });

  it("switch off: a sandbox plan is treated like any other (form pending)", async () => {
    const { env } = world();
    const [s] = await servicesAfterSync(env, [{ product: "comefeliz_dieta_4", txn: "sb-2", sandbox: true }]);
    expect(s).toMatchObject({ state: "form_pending", template: null });
  });

  it("retos are unchanged (assigned with their own template), sandbox or not", async () => {
    const { env } = world({ REVIEW_DEMO_ENABLED: "true" });
    const [s] = await servicesAfterSync(env, [{ product: "comefeliz_reto_secado", txn: "sb-3", sandbox: true }]);
    expect(s).toMatchObject({ kind: "guide", state: "assigned" });
    expect(s!.template).not.toBe(REVIEW_DEMO_TEMPLATE);
  });

  it("a service already created keeps its state when the switch changes later (nothing is redone)", async () => {
    const w = world();
    const purchases = [{ product: "comefeliz_plan_4", txn: "sb-4", sandbox: true }];
    expect((await servicesAfterSync(w.env, purchases))[0]).toMatchObject({ state: "form_pending" });
    const on = { ...w.env, REVIEW_DEMO_ENABLED: "true" } as Env;
    expect((await servicesAfterSync(on, purchases))[0]).toMatchObject({ state: "form_pending", template: null });
  });

  it("the database holds it as delivered with the demo template (the state is what the signature covers)", async () => {
    const { d1, env } = world({ REVIEW_DEMO_ENABLED: "true" });
    await servicesAfterSync(env, [{ product: "comefeliz_plan_4", txn: "sb-5", sandbox: true }]);
    const rows = d1.query("SELECT state, template FROM plan_services WHERE app_user_id = ?", ACCOUNT) as { state: string; template: string }[];
    expect(rows).toEqual([{ state: "delivered", template: REVIEW_DEMO_TEMPLATE }]);
  });

  it("wrangler.jsonc ships the switch off", async () => {
    const { readFileSync } = await import("node:fs");
    expect(readFileSync(new URL("../wrangler.jsonc", import.meta.url), "utf8")).toMatch(/"REVIEW_DEMO_ENABLED": "false"/);
  });
});
