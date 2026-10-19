/**
 * The chat from end to end with the real code of each side (docs/CENTRAL_COACH.md): the app's cf-box-v1
 * (src/lib/e2e.ts) and payload (src/lib/chatPayload.ts), the server's routes, and the coach's desktop program
 * (coach-app/src/core.ts) signing each request. Nothing readable is stored on the server.
 */
import { describe, expect, it } from "vitest";
import { CoachClient, createCoachKeys, publicKeys } from "../../coach-app/src/core";
import { decodeText, encodeAudio, encodeText } from "../../src/lib/chatPayload";
import { generateBoxKeys, open, seal } from "../../src/lib/e2e";
import { bytesToBase64Url } from "../src/lib/base64url";
import { handleChatKey, handleChatList, handleChatSend, handleCoachMessages, handleCoachRead, handleCoachSend, handleCoachThreads } from "../src/routes/chat";
import { auth, makeEnv, NOW } from "./helpers/setup";

const random = (n: number) => crypto.getRandomValues(new Uint8Array(n));
const CLIENT = "cf_e2e_client";

describe("chat from end to end", () => {
  it("a client writes, Marcos reads it in his program and answers by text and audio", async () => {
    const coachKeys = createCoachKeys(random);
    const pub = publicKeys(coachKeys);
    const { d1, env } = makeEnv({ CHAT_ENABLED: "true", COACH_APP_PUBLIC_KEY: pub.COACH_APP_PUBLIC_KEY, COACH_BOX_KEY: pub.COACH_BOX_KEY });
    d1.execSql("INSERT INTO accounts (id, app_user_id, created_at) VALUES ('acct-e2e', ?, ?)", CLIENT, NOW);
    const phone = generateBoxKeys(random);

    const asPhone = async (h: (r: Request, e: typeof env, d?: { now?: () => number }) => Promise<Response>, body: unknown) => {
      const res = await h(new Request("https://w.test/x", { method: "POST", headers: { "Content-Type": "application/json", ...(await auth(CLIENT)) }, body: JSON.stringify(body) }), env, { now: () => NOW });
      return (await res.json()) as Record<string, unknown>;
    };
    await asPhone(handleChatKey, { publicKey: phone.publicKey });
    const question = seal(encodeText("Marcos, ¿puedo cambiar el pan por casabe?"), phone, [pub.COACH_BOX_KEY, phone.publicKey], random);
    await asPhone(handleChatSend, { id: bytesToBase64Url(random(18)), kind: "text", box: question });
    expect(JSON.stringify(d1.query("SELECT box FROM chat_messages"))).not.toContain("casabe");

    // The coach's program talks to the real routes through a fetch that calls them.
    const routes: Record<string, (r: Request, e: typeof env, d?: { now?: () => number; fetchImpl?: typeof fetch }) => Promise<Response>> = {
      "/v1/coach-app/threads": handleCoachThreads,
      "/v1/coach-app/messages": handleCoachMessages,
      "/v1/coach-app/send": handleCoachSend,
      "/v1/coach-app/read": handleCoachRead,
    };
    const fetchImpl = (async (url: string, init?: RequestInit) => {
      const path = new URL(url).pathname;
      return routes[path]!(new Request(url, init), env, { now: () => NOW, fetchImpl: (async () => new Response("{}")) as unknown as typeof fetch });
    }) as unknown as typeof fetch;
    const program = new CoachClient("https://w.test", coachKeys, random, fetchImpl, () => NOW);

    const { threads } = await program.threads();
    expect(threads).toMatchObject([{ client: CLIENT, unread: 1 }]);
    const inbox = await program.messages(CLIENT);
    expect(inbox.messages).toMatchObject([{ sender: "client", ok: true, text: "Marcos, ¿puedo cambiar el pan por casabe?" }]);
    await program.markRead(CLIENT, inbox.messages[0]!.seq);

    await program.sendText(CLIENT, inbox.clientKey, "¡Claro! Una porción del tamaño de tu mano.");
    await program.sendAudio(CLIENT, inbox.clientKey, { type: "audio/mp4", seconds: 4, bytes: random(3000) });

    // The phone opens both answers with its key and checks they come from the coach.
    const mine = (await asPhone(handleChatList, { after: 0 })).messages as { sender: string; kind: string; box: never }[];
    expect(mine.map((m) => [m.sender, m.kind])).toEqual([["client", "text"], ["coach", "text"], ["coach", "audio"]]);
    expect(decodeText(open(mine[1]!.box, phone, pub.COACH_BOX_KEY))).toBe("¡Claro! Una porción del tamaño de tu mano.");
    expect(open(mine[2]!.box, phone, pub.COACH_BOX_KEY).length).toBeGreaterThan(3000);
    // And Marcos sees his own messages in his history too.
    expect((await program.messages(CLIENT)).messages.map((m) => m.ok)).toEqual([true, true, true]);
    expect(encodeAudio).toBeTypeOf("function");
  });
});
