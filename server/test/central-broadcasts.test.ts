/**
 * L3-30: the coach messages of /panel, from the Central with signed requests. Off with COACH_MESSAGES_ENABLED, like
 * /panel (never a way around the switch); /panel itself stays as it was, behind its flag.
 */
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { Env } from "../src/env";
import worker from "../src/index";
import { bytesToBase64Url } from "../src/lib/base64url";
import { coachSignedText } from "../src/lib/chat";
import { ADMIN_PASSWORD, makeEnv } from "./helpers/setup";

let coachKeys: CryptoKeyPair;
let coachPublic = "";
let otherKeys: CryptoKeyPair;
beforeAll(async () => {
  coachKeys = (await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"])) as CryptoKeyPair;
  coachPublic = bytesToBase64Url(new Uint8Array(await crypto.subtle.exportKey("raw", coachKeys.publicKey)));
  otherKeys = (await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"])) as CryptoKeyPair;
});
beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  vi.spyOn(console, "log").mockImplementation(() => undefined);
});
afterEach(() => vi.restoreAllMocks());

function ctx(): { ctx: ExecutionContext; waits: Promise<unknown>[] } {
  const waits: Promise<unknown>[] = [];
  return { ctx: { waitUntil: (p: Promise<unknown>) => waits.push(p), passThroughOnException: () => undefined } as unknown as ExecutionContext, waits };
}

let ts = Date.now();
async function signed(env: Env, path: string, body: unknown, keys: CryptoKeyPair = coachKeys) {
  const t = ++ts;
  const bytes = new TextEncoder().encode(JSON.stringify(body));
  const sig = new Uint8Array(await crypto.subtle.sign({ name: "Ed25519" }, keys.privateKey, new TextEncoder().encode(await coachSignedText(path, t, bytes))));
  const request = new Request(`https://worker.test${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Coach-Timestamp": String(t), "X-Coach-Signature": bytesToBase64Url(sig) },
    body: bytes,
  });
  const res = await worker.fetch(request as Parameters<typeof worker.fetch>[0], env, ctx().ctx);
  return { status: res.status, json: (await res.json()) as Record<string, any> };
}

async function unsigned(env: Env, path: string, body: unknown, headers: Record<string, string> = {}) {
  const res = await worker.fetch(new Request(`https://worker.test${path}`, { method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(body) }) as Parameters<typeof worker.fetch>[0], env, ctx().ctx);
  return { status: res.status, json: (await res.json().catch(() => ({}))) as Record<string, any> };
}

const ON = () => makeEnv({ COACH_MESSAGES_ENABLED: "true", COACH_APP_PUBLIC_KEY: coachPublic });
const OFF = () => makeEnv({ COACH_APP_PUBLIC_KEY: coachPublic });

describe("L3-30: coach messages from the Central", () => {
  it("off (the production default): every route answers 503 not_enabled and nothing is saved", async () => {
    const { d1, env } = OFF();
    for (const [path, body] of [["/v1/coach-app/broadcast-list", {}], ["/v1/coach-app/broadcast-create", { textEs: "Hola", audience: "all", days: 1, push: false }], ["/v1/coach-app/broadcast-delete", { id: "x" }]] as const) {
      const r = await signed(env, path, body);
      expect(r.status).toBe(503);
      expect(r.json.error).toBe("not_enabled");
    }
    expect(d1.query("SELECT * FROM coach_messages")).toEqual([]);
    // /panel stays behind its own flag, as before.
    expect((await unsigned(env, "/panel/api/messages", {}, { Authorization: `Bearer ${ADMIN_PASSWORD}` })).status).toBe(404);
  });

  it("on: only the Central's signature is accepted (not the panel password, not another key)", async () => {
    const { env } = ON();
    expect((await unsigned(env, "/v1/coach-app/broadcast-list", {}, { Authorization: `Bearer ${ADMIN_PASSWORD}` })).status).toBe(401);
    expect((await signed(env, "/v1/coach-app/broadcast-list", {}, otherKeys)).status).toBe(401);
    expect((await signed(env, "/v1/coach-app/broadcast-list", {})).status).toBe(200);
  });

  it("create, list and delete, with the same checks as /panel", async () => {
    const { env } = ON();
    const created = await signed(env, "/v1/coach-app/broadcast-create", { textEs: "  Hoy toca caminar 20 minutos  ", textEn: "Walk 20 minutes today", audience: "all", days: 3, push: false });
    expect(created.status).toBe(201);
    expect(created.json.message).toMatchObject({ textEs: "Hoy toca caminar 20 minutos", textEn: "Walk 20 minutes today", audience: "all", status: "active", push: false });
    const list = await signed(env, "/v1/coach-app/broadcast-list", {});
    expect(list.json.messages.map((m: { id: string }) => m.id)).toEqual([created.json.message.id]);
    // The same validation as the panel: too long, a wrong audience or days are refused.
    expect((await signed(env, "/v1/coach-app/broadcast-create", { textEs: "x".repeat(281), audience: "all", days: 1 })).status).toBe(400);
    expect((await signed(env, "/v1/coach-app/broadcast-create", { textEs: "Hola", audience: "otros", days: 1 })).status).toBe(400);
    expect((await signed(env, "/v1/coach-app/broadcast-create", { textEs: "Hola", audience: "all", days: 5 })).status).toBe(400);
    const deleted = await signed(env, "/v1/coach-app/broadcast-delete", { id: created.json.message.id });
    expect(deleted.json.message.status).toBe("deleted");
    expect((await signed(env, "/v1/coach-app/broadcast-delete", { id: "no-existe" })).status).toBe(404);
    expect((await signed(env, "/v1/coach-app/broadcast-delete", { id: "../x" })).status).toBe(400);
    // The panel sees the same messages (one table), and keeps working while its flag is on.
    const res = await worker.fetch(new Request("https://worker.test/panel/api/messages", { headers: { Authorization: `Bearer ${ADMIN_PASSWORD}`, "CF-Connecting-IP": "203.0.113.10" , "cf-ray": "test-ray"} }) as Parameters<typeof worker.fetch>[0], env, ctx().ctx);
    expect(res.status).toBe(200);
    expect(((await res.json()) as { messages: { id: string; status: string }[] }).messages).toEqual([expect.objectContaining({ id: created.json.message.id, status: "deleted" })]);
  });
});
