/**
 * «Retos y planes», phase C (docs/FASE_C_PLAN_PERSONALIZADO.md, «Datos y servidor») on real SQL: the client sends the
 * health form of its plan as a box the server cannot open; the form moves the service to «in_review»; the coach's
 * program lists the plans (never their content), opens a form, and delivers or refuses a plan from «in_review» only;
 * the plan's data and the account's data take the forms with them.
 */
import { beforeAll, describe, expect, it } from "vitest";
import type { Env } from "../src/env";
import { deleteAccount } from "../src/lib/accounts";
import { bytesToBase64Url } from "../src/lib/base64url";
import { coachSignedText, CHAT_LIMITS } from "../src/lib/chat";
import { HttpError } from "../src/lib/http";
import { canTransition, SERVICE_STATES } from "../../src/lib/planService";
import { handleChatPlans, handleCoachPlanPut } from "../src/routes/chat";
import { coachMayMove, handleCoachIntake, handleCoachServices, handleCoachServiceStatus, handlePlansIntake } from "../src/routes/intake";
import { handlePlansDelete, PLANS_LIMITS } from "../src/routes/plans";
import type { FakeD1 } from "./helpers/d1";
import { auth, makeEnv, NOW } from "./helpers/setup";

const OWNER = "cf_intake_owner";
const OTHER = "cf_intake_other";
const NOKEY = "cf_intake_nokey"; // a phone in no account
const OWNER_ACCOUNT = "acct-intake-owner";
const OTHER_ACCOUNT = "acct-intake-other";
const rand = (n: number) => bytesToBase64Url(crypto.getRandomValues(new Uint8Array(n)));
const COACH_BOX = rand(32);
const OWNER_BOX = rand(32);
const OTHER_BOX = rand(32);

/** A well-formed cf-box-v1 (the server never decrypts: random bytes of the right sizes are enough). */
const box = (from: string, to: string[], ct = rand(64)) => ({
  v: 1,
  from,
  eph: rand(32),
  nonce: rand(24),
  ct,
  keys: to.map((t) => ({ to: t, nonce: rand(24), key: rand(48) })),
});
/** The form as the app sends it: from the client's key, readable by the coach and by the client. */
const formBox = (ct?: string) => box(OWNER_BOX, [COACH_BOX, OWNER_BOX], ct);
/** A ciphertext the tests can search for: it must never appear in any answer of the coach's routes. */
const SECRET_CT = "SECRETOSALUDSECRETOSALUD";

let coachKeys: CryptoKeyPair;
let coachPublic = "";
beforeAll(async () => {
  coachKeys = (await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"])) as CryptoKeyPair;
  coachPublic = bytesToBase64Url(new Uint8Array(await crypto.subtle.exportKey("raw", coachKeys.publicKey)));
});

function world(overrides: Partial<Env> = {}) {
  const { d1, env } = makeEnv({
    PLANS_ENABLED: "true",
    CHAT_ENABLED: "true",
    COACH_BOX_KEY: COACH_BOX,
    COACH_APP_PUBLIC_KEY: coachPublic,
    ...overrides,
  });
  d1.execSql("INSERT INTO accounts (id, app_user_id, created_at) VALUES (?, ?, ?)", OWNER_ACCOUNT, OWNER, NOW);
  d1.execSql("INSERT INTO accounts (id, app_user_id, created_at) VALUES (?, ?, ?)", "acct-intake-x", OTHER, NOW);
  d1.execSql("INSERT INTO chat_keys (app_user_id, box_public_key, updated_at) VALUES (?, ?, ?)", OWNER, OWNER_BOX, NOW);
  d1.execSql("INSERT INTO chat_keys (app_user_id, box_public_key, updated_at) VALUES (?, ?, ?)", OTHER, OTHER_BOX, NOW);
  return { d1, env };
}

let serial = 0;
/** A service as planStore.ts creates it: a plan «form_pending», a challenge «assigned». */
function addService(d1: FakeD1, owner: string, product: string, state: string, id = `svc-${++serial}-${rand(6)}`): string {
  const kind = product.startsWith("guide_") ? "guide" : "plan";
  d1.execSql(
    `INSERT INTO plan_services (id, app_user_id, purchase_key, product, kind, state, round, template, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, 1, NULL, ?, ?)`,
    id,
    owner,
    `test:${id}`,
    product,
    kind,
    state,
    NOW,
    NOW,
  );
  return id;
}

const stateOf = (d1: FakeD1, id: string) => d1.query("SELECT state FROM plan_services WHERE id = ?", id)[0]?.state;
const intakesOf = (d1: FakeD1) => d1.query("SELECT service_id, box, updated_at FROM plan_intakes");

type Handler = (request: Request, env: Env, deps?: { now?: () => number; fetchImpl?: typeof fetch }) => Promise<Response>;

/** A phone's call (session of `as`, linked account). */
async function asApp(handler: Handler, env: Env, body: unknown, opts: { as?: string; now?: number } = {}) {
  const request = new Request("https://worker.test/v1/plans/x", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(await auth(opts.as ?? OWNER)) },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
  try {
    const res = await handler(request, env, { now: () => opts.now ?? NOW });
    return { status: res.status, json: (await res.json()) as Record<string, any> };
  } catch (err) {
    if (err instanceof HttpError) return { status: err.status, json: { error: err.code, ...(err.extra ?? {}) } as Record<string, any> };
    throw err;
  }
}

let clock = NOW;
/** A request of the coach's program, signed with its key (or not signed at all when `sign` is false). */
async function asCoach(
  handler: Handler,
  path: string,
  env: Env,
  body: unknown,
  opts: { sign?: boolean; ts?: number; tamper?: boolean; fetchImpl?: typeof fetch } = {},
) {
  const ts = opts.ts ?? ++clock;
  const text = JSON.stringify(body);
  const bytes = new TextEncoder().encode(text);
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (opts.sign !== false) {
    const sig = new Uint8Array(await crypto.subtle.sign({ name: "Ed25519" }, coachKeys.privateKey, new TextEncoder().encode(await coachSignedText(path, ts, bytes))));
    headers["X-Coach-Timestamp"] = String(ts);
    headers["X-Coach-Signature"] = bytesToBase64Url(sig);
  }
  const request = new Request(`https://worker.test${path}`, {
    method: "POST",
    headers,
    body: opts.tamper ? text.replace("}", ',"x":1}') : text,
  });
  try {
    const res = await handler(request, env, { now: () => NOW, fetchImpl: opts.fetchImpl });
    return { status: res.status, json: (await res.json()) as Record<string, any> };
  } catch (err) {
    if (err instanceof HttpError) return { status: err.status, json: { error: err.code, ...(err.extra ?? {}) } as Record<string, any> };
    throw err;
  }
}

const coachServices = (env: Env, fetchImpl?: typeof fetch) => asCoach(handleCoachServices, "/v1/coach-app/services", env, {}, { fetchImpl });

describe("plan intake: the gate", () => {
  it("PLANS_ENABLED off answers 503 not_enabled to the phone and to the coach, before anything else", async () => {
    const { d1, env } = world({ PLANS_ENABLED: "false" });
    const id = addService(d1, OWNER, "plan_8", "form_pending");
    expect(await asApp(handlePlansIntake, env, { serviceId: id, box: formBox() })).toMatchObject({ status: 503, json: { error: "not_enabled" } });
    for (const [h, path, body] of [
      [handleCoachServices, "/v1/coach-app/services", {}],
      [handleCoachIntake, "/v1/coach-app/intake", { serviceId: id }],
      [handleCoachServiceStatus, "/v1/coach-app/service-status", { serviceId: id, to: "delivered" }],
    ] as const) {
      // Not even signed: the switch answers first.
      expect(await asCoach(h, path, env, body, { sign: false })).toMatchObject({ status: 503, json: { error: "not_enabled" } });
    }
    expect(stateOf(d1, id)).toBe("form_pending");
  });
});

describe("plan intake: the phone's form", () => {
  it("needs a session and a linked account", async () => {
    const { d1, env } = world();
    const id = addService(d1, OWNER, "plan_8", "form_pending");
    expect(await asApp(handlePlansIntake, env, { serviceId: id, box: formBox() }, { as: NOKEY })).toMatchObject({
      status: 403,
      json: { error: "account_required" },
    });
  });

  it("only the owner's service: another account's, or an unknown id, is 404", async () => {
    const { d1, env } = world();
    const mine = addService(d1, OWNER, "plan_8", "form_pending");
    const theirs = addService(d1, OTHER, "plan_8", "form_pending");
    expect(await asApp(handlePlansIntake, env, { serviceId: theirs, box: formBox() })).toMatchObject({ status: 404, json: { error: "not_found" } });
    expect(await asApp(handlePlansIntake, env, { serviceId: "svc-does-not-exist", box: formBox() })).toMatchObject({ status: 404 });
    expect(await asApp(handlePlansIntake, env, { serviceId: mine, box: formBox() }, { as: OTHER })).toMatchObject({ status: 404 });
    expect(stateOf(d1, theirs)).toBe("form_pending");
    expect(intakesOf(d1)).toEqual([]);
  });

  it("only a plan of a personalized kind, and only while it waits for its form («form_pending» or «in_review»)", async () => {
    const { d1, env } = world();
    const challenge = addService(d1, OWNER, "guide_cut", "assigned");
    const active = addService(d1, OWNER, "plan_8", "active");
    const delivered = addService(d1, OWNER, "plan_8", "delivered");
    const refused = addService(d1, OWNER, "plan_8", "not_viable");
    expect(await asApp(handlePlansIntake, env, { serviceId: challenge, box: formBox() })).toMatchObject({ status: 409, json: { error: "not_a_plan" } });
    for (const id of [active, delivered, refused]) {
      expect(await asApp(handlePlansIntake, env, { serviceId: id, box: formBox() })).toMatchObject({ status: 409, json: { error: "wrong_state", state: stateOf(d1, id) } });
    }
    expect(intakesOf(d1)).toEqual([]);
  });

  it("an invalid box is 400 and changes nothing: not the owner's key, not readable by the coach, not a box at all", async () => {
    const { d1, env } = world();
    const id = addService(d1, OWNER, "plan_8", "form_pending");
    expect(await asApp(handlePlansIntake, env, { serviceId: id, box: { v: 2 } })).toMatchObject({ status: 400, json: { error: "bad_request" } });
    expect(await asApp(handlePlansIntake, env, { serviceId: id, box: "texto" })).toMatchObject({ status: 400 });
    expect(await asApp(handlePlansIntake, env, { serviceId: id, box: box(OTHER_BOX, [COACH_BOX, OWNER_BOX]) })).toMatchObject({
      status: 400,
      json: { error: "wrong_sender" },
    });
    expect(await asApp(handlePlansIntake, env, { serviceId: id, box: box(OWNER_BOX, [OWNER_BOX]) })).toMatchObject({
      status: 400,
      json: { error: "wrong_recipient" },
    });
    expect(stateOf(d1, id)).toBe("form_pending");
    expect(intakesOf(d1)).toEqual([]);
  });

  it("a client without a registered key gets 409 key_required", async () => {
    const { d1, env } = world();
    d1.execSql("DELETE FROM chat_keys WHERE app_user_id = ?", OWNER);
    const id = addService(d1, OWNER, "plan_8", "form_pending");
    expect(await asApp(handlePlansIntake, env, { serviceId: id, box: formBox() })).toMatchObject({ status: 409, json: { error: "key_required" } });
  });

  it("a huge box is 400 (more than 60 000 characters) and a huge body is 413; exactly 60 000 is accepted", async () => {
    const { d1, env } = world();
    const id = addService(d1, OWNER, "plan_8", "form_pending");
    expect(CHAT_LIMITS.intakeChars).toBe(60_000);
    expect(await asApp(handlePlansIntake, env, { serviceId: id, box: formBox("A".repeat(60_001)) })).toMatchObject({ status: 400 });
    expect(await asApp(handlePlansIntake, env, { serviceId: id, box: formBox("A".repeat(100_000)) })).toMatchObject({
      status: 413,
      json: { error: "payload_too_large" },
    });
    expect(stateOf(d1, id)).toBe("form_pending");
    expect(await asApp(handlePlansIntake, env, { serviceId: id, box: formBox("A".repeat(60_000)) })).toMatchObject({ status: 200 });
    expect(JSON.parse(String(intakesOf(d1)[0]?.box)).ct.length).toBe(60_000);
  });

  it("the first form moves the service from «form_pending» to «in_review» and stores the box", async () => {
    const { d1, env } = world();
    const id = addService(d1, OWNER, "plan_8", "form_pending");
    const res = await asApp(handlePlansIntake, env, { serviceId: id, box: formBox() });
    expect(res).toMatchObject({ status: 200, json: { ok: true, state: "in_review", serverTime: NOW } });
    expect(stateOf(d1, id)).toBe("in_review");
    const rows = intakesOf(d1);
    expect(rows.map((r) => r.service_id)).toEqual([id]);
    expect(JSON.parse(String(rows[0]?.box))).toMatchObject({ v: 1, from: OWNER_BOX });
  });

  it("a new form replaces the last one while the plan is not delivered; the service stays «in_review»", async () => {
    const { d1, env } = world();
    const id = addService(d1, OWNER, "plan_8", "form_pending");
    await asApp(handlePlansIntake, env, { serviceId: id, box: formBox() });
    const second = formBox();
    const later = NOW + 60_000;
    const res = await asApp(handlePlansIntake, env, { serviceId: id, box: second }, { now: later });
    expect(res).toMatchObject({ status: 200, json: { state: "in_review" } });
    const rows = intakesOf(d1);
    expect(rows).toHaveLength(1);
    expect(JSON.parse(String(rows[0]?.box))).toEqual(second);
    expect(rows[0]?.updated_at).toBe(later);
    expect(stateOf(d1, id)).toBe("in_review");
  });

  it("a delivered plan keeps its form: a late resend is refused and changes nothing", async () => {
    const { d1, env } = world();
    const id = addService(d1, OWNER, "plan_8", "form_pending");
    await asApp(handlePlansIntake, env, { serviceId: id, box: formBox() });
    const first = JSON.stringify(intakesOf(d1));
    d1.execSql("UPDATE plan_services SET state = 'delivered' WHERE id = ?", id);
    expect(await asApp(handlePlansIntake, env, { serviceId: id, box: formBox() })).toMatchObject({ status: 409, json: { error: "wrong_state", state: "delivered" } });
    expect(JSON.stringify(intakesOf(d1))).toBe(first);
  });

  it("at most 10 forms per account and hour (PLANS_LIMITS.intake), then 429; the next hour starts again", async () => {
    const { d1, env } = world();
    const id = addService(d1, OWNER, "plan_8", "form_pending");
    expect(PLANS_LIMITS.intake).toBe(10);
    for (let i = 0; i < PLANS_LIMITS.intake; i++) {
      expect((await asApp(handlePlansIntake, env, { serviceId: id, box: formBox() })).status).toBe(200);
    }
    expect(await asApp(handlePlansIntake, env, { serviceId: id, box: formBox() })).toMatchObject({ status: 429, json: { error: "too_many_requests" } });
    expect(await asApp(handlePlansIntake, env, { serviceId: id, box: formBox() }, { now: NOW + 3_600_000 })).toMatchObject({ status: 200 });
  });
});

describe("plan intake: the coach's program", () => {
  it("every route needs the program's signature: unsigned, tampered or replayed is 401", async () => {
    const { d1, env } = world();
    const id = addService(d1, OWNER, "plan_8", "form_pending");
    await asApp(handlePlansIntake, env, { serviceId: id, box: formBox() });
    for (const [h, path, body] of [
      [handleCoachServices, "/v1/coach-app/services", {}],
      [handleCoachIntake, "/v1/coach-app/intake", { serviceId: id }],
      [handleCoachServiceStatus, "/v1/coach-app/service-status", { serviceId: id, to: "delivered" }],
    ] as const) {
      expect(await asCoach(h, path, env, body, { sign: false })).toMatchObject({ status: 401 });
      expect(await asCoach(h, path, env, body, { tamper: true })).toMatchObject({ status: 401, json: { error: "coach_unauthorized" } });
    }
    const ts = ++clock;
    expect((await asCoach(handleCoachServices, "/v1/coach-app/services", env, {}, { ts })).status).toBe(200);
    expect(await asCoach(handleCoachServices, "/v1/coach-app/services", env, {}, { ts })).toMatchObject({ status: 401, json: { error: "coach_replay" } });
    expect(stateOf(d1, id)).toBe("in_review");
  });

  it("services lists the plans with their state, length, start, client and whether they have a form, and never their content", async () => {
    const { d1, env } = world();
    const withForm = addService(d1, OWNER, "plan_8", "form_pending");
    await asApp(handlePlansIntake, env, { serviceId: withForm, box: formBox(SECRET_CT) });
    const without = addService(d1, OTHER, "plan_12", "form_pending");
    addService(d1, OWNER, "guide_cut", "assigned"); // a challenge is not a plan
    const gone = addService(d1, OWNER, "plan_4", "deleted"); // a tombstone has no content to work on
    const res = await coachServices(env);
    expect(res.status).toBe(200);
    const byId = Object.fromEntries(res.json.services.map((s: any) => [s.id, s]));
    expect(Object.keys(byId).sort()).toEqual([withForm, without].sort());
    expect(byId[withForm]).toEqual({
      id: withForm,
      client: OWNER,
      product: "plan_8",
      // The plan type and its Central label (one catalogue), and whether it renews an earlier plan or runs beside another.
      line: "plan",
      label: "Plan completo · 2 meses (8 semanas)",
      renewalOf: null,
      concurrent: false,
      state: "in_review",
      weeks: 8,
      createdAt: NOW,
      startDate: null,
      endDate: null,
      hasIntake: true,
      intakeAt: NOW,
      // The 2 business days count from the form (a renewal reusing a form would count from its payment).
      dueFrom: NOW,
      reusesForm: false,
      // DM-03: not a renewal whose earlier form was more than 6 months old.
      formTooOld: false,
      // Audit points 65 and 53: who attends it (the default coach) and the phone's language (no push registration here).
      coach: "marcos",
      locale: null,
      test: false,
      // L3-05: the 28-day adjustments of an 8-week plan; none is next while it has not started.
      adjustmentDays: [28],
      nextAdjustment: null,
    });
    expect(byId[without]).toMatchObject({ client: OTHER, product: "plan_12", weeks: 12, hasIntake: false });
    expect(byId[gone]).toBeUndefined();
    // The form's content, in any form, never leaves the server through this route.
    expect(JSON.stringify(res.json)).not.toContain(SECRET_CT);
    expect(JSON.stringify(res.json)).not.toContain(OWNER_BOX);
    expect(res.json.services.every((s: any) => !("box" in s))).toBe(true);
  });

  it("sandbox (test) purchases stay out of the real queue; asked for, they come marked «test»", async () => {
    const { d1, env } = world();
    const real = addService(d1, OWNER, "plan_8", "form_pending");
    const tested = addService(d1, OTHER, "plan_4", "form_pending");
    const purchase = (id: string, sandbox: 0 | 1) =>
      d1.execSql(
        `INSERT INTO plan_purchases (purchase_key, app_user_id, product, store, sandbox, purchased_at, refunded_at, created_at)
         VALUES (?, ?, ?, 'app_store', ?, ?, NULL, ?)`,
        `test:${id}`,
        id === real ? OWNER : OTHER,
        id === real ? "comefeliz_plan_8" : "comefeliz_plan_4",
        sandbox,
        NOW,
        NOW,
      );
    purchase(real, 0);
    purchase(tested, 1);
    // A service whose purchase row is missing counts as real.
    const noRow = addService(d1, OWNER, "plan_12", "form_pending");

    const byDefault = (await coachServices(env)).json.services as { id: string; test: boolean }[];
    expect(byDefault.map((s) => s.id).sort()).toEqual([real, noRow].sort());
    expect(byDefault.every((s) => s.test === false)).toBe(true);

    const all = (await asCoach(handleCoachServices, "/v1/coach-app/services", env, { includeTest: true })).json.services as { id: string; test: boolean }[];
    expect(Object.fromEntries(all.map((s) => [s.id, s.test]))).toEqual({ [real]: false, [tested]: true, [noRow]: false });
    // Only a literal true asks for them.
    const loose = (await asCoach(handleCoachServices, "/v1/coach-app/services", env, { includeTest: "yes" })).json.services as { id: string }[];
    expect(loose.map((s) => s.id)).not.toContain(tested);
  });

  it("intake returns the form's box and when it was updated; a service without a form is 404", async () => {
    const { d1, env } = world();
    const id = addService(d1, OWNER, "plan_8", "form_pending");
    const sent = formBox();
    await asApp(handlePlansIntake, env, { serviceId: id, box: sent });
    const res = await asCoach(handleCoachIntake, "/v1/coach-app/intake", env, { serviceId: id });
    expect(res).toEqual({ status: 200, json: { box: sent, updatedAt: NOW } });
    const none = addService(d1, OTHER, "plan_8", "form_pending");
    expect(await asCoach(handleCoachIntake, "/v1/coach-app/intake", env, { serviceId: none })).toMatchObject({ status: 404 });
    expect(await asCoach(handleCoachIntake, "/v1/coach-app/intake", env, { serviceId: "no-such-id-00" })).toMatchObject({ status: 404 });
    expect(await asCoach(handleCoachIntake, "/v1/coach-app/intake", env, { serviceId: "x" })).toMatchObject({ status: 400 });
  });

  it("delivered and not viable only from «in_review»; any other target or state is refused", async () => {
    const { d1, env } = world();
    const form = addService(d1, OWNER, "plan_8", "form_pending");
    await asApp(handlePlansIntake, env, { serviceId: form, box: formBox() });
    const waiting = addService(d1, OTHER, "plan_8", "form_pending");
    const path = "/v1/coach-app/service-status";
    expect(await asCoach(handleCoachServiceStatus, path, env, { serviceId: waiting, to: "delivered" })).toMatchObject({
      status: 409,
      json: { error: "wrong_state", state: "form_pending" },
    });
    expect(await asCoach(handleCoachServiceStatus, path, env, { serviceId: form, to: "active" })).toMatchObject({ status: 400, json: { error: "bad_request" } });
    expect(await asCoach(handleCoachServiceStatus, path, env, { serviceId: form, to: "refunded" })).toMatchObject({ status: 400 });
    expect(await asCoach(handleCoachServiceStatus, path, env, { serviceId: "no-such-id-00", to: "delivered" })).toMatchObject({ status: 404 });
    const challenge = addService(d1, OWNER, "guide_bulk", "assigned");
    expect(await asCoach(handleCoachServiceStatus, path, env, { serviceId: challenge, to: "delivered" })).toMatchObject({ status: 404 });
    expect(stateOf(d1, form)).toBe("in_review");
    expect(stateOf(d1, waiting)).toBe("form_pending");

    // «Entregar» needs the plan itself first, linked to this purchase.
    expect(await asCoach(handleCoachServiceStatus, path, env, { serviceId: form, to: "delivered" })).toMatchObject({ status: 409, json: { error: "plan_missing" } });
    expect(stateOf(d1, form)).toBe("in_review");
    // A withdrawn plan (deleted_at set) doesn't count: the client would be told about a plan they can't see.
    d1.execSql("INSERT INTO coach_plans (id, app_user_id, kind, box, bytes, created_at, updated_at, deleted_at, service_id) VALUES ('plan-withdrawn', ?, 'full', '{}', 2, ?, ?, ?, ?)", OWNER, NOW, NOW, NOW, form);
    expect(await asCoach(handleCoachServiceStatus, path, env, { serviceId: form, to: "delivered" })).toMatchObject({ status: 409, json: { error: "plan_missing" } });
    d1.execSql("INSERT INTO coach_plans (id, app_user_id, kind, box, bytes, created_at, updated_at, service_id) VALUES ('plan-for-form', ?, 'full', '{}', 2, ?, ?, ?)", OWNER, NOW, NOW, form);
    const res = await asCoach(handleCoachServiceStatus, path, env, { serviceId: form, to: "delivered" });
    expect(res.json).toEqual({ ok: true, state: "delivered", notified: false });
    expect(stateOf(d1, form)).toBe("delivered");
    // Once delivered, the same plan cannot be refused or delivered again.
    expect(await asCoach(handleCoachServiceStatus, path, env, { serviceId: form, to: "not_viable" })).toMatchObject({
      status: 409,
      json: { state: "delivered" },
    });
    expect(await asCoach(handleCoachServiceStatus, path, env, { serviceId: form, to: "delivered" })).toMatchObject({ status: 409 });
  });

  it("«not viable» is the other way out of «in_review»; the client is told with a notice that has no content", async () => {
    const { d1, env } = world();
    const id = addService(d1, OWNER, "plan_8", "form_pending");
    expect((await asApp(handlePlansIntake, env, { serviceId: id, box: formBox(SECRET_CT) })).status).toBe(200);
    d1.execSql("INSERT INTO push_tokens (app_user_id, token, locale, created_at, updated_at) VALUES (?, ?, 'es', ?, ?)", OWNER, "ExponentPushToken[abc]", NOW, NOW);
    const sent: unknown[] = [];
    const fetchImpl = (async (_url: string | URL | Request, init?: RequestInit) => {
      sent.push(JSON.parse(String(init?.body)));
      return new Response("{}", { status: 200 });
    }) as unknown as typeof fetch;
    const res = await asCoach(handleCoachServiceStatus, "/v1/coach-app/service-status", env, { serviceId: id, to: "not_viable" }, { fetchImpl });
    expect(res.json).toEqual({ ok: true, state: "not_viable", notified: true });
    expect(stateOf(d1, id)).toBe("not_viable");
    expect(sent).toHaveLength(1);
    expect(JSON.stringify(sent)).not.toContain(SECRET_CT);
    // Its own notice («Hay novedades sobre tu plan»), not «te envió un plan».
    expect(sent[0]).toEqual([expect.objectContaining({ to: "ExponentPushToken[abc]", body: "Hay novedades sobre tu plan.", data: { type: "status" } })]);
  });

  it("the coach's moves are exactly the two steps out of «in_review» in src/lib/planService.ts", () => {
    for (const from of SERVICE_STATES) {
      for (const to of SERVICE_STATES) {
        const expected = (to === "delivered" || to === "not_viable") && canTransition(from, to, "server", "plan");
        expect([from, to, coachMayMove(from, to)]).toEqual([from, to, expected]);
      }
    }
  });

  it("plan-put can link the plan to one of the client's services; another client's service is 404", async () => {
    const { d1, env } = world();
    const mine = addService(d1, OWNER, "plan_8", "in_review");
    const theirs = addService(d1, OTHER, "plan_8", "form_pending");
    const waiting = addService(d1, OWNER, "plan_4", "form_pending");
    const deleted = addService(d1, OWNER, "plan_4", "deleted");
    const put = (body: Record<string, unknown>) =>
      asCoach(handleCoachPlanPut, "/v1/coach-app/plan-put", env, { client: OWNER, id: "plan-link-000000001", kind: "diet", box: box(COACH_BOX, [OWNER_BOX]), ...body });
    expect(await put({ serviceId: theirs })).toMatchObject({ status: 404, json: { error: "not_found" } });
    expect(await put({ serviceId: "x" })).toMatchObject({ status: 400 });
    // Not before the form arrives, and never on a purchase the client deleted.
    expect(await put({ serviceId: waiting })).toMatchObject({ status: 409, json: { error: "wrong_state" } });
    expect(await put({ serviceId: deleted })).toMatchObject({ status: 409, json: { error: "wrong_state" } });
    expect(d1.query("SELECT COUNT(*) AS n FROM coach_plans")[0]?.n).toBe(0);
    expect(await put({ serviceId: mine })).toMatchObject({ status: 200, json: { ok: true } });
    // Sending the same plan again without serviceId (an older program) keeps its purchase.
    expect(await put({ serviceId: undefined })).toMatchObject({ status: 200 });
    expect(d1.query("SELECT service_id FROM coach_plans WHERE id = 'plan-link-000000001'")).toEqual([{ service_id: mine }]);
    expect(d1.query("SELECT service_id FROM coach_plans WHERE id = 'plan-link-000000001'")).toEqual([{ service_id: mine }]);
    // Without serviceId, the plan has no purchase (plans sent before phase C).
    expect(await put({ id: "plan-link-000000002", serviceId: undefined })).toMatchObject({ status: 200 });
    expect(d1.query("SELECT service_id FROM coach_plans WHERE id = 'plan-link-000000002'")).toEqual([{ service_id: null }]);
  });
});

describe("plan intake: deleting", () => {
  it("«delete my plan data» removes the form too, and a failed removal is said so and can be retried", async () => {
    const { d1, env } = world();
    const id = addService(d1, OWNER, "plan_8", "form_pending");
    await asApp(handlePlansIntake, env, { serviceId: id, box: formBox() });
    d1.execSql("INSERT INTO coach_plans (id, app_user_id, kind, box, bytes, created_at, updated_at, service_id) VALUES ('plan-of-this-buy', ?, 'full', '{}', 2, ?, ?, ?)", OWNER, NOW, NOW, id);
    d1.execSql("INSERT INTO coach_plans (id, app_user_id, kind, box, bytes, created_at, updated_at) VALUES ('plan-by-chat-only', ?, 'diet', '{}', 2, ?, ?)", OWNER, NOW, NOW);
    d1.fault = (sql, phase) => (phase === "before" && sql.includes("DELETE FROM plan_intakes") ? new Error("disk gone") : null);
    expect(await asApp(handlePlansDelete, env, { serviceId: id })).toMatchObject({ status: 503, json: { error: "delete_failed" } });
    expect(intakesOf(d1)).toHaveLength(1);
    d1.fault = null;
    expect(await asApp(handlePlansDelete, env, { serviceId: id })).toMatchObject({ status: 200, json: { ok: true, epoch: 1 } });
    expect(intakesOf(d1)).toEqual([]);
    // The plan delivered for this purchase goes too (health content); a plan sent by chat without a purchase stays.
    expect(d1.query("SELECT id FROM coach_plans ORDER BY id")).toEqual([{ id: "plan-by-chat-only" }]);
    // The tombstone is not listed to the coach and its form cannot be opened again.
    expect((await coachServices(env)).json.services).toEqual([]);
    expect(await asApp(handlePlansIntake, env, { serviceId: id, box: formBox() })).toMatchObject({ status: 409, json: { error: "wrong_state" } });
  });

  it("deleting the account removes the forms of all its services", async () => {
    const { d1, env } = world();
    const a = addService(d1, OWNER, "plan_8", "form_pending");
    const b = addService(d1, OWNER, "plan_12", "form_pending");
    const theirs = addService(d1, OTHER, "plan_8", "form_pending");
    await asApp(handlePlansIntake, env, { serviceId: a, box: formBox() });
    await asApp(handlePlansIntake, env, { serviceId: b, box: formBox() });
    await asApp(handlePlansIntake, env, { serviceId: theirs, box: box(OTHER_BOX, [COACH_BOX, OTHER_BOX]) }, { as: OTHER });
    await deleteAccount(env.DB, OWNER_ACCOUNT, { appUserId: OWNER, now: NOW });
    expect(intakesOf(d1).map((r) => r.service_id)).toEqual([theirs]);
    expect(d1.query("SELECT state FROM plan_services WHERE id = ?", a)).toEqual([{ state: "deleted" }]);
  });
});

describe("plan intake: schema", () => {
  it("migration 0018 is applied: plan_intakes exists and coach_plans has service_id", () => {
    const { d1 } = world();
    expect(d1.query("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'plan_intakes'")).toEqual([{ name: "plan_intakes" }]);
    expect(d1.query("PRAGMA table_info(coach_plans)").map((c) => c.name)).toContain("service_id");
  });

});

describe("plan intake: one delivery, one notice, and the 2 business days (audit points 51 and 55/56)", () => {
  const pushes = () => {
    const sent: unknown[] = [];
    const fetchImpl = (async (_url: string | URL | Request, init?: RequestInit) => {
      sent.push(JSON.parse(String(init?.body)));
      return new Response("{}", { status: 200 });
    }) as unknown as typeof fetch;
    return { sent, fetchImpl };
  };

  it("the coach's list says when the form first arrived (a correction does not move it) and the plan's dates", async () => {
    const { d1, env } = world();
    const id = addService(d1, OWNER, "plan_8", "form_pending");
    const waiting = addService(d1, OWNER, "plan_4", "form_pending");
    const first = await asApp(handlePlansIntake, env, { serviceId: id, box: formBox() }, { now: NOW + 1000 });
    expect(first.json).toMatchObject({ intakeAt: NOW + 1000 });
    const again = await asApp(handlePlansIntake, env, { serviceId: id, box: formBox() }, { now: NOW + 90_000 });
    expect(again.json).toMatchObject({ intakeAt: NOW + 1000 });
    d1.execSql("UPDATE plan_services SET start_date = '2026-10-02', end_date = '2026-11-26' WHERE id = ?", id);
    const list = (await coachServices(env)).json.services as Record<string, unknown>[];
    expect(list.find((s) => s.id === id)).toMatchObject({ hasIntake: true, intakeAt: NOW + 1000, startDate: "2026-10-02", endDate: "2026-11-26" });
    expect(list.find((s) => s.id === waiting)).toMatchObject({ hasIntake: false, intakeAt: null, endDate: null });
  });

  it("a plan uploaded while «in_review» sends no notice and stays hidden from the client until «Entregar», which sends the only one", async () => {
    const { d1, env } = world();
    const id = addService(d1, OWNER, "plan_8", "form_pending");
    await asApp(handlePlansIntake, env, { serviceId: id, box: formBox() });
    d1.execSql("INSERT INTO push_tokens (app_user_id, token, locale, created_at, updated_at) VALUES (?, ?, 'es', ?, ?)", OWNER, "ExponentPushToken[abc]", NOW, NOW);
    const { sent, fetchImpl } = pushes();
    const put = await asCoach(handleCoachPlanPut, "/v1/coach-app/plan-put", env, { client: OWNER, id: `svcplan_${id}`, kind: "full", box: box(COACH_BOX, [OWNER_BOX]), serviceId: id }, { fetchImpl });
    expect(put).toMatchObject({ status: 200, json: { ok: true, notified: false } });
    expect(sent).toHaveLength(0);
    expect((await asApp(handleChatPlans, env, {})).json.plans).toEqual([]);

    const delivered = await asCoach(handleCoachServiceStatus, "/v1/coach-app/service-status", env, { serviceId: id, to: "delivered" }, { fetchImpl });
    expect(delivered.json).toEqual({ ok: true, state: "delivered", notified: true });
    expect(sent).toHaveLength(1);
    expect((await asApp(handleChatPlans, env, {})).json.plans).toHaveLength(1);

    // A revision of a delivered plan is news for the client: it notifies, and it is a new version (point 48).
    const revision = await asCoach(handleCoachPlanPut, "/v1/coach-app/plan-put", env, { client: OWNER, id: `svcplan_${id}`, kind: "full", box: box(COACH_BOX, [OWNER_BOX]), serviceId: id }, { fetchImpl });
    expect(revision.json).toEqual({ ok: true, notified: true, version: 2 });
    expect(sent).toHaveLength(2);
  });

  it("a plan sent by chat without a purchase is shown as before", async () => {
    const { env } = world();
    await asCoach(handleCoachPlanPut, "/v1/coach-app/plan-put", env, { client: OWNER, id: "plan-by-chat-0001", kind: "diet", box: box(COACH_BOX, [OWNER_BOX]) });
    expect((await asApp(handleChatPlans, env, {})).json.plans).toHaveLength(1);
  });
});
