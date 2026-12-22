// Encargo 7 (A01/A02): casos de firma de la Central que chat.test.ts no cubre: hora futura, un byte de la firma
// cambiado, firma de otra ruta, marca de hora cambiada tras firmar y cabeceras ausentes. Prueba nueva; no cambia otras.
import { beforeAll, describe, expect, it } from "vitest";
import type { Env } from "../src/env";
import { bytesToBase64Url } from "../src/lib/base64url";
import { coachSignedText } from "../src/lib/chat";
import { HttpError } from "../src/lib/http";
import { handleCoachThreads } from "../src/routes/chat";
import { makeEnv, NOW } from "./helpers/setup";

const PATH = "/v1/coach-app/threads";
let keys: CryptoKeyPair;
let env: Env;
beforeAll(async () => {
  keys = (await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"])) as CryptoKeyPair;
  const pub = bytesToBase64Url(new Uint8Array(await crypto.subtle.exportKey("raw", keys.publicKey)));
  const rand = bytesToBase64Url(crypto.getRandomValues(new Uint8Array(32)));
  env = makeEnv({ CHAT_ENABLED: "true", COACH_BOX_KEY: rand, COACH_APP_PUBLIC_KEY: pub }).env;
});

let clock = NOW;
async function send(o: { ts?: number; sendTs?: number; signPath?: string; flipByte?: boolean; noHeaders?: boolean } = {}) {
  const ts = o.ts ?? ++clock;
  const bytes = new TextEncoder().encode("{}");
  const sig = new Uint8Array(await crypto.subtle.sign({ name: "Ed25519" }, keys.privateKey, new TextEncoder().encode(await coachSignedText(o.signPath ?? PATH, ts, bytes))));
  if (o.flipByte) sig[0] = (sig[0] ?? 0) ^ 1;
  const headers: Record<string, string> = o.noHeaders ? { "Content-Type": "application/json" } : { "Content-Type": "application/json", "X-Coach-Timestamp": String(o.sendTs ?? ts), "X-Coach-Signature": bytesToBase64Url(sig) };
  const res = await handleCoachThreads(new Request(`https://worker.test${PATH}`, { method: "POST", headers, body: "{}" }), env, { now: () => NOW }).catch((e: HttpError) => e);
  return res instanceof Response ? { status: res.status } : { status: res.status, code: res.code };
}

describe("e7: firmas de la Central", () => {
  it("una petición válida pasa (control)", async () => {
    expect((await send()).status).toBe(200);
  });
  it("hora 10 minutos en el futuro: coach_clock", async () => {
    expect(await send({ ts: NOW + 10 * 60 * 1000 })).toMatchObject({ status: 401, code: "coach_clock" });
  });
  it("un bit de la firma cambiado: rechazada", async () => {
    expect(await send({ flipByte: true })).toMatchObject({ status: 401, code: "coach_unauthorized" });
  });
  it("firma hecha para otra ruta: rechazada", async () => {
    expect(await send({ signPath: "/v1/coach-app/send" })).toMatchObject({ status: 401, code: "coach_unauthorized" });
  });
  it("marca de hora cambiada después de firmar: rechazada", async () => {
    const ts = ++clock;
    expect(await send({ ts, sendTs: ts + 1 })).toMatchObject({ status: 401 });
  });
  it("sin cabeceras de firma: rechazada", async () => {
    expect((await send({ noHeaders: true })).status).toBe(401);
  });
});
