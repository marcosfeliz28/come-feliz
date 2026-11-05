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
    expect((await handleGuideTemplate(env)).status).toBe(404);

    const fetchImpl = (async (url: string, init?: RequestInit) => handleTemplatePut(new Request(url, init), env, { now: () => NOW })) as unknown as typeof fetch;
    const program = new CoachClient("https://w.test", coachKeys, random, fetchImpl, () => NOW);
    const template = { ...exampleTemplate(), id: "marcos-nov-2026", title: "Reto Come Feliz", messages: Array.from({ length: 21 }, (_, i) => (i === 0 ? "¡Día 1! Hoy empieza." : "")) };
    template.cut[0]!.routine = [{ exercise: "squat", sets: 4, reps: 15 }];
    await program.request("/v1/coach-app/template-put", { template });

    const served = (await (await handleGuideTemplate(env)).json()) as { body: string; signature: string };
    const t = verifyPublishedTemplate(served, publicKey, templateCatalog());
    expect(t).toMatchObject({ id: "marcos-nov-2026", title: "Reto Come Feliz" });
    expect(t!.cut[0]!.routine).toEqual([{ exercise: "squat", sets: 4, reps: 15 }]);
    expect(t!.messages?.[0]).toBe("¡Día 1! Hoy empieza.");
    // Messages of the wrong shape are refused by the server.
    await expect(program.request("/v1/coach-app/template-put", { template: { ...template, messages: ["solo uno"] } })).rejects.toMatchObject({ status: 400 });

    // A changed byte, another key, or an unknown food: not used.
    expect(verifyPublishedTemplate({ ...served, body: served.body.replace("Reto Come Feliz", "Reto falso") }, publicKey, templateCatalog())).toBeNull();
    const other = (await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"])) as CryptoKeyPair;
    expect(verifyPublishedTemplate(served, bytesToBase64Url(new Uint8Array(await crypto.subtle.exportKey("raw", other.publicKey))), templateCatalog())).toBeNull();
    const bad = { ...template, cut: template.cut.map((d, i) => (i === 0 ? { ...d, meals: [{ meal: "lunch", items: [{ food: "no-existe", grams: 100 }] }] } : d)) };
    await program.request("/v1/coach-app/template-put", { template: bad });
    expect(verifyPublishedTemplate((await (await handleGuideTemplate(env)).json()) as never, publicKey, templateCatalog())).toBeNull();
  });

  it("nobody else can publish", async () => {
    const { env } = makeEnv({ COACH_APP_PUBLIC_KEY: publicKeys(createCoachKeys(random)).COACH_APP_PUBLIC_KEY, PLANS_SIGNING_KEY: privateKey });
    const intruder = createCoachKeys(random);
    const fetchImpl = (async (url: string, init?: RequestInit) => handleTemplatePut(new Request(url, init), env, { now: () => NOW }).catch((e: { status: number }) => new Response("{}", { status: e.status }))) as unknown as typeof fetch;
    const program = new CoachClient("https://w.test", intruder, random, fetchImpl, () => NOW);
    await expect(program.request("/v1/coach-app/template-put", { template: exampleTemplate() })).rejects.toMatchObject({ status: 401 });
    expect((await handleGuideTemplate(env)).status).toBe(404);
  });
});
