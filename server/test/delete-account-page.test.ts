/**
 * /delete-account (docs/FASE_B.md): the web page Google Play asks for. It explains the in-app deletion and
 * how to ask without the app (by email when CONTACT_EMAIL is set, else WhatsApp), what is deleted and kept.
 */
import { describe, expect, it } from "vitest";
import worker from "../src/index";
import { makeEnv } from "./helpers/setup";

const ctx = { waitUntil: () => undefined, passThroughOnException: () => undefined } as unknown as ExecutionContext;

describe("/delete-account", () => {
  it("is public, in Spanish and English, and says how to delete with and without the app", async () => {
    const { env } = makeEnv({ CONTACT_EMAIL: "hola@example.com" });
    const es = await worker.fetch(new Request("https://worker.test/delete-account") as never, env, ctx);
    expect(es.status).toBe(200);
    const text = await es.text();
    expect(text).toContain("Borrar tu cuenta");
    expect(text).toContain("Ajustes → «Eliminar cuenta vinculada»");
    expect(text).toContain('href="mailto:hola@example.com"');
    expect(text).toContain("número de pedido de una compra");
    expect(text).toContain("Qué se conserva");
    const en = await (await worker.fetch(new Request("https://worker.test/delete-account?lang=en") as never, env, ctx)).text();
    expect(en).toContain("Delete your account");
    expect(en).toContain('href="mailto:hola@example.com"');
  });

  it("without an email it points to WhatsApp; the support page links to it", async () => {
    const { env } = makeEnv();
    const text = await (await worker.fetch(new Request("https://worker.test/delete-account") as never, env, ctx)).text();
    expect(text).toContain("https://wa.me/");
    expect(text).not.toContain("mailto:");
    const support = await (await worker.fetch(new Request("https://worker.test/support") as never, env, ctx)).text();
    expect(support).toContain('href="/delete-account"');
  });
});
