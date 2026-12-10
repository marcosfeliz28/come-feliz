/**
 * «Retos y planes», phase B (docs/FASE_B.md) on real SQL: purchases read from RevenueCat create one service
 * each, refunds end them, the client activates day 1, plans pause once, the phone's events are applied once
 * in the server's order with epochs, deleting cannot be undone by an old phone, and every service carries a
 * «valid until» signed with Ed25519 that the app can check.
 */
import { beforeAll, describe, expect, it } from "vitest";
import type { Env } from "../src/env";
import { deleteAccount } from "../src/lib/accounts";
import { base64UrlToBytes, bytesToBase64Url } from "../src/lib/base64url";
import { endDate, OFFLINE_MARGIN_MS, parsePlanPurchases, productInfo, signedText, targetDay, validUntil } from "../src/lib/plans";
import {
  handlePlansActivate,
  handlePlansDelete,
  handlePlansEvents,
  handlePlansPause,
  handlePlansResume,
  handlePlansSync,
  PLANS_LIMITS,
} from "../src/routes/plans";
import { HttpError } from "../src/lib/http";
import { applyTime } from "../src/lib/planStore";
import { handleRevenueCatWebhook, WEBHOOK_PLAN_ACCOUNTS } from "../src/routes/webhooks";
import type { FakeD1 } from "./helpers/d1";
import { auth, DAY_MS, makeEnv, NOW } from "./helpers/setup";

const ACCOUNT = "acct-plans-1";
const OTHER = "acct-plans-2";
const TODAY = "2026-10-01"; // NOW is 11:00 in the Dominican Republic

let privateKey = "";
let publicKey: CryptoKey;

beforeAll(async () => {
  const pair = (await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"])) as CryptoKeyPair;
  privateKey = bytesToBase64Url(new Uint8Array(await crypto.subtle.exportKey("pkcs8", pair.privateKey)));
  publicKey = pair.publicKey;
});

type Purchase = { product: string; date: string; txn: string; refunded?: string; store?: string };

function subscriberWith(id: string, purchases: Purchase[]): unknown {
  const nonSubs: Record<string, unknown[]> = {};
  for (const p of purchases) {
    (nonSubs[p.product] ??= []).push({
      id: `rc_${p.txn}`,
      purchase_date: p.date,
      store: p.store ?? "app_store",
      is_sandbox: false,
      store_transaction_id: p.txn,
      ...(p.refunded ? { refunded_at: p.refunded } : {}),
    });
  }
  return { subscriber: { original_app_user_id: id, entitlements: {}, non_subscriptions: nonSubs } };
}

/** A RevenueCat whose answer can change between calls; `fail` makes it answer 500. */
function revenueCat(initial: Record<string, Purchase[]> = {}) {
  const state = { purchases: initial, fail: false, calls: 0 };
  const fetchImpl = (async (url: string | URL) => {
    state.calls++;
    if (state.fail) return new Response("{}", { status: 500 });
    const id = decodeURIComponent(String(url).split("/subscribers/")[1] ?? "");
    return new Response(JSON.stringify(subscriberWith(id, state.purchases[id] ?? [])), { status: 200 });
  }) as unknown as typeof fetch;
  return { state, fetchImpl };
}

function world(overrides: Partial<Env> = {}) {
  const { d1, env } = makeEnv({ PLANS_ENABLED: "true", PLANS_SIGNING_KEY: privateKey, ...overrides });
  for (const [i, id] of [ACCOUNT, OTHER].entries()) d1.execSql("INSERT INTO accounts (id, app_user_id, created_at) VALUES (?, ?, ?)", `a${i}`, id, NOW);
  const rc = revenueCat();
  return { d1, env, rc };
}

type Handler = (request: Request, env: Env, deps?: { now?: () => number; fetchImpl?: typeof fetch }) => Promise<Response>;

async function call(handler: Handler, env: Env, body: unknown, opts: { as?: string; now?: number; fetchImpl?: typeof fetch } = {}) {
  const request = new Request("https://worker.test/v1/plans/x", {
    method: "POST",
    headers: { "Content-Type": "application/json", "CF-Connecting-IP": "203.0.113.10", "cf-ray": "test-ray", ...(await auth(opts.as ?? ACCOUNT)) },
    body: JSON.stringify(body),
  });
  try {
    const res = await handler(request, env, { now: () => opts.now ?? NOW, fetchImpl: opts.fetchImpl });
    return { status: res.status, json: (await res.json()) as Record<string, any> };
  } catch (err) {
    if (err instanceof HttpError) return { status: err.status, json: { error: err.code, ...(err.extra ?? {}) } as Record<string, any> };
    throw err;
  }
}

async function verifies(service: Record<string, any>, appUserId = ACCOUNT): Promise<boolean> {
  const text = signedText({
    appUserId,
    id: service.id,
    product: service.product,
    state: service.state,
    startDate: service.startDate,
    endDate: service.endDate,
    validUntil: service.validUntil,
    epoch: service.epoch,
    serverTime: service.serverTime,
  });
  return crypto.subtle.verify({ name: "Ed25519" }, publicKey, base64UrlToBytes(service.signature)!, new TextEncoder().encode(text));
}

const guide = (txn: string, date = "2026-09-30T12:00:00Z", extra: Partial<Purchase> = {}): Purchase => ({ product: "comefeliz_reto_secado", date, txn, ...extra });
const plan8 = (txn: string, date = "2026-09-30T13:00:00Z"): Purchase => ({ product: "comefeliz_plan_8", date, txn });

async function synced(w: ReturnType<typeof world>, opts: { as?: string; now?: number } = {}) {
  const res = await call(handlePlansSync, w.env, {}, { ...opts, fetchImpl: w.rc.fetchImpl });
  expect(res.status).toBe(200);
  return res.json;
}

function eventsBody(serviceId: string, list: { id: string; target: string; done: boolean; epoch?: number }[]) {
  return { events: list.map((e) => ({ serviceId, epoch: 0, at: NOW, ...e })) };
}

const marksOf = (d1: FakeD1, serviceId: string) => d1.query("SELECT target, done FROM plan_marks WHERE service_id = ? ORDER BY target", serviceId);

describe("plans: the gate", () => {
  it("off unless PLANS_ENABLED, before touching anything", async () => {
    const w = world({ PLANS_ENABLED: "false" });
    for (const h of [handlePlansSync, handlePlansActivate, handlePlansPause, handlePlansResume, handlePlansEvents, handlePlansDelete]) {
      const res = await call(h, w.env, {}, { fetchImpl: w.rc.fetchImpl });
      expect([res.status, res.json.error]).toEqual([503, "not_enabled"]);
    }
    expect(w.rc.state.calls).toBe(0);
  });

  it("needs a session and a linked account", async () => {
    const w = world();
    const res = await call(handlePlansSync, w.env, {}, { as: "cf_not_an_account", fetchImpl: w.rc.fetchImpl });
    expect([res.status, res.json.error]).toEqual([403, "account_required"]);
    const anonymous = await handlePlansSync(new Request("https://worker.test/v1/plans/sync", { method: "POST", body: "{}" }), w.env).catch((e: HttpError) => e);
    expect((anonymous as HttpError).status).toBe(401);
  });

  it("without the signing key, 503 not_configured", async () => {
    const w = world({ PLANS_SIGNING_KEY: "" });
    const res = await call(handlePlansSync, w.env, {}, { fetchImpl: w.rc.fetchImpl });
    expect([res.status, res.json.error]).toEqual([503, "not_configured"]);
  });

  it("limits each account's requests per hour", async () => {
    const w = world();
    for (let i = 0; i < PLANS_LIMITS.sync; i++) await synced(w);
    const res = await call(handlePlansSync, w.env, {}, { fetchImpl: w.rc.fetchImpl });
    expect([res.status, res.json.error]).toEqual([429, "too_many_requests"]);
  });
});

describe("plans: purchases become services", () => {
  it("reads only challenge and plan purchases, with their transaction, date and refund", () => {
    const parsed = parsePlanPurchases(
      (subscriberWith("x", [guide("t2", "2026-09-30T12:00:00Z", { refunded: "2026-10-01T00:00:00Z" }), plan8("t1", "2026-09-29T12:00:00Z")]) as any).subscriber,
    );
    expect(parsed.map((p) => [p.key, p.product, p.kind, p.refundedAt !== null])).toEqual([
      ["app_store:t1", "plan_8", "plan", false],
      ["app_store:t2", "guide_cut", "guide", true],
    ]);
    // Other products, entries without an id or a date, and junk are left out.
    expect(parsePlanPurchases({ non_subscriptions: { comefeliz_plus: [{ store_transaction_id: "p", purchase_date: "2026-09-01T00:00:00Z" }], comefeliz_plan_4: [{ purchase_date: "2026-09-01T00:00:00Z" }, { id: "x" }, null] } })).toEqual([]);
  });

  it("the glute plan products (29 November 2026) are plans of the same length as the others", () => {
    const purchase = (product: string, txn: string): Purchase => ({ product, date: "2026-09-30T13:00:00Z", txn });
    const parsed = parsePlanPurchases(
      (subscriberWith("x", [purchase("comefeliz_plan_gluteos_4", "g4"), purchase("comefeliz_plan_gluteos_16", "g16")]) as any).subscriber,
    );
    expect(parsed.map((p) => [p.product, p.kind]).sort()).toEqual([
      ["gluteos_16", "plan"],
      ["gluteos_4", "plan"],
    ]);
    expect([4, 8, 12, 16].map((w) => productInfo(`gluteos_${w}`)?.days)).toEqual([28, 56, 84, 112]);
  });

  it("one service per purchase: a challenge «assigned» with its template, a plan «form pending»; signed", async () => {
    const w = world();
    w.rc.state.purchases[ACCOUNT] = [guide("g1"), plan8("p1")];
    const body = await synced(w);
    expect(body.purchasesChecked).toBe(true);
    expect(body.accountEpoch).toBe(0);
    const [g, p] = body.services;
    expect([g.product, g.kind, g.state, g.round, g.template]).toEqual(["guide_cut", "guide", "assigned", 1, "ejemplo-1"]);
    expect([p.product, p.kind, p.state, p.template]).toEqual(["plan_8", "plan", "form_pending", null]);
    expect(g.validUntil).toBe(NOW + OFFLINE_MARGIN_MS);
    expect(p.validUntil).toBe(NOW); // no access yet: the form is phase C
    expect(await verifies(g)).toBe(true);
    expect(await verifies(p)).toBe(true);
    // A changed field breaks the signature.
    expect(await verifies({ ...g, state: "active" })).toBe(false);
    expect(await verifies({ ...g, validUntil: g.validUntil + DAY_MS })).toBe(false);
    expect(await verifies(g, OTHER)).toBe(false);
  });

  it("syncing again, or the same transaction twice, never makes a second service; the next challenge is round 2", async () => {
    const w = world();
    w.rc.state.purchases[ACCOUNT] = [guide("g1"), guide("g1")];
    await synced(w);
    const again = await synced(w);
    expect(again.services).toHaveLength(1);
    w.rc.state.purchases[ACCOUNT] = [guide("g1"), guide("g2", "2026-10-01T12:00:00Z")];
    const two = await synced(w);
    expect(two.services.map((s: any) => s.round)).toEqual([1, 2]);
    expect(w.d1.query("SELECT COUNT(*) AS n FROM plan_purchases")[0]?.n).toBe(2);
  });

  it("a refund ends the service at the next sync; a refunded purchase creates nothing and is not a round", async () => {
    const w = world();
    w.rc.state.purchases[ACCOUNT] = [guide("g1")];
    const first = await synced(w);
    w.rc.state.purchases[ACCOUNT] = [guide("g1", undefined, { refunded: "2026-10-01T14:00:00Z" }), guide("g2", "2026-10-01T12:00:00Z", { refunded: "2026-10-01T14:00:00Z" }), guide("g3", "2026-10-01T13:00:00Z")];
    const after = await synced(w);
    expect(after.services.map((s: any) => [s.id === first.services[0].id, s.state, s.round])).toEqual([
      [true, "refunded", 1],
      [false, "assigned", 1],
    ]);
    expect(after.services[0].validUntil).toBe(NOW);
    expect(await verifies(after.services[0])).toBe(true);
  });

  it("a transaction already in another account is never moved to this one", async () => {
    const w = world();
    w.rc.state.purchases[OTHER] = [guide("shared")];
    await synced(w, { as: OTHER });
    w.rc.state.purchases[ACCOUNT] = [guide("shared")];
    const mine = await synced(w);
    expect(mine.services).toEqual([]);
    expect((await synced(w, { as: OTHER })).services).toHaveLength(1);
  });

  it("if RevenueCat fails, sync still answers with what the server has", async () => {
    const w = world();
    w.rc.state.purchases[ACCOUNT] = [guide("g1")];
    await synced(w);
    w.rc.state.fail = true;
    const body = await synced(w);
    expect(body.purchasesChecked).toBe(false);
    expect(body.services).toHaveLength(1);
  });
});

describe("plans: day 1, the end and pauses", () => {
  async function guideService(w: ReturnType<typeof world>) {
    w.rc.state.purchases[ACCOUNT] = [guide("g1")];
    return (await synced(w)).services[0];
  }

  it("day 1 is today or tomorrow; the challenge ends 28 days later (owner, 7 Dec 2026; it was 21); it can only be started once", async () => {
    const w = world();
    const s = await guideService(w);
    for (const bad of ["2026-09-20", "2026-10-09", "mañana", "2026-02-30"]) {
      expect((await call(handlePlansActivate, w.env, { serviceId: s.id, startDate: bad })).json.error).toBe("bad_start_date");
    }
    const res = await call(handlePlansActivate, w.env, { serviceId: s.id, startDate: TODAY });
    expect(res.status).toBe(200);
    expect([res.json.service.state, res.json.service.startDate, res.json.service.endDate]).toEqual(["active", TODAY, "2026-10-28"]);
    expect(await verifies(res.json.service)).toBe(true);
    const twice = await call(handlePlansActivate, w.env, { serviceId: s.id, startDate: TODAY });
    expect([twice.status, twice.json.error]).toEqual([409, "wrong_state"]);
    const foreign = await call(handlePlansActivate, w.env, { serviceId: s.id, startDate: TODAY }, { as: OTHER });
    expect([foreign.status, foreign.json.error]).toEqual([404, "not_found"]);
  });

  it("the offline validity never goes past the last day; after it the service is finished", async () => {
    const w = world();
    const s = await guideService(w);
    await call(handlePlansActivate, w.env, { serviceId: s.id, startDate: TODAY });
    const late = Date.parse("2026-10-25T15:00:00Z");
    const near = (await synced(w, { now: late })).services[0];
    expect(near.validUntil).toBe(Date.parse("2026-10-29T04:00:00Z")); // end of 28 October in Santo Domingo
    expect(validUntil("active", "2026-10-28", NOW)).toBe(NOW + OFFLINE_MARGIN_MS);
    const over = (await synced(w, { now: Date.parse("2026-10-29T12:00:00Z") })).services[0];
    expect(over.state).toBe("finished");
    expect(over.validUntil).toBe(Date.parse("2026-10-29T12:00:00Z"));
  });

  it("a plan pauses once, up to 14 days; the days paused move its last day; a challenge cannot pause", async () => {
    const w = world();
    w.rc.state.purchases[ACCOUNT] = [plan8("p1"), guide("g1")];
    const services = (await synced(w)).services;
    const p = services.find((s: any) => s.kind === "plan");
    const g = services.find((s: any) => s.kind === "guide");
    // Marcos delivers the plan (phase C); here, straight in the table.
    w.d1.execSql("UPDATE plan_services SET state = 'delivered' WHERE id = ?", p.id);
    await call(handlePlansActivate, w.env, { serviceId: p.id, startDate: TODAY });
    expect(endDate(TODAY, 56, 0)).toBe("2026-11-25");
    const paused = await call(handlePlansPause, w.env, { serviceId: p.id });
    expect(paused.json.service.state).toBe("paused");
    const resumed = await call(handlePlansResume, w.env, { serviceId: p.id }, { now: NOW + 3 * DAY_MS - 1000 });
    expect([resumed.json.service.state, resumed.json.service.endDate]).toEqual(["active", "2026-11-28"]);
    const again = await call(handlePlansPause, w.env, { serviceId: p.id });
    expect([again.status, again.json.error]).toEqual([409, "cannot_pause"]);
    await call(handlePlansActivate, w.env, { serviceId: g.id, startDate: TODAY });
    expect((await call(handlePlansPause, w.env, { serviceId: g.id })).json.error).toBe("cannot_pause");
  });

  it("a pause that reaches 14 days ends by itself at the next sync", async () => {
    const w = world();
    w.rc.state.purchases[ACCOUNT] = [plan8("p1")];
    const p = (await synced(w)).services[0];
    w.d1.execSql("UPDATE plan_services SET state = 'delivered' WHERE id = ?", p.id);
    await call(handlePlansActivate, w.env, { serviceId: p.id, startDate: TODAY });
    await call(handlePlansPause, w.env, { serviceId: p.id });
    const later = (await synced(w, { now: NOW + 15 * DAY_MS })).services[0];
    expect([later.state, later.endDate, later.pausesUsed]).toEqual(["active", "2026-12-09", 1]);
  });
});

describe("plans: progress events", () => {
  async function activeGuide(w: ReturnType<typeof world>) {
    w.rc.state.purchases[ACCOUNT] = [guide("g1")];
    const s = (await synced(w)).services[0];
    await call(handlePlansActivate, w.env, { serviceId: s.id, startDate: TODAY });
    return s.id as string;
  }

  it("knows the targets the app writes", () => {
    expect([targetDay("meal:3:lunch"), targetDay("set:21:0:3"), targetDay("day:7")]).toEqual([3, 21, 7]);
    for (const bad of ["meal:3:brunch", "set:1:0", "day:0", "day:x", "<script>", 5, null]) expect(targetDay(bad)).toBeNull();
  });

  it("each event counts once; the last in the server's order wins; a replayed old one changes nothing", async () => {
    const w = world();
    const id = await activeGuide(w);
    const r1 = await call(handlePlansEvents, w.env, eventsBody(id, [{ id: "evt-0000001", target: "day:1", done: true }, { id: "evt-0000002", target: "meal:1:breakfast", done: true }]));
    expect(r1.json.accepted).toEqual(["evt-0000001", "evt-0000002"]);
    // The same events again (the phone did not get the answer): still accepted, nothing doubled.
    await call(handlePlansEvents, w.env, eventsBody(id, [{ id: "evt-0000001", target: "day:1", done: true }]));
    expect(w.d1.query("SELECT COUNT(*) AS n FROM plan_events")[0]?.n).toBe(2);
    // Unmark, then the first event arrives late again: the unmark stays.
    await call(handlePlansEvents, w.env, eventsBody(id, [{ id: "evt-0000003", target: "day:1", done: false }]));
    await call(handlePlansEvents, w.env, eventsBody(id, [{ id: "evt-0000001", target: "day:1", done: true }]));
    expect(marksOf(w.d1, id)).toEqual([
      { target: "day:1", done: 0 },
      { target: "meal:1:breakfast", done: 1 },
    ]);
    // Another phone sees the marks at its next sync.
    const marks = (await synced(w)).services[0].marks;
    expect(marks).toEqual([
      { target: "day:1", done: false },
      { target: "meal:1:breakfast", done: true },
    ]);
  });

  it("rejects, with a reason and without changes: another account's service, an old epoch, a day out of range, a service not started, a malformed event", async () => {
    const w = world();
    const id = await activeGuide(w);
    w.rc.state.purchases[OTHER] = [guide("o1")];
    const notStarted = (await synced(w, { as: OTHER })).services[0].id;
    const res = await call(handlePlansEvents, w.env, {
      events: [
        { id: "evt-other01", serviceId: notStarted, target: "day:1", done: true, epoch: 0 },
        { id: "evt-epoch01", serviceId: id, target: "day:1", done: true, epoch: 3 },
        { id: "evt-day0029", serviceId: id, target: "day:29", done: true, epoch: 0 },
        { id: "evt-badtarg", serviceId: id, target: "rm -rf", done: true, epoch: 0 },
        { id: "evt-good001", serviceId: id, target: "set:2:1:1", done: true, epoch: 0 },
      ],
    });
    expect(res.json.accepted).toEqual(["evt-good001"]);
    expect(res.json.rejected).toEqual([
      { id: "evt-badtarg", reason: "bad_event" },
      { id: "evt-other01", reason: "not_found" },
      { id: "evt-epoch01", reason: "stale_epoch" },
      { id: "evt-day0029", reason: "bad_day" },
    ]);
    const own = await call(handlePlansEvents, w.env, { events: [{ id: "evt-notstart", serviceId: notStarted, target: "day:1", done: true, epoch: 0 }] }, { as: OTHER });
    expect(own.json.rejected).toEqual([{ id: "evt-notstart", reason: "not_markable" }]);
    expect(marksOf(w.d1, id)).toEqual([{ target: "set:2:1:1", done: 1 }]);
  });

  it("at most 200 events per request", async () => {
    const w = world();
    const id = await activeGuide(w);
    const many = Array.from({ length: 201 }, (_, i) => ({ id: `evt-${String(i).padStart(7, "0")}`, target: "day:1", done: true }));
    const res = await call(handlePlansEvents, w.env, eventsBody(id, many));
    expect([res.status, res.json.error]).toEqual([413, "too_many_events"]);
  });
});

describe("plans: deleting", () => {
  it("«delete my plan data» removes marks and events, keeps a tombstone with a higher epoch, and nothing comes back", async () => {
    const w = world();
    w.rc.state.purchases[ACCOUNT] = [guide("g1")];
    const s = (await synced(w)).services[0];
    await call(handlePlansActivate, w.env, { serviceId: s.id, startDate: TODAY });
    await call(handlePlansEvents, w.env, eventsBody(s.id, [{ id: "evt-del0001", target: "day:1", done: true }]));
    const del = await call(handlePlansDelete, w.env, { serviceId: s.id });
    expect(del.json).toEqual({ ok: true, epoch: 1 });
    expect(marksOf(w.d1, s.id)).toEqual([]);
    expect(w.d1.query("SELECT COUNT(*) AS n FROM plan_events")[0]?.n).toBe(0);
    // An old phone sends its queue with the old epoch: rejected.
    const old = await call(handlePlansEvents, w.env, eventsBody(s.id, [{ id: "evt-del0002", target: "day:2", done: true }]));
    expect(old.json.rejected).toEqual([{ id: "evt-del0002", reason: "stale_epoch" }]);
    // The purchase does not create a new service, and the tombstone says «deleted» with no access.
    const after = (await synced(w)).services;
    expect(after.map((x: any) => [x.id, x.state, x.epoch, x.startDate, x.marks])).toEqual([[s.id, "deleted", 1, null, []]]);
    expect(after[0].validUntil).toBe(NOW);
    // Deleting again is harmless.
    expect((await call(handlePlansDelete, w.env, { serviceId: s.id })).json).toEqual({ ok: true, epoch: 1 });
  });

  it("deleting the account wipes its plan data and raises the account's epoch", async () => {
    const w = world();
    w.rc.state.purchases[ACCOUNT] = [guide("g1")];
    const s = (await synced(w)).services[0];
    await call(handlePlansActivate, w.env, { serviceId: s.id, startDate: TODAY });
    await call(handlePlansEvents, w.env, eventsBody(s.id, [{ id: "evt-acc0001", target: "day:1", done: true }]));
    await deleteAccount(w.env.DB, "a0", { appUserId: ACCOUNT, now: NOW });
    expect(w.d1.query("SELECT COUNT(*) AS n FROM accounts WHERE app_user_id = ?", ACCOUNT)[0]?.n).toBe(0);
    expect(w.d1.query("SELECT state, epoch FROM plan_services WHERE id = ?", s.id)).toEqual([{ state: "deleted", epoch: 1 }]);
    expect(marksOf(w.d1, s.id)).toEqual([]);
    expect(w.d1.query("SELECT epoch FROM plan_accounts WHERE app_user_id = ?", ACCOUNT)).toEqual([{ epoch: 1 }]);
  });
});

describe("plans: a personalized plan from delivery to its end (audit point 47)", () => {
  it("delivered → day 1 tomorrow → pause → resume → finished after its (moved) last day; only from «delivered»", async () => {
    const w = world();
    w.rc.state.purchases[ACCOUNT] = [plan8("p1")];
    const p = (await synced(w)).services[0];
    // Not before Marcos delivers it.
    expect((await call(handlePlansActivate, w.env, { serviceId: p.id, startDate: TODAY })).json.error).toBe("wrong_state");
    w.d1.execSql("UPDATE plan_services SET state = 'delivered' WHERE id = ?", p.id);
    const tomorrow = "2026-10-02";
    const started = await call(handlePlansActivate, w.env, { serviceId: p.id, startDate: tomorrow });
    expect([started.json.service.state, started.json.service.startDate, started.json.service.endDate]).toEqual(["active", tomorrow, "2026-11-26"]);
    expect(await verifies(started.json.service)).toBe(true);
    const paused = await call(handlePlansPause, w.env, { serviceId: p.id }, { now: NOW + 10 * DAY_MS });
    expect([paused.json.service.state, paused.json.service.pausesUsed]).toEqual(["paused", 1]);
    const resumed = await call(handlePlansResume, w.env, { serviceId: p.id }, { now: NOW + 14 * DAY_MS });
    expect([resumed.json.service.state, resumed.json.service.endDate]).toEqual(["active", "2026-11-30"]);
    // On its last day it still runs; the day after, the server says «finished» (the chat's 7 days of grace, CHAT_GRACE_DAYS, start then).
    await applyTime(w.env.DB, ACCOUNT, Date.parse("2026-11-30T16:00:00Z"));
    expect(w.d1.query("SELECT state FROM plan_services WHERE id = ?", p.id)[0]?.state).toBe("active");
    await applyTime(w.env.DB, ACCOUNT, Date.parse("2026-12-01T16:00:00Z"));
    expect(w.d1.query("SELECT state FROM plan_services WHERE id = ?", p.id)[0]?.state).toBe("finished");
  });
});

describe("plans: the RevenueCat webhook applies purchases and refunds at once (audit point 47)", () => {
  const SECRET = "whsec-plans-0123456789abcdef";

  async function hook(w: ReturnType<typeof world>, ev: Record<string, unknown>, now = NOW) {
    const request = new Request("https://worker.test/v1/webhooks/revenuecat", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${SECRET}` },
      body: JSON.stringify({ event: { id: "EVT-1", type: "NON_RENEWING_PURCHASE", app_user_id: ACCOUNT, ...ev } }),
    });
    try {
      const res = await handleRevenueCatWebhook(request, w.env, { now: () => now, fetchImpl: w.rc.fetchImpl });
      return { status: res.status, json: (await res.json()) as Record<string, any> };
    } catch (err) {
      if (err instanceof HttpError) return { status: err.status, json: { error: err.code } as Record<string, any> };
      throw err;
    }
  }
  const servicesOf = (d1: FakeD1, id = ACCOUNT) => d1.query("SELECT product, state FROM plan_services WHERE app_user_id = ? ORDER BY created_at, id", id);

  it("a purchase gets its service and a refund ends it, without the client opening the app", async () => {
    const w = world({ REVENUECAT_WEBHOOK_SECRET: SECRET });
    w.rc.state.purchases[ACCOUNT] = [plan8("p1")];
    expect(await hook(w, { id: "EVT-buy" })).toMatchObject({ status: 200, json: { ok: true, duplicate: false } });
    expect(servicesOf(w.d1)).toEqual([{ product: "plan_8", state: "form_pending" }]);
    w.rc.state.purchases[ACCOUNT] = [{ ...plan8("p1"), refunded: "2026-10-01T15:30:00Z" }];
    expect(await hook(w, { id: "EVT-refund", type: "CANCELLATION", cancel_reason: "CUSTOMER_SUPPORT" })).toMatchObject({ status: 200 });
    expect(servicesOf(w.d1)).toEqual([{ product: "plan_8", state: "refunded" }]);
  });

  it("only linked accounts are read, at most a few per event; aliases and anonymous ids never get a purchase", async () => {
    const w = world({ REVENUECAT_WEBHOOK_SECRET: SECRET });
    w.rc.state.purchases["cf_not_an_account"] = [plan8("p9")];
    await hook(w, { id: "EVT-anon", app_user_id: "cf_not_an_account", aliases: ["$RCAnonymousID:abc"] });
    expect(w.rc.state.calls).toBe(0);
    expect(w.d1.query("SELECT COUNT(*) AS n FROM plan_services")[0]?.n).toBe(0);
    const many = Array.from({ length: 6 }, (_, i) => `acct-extra-${i}`);
    for (const [i, id] of many.entries()) w.d1.execSql("INSERT INTO accounts (id, app_user_id, created_at) VALUES (?, ?, ?)", `x${i}`, id, NOW);
    await hook(w, { id: "EVT-many", app_user_id: many[0], aliases: many });
    expect(w.rc.state.calls).toBe(WEBHOOK_PLAN_ACCOUNTS);
  });

  it("with plans off or without the RevenueCat key, RevenueCat is not called", async () => {
    for (const over of [{ PLANS_ENABLED: "false" }, { REVENUECAT_SECRET_KEY: "" }]) {
      const w = world({ REVENUECAT_WEBHOOK_SECRET: SECRET, ...over });
      w.rc.state.purchases[ACCOUNT] = [plan8("p1")];
      expect((await hook(w, { id: "EVT-off" })).status).toBe(200);
      expect(w.rc.state.calls).toBe(0);
    }
  });

  it("if RevenueCat fails: 503 so it is sent again, and the repeat (a duplicate) applies it", async () => {
    const w = world({ REVENUECAT_WEBHOOK_SECRET: SECRET });
    w.rc.state.purchases[ACCOUNT] = [plan8("p1")];
    w.rc.state.fail = true;
    expect(await hook(w, { id: "EVT-retry" })).toMatchObject({ status: 503, json: { error: "revenuecat_unavailable" } });
    expect(servicesOf(w.d1)).toEqual([]);
    w.rc.state.fail = false;
    expect(await hook(w, { id: "EVT-retry" })).toMatchObject({ status: 200, json: { duplicate: true } });
    expect(servicesOf(w.d1)).toEqual([{ product: "plan_8", state: "form_pending" }]);
    // Repeating it again changes nothing (idempotent).
    await hook(w, { id: "EVT-retry" });
    expect(servicesOf(w.d1)).toHaveLength(1);
  });
});
