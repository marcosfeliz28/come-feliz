/**
 * The services catalogue of 7 December 2026 (src/lib/serviceCatalog.ts) on real SQL, with synthetic data only: the 10 SKUs,
 * restoring twice, a second account, refunds, overlapping purchases, the photo quota, renewals, never two plans at once,
 * the weekly limit on new plans, migration 0023 (only adds) and deleting a free phone's data without any purchase.
 */
import { beforeAll, describe, expect, it } from "vitest";
import type { Env } from "../src/env";
import { creditConfig } from "../src/env";
import { bytesToBase64Url } from "../src/lib/base64url";
import { coachSignedText } from "../src/lib/chat";
import { computeAccess, creditSource, poolBalance, poolBalanceBySource, upsertPools } from "../src/lib/credits";
import { HttpError } from "../src/lib/http";
import { DEFAULT_WEEKLY_PLAN_LIMIT, weekBounds } from "../src/lib/planCapacity";
import { PLAN_PRODUCTS, productInfo } from "../src/lib/plans";
import { parseSubscriber } from "../src/lib/revenuecat";
import { handleDeviceDataDelete } from "../src/routes/account";
import { handleCoachIntake, handleCoachPlanLimit, handleCoachServices, handleCoachServiceStatus } from "../src/routes/intake";
import { handlePlansActivate, handlePlansCapacity, handlePlansDelete, handlePlansReleaseHold, handlePlansSync } from "../src/routes/plans";
import { PLAN_SKUS } from "../../src/lib/serviceCatalog";
import { FakeD1 } from "./helpers/d1";
import { auth, makeEnv, NOW } from "./helpers/setup";

const A = "cf_cobro_account_a";
const B = "cf_cobro_account_b";
const FREE = "cf_cobro_free_phone";
const rand = (n: number) => bytesToBase64Url(crypto.getRandomValues(new Uint8Array(n)));

let privateKey = "";
let coachKeys: CryptoKeyPair;
let coachPublic = "";
beforeAll(async () => {
  const pair = (await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"])) as CryptoKeyPair;
  privateKey = bytesToBase64Url(new Uint8Array(await crypto.subtle.exportKey("pkcs8", pair.privateKey)));
  coachKeys = (await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"])) as CryptoKeyPair;
  coachPublic = bytesToBase64Url(new Uint8Array(await crypto.subtle.exportKey("raw", coachKeys.publicKey)));
});

type Purchase = { product: string; date: string; txn: string; refunded?: string; sandbox?: boolean };

function subscriberWith(id: string, purchases: Purchase[], entitlements: Record<string, unknown> = {}): Record<string, unknown> {
  const nonSubs: Record<string, unknown[]> = {};
  for (const p of purchases) {
    (nonSubs[p.product] ??= []).push({
      id: `rc_${p.txn}`,
      purchase_date: p.date,
      store: "app_store",
      is_sandbox: p.sandbox === true,
      store_transaction_id: p.txn,
      ...(p.refunded ? { refunded_at: p.refunded } : {}),
    });
  }
  return { subscriber: { original_app_user_id: id, entitlements, non_subscriptions: nonSubs } };
}

function revenueCat(purchases: Record<string, Purchase[]> = {}) {
  const state = { purchases, calls: 0 };
  const fetchImpl = (async (url: string | URL) => {
    state.calls++;
    const id = decodeURIComponent(String(url).split("/subscribers/")[1] ?? "");
    return new Response(JSON.stringify(subscriberWith(id, state.purchases[id] ?? [])), { status: 200 });
  }) as unknown as typeof fetch;
  return { state, fetchImpl };
}

function world() {
  const { d1, env } = makeEnv({
    PLANS_ENABLED: "true",
    PLANS_SIGNING_KEY: privateKey,
    CHAT_ENABLED: "true",
    COACH_BOX_KEY: rand(32),
    COACH_APP_PUBLIC_KEY: coachPublic,
  });
  d1.execSql("INSERT INTO accounts (id, app_user_id, created_at) VALUES (?, ?, ?)", "acct-a", A, NOW);
  d1.execSql("INSERT INTO accounts (id, app_user_id, created_at) VALUES (?, ?, ?)", "acct-b", B, NOW);
  return { d1, env, rc: revenueCat() };
}

type Handler = (request: Request, env: Env, deps?: { now?: () => number; fetchImpl?: typeof fetch }) => Promise<Response>;
type Answer = { status: number; json: Record<string, any> };

async function settle(run: () => Promise<Response>): Promise<Answer> {
  try {
    const res = await run();
    return { status: res.status, json: (await res.json()) as Record<string, any> };
  } catch (err) {
    if (err instanceof HttpError) return { status: err.status, json: { error: err.code, message: err.message, ...(err.extra ?? {}) } };
    throw err;
  }
}

async function asApp(handler: Handler, env: Env, body: unknown, opts: { as?: string; now?: number; fetchImpl?: typeof fetch } = {}): Promise<Answer> {
  const request = new Request("https://worker.test/v1/x", {
    method: "POST",
    headers: { "Content-Type": "application/json", "CF-Connecting-IP": "203.0.113.20", "cf-ray": "test-ray", ...(await auth(opts.as ?? A)) },
    body: JSON.stringify(body),
  });
  return settle(() => handler(request, env, { now: () => opts.now ?? NOW, fetchImpl: opts.fetchImpl }));
}

let clock = NOW;
async function asCoach(handler: Handler, path: string, env: Env, body: unknown): Promise<Answer> {
  const ts = ++clock;
  const text = JSON.stringify(body);
  const sig = new Uint8Array(
    await crypto.subtle.sign({ name: "Ed25519" }, coachKeys.privateKey, new TextEncoder().encode(await coachSignedText(path, ts, new TextEncoder().encode(text)))),
  );
  const request = new Request(`https://worker.test${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Coach-Timestamp": String(ts), "X-Coach-Signature": bytesToBase64Url(sig) },
    body: text,
  });
  const noPush = (async () => new Response("{}", { status: 200 })) as unknown as typeof fetch;
  return settle(() => handler(request, env, { now: () => NOW, fetchImpl: noPush }));
}

const sync = (w: ReturnType<typeof world>, as = A) => asApp(handlePlansSync, w.env, {}, { as, fetchImpl: w.rc.fetchImpl });
const servicesOf = (d1: FakeD1, user: string) => d1.query("SELECT * FROM plan_services WHERE app_user_id = ? ORDER BY created_at, id", user) as Record<string, any>[];
const CONFIG = creditConfig({} as Env);

describe("the catalogue on the server", () => {
  it("the server sells exactly the 10 SKUs (plus the two retired 16-week ids, read-only)", () => {
    const sold = Object.keys(PLAN_PRODUCTS).filter((id) => !id.endsWith("_16"));
    expect(sold).toEqual([...PLAN_SKUS]);
    expect(PLAN_SKUS).toHaveLength(10);
    expect(productInfo("rutina_4")).toEqual({ kind: "plan", days: 28, line: "solo-rutina" });
    expect(productInfo("dieta_4")).toEqual({ kind: "plan", days: 28, line: "solo-dieta" });
    expect(productInfo("gluteos_12")).toEqual({ kind: "plan", days: 84, line: "gluteos" });
    expect(productInfo("guide_cut")).toEqual({ kind: "guide", days: 28, line: "reto" });
    // A 16-week service a tester already has keeps working until it ends.
    expect(productInfo("plan_16")).toEqual({ kind: "plan", days: 112, line: "plan" });
  });
});

describe("photo credits", () => {
  const info = (purchases: Purchase[], entitlements: Record<string, unknown> = {}) => parseSubscriber(subscriberWith(A, purchases, entitlements), NOW);

  it("Macros Avanzada and the Versión completa give ONE pool of 10 per account; plans give none; packs give 30 (old 100-packs keep 100)", () => {
    const i = info([
      { product: "comefeliz_completa", date: "2026-09-02T00:00:00Z", txn: "c1" },
      { product: "comefeliz_macros_avanzada", date: "2026-09-01T00:00:00Z", txn: "m1" },
      { product: "comefeliz_plan_8", date: "2026-09-03T00:00:00Z", txn: "p1" },
      { product: "comefeliz_reto_secado", date: "2026-09-03T00:00:00Z", txn: "r1" },
      { product: "comefeliz_fotos_30", date: "2026-09-04T00:00:00Z", txn: "f30" },
      { product: "comefeliz_fotos_100", date: "2026-08-04T00:00:00Z", txn: "f100" },
    ]);
    const access = computeAccess(i.tier, i.purchases, CONFIG, NOW, "entitlement:x");
    expect(access.pools.map((p) => [p.key, p.product, p.granted])).toEqual([
      ["app_store:m1", "comefeliz_macros_avanzada", 10],
      ["app_store:f100", "comefeliz_fotos_100", 100],
      ["app_store:f30", "comefeliz_fotos_30", 30],
    ]);
  });

  it("L2-10: what is left is split by origin (Macros Avanzada, packs, retired), and the parts add up to the total", async () => {
    const { d1 } = world();
    const i = info([
      { product: "comefeliz_macros_avanzada", date: "2026-09-01T00:00:00Z", txn: "m1" },
      { product: "comefeliz_fotos_30", date: "2026-09-04T00:00:00Z", txn: "f30" },
      { product: "comefeliz_fotos_100", date: "2026-08-04T00:00:00Z", txn: "f100" },
    ]);
    const pools = computeAccess(i.tier, i.purchases, CONFIG, NOW, "e").pools;
    await upsertPools(d1 as unknown as D1Database, pools, NOW);
    d1.execSql("UPDATE credit_pools SET used = 4 WHERE pool_key = 'app_store:m1'");
    d1.execSql("UPDATE credit_pools SET used = 100 WHERE pool_key = 'app_store:f100'");
    const split = await poolBalanceBySource(d1 as unknown as D1Database, pools);
    expect(split.bySource).toEqual({ macros: 6, pack: 30, legacy: 0 });
    expect(split.bySource.macros + split.bySource.pack + split.bySource.legacy).toBe(split.remaining);
    expect(await poolBalance(d1 as unknown as D1Database, pools)).toEqual({ granted: 140, used: 104, remaining: 36 });
    expect(["comefeliz_completa", "comefeliz_plus", "comefeliz_coach_1m", "entitlement"].map(creditSource)).toEqual(["macros", "legacy", "legacy", "legacy"]);
  });

  it("a refunded tool gives no photos; a retired Plus keeps its included photos", () => {
    const refunded = info([{ product: "comefeliz_macros_avanzada", date: "2026-09-01T00:00:00Z", txn: "m1", refunded: "2026-09-05T00:00:00Z" }]);
    expect(computeAccess(refunded.tier, refunded.purchases, CONFIG, NOW, "e").pools).toEqual([]);
    const plus = info([{ product: "comefeliz_plus", date: "2026-09-01T00:00:00Z", txn: "plus1" }], { plus: { expires_date: null } });
    expect(computeAccess(plus.tier, plus.purchases, CONFIG, NOW, "e").pools.map((p) => p.granted)).toEqual([150]);
  });

  it("restoring (twice, or on another id) never refills the quota nor duplicates credits", async () => {
    const { d1 } = world();
    const i = info([{ product: "comefeliz_macros_avanzada", date: "2026-09-01T00:00:00Z", txn: "m1" }, { product: "comefeliz_fotos_30", date: "2026-09-02T00:00:00Z", txn: "f1" }]);
    const pools = computeAccess(i.tier, i.purchases, CONFIG, NOW, "e").pools;
    await upsertPools(d1 as unknown as D1Database, pools, NOW);
    d1.execSql("UPDATE credit_pools SET used = granted WHERE pool_key = 'app_store:m1'");
    d1.execSql("UPDATE credit_pools SET used = 12 WHERE pool_key = 'app_store:f1'");
    for (let n = 0; n < 2; n++) {
      const again = parseSubscriber(subscriberWith("cf_restored_elsewhere", [
        { product: "comefeliz_macros_avanzada", date: "2026-09-01T00:00:00Z", txn: "m1" },
        { product: "comefeliz_fotos_30", date: "2026-09-02T00:00:00Z", txn: "f1" },
      ]), NOW);
      await upsertPools(d1 as unknown as D1Database, computeAccess(again.tier, again.purchases, CONFIG, NOW, "e").pools, NOW + n);
    }
    expect(await poolBalance(d1 as unknown as D1Database, pools)).toEqual({ granted: 40, used: 22, remaining: 18 });
    expect(d1.query("SELECT COUNT(*) AS n FROM credit_pools")[0]?.n).toBe(2);
  });
});

describe("services: restore, second account, refund", () => {
  it("syncing (restoring) twice gives one service per purchase and records each tool purchase once", async () => {
    const w = world();
    w.rc.state.purchases[A] = [
      { product: "comefeliz_plan_4", date: "2026-09-30T12:00:00Z", txn: "p1" },
      { product: "comefeliz_reto_aumento", date: "2026-09-30T12:00:00Z", txn: "r1" },
      { product: "comefeliz_macros_avanzada", date: "2026-09-29T12:00:00Z", txn: "m1" },
    ];
    expect((await sync(w)).status).toBe(200);
    expect((await sync(w)).status).toBe(200);
    // Both services are created in the same sync (same instant, random ids): compared sorted.
    expect(servicesOf(w.d1, A).map((s) => [s.product, s.kind, s.state]).sort()).toEqual([
      ["guide_bulk", "guide", "assigned"],
      ["plan_4", "plan", "form_pending"],
    ]);
    expect(w.d1.query("SELECT purchase_key, product FROM tool_purchases")).toEqual([{ purchase_key: "app_store:m1", product: "comefeliz_macros_avanzada" }]);
  });

  it("a second account that lists the same transaction never sees the purchase", async () => {
    const w = world();
    const same = [{ product: "comefeliz_plan_gluteos_8", date: "2026-09-30T12:00:00Z", txn: "g1" }, { product: "comefeliz_completa", date: "2026-09-30T12:00:00Z", txn: "c1" }];
    w.rc.state.purchases[A] = same;
    w.rc.state.purchases[B] = same;
    await sync(w, A);
    const other = await sync(w, B);
    expect(other.json.services).toEqual([]);
    expect(servicesOf(w.d1, B)).toEqual([]);
    expect(w.d1.query("SELECT app_user_id FROM tool_purchases")).toEqual([{ app_user_id: A }]);
    expect(servicesOf(w.d1, A).map((s) => s.product)).toEqual(["gluteos_8"]);
  });

  it("a refund removes access and keeps the history (purchase rows with their refund date, the service as «refunded»)", async () => {
    const w = world();
    w.rc.state.purchases[A] = [{ product: "comefeliz_reto_secado", date: "2026-09-30T12:00:00Z", txn: "r1" }, { product: "comefeliz_macros_avanzada", date: "2026-09-29T12:00:00Z", txn: "m1" }];
    await sync(w);
    w.rc.state.purchases[A] = [
      { product: "comefeliz_reto_secado", date: "2026-09-30T12:00:00Z", txn: "r1", refunded: "2026-10-01T10:00:00Z" },
      { product: "comefeliz_macros_avanzada", date: "2026-09-29T12:00:00Z", txn: "m1", refunded: "2026-10-01T10:00:00Z" },
    ];
    const after = await sync(w);
    expect(after.json.services.map((s: any) => [s.product, s.state, s.validUntil <= NOW])).toEqual([["guide_cut", "refunded", true]]);
    expect(w.d1.query("SELECT refunded_at IS NOT NULL AS r FROM plan_purchases")).toEqual([{ r: 1 }]);
    expect(w.d1.query("SELECT refunded_at IS NOT NULL AS r FROM tool_purchases")).toEqual([{ r: 1 }]);
  });
});

describe("never two plans at once, and renewals", () => {
  /** A plan delivered and running for A, with its form. */
  function runningPlan(w: ReturnType<typeof world>, product = "plan_4") {
    const id = `svc-run-${rand(6)}`;
    w.d1.execSql(
      `INSERT INTO plan_purchases (purchase_key, app_user_id, product, store, sandbox, purchased_at, refunded_at, created_at) VALUES (?, ?, ?, 'app_store', 0, ?, NULL, ?)`,
      `test:${id}`, A, product, NOW - 40 * 86_400_000, NOW,
    );
    w.d1.execSql(
      `INSERT INTO plan_services (id, app_user_id, purchase_key, product, kind, state, round, start_date, end_date, created_at, updated_at) VALUES (?, ?, ?, ?, 'plan', 'active', 1, '2026-09-20', '2026-10-17', ?, ?)`,
      id, A, `test:${id}`, product, NOW - 40 * 86_400_000, NOW,
    );
    w.d1.execSql("INSERT INTO plan_intakes (service_id, box, created_at, updated_at) VALUES (?, ?, ?, ?)", id, JSON.stringify({ v: 1, ct: "FORMA" }), NOW - 39 * 86_400_000, NOW);
    return id;
  }

  it("the Central gets the 28-day adjustments of each plan and the next one (L3-05)", async () => {
    const w = world();
    const four = runningPlan(w);
    const twelve = runningPlan(w, "plan_12");
    // 84 days from 20 September: the last day is 12 December. Today (1 October) is day 12.
    w.d1.execSql("UPDATE plan_services SET end_date = '2026-12-12' WHERE id = ?", twelve);
    const list = await asCoach(handleCoachServices, "/v1/coach-app/services", w.env, {});
    const row = (id: string) => list.json.services.find((s: any) => s.id === id);
    expect(row(four)).toMatchObject({ adjustmentDays: [], nextAdjustment: null });
    expect(row(twelve)).toMatchObject({ adjustmentDays: [28, 56], nextAdjustment: { day: 28, date: "2026-10-17" } });
  });

  it("re-buying the same line is a renewal: no new form (the Central opens the earlier one), straight to review", async () => {
    const w = world();
    const first = runningPlan(w);
    w.rc.state.purchases[A] = [{ product: "comefeliz_plan_8", date: "2026-10-01T12:00:00Z", txn: "renew1" }];
    await sync(w);
    const renewal = servicesOf(w.d1, A).find((s) => s.id !== first)!;
    expect([renewal.product, renewal.state, renewal.renewal_of]).toEqual(["plan_8", "in_review", first]);
    expect(w.d1.query("SELECT COUNT(*) AS n FROM plan_intakes")[0]?.n).toBe(1);
    const form = await asCoach(handleCoachIntake, "/v1/coach-app/intake", w.env, { serviceId: renewal.id });
    expect(form.status).toBe(200);
    expect(form.json.box).toEqual({ v: 1, ct: "FORMA" });
    const list = await asCoach(handleCoachServices, "/v1/coach-app/services", w.env, {});
    const row = list.json.services.find((s: any) => s.id === renewal.id);
    expect(row).toMatchObject({ renewalOf: first, hasIntake: true, line: "plan", concurrent: false, label: "Plan completo · 2 meses (8 semanas)" });
    // The renewal is delivered while the first runs, but only starts once the first has ended.
    w.d1.execSql("INSERT INTO coach_plans (id, app_user_id, kind, box, bytes, created_at, updated_at, service_id) VALUES ('cp1', ?, 'full', '{}', 2, ?, ?, ?)", A, NOW, NOW, renewal.id);
    expect((await asCoach(handleCoachServiceStatus, "/v1/coach-app/service-status", w.env, { serviceId: renewal.id, to: "delivered" })).status).toBe(200);
    const start = await asApp(handlePlansActivate, w.env, { serviceId: renewal.id, startDate: "2026-10-01" });
    expect([start.status, start.json.error]).toEqual([409, "plan_running"]);
  });

  it("a renewal gets the same 2-business-day countdown, starting when it was paid (the earlier form is reused)", async () => {
    const w = world();
    const first = runningPlan(w);
    w.rc.state.purchases[A] = [{ product: "comefeliz_plan_8", date: "2026-10-01T12:00:00Z", txn: "renew-due" }];
    const synced = await sync(w);
    const paidAt = Date.parse("2026-10-01T12:00:00Z");
    const renewal = servicesOf(w.d1, A).find((s) => s.id !== first)!;
    const mine = synced.json.services.find((s: any) => s.id === renewal.id);
    expect([mine.state, mine.renewal, mine.dueFrom]).toEqual(["in_review", true, paidAt]);
    // The first plan keeps its own form's arrival; it is not a renewal.
    const earlier = synced.json.services.find((s: any) => s.id === first);
    expect([earlier.renewal, earlier.dueFrom]).toEqual([false, NOW - 39 * 86_400_000]);
    const list = await asCoach(handleCoachServices, "/v1/coach-app/services", w.env, {});
    const row = list.json.services.find((s: any) => s.id === renewal.id);
    expect(row).toMatchObject({ state: "in_review", hasIntake: true, intakeAt: null, reusesForm: true, dueFrom: paidAt });
  });

  it("a renewal whose earlier form was deleted asks for the form again (never «in review» with no form)", async () => {
    const w = world();
    const first = runningPlan(w);
    w.rc.state.purchases[A] = [{ product: "comefeliz_plan_8", date: "2026-10-01T12:00:00Z", txn: "renew-del" }];
    await sync(w);
    const renewal = servicesOf(w.d1, A).find((s) => s.id !== first)!;
    expect(renewal.state).toBe("in_review");
    // The client deletes the earlier plan's data (its form goes with it).
    expect((await asApp(handlePlansDelete, w.env, { serviceId: first })).status).toBe(200);
    expect(servicesOf(w.d1, A).find((s) => s.id === renewal.id)!.state).toBe("form_pending");
    const synced = await sync(w);
    const mine = synced.json.services.find((s: any) => s.id === renewal.id);
    expect([mine.state, mine.renewal, mine.dueFrom]).toEqual(["form_pending", true, null]);
    const list = await asCoach(handleCoachServices, "/v1/coach-app/services", w.env, {});
    expect(list.json.services.find((s: any) => s.id === renewal.id)).toMatchObject({ state: "form_pending", hasIntake: false, reusesForm: false, dueFrom: null });
    // The new form arrives: the countdown starts from it.
    const arrived = NOW + 3_600_000;
    w.d1.execSql("INSERT INTO plan_intakes (service_id, box, created_at, updated_at) VALUES (?, ?, ?, ?)", renewal.id, JSON.stringify({ v: 1, ct: "NUEVO" }), arrived, arrived);
    w.d1.execSql("UPDATE plan_services SET state = 'in_review' WHERE id = ?", renewal.id);
    const again = await asCoach(handleCoachServices, "/v1/coach-app/services", w.env, {});
    expect(again.json.services.find((s: any) => s.id === renewal.id)).toMatchObject({ state: "in_review", hasIntake: true, intakeAt: arrived, reusesForm: false, dueFrom: arrived });
  });

  it("the Central applies the same rule even before the client syncs again", async () => {
    const w = world();
    const first = runningPlan(w);
    w.rc.state.purchases[A] = [{ product: "comefeliz_plan_8", date: "2026-10-01T12:00:00Z", txn: "renew-central" }];
    await sync(w);
    const renewal = servicesOf(w.d1, A).find((s) => s.id !== first)!;
    w.d1.execSql("DELETE FROM plan_intakes WHERE service_id = ?", first);
    const list = await asCoach(handleCoachServices, "/v1/coach-app/services", w.env, {});
    expect(list.json.services.find((s: any) => s.id === renewal.id)).toMatchObject({ state: "form_pending", hasIntake: false });
    // A renewal with its form still there, and plans that are not renewals, are never moved.
    expect(servicesOf(w.d1, A).find((s) => s.id === first)!.state).toBe("active");
  });

  describe("DM-03: a form more than 6 months old is asked again (no time limit on keeping it)", () => {
    const PAID = "2026-10-01T12:00:00Z";
    /** A delivered plan of A (finished or running) with its own form last sent at `formAt`, or a renewal of `renewalOf` with none. */
    function plan(w: ReturnType<typeof world>, o: { formAt?: number; renewalOf?: string; paidAt: number; state?: string }) {
      const id = `svc-dm03-${rand(6)}`;
      w.d1.execSql(
        `INSERT INTO plan_purchases (purchase_key, app_user_id, product, store, sandbox, purchased_at, refunded_at, created_at) VALUES (?, ?, 'plan_4', 'app_store', 0, ?, NULL, ?)`,
        `test:${id}`, A, o.paidAt, o.paidAt,
      );
      w.d1.execSql(
        `INSERT INTO plan_services (id, app_user_id, purchase_key, product, kind, state, round, start_date, end_date, created_at, updated_at, renewal_of) VALUES (?, ?, ?, 'plan_4', 'plan', ?, 1, '2026-01-05', '2026-02-01', ?, ?, ?)`,
        id, A, `test:${id}`, o.state ?? "finished", o.paidAt, o.paidAt, o.renewalOf ?? null,
      );
      if (o.formAt !== undefined) w.d1.execSql("INSERT INTO plan_intakes (service_id, box, created_at, updated_at) VALUES (?, ?, ?, ?)", id, JSON.stringify({ v: 1, ct: "VIEJO" }), o.formAt, o.formAt);
      return id;
    }

    it("exactly 6 months old at the purchase is still reused; one moment older asks for a new form", async () => {
      const ok = world();
      const fresh = plan(ok, { formAt: Date.parse("2026-04-01T12:00:00Z"), paidAt: Date.parse("2026-03-30T12:00:00Z") });
      ok.rc.state.purchases[A] = [{ product: "comefeliz_plan_4", date: PAID, txn: "dm03-ok" }];
      const okSync = await sync(ok);
      const okRenewal = servicesOf(ok.d1, A).find((s) => s.id !== fresh)!;
      expect([okRenewal.state, okRenewal.renewal_of]).toEqual(["in_review", fresh]);
      expect(okSync.json.services.find((s: any) => s.id === okRenewal.id)).toMatchObject({ renewal: true, formTooOld: false, dueFrom: Date.parse(PAID) });

      const w = world();
      const old = plan(w, { formAt: Date.parse("2026-04-01T11:59:59Z"), paidAt: Date.parse("2026-03-30T12:00:00Z") });
      w.rc.state.purchases[A] = [{ product: "comefeliz_plan_4", date: PAID, txn: "dm03-old" }];
      const synced = await sync(w);
      const renewal = servicesOf(w.d1, A).find((s) => s.id !== old)!;
      // Still a renewal of the same plan (it starts once that one ends), but it waits for a new form.
      expect([renewal.state, renewal.renewal_of]).toEqual(["form_pending", old]);
      expect(synced.json.services.find((s: any) => s.id === renewal.id)).toMatchObject({ state: "form_pending", renewal: true, formTooOld: true, dueFrom: null });
      const list = await asCoach(handleCoachServices, "/v1/coach-app/services", w.env, {});
      expect(list.json.services.find((s: any) => s.id === renewal.id)).toMatchObject({ state: "form_pending", hasIntake: false, reusesForm: false, dueFrom: null, formTooOld: true });
      // The Central does not open the old form for it, and the old form is kept (no time limit): it is not deleted.
      expect((await asCoach(handleCoachIntake, "/v1/coach-app/intake", w.env, { serviceId: renewal.id })).status).toBe(404);
      expect(w.d1.query("SELECT service_id FROM plan_intakes")).toEqual([{ service_id: old }]);
      // The new form arrives: the 2-business-day countdown starts from it and the note goes.
      const arrived = NOW + 3_600_000;
      w.d1.execSql("INSERT INTO plan_intakes (service_id, box, created_at, updated_at) VALUES (?, ?, ?, ?)", renewal.id, JSON.stringify({ v: 1, ct: "NUEVO" }), arrived, arrived);
      w.d1.execSql("UPDATE plan_services SET state = 'in_review' WHERE id = ?", renewal.id);
      const again = await asCoach(handleCoachServices, "/v1/coach-app/services", w.env, {});
      expect(again.json.services.find((s: any) => s.id === renewal.id)).toMatchObject({ state: "in_review", hasIntake: true, intakeAt: arrived, dueFrom: arrived, formTooOld: false });
      const resynced = await sync(w);
      expect(resynced.json.services.find((s: any) => s.id === renewal.id)).toMatchObject({ formTooOld: false, dueFrom: arrived });
    });

    it("a chain A ← B ← C: the form lives on A; B reused it in time, C (7 months after it) asks for a new one", async () => {
      const w = world();
      const a = plan(w, { formAt: Date.parse("2026-03-01T12:00:00Z"), paidAt: Date.parse("2026-03-01T10:00:00Z") });
      const b = plan(w, { renewalOf: a, paidAt: Date.parse("2026-06-01T12:00:00Z") });
      w.rc.state.purchases[A] = [{ product: "comefeliz_plan_4", date: PAID, txn: "dm03-chain" }];
      const synced = await sync(w);
      const c = servicesOf(w.d1, A).find((s) => s.id !== a && s.id !== b)!;
      expect([c.state, c.renewal_of]).toEqual(["form_pending", b]);
      expect(synced.json.services.find((s: any) => s.id === c.id)).toMatchObject({ formTooOld: true, dueFrom: null });
      // B keeps reusing A's form (it was 3 months old when B was paid).
      const form = await asCoach(handleCoachIntake, "/v1/coach-app/intake", w.env, { serviceId: b });
      expect([form.status, form.json.box]).toEqual([200, { v: 1, ct: "VIEJO" }]);
    });

    it("a renewal already «in review» is measured at its purchase, never by the clock: it is not sent back", async () => {
      const w = world();
      const first = plan(w, { formAt: Date.parse("2026-09-01T12:00:00Z"), paidAt: Date.parse("2026-09-01T10:00:00Z") });
      w.rc.state.purchases[A] = [{ product: "comefeliz_plan_4", date: PAID, txn: "dm03-keep" }];
      await sync(w);
      const renewal = servicesOf(w.d1, A).find((s) => s.id !== first)!;
      expect(renewal.state).toBe("in_review");
      // The rule reads the purchase date, never the clock: a Central listing (which re-asks missing forms) leaves it alone.
      const list = await asCoach(handleCoachServices, "/v1/coach-app/services", w.env, {});
      expect(list.json.services.find((s: any) => s.id === renewal.id)).toMatchObject({ state: "in_review", reusesForm: true, formTooOld: false });
    });
  });

  it("another line bought while a plan runs: the Central refuses to deliver it with a clear message and flags it", async () => {
    const w = world();
    runningPlan(w);
    w.rc.state.purchases[A] = [{ product: "comefeliz_plan_gluteos_4", date: "2026-10-01T12:00:00Z", txn: "g1" }];
    await sync(w);
    const second = servicesOf(w.d1, A).find((s) => s.product === "gluteos_4")!;
    expect([second.state, second.renewal_of]).toEqual(["form_pending", null]);
    w.d1.execSql("UPDATE plan_services SET state = 'in_review' WHERE id = ?", second.id);
    w.d1.execSql("INSERT INTO coach_plans (id, app_user_id, kind, box, bytes, created_at, updated_at, service_id) VALUES ('cp2', ?, 'full', '{}', 2, ?, ?, ?)", A, NOW, NOW, second.id);
    const list = await asCoach(handleCoachServices, "/v1/coach-app/services", w.env, {});
    expect(list.json.services.find((s: any) => s.id === second.id)).toMatchObject({ concurrent: true, line: "gluteos" });
    const res = await asCoach(handleCoachServiceStatus, "/v1/coach-app/service-status", w.env, { serviceId: second.id, to: "delivered" });
    expect([res.status, res.json.error]).toEqual([409, "plan_concurrent"]);
    expect(res.json.message).toContain("ya tiene otro plan en curso (Plan completo · 1 mes (4 semanas))");
    expect(w.d1.query("SELECT state FROM plan_services WHERE id = ?", second.id)[0]?.state).toBe("in_review");
  });

  it("the Central lists retos and tool purchases per client, test purchases only when asked", async () => {
    const w = world();
    w.rc.state.purchases[A] = [
      { product: "comefeliz_reto_secado", date: "2026-09-30T12:00:00Z", txn: "r1" },
      { product: "comefeliz_completa", date: "2026-09-29T12:00:00Z", txn: "c1" },
      { product: "comefeliz_fotos_30", date: "2026-09-28T12:00:00Z", txn: "f1", sandbox: true },
    ];
    await sync(w);
    const list = await asCoach(handleCoachServices, "/v1/coach-app/services", w.env, {});
    expect(list.json.clientPurchases.map((p: any) => [p.client, p.kind, p.label, p.refunded, p.test])).toEqual([
      [A, "reto", "Reto Secado · 28 días", false, false],
      [A, "tool", "Versión completa", false, false],
    ]);
    const withTest = await asCoach(handleCoachServices, "/v1/coach-app/services", w.env, { includeTest: true });
    expect(withTest.json.clientPurchases.find((p: any) => p.product === "comefeliz_fotos_30")).toMatchObject({ test: true, label: "Fotos con IA (30)" });
  });
});

describe("weekly limit on new plans", () => {
  const capacity = (w: ReturnType<typeof world>, product: string, hold: boolean, as = A, now = NOW) => asApp(handlePlansCapacity, w.env, { product, hold }, { as, now });

  function fillWeek(w: ReturnType<typeof world>, count: number, at = NOW) {
    for (let i = 0; i < count; i++) {
      w.d1.execSql(
        `INSERT INTO plan_services (id, app_user_id, purchase_key, product, kind, state, round, created_at, updated_at) VALUES (?, ?, ?, 'plan_4', 'plan', 'form_pending', 1, ?, ?)`,
        `fill-${i}-${rand(4)}`, `cf_fill_${i}`, `fill:${i}:${rand(4)}`, at, at,
      );
    }
  }

  it("10 by default; full means no slot before paying; retos are never limited; a slot held is kept for that client", async () => {
    const w = world();
    expect(DEFAULT_WEEKLY_PLAN_LIMIT).toBe(10);
    fillWeek(w, 9);
    const held = await capacity(w, "plan_4", true, A);
    expect(held.json).toMatchObject({ limit: 10, used: 9, full: false, held: true, limited: true });
    // B now finds the week full (9 plans + A's hold), and cannot pay.
    expect((await capacity(w, "gluteos_8", true, B)).json).toMatchObject({ full: true, held: false });
    // A still holds its slot.
    expect((await capacity(w, "plan_4", false, A)).json).toMatchObject({ full: false, held: true });
    // Retos: never limited.
    expect((await capacity(w, "guide_cut", true, B)).json).toMatchObject({ full: false, limited: false });
    // The hold expires after 30 minutes; and test (sandbox) purchases never count.
    expect((await capacity(w, "rutina_4", false, B, NOW + 31 * 60_000)).json).toMatchObject({ full: false, used: 9 });
  });

  it("the purchase becoming a service releases the hold; next week starts again on Monday (Dominican time)", async () => {
    const w = world();
    fillWeek(w, 9);
    await capacity(w, "plan_4", true, A);
    w.rc.state.purchases[A] = [{ product: "comefeliz_plan_4", date: "2026-10-01T15:10:00Z", txn: "p1" }];
    await sync(w);
    expect(w.d1.query("SELECT COUNT(*) AS n FROM plan_slot_holds")[0]?.n).toBe(0);
    expect((await capacity(w, "plan_4", true, B)).json).toMatchObject({ used: 10, full: true });
    const { end } = weekBounds(NOW);
    expect(new Date(end).toISOString()).toBe("2026-10-05T04:00:00.000Z"); // Monday 00:00 in Santo Domingo
    expect((await capacity(w, "plan_4", true, B, end + 1)).json).toMatchObject({ used: 0, full: false });
  });

  it("a cancelled or failed payment gives the slot back at once: the next client gets the last slot (L1-07)", async () => {
    const w = world();
    fillWeek(w, 9);
    expect((await capacity(w, "plan_4", true, A)).json).toMatchObject({ held: true, full: false });
    expect((await capacity(w, "plan_8", true, B)).json).toMatchObject({ full: true, held: false });
    const released = await asApp(handlePlansReleaseHold, w.env, {}, { as: A, now: NOW + 60_000 });
    expect(released.status).toBe(200);
    expect(released.json).toMatchObject({ released: true });
    // One minute later, not 30: B gets the last slot.
    expect((await capacity(w, "plan_8", true, B, NOW + 61_000)).json).toMatchObject({ held: true, full: false, used: 9 });
    // Idempotent: releasing again changes nothing and B keeps its hold.
    expect((await asApp(handlePlansReleaseHold, w.env, {}, { as: A, now: NOW + 62_000 })).json).toMatchObject({ released: false });
    expect(w.d1.query("SELECT app_user_id FROM plan_slot_holds").map((r: any) => r.app_user_id)).toEqual([B]);
  });

  it("nobody can release another client's hold, whatever the body says; it needs a session and an account", async () => {
    const w = world();
    fillWeek(w, 9);
    await capacity(w, "plan_4", true, A);
    // B names A in the body: ignored, B's own (empty) hold is the only one touched.
    expect((await asApp(handlePlansReleaseHold, w.env, { appUserId: A, app_user_id: A }, { as: B })).json).toMatchObject({ released: false });
    expect(w.d1.query("SELECT app_user_id FROM plan_slot_holds").map((r: any) => r.app_user_id)).toEqual([A]);
    // No session: refused, the hold stays.
    const anon = new Request("https://worker.test/v1/plans/capacity/release", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
    await expect(handlePlansReleaseHold(anon, w.env, { now: () => NOW })).rejects.toBeInstanceOf(HttpError);
    expect(w.d1.query("SELECT COUNT(*) AS n FROM plan_slot_holds")[0]?.n).toBe(1);
  });

  it("the Central reads and changes the limit (0–500)", async () => {
    const w = world();
    fillWeek(w, 3);
    expect((await asCoach(handleCoachPlanLimit, "/v1/coach-app/plan-limit", w.env, {})).json).toMatchObject({ limit: 10, usedThisWeek: 3 });
    expect((await asCoach(handleCoachPlanLimit, "/v1/coach-app/plan-limit", w.env, { limit: 3 })).json).toMatchObject({ limit: 3 });
    expect((await capacity(w, "dieta_4", true, A)).json).toMatchObject({ limit: 3, full: true });
    expect((await asCoach(handleCoachPlanLimit, "/v1/coach-app/plan-limit", w.env, { limit: -1 })).status).toBe(400);
  });
});

describe("migration 0023 only adds", () => {
  it("existing rows survive untouched, renewal_of is NULL, and the new tables exist", () => {
    const d1 = new FakeD1({ upTo: "0022_checkin_photos.sql" });
    d1.execSql(
      `INSERT INTO plan_services (id, app_user_id, purchase_key, product, kind, state, round, created_at, updated_at) VALUES ('old', 'cf_old', 'k', 'plan_16', 'plan', 'active', 1, 1, 1)`,
    );
    const before = d1.query("SELECT * FROM plan_services");
    d1.migrate("0023_services_catalog.sql");
    const after = d1.query("SELECT * FROM plan_services") as Record<string, unknown>[];
    expect(after.map(({ renewal_of, ...rest }) => [rest, renewal_of])).toEqual(before.map((r) => [r, null]));
    for (const t of ["tool_purchases", "coach_settings", "plan_slot_holds"]) expect(d1.query("SELECT name FROM sqlite_master WHERE name = ?", t)).toHaveLength(1);
    // The kind CHECK is unchanged: solo rutina / solo dieta are stored as «plan».
    expect(() => d1.execSql(`INSERT INTO plan_services (id, app_user_id, purchase_key, product, kind, state, round, created_at, updated_at) VALUES ('x', 'u', 'k2', 'rutina_4', 'solo-rutina', 'x', 1, 1, 1)`)).toThrow();
  });
});

describe("deleting a free phone's data (no account, no purchase)", () => {
  it("deletes what the server holds for the device id; a linked account is refused (it is deleted with the account)", async () => {
    const w = world();
    w.d1.execSql("INSERT INTO ai_reports (app_user_id, reason, note, result, created_at) VALUES (?, 'other', 'nota', '[]', ?)", FREE, NOW);
    w.d1.execSql("INSERT INTO ai_reports (app_user_id, reason, note, result, created_at) VALUES ('cf_someone_else', 'other', 'otra', '[]', ?)", NOW);
    w.d1.execSql(
      "INSERT INTO push_tokens (app_user_id, token, locale, is_coach, coach_until, created_at, updated_at) VALUES (?, 'ExponentPushToken[aaaaaaaaaaaaaaaaaaaaaa]', 'es', 0, NULL, 1, 1)",
      FREE,
    );
    w.d1.execSql("INSERT INTO usage (usage_key, day, count) VALUES (?, '2026-10-01', 3)", `rc:${FREE}`);
    w.d1.execSql("INSERT INTO entitlement_cache (app_user_id, tier, canonical_id, pools, coach_until, checked_at, expires_at) VALUES (?, 'free', ?, '[]', NULL, ?, ?)", FREE, FREE, NOW, NOW + 60_000);
    const res = await asApp(handleDeviceDataDelete, w.env, {}, { as: FREE });
    expect(res).toEqual({ status: 200, json: { deleted: true } });
    expect(w.d1.query("SELECT app_user_id FROM ai_reports")).toEqual([{ app_user_id: "cf_someone_else" }]);
    for (const t of ["push_tokens", "entitlement_cache"]) expect(w.d1.query(`SELECT * FROM ${t}`)).toEqual([]);
    // The daily photo counters stay (no content; 45 days): deleting them would reset the daily photo limit.
    expect(w.d1.query("SELECT count FROM usage WHERE usage_key = ?", `rc:${FREE}`)).toEqual([{ count: 3 }]);
    // Again: nothing left, still fine.
    expect((await asApp(handleDeviceDataDelete, w.env, {}, { as: FREE })).status).toBe(200);
    const linked = await asApp(handleDeviceDataDelete, w.env, {}, { as: A });
    expect([linked.status, linked.json.error]).toEqual([409, "account_linked"]);
    // Rate limited: 5 per hour per id.
    const answers = [];
    for (let i = 0; i < 4; i++) answers.push((await asApp(handleDeviceDataDelete, w.env, {}, { as: FREE })).status);
    expect(answers).toEqual([200, 200, 200, 429]);
  });
});
