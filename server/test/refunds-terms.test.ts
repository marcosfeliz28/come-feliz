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
