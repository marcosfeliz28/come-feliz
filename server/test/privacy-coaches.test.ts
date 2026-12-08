/**
 * Who can read the chat, the health form and the check-in photos (decision of 8 Dec 2026, L1-12): both coaches share the
 * Central key (src/lib/coaches.ts), so the privacy policy names Génesis Vargas next to Marcos Feliz as a coach who can read
 * them, says the health form's current retention, and the app never says «solo tú y Marcos».
 */
import { describe, expect, it } from "vitest";
import { CHAT_GRACE_DAYS } from "../src/lib/chat";
import { renderLegalPage } from "../src/pages/legal";
import { CHAT_GRACE_DAYS as SHARED_GRACE } from "../../src/lib/planPolicy";
import { en } from "../../src/i18n/en";
import { es } from "../../src/i18n/es";
import { makeEnv } from "./helpers/setup";

describe("privacy policy: both coaches can read chat, form and photos", () => {
  const { env } = makeEnv();
  it.each(["es", "en"] as const)("%s names Génesis Vargas and Marcos Feliz, and what either can read", (lang) => {
    const page = renderLegalPage("privacy", lang, env);
    expect(page).toContain("Génesis Vargas");
    expect(page).toContain("Marcos Feliz");
    if (lang === "es") {
      expect(page).toContain("cualquiera de los dos puede leer tu chat, tus notas de voz y archivos, tu formulario de salud y las medidas y fotos de tu revisión semanal");
      expect(page).toContain("Formulario de salud:");
      // DM-03: no time limit, and a form more than 6 months old is asked again for a new plan or renewal.
      expect(page).toContain("Se guarda sin límite de tiempo");
      expect(page).toContain("tu último formulario tiene más de 6 meses, te pedimos uno nuevo");
      expect(page).not.toContain("Hoy no tiene un plazo de borrado automático");
    } else {
      expect(page).toContain("either of them can read your chat, your voice notes and files, your health form and the measurements and photos of your weekly check-in");
      expect(page).toContain("Health form:");
      expect(page).toContain("It is kept with no time limit");
      expect(page).toContain("your last form is more than 6 months old, we ask you for a new one");
      expect(page).not.toContain("Today it has no automatic deletion period");
    }
  });
});

describe("«Borrar todos mis datos»: the honest network caveat (GPT-C03)", () => {
  const { env } = makeEnv();
  it("the policy no longer says the server part is deleted «al momento» and explains the retry", () => {
    const esPage = renderLegalPage("privacy", "es", env);
    const enPage = renderLegalPage("privacy", "en", env);
    expect(esPage).not.toContain("esa misma opción borra al momento");
    expect(enPage).not.toContain("that same option deletes at once");
    expect(esPage).toContain("vuelve a intentar sola la parte del servidor cuando la abres con conexión");
    expect(enPage).toContain("tries the server part again by itself when you open it with a connection");
    expect(es.settings.wipeServer).toContain("la app lo vuelve a intentar sola después");
    expect(en.settings.wipeServer).toContain("the app tries again by itself later");
  });
});

describe("the app's texts never say only Marcos reads", () => {
  it("no «solo tú y Marcos» / «only you and Marcos», nor «solo tú y {{coach}}»", () => {
    const text = JSON.stringify([es, en]);
    expect(text).not.toMatch(/solo (?:tú y (?:Marcos|\{\{coach\}\})|(?:Marcos|\{\{coach\}\}) y tú)/i);
    expect(text).not.toMatch(/only (?:you and (?:Marcos|\{\{coach\}\})|(?:Marcos|\{\{coach\}\}) and you)/i);
    // DM-01: both coaches share the Central key on purpose, so either can give support; the app says so.
    expect(es.privacyInfo.leave11).toContain("tú y los dos coaches del equipo (Marcos Feliz y Génesis Vargas) pueden leer las respuestas para darte soporte");
    expect(en.privacyInfo.leave11).toContain("you and both coaches on the team (Marcos Feliz and Génesis Vargas) can read your answers so either of them can support you");
  });
});

describe("DM-02: the chat stays open 7 days after a plan ends (one constant)", () => {
  const { env } = makeEnv();
  it("the server, the policy and the app's «Plan terminado» say CHAT_GRACE_DAYS", () => {
    expect(CHAT_GRACE_DAYS).toBe(7);
    expect(SHARED_GRACE).toBe(CHAT_GRACE_DAYS);
    const esPage = renderLegalPage("privacy", "es", env);
    const enPage = renderLegalPage("privacy", "en", env);
    expect(esPage).toContain(`y ${CHAT_GRACE_DAYS} días más después de su último día`);
    expect(esPage).toContain(`y ${CHAT_GRACE_DAYS} días después de su último día`);
    expect(enPage).toContain(`and for ${CHAT_GRACE_DAYS} more days after its last day`);
    expect(enPage).toContain(`and for ${CHAT_GRACE_DAYS} days after its last day`);
    expect(esPage).not.toMatch(/30 días (?:más )?después de su último día/);
    expect(enPage).not.toMatch(/30 (?:more )?days after its last day/);
    for (const k of ["finished", "finishedNoDate"] as const) {
      expect(es.myPlan.run[k]).toContain(`por el chat ${CHAT_GRACE_DAYS} días más`);
      expect(en.myPlan.run[k]).toContain(`in the chat for ${CHAT_GRACE_DAYS} more days`);
    }
  });
});

describe("DM-01: both coaches can read and support every client (one shared Central key)", () => {
  const { env } = makeEnv();
  it("every app text about who reads the chat, the check-in, the photos and the form names both coaches, never «tu coach (… o …)»", () => {
    const esReaders = [es.chat.private, es.checkin.private, es.checkin.photos.sendOn, es.privacyInfo.leave11, es.intake.subtitle];
    const enReaders = [en.chat.private, en.checkin.private, en.checkin.photos.sendOn, en.privacyInfo.leave11, en.intake.subtitle];
    for (const t of esReaders) expect(t).toMatch(/tú y los dos coaches del equipo \(Marcos Feliz y Génesis Vargas\).*para darte soporte/);
    for (const t of enReaders) expect(t).toMatch(/you and both coaches on the team \(Marcos Feliz and Génesis Vargas\).*so either of them can support you/i);
    const text = JSON.stringify([es, en]);
    expect(text).not.toMatch(/tu coach \(Marcos Feliz o Génesis Vargas\)|your coach \(Marcos Feliz or Génesis Vargas\)/);
  });

  it("the policy says who reads: you and both coaches, for support", () => {
    expect(renderLegalPage("privacy", "es", env)).toContain("Quién puede leerlos: tú y los dos coaches del equipo, para darte soporte.");
    expect(renderLegalPage("privacy", "en", env)).toContain("Who can read them: you and both coaches on the team, so either of them can support you.");
  });
});

describe("the Central assistant: names and contact details are removed on a best-effort basis (L1-11 / ADENDA)", () => {
  const { env } = makeEnv();
  it("says the program tries to remove them, never that the text goes without them", () => {
    const esPage = renderLegalPage("privacy", "es", env);
    const enPage = renderLegalPage("privacy", "en", env);
    expect(esPage).toContain("el programa intenta quitar tu nombre y tus datos de contacto (correo, teléfono, enlaces y usuarios), aunque no siempre lo consigue");
    expect(enPage).toContain("the program tries to remove your name and contact details (email, phone, links and usernames), although it may not always succeed");
    expect(esPage).not.toContain("sin tu nombre ni tus datos de contacto");
    expect(enPage).not.toContain("without your name or contact details");
    const sentence = (page: string, start: string) => page.slice(page.indexOf(start), page.indexOf("</p>", page.indexOf(start)));
    for (const s of [sentence(esPage, "el programa intenta quitar"), sentence(enPage, "the program tries to remove")]) expect(s).not.toMatch(/garantiz|guarantee/i);
  });
});

