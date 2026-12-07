/**
 * Chat with the coach (routes/chat.ts, docs/CENTRAL_COACH.md batch C2): off by default; a client needs a session and
 * a linked account; only boxes from the registered key and readable by the other side are stored; the coach's
 * program signs every request with a timestamp that can't be reused; replies notify the phone without the text.
 */
import { beforeAll, describe, expect, it } from "vitest";
import type { Env } from "../src/env";
import { deleteAccount } from "../src/lib/accounts";
import { bytesToBase64Url } from "../src/lib/base64url";
import { coachSignedText } from "../src/lib/chat";
import { HttpError } from "../src/lib/http";
import { cleanup, RETENTION } from "../src/lib/usage";
import {
  handleChatInfo,
  handleChatKey,
  handleChatList,
  handleChatRead,
  handleChatSend,
  handleCoachMessages,
  handleCoachRead,
  handleCoachSend,
  handleCoachThreads,
} from "../src/routes/chat";
import { auth, DAY_MS, makeEnv, NOW, seedPlan } from "./helpers/setup";

const CLIENT = "cf_chat_client";
const rand = (n: number) => bytesToBase64Url(crypto.getRandomValues(new Uint8Array(n)));
const COACH_BOX = rand(32);
const CLIENT_BOX = rand(32);

/** A well-formed cf-box-v1 (the server never decrypts, so random bytes of the right sizes are enough). */
const box = (from: string, to: string[], ctBytes = 64) => ({
  v: 1,
  from,
  eph: rand(32),
  nonce: rand(24),
  ct: rand(ctBytes),
  keys: to.map((t) => ({ to: t, nonce: rand(24), key: rand(48) })),
});

let coachKeys: CryptoKeyPair;
let coachPublic = "";
beforeAll(async () => {
  coachKeys = (await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"])) as CryptoKeyPair;
  coachPublic = bytesToBase64Url(new Uint8Array(await crypto.subtle.exportKey("raw", coachKeys.publicKey)));
});

function world(overrides: Partial<Env> = {}) {
  const w = makeEnv({ CHAT_ENABLED: "true", COACH_BOX_KEY: COACH_BOX, COACH_APP_PUBLIC_KEY: coachPublic, ...overrides });
  w.d1.execSql("INSERT INTO accounts (id, app_user_id, created_at) VALUES ('acct-chat', ?, ?)", CLIENT, NOW);
  seedPlan(w.d1, CLIENT);
  return w;
}

type Handler = (r: Request, env: Env, deps?: { now?: () => number; fetchImpl?: typeof fetch }) => Promise<Response>;

async function asClient(h: Handler, env: Env, body: unknown, sub: string | null = CLIENT, now = NOW) {
  const headers: Record<string, string> = { "Content-Type": "application/json", ...(sub ? await auth(sub) : {}) };
  const res = await h(new Request("https://worker.test/v1/chat/x", { method: "POST", headers, body: JSON.stringify(body) }), env, { now: () => now }).catch((e: HttpError) => e);
  return res instanceof Response ? { status: res.status, data: (await res.json()) as Record<string, unknown> } : { status: res.status, code: res.code };
}

let clock = NOW;
async function asCoach(h: Handler, path: string, env: Env, body: unknown, opts: { ts?: number; tamper?: boolean; key?: CryptoKey; fetchImpl?: typeof fetch } = {}) {
  const ts = opts.ts ?? ++clock;
  const text = JSON.stringify(body);
  const bytes = new TextEncoder().encode(text);
  const sig = new Uint8Array(await crypto.subtle.sign({ name: "Ed25519" }, opts.key ?? coachKeys.privateKey, new TextEncoder().encode(await coachSignedText(path, ts, bytes))));
  const request = new Request(`https://worker.test${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Coach-Timestamp": String(ts), "X-Coach-Signature": bytesToBase64Url(sig) },
    body: opts.tamper ? text.replace("}", ',"x":1}') : text,
  });
  const res = await h(request, env, { now: () => NOW, fetchImpl: opts.fetchImpl }).catch((e: HttpError) => e);
  return res instanceof Response ? { status: res.status, data: (await res.json()) as Record<string, unknown> } : { status: res.status, code: res.code };
}

describe("chat with the coach", () => {
  it("off by default: 503 before anything else", async () => {
    const w = makeEnv();
    expect(await asClient(handleChatInfo, w.env, {})).toMatchObject({ status: 503, code: "not_enabled" });
    expect(await asCoach(handleCoachThreads, "/v1/coach-app/threads", w.env, {})).toMatchObject({ status: 503, code: "not_enabled" });
  });

  it("a client needs the session and a linked account", async () => {
    const w = world();
    expect(await asClient(handleChatInfo, w.env, {}, null)).toMatchObject({ status: 401 });
    expect(await asClient(handleChatInfo, w.env, {}, "cf_no_account")).toMatchObject({ status: 403, code: "account_required" });
  });

  it("a whole conversation: key, message, the coach reads and answers, the phone is told without the text", async () => {
    const w = world();
    // coach: who attends this client (audit point 65); without a plan, the default coach.
    expect((await asClient(handleChatInfo, w.env, {})).data).toEqual({ coachBoxKey: COACH_BOX, myKey: null, coach: { id: "marcos", name: "Marcos Feliz" } });
    expect((await asClient(handleChatKey, w.env, { publicKey: CLIENT_BOX })).status).toBe(200);
    // Without a registered key the phone can't send; now it can.
    const sent = await asClient(handleChatSend, w.env, { id: "msg-client-000001", kind: "text", box: box(CLIENT_BOX, [COACH_BOX, CLIENT_BOX]) });
    expect(sent).toMatchObject({ status: 200, data: { seq: 1 } });

    const threads = await asCoach(handleCoachThreads, "/v1/coach-app/threads", w.env, {});
    expect(threads.data?.threads).toEqual([{ client: CLIENT, clientKey: CLIENT_BOX, lastSeq: 1, lastAt: NOW, unread: 1 }]);
    const read = await asCoach(handleCoachMessages, "/v1/coach-app/messages", w.env, { client: CLIENT });
    expect(read.data).toMatchObject({ clientKey: CLIENT_BOX, more: false, messages: [{ seq: 1, sender: "client", kind: "text" }] });

    w.d1.execSql("INSERT INTO push_tokens (app_user_id, token, locale, created_at, updated_at) VALUES (?, 'ExponentPushToken[abcdefghijkl]', 'es', ?, ?)", CLIENT, NOW, NOW);
    const pushes: string[] = [];
    const fetchImpl = (async (_url: string, init?: RequestInit) => {
      pushes.push(String(init?.body));
      return new Response("{}");
    }) as unknown as typeof fetch;
    const reply = await asCoach(handleCoachSend, "/v1/coach-app/send", w.env, { client: CLIENT, id: "msg-coach-0000001", kind: "audio", box: box(COACH_BOX, [CLIENT_BOX, COACH_BOX], 2000) }, { fetchImpl });
    expect(reply).toMatchObject({ status: 200, data: { seq: 2, notified: true } });
    expect(pushes).toHaveLength(1);
    expect(pushes[0]).toContain("te respondió en el chat");
    // Only the notice travels: nothing of the encrypted message.
    expect(JSON.parse(pushes[0]!)[0]).toEqual({ to: "ExponentPushToken[abcdefghijkl]", title: "Marcos Feliz", body: "Marcos Feliz te respondió en el chat.", sound: "default", data: { type: "chat" } });

    await asCoach(handleCoachRead, "/v1/coach-app/read", w.env, { client: CLIENT, upTo: 1 });
    const mine = await asClient(handleChatList, w.env, { after: 0 });
    expect((mine.data?.messages as { sender: string; readAt: number | null }[]).map((m) => [m.sender, m.readAt !== null])).toEqual([
      ["client", true],
      ["coach", false],
    ]);
    await asClient(handleChatRead, w.env, { upTo: 2 });
    expect(w.d1.query("SELECT COUNT(*) AS n FROM chat_messages WHERE read_at IS NULL")[0]?.n).toBe(0);
    // Only what comes after.
    expect(((await asClient(handleChatList, w.env, { after: 1 })).data?.messages as unknown[]).length).toBe(1);
  });

  it("a long history: «latest» returns the newest page and «before» the page before a message, oldest first, with `more` = older exist", async () => {
    const w = world();
    await asClient(handleChatKey, w.env, { publicKey: CLIENT_BOX });
    const stored = JSON.stringify(box(COACH_BOX, [CLIENT_BOX, COACH_BOX]));
    for (let i = 1; i <= 250; i++) w.d1.execSql("INSERT INTO chat_messages (app_user_id, id, sender, kind, box, bytes, created_at) VALUES (?, ?, 'coach', 'text', ?, ?, ?)", CLIENT, `m-${String(i).padStart(14, "0")}`, stored, stored.length, NOW);
    const seqs = (r: { data?: Record<string, unknown> }) => (r.data?.messages as { seq: number }[]).map((m) => m.seq);
    const latest = await asClient(handleChatList, w.env, { latest: true });
    expect(seqs(latest)[0]).toBe(151);
    expect(seqs(latest).at(-1)).toBe(250);
    expect(latest.data?.more).toBe(true);
    const before = await asClient(handleChatList, w.env, { before: 151 });
    expect(seqs(before)[0]).toBe(51);
    expect(seqs(before).at(-1)).toBe(150);
    const first = await asClient(handleChatList, w.env, { before: 51 });
    expect(seqs(first)).toHaveLength(50);
    expect(first.data?.more).toBe(false);
    // The cursor mode is unchanged.
    expect(seqs(await asClient(handleChatList, w.env, { after: 248 }))).toEqual([249, 250]);
  });

  it("coach app: in a 105-message thread the newest page opens first, older ones load with «before», new ones by «after»", async () => {
    const w = world();
    await asClient(handleChatKey, w.env, { publicKey: CLIENT_BOX });
    const stored = JSON.stringify(box(COACH_BOX, [CLIENT_BOX, COACH_BOX]));
    const put = (i: number) => w.d1.execSql("INSERT INTO chat_messages (app_user_id, id, sender, kind, box, bytes, created_at) VALUES (?, ?, 'client', 'text', ?, ?, ?)", CLIENT, `m-${String(i).padStart(14, "0")}`, stored, stored.length, NOW);
    for (let i = 1; i <= 105; i++) put(i);
    const seqs = (r: { data?: Record<string, unknown> }) => (r.data?.messages as { seq: number }[]).map((m) => m.seq);
    // The old window (after = 0) would stop at 100 and hide the newest five.
    const oldest = await asCoach(handleCoachMessages, "/v1/coach-app/messages", w.env, { client: CLIENT, after: 0 });
    expect(seqs(oldest).at(-1)).toBe(100);
    const latest = await asCoach(handleCoachMessages, "/v1/coach-app/messages", w.env, { client: CLIENT, latest: true });
    expect(seqs(latest)[0]).toBe(6);
    expect(seqs(latest).at(-1)).toBe(105);
    expect(latest.data).toMatchObject({ more: true, clientKey: CLIENT_BOX });
    const older = await asCoach(handleCoachMessages, "/v1/coach-app/messages", w.env, { client: CLIENT, before: 6 });
    expect(seqs(older)).toEqual([1, 2, 3, 4, 5]);
    expect(older.data?.more).toBe(false);
    put(106);
    expect(seqs(await asCoach(handleCoachMessages, "/v1/coach-app/messages", w.env, { client: CLIENT, after: 105 }))).toEqual([106]);
  });

  it("refuses boxes from another key, not readable by the coach, too big or malformed; a retry stores once", async () => {
    const w = world();
    await asClient(handleChatKey, w.env, { publicKey: CLIENT_BOX });
    expect(await asClient(handleChatSend, w.env, { id: "msg-client-000002", kind: "text", box: box(rand(32), [COACH_BOX]) })).toMatchObject({ code: "wrong_sender" });
    expect(await asClient(handleChatSend, w.env, { id: "msg-client-000003", kind: "text", box: box(CLIENT_BOX, [CLIENT_BOX]) })).toMatchObject({ code: "wrong_recipient" });
    expect(await asClient(handleChatSend, w.env, { id: "msg-client-000004", kind: "text", box: box(CLIENT_BOX, [COACH_BOX], 13_000) })).toMatchObject({ status: 400 });
    expect(await asClient(handleChatSend, w.env, { id: "msg-client-000005", kind: "video", box: box(CLIENT_BOX, [COACH_BOX]) })).toMatchObject({ status: 400 });
    expect(await asClient(handleChatSend, w.env, { id: "x", kind: "text", box: box(CLIENT_BOX, [COACH_BOX]) })).toMatchObject({ status: 400 });
    const b = box(CLIENT_BOX, [COACH_BOX]);
    const first = await asClient(handleChatSend, w.env, { id: "msg-client-000006", kind: "text", box: b });
    const again = await asClient(handleChatSend, w.env, { id: "msg-client-000006", kind: "text", box: b }, CLIENT, NOW + 1000);
    expect(again.data?.seq).toBe(first.data?.seq);
    expect(w.d1.query("SELECT COUNT(*) AS n FROM chat_messages")[0]?.n).toBe(1);
  });

  it("the coach's program: wrong key, replay, old clock and a changed body are refused", async () => {
    const w = world();
    const other = (await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"])) as CryptoKeyPair;
    expect(await asCoach(handleCoachThreads, "/v1/coach-app/threads", w.env, {}, { key: other.privateKey })).toMatchObject({ status: 401, code: "coach_unauthorized" });
    expect(await asCoach(handleCoachThreads, "/v1/coach-app/threads", w.env, { a: 1 }, { tamper: true })).toMatchObject({ status: 401, code: "coach_unauthorized" });
    expect(await asCoach(handleCoachThreads, "/v1/coach-app/threads", w.env, {}, { ts: NOW - 10 * 60 * 1000 })).toMatchObject({ status: 401, code: "coach_clock" });
    const ts = ++clock;
    expect((await asCoach(handleCoachThreads, "/v1/coach-app/threads", w.env, {}, { ts })).status).toBe(200);
    expect(await asCoach(handleCoachThreads, "/v1/coach-app/threads", w.env, {}, { ts })).toMatchObject({ status: 401, code: "coach_replay" });
    // Without the coach's key configured the program can't do anything.
    expect(await asCoach(handleCoachThreads, "/v1/coach-app/threads", world({ COACH_APP_PUBLIC_KEY: "" }).env, {})).toMatchObject({ status: 503 });
  });

  it("texts kept a year, audios 90 days, everything gone with the account", async () => {
    const w = world();
    const add = (id: string, kind: string, at: number) =>
      w.d1.execSql("INSERT INTO chat_messages (id, app_user_id, sender, kind, box, bytes, created_at) VALUES (?, ?, 'client', ?, '{}', 2, ?)", id, CLIENT, kind, at);
    add("old-text", "text", NOW - (RETENTION.chatTextDays + 1) * DAY_MS);
    add("old-audio", "audio", NOW - (RETENTION.chatAudioDays + 1) * DAY_MS);
    add("new-text", "text", NOW - DAY_MS);
    add("new-audio", "audio", NOW - DAY_MS);
    await cleanup(w.env.DB, NOW);
    expect(w.d1.query("SELECT id FROM chat_messages ORDER BY id")).toEqual([{ id: "new-audio" }, { id: "new-text" }]);
    await asClient(handleChatKey, w.env, { publicKey: CLIENT_BOX });
    await deleteAccount(w.env.DB, "acct-chat", { appUserId: CLIENT, now: NOW });
    expect(w.d1.query("SELECT COUNT(*) AS n FROM chat_messages")[0]?.n).toBe(0);
    expect(w.d1.query("SELECT COUNT(*) AS n FROM chat_keys")[0]?.n).toBe(0);
  });
});
