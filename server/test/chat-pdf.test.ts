/**
 * PDF files and plan gating in the chat (docs/CHAT_PLANES_PDF.md): only clients with a personalized plan get in
 * (decided by the server); Marcos's program checks and seals a PDF in parts, the server stores ciphertext it cannot
 * read, the phone downloads, opens and verifies it; other clients, wrong kinds, broken uploads and big files are refused.
 */
import { describe, expect, it } from "vitest";
import { CoachClient, createCoachKeys, publicKeys } from "../../coach-app/src/core";
import { type ChatDeps, fetchChatPdf, loadChat, startChat } from "../../src/lib/chatClient";
import { encodeText } from "../../src/lib/chatPayload";
import { PDF_MAX_BYTES, PDF_PART_BYTES } from "../../src/lib/chatPdf";
import { generateBoxKeys, seal } from "../../src/lib/e2e";
import { deleteAccount } from "../src/lib/accounts";
import { bytesToBase64Url } from "../src/lib/base64url";
import { HttpError } from "../src/lib/http";
import { cleanup, RETENTION } from "../src/lib/usage";
import {
  handleChatFile,
  handleChatInfo,
  handleChatKey,
  handleChatList,
  handleChatPlans,
  handleChatRead,
  handleChatSend,
  handleCoachFilePart,
  handleCoachMessages,
  handleCoachSend,
  handleCoachThreads,
} from "../src/routes/chat";
import { FakeD1 } from "./helpers/d1";
import { auth, DAY_MS, makeEnv, NOW, seedPlan } from "./helpers/setup";

const random = (n: number) => crypto.getRandomValues(new Uint8Array(n));
const A = "cf_pdf_client_a";
const B = "cf_pdf_client_b";

const pdfBytes = (size: number) => {
  const out = new Uint8Array(size);
  for (let at = 0; at < size; at += 65_536) out.set(random(Math.min(65_536, size - at)), at);
  out.set(new TextEncoder().encode("%PDF-1.7\n"), 0);
  return out;
};

type Route = (r: Request, e: never, d?: { now?: () => number; fetchImpl?: typeof fetch }) => Promise<Response>;

function setup() {
  const coachKeys = createCoachKeys(random);
  const pub = publicKeys(coachKeys);
  const { d1, env } = makeEnv({ CHAT_ENABLED: "true", COACH_APP_PUBLIC_KEY: pub.COACH_APP_PUBLIC_KEY, COACH_BOX_KEY: pub.COACH_BOX_KEY });
  for (const id of [A, B]) d1.execSql("INSERT INTO accounts (id, app_user_id, created_at) VALUES (?, ?, ?)", `acct-${id}`, id, NOW);
  const routes: Record<string, Route> = {
    "/v1/coach-app/threads": handleCoachThreads as Route,
    "/v1/coach-app/messages": handleCoachMessages as Route,
    "/v1/coach-app/send": handleCoachSend as Route,
    "/v1/coach-app/file-part": handleCoachFilePart as Route,
  };
  const fetchImpl = (async (url: string, init?: RequestInit) =>
    routes[new URL(url).pathname]!(new Request(url, init), env as never, { now: () => NOW, fetchImpl: (async () => new Response("{}")) as unknown as typeof fetch })) as unknown as typeof fetch;
  const program = new CoachClient("https://w.test", coachKeys, random, fetchImpl, () => NOW);
  const call = async (h: unknown, who: string, body: unknown) => {
    const res = await (h as Route)(new Request("https://w.test/x", { method: "POST", headers: { "Content-Type": "application/json", ...(await auth(who)) }, body: JSON.stringify(body) }), env as never, { now: () => NOW }).catch((e: HttpError) => e);
    return res instanceof Response ? { status: res.status, data: (await res.json()) as Record<string, unknown> } : { status: res.status, code: res.code };
  };
  const phone = generateBoxKeys(random);
  const deps = (who: string, keys = phone): ChatDeps => ({
    random,
    keys: async () => keys,
    info: async () => (await call(handleChatInfo, who, {})).data as never,
    registerKey: (k) => call(handleChatKey, who, { publicKey: k }),
    send: async () => ({ seq: 0, createdAt: 0 }),
    list: async (after) => (await call(handleChatList, who, { after })).data as never,
    read: (upTo) => call(handleChatRead, who, { upTo }),
    file: async (id, idx) => {
      const r = await call(handleChatFile, who, { id, idx });
      if (r.status !== 200) throw new Error(String((r as { code?: string }).code));
      return r.data as never;
    },
    // Trust on first use over memory (the app keeps it in secure storage): the coach key this test world publishes.
    coachKeyPin: (() => {
      let seen: string | null = null;
      return { pinned: "", get: async () => seen, set: async (k: string) => void (seen = k) };
    })(),
  });
  return { d1, env, pub, program, call, phone, deps };
}

describe("the chat is for clients with a plan", () => {
  it("refuses everything without a bought personalized plan; the server decides", async () => {
    const w = setup();
    for (const h of [handleChatKey, handleChatSend, handleChatList, handleChatRead, handleChatFile]) {
      expect(await w.call(h, A, { publicKey: w.phone.publicKey })).toMatchObject({ status: 403, code: "plan_required" });
    }
    // The diets already delivered stay readable: the plans list and the coach's public key (info) are not gated.
    expect((await w.call(handleChatInfo, A, {})).status).toBe(200);
    expect((await w.call(handleChatPlans, A, {})).status).toBe(200);
  });

  it("who counts: a plan waiting for its form, in review, delivered, active, paused or finished recently; not challenges, refunds or not viable", async () => {
    for (const state of ["form_pending", "in_review", "delivered", "active", "paused"]) {
      const w = setup();
      seedPlan(w.d1, A, state);
      expect((await w.call(handleChatList, A, {})).status, state).toBe(200);
    }
    const recent = setup();
    seedPlan(recent.d1, A, "finished", { updatedAt: NOW - 5 * DAY_MS });
    expect((await recent.call(handleChatList, A, {})).status).toBe(200);

    const refused: [string, () => ReturnType<typeof setup>][] = [
      ["a 28-day challenge", () => { const w = setup(); seedPlan(w.d1, A, "active", { kind: "guide" }); return w; }],
      ["a refunded plan", () => { const w = setup(); seedPlan(w.d1, A, "active", { refunded: true }); return w; }],
      ["not viable", () => { const w = setup(); seedPlan(w.d1, A, "not_viable"); return w; }],
      ["deleted", () => { const w = setup(); seedPlan(w.d1, A, "deleted"); return w; }],
      ["finished long ago", () => { const w = setup(); seedPlan(w.d1, A, "finished", { updatedAt: NOW - 40 * DAY_MS }); return w; }],
      // DM-02: the chat stays open for writing 7 days after the plan finished, not 30.
      ["finished 8 days ago", () => { const w = setup(); seedPlan(w.d1, A, "finished", { updatedAt: NOW - 8 * DAY_MS }); return w; }],
      ["someone else's plan", () => { const w = setup(); seedPlan(w.d1, B, "active"); return w; }],
    ];
    for (const [name, make] of refused) {
      expect(await make().call(handleChatList, A, {}), name).toMatchObject({ status: 403, code: "plan_required" });
    }
  });
});

describe("PDF from Marcos", () => {
  it("round trip: checked, cut in parts, sealed, stored unreadable, downloaded, opened and verified on the phone", async () => {
    const w = setup();
    seedPlan(w.d1, A);
    const d = w.deps(A);
    const session = await startChat(d);
    const inbox = await w.program.messages(A);
    const file = pdfBytes(PDF_PART_BYTES * 2 + 1234);
    const sent = await w.program.sendPdf(A, inbox.clientKey, "C:\\Dietas\\Plan de Rosa semana 1.pdf", file);
    expect(sent.seq).toBeGreaterThan(0);
    expect(w.d1.query("SELECT COUNT(*) AS n FROM chat_file_parts")[0]?.n).toBe(3);
    // The server keeps no readable PDF, no name.
    expect(JSON.stringify(w.d1.query("SELECT box FROM chat_file_parts"))).not.toContain("%PDF");
    expect(JSON.stringify(w.d1.query("SELECT box FROM chat_messages"))).not.toContain("Rosa");

    const [m] = await loadChat(d, session);
    expect(m).toMatchObject({ sender: "coach", kind: "pdf", ok: true, pdf: { name: "Plan de Rosa semana 1.pdf", size: file.length, parts: 3 } });
    const seen: number[] = [];
    const got = await fetchChatPdf(d, session, m!.id, m!.pdf!, (n) => seen.push(n));
    expect(Buffer.from(got).equals(Buffer.from(file))).toBe(true);
    expect(seen).toEqual([1, 2, 3]);
    // Marcos sees it in his history too.
    expect((await w.program.messages(A)).messages.at(-1)).toMatchObject({ kind: "pdf", ok: true, pdf: { name: "Plan de Rosa semana 1.pdf" } });
  });

  it("the program refuses what is not a PDF, is empty or over 10 MB before anything leaves the PC", async () => {
    const w = setup();
    seedPlan(w.d1, A);
    await w.call(handleChatKey, A, { publicKey: w.phone.publicKey });
    const inbox = await w.program.messages(A);
    await expect(w.program.sendPdf(A, inbox.clientKey, "foto.pdf", new TextEncoder().encode("GIF89a not a pdf at all"))).rejects.toThrow("not_pdf");
    await expect(w.program.sendPdf(A, inbox.clientKey, "x.pdf", new Uint8Array())).rejects.toThrow("empty");
    await expect(w.program.sendPdf(A, inbox.clientKey, "x.pdf", pdfBytes(PDF_MAX_BYTES + 1))).rejects.toThrow("too_big");
    expect(w.d1.query("SELECT COUNT(*) AS n FROM chat_file_parts")[0]?.n).toBe(0);
  });

  it("the phone refuses a file whose parts were changed or swapped", async () => {
    const w = setup();
    seedPlan(w.d1, A);
    const d = w.deps(A);
    const session = await startChat(d);
    const inbox = await w.program.messages(A);
    await w.program.sendPdf(A, inbox.clientKey, "dieta.pdf", pdfBytes(PDF_PART_BYTES + 10));
    const [m] = await loadChat(d, session);
    // The server swaps the two parts: each still opens, but the whole no longer matches its hash.
    w.d1.execSql("UPDATE chat_file_parts SET idx = 9 WHERE idx = 0");
    w.d1.execSql("UPDATE chat_file_parts SET idx = 0 WHERE idx = 1");
    w.d1.execSql("UPDATE chat_file_parts SET idx = 1 WHERE idx = 9");
    await expect(fetchChatPdf(d, session, m!.id, m!.pdf!)).rejects.toThrow("bad_pdf");
  });

  it("a client cannot send a file; a message needs all its parts; another client cannot download it", async () => {
    const w = setup();
    seedPlan(w.d1, A);
    seedPlan(w.d1, B);
    await w.call(handleChatKey, A, { publicKey: w.phone.publicKey });
    const other = generateBoxKeys(random);
    await w.call(handleChatKey, B, { publicKey: other.publicKey });
    const box = seal(encodeText("x"), w.phone, [w.pub.COACH_BOX_KEY, w.phone.publicKey], random);
    expect(await w.call(handleChatSend, A, { id: bytesToBase64Url(random(18)), kind: "pdf", box })).toMatchObject({ status: 403, code: "coach_only" });

    // Only two of three parts are up: the message is refused.
    const inbox = await w.program.messages(A);
    const id = bytesToBase64Url(random(18));
    const coachKeys = (w.program as never as { keys: { box: { publicKey: string; secretKey: string } } }).keys.box;
    const request = (w.program as never as { request: (p: string, b: unknown) => Promise<unknown> }).request.bind(w.program);
    await request("/v1/coach-app/file-part", { client: A, id, idx: 0, total: 3, box: seal(random(100), coachKeys, [inbox.clientKey, coachKeys.publicKey], random) });
    await request("/v1/coach-app/file-part", { client: A, id, idx: 2, total: 3, box: seal(random(100), coachKeys, [inbox.clientKey, coachKeys.publicKey], random) });
    const header = seal(encodeText("{}"), coachKeys, [inbox.clientKey, coachKeys.publicKey], random);
    await expect(request("/v1/coach-app/send", { client: A, id, kind: "pdf", box: header })).rejects.toMatchObject({ code: "file_incomplete" });
    // A part with a wrong index or count, or sealed for nobody who can read it.
    await expect(request("/v1/coach-app/file-part", { client: A, id, idx: 3, total: 3, box: header })).rejects.toMatchObject({ code: "bad_request" });
    await expect(request("/v1/coach-app/file-part", { client: A, id, idx: 0, total: 99, box: header })).rejects.toMatchObject({ code: "bad_request" });
    await expect(request("/v1/coach-app/file-part", { client: A, id, idx: 1, total: 3, box: seal(random(100), coachKeys, [coachKeys.publicKey], random) })).rejects.toMatchObject({ code: "wrong_recipient" });
    // The missing one arrives and it goes through; B cannot download A's file, nor A a file never attached to a message.
    await request("/v1/coach-app/file-part", { client: A, id, idx: 1, total: 3, box: seal(random(100), coachKeys, [inbox.clientKey, coachKeys.publicKey], random) });
    await request("/v1/coach-app/send", { client: A, id, kind: "pdf", box: header });
    expect((await w.call(handleChatFile, A, { id, idx: 0 })).status).toBe(200);
    expect(await w.call(handleChatFile, B, { id, idx: 0 })).toMatchObject({ status: 404 });
    expect(await w.call(handleChatFile, A, { id: bytesToBase64Url(random(18)), idx: 0 })).toMatchObject({ status: 404 });
    // The id of a sent message cannot take more parts.
    await expect(request("/v1/coach-app/file-part", { client: A, id, idx: 0, total: 3, box: header })).rejects.toMatchObject({ code: "id_in_use" });
  });

  it("a client's stored files have a cap, and old ones and orphans are deleted with the account", async () => {
    const w = setup();
    seedPlan(w.d1, A);
    await w.call(handleChatKey, A, { publicKey: w.phone.publicKey });
    const inbox = await w.program.messages(A);
    // 72 MB of ciphertext already stored for A: one more part is refused.
    w.d1.execSql("INSERT INTO chat_files (id, app_user_id, total, bytes, created_at) VALUES ('old-file-0000000001', ?, 1, 72000000, ?)", A, NOW);
    const coachKeys = (w.program as never as { keys: { box: { publicKey: string; secretKey: string } } }).keys.box;
    const request = (w.program as never as { request: (p: string, b: unknown) => Promise<unknown> }).request.bind(w.program);
    await expect(
      request("/v1/coach-app/file-part", { client: A, id: bytesToBase64Url(random(18)), idx: 0, total: 1, box: seal(random(100), coachKeys, [inbox.clientKey, coachKeys.publicKey], random) }),
    ).rejects.toMatchObject({ code: "too_many_files" });
    w.d1.execSql("DELETE FROM chat_files");

    // A real one, then retention: after its days the message and parts go; an upload with no message goes after a day.
    await w.program.sendPdf(A, inbox.clientKey, "dieta.pdf", pdfBytes(1000));
    const orphan = bytesToBase64Url(random(18));
    await request("/v1/coach-app/file-part", { client: A, id: orphan, idx: 0, total: 2, box: seal(random(100), coachKeys, [inbox.clientKey, coachKeys.publicKey], random) });
    await cleanup(w.env.DB, NOW + 2 * DAY_MS);
    expect(w.d1.query("SELECT COUNT(*) AS n FROM chat_file_parts")[0]?.n).toBe(1);
    await cleanup(w.env.DB, NOW + (RETENTION.chatPdfDays + 1) * DAY_MS);
    expect(w.d1.query("SELECT COUNT(*) AS n FROM chat_messages")[0]?.n).toBe(0);
    expect(w.d1.query("SELECT COUNT(*) AS n FROM chat_file_parts")[0]?.n).toBe(0);
    expect(w.d1.query("SELECT COUNT(*) AS n FROM chat_files")[0]?.n).toBe(0);

    await w.program.sendPdf(A, inbox.clientKey, "otra.pdf", pdfBytes(1000));
    await deleteAccount(w.env.DB, `acct-${A}`, { appUserId: A, now: NOW });
    expect(w.d1.query("SELECT COUNT(*) AS n FROM chat_file_parts")[0]?.n).toBe(0);
    expect(w.d1.query("SELECT COUNT(*) AS n FROM chat_files")[0]?.n).toBe(0);
    expect(w.d1.query("SELECT COUNT(*) AS n FROM chat_messages")[0]?.n).toBe(0);
  });
});

describe("migration 0019", () => {
  it("rebuilds chat_messages keeping every message and its seq, and now accepts the pdf kind", () => {
    const d1 = new FakeD1({ upTo: "0018_plan_intakes.sql" });
    d1.execSql("INSERT INTO chat_messages (seq, id, app_user_id, sender, kind, box, bytes, created_at) VALUES (7, 'm-old-0000000000001', 'u', 'client', 'audio', '{}', 2, 1)");
    d1.migrate("0019_chat_pdf.sql");
    expect(d1.query("SELECT seq, kind FROM chat_messages")).toEqual([{ seq: 7, kind: "audio" }]);
    d1.execSql("INSERT INTO chat_messages (id, app_user_id, sender, kind, box, bytes, created_at) VALUES ('m-new-0000000000001', 'u', 'coach', 'pdf', '{}', 2, 2)");
    expect(d1.query("SELECT seq FROM chat_messages WHERE kind = 'pdf'")).toEqual([{ seq: 8 }]);
    expect(() => d1.execSql("INSERT INTO chat_messages (id, app_user_id, sender, kind, box, bytes, created_at) VALUES ('m-bad-00000000000001', 'u', 'coach', 'exe', '{}', 2, 2)")).toThrow();
  });
});
