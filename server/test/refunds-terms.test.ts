/**
 * Refunds of challenges and plans in the terms (owner, 5 October 2026): asked for by email, reviewed one
 * by one outside the app, the money returned by the store; no WhatsApp request and no direct payment.
 */
import { describe, expect, it } from "vitest";
import { contactEmail } from "../src/env";
import { renderLegalPage } from "../src/pages/legal";
import { makeEnv } from "./helpers/setup";

describe("terms: how a refund is asked for", () => {
  it("shows the email when CONTACT_EMAIL is set", () => {
    const { env } = makeEnv({ CONTACT_EMAIL: "devoluciones@example.com" });
    const es = renderLegalPage("terms", "es", env);
    const en = renderLegalPage("terms", "en", env);
    expect(es).toContain('escríbenos un correo a <a href="mailto:devoluciones@example.com">devoluciones@example.com</a>');
    expect(es).toContain("fuera de la app; no se tramitan devoluciones dentro de la app");
    expect(en).toContain('email us at <a href="mailto:devoluciones@example.com">devoluciones@example.com</a>');
  });

  it("says the address is not published yet when it is missing or not an address", () => {
    for (const value of [undefined, "", "  ", "no es un correo", "a@b", '"x"@evil.com<script>']) {
      const { env } = makeEnv({ CONTACT_EMAIL: value });
      expect(contactEmail(env)).toBe("");
      expect(renderLegalPage("terms", "es", env)).toContain("publicaremos la dirección aquí antes de que se puedan comprar");
    }
  });

  it("no longer offers WhatsApp for refunds nor a direct payment", () => {
    const { env } = makeEnv({ CONTACT_EMAIL: "devoluciones@example.com" });
    for (const lang of ["es", "en"] as const) {
      const page = renderLegalPage("terms", lang, env);
      expect(page).not.toMatch(/devolución, escríbenos por|refund, message us/);
      expect(page).not.toMatch(/te lo devolvemos nosotros|we pay it back ourselves/);
    }
  });
});

describe("terms: the challenge's WhatsApp group (DM-04)", () => {
  const { env } = makeEnv();
  it("one group per edition of the challenge, with the warning to keep health data and photos in the app", () => {
    const es = renderLegalPage("terms", "es", env);
    const en = renderLegalPage("terms", "en", env);
    expect(es).toContain("cada edición del reto tiene su propio grupo de WhatsApp");
    expect(es).toContain("No compartas en el grupo datos de salud ni fotos tuyas: eso va por la app.");
    expect(en).toContain("each edition of the challenge has its own WhatsApp group");
    expect(en).toContain("Don’t share health details or photos of yourself in the group: those go through the app.");
  });
});


describe("terms: who prepares challenges and plans, and what the group is not (L1-11 / ADENDA)", () => {
  const { env } = makeEnv();
  it("the coaches are fitness and transformation coaches, not doctors or dietitians; the group is no sales channel", () => {
    const es = renderLegalPage("terms", "es", env);
    const en = renderLegalPage("terms", "en", env);
    const five = (page: string) => page.slice(page.indexOf("<h2>5."), page.indexOf("<h2>6."));
    expect(five(es)).toContain("los preparan Marcos Feliz y Génesis Vargas, coaches de fitness y de transformación, no médicos ni nutricionistas");
    expect(five(es)).toContain("no son un tratamiento ni consejo médico");
    expect(five(es)).toContain("El grupo no es un canal para cotizar ni cobrar");
    expect(five(en)).toContain("prepared by Marcos Feliz and Génesis Vargas, fitness and transformation coaches, not doctors or dietitians");
    expect(five(en)).toContain("are not medical treatment or advice");
    expect(five(en)).toContain("The group is not a channel for quotes or payments");
    for (const page of [es, en]) expect(five(page)).not.toMatch(/garantiz|guarantee/i);
  });
});
