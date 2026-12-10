/**
 * The challenge Marcos publishes (routes/content.ts): only his signed program can publish it, the latest one is
 * served signed with PLANS_SIGNING_KEY, and the app (src/lib/guideTemplate.ts) accepts it only with that signature
 * and with foods and exercises it knows.
 */
import { beforeAll, describe, expect, it } from "vitest";
import { CoachClient, createCoachKeys, publicKeys } from "../../coach-app/src/core";
import { exampleTemplate, templateCatalog } from "../../src/lib/guideExample";
import { verifyPublishedTemplate } from "../../src/lib/guideTemplateSync";
import { bytesToBase64Url } from "../src/lib/base64url";
import { GUIDE_DAYS } from "../src/lib/plans";
import { handleGuideTemplate, handleTemplatePut } from "../src/routes/content";
import { makeEnv, NOW } from "./helpers/setup";

const random = (n: number) => crypto.getRandomValues(new Uint8Array(n));
let privateKey = "";
let publicKey = "";
beforeAll(async () => {
  const pair = (await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"])) as CryptoKeyPair;
  privateKey = bytesToBase64Url(new Uint8Array(await crypto.subtle.exportKey("pkcs8", pair.privateKey)));
  publicKey = bytesToBase64Url(new Uint8Array(await crypto.subtle.exportKey("raw", pair.publicKey)));
});

describe("published challenge", () => {
  it("Marcos publishes it from his program; the app verifies and uses it", async () => {
    const coachKeys = createCoachKeys(random);
    const { env } = makeEnv({ COACH_APP_PUBLIC_KEY: publicKeys(coachKeys).COACH_APP_PUBLIC_KEY, PLANS_SIGNING_KEY: privateKey });
    expect((await handleGuideTemplate(env, new Request("https://w.test/v1/content/guide-template"))).status).toBe(404);

    const fetchImpl = (async (url: string, init?: RequestInit) => handleTemplatePut(new Request(url, init), env, { now: () => NOW })) as unknown as typeof fetch;
    const program = new CoachClient("https://w.test", coachKeys, random, fetchImpl, () => NOW);
    const template = { ...exampleTemplate(), id: "marcos-nov-2026", title: "Reto Come Feliz", messages: Array.from({ length: GUIDE_DAYS }, (_, i) => (i === 0 ? "¡Día 1! Hoy empieza." : "")) };
    template.cut[0]!.routine = [{ exercise: "squat", sets: 4, reps: 15 }];
    await program.request("/v1/coach-app/template-put", { template });

    const served = (await (await handleGuideTemplate(env, new Request("https://w.test/v1/content/guide-template"))).json()) as { body: string; signature: string };
    const t = verifyPublishedTemplate(served, publicKey, templateCatalog());
    expect(t).toMatchObject({ id: "marcos-nov-2026", title: "Reto Come Feliz" });
    expect(t!.cut[0]!.routine).toEqual([{ exercise: "squat", sets: 4, reps: 15 }]);
    expect(t!.messages?.[0]).toBe("¡Día 1! Hoy empieza.");
    // Messages of the wrong shape are refused by the server.
    await expect(program.request("/v1/coach-app/template-put", { template: { ...template, messages: ["solo uno"] } })).rejects.toMatchObject({ status: 400 });
    // A challenge of the old length (21 days) is refused: it lasts 28 days now (owner, 7 Dec 2026).
    expect(GUIDE_DAYS).toBe(28);
    await expect(program.request("/v1/coach-app/template-put", { template: { ...template, cut: template.cut.slice(0, 21), messages: undefined } })).rejects.toMatchObject({ status: 400 });

    // A changed byte, another key, or an unknown food: not used.
    expect(verifyPublishedTemplate({ ...served, body: served.body.replace("Reto Come Feliz", "Reto falso") }, publicKey, templateCatalog())).toBeNull();
    const other = (await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"])) as CryptoKeyPair;
    expect(verifyPublishedTemplate(served, bytesToBase64Url(new Uint8Array(await crypto.subtle.exportKey("raw", other.publicKey))), templateCatalog())).toBeNull();
    const bad = { ...template, cut: template.cut.map((d, i) => (i === 0 ? { ...d, meals: [{ meal: "lunch", items: [{ food: "no-existe", grams: 100 }] }] } : d)) };
    await program.request("/v1/coach-app/template-put", { template: bad });
    expect(verifyPublishedTemplate((await (await handleGuideTemplate(env, new Request("https://w.test/v1/content/guide-template"))).json()) as never, publicKey, templateCatalog())).toBeNull();
  });

  it("daily tips: optional (old content without them stays valid), both languages, at most 160 characters", async () => {
    const coachKeys = createCoachKeys(random);
    const { env } = makeEnv({ COACH_APP_PUBLIC_KEY: publicKeys(coachKeys).COACH_APP_PUBLIC_KEY, PLANS_SIGNING_KEY: privateKey });
    const fetchImpl = (async (url: string, init?: RequestInit) => handleTemplatePut(new Request(url, init), env, { now: () => NOW })) as unknown as typeof fetch;
    const program = new CoachClient("https://w.test", coachKeys, random, fetchImpl, () => NOW);
    const read = async () => verifyPublishedTemplate((await (await handleGuideTemplate(env, new Request("https://w.test/v1/content/guide-template"))).json()) as never, publicKey, templateCatalog());
    const example = { ...exampleTemplate(), id: "marcos-tips" };

    // With tips: published and read back on the phone, Secado's and Aumento's.
    await program.request("/v1/coach-app/template-put", { template: example });
    const withTips = await read();
    expect(withTips!.cut[0]!.tip).toEqual(example.cut[0]!.tip);
    expect(withTips!.cut[0]!.tipBulk).toEqual(example.cut[0]!.tipBulk);
    expect(withTips!.bulk![27]!.tip).toEqual(example.bulk![27]!.tip);

    // Content published before tips existed (no tip anywhere): still accepted and still valid on the phone.
    const strip = <T extends { tip?: unknown; tipBulk?: unknown }>(d: T) => {
      const { tip: _tip, tipBulk: _tipBulk, ...rest } = d;
      return rest;
    };
    const old = { ...example, id: "marcos-old", cut: example.cut.map(strip), bulk: example.bulk!.map(strip) };
    await program.request("/v1/coach-app/template-put", { template: old });
    const oldRead = await read();
    expect(oldRead).toMatchObject({ id: "marcos-old" });
    expect(oldRead!.cut.every((d) => d.tip === undefined)).toBe(true);

    // Too long, one language missing, or not an object: refused.
    const withDay0Tip = (tip: unknown) => ({ ...example, cut: [{ ...example.cut[0]!, tip }, ...example.cut.slice(1)] });
    await expect(program.request("/v1/coach-app/template-put", { template: withDay0Tip({ es: "x".repeat(161), en: "ok" }) })).rejects.toMatchObject({ status: 400 });
    await expect(program.request("/v1/coach-app/template-put", { template: withDay0Tip({ es: "solo español" }) })).rejects.toMatchObject({ status: 400 });
    await expect(program.request("/v1/coach-app/template-put", { template: withDay0Tip("texto") })).rejects.toMatchObject({ status: 400 });
    const longBulk = { ...example, bulk: example.bulk!.map((d, i) => (i === 3 ? { ...d, tip: { es: "ok", en: "y".repeat(161) } } : d)) };
    await expect(program.request("/v1/coach-app/template-put", { template: longBulk })).rejects.toMatchObject({ status: 400 });
    // Exactly 160 is fine.
    await program.request("/v1/coach-app/template-put", { template: withDay0Tip({ es: "x".repeat(160), en: "y".repeat(160) }) });
    expect((await read())!.cut[0]!.tip).toEqual({ es: "x".repeat(160), en: "y".repeat(160) });
  });

  it("nobody else can publish", async () => {
    const { env } = makeEnv({ COACH_APP_PUBLIC_KEY: publicKeys(createCoachKeys(random)).COACH_APP_PUBLIC_KEY, PLANS_SIGNING_KEY: privateKey });
    const intruder = createCoachKeys(random);
    const fetchImpl = (async (url: string, init?: RequestInit) => handleTemplatePut(new Request(url, init), env, { now: () => NOW }).catch((e: { status: number }) => new Response("{}", { status: e.status }))) as unknown as typeof fetch;
    const program = new CoachClient("https://w.test", intruder, random, fetchImpl, () => NOW);
    await expect(program.request("/v1/coach-app/template-put", { template: exampleTemplate() })).rejects.toMatchObject({ status: 401 });
    expect((await handleGuideTemplate(env, new Request("https://w.test/v1/content/guide-template"))).status).toBe(404);
  });
});

describe("rate limit of the public read", () => {
  const read = (env: ReturnType<typeof makeEnv>["env"], ip: string, now = NOW) =>
    handleGuideTemplate(env, new Request("https://w.test/v1/content/guide-template", { headers: { "CF-Connecting-IP": ip , "cf-ray": "test-ray"} }), now);

  it("answers 429 after CONTENT_READS_PER_IP_PER_HOUR reads from one IP in the same hour, and starts again the next hour", async () => {
    const { env } = makeEnv({ CONTENT_READS_PER_IP_PER_HOUR: "2" });
    expect((await read(env, "198.51.100.1")).status).toBe(404);
    expect((await read(env, "198.51.100.1")).status).toBe(404);
    // The route throws the 429; the Worker's fetch turns it into the JSON answer (test/products.test.ts covers it end to end).
    await expect(read(env, "198.51.100.1")).rejects.toMatchObject({ status: 429, code: "too_many_requests" });
    await expect(read(env, "198.51.100.1")).rejects.toMatchObject({ status: 429 });
    expect((await read(env, "198.51.100.2")).status).toBe(404);
    expect((await read(env, "198.51.100.1", NOW + 3_600_000)).status).toBe(404);
  });

  it("has a default that a phone never reaches (it keeps the answer for five minutes)", async () => {
    const { CONTENT_READS_PER_IP_PER_HOUR } = await import("../src/routes/content");
    expect(CONTENT_READS_PER_IP_PER_HOUR).toBeGreaterThanOrEqual(60);
  });
});
