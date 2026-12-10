/** /v1/coach-app/*: a per-address limit that runs BEFORE the signature check (server hardening, 10 December 2026). */
import { beforeAll, describe, expect, it } from "vitest";
import { bytesToBase64Url } from "../src/lib/base64url";
import { coachSignedText } from "../src/lib/chat";
import { HttpError } from "../src/lib/http";
import { COACH_APP_IP_LIMIT_PER_MINUTE, handleCoachThreads } from "../src/routes/chat";
import { makeEnv, NOW } from "./helpers/setup";

let keys: CryptoKeyPair;
let pub = "";
beforeAll(async () => {
  keys = (await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"])) as CryptoKeyPair;
  pub = bytesToBase64Url(new Uint8Array(await crypto.subtle.exportKey("raw", keys.publicKey)));
});

const PATH = "/v1/coach-app/threads";
const world = () => makeEnv({ CHAT_ENABLED: "true", COACH_BOX_KEY: bytesToBase64Url(crypto.getRandomValues(new Uint8Array(32))), COACH_APP_PUBLIC_KEY: pub });

async function call(env: ReturnType<typeof world>["env"], ip: string, ts: number, valid: boolean, now = NOW): Promise<number> {
  const bytes = new TextEncoder().encode("{}");
  const sig = valid
    ? new Uint8Array(await crypto.subtle.sign({ name: "Ed25519" }, keys.privateKey, new TextEncoder().encode(await coachSignedText(PATH, ts, bytes))))
    : new Uint8Array(64);
  const req = new Request(`https://worker.test${PATH}`, {
    method: "POST",
    headers: { "X-Coach-Timestamp": String(ts), "X-Coach-Signature": bytesToBase64Url(sig), "CF-Connecting-IP": ip, "cf-ray": "test-ray" },
    body: "{}",
  });
  try {
    return (await handleCoachThreads(req, env, { now: () => now })).status;
  } catch (e) {
    return (e as HttpError).status;
  }
}

describe("/v1/coach-app/* per-address limit", () => {
  it("bad signatures from one address: 401 up to the limit, then 429", async () => {
    const { env } = world();
    const statuses: number[] = [];
    for (let i = 0; i < 200 + COACH_APP_IP_LIMIT_PER_MINUTE; i++) statuses.push(await call(env, "198.51.100.7", NOW + i, false));
    expect(statuses.filter((s) => s === 401)).toHaveLength(COACH_APP_IP_LIMIT_PER_MINUTE);
    expect(statuses.filter((s) => s === 429)).toHaveLength(200);
    expect(statuses.slice(0, COACH_APP_IP_LIMIT_PER_MINUTE).every((s) => s === 401)).toBe(true);
  }, 60_000);

  it("valid signed calls under the limit still pass, and another address or the next minute is unaffected", async () => {
    const { env } = world();
    for (let i = 0; i < 50; i++) expect(await call(env, "198.51.100.7", NOW + i, false)).toBe(401);
    for (let i = 0; i < 20; i++) expect(await call(env, "198.51.100.7", NOW + 100 + i, true)).toBe(200);
    // Fill the bucket from the attacker's address, the Central (another address) is not affected.
    for (let i = 0; i < COACH_APP_IP_LIMIT_PER_MINUTE; i++) await call(env, "198.51.100.7", NOW + 200 + i, false);
    expect(await call(env, "198.51.100.7", NOW + 1000, true)).toBe(429);
    expect(await call(env, "203.0.113.50", NOW + 1001, true)).toBe(200);
    // A minute later the attacker's bucket is new.
    expect(await call(env, "198.51.100.7", NOW + 1002, true, NOW + 61_000)).toBe(200);
  }, 60_000);
});
