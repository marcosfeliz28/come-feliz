/*
 * Central de Marcos (coach-app/src/core.ts), audit of 7 December 2026:
 *  - F3: a key file is only accepted with the right shape (both secrets 32 bytes, the box public key from its secret).
 *  - B1: each client's chat key is remembered on first use; a different one from the server blocks sealing for it,
 *    nothing is sent, and its boxes are opened only with the remembered key.
 */
import { describe, expect, it } from "vitest";

import { latestMessages } from "../../coach-app/src/assistantMain";
import { checkClientKey, ClientKeyChanged, CoachClient, createCoachKeys, parseCoachKeys, type ClientKeyBook } from "../../coach-app/src/core";
import { encodeText } from "../../src/lib/chatPayload";
import { generateBoxKeys, open, safetyCode, seal } from "../../src/lib/e2e";

const random = (n: number) => crypto.getRandomValues(new Uint8Array(n));

function memoryBook(initial: Record<string, string> = {}): ClientKeyBook & { data: Record<string, string> } {
  const data = { ...initial };
  return { data, known: (id) => data[id], remember: async (id, key) => void (data[id] = key) };
}

describe("parseCoachKeys (F3)", () => {
  it("accepts a key made by the program and returns only its fields", () => {
    const keys = createCoachKeys(random);
    expect(parseCoachKeys({ ...keys, extra: 1 })).toEqual(keys);
  });

  it("refuses anything that is not a whole, consistent key", () => {
    const keys = createCoachKeys(random);
    const other = generateBoxKeys(random);
    for (const bad of [
      null,
      "texto",
      {},
      { signingSecret: keys.signingSecret },
      { ...keys, box: { ...keys.box, publicKey: other.publicKey } },
      { ...keys, signingSecret: "corta" },
      { ...keys, box: { publicKey: keys.box.publicKey, secretKey: 42 } },
    ]) {
      expect(() => parseCoachKeys(bad)).toThrow("bad_keys");
    }
  });
});

describe("client keys on first use (B1)", () => {
  const coach = createCoachKeys(random);
  const phone = generateBoxKeys(random);
  const swapped = generateBoxKeys(random);

  it("checkClientKey: new, same, changed with both safety codes; a malformed key throws", () => {
    const book = memoryBook();
    expect(checkClientKey(book, "c1", phone.publicKey)).toEqual({ status: "new" });
    book.data.c1 = phone.publicKey;
    expect(checkClientKey(book, "c1", phone.publicKey)).toEqual({ status: "same" });
    expect(checkClientKey(book, "c1", swapped.publicKey)).toEqual({
      status: "changed",
      change: { known: phone.publicKey, offered: swapped.publicKey, knownCode: safetyCode(phone.publicKey), offeredCode: safetyCode(swapped.publicKey) },
    });
    expect(() => checkClientKey(book, "c1", "x")).toThrow("bad_client_key");
  });

  function program(book: ClientKeyBook, reply: (path: string) => unknown = () => ({ seq: 1, createdAt: 1, notified: false })) {
    const calls: string[] = [];
    const fetchImpl = (async (url: string) => {
      const path = new URL(url).pathname;
      calls.push(path);
      return new Response(JSON.stringify(reply(path)), { status: 200, headers: { "Content-Type": "application/json" } });
    }) as unknown as typeof fetch;
    return { calls, client: new CoachClient("https://example.test", coach, random, fetchImpl, () => 1_700_000_000_000, book) };
  }

  it("the first send remembers the key; a different key later sends nothing", async () => {
    const book = memoryBook();
    const { client, calls } = program(book);
    await client.sendText("c1", phone.publicKey, "Hola");
    expect(book.data.c1).toBe(phone.publicKey);
    calls.length = 0;
    await expect(client.sendText("c1", swapped.publicKey, "Hola")).rejects.toBeInstanceOf(ClientKeyChanged);
    await expect(client.sendAudio("c1", swapped.publicKey, { type: "audio/webm", seconds: 1, bytes: new Uint8Array([1, 2, 3]) })).rejects.toBeInstanceOf(ClientKeyChanged);
    await expect(client.sendPlan("c1", swapped.publicKey, { v: 1, kind: "diet", title: "Plan", days: [{ label: "Lunes", meals: [{ name: "Desayuno", items: [{ food: "Mangú", amount: "1 taza" }] }] }] })).rejects.toBeInstanceOf(ClientKeyChanged);
    const pdf = new TextEncoder().encode("%PDF-1.4\n%%EOF");
    await expect(client.sendPdf("c1", swapped.publicKey, "dieta.pdf", pdf)).rejects.toBeInstanceOf(ClientKeyChanged);
    expect(calls).toEqual([]);
    expect(book.data.c1).toBe(phone.publicKey);
  });

  it("messages from a swapped key are not trusted: opened with the remembered key and reported", async () => {
    const book = memoryBook({ c1: phone.publicKey });
    const genuine = seal(encodeText("del cliente"), phone, [coach.box.publicKey, phone.publicKey], random);
    const forged = seal(encodeText("falso"), swapped, [coach.box.publicKey, swapped.publicKey], random);
    const { client } = program(book, () => ({
      clientKey: swapped.publicKey,
      more: false,
      messages: [
        { seq: 1, id: "a", sender: "client", kind: "text", box: genuine, createdAt: 1, readAt: null },
        { seq: 2, id: "b", sender: "client", kind: "text", box: forged, createdAt: 2, readAt: null },
      ],
    }));
    const res = await client.messages("c1", 0, { latest: true });
    expect(res.messages.map((m) => [m.ok, m.text])).toEqual([[true, "del cliente"], [false, undefined]]);
    expect(res.keyChange?.offeredCode).toBe(safetyCode(swapped.publicKey));
    expect(book.data.c1).toBe(phone.publicKey);
  });

  it("the assistant is told the key changed, so it leaves those messages for after the key is accepted", async () => {
    const { client } = program(memoryBook({ c1: phone.publicKey }), () => ({ clientKey: swapped.publicKey, more: false, messages: [] }));
    expect((await latestMessages(client, "c1")).keyChanged).toBe(true);
    const same = program(memoryBook({ c1: phone.publicKey }), () => ({ clientKey: phone.publicKey, more: false, messages: [] }));
    expect((await latestMessages(same.client, "c1")).keyChanged).toBe(false);
  });

  it("a first look at the messages remembers the key", async () => {
    const book = memoryBook();
    const { client } = program(book, () => ({ clientKey: phone.publicKey, more: false, messages: [] }));
    const res = await client.messages("c2");
    expect(res.keyChange).toBeUndefined();
    expect(book.data.c2).toBe(phone.publicKey);
  });

  it("without a key book (wire tests) the server's key is used as given", async () => {
    const calls: string[] = [];
    const fetchImpl = (async (url: string, init: RequestInit) => {
      calls.push(new TextDecoder().decode(init.body as Uint8Array));
      return new Response(JSON.stringify({ seq: 1, createdAt: 1, notified: false }), { status: 200 });
    }) as unknown as typeof fetch;
    const client = new CoachClient("https://example.test", coach, random, fetchImpl, () => 1);
    await client.sendText("c1", swapped.publicKey, "x");
    const sent = JSON.parse(calls[0]!) as { box: Parameters<typeof open>[0] };
    expect(sent.box.keys.map((k) => k.to)).toContain(swapped.publicKey);
  });
});
