/**
 * The Central's insert-only audit (migration 0024; DS-026, GPT-060, GEM-057) on real SQL: «Entregar», «No viable», who
 * attends a plan, the weekly limit and each new version leave one row each (service, client, action, before → after,
 * coach label, time), in the same transaction as the change; a refused change leaves none; rows cannot be updated, no
 * route deletes them, and they go only with the client's account deletion.
 */
import { beforeAll, describe, expect, it } from "vitest";
import type { Env } from "../src/env";
import { deleteAccount } from "../src/lib/accounts";
import { applyRefunds, reaskMissingRenewalForms } from "../src/lib/planStore";
import { bytesToBase64Url } from "../src/lib/base64url";
import { coachSignedText } from "../src/lib/chat";
import { HttpError } from "../src/lib/http";
import { handleCoachPlanPut, handleCoachPlanVersion } from "../src/routes/chat";
import { handleCoachPlanLimit, handleCoachServiceCoach, handleCoachServiceHistory, handleCoachServiceStatus } from "../src/routes/intake";
import { FakeD1 } from "./helpers/d1";
import { makeEnv, NOW } from "./helpers/setup";

const OWNER = "cf_pdf_owner";
const OTHER = "cf_pdf_other";
const rand = (n: number) => bytesToBase64Url(crypto.getRandomValues(new Uint8Array(n)));
const COACH_BOX = rand(32);
const OWNER_BOX = rand(32);
const OTHER_BOX = rand(32);
const box = (from: string, to: string[]) => ({ v: 1, from, eph: rand(32), nonce: rand(24), ct: rand(64), keys: to.map((t) => ({ to: t, nonce: rand(24), key: rand(48) })) });
const coachBox = (to = OWNER_BOX) => box(COACH_BOX, [to, COACH_BOX]);

let coachKeys: CryptoKeyPair;
let coachPublic = "";
let signingKey = "";
beforeAll(async () => {
  coachKeys = (await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"])) as CryptoKeyPair;
  coachPublic = bytesToBase64Url(new Uint8Array(await crypto.subtle.exportKey("raw", coachKeys.publicKey)));
  const plans = (await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"])) as CryptoKeyPair;
  signingKey = bytesToBase64Url(new Uint8Array(await crypto.subtle.exportKey("pkcs8", plans.privateKey)));
});

function world() {
  const { d1, env } = makeEnv({ PLANS_ENABLED: "true", CHAT_ENABLED: "true", COACH_BOX_KEY: COACH_BOX, COACH_APP_PUBLIC_KEY: coachPublic, PLANS_SIGNING_KEY: signingKey });
  d1.execSql("INSERT INTO accounts (id, app_user_id, created_at) VALUES (?, ?, ?)", "acct-pdf-owner", OWNER, NOW);
  d1.execSql("INSERT INTO accounts (id, app_user_id, created_at) VALUES (?, ?, ?)", "acct-pdf-other", OTHER, NOW);
  d1.execSql("INSERT INTO chat_keys (app_user_id, box_public_key, updated_at) VALUES (?, ?, ?)", OWNER, OWNER_BOX, NOW);
  d1.execSql("INSERT INTO chat_keys (app_user_id, box_public_key, updated_at) VALUES (?, ?, ?)", OTHER, OTHER_BOX, NOW);
  return { d1, env };
}

let serial = 0;
function addService(d1: FakeD1, owner: string, state: string, opts: { coach?: string | null; createdAt?: number } = {}): string {
  const id = `svc-${++serial}-${rand(6)}`;
  d1.execSql(
    `INSERT INTO plan_services (id, app_user_id, purchase_key, product, kind, state, round, template, created_at, updated_at, coach)
     VALUES (?, ?, ?, 'plan_4', 'plan', ?, 1, NULL, ?, ?, ?)`,
    id,
    owner,
    `test:${id}`,
    state,
    opts.createdAt ?? NOW,
    NOW,
    opts.coach ?? null,
  );
  return id;
}

type Handler = (request: Request, env: Env, deps?: { now?: () => number; fetchImpl?: typeof fetch }) => Promise<Response>;
type Answer = { status: number; json: Record<string, any> };

async function run(handler: Handler, request: Request, env: Env, deps: { now?: () => number; fetchImpl?: typeof fetch }): Promise<Answer> {
  try {
    const res = await handler(request, env, deps);
    return { status: res.status, json: (await res.json()) as Record<string, any> };
  } catch (err) {
    if (err instanceof HttpError) return { status: err.status, json: { error: err.code } };
    throw err;
  }
}

let clock = NOW;
async function asCoach(handler: Handler, path: string, env: Env, body: unknown, fetchImpl?: typeof fetch): Promise<Answer> {
  const ts = ++clock;
  const bytes = new TextEncoder().encode(JSON.stringify(body));
  const sig = new Uint8Array(await crypto.subtle.sign({ name: "Ed25519" }, coachKeys.privateKey, new TextEncoder().encode(await coachSignedText(path, ts, bytes))));
  const request = new Request(`https://worker.test${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Coach-Timestamp": String(ts), "X-Coach-Signature": bytesToBase64Url(sig) },
    body: bytes,
  });
  return run(handler, request, env, { now: () => NOW, fetchImpl });
}

const planPut = (env: Env, id: string, serviceId: string) => asCoach(handleCoachPlanPut, "/v1/coach-app/plan-put", env, { client: OWNER, id, kind: "full", box: coachBox(), serviceId });

const status = (env: Env, serviceId: string, to: string) => asCoach(handleCoachServiceStatus, "/v1/coach-app/service-status", env, { serviceId, to });
const setCoach = (env: Env, serviceId: string, coach: string) => asCoach(handleCoachServiceCoach, "/v1/coach-app/service-coach", env, { serviceId, coach });
const history = (env: Env, serviceId: string) => asCoach(handleCoachServiceHistory, "/v1/coach-app/service-history", env, { serviceId });
const rows = (d1: FakeD1) => d1.query("SELECT service_id, app_user_id, action, from_value, to_value, coach FROM central_audit ORDER BY seq");
const noFetch = (async () => new Response("{}", { status: 200 })) as unknown as typeof fetch;

describe("Central audit (migration 0024)", () => {
  it("records «Entregar» and «No viable» with before → after, the coach label and the time", async () => {
    const { d1, env } = world();
    const a = addService(d1, OWNER, "in_review", { coach: "genesis" });
    const b = addService(d1, OWNER, "in_review");
    expect((await planPut(env, `svcplan_${a}`, a)).status).toBe(200);
    expect((await asCoach(handleCoachServiceStatus, "/v1/coach-app/service-status", env, { serviceId: a, to: "delivered" }, noFetch)).status).toBe(200);
    expect((await asCoach(handleCoachServiceStatus, "/v1/coach-app/service-status", env, { serviceId: b, to: "not_viable" }, noFetch)).status).toBe(200);
    expect(rows(d1)).toEqual([
      { service_id: a, app_user_id: OWNER, action: "state", from_value: "in_review", to_value: "delivered", coach: "genesis" },
      { service_id: b, app_user_id: OWNER, action: "state", from_value: "in_review", to_value: "not_viable", coach: "marcos" },
    ]);
    expect(d1.query("SELECT created_at FROM central_audit")[0]!.created_at).toBe(NOW);
  });

  it("leaves no row when the change is refused", async () => {
    const { d1, env } = world();
    const s = addService(d1, OWNER, "form_pending");
    expect((await status(env, s, "delivered")).status).toBe(409);
    const r = addService(d1, OWNER, "in_review");
    expect((await status(env, r, "delivered")).json.error).toBe("plan_missing");
    expect((await setCoach(env, "svc-nope-000000", "genesis")).status).toBe(404);
    expect(rows(d1)).toEqual([]);
  });

  it("records who attends a plan only when it changes", async () => {
    const { d1, env } = world();
    const s = addService(d1, OWNER, "active");
    expect((await setCoach(env, s, "marcos")).status).toBe(200); // NULL is already Marcos: no change
    expect((await setCoach(env, s, "genesis")).status).toBe(200);
    expect((await setCoach(env, s, "genesis")).status).toBe(200);
    expect(rows(d1)).toEqual([{ service_id: s, app_user_id: OWNER, action: "coach", from_value: "marcos", to_value: "genesis", coach: "genesis" }]);
  });

  it("records the weekly limit (no client), from the default to each new value", async () => {
    const { d1, env } = world();
    const limit = (n?: number) => asCoach(handleCoachPlanLimit, "/v1/coach-app/plan-limit", env, n === undefined ? {} : { limit: n });
    await limit();
    await limit(12);
    await limit(12);
    const res = await limit(8);
    expect(rows(d1)).toEqual([
      { service_id: null, app_user_id: null, action: "plan_limit", from_value: null, to_value: "12", coach: null },
      { service_id: null, app_user_id: null, action: "plan_limit", from_value: "12", to_value: "8", coach: null },
    ]);
    expect(res.json.history.map((h: { from: string | null; to: string }) => [h.from, h.to])).toEqual([["12", "8"], [null, "12"]]);
  });

  it("records each new version of a delivered plan, not a retry", async () => {
    const { d1, env } = world();
    const s = addService(d1, OWNER, "in_review");
    await planPut(env, `svcplan_${s}`, s);
    await asCoach(handleCoachServiceStatus, "/v1/coach-app/service-status", env, { serviceId: s, to: "delivered" }, noFetch);
    const version = (v: number) => asCoach(handleCoachPlanVersion, "/v1/coach-app/plan-version", env, { client: OWNER, serviceId: s, version: v, box: coachBox() }, noFetch);
    expect((await version(2)).json.version).toBe(2);
    expect((await version(2)).json.replay).toBe(true);
    expect((await version(3)).json.version).toBe(3);
    expect(rows(d1).filter((r) => r.action === "plan_version").map((r) => [r.from_value, r.to_value])).toEqual([["1", "2"], ["2", "3"]]);
    // The Central's history of that plan, newest first.
    const h = await history(env, s);
    expect(h.status).toBe(200);
    expect(h.json.history.map((x: { action: string; to: string }) => [x.action, x.to])).toEqual([
      ["plan_version", "3"],
      ["plan_version", "2"],
      ["state", "delivered"],
    ]);
    expect(Object.keys(h.json.history[0]).sort()).toEqual(["action", "at", "coach", "from", "seq", "source", "to"]);
  });

  it("records a store refund (source «store») and a renewal sent back for its form (source «server»), not as the Central's", async () => {
    const { d1, env } = world();
    const refunded = addService(d1, OWNER, "active", { coach: "genesis" });
    const untouched = addService(d1, OWNER, "active");
    d1.execSql(
      "INSERT INTO plan_purchases (purchase_key, app_user_id, product, store, purchased_at, refunded_at, created_at) VALUES (?, ?, 'plan_4', 'test', ?, ?, ?)",
      `test:${refunded}`, OWNER, NOW, NOW, NOW,
    );
    await applyRefunds(env.DB, OWNER, NOW);
    await applyRefunds(env.DB, OWNER, NOW); // again: nothing new
    const renewal = addService(d1, OWNER, "in_review");
    d1.execSql("UPDATE plan_services SET renewal_of = ? WHERE id = ?", "svc-gone-000000", renewal);
    expect(await reaskMissingRenewalForms(env.DB, NOW)).toEqual([renewal]);
    expect(d1.query("SELECT service_id, from_value, to_value, coach, source FROM central_audit ORDER BY seq")).toEqual([
      { service_id: refunded, from_value: "active", to_value: "refunded", coach: "genesis", source: "store" },
      { service_id: renewal, from_value: "in_review", to_value: "form_pending", coach: "marcos", source: "server" },
    ]);
    expect(rows(d1).some((r) => r.service_id === untouched)).toBe(false);
    // The Central's own actions are «central».
    await setCoach(env, untouched, "genesis");
    expect(d1.query("SELECT source FROM central_audit WHERE service_id = ?", untouched)).toEqual([{ source: "central" }]);
  });

  it("is insert-only: an update is refused by the database", async () => {
    const { d1, env } = world();
    const s = addService(d1, OWNER, "active");
    await setCoach(env, s, "genesis");
    expect(() => d1.execSql("UPDATE central_audit SET to_value = 'marcos'")).toThrow(/insert-only/);
    expect(rows(d1)[0]!.to_value).toBe("genesis");
  });

  it("goes only with the client's account deletion; other clients' rows and the weekly limit stay", async () => {
    const { d1, env } = world();
    const mine = addService(d1, OWNER, "active");
    const theirs = addService(d1, OTHER, "active");
    await setCoach(env, mine, "genesis");
    await setCoach(env, theirs, "genesis");
    await asCoach(handleCoachPlanLimit, "/v1/coach-app/plan-limit", env, { limit: 5 });
    await deleteAccount(env.DB, "acct-pdf-owner", { appUserId: OWNER, now: NOW });
    expect(rows(d1).map((r) => [r.action, r.app_user_id])).toEqual([
      ["coach", OTHER],
      ["plan_limit", null],
    ]);
  });

  it("the migration only adds: existing rows survive and the table starts empty", () => {
    const d1 = new FakeD1({ upTo: "0023_services_catalog.sql" });
    d1.execSql(
      `INSERT INTO plan_services (id, app_user_id, purchase_key, product, kind, state, round, created_at, updated_at) VALUES ('old', 'cf_old', 'k', 'plan_4', 'plan', 'active', 1, 1, 1)`,
    );
    const before = d1.query("SELECT * FROM plan_services");
    d1.migrate("0024_central_audit.sql");
    expect(d1.query("SELECT * FROM plan_services")).toEqual(before);
    expect(d1.query("SELECT * FROM central_audit")).toEqual([]);
  });
});
