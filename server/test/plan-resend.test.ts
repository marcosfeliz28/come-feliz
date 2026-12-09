/**
 * L1-17 «reenviar el plan tras un cambio de llave», end to end on real SQL. A client's plan (and its PDF) was sealed for
 * the key of their previous phone; the new phone can't open it, asks for it to be sent again, the server checks the claim
 * from the boxes' public recipients and records the new key, the Central lists what to re-seal, re-sends it as a new
 * version, and the plan leaves the list by itself. Nothing is deleted, nothing in plain text, behind CHAT_ENABLED.
 */
import { describe, expect, it } from "vitest";
import { CoachClient, createCoachKeys, publicKeys } from "../../coach-app/src/core";
import { fetchPlanPdf, notSealedFor, openCoachPlans, planSession, requestPlanResend, type ChatDeps } from "../../src/lib/chatClient";
import { generateBoxKeys, type BoxKeys } from "../../src/lib/e2e";
import type { PlanContent } from "../../src/lib/planContent";
import { HttpError } from "../src/lib/http";
import {
  handleChatInfo,
  handleChatKey,
  handleChatPlanFile,
  handleChatPlanResend,
  handleChatPlans,
  handleCoachFilePart,
  handleCoachMessages,
  handleCoachPlanDelete,
  handleCoachPlanList,
  handleCoachPlanPut,
  handleCoachPlanResendList,
  handleCoachPlanVersion,
} from "../src/routes/chat";
import { handleCoachServiceStatus } from "../src/routes/intake";
import { auth, makeEnv, NOW } from "./helpers/setup";

const random = (n: number) => crypto.getRandomValues(new Uint8Array(n));
const A = "cf_resend_client_a";
const B = "cf_resend_client_b";
const SVC = "svc_resend_0001";
const PLAN_ID = `svcplan_${SVC}`;

type Route = (r: Request, e: never, d?: { now?: () => number; fetchImpl?: typeof fetch }) => Promise<Response>;

const plan = (title: string, extra: Partial<Extract<PlanContent, { v: 2 }>> = {}): PlanContent => ({
  v: 2,
  kind: "full",
  title,
  weeks: 4,
  days: [{ label: "Día 1", meals: [{ name: "Desayuno", items: [{ food: "Mangú", amount: "1 taza" }] }], exercises: [{ name: "Sentadilla", sets: "4", reps: "12", exercise: "squat" }] }],
  ...extra,
});

function setup(opts: { chat?: string; state?: string } = {}) {
  const coachKeys = createCoachKeys(random);
  const pub = publicKeys(coachKeys);
  const { d1, env } = makeEnv({ CHAT_ENABLED: opts.chat ?? "true", PLANS_ENABLED: "true", COACH_APP_PUBLIC_KEY: pub.COACH_APP_PUBLIC_KEY, COACH_BOX_KEY: pub.COACH_BOX_KEY });
  for (const id of [A, B]) d1.execSql("INSERT INTO accounts (id, app_user_id, created_at) VALUES (?, ?, ?)", `acct-${id}`, id, NOW);
  d1.execSql("INSERT INTO plan_purchases (purchase_key, app_user_id, product, store, sandbox, purchased_at, refunded_at, created_at) VALUES ('test:r', ?, 'plan_4', 'test', 1, ?, NULL, ?)", A, NOW, NOW);
  d1.execSql(
    "INSERT INTO plan_services (id, app_user_id, purchase_key, product, kind, state, created_at, updated_at) VALUES (?, ?, 'test:r', 'plan_4', 'plan', ?, ?, ?)",
    SVC,
    A,
    opts.state ?? "active",
    NOW,
    NOW,
  );
  const pushFetch = (async () => new Response("{}")) as unknown as typeof fetch;
  let clock = NOW;
  const routes: Record<string, Route> = {
    "/v1/coach-app/messages": handleCoachMessages as Route,
    "/v1/coach-app/plan-put": handleCoachPlanPut as Route,
    "/v1/coach-app/plan-list": handleCoachPlanList as Route,
    "/v1/coach-app/plan-delete": handleCoachPlanDelete as Route,
    "/v1/coach-app/plan-version": handleCoachPlanVersion as Route,
    "/v1/coach-app/plan-resend-list": handleCoachPlanResendList as Route,
    "/v1/coach-app/file-part": handleCoachFilePart as Route,
    "/v1/coach-app/service-status": handleCoachServiceStatus as Route,
  };
  const fetchImpl = (async (url: string, init?: RequestInit) =>
    routes[new URL(url).pathname]!(new Request(url, init), env as never, { now: () => clock, fetchImpl: pushFetch })) as unknown as typeof fetch;
  const program = new CoachClient("https://w.test", coachKeys, random, fetchImpl, () => (clock += 10));
  const call = async (h: unknown, who: string, body: unknown) => {
    const res = await (h as Route)(new Request("https://w.test/x", { method: "POST", headers: { "Content-Type": "application/json", ...(await auth(who)) }, body: JSON.stringify(body) }), env as never, { now: () => clock }).catch((e: HttpError) => e);
    return res instanceof Response ? { status: res.status, data: (await res.json()) as Record<string, any> } : { status: res.status, code: res.code };
  };
  const depsFor = (phone: BoxKeys): ChatDeps => {
    let pinned: string | null = null;
    return {
      random,
      keys: async () => phone,
      info: async () => (await call(handleChatInfo, A, {})).data as never,
      registerKey: (k) => call(handleChatKey, A, { publicKey: k }),
      send: async () => ({ seq: 0, createdAt: 0 }),
      list: async () => ({ messages: [], more: false }),
      read: async () => undefined,
      file: async (id, idx) => {
        const r = await call(handleChatPlanFile, A, { id, idx });
        if (r.status !== 200) throw new Error(String(r.code));
        return r.data as never;
      },
      coachKeyPin: { pinned: "", get: async () => pinned, set: async (k) => void (pinned = k) },
    };
  };
  const resendList = () => program.request<{ requests: any[] }>("/v1/coach-app/plan-resend-list", {});
  return { d1, env, program, call, depsFor, resendList, tick: (ms: number) => (clock += ms), now: () => clock };
}

const PDF = new TextEncoder().encode("%PDF-1.4 plan de prueba %%EOF");

/** The plan delivered to the client's first phone, with its PDF, as the Central does it. */
async function deliverToOldPhone(w: ReturnType<typeof setup>, oldPhone: BoxKeys) {
  expect((await w.call(handleChatKey, A, { publicKey: oldPhone.publicKey })).status).toBe(200);
  const { clientKey } = await w.program.messages(A);
  const pdf = await w.program.uploadPlanPdf(A, clientKey, PLAN_ID, "plan.pdf", PDF);
  await w.program.sendPlan(A, clientKey, plan("Plan de Ana", { pdf }), PLAN_ID, SVC);
}

describe("L1-17: re-send the plan after the client's key changed", () => {
  it("new phone → request recorded → Central lists it → re-sends v2 → the phone opens it and the list is empty", async () => {
    const w = setup();
    const oldPhone = generateBoxKeys(random);
    const newPhone = generateBoxKeys(random);
    await deliverToOldPhone(w, oldPhone);
    const before = {
      plans: w.d1.query("SELECT id, box, version FROM coach_plans"),
      parts: w.d1.query("SELECT file_id, idx, box FROM chat_file_parts ORDER BY idx"),
    };
    // Nothing to re-send while the registered key reads everything.
    expect((await w.resendList()).requests).toEqual([]);

    // The new phone: the plan is there but not for its key.
    const session = await planSession(w.depsFor(newPhone));
    const plans = (await w.call(handleChatPlans, A, {})).data!.plans;
    const [opened] = openCoachPlans(plans, session);
    expect(opened).toMatchObject({ id: PLAN_ID, ok: false, oldKey: true });

    w.tick(60_000);
    const asked = await requestPlanResend(async (publicKey) => (await w.call(handleChatPlanResend, A, { publicKey })).data as never, session);
    expect(asked).toBe("requested");
    expect(w.d1.query("SELECT box_public_key, updated_at FROM chat_keys WHERE app_user_id = ?", A)).toEqual([{ box_public_key: newPhone.publicKey, updated_at: w.now() }]);
    const changedAt = w.now();

    // Asking again changes nothing (the key change keeps its time).
    w.tick(60_000);
    expect((await w.call(handleChatPlanResend, A, { publicKey: newPhone.publicKey })).data).toEqual({ needed: true, plans: [PLAN_ID] });
    expect(w.d1.query("SELECT updated_at FROM chat_keys WHERE app_user_id = ?", A)[0]!.updated_at).toBe(changedAt);

    // The Central's list: who, the new key, since when, and which plan (and PDF) to re-seal. No content.
    const list = await w.resendList();
    expect(list.requests).toEqual([
      {
        client: A,
        clientKey: newPhone.publicKey,
        keyChangedAt: changedAt,
        plans: [{ id: PLAN_ID, kind: "full", version: 1, serviceId: SVC, serviceState: "active", updatedAt: expect.any(Number), planStale: true, pdf: true, pdfStale: true }],
      },
    ]);
    expect(JSON.stringify(list)).not.toContain("Plan de Ana");
    expect(JSON.stringify(list)).not.toContain("Mangú");

    // Nothing was deleted or changed: the old plan and its PDF parts are as they were.
    expect(w.d1.query("SELECT id, box, version FROM coach_plans")).toEqual(before.plans);
    expect(w.d1.query("SELECT file_id, idx, box FROM chat_file_parts ORDER BY idx")).toEqual(before.parts);

    // The Central re-sends (after the L3-32 code check): PDF first, then «versión 2» for the new key.
    const { clientKey } = await w.program.messages(A);
    expect(clientKey).toBe(newPhone.publicKey);
    const pdf = await w.program.uploadPlanPdf(A, clientKey, PLAN_ID, "plan.pdf", PDF);
    // Half done (PDF only): the plan itself is still listed, the PDF no longer.
    expect((await w.resendList()).requests[0].plans[0]).toMatchObject({ planStale: true, pdfStale: false });
    expect(await w.program.sendPlanVersion(A, clientKey, SVC, plan("Plan de Ana", { pdf, version: 2, changes: "Reenviado para tu teléfono nuevo." }))).toMatchObject({ ok: true, version: 2 });
    expect((await w.resendList()).requests).toEqual([]);

    // The new phone opens it and its PDF; no more request.
    const [latest] = openCoachPlans((await w.call(handleChatPlans, A, {})).data!.plans, session);
    expect(latest).toMatchObject({ id: PLAN_ID, ok: true, version: 2, plan: { title: "Plan de Ana" } });
    expect(latest!.oldKey).toBeUndefined();
    const bytes = await fetchPlanPdf(w.depsFor(newPhone).file, session, (latest!.plan as Extract<PlanContent, { v: 2 }>).pdf!);
    expect(new TextDecoder().decode(bytes)).toBe(new TextDecoder().decode(PDF));
    expect((await w.call(handleChatPlanResend, A, { publicKey: newPhone.publicKey })).data).toEqual({ needed: false, plans: [] });
    // Version 1 (for the old key) is kept as it was sent, never deleted.
    const v1 = w.d1.query("SELECT box FROM coach_plan_versions WHERE version = 1")[0]!.box as string;
    expect(v1).toBe(before.plans[0]!.box);
    expect(notSealedFor(JSON.parse(v1), newPhone.publicKey)).toBe(true);
  });

  it("a request the boxes don't back writes nothing: the key that reads the plans, no plans, a plan still in review", async () => {
    const w = setup();
    const oldPhone = generateBoxKeys(random);
    // No plan yet.
    expect((await w.call(handleChatPlanResend, A, { publicKey: oldPhone.publicKey })).data).toEqual({ needed: false, plans: [] });
    expect(w.d1.query("SELECT * FROM chat_keys")).toEqual([]);
    await deliverToOldPhone(w, oldPhone);
    const keys = w.d1.query("SELECT * FROM chat_keys");
    // The phone whose key reads the plan.
    expect((await w.call(handleChatPlanResend, A, { publicKey: oldPhone.publicKey })).data).toEqual({ needed: false, plans: [] });
    // Another account sees nothing of A's plans.
    const other = generateBoxKeys(random);
    expect((await w.call(handleChatPlanResend, B, { publicKey: other.publicKey })).data).toEqual({ needed: false, plans: [] });
    expect(w.d1.query("SELECT * FROM chat_keys")).toEqual(keys);
    // Malformed key.
    expect(await w.call(handleChatPlanResend, A, { publicKey: "nope" })).toMatchObject({ status: 400, code: "bad_request" });

    // A purchase Marcos is still preparing is not the client's to see: no request for it.
    const w2 = setup({ state: "in_review" });
    await w2.call(handleChatKey, A, { publicKey: oldPhone.publicKey });
    const { clientKey } = await w2.program.messages(A);
    await w2.program.sendPlan(A, clientKey, plan("Borrador"), PLAN_ID, SVC);
    expect((await w2.call(handleChatPlanResend, A, { publicKey: generateBoxKeys(random).publicKey })).data).toEqual({ needed: false, plans: [] });
  });

  it("works after the plan lapsed (like /v1/chat/plans), and a withdrawn plan is not listed", async () => {
    const w = setup();
    const oldPhone = generateBoxKeys(random);
    await deliverToOldPhone(w, oldPhone);
    // The plan finished long ago: the chat is closed (no chat/key), its plan still readable and re-sendable.
    w.d1.execSql("UPDATE plan_services SET state = 'finished', updated_at = ? WHERE id = ?", NOW - 365 * 24 * 3600 * 1000, SVC);
    const newPhone = generateBoxKeys(random);
    expect(await w.call(handleChatKey, A, { publicKey: newPhone.publicKey })).toMatchObject({ status: 403, code: "plan_required" });
    expect((await w.call(handleChatPlanResend, A, { publicKey: newPhone.publicKey })).data).toEqual({ needed: true, plans: [PLAN_ID] });
    expect((await w.resendList()).requests.map((r) => r.client)).toEqual([A]);
    // Withdrawing the plan (an explicit action of the Central) takes it off the list.
    await w.program.request("/v1/coach-app/plan-delete", { client: A, id: PLAN_ID });
    expect((await w.resendList()).requests).toEqual([]);
  });

  it("needs an account, and both routes are off with CHAT_ENABLED", async () => {
    const w = setup();
    const k = generateBoxKeys(random).publicKey;
    expect(await w.call(handleChatPlanResend, "cf_no_account", { publicKey: k })).toMatchObject({ status: 403, code: "account_required" });
    const off = setup({ chat: "false" });
    expect(await off.call(handleChatPlanResend, A, { publicKey: k })).toMatchObject({ status: 503, code: "not_enabled" });
    await expect(off.resendList()).rejects.toThrow();
  });
});
