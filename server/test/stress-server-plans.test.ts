/**
 * Seeded stress for «Retos y planes» (routes/plans.ts) and the coach's per-client plans (routes/chat.ts):
 * random sequences of sync / activate / pause / resume / events / delete from two accounts, plus concurrent
 * coach plan uploads. No real network (RevenueCat is a fake transport).
 */
import { beforeAll, beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import type { Env } from "../src/env";
import { base64UrlToBytes, bytesToBase64Url } from "../src/lib/base64url";
import { coachSignedText } from "../src/lib/chat";
import { HttpError } from "../src/lib/http";
import { signedText } from "../src/lib/plans";
import { handleChatPlans, handleCoachPlanPut } from "../src/routes/chat";
import { handlePlansActivate, handlePlansDelete, handlePlansEvents, handlePlansPause, handlePlansResume, handlePlansSync } from "../src/routes/plans";
import { auth, DAY_MS, makeEnv, NOW } from "./helpers/setup";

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

let privateKey = "";
let publicKey: CryptoKey;
let coachKeys: CryptoKeyPair;
let coachPublic = "";
beforeAll(async () => {
  const pair = (await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"])) as CryptoKeyPair;
  privateKey = bytesToBase64Url(new Uint8Array(await crypto.subtle.exportKey("pkcs8", pair.privateKey)));
  publicKey = pair.publicKey;
  coachKeys = (await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"])) as CryptoKeyPair;
  coachPublic = bytesToBase64Url(new Uint8Array(await crypto.subtle.exportKey("raw", coachKeys.publicKey)));
});
beforeEach(() => {
  vi.spyOn(console, "log").mockImplementation(() => undefined);
  vi.spyOn(console, "warn").mockImplementation(() => undefined);
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});
afterEach(() => vi.restoreAllMocks());

const PRODUCTS = ["comefeliz_reto_secado", "comefeliz_reto_aumento", "comefeliz_plan_4", "comefeliz_plan_8", "comefeliz_plan_16", "comefeliz_bogus"];
const USERS = ["acct-A", "acct-B"];

function rcFake(purchases: Record<string, { product: string; txn: string; refunded?: boolean }[]>, failRef: { fail: boolean }) {
  return (async (url: string | URL) => {
    if (failRef.fail) return new Response("{}", { status: 500 });
    const id = decodeURIComponent(String(url).split("/subscribers/")[1] ?? "");
    const nonSubs: Record<string, unknown[]> = {};
    for (const p of purchases[id] ?? []) {
      (nonSubs[p.product] ??= []).push({ id: `rc_${p.txn}`, purchase_date: "2026-09-30T12:00:00Z", store: "app_store", is_sandbox: false, store_transaction_id: p.txn, ...(p.refunded ? { refunded_at: "2026-10-01T10:00:00Z" } : {}) });
    }
    return new Response(JSON.stringify({ subscriber: { original_app_user_id: id, entitlements: {}, non_subscriptions: nonSubs } }), { status: 200 });
  }) as unknown as typeof fetch;
}

describe("plans: random sessions of two accounts", () => {
  it(`${ITER} sessions: no 500, signatures verify, nobody touches another account's service`, async () => {
    const r = mulberry32(SEED + 10);
    const failures: string[] = [];
    let calls = 0;
    for (let i = 0; i < ITER; i++) {
      const { d1, env } = makeEnv({ PLANS_ENABLED: "true", PLANS_SIGNING_KEY: privateKey } as Partial<Env>);
      for (const [n, u] of USERS.entries()) d1.execSql("INSERT INTO accounts (id, app_user_id, created_at) VALUES (?, ?, ?)", `a${n}`, u, NOW);
      const purchases: Record<string, { product: string; txn: string; refunded?: boolean }[]> = {};
      for (const u of USERS) purchases[u] = Array.from({ length: int(r, 0, 3) }, (_, k) => ({ product: pick(r, PRODUCTS), txn: `${u}-t${k}` }));
      const failRef = { fail: false };
      const fetchImpl = rcFake(purchases, failRef);
      let now = NOW;
      const known: Record<string, string> = {}; // serviceId -> owner
      const call = async (h: (q: Request, e: Env, d?: { now?: () => number; fetchImpl?: typeof fetch }) => Promise<Response>, as: string, body: unknown) => {
        calls++;
        const req = new Request("https://worker.test/v1/plans/x", { method: "POST", headers: { "Content-Type": "application/json", ...(await auth(as, { exp: now + DAY_MS })) }, body: JSON.stringify(body) });
        try {
          const res = await h(req, env, { now: () => now, fetchImpl });
          return { status: res.status, json: (await res.json()) as Record<string, any> };
        } catch (e) {
          if (e instanceof HttpError) return { status: e.status, json: { error: e.code } as Record<string, any> };
          failures.push(`seed=${SEED + 10} i=${i}: threw ${(e as Error).stack?.split("\n").slice(0, 3).join(" | ")}`);
          return { status: 500, json: {} as Record<string, any> };
        }
      };
      const check = async (as: string, svc: Record<string, any>) => {
        if (known[svc.id] && known[svc.id] !== as) failures.push(`seed=${SEED + 10} i=${i}: ${as} got ${known[svc.id]}'s service`);
        known[svc.id] ??= as;
        const text = signedText({ appUserId: as, id: svc.id, product: svc.product, state: svc.state, startDate: svc.startDate, endDate: svc.endDate, validUntil: svc.validUntil, epoch: svc.epoch, serverTime: svc.serverTime });
        if (!(await crypto.subtle.verify({ name: "Ed25519" }, publicKey, base64UrlToBytes(svc.signature)!, new TextEncoder().encode(text)))) failures.push(`seed=${SEED + 10} i=${i}: bad signature`);
        if (svc.startDate && svc.endDate && svc.endDate < svc.startDate) failures.push(`seed=${SEED + 10} i=${i}: endDate before startDate ${svc.startDate}..${svc.endDate}`);
        if (svc.pausesUsed > 1) failures.push(`seed=${SEED + 10} i=${i}: paused ${svc.pausesUsed} times`);
      };
      for (let s = 0; s < int(r, 2, 14); s++) {
        const as = pick(r, USERS);
        const ids = Object.keys(known);
        const sid = ids.length && r() < 0.85 ? pick(r, ids) : pick(r, ["abcdefgh", rand(12), "x"]);
        const op = int(r, 0, 8);
        if (r() < 0.1) failRef.fail = !failRef.fail;
        if (r() < 0.1 && purchases[as]!.length) purchases[as]![0]!.refunded = true;
        if (r() < 0.2) now += int(r, 1, 30) * DAY_MS;
        let res;
        if (op <= 1) {
          res = await call(handlePlansSync, as, {});
          for (const svc of (res.json.services as Record<string, any>[] | undefined) ?? []) await check(as, svc);
        } else if (op === 2) {
          const day = new Date(now - 4 * 3600_000 + pick(r, [0, DAY_MS, 2 * DAY_MS, -DAY_MS])).toISOString().slice(0, 10);
          res = await call(handlePlansActivate, as, { serviceId: sid, startDate: pick(r, [day, "2026-02-30", "", 5]) });
        } else if (op === 3) res = await call(handlePlansPause, as, { serviceId: sid });
        else if (op === 4) res = await call(handlePlansResume, as, { serviceId: sid });
        else if (op === 5) res = await call(handlePlansDelete, as, { serviceId: sid });
        else {
          const events = Array.from({ length: int(r, 0, 30) }, () => ({
            id: r() < 0.2 ? "shared-event-0001" : rand(12),
            serviceId: sid,
            target: pick(r, ["day:1", "day:21", "day:57", "day:999", "meal:3:lunch", "set:2:1:3", "day:0", "x"]),
            done: r() < 0.7,
            epoch: pick(r, [0, 0, 0, 1, 2, -1]),
            at: pick(r, [now, NaN, 1e300]),
          }));
          res = await call(handlePlansEvents, as, { events });
        }
        if (res.json.service) await check(as, res.json.service);
        if (res.status === 200 && known[sid] && known[sid] !== as && op >= 2 && op <= 5) failures.push(`seed=${SEED + 10} i=${i}: ${as} changed ${known[sid]}'s service (op ${op})`);
        if (res.status >= 500 && !(res.status === 503 && res.json.error === "not_configured")) failures.push(`seed=${SEED + 10} i=${i}: ${res.status} op ${op} ${JSON.stringify(res.json)}`);
      }
      // marks only on the owner's services
      const bad = d1.query("SELECT COUNT(*) AS n FROM plan_marks m JOIN plan_services s ON s.id = m.service_id JOIN plan_events e ON e.service_id = m.service_id AND e.seq = m.seq WHERE e.app_user_id <> s.app_user_id")[0]!.n as number;
      if (bad > 0) failures.push(`seed=${SEED + 10} i=${i}: ${bad} marks written by another account`);
    }
    console.info(`plans: ${calls} requests`);
    expect([...new Set(failures)].slice(0, 20)).toEqual([]);
  }, 900_000);

  it("an event id already used by another account is rejected (id_in_use), never answered «accepted» without saving", async () => {
    const { d1, env } = makeEnv({ PLANS_ENABLED: "true", PLANS_SIGNING_KEY: privateKey } as Partial<Env>);
    for (const [n, u] of USERS.entries()) d1.execSql("INSERT INTO accounts (id, app_user_id, created_at) VALUES (?, ?, ?)", `a${n}`, u, NOW);
    const purchases = { "acct-A": [{ product: "comefeliz_reto_secado", txn: "ta" }], "acct-B": [{ product: "comefeliz_reto_secado", txn: "tb" }] };
    const fetchImpl = rcFake(purchases, { fail: false });
    const call = async (h: typeof handlePlansSync, as: string, body: unknown) => {
      const res = await h(new Request("https://worker.test/v1/plans/x", { method: "POST", headers: { "Content-Type": "application/json", ...(await auth(as)) }, body: JSON.stringify(body) }), env, { now: () => NOW, fetchImpl });
      return (await res.json()) as Record<string, any>;
    };
    const today = "2026-10-01";
    const svc: Record<string, string> = {};
    for (const u of USERS) {
      const sync = await call(handlePlansSync, u, {});
      svc[u] = sync.services[0].id;
      await call(handlePlansActivate, u, { serviceId: svc[u], startDate: today });
    }
    const ev = (u: string) => ({ events: [{ id: "same-event-id-0001", serviceId: svc[u], target: "day:1", done: true, epoch: 0, at: NOW }] });
    expect((await call(handlePlansEvents, "acct-A", ev("acct-A"))).accepted).toEqual(["same-event-id-0001"]);
    const b = await call(handlePlansEvents, "acct-B", ev("acct-B"));
    const bMarks = d1.query("SELECT * FROM plan_marks WHERE service_id = ?", svc["acct-B"]);
    expect({ accepted: b.accepted, rejected: b.rejected, marks: bMarks.length }).toEqual({ accepted: [], rejected: [{ id: "same-event-id-0001", reason: "id_in_use" }], marks: 0 });
  });
});

describe("coach per-client plans: concurrent uploads", () => {
  async function coachReq(path: string, body: unknown, ts: number) {
    const text = JSON.stringify(body);
    const bytes = new TextEncoder().encode(text);
    const sig = new Uint8Array(await crypto.subtle.sign({ name: "Ed25519" }, coachKeys.privateKey, new TextEncoder().encode(await coachSignedText(path, ts, bytes))));
    return new Request(`https://worker.test${path}`, { method: "POST", headers: { "Content-Type": "application/json", "X-Coach-Timestamp": String(ts), "X-Coach-Signature": bytesToBase64Url(sig) }, body: text });
  }
  const box = (from: string, to: string[]) => ({ v: 1, from, eph: rand(32), nonce: rand(24), ct: rand(64), keys: to.map((t) => ({ to: t, nonce: rand(24), key: rand(48) })) });

  it(`${ITER} races: one plan id sent to two clients at once never lands in the wrong client's list`, async () => {
    const r = mulberry32(SEED + 11);
    const failures: string[] = [];
    const COACH_BOX = rand(32);
    for (let i = 0; i < ITER; i++) {
      const { d1, env } = makeEnv({ CHAT_ENABLED: "true", COACH_BOX_KEY: COACH_BOX, COACH_APP_PUBLIC_KEY: coachPublic } as Partial<Env>);
      const keys: Record<string, string> = { cf_alice: rand(32), cf_bob: rand(32) };
      for (const [n, u] of Object.keys(keys).entries()) {
        d1.execSql("INSERT INTO accounts (id, app_user_id, created_at) VALUES (?, ?, ?)", `a${n}`, u, NOW);
        d1.execSql("INSERT INTO chat_keys (app_user_id, box_public_key, updated_at) VALUES (?, ?, ?)", u, keys[u], NOW);
      }
      const id = "plan-race-" + rand(8);
      const base = NOW - 1000 + i * 0; // fresh DB per iteration, timestamps only need to grow
      const order = r() < 0.5 ? ["cf_alice", "cf_bob"] : ["cf_bob", "cf_alice"];
      const reqs = await Promise.all(order.map((u, k) => coachReq("/v1/coach-app/plan-put", { client: u, id, kind: "diet", box: box(COACH_BOX, [keys[u]!]) }, base + k)));
      const deps = { now: () => NOW, fetchImpl: (async () => new Response("{}")) as unknown as typeof fetch };
      await Promise.all(reqs.map((q) => handleCoachPlanPut(q, env, deps).catch((e) => e)));
      for (const u of Object.keys(keys)) {
        const res = await handleChatPlans(new Request("https://worker.test/v1/chat/plans", { method: "POST", headers: { "Content-Type": "application/json", ...(await auth(u)) }, body: "{}" }), env, deps);
        const plans = ((await res.json()) as { plans: { box: { keys: { to: string }[] } }[] }).plans;
        for (const p of plans) if (!p.box.keys.some((k) => k.to === keys[u])) failures.push(`seed=${SEED + 11} i=${i}: ${u} holds a plan encrypted for the other client`);
      }
    }
    expect([...new Set(failures)].slice(0, 5)).toEqual([]);
  }, 900_000);
});
