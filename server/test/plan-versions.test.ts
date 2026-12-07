/**
 * Point 48 (docs/AUDITORIA-PLANES.md): new versions of a delivered plan, end to end on real SQL. The Central seals
 * version N with its change note and delivers it; the server keeps every earlier version as it was (only inserted),
 * replaces the latest, and notifies the client without content; a retry stores nothing and notifies nothing; the
 * client reads the latest and each earlier version, opened and checked on the phone; the three deletions take the
 * history with them.
 */
import { describe, expect, it } from "vitest";
import { CoachClient, createCoachKeys, publicKeys } from "../../coach-app/src/core";
import { openCoachPlans, openPlanVersion, planChanges, planSession, type ChatDeps } from "../../src/lib/chatClient";
import { generateBoxKeys } from "../../src/lib/e2e";
import type { PlanContent } from "../../src/lib/planContent";
import { deleteAccount } from "../src/lib/accounts";
import { CHAT_LIMITS } from "../src/lib/chat";
import { HttpError } from "../src/lib/http";
import { deleteServiceIntake } from "../src/lib/planStore";
import {
  handleChatInfo,
  handleChatKey,
  handleChatPlans,
  handleChatPlanVersion,
  handleChatPlanVersions,
  handleCoachPlanDelete,
  handleCoachPlanList,
  handleCoachPlanPut,
  handleCoachPlanVersion,
  handleCoachMessages,
  handleCoachSend,
} from "../src/routes/chat";
import { handleCoachServiceStatus } from "../src/routes/intake";
import { auth, makeEnv, NOW } from "./helpers/setup";

const random = (n: number) => crypto.getRandomValues(new Uint8Array(n));
const A = "cf_versions_client_a";
const B = "cf_versions_client_b";
const SVC = "svc_versions_0001";

type Route = (r: Request, e: never, d?: { now?: () => number; fetchImpl?: typeof fetch }) => Promise<Response>;

const plan = (title: string, extra: Partial<Extract<PlanContent, { v: 2 }>> = {}): PlanContent => ({
  v: 2,
  kind: "full",
  title,
  weeks: 4,
  days: [{ label: "Día 1", meals: [{ name: "Desayuno", items: [{ food: "Mangú", amount: "1 taza" }] }], exercises: [{ name: "Sentadilla", sets: "4", reps: "12", exercise: "squat" }] }],
  ...extra,
});

function setup(state = "in_review") {
  const coachKeys = createCoachKeys(random);
  const pub = publicKeys(coachKeys);
  const { d1, env } = makeEnv({ CHAT_ENABLED: "true", PLANS_ENABLED: "true", COACH_APP_PUBLIC_KEY: pub.COACH_APP_PUBLIC_KEY, COACH_BOX_KEY: pub.COACH_BOX_KEY });
  for (const id of [A, B]) d1.execSql("INSERT INTO accounts (id, app_user_id, created_at) VALUES (?, ?, ?)", `acct-${id}`, id, NOW);
  d1.execSql("INSERT INTO plan_purchases (purchase_key, app_user_id, product, store, sandbox, purchased_at, refunded_at, created_at) VALUES ('test:v', ?, 'plan_4', 'test', 1, ?, NULL, ?)", A, NOW, NOW);
  d1.execSql(
    "INSERT INTO plan_services (id, app_user_id, purchase_key, product, kind, state, created_at, updated_at) VALUES (?, ?, 'test:v', 'plan_4', 'plan', ?, ?, ?)",
    SVC,
    A,
    state,
    NOW,
    NOW,
  );
  d1.execSql("INSERT INTO push_tokens (app_user_id, token, locale, created_at, updated_at) VALUES (?, 'ExponentPushToken[v]', 'es', ?, ?)", A, NOW, NOW);
  const pushes: { body: string; data: { type: string } }[] = [];
  const pushFetch = (async (_u: string, init?: RequestInit) => {
    pushes.push(...(JSON.parse(String(init?.body)) as { body: string; data: { type: string } }[]));
    return new Response("{}");
  }) as unknown as typeof fetch;
  let clock = NOW;
  const routes: Record<string, Route> = {
    "/v1/coach-app/messages": handleCoachMessages as Route,
    "/v1/coach-app/send": handleCoachSend as Route,
    "/v1/coach-app/plan-put": handleCoachPlanPut as Route,
    "/v1/coach-app/plan-list": handleCoachPlanList as Route,
    "/v1/coach-app/plan-delete": handleCoachPlanDelete as Route,
    "/v1/coach-app/plan-version": handleCoachPlanVersion as Route,
    "/v1/coach-app/service-status": handleCoachServiceStatus as Route,
  };
  const fetchImpl = (async (url: string, init?: RequestInit) =>
    routes[new URL(url).pathname]!(new Request(url, init), env as never, { now: () => clock, fetchImpl: pushFetch })) as unknown as typeof fetch;
  const program = new CoachClient("https://w.test", coachKeys, random, fetchImpl, () => (clock += 10));
  const call = async (h: unknown, who: string, body: unknown) => {
    const res = await (h as Route)(new Request("https://w.test/x", { method: "POST", headers: { "Content-Type": "application/json", ...(await auth(who)) }, body: JSON.stringify(body) }), env as never, { now: () => clock }).catch((e: HttpError) => e);
    return res instanceof Response ? { status: res.status, data: (await res.json()) as Record<string, any> } : { status: res.status, code: res.code };
  };
  const phone = generateBoxKeys(random);
  let pinned: string | null = null;
  const deps: ChatDeps = {
    random,
    keys: async () => phone,
    info: async () => (await call(handleChatInfo, A, {})).data as never,
    registerKey: (k) => call(handleChatKey, A, { publicKey: k }),
    send: async () => ({ seq: 0, createdAt: 0 }),
    list: async () => ({ messages: [], more: false }),
    read: async () => undefined,
    file: async () => {
      throw new Error("unused");
    },
    coachKeyPin: {
      pinned: "",
      get: async () => pinned,
      set: async (k) => {
        pinned = k;
      },
    },
  };
  return { d1, env, program, call, phone, deps, pushes, tick: (ms: number) => (clock += ms) };
}

/** Delivers v1 the way the Central does (services:deliver): plan-put for the purchase, then «delivered». */
async function deliverFirst(w: ReturnType<typeof setup>) {
  await w.call(handleChatKey, A, { publicKey: w.phone.publicKey });
  const { clientKey } = await w.program.messages(A);
  await w.program.sendPlan(A, clientKey, plan("Plan de 4 semanas"), `svcplan_${SVC}`, SVC);
  await w.program.setServiceStatus(SVC, "delivered");
  return clientKey;
}

const versionsOf = (w: ReturnType<typeof setup>) => w.d1.query("SELECT plan_id, version, box, created_at FROM coach_plan_versions ORDER BY version");

describe("point 48: a new version of a delivered plan", () => {
  it("keeps v1 as it was, shows v2 with its note, notifies without content, and the phone opens both", async () => {
    const w = setup();
    const clientKey = await deliverFirst(w);
    expect(w.pushes).toHaveLength(1);
    // The Central sees version 1 and copies it as the draft of version 2.
    const [current] = await w.program.plans(A);
    expect(current).toMatchObject({ id: `svcplan_${SVC}`, version: 1, ok: true, plan: { title: "Plan de 4 semanas" } });
    const v1Box = w.d1.query("SELECT box FROM coach_plans")[0]?.box;

    w.tick(60_000);
    const sent = await w.program.sendPlanVersion(A, clientKey, SVC, plan("Plan de 4 semanas", { version: 2, changes: "Cambié la cena del martes." }));
    expect(sent).toEqual({ ok: true, version: 2, notified: true });
    expect(w.pushes.at(-1)).toMatchObject({ body: "Tu plan se actualizó.", data: { type: "plan" } });
    // No content in the notice, never the note.
    expect(JSON.stringify(w.pushes)).not.toContain("cena");

    const rows = versionsOf(w);
    expect(rows.map((r) => r.version)).toEqual([1, 2]);
    expect(rows[0]!.box).toBe(v1Box);
    // The server keeps ciphertext only: no title, no note.
    expect(JSON.stringify(w.d1.query("SELECT box FROM coach_plan_versions"))).not.toContain("cena");

    const session = await planSession(w.deps);
    const plans = (await w.call(handleChatPlans, A, {})).data!.plans;
    const [latest] = openCoachPlans(plans, session);
    expect(latest).toMatchObject({ version: 2, ok: true });
    expect(planChanges(latest!)).toBe("Cambié la cena del martes.");

    const list = (await w.call(handleChatPlanVersions, A, { id: `svcplan_${SVC}` })).data!.versions;
    expect(list.map((v: { version: number }) => v.version)).toEqual([2, 1]);
    const old = (await w.call(handleChatPlanVersion, A, { id: `svcplan_${SVC}`, version: 1 })).data!;
    const opened = openPlanVersion(`svcplan_${SVC}`, old as never, session);
    expect(opened).toMatchObject({ version: 1, ok: true, plan: { title: "Plan de 4 semanas" } });
    expect(planChanges(opened)).toBeNull();
  });

  it("a retry of the same version stores nothing and sends no second notice; a skipped or old version is refused", async () => {
    const w = setup("active");
    // Active from the start (delivered by an earlier Central): plan-put links it and notifies as a delivery.
    await w.call(handleChatKey, A, { publicKey: w.phone.publicKey });
    const { clientKey } = await w.program.messages(A);
    await w.program.sendPlan(A, clientKey, plan("Plan"), `svcplan_${SVC}`, SVC);
    const before = w.pushes.length;
    const v2 = plan("Plan", { version: 2, changes: "Más proteína en el desayuno." });
    expect(await w.program.sendPlanVersion(A, clientKey, SVC, v2)).toMatchObject({ version: 2, notified: true });
    expect(await w.program.sendPlanVersion(A, clientKey, SVC, v2)).toEqual({ ok: true, version: 2, notified: false });
    expect(w.pushes.length).toBe(before + 1);
    expect(versionsOf(w).map((r) => r.version)).toEqual([1, 2]);
    await expect(w.program.sendPlanVersion(A, clientKey, SVC, plan("Plan", { version: 4, changes: "Salto" }))).rejects.toThrow();
    // A version without its note never leaves the PC.
    await expect(w.program.sendPlanVersion(A, clientKey, SVC, plan("Plan", { version: 3 }))).rejects.toThrow("bad_plan:planVersion");
  });

  it("the same version number with different content is refused, not called delivered; v2 as first sent stays", async () => {
    const w = setup();
    const clientKey = await deliverFirst(w);
    const x = plan("Plan", { version: 2, changes: "Contenido X" });
    await w.program.sendPlanVersion(A, clientKey, SVC, x);
    await expect(w.program.sendPlanVersion(A, clientKey, SVC, plan("Plan", { version: 2, changes: "Contenido Y" }))).rejects.toThrow("version_conflict");
    expect((await w.program.plans(A))[0]).toMatchObject({ version: 2, plan: { changes: "Contenido X" } });
    // A stale draft of v2 after a plain re-send already made v2 is refused too.
    const w2 = setup();
    const key2 = await deliverFirst(w2);
    await w2.program.sendPlan(A, key2, plan("Corregido"), `svcplan_${SVC}`);
    await expect(w2.program.sendPlanVersion(A, key2, SVC, plan("Plan", { version: 2, changes: "Borrador viejo" }))).rejects.toThrow("version_conflict");
  });

  it("only for a plan delivered, active or paused, and only for that client's purchase", async () => {
    const w = setup();
    await w.call(handleChatKey, A, { publicKey: w.phone.publicKey });
    const { clientKey } = await w.program.messages(A);
    await w.program.sendPlan(A, clientKey, plan("Borrador"), `svcplan_${SVC}`, SVC);
    // Still «in_review»: «Entregar plan» is the way, not a version.
    await expect(w.program.sendPlanVersion(A, clientKey, SVC, plan("Plan", { version: 2, changes: "x" }))).rejects.toThrow();
    // While being prepared the plan is replaced as a draft: no history.
    await w.program.sendPlan(A, clientKey, plan("Borrador 2"), `svcplan_${SVC}`, SVC);
    expect(versionsOf(w)).toEqual([]);
    expect(w.d1.query("SELECT version FROM coach_plans")[0]?.version).toBe(1);
  });

  it("a plain re-send of a plan the client already sees also becomes a new version (the history is never overwritten)", async () => {
    const w = setup();
    const clientKey = await deliverFirst(w);
    const res = await w.program.sendPlan(A, clientKey, plan("Plan corregido"), `svcplan_${SVC}`);
    expect(res).toMatchObject({ ok: true, notified: true, version: 2 });
    expect(versionsOf(w).map((r) => r.version)).toEqual([1, 2]);
    expect((await w.program.plans(A))[0]).toMatchObject({ version: 2, plan: { title: "Plan corregido" } });
  });

  it("stops at the limit of versions", async () => {
    const w = setup();
    const clientKey = await deliverFirst(w);
    w.d1.execSql("UPDATE coach_plans SET version = ?", CHAT_LIMITS.planVersions);
    // The app's own limit is the same: a version past it can't even be built.
    await expect(w.program.sendPlanVersion(A, clientKey, SVC, plan("Plan", { version: CHAT_LIMITS.planVersions + 1, changes: "x" }))).rejects.toThrow("bad_plan:planVersion");
    // The server refuses it on its own too (a plain re-send would be version 31).
    await expect(w.program.sendPlan(A, clientKey, plan("Plan"), `svcplan_${SVC}`)).rejects.toThrow();
    expect(w.d1.query("SELECT version FROM coach_plans")[0]?.version).toBe(CHAT_LIMITS.planVersions);
  });

  it("another client can't list or open these versions; a withdrawn plan's versions are gone", async () => {
    const w = setup();
    const clientKey = await deliverFirst(w);
    await w.program.sendPlanVersion(A, clientKey, SVC, plan("Plan", { version: 2, changes: "Cambio" }));
    expect(await w.call(handleChatPlanVersions, B, { id: `svcplan_${SVC}` })).toMatchObject({ status: 404 });
    expect(await w.call(handleChatPlanVersion, B, { id: `svcplan_${SVC}`, version: 1 })).toMatchObject({ status: 404 });
    expect(await w.call(handleChatPlanVersion, A, { id: `svcplan_${SVC}`, version: 7 })).toMatchObject({ status: 404 });
    await w.program.deletePlan(A, `svcplan_${SVC}`);
    expect(versionsOf(w)).toEqual([]);
    expect(await w.call(handleChatPlanVersions, A, { id: `svcplan_${SVC}` })).toMatchObject({ status: 404 });
  });

  it("«Borrar mis datos del plan» and the account deletion take every version", async () => {
    for (const how of ["service", "account"] as const) {
      const w = setup();
      const clientKey = await deliverFirst(w);
      await w.program.sendPlanVersion(A, clientKey, SVC, plan("Plan", { version: 2, changes: "Cambio" }));
      expect(versionsOf(w)).toHaveLength(2);
      if (how === "service") await deleteServiceIntake(w.env.DB, SVC);
      else await deleteAccount(w.env.DB, `acct-${A}`, { appUserId: A, now: NOW });
      expect(versionsOf(w), how).toEqual([]);
    }
  });
});
