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

describe("deleting data: privacy page and /delete-account match what the server does (DS-033)", () => {
  it("the privacy page points free users to «Borrar todos mis datos de este teléfono», not to WhatsApp", async () => {
    const { env } = makeEnv();
    for (const [url, row, auto] of [
      ["https://worker.test/privacy", "Ajustes → «Borrar todos mis datos de este teléfono»", "los contadores diarios de fotos, a los 45 días"],
      ["https://worker.test/privacy?lang=en", 'Settings → "Delete all my data from this phone"', "the daily photo counters after 45 days"],
    ] as const) {
      const text = await (await worker.fetch(new Request(url) as never, env, ctx)).text();
      const section = text.slice(text.indexOf(url.endsWith("en") ? 'id="delete"' : 'id="borrar"'));
      const eleven = section.slice(0, section.indexOf("<h2", 10));
      expect(eleven).toContain(row);
      expect(eleven).toContain(auto);
      expect(eleven).not.toContain("wa.me");
      expect(eleven).toContain("/delete-account");
    }
  });

  it("/delete-account says what is kept: purchase records, removed phones and counters that expire", async () => {
    const { env } = makeEnv();
    const es = await (await worker.fetch(new Request("https://worker.test/delete-account") as never, env, ctx)).text();
    expect(es).toContain("marca vacía de cada reto o plan borrado");
    expect(es).toContain("teléfono que quitaste de la cuenta");
    expect(es).toContain("contadores diarios de fotos (45 días)");
    expect(es).toContain("registro de lo que se hizo con ellos en el programa del coach");
    const en = await (await worker.fetch(new Request("https://worker.test/delete-account?lang=en") as never, env, ctx)).text();
    expect(en).toContain("empty mark of each deleted challenge or plan");
    expect(en).toContain("daily photo counters (45 days)");
  });
});
