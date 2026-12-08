/**
 * Audit points 53 and 65 on real SQL (migration 0020): the PDF of a plan travels as sealed parts linked to the plan
 * (no chat message, no notice) and the client fetches it from «Mi plan» only while the plan is visible to them; who
 * attends a plan (Marcos or Génesis) is a label the coach's program sets, that the Central lists and the client reads
 * in the chat info, the plan sync and the push notice.
 */
import { beforeAll, describe, expect, it } from "vitest";
import type { Env } from "../src/env";
import { bytesToBase64Url } from "../src/lib/base64url";
import { CHAT_GRACE_DAYS, coachSignedText } from "../src/lib/chat";
import { attendingCoach, coachFullName, coachIdOf } from "../src/lib/coaches";
import { HttpError } from "../src/lib/http";
import { cleanup, RETENTION } from "../src/lib/usage";
import { handleChatFile, handleChatInfo, handleChatPlanFile, handleCoachFilePart, handleCoachPlanDelete, handleCoachPlanPut, handleCoachSend } from "../src/routes/chat";
import { handleCoachServiceCoach, handleCoachServices, handleCoachServiceStatus } from "../src/routes/intake";
import { handlePlansActivate, handlePlansDelete } from "../src/routes/plans";
import type { FakeD1 } from "./helpers/d1";
import { auth, DAY_MS, makeEnv, NOW } from "./helpers/setup";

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

async function asApp(handler: Handler, env: Env, body: unknown, as = OWNER, now = NOW): Promise<Answer> {
  const request = new Request("https://worker.test/v1/x", { method: "POST", headers: { "Content-Type": "application/json", ...(await auth(as)) }, body: JSON.stringify(body) });
  return run(handler, request, env, { now: () => now });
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

const part = (env: Env, body: Record<string, unknown>) => asCoach(handleCoachFilePart, "/v1/coach-app/file-part", env, { client: OWNER, box: coachBox(), ...body });
const planPut = (env: Env, id: string, serviceId: string) => asCoach(handleCoachPlanPut, "/v1/coach-app/plan-put", env, { client: OWNER, id, kind: "full", box: coachBox(), serviceId });

/** A push transport that records what it was asked to send. */
function pushes() {
  const sent: { title: string; body: string }[] = [];
  const fetchImpl = (async (_url: string | URL, init?: RequestInit) => {
    const [msg] = JSON.parse(String(init?.body)) as { title: string; body: string }[];
    sent.push({ title: msg!.title, body: msg!.body });
    return new Response("{}", { status: 200 });
  }) as unknown as typeof fetch;
  return { sent, fetchImpl };
}

describe("plan PDF (point 53): upload linked to a plan", () => {
  it("is stored as the plan's file: no chat message, no notice, and it can never become a chat message", async () => {
    const { d1, env } = world();
    const svc = addService(d1, OWNER, "in_review");
    const planId = `svcplan_${svc}`;
    const id = `planpdf_${svc}`;
    for (const idx of [0, 1]) expect((await part(env, { id, idx, total: 2, planId })).status).toBe(200);
    expect(d1.query("SELECT plan_id, total FROM chat_files WHERE id = ?", id)).toEqual([{ plan_id: planId, total: 2 }]);
    expect(d1.query("SELECT COUNT(*) AS n FROM chat_messages")[0]!.n).toBe(0);
    // The chat's /send refuses a plan's file as a «pdf» message.
    const send = await asCoach(handleCoachSend, "/v1/coach-app/send", env, { client: OWNER, id, kind: "pdf", box: coachBox() });
    expect([send.status, send.json.error]).toEqual([409, "file_incomplete"]);
  });

  it("is replaced on a retried delivery, also with another number of parts; a chat file is not", async () => {
    const { d1, env } = world();
    const svc = addService(d1, OWNER, "in_review");
    const id = `planpdf_${svc}`;
    const planId = `svcplan_${svc}`;
    for (const idx of [0, 1, 2]) await part(env, { id, idx, total: 3, planId });
    expect((await part(env, { id, idx: 0, total: 1, planId })).status).toBe(200);
    expect(d1.query("SELECT total FROM chat_files WHERE id = ?", id)[0]!.total).toBe(1);
    expect(d1.query("SELECT idx FROM chat_file_parts WHERE file_id = ?", id)).toEqual([{ idx: 0 }]);
    // Another plan, a chat file (no planId) or another client may not take over that id.
    expect((await part(env, { id, idx: 0, total: 1, planId: "svcplan_otroplan1" })).json.error).toBe("id_in_use");
    expect((await part(env, { id, idx: 0, total: 1 })).json.error).toBe("id_in_use");
    const chatId = rand(18);
    await part(env, { id: chatId, idx: 0, total: 2 });
    expect((await part(env, { id: chatId, idx: 0, total: 3 })).json.error).toBe("id_in_use");
  });

  it("reaches the client only once the plan is delivered, never another client, and not through the chat's file route", async () => {
    const { d1, env } = world();
    const svc = addService(d1, OWNER, "in_review");
    const id = `planpdf_${svc}`;
    const planId = `svcplan_${svc}`;
    await part(env, { id, idx: 0, total: 1, planId });
    // No plan yet, then a plan still being prepared: not found.
    expect((await asApp(handleChatPlanFile, env, { id, idx: 0 })).status).toBe(404);
    expect((await planPut(env, planId, svc)).status).toBe(200);
    expect((await asApp(handleChatPlanFile, env, { id, idx: 0 })).status).toBe(404);
    expect((await asCoach(handleCoachServiceStatus, "/v1/coach-app/service-status", env, { serviceId: svc, to: "delivered" })).status).toBe(200);
    const got = await asApp(handleChatPlanFile, env, { id, idx: 0 });
    expect(got.status).toBe(200);
    expect(got.json.total).toBe(1);
    expect(got.json.box.from).toBe(COACH_BOX);
    // Not gated by the chat's plan rule (like /v1/chat/plans), but only the owner, and not as a chat file.
    expect((await asApp(handleChatPlanFile, env, { id, idx: 0 }, OTHER)).status).toBe(404);
    expect((await asApp(handleChatFile, env, { id, idx: 0 })).status).toBe(404);
    expect((await asApp(handleChatPlanFile, env, { id, idx: 99 })).status).toBe(400);
    // Withdrawn plan: gone, and its sealed parts with it at once (withdrawn plans keep no content).
    await asCoach(handleCoachPlanDelete, "/v1/coach-app/plan-delete", env, { client: OWNER, id: planId });
    expect((await asApp(handleChatPlanFile, env, { id, idx: 0 })).status).toBe(404);
    expect(d1.query("SELECT COUNT(*) AS n FROM chat_files WHERE id = ?", id)[0]!.n).toBe(0);
    expect(d1.query("SELECT COUNT(*) AS n FROM chat_file_parts WHERE file_id = ?", id)[0]!.n).toBe(0);
  });

  it("goes with «Borrar mis datos del plan», and never takes another plan's PDF", async () => {
    const { d1, env } = world();
    const mine = addService(d1, OWNER, "in_review");
    const keep = addService(d1, OWNER, "in_review");
    for (const svc of [mine, keep]) {
      await part(env, { id: `planpdf_${svc}`, idx: 0, total: 1, planId: `svcplan_${svc}` });
      await planPut(env, `svcplan_${svc}`, svc);
      await asCoach(handleCoachServiceStatus, "/v1/coach-app/service-status", env, { serviceId: svc, to: "delivered" });
    }
    expect((await asApp(handlePlansDelete, env, { serviceId: mine })).status).toBe(200);
    expect(d1.query("SELECT id FROM chat_files").map((r) => r.id)).toEqual([`planpdf_${keep}`]);
    expect(d1.query("SELECT file_id FROM chat_file_parts").map((r) => r.file_id)).toEqual([`planpdf_${keep}`]);
  });

  it("is swept after 90 days, or a day after its plan is gone; a live plan's PDF stays", async () => {
    const { d1, env } = world();
    const live = addService(d1, OWNER, "in_review");
    const orphan = addService(d1, OWNER, "in_review");
    await part(env, { id: `planpdf_${live}`, idx: 0, total: 1, planId: `svcplan_${live}` });
    await planPut(env, `svcplan_${live}`, live);
    await part(env, { id: `planpdf_${orphan}`, idx: 0, total: 1, planId: `svcplan_${orphan}` });
    const files = () => d1.query("SELECT id FROM chat_files ORDER BY id").map((r) => r.id);
    await cleanup(env.DB, NOW + DAY_MS / 2);
    expect(files()).toEqual([`planpdf_${live}`, `planpdf_${orphan}`].sort());
    await cleanup(env.DB, NOW + DAY_MS + 1);
    expect(files()).toEqual([`planpdf_${live}`]);
    // Still in review at 90 days: the service runs, the PDF stays. Once refunded, the 90-day rule applies.
    await cleanup(env.DB, NOW + RETENTION.chatPdfDays * DAY_MS + 1);
    expect(files()).toEqual([`planpdf_${live}`]);
    d1.execSql("UPDATE plan_services SET state = 'refunded' WHERE id = ?", live);
    await cleanup(env.DB, NOW + RETENTION.chatPdfDays * DAY_MS + 1);
    expect(files()).toEqual([]);
    expect(d1.query("SELECT COUNT(*) AS n FROM chat_file_parts")[0]!.n).toBe(0);
  });
});

describe("plan PDF retention (DS-047): kept while the service runs, plus the chat's CHAT_GRACE_DAYS (7, DM-02)", () => {
  /** A delivered plan with its PDF, in `state` with the given last day. */
  async function planWithPdf(env: Env, d1: FakeD1, state: string, endDate: string | null): Promise<string> {
    const svc = addService(d1, OWNER, "in_review");
    await part(env, { id: `planpdf_${svc}`, idx: 0, total: 1, planId: `svcplan_${svc}` });
    await planPut(env, `svcplan_${svc}`, svc);
    d1.execSql("UPDATE plan_services SET state = ?, start_date = '2026-01-01', end_date = ? WHERE id = ?", state, endDate, svc);
    return `planpdf_${svc}`;
  }
  const files = (d1: FakeD1) => d1.query("SELECT id FROM chat_files ORDER BY id").map((r) => r.id as string);
  const parts = (d1: FakeD1) => d1.query("SELECT file_id FROM chat_file_parts ORDER BY file_id").map((r) => r.file_id as string);
  const LATER = NOW + 120 * DAY_MS; // past the 90 days after upload
  const dayOf = (ms: number) => new Date(ms - 4 * 3600 * 1000).toISOString().slice(0, 10);

  it("keeps an active or paused plan's PDF past 90 days", async () => {
    const { d1, env } = world();
    const active = await planWithPdf(env, d1, "active", dayOf(LATER + 10 * DAY_MS));
    const paused = await planWithPdf(env, d1, "paused", dayOf(NOW + 40 * DAY_MS));
    const delivered = await planWithPdf(env, d1, "delivered", null);
    await cleanup(env.DB, LATER);
    expect(files(d1)).toEqual([active, paused, delivered].sort());
    expect(parts(d1)).toEqual([active, paused, delivered].sort());
  });

  it("keeps a finished plan's PDF for 7 days after its last day (DM-02), then sweeps it", async () => {
    expect(CHAT_GRACE_DAYS).toBe(7);
    const { d1, env } = world();
    const end = dayOf(LATER - 3 * DAY_MS);
    const pdf = await planWithPdf(env, d1, "finished", end);
    await cleanup(env.DB, LATER);
    expect(files(d1)).toEqual([pdf]);
    // 7 days after the last day it is still kept; the day after, gone with its parts.
    await cleanup(env.DB, LATER + (CHAT_GRACE_DAYS - 3) * DAY_MS);
    expect(files(d1)).toEqual([pdf]);
    await cleanup(env.DB, LATER + (CHAT_GRACE_DAYS - 3 + 1) * DAY_MS + 1);
    expect(files(d1)).toEqual([]);
    expect(parts(d1)).toEqual([]);
  });

  it("treats an active service whose last day is long past as finished, even if no phone synced it", async () => {
    const { d1, env } = world();
    const stale = await planWithPdf(env, d1, "active", dayOf(LATER - (CHAT_GRACE_DAYS + 1) * DAY_MS));
    const recent = await planWithPdf(env, d1, "active", dayOf(LATER - (CHAT_GRACE_DAYS - 1) * DAY_MS));
    await cleanup(env.DB, LATER);
    expect(files(d1)).toEqual([recent]);
    expect(files(d1)).not.toContain(stale);
  });

  it("sweeps refunded, not viable or deleted services' PDFs at 90 days as before, never sooner", async () => {
    const { d1, env } = world();
    const pdfs = [await planWithPdf(env, d1, "refunded", null), await planWithPdf(env, d1, "not_viable", null), await planWithPdf(env, d1, "deleted", null)];
    await cleanup(env.DB, NOW + (RETENTION.chatPdfDays - 1) * DAY_MS);
    expect(files(d1)).toEqual([...pdfs].sort());
    await cleanup(env.DB, NOW + RETENTION.chatPdfDays * DAY_MS + 1);
    expect(files(d1)).toEqual([]);
  });

  it("does not let another client's running service keep a PDF", async () => {
    const { d1, env } = world();
    const pdf = await planWithPdf(env, d1, "refunded", null);
    const svc = pdf.replace("planpdf_", "");
    // Another client's active service with the same id cannot exist (primary key), but a plan pointing at another
    // client's service must not count: move the service to the other client.
    d1.execSql("UPDATE plan_services SET app_user_id = ?, state = 'active', end_date = ? WHERE id = ?", OTHER, dayOf(LATER + 30 * DAY_MS), svc);
    await cleanup(env.DB, LATER);
    expect(files(d1)).toEqual([]);
  });
});

describe("two coaches (point 65): who attends a plan", () => {
  it("is set by the coach's program and listed in the Central with the client's phone language", async () => {
    const { d1, env } = world();
    const svc = addService(d1, OWNER, "in_review");
    d1.execSql("INSERT INTO push_tokens (app_user_id, token, locale, is_coach, coach_until, created_at, updated_at) VALUES (?, 'ExponentPushToken[x]', 'en', 0, NULL, ?, ?)", OWNER, NOW, NOW);
    let list = await asCoach(handleCoachServices, "/v1/coach-app/services", env, {});
    expect(list.json.services[0]).toMatchObject({ id: svc, coach: "marcos", locale: "en" });
    const set = await asCoach(handleCoachServiceCoach, "/v1/coach-app/service-coach", env, { serviceId: svc, coach: "genesis" });
    expect(set.json).toEqual({ ok: true, coach: "genesis" });
    list = await asCoach(handleCoachServices, "/v1/coach-app/services", env, {});
    expect(list.json.services[0]).toMatchObject({ coach: "genesis" });
  });

  it("refuses an unknown coach, an unknown or deleted plan, and an unsigned request", async () => {
    const { d1, env } = world();
    const svc = addService(d1, OWNER, "active");
    const gone = addService(d1, OWNER, "deleted");
    expect((await asCoach(handleCoachServiceCoach, "/v1/coach-app/service-coach", env, { serviceId: svc, coach: "admin" })).json.error).toBe("bad_request");
    expect((await asCoach(handleCoachServiceCoach, "/v1/coach-app/service-coach", env, { serviceId: "svc-nadie-123", coach: "genesis" })).status).toBe(404);
    expect((await asCoach(handleCoachServiceCoach, "/v1/coach-app/service-coach", env, { serviceId: gone, coach: "genesis" })).status).toBe(404);
    const unsigned = new Request("https://worker.test/v1/coach-app/service-coach", { method: "POST", body: JSON.stringify({ serviceId: svc, coach: "genesis" }) });
    expect((await run(handleCoachServiceCoach, unsigned, env, { now: () => NOW })).status).toBe(401);
    expect(d1.query("SELECT coach FROM plan_services WHERE id = ?", svc)[0]!.coach).toBeNull();
  });

  it("is what the client's chat info says: the newest plan that is not refunded or deleted, else Marcos", async () => {
    const { d1, env } = world();
    expect((await asApp(handleChatInfo, env, {})).json.coach).toEqual({ id: "marcos", name: "Marcos Feliz" });
    addService(d1, OWNER, "finished", { coach: "marcos", createdAt: NOW - 3 * DAY_MS });
    addService(d1, OWNER, "active", { coach: "genesis", createdAt: NOW - 2 * DAY_MS });
    addService(d1, OWNER, "refunded", { coach: "marcos", createdAt: NOW - DAY_MS });
    expect((await asApp(handleChatInfo, env, {})).json.coach).toEqual({ id: "genesis", name: "Génesis Vargas" });
    expect(await attendingCoach(env.DB, OTHER)).toBe("marcos");
    expect(coachIdOf("hacker")).toBe("marcos");
    expect(coachFullName({ ...env, COACH_NAME: "Marcos F." }, "marcos")).toBe("Marcos F.");
  });

  it("names the attending coach in the push notice", async () => {
    const { d1, env } = world();
    const svc = addService(d1, OWNER, "in_review", { coach: "genesis" });
    d1.execSql("INSERT INTO push_tokens (app_user_id, token, locale, is_coach, coach_until, created_at, updated_at) VALUES (?, 'ExponentPushToken[x]', 'es', 0, NULL, ?, ?)", OWNER, NOW, NOW);
    await planPut(env, `svcplan_${svc}`, svc);
    const push = pushes();
    expect((await asCoach(handleCoachServiceStatus, "/v1/coach-app/service-status", env, { serviceId: svc, to: "delivered" }, push.fetchImpl)).json.notified).toBe(true);
    expect(push.sent).toEqual([{ title: "Génesis Vargas", body: "Génesis Vargas te envió un plan." }]);
  });

  it("travels with the synced service as a label, outside the signed fields", async () => {
    const { d1, env } = world();
    const svc = addService(d1, OWNER, "delivered", { coach: "genesis" });
    const res = await asApp(handlePlansActivate, env, { serviceId: svc, startDate: "2026-10-01" });
    expect(res.status).toBe(200);
    expect(res.json.service.coach).toBe("genesis");
    expect(res.json.service.signature).toEqual(expect.any(String));
  });
});
