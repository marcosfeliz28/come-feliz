/**
 * Fixes for the Gemini audit of commit 0d9cdab: terms and deletion page honesty (G01, T01, T05), account deletion and
 * push tokens (G02), the program reading the NEWEST messages of a long thread (G03), the PDF quota of the file being
 * uploaded (G04) and the per-client opt-out of the assistant (G05).
 */
import { describe, expect, it } from "vitest";
import { assistantEnabled } from "../src/env";
import { renderLegalPage } from "../src/pages/legal";
import { deleteAccount } from "../src/lib/accounts";
import { bytesToBase64Url } from "../src/lib/base64url";
import { coachSignedText } from "../src/lib/chat";
import type { HttpError } from "../src/lib/http";
import { handleCoachFilePart, handleCoachMessages } from "../src/routes/chat";
import { assistantApi, autoRound, latestMessages, type AssistantHost } from "../../coach-app/src/assistantMain";
import { cleanAssistant, DEFAULT_ASSISTANT, type AssistantSettings } from "../../coach-app/src/assistant";
import type { CoachClient, OpenedMessage } from "../../coach-app/src/core";
import type { Env } from "../src/env";
import { makeEnv, NOW, seedPlan } from "./helpers/setup";

/* ---------- G01 / T01 / T05: terms and /delete-account ---------- */

describe("terms: no automatic refunds, no promises", () => {
  const { env } = makeEnv({ CONTACT_EMAIL: "hola@example.com" });
  const FORBIDDEN = [/sin que lo pidas/i, /te devolvemos todo/i, /al pie de la letra/i, /to the letter/i, /without asking/i, /you get all of it back/i, /garantiz/i, /guarante/i];

  it("neither language promises an automatic refund or results «to the letter»", () => {
    for (const lang of ["es", "en"] as const) {
      const page = renderLegalPage("terms", lang, env);
      for (const re of FORBIDDEN) {
        // Only negated uses («no garantiza», «we do not promise or guarantee») are allowed.
        const stripped = page.replace(/no los prometemos ni los garantizamos|no garantiza ninguna/g, "").replace(/we do not promise or guarantee them|does not guarantee any/g, "");
        expect(stripped, `${lang} ${re}`).not.toMatch(re);
      }
    }
  });

  it("says refunds go through Apple or Google, who decide, and that Marcos only reviews at his discretion", () => {
    const es = renderLegalPage("terms", "es", env);
    const en = renderLegalPage("terms", "en", env);
    expect(es).toContain("a través de Apple o Google");
    expect(es).toContain("no hay devoluciones automáticas");
    expect(es).toContain("a su criterio");
    expect(en).toContain("go through Apple or Google");
    expect(en).toContain("no refund is automatic");
    expect(en).toContain("at his discretion");
  });

  it("the effective date is 9 December 2026 on every public page (L1-11 / ADENDA edition)", () => {
    for (const kind of ["privacy", "terms", "support", "data", "delete-account"] as const) {
      expect(renderLegalPage(kind, "es", env)).toContain("Vigente desde el 9 de diciembre de 2026");
      expect(renderLegalPage(kind, "en", env)).toContain("Effective December 9, 2026");
      expect(renderLegalPage(kind, "es", env)).not.toContain("29 de noviembre de 2026");
      expect(renderLegalPage(kind, "en", env)).not.toContain("November 29, 2026");
    }
  });
});

describe("/delete-account lists what deleteAccount deletes", () => {
  const USER = "cf_gem_delete";
  const { env } = makeEnv();

  it("both languages name every kind of data", () => {
    const es = renderLegalPage("delete-account", "es", env);
    for (const t of ["Tu cuenta", "planes y retos", "informes de problemas", "formularios de salud", "mensajes del chat", "archivos del chat (PDF y notas de voz)", "llave de cifrado", "planes que", "notificaciones"]) expect(es, t).toContain(t);
    const en = renderLegalPage("delete-account", "en", env);
    for (const t of ["Your account", "plans and challenges", "Reports about problems", "health and habits forms", "chat messages", "chat files (PDF and voice notes)", "encryption key", "plans", "notification (push) identifier"]) expect(en, t).toContain(t);
  });

  it("deleteAccount really empties each listed table", async () => {
    const w = makeEnv();
    const d = w.d1;
    d.execSql("INSERT INTO accounts (id, app_user_id, created_at) VALUES ('acct-g', ?, ?)", USER, NOW);
    seedPlan(d, USER, "active");
    d.execSql("INSERT INTO chat_messages (id, app_user_id, sender, kind, box, bytes, created_at) VALUES ('mg1', ?, 'client', 'text', '{}', 2, ?)", USER, NOW);
    d.execSql("INSERT INTO chat_files (id, app_user_id, total, bytes, created_at) VALUES ('fg1', ?, 1, 3, ?)", USER, NOW);
    d.execSql("INSERT INTO chat_file_parts (file_id, idx, box) VALUES ('fg1', 0, 'abc')");
    d.execSql("INSERT INTO push_tokens (app_user_id, token, locale, created_at, updated_at) VALUES (?, 'ExponentPushToken[dddddddddddddddddddddd]', 'es', ?, ?)", USER, NOW, NOW);
    await deleteAccount(w.env.DB, "acct-g", { appUserId: USER, now: NOW });
    for (const table of ["accounts", "chat_messages", "chat_files", "chat_file_parts", "chat_keys", "ai_reports", "coach_plans", "push_tokens"]) {
      expect(d.query(`SELECT COUNT(*) AS n FROM ${table}`)[0]?.n, table).toBe(0);
    }
    expect(d.query("SELECT state FROM plan_services WHERE app_user_id = ?", USER).map((r) => r.state)).toEqual(["deleted"]);
  });

  it("a failure removing the push token fails the whole deletion (nothing half done), and the retry finishes", async () => {
    const w = makeEnv();
    w.d1.execSql("INSERT INTO accounts (id, app_user_id, created_at) VALUES ('acct-g', ?, ?)", USER, NOW);
    w.d1.execSql("INSERT INTO push_tokens (app_user_id, token, locale, created_at, updated_at) VALUES (?, 'ExponentPushToken[dddddddddddddddddddddd]', 'es', ?, ?)", USER, NOW, NOW);
    w.d1.fault = (sql) => (sql.includes("DELETE FROM push_tokens") ? new Error("boom") : null);
    await expect(deleteAccount(w.env.DB, "acct-g", { appUserId: USER, now: NOW })).rejects.toThrow("boom");
    expect(w.d1.query("SELECT COUNT(*) AS n FROM accounts")[0]?.n).toBe(1);
    w.d1.fault = null;
    await deleteAccount(w.env.DB, "acct-g", { appUserId: USER, now: NOW });
    expect(w.d1.query("SELECT COUNT(*) AS n FROM accounts")[0]?.n).toBe(0);
  });
});

/* ---------- G03 (server half) and G04 ---------- */

const rand = (n: number) => {
  const out = new Uint8Array(n);
  for (let at = 0; at < n; at += 65_536) crypto.getRandomValues(out.subarray(at, Math.min(n, at + 65_536)));
  return bytesToBase64Url(out);
};
const CLIENT = "cf_gem_chat";
const COACH_BOX = rand(32);
const CLIENT_BOX = rand(32);
let coachKeys: CryptoKeyPair;
let clock = NOW;

async function coachWorld() {
  coachKeys ??= (await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"])) as CryptoKeyPair;
  const pub = bytesToBase64Url(new Uint8Array(await crypto.subtle.exportKey("raw", coachKeys.publicKey)));
  const w = makeEnv({ CHAT_ENABLED: "true", COACH_BOX_KEY: COACH_BOX, COACH_APP_PUBLIC_KEY: pub });
  w.d1.execSql("INSERT INTO chat_keys (app_user_id, box_public_key, updated_at) VALUES (?, ?, ?)", CLIENT, CLIENT_BOX, NOW);
  return w;
}

type Handler = (r: Request, env: Env, deps?: { now?: () => number }) => Promise<Response>;
async function asCoach(h: Handler, path: string, env: Env, body: unknown) {
  const ts = ++clock;
  const bytes = new TextEncoder().encode(JSON.stringify(body));
  const sig = new Uint8Array(await crypto.subtle.sign({ name: "Ed25519" }, coachKeys.privateKey, new TextEncoder().encode(await coachSignedText(path, ts, bytes))));
  const req = new Request(`https://worker.test${path}`, { method: "POST", headers: { "Content-Type": "application/json", "X-Coach-Timestamp": String(ts), "X-Coach-Signature": bytesToBase64Url(sig) }, body: bytes });
  const res = await h(req, env, { now: () => NOW }).catch((e: HttpError) => e);
  return res instanceof Response ? { status: res.status, data: (await res.json()) as Record<string, any> } : { status: res.status, code: (res as HttpError).code };
}

describe("G03: /v1/coach-app/messages supports latest and before", () => {
  it("returns the newest page, then the page before a message, then by cursor", async () => {
    const w = await coachWorld();
    for (let i = 1; i <= 250; i++) w.d1.execSql("INSERT INTO chat_messages (id, app_user_id, sender, kind, box, bytes, created_at) VALUES (?, ?, 'client', 'text', '{}', 2, ?)", `m${i}`, CLIENT, NOW);
    const latest = await asCoach(handleCoachMessages as Handler, "/v1/coach-app/messages", w.env, { client: CLIENT, latest: true });
    expect(latest.data!.messages.map((m: any) => m.seq)).toEqual(Array.from({ length: 100 }, (_, i) => 151 + i));
    expect(latest.data!.more).toBe(true);
    expect(latest.data!.clientKey).toBe(CLIENT_BOX);
    const before = await asCoach(handleCoachMessages as Handler, "/v1/coach-app/messages", w.env, { client: CLIENT, before: 151 });
    expect(before.data!.messages[0].seq).toBe(51);
    expect(before.data!.messages.at(-1).seq).toBe(150);
    const after = await asCoach(handleCoachMessages as Handler, "/v1/coach-app/messages", w.env, { client: CLIENT, after: 249 });
    expect(after.data!.messages.map((m: any) => m.seq)).toEqual([250]);
  });
});

describe("G04: PDF quota counts the bytes of the file being uploaded", () => {
  const part = (bytes: number) => ({ v: 1, from: COACH_BOX, eph: rand(32), nonce: rand(24), ct: rand(Math.floor(bytes * 0.75)), keys: [{ to: CLIENT_BOX, nonce: rand(24), key: rand(48) }, { to: COACH_BOX, nonce: rand(24), key: rand(48) }] });
  const send = (w: Awaited<ReturnType<typeof coachWorld>>, id: string, idx: number, total: number, box: unknown) => asCoach(handleCoachFilePart as Handler, "/v1/coach-app/file-part", w.env, { client: CLIENT, id, idx, total, box });

  it("69.5 MB already stored for this file id plus a 10 MB-class upload is rejected (and a small part that fits is not)", async () => {
    const w = await coachWorld();
    const id = "gem-file-0000000001";
    w.d1.execSql("INSERT INTO chat_files (id, app_user_id, total, bytes, created_at) VALUES (?, ?, 3, 69500000, ?)", id, CLIENT, NOW);
    w.d1.execSql("INSERT INTO chat_file_parts (file_id, idx, box) VALUES (?, 0, 'x')", id);
    const big = part(520_000);
    expect(JSON.stringify(big).length).toBeGreaterThan(510_000);
    expect(await send(w, id, 1, 3, big)).toMatchObject({ status: 409, code: "too_many_files" });
    expect((await send(w, id, 1, 3, part(2_000))).status).toBe(200);
  });

  it("replacing a part only frees that part's own bytes", async () => {
    const w = await coachWorld();
    const id = "gem-file-0000000002";
    const first = part(400_000);
    const len = JSON.stringify(first).length;
    expect((await send(w, id, 0, 3, first)).status).toBe(200);
    // The client is now exactly at the cap: the same part again fits (it replaces itself), a new part does not.
    w.d1.execSql("UPDATE chat_files SET bytes = ? WHERE id = ?", 70_000_000, id);
    w.d1.execSql("UPDATE chat_file_parts SET box = ? WHERE file_id = ? AND idx = 0", "y".repeat(len), id);
    expect((await send(w, id, 0, 3, first)).status).toBe(200);
    w.d1.execSql("UPDATE chat_files SET bytes = ? WHERE id = ?", 70_000_000, id);
    expect(await send(w, id, 1, 3, first)).toMatchObject({ status: 409, code: "too_many_files" });
  });
});

/* ---------- G03 (program) ---------- */

let seqN = 0;
const DAY = 86_400_000;
const text = (sender: "client" | "coach", t: string, seq: number): OpenedMessage => ({ seq, id: `g${seq}`, sender, kind: "text", createdAt: NOW - (3000 - seq) * 1000, readAt: null, ok: true, text: t });

/** A fake of the server's /messages semantics over a long thread (page of 100, `latest`, `before`, `after`). */
function longThread(total: number, lastText: string) {
  const all: OpenedMessage[] = Array.from({ length: total }, (_, i) => text("client", i + 1 === total ? lastText : `mensaje ${i + 1}`, i + 1));
  const calls: unknown[] = [];
  const client = {
    messages: async (_id: string, after = 0, window?: { latest?: boolean; before?: number }) => {
      calls.push({ after, window });
      const page = window?.latest ? all.slice(-100) : window?.before !== undefined ? all.filter((m) => m.seq < window.before!).slice(-100) : all.filter((m) => m.seq > after).slice(0, 100);
      return { messages: page, more: window?.latest ? total > 100 : page.length === 100 && page[page.length - 1]!.seq < total, clientKey: "k" };
    },
    request: async () => {
      throw new Error("no server call expected");
    },
    sendText: async () => undefined,
  } as unknown as CoachClient;
  return { client, calls };
}

const hostFor = (client: CoachClient, assistant: AssistantSettings) => {
  const state = { assistant };
  const notes: string[] = [];
  const h: AssistantHost = { client: () => client, assistant: () => state.assistant, setAssistant: async (n) => void (state.assistant = n), names: () => ({}), notes: () => ({}), tags: () => ({}), notify: (b) => void notes.push(b), now: () => NOW + DAY };
  return { h, state, notes };
};

describe("G03: the program reads the most recent window", () => {
  it("a 2,005-message thread whose LAST message has a crisis word: it is seen (one request, no paging from the start)", async () => {
    const { client, calls } = longThread(2005, "Ya no quiero vivir");
    const { messages } = await latestMessages(client, "c1");
    expect(messages.at(-1)).toMatchObject({ seq: 2005, text: "Ya no quiero vivir" });
    expect(messages.length).toBeLessThanOrEqual(60);
    expect(calls).toEqual([{ after: 0, window: { latest: true } }]);

    const w = hostFor(client, { ...DEFAULT_ASSISTANT });
    await autoRound(w.h, [{ client: "c1", lastAt: NOW, unread: 1, lastSeq: 2005 }]);
    expect(w.state.assistant.flags).toEqual([expect.objectContaining({ client: "c1", seq: 2005, category: "crisis", urgent: true })]);
    expect(w.notes[0]).toContain("crisis");
  });
});

/* ---------- G05 ---------- */

describe("G05: the assistant is off by default and Marcos can exclude a client", () => {
  it("the server assistant is OFF unless ASSISTANT_ENABLED is true", () => {
    expect(assistantEnabled({})).toBe(false);
    expect(assistantEnabled({ ASSISTANT_ENABLED: "" })).toBe(false);
    expect(assistantEnabled({ ASSISTANT_ENABLED: "false" })).toBe(false);
    expect(assistantEnabled({ ASSISTANT_ENABLED: "true" })).toBe(true);
  });

  it("nobody is excluded by default; the list is cleaned", () => {
    expect(DEFAULT_ASSISTANT.excluded).toEqual([]);
    expect(cleanAssistant(undefined).excluded).toEqual([]);
    expect(cleanAssistant({ excluded: ["a", "a", 3, "", "b"] }).excluded).toEqual(["a", "b"]);
  });

  function recording(messagesByClient: Record<string, OpenedMessage[]>) {
    const requests: { path: string; body: any }[] = [];
    const read: string[] = [];
    const client = {
      messages: async (id: string) => {
        read.push(id);
        return { messages: messagesByClient[id] ?? [], more: false, clientKey: "k" };
      },
      request: async (path: string, body: any) => {
        requests.push({ path, body });
        if (path.endsWith("/classify")) return { decision: "marcos", category: "x", reason: "r" };
        return { draft: "d", warnings: [], summary: "s", actions: [] };
      },
      threads: async () => ({ threads: [] }),
      services: async () => ({ services: [] }),
      sendText: async () => undefined,
    } as unknown as CoachClient;
    return { client, requests, read };
  }

  it("an excluded client: draft and summary refuse before reading or sending anything", async () => {
    const r = recording({ c1: [text("client", "hola", 1)] });
    const w = hostFor(r.client, { ...DEFAULT_ASSISTANT });
    const api = assistantApi(w.h);
    expect(await api.isExcluded("c1")).toEqual({ excluded: false });
    await api.setExcluded("c1", true);
    expect(w.state.assistant.excluded).toEqual(["c1"]);
    await expect(api.draft("c1", "")).rejects.toThrow("excluyó");
    await expect(api.summary("c1")).rejects.toThrow("excluyó");
    expect(r.requests).toHaveLength(0);
    expect(r.read).toHaveLength(0);
    // Another client still works; un-excluding brings the first one back.
    await api.draft("c2", "");
    expect(r.requests.map((x) => x.path)).toEqual(["/v1/coach-app/assistant/draft"]);
    await api.setExcluded("c1", false);
    await api.draft("c1", "");
    expect(r.requests).toHaveLength(2);
  });

  it("automatic round, switch ON: an excluded client's text never goes to the server; the local crisis wall still alerts Marcos", async () => {
    const r = recording({ c1: [text("client", "Ya no quiero vivir", 1)], c2: [text("client", "¿cómo mando fotos?", 2)] });
    const w = hostFor(r.client, { ...DEFAULT_ASSISTANT, auto: true, excluded: ["c1"] });
    await autoRound(w.h, [
      { client: "c1", lastAt: NOW, unread: 1, lastSeq: 1 },
      { client: "c2", lastAt: NOW, unread: 1, lastSeq: 2 },
    ]);
    expect(r.requests.map((x) => JSON.stringify(x.body)).join("")).not.toContain("Ya no quiero vivir");
    expect(r.requests.every((x) => x.body.name !== undefined)).toBe(true);
    expect(r.requests).toHaveLength(1); // only c2 was classified
    expect(w.state.assistant.flags.some((f) => f.client === "c1" && f.urgent)).toBe(true);
    expect(w.notes.some((n) => n.includes("crisis"))).toBe(true);
  });
});
