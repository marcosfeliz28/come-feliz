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

describe("the Central assistant: our server, not the program, removes names and contact details on a best-effort basis (L1-11 / ADENDA)", () => {
  const { env } = makeEnv();
  const sentence = (page: string, start: string) => page.slice(page.indexOf(start), page.indexOf("</p>", page.indexOf(start)));
  it("says the decrypted text and the name go to our server, which tries to remove them before Anthropic", () => {
    const esPage = renderLegalPage("privacy", "es", env);
    const enPage = renderLegalPage("privacy", "en", env);
    expect(esPage).toContain("su programa envía a nuestro servidor el texto de ese chat, ya descifrado, y tu nombre si lo tiene");
    expect(esPage).toContain("Nuestro servidor intenta quitar de ese texto tu nombre y tus datos de contacto (correo, teléfono, enlaces y usuarios), aunque no siempre lo consigue, y después lo envía a Anthropic (Claude)");
    expect(esPage).toContain("tu nombre no se envía aparte a Anthropic");
    expect(enPage).toContain("the program sends our server the text of that chat, already decrypted, and your name if it has it");
    expect(enPage).toContain("Our server tries to remove your name and contact details (email, phone, links and usernames) from that text, although it may not always succeed, and then sends it to Anthropic (Claude)");
    expect(enPage).toContain("your name is not sent to Anthropic separately");
    // The old wording credited the program with the redaction (server/src/lib/assistant.ts redactPersonal runs on the server).
    expect(esPage).not.toContain("el programa intenta quitar");
    expect(enPage).not.toContain("the program tries to remove");
    expect(esPage).not.toContain("sin tu nombre ni tus datos de contacto");
    expect(enPage).not.toContain("without your name or contact details");
    for (const s of [sentence(esPage, "Nuestro servidor intenta quitar"), sentence(enPage, "Our server tries to remove")]) expect(s).not.toMatch(/garantiz|guarantee/i);
  });

  it("lists the metadata that can go with the text, and which of it is not filtered", () => {
    const esPage = renderLegalPage("privacy", "es", env);
    const enPage = renderLegalPage("privacy", "en", env);
    expect(esPage).toContain("hace cuántos días se escribió cada mensaje; solo si el coach lo pide, sus notas privadas sobre ti; y, en los resúmenes, el nombre de tu plan, los días desde tu último mensaje y desde la última respuesta del coach, cuántos mensajes tuyos no ha leído y, solo si el coach lo pide, sus etiquetas sobre ti");
    expect(esPage).toContain("Las notas pasan por el mismo intento de quitar datos personales; el nombre del plan y las etiquetas, no.");
    expect(esPage).toContain("Nuestro servidor no guarda nada de esto ni lo escribe en sus registros");
    expect(enPage).toContain("how many days ago each message was written; only if the coach asks for it, the coach’s private notes about you; and, in summaries, your plan’s name, the days since your last message and since the coach’s last reply, how many of your messages are unread and, only if the coach asks for it, the coach’s tags about you");
    expect(enPage).toContain("The notes go through the same attempt to remove personal data; the plan’s name and the tags do not.");
    expect(enPage).toContain("Our server does not store any of this or write it to its logs");
  });
});

describe("the first name stays on the phone unless it goes in a WhatsApp summary (L1-11 / ADENDA)", () => {
  const { env } = makeEnv();
  it("the summary and section 1 state the exception, and the summary says who receives it", () => {
    const esPage = renderLegalPage("privacy", "es", env);
    const enPage = renderLegalPage("privacy", "en", env);
    expect(esPage).toContain("un nombre de pila opcional, que se queda solo en tu teléfono, salvo que lo incluyas en un resumen por WhatsApp (sección 6).");
    expect(esPage).toContain("tu nombre solo sale del teléfono si tú lo incluyes en un resumen por WhatsApp (sección 6)");
    expect(esPage).toContain("Marcos lo recibe en el WhatsApp de Come Feliz, con tu número de teléfono y tu nombre de perfil de WhatsApp");
    expect(enPage).toContain("an optional first name, which stays only on your phone unless you include it in a WhatsApp summary (section 6).");
    expect(enPage).toContain("your name only leaves the phone if you include it in a WhatsApp summary (section 6)");
    expect(enPage).toContain("Marcos receives it on Come Feliz’s WhatsApp, with your phone number and your WhatsApp profile name");
    // The WhatsApp summary is only for an earlier purchase that included it (8 Dec review, §7.2.1).
    expect(esPage).toContain("Si una compra anterior tuya lo incluía");
    expect(enPage).toContain("If an earlier purchase of yours included it");
  });

  it("the chat is referred to as section 6, never the wrong section 4", () => {
    const esPage = renderLegalPage("privacy", "es", env);
    const enPage = renderLegalPage("privacy", "en", env);
    expect(esPage).toContain("es por el chat de la app (más abajo, en esta sección 6)");
    expect(enPage).toContain("is through the in-app chat (below, in this section 6)");
    expect(esPage).not.toContain("chat de la app (sección 4)");
    expect(enPage).not.toContain("in-app chat (section 4)");
  });
});

describe("§5 ads: what allowing tracking on iPhone means (DM-08 A)", () => {
  const { env } = makeEnv();
  it("explains ATT after consent, tracking if allowed, what non-personalized still does, and where to change it", () => {
    const esPage = renderLegalPage("privacy", "es", env);
    const enPage = renderLegalPage("privacy", "en", env);
    expect(esPage).toContain("En iPhone, solo cuando el consentimiento anterior permite pedir anuncios, se te pide permiso mediante App Tracking Transparency (ATT).");
    expect(esPage).toContain("Si lo autorizas, AdMob puede usar el identificador de publicidad y los datos de publicidad de tu iPhone para rastreo");
    expect(esPage).toContain("eso no significa que AdMob deje de tratar datos");
    expect(esPage).toContain("Ajustes de iOS → Privacidad y seguridad → Rastreo");
    expect(esPage).toContain("solo anuncios para todo público (clasificación G)");
    expect(esPage).toContain("el enlace «Reportar este anuncio» abre tu app de correo");
    expect(esPage).toContain("Una versión de la app sin anuncios configurados no inicia AdMob ni te pide el permiso de rastreo.");
    expect(enPage).toContain("On iPhone, only once the consent step allows ads to be requested, you are asked for permission through App Tracking Transparency (ATT).");
    expect(enPage).toContain("If you allow it, AdMob may use your iPhone's advertising identifier and advertising data for tracking");
    expect(enPage).toContain("that does not mean AdMob stops processing data");
    expect(enPage).toContain("iOS Settings → Privacy &amp; Security → Tracking");
    expect(enPage).toContain("only for ads suitable for general audiences (rating G)");
    expect(enPage).toContain("the “Report this ad” link opens your mail app");
    expect(enPage).toContain("A version of the app with no ads configured does not start AdMob or ask for the tracking permission.");
    for (const page of [esPage, enPage]) {
      const five = page.slice(page.indexOf("<h2>5."), page.indexOf("<h2>6."));
      expect(five).not.toMatch(/garantiz|guarantee/i);
    }
  });
});

describe("uninstalling does not delete system backups (Android's Google backup keeps the diary)", () => {
  const { env } = makeEnv();
  it("privacy §1 and §11, support and /delete-account say so, and never «se borran al desinstalar la app»", () => {
    const pages = (lang: "es" | "en") => (["privacy", "support", "delete-account"] as const).map((k) => renderLegalPage(k, lang, env)).join("\n");
    const esText = pages("es");
    const enText = pages("en");
    expect(esText).not.toContain("se borran al desinstalar la app");
    expect(esText).not.toContain("Si desinstalas la app, estos datos se borran.");
    expect(esText).not.toContain("Si desinstalas la app sin copia de seguridad, los datos se pierden.");
    expect(enText).not.toContain("deleted when you uninstall the app");
    expect(enText).not.toContain("If you uninstall the app, this data is deleted.");
    expect(enText).not.toContain("the data is lost");
    const esPrivacy = renderLegalPage("privacy", "es", env);
    const enPrivacy = renderLegalPage("privacy", "en", env);
    expect(esPrivacy).toContain("pero no se borran las copias o transferencias del sistema (en Android, la copia de Google puede conservar tu diario");
    expect(esPrivacy).toContain("Desinstalar la app no borra las copias o transferencias del sistema (en Android, la copia de Google del teléfono puede conservar tu diario y devolverlo si vuelves a instalar la app");
    expect(esPrivacy).toContain("las copias que exportaste ni los datos de nuestro servidor.");
    expect(enPrivacy).toContain("but system backups or transfers (on Android, the Google backup may keep your diary");
    expect(enPrivacy).toContain("Uninstalling the app does not delete system backups or transfers (on Android, the phone’s Google backup may keep your diary and bring it back if you install the app again");
    expect(enPrivacy).toContain("copies you exported or data on our server.");
    expect(renderLegalPage("support", "es", env)).toContain("Desinstalar no borra esa copia de Google ni las copias que exportaste.");
    expect(renderLegalPage("support", "en", env)).toContain("Uninstalling does not delete that Google backup or the copies you exported.");
    expect(renderLegalPage("delete-account", "es", env)).toContain("Desinstalar la app los borra del teléfono, pero no borra las copias o transferencias del sistema");
    expect(renderLegalPage("delete-account", "en", env)).toContain("Uninstalling the app deletes them from the phone, but does not delete system backups or transfers");
  });
});

describe("§7: the two emails the person may send (diagnostics report and «Reportar este anuncio»)", () => {
  const { env } = makeEnv();
  it("names both, says the report is technical only and that Marcos receives the sender's address", () => {
    const esPage = renderLegalPage("privacy", "es", env);
    const enPage = renderLegalPage("privacy", "en", env);
    const seven = (page: string) => page.slice(page.indexOf("<h2>7."), page.indexOf("<h2>8."));
    expect(seven(esPage)).toContain("«Enviar reporte a Marcos», en Diagnóstico técnico, lleva solo datos técnicos");
    expect(seven(esPage)).toContain("sin tu diario, tus datos de salud ni tu nombre");
    expect(seven(esPage)).toContain("«Reportar este anuncio», debajo del anuncio en iPhone");
    expect(seven(esPage)).toContain("Marcos recibe también tu dirección de correo");
    expect(seven(enPage)).toContain("“Send report to Marcos”, in Technical diagnostics, carries only technical data");
    expect(seven(enPage)).toContain("without your diary, your health data or your name");
    expect(seven(enPage)).toContain("“Report this ad”, under the ad on iPhone");
    expect(seven(enPage)).toContain("Marcos also receives your email address");
  });
});

describe("8 Dec review corrections stay in place (WhatsApp summary, plan PDF, deletion retry)", () => {
  const { env } = makeEnv();
  it("keeps the corrected texts", () => {
    const esPage = renderLegalPage("privacy", "es", env);
    const enPage = renderLegalPage("privacy", "en", env);
    expect(esPage).toContain("después, a los 90 días de enviarlo, se borra");
    expect(enPage).toContain("after that, it is deleted once 90 days have passed since it was sent");
    expect(esPage).not.toContain("como mínimo, durante el plan");
    expect(esPage).toContain("No hace falta escribirnos ni enviar un recibo.");
    expect(esPage).toContain("Si no tienes cuenta vinculada, esa misma opción borra lo que nuestro servidor guarda de ese teléfono");
    expect(esPage).not.toContain("[URL PÚBLICA");
    expect(esPage).not.toContain("usa el canal de soporte");
  });
});
