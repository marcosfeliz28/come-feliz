import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { CoachClient, createCoachKeys } from "../../coach-app/src/core";
import { auditLine, byUrgency, CHANGES_MAX, cleanDraft, cleanDrafts, DRAFT_LIMITS, draftHasContent, draftToPlan, emptyDraft, groupServices, intakeLocale, planProblem, planToDraft, productLabel, FORM_TOO_OLD_NOTE, refundedNote, renewalChain, renewalNote, SERVICE_STATE_NAMES, templateToDraft, todoCountdown, versionDraftToPlan, type PlanDraft } from "../../coach-app/src/todoPlans";
import { canonicalOwnId, exerciseNameIndex } from "../../src/lib/ownExercises";
import { PLAN_TEMPLATE_IDS, planTemplate, templatePart } from "../../src/lib/planTemplates";
import { provisionalQuestions } from "../../src/lib/intakeQuestions";
import { generateBoxKeys, open, seal } from "../../src/lib/e2e";
import type { IntakePayload } from "../../src/lib/intakeForm";
import { parsePlanContent } from "../../src/lib/planContent";

const random = (n: number) => crypto.getRandomValues(new Uint8Array(n));
const LIBRARY = [
  { id: "squat", name: "Sentadilla" },
  { id: "pushup", name: "Flexión de pecho" },
];

function filled(over: Partial<PlanDraft> = {}): PlanDraft {
  const d = emptyDraft(4);
  d.title = "Plan de 4 semanas";
  d.days[0]!.meals.Desayuno = "Mangú — 1 taza\nHuevo";
  d.days[0]!.exercises = "sentadilla 4x12 descanso 60 s\nCaminar 20 min";
  return { ...d, ...over };
}

describe("Planes por hacer: the list", () => {
  it("groups by state in order and leaves out states it does not show", () => {
    const groups = groupServices([
      { id: "a", state: "form_pending" },
      { id: "b", state: "in_review" },
      { id: "c", state: "active" },
      { id: "d", state: "not_viable" },
      { id: "e", state: "deleted" },
      { id: "f", state: "in_review" },
      { id: "g", state: "refunded" },
    ]);
    expect(groups.map((g) => [g.title, g.items.map((s) => s.id)])).toEqual([
      ["Por preparar", ["b", "f"]],
      ["Esperando formulario", ["a"]],
      ["Entregados", ["c"]],
      ["No viables", ["d"]],
      ["Reembolsados", ["g"]],
    ]);
  });

  it("shows refunded plans in their own labelled group (DS-058), never silently dropped", () => {
    const groups = groupServices([{ id: "r", state: "refunded" }]);
    expect(groups.find((g) => g.title === "Reembolsados")!.items.map((s) => s.id)).toEqual(["r"]);
    expect(groups.filter((g) => g.title !== "Reembolsados").every((g) => g.items.length === 0)).toBe(true);
    expect(SERVICE_STATE_NAMES.refunded).toBe("Reembolsado");
    expect(refundedNote("refunded", true)).toMatch(/borrador/);
    expect(refundedNote("refunded", false)).toMatch(/Reembolsado/);
    expect(refundedNote("in_review", true)).toBeNull();
  });

  it("writes each line of a plan's history (Central audit) in Spanish", () => {
    expect(auditLine({ action: "state", from: "in_review", to: "delivered", coach: "marcos", at: 1 })).toBe("Entregado (antes: Por preparar)");
    expect(auditLine({ action: "state", from: "in_review", to: "not_viable", coach: "marcos", at: 1 })).toBe("No viable (antes: Por preparar)");
    expect(auditLine({ action: "coach", from: "marcos", to: "genesis", coach: "genesis", at: 1 })).toBe("Atiende Génesis (antes: Marcos)");
    expect(auditLine({ action: "plan_version", from: "1", to: "2", coach: "marcos", at: 1 })).toBe("Versión 2 entregada (antes: 1)");
    expect(auditLine({ action: "plan_limit", from: null, to: "12", coach: null, at: 1 })).toBe("Cupo semanal: 12 (antes: 10 por defecto)");
    expect(auditLine({ action: "plan_limit", from: "12", to: "8", coach: null, at: 1 })).toBe("Cupo semanal: 8 (antes: 12)");
    expect(auditLine({ action: "state", from: "active", to: "refunded", coach: "marcos", source: "store", at: 1 })).toBe("Reembolsado (antes: Activo) · lo hizo la tienda (reembolso)");
    expect(auditLine({ action: "state", from: "in_review", to: "form_pending", coach: "marcos", source: "server", at: 1 })).toMatch(/^Esperando el formulario \(antes: Por preparar\) · automático/);
  });

  it("names the plan type and its length from the catalogue (weeks for an unknown product)", () => {
    expect(productLabel("plan_4", 4)).toBe("Plan completo · 1 mes (4 semanas)");
    expect(productLabel("plan_4", null)).toBe("Plan completo · 1 mes (4 semanas)");
    expect(productLabel("gluteos_8", 8)).toBe("Plan Glúteos · 2 meses (8 semanas)");
    expect(productLabel("gluteos_12", null)).toBe("Plan Glúteos · 3 meses (12 semanas)");
    expect(productLabel("rutina_4", 4)).toBe("Solo rutina · 1 mes (4 semanas)");
    expect(productLabel("dieta_4", 4)).toBe("Solo dieta · 1 mes (4 semanas)");
    expect(productLabel("guide_bulk", 4)).toBe("Reto Aumento · 28 días");
    expect(productLabel("plan_1", 1)).toBe("1 semana");
    expect(productLabel("otro", null)).toBe("Plan personalizado");
  });
});

describe("Planes por hacer: the draft becomes a plan v:2", () => {
  it("builds meals, routine and the library id, and leaves out empty meals", () => {
    const plan = draftToPlan(filled(), LIBRARY);
    expect(plan).toMatchObject({ v: 2, kind: "full", title: "Plan de 4 semanas", weeks: 4 });
    if (plan.v !== 2) throw new Error("v2");
    const day = plan.days[0]!;
    expect(day.meals).toEqual([{ name: "Desayuno", items: [{ food: "Mangú", amount: "1 taza" }, { food: "Huevo", amount: "" }] }]);
    expect(day.exercises).toEqual([
      { name: "sentadilla", sets: "4", reps: "12", rest: "60 s", exercise: "squat" },
      { name: "Caminar 20 min", sets: "-", reps: "-" },
    ]);
  });

  it("keeps the plan within the same checks as the app", () => {
    const plan = draftToPlan(filled(), LIBRARY);
    expect(parsePlanContent(plan)).toEqual(plan);
  });

  it("leaves weeks out when the field is empty, and refuses weeks out of range", () => {
    const none = draftToPlan(filled({ weeks: "" }), LIBRARY);
    expect(none.v === 2 && none.weeks).toBeFalsy();
    expect(() => draftToPlan(filled({ weeks: "17" }), LIBRARY)).toThrow("bad_plan:weeks");
    expect(() => draftToPlan(filled({ weeks: "2.5" }), LIBRARY)).toThrow("bad_plan:weeks");
  });

  it("refuses a plan without title, without days, or with an empty day", () => {
    expect(() => draftToPlan(filled({ title: "  " }), LIBRARY)).toThrow("bad_plan:title");
    expect(() => draftToPlan(filled({ days: [] }), LIBRARY)).toThrow("bad_plan:days");
    const empty = filled();
    empty.days.push({ label: "Día 2", meals: { Desayuno: "", Almuerzo: "", Merienda: "", Cena: "" }, exercises: "" });
    expect(() => draftToPlan(empty, LIBRARY)).toThrow("bad_plan:day1.empty");
  });

  it("says in Spanish what is wrong", () => {
    const message = (f: () => unknown) => {
      try {
        f();
      } catch (e) {
        return planProblem(e);
      }
      return "";
    };
    expect(message(() => draftToPlan(filled({ title: "" }), LIBRARY))).toBe("Ponle un título al plan.");
    expect(message(() => draftToPlan(filled({ weeks: "99" }), LIBRARY))).toMatch(/entre 1 y 16/);
    expect(message(() => draftToPlan(filled({ days: [] }), LIBRARY))).toMatch(/al menos un día/);
    expect(planProblem(new Error("boom"))).toMatch(/^No se pudo preparar/);
  });
});

describe("Planes por hacer: the coach client", () => {
  const coach = createCoachKeys(random);
  const clientBox = generateBoxKeys(random);
  const serviceId = "svc-abc12345";
  const payload: IntakePayload = {
    v: 1,
    serviceId,
    items: [{ id: "objetivo", pregunta: "¿Cuál es tu objetivo principal?", respuesta: "Bajar grasa" }],
    confirmedAt: 1_700_000_000_000,
  };

  function clientWith(reply: unknown, calls: { url: string; body: string }[] = []) {
    const fetchImpl = (async (url: string, init: RequestInit) => {
      calls.push({ url, body: new TextDecoder().decode(init.body as Uint8Array) });
      return new Response(JSON.stringify(reply), { status: 200, headers: { "Content-Type": "application/json" } });
    }) as unknown as typeof fetch;
    return new CoachClient("https://example.test", coach, random, fetchImpl, () => 1_700_000_000_000);
  }

  it("opens the form with the client's key, and refuses another key or another purchase", async () => {
    const box = seal(new TextEncoder().encode(JSON.stringify(payload)), clientBox, [coach.box.publicKey, clientBox.publicKey], random);
    const ok = await clientWith({ box, updatedAt: 5 }).intake(serviceId, clientBox.publicKey);
    expect(ok).toEqual({ ok: true, form: payload, updatedAt: 5 });

    const stranger = generateBoxKeys(random);
    expect(await clientWith({ box, updatedAt: 5 }).intake(serviceId, stranger.publicKey)).toEqual({ ok: false });
    expect(await clientWith({ box, updatedAt: 5 }).intake("otro-servicio-9", clientBox.publicKey)).toEqual({ ok: false });
  });

  it("a renewal opens the form of the plan it renews (the chain comes from the services list, never from the server)", async () => {
    const box = seal(new TextEncoder().encode(JSON.stringify(payload)), clientBox, [coach.box.publicKey, clientBox.publicKey], random);
    const list = [
      { id: serviceId, client: "c1", renewalOf: null },
      { id: "svc-renew-2", client: "c1", renewalOf: serviceId },
      { id: "svc-renew-3", client: "c1", renewalOf: "svc-renew-2" },
      { id: "svc-other-c2", client: "c2", renewalOf: serviceId },
    ];
    expect(renewalChain(list, "svc-renew-3")).toEqual(["svc-renew-3", "svc-renew-2", serviceId]);
    // Another client's service never borrows this form.
    expect(renewalChain(list, "svc-other-c2")).toEqual(["svc-other-c2"]);
    expect(await clientWith({ box, updatedAt: 5 }).intake("svc-renew-3", clientBox.publicKey, renewalChain(list, "svc-renew-3"))).toEqual({ ok: true, form: payload, updatedAt: 5 });
    expect(await clientWith({ box, updatedAt: 5 }).intake("svc-other-c2", clientBox.publicKey, renewalChain(list, "svc-other-c2"))).toEqual({ ok: false });
  });

  it("sends the plan with the purchase id and kind full, sealed for the client", async () => {
    const calls: { url: string; body: string }[] = [];
    const plan = draftToPlan(filled(), LIBRARY);
    await clientWith({ ok: true, notified: true }, calls).sendPlan("cliente-1", clientBox.publicKey, plan, "plan-id-1", serviceId);
    expect(calls[0]!.url).toBe("https://example.test/v1/coach-app/plan-put");
    const body = JSON.parse(calls[0]!.body) as { client: string; id: string; kind: string; serviceId: string; box: Parameters<typeof open>[0] };
    expect(body).toMatchObject({ client: "cliente-1", id: "plan-id-1", kind: "full", serviceId });
    // Sealed by the coach for the client: the client opens it with the coach's key as sender.
    const text = new TextDecoder().decode(open(body.box, clientBox, coach.box.publicKey));
    expect(JSON.parse(text)).toEqual(plan);
  });

  it("leaves serviceId out when the plan is not linked to a purchase", async () => {
    const calls: { url: string; body: string }[] = [];
    await clientWith({ ok: true, notified: false }, calls).sendPlan("cliente-1", clientBox.publicKey, draftToPlan(filled(), LIBRARY));
    expect(JSON.parse(calls[0]!.body)).not.toHaveProperty("serviceId");
  });
});

describe("Planes por hacer: drafts kept on the PC (audit point 49)", () => {
  it("a stored draft comes back as it was typed", () => {
    const d = filled();
    expect(cleanDrafts({ "svc-abc12345": d })).toEqual({ "svc-abc12345": d });
    expect(draftHasContent(d)).toBe(true);
    expect(draftHasContent(emptyDraft(4))).toBe(true); // the weeks are filled in from the purchase
    expect(draftHasContent(emptyDraft(null))).toBe(false);
  });

  it("anything malformed is left out or cut to the editor's limits, never thrown", () => {
    expect(cleanDrafts(null)).toEqual({});
    expect(cleanDrafts([filled()])).toEqual({});
    expect(cleanDrafts({ "bad id!": filled(), short: filled(), "svc-abc12345": "texto" })).toEqual({});
    const big = cleanDraft({ title: "T".repeat(500), notes: 7, weeks: "123456", days: Array.from({ length: 40 }, () => ({ label: "", meals: { Desayuno: "x".repeat(5000), Otra: "y" }, exercises: null })) })!;
    expect(big.title).toHaveLength(DRAFT_LIMITS.title);
    expect(big.notes).toBe("");
    expect(big.weeks).toBe("1234");
    expect(big.days).toHaveLength(DRAFT_LIMITS.days);
    expect(big.days[0]).toEqual({ label: "Día 1", meals: { Desayuno: "x".repeat(DRAFT_LIMITS.text), Almuerzo: "", Merienda: "", Cena: "" }, exercises: "" });
    expect(cleanDraft({ title: "x", days: [] })!.days).toHaveLength(1);
    const many = Object.fromEntries(Array.from({ length: DRAFT_LIMITS.plans + 5 }, (_, i) => [`svc-${String(i).padStart(8, "0")}`, filled()]));
    expect(Object.keys(cleanDrafts(many))).toHaveLength(DRAFT_LIMITS.plans);
  });
});

describe("Planes por hacer: 2 business days from the form (audit points 55/56)", () => {
  // Monday 7 December 2026, 10:00 in Santo Domingo → due Wednesday 9 at 18:00.
  const intakeAt = Date.parse("2026-12-07T10:00:00-04:00");
  const svc = (over: Record<string, unknown> = {}) => ({ id: "x", state: "in_review", intakeAt, createdAt: intakeAt - 1000, ...over }) as { id: string; state: string; intakeAt: number | null; createdAt: number };

  it("says the deadline and the hours left, coloured by urgency", () => {
    expect(todoCountdown(svc(), Date.parse("2026-12-07T12:00:00-04:00"))).toMatchObject({ text: "Entregar a más tardar el mié 09/12 (18:00) · faltan 54 h", level: "ok" });
    expect(todoCountdown(svc(), Date.parse("2026-12-09T09:00:00-04:00"))).toMatchObject({ text: "Entregar a más tardar el mié 09/12 (18:00) · faltan 9 h", level: "soon" });
    expect(todoCountdown(svc(), Date.parse("2026-12-09T17:45:00-04:00"))).toMatchObject({ text: "Entregar a más tardar el mié 09/12 (18:00) · vence en menos de 1 h", level: "soon" });
    expect(todoCountdown(svc(), Date.parse("2026-12-10T08:00:00-04:00"))).toMatchObject({ text: "Entregar a más tardar el mié 09/12 (18:00) · atrasado 14 h", level: "late" });
  });

  it("a test (sandbox) purchase never has a deadline nor shows as late", () => {
    expect(todoCountdown({ ...svc(), test: true }, Date.parse("2026-12-10T08:00:00-04:00"))).toBeNull();
    expect(todoCountdown({ ...svc(), test: false }, Date.parse("2026-12-10T08:00:00-04:00"))).toMatchObject({ level: "late" });
  });

  it("a form sent on Friday evening or the weekend is due on Tuesday", () => {
    const friday = Date.parse("2026-12-11T19:00:00-04:00");
    expect(todoCountdown(svc({ intakeAt: friday }), friday)!.text).toContain("mar 15/12");
    const sunday = Date.parse("2026-12-13T10:00:00-04:00");
    expect(todoCountdown(svc({ intakeAt: sunday }), sunday)!.text).toContain("mar 15/12");
  });

  it("only for plans to prepare with a form (an older server without intakeAt shows nothing)", () => {
    expect(todoCountdown(svc({ state: "form_pending" }), intakeAt)).toBeNull();
    expect(todoCountdown(svc({ state: "delivered" }), intakeAt)).toBeNull();
    expect(todoCountdown(svc({ intakeAt: undefined }), intakeAt)).toBeNull();
  });

  it("a renewal that reuses the earlier form counts its 2 business days from its payment (dueFrom), with the 18:00 cut-off", () => {
    // Paid Monday 7 Dec at 18:30 (after the cut-off) → counts from Tuesday → due Thursday 10 at 18:00.
    const paid = Date.parse("2026-12-07T18:30:00-04:00");
    const renewal = { id: "r", state: "in_review", intakeAt: null, dueFrom: paid, createdAt: paid };
    expect(todoCountdown(renewal, paid)!.text).toContain("jue 10/12");
    // Its own new form (after the earlier one was deleted) moves the start to that form.
    const form = Date.parse("2026-12-09T09:00:00-04:00");
    expect(todoCountdown({ ...renewal, intakeAt: form, dueFrom: form }, form)!.text).toContain("vie 11/12");
    // Asked for its form again: no countdown until the form arrives.
    expect(todoCountdown({ ...renewal, state: "form_pending", dueFrom: null }, paid)).toBeNull();
    // The most urgent first: the renewal paid on Monday goes before a form received on Tuesday.
    const tuesdayForm = { id: "t", state: "in_review", intakeAt: Date.parse("2026-12-08T10:00:00-04:00"), createdAt: paid - 5000 };
    expect(byUrgency([tuesdayForm, renewal]).map((x) => x.id)).toEqual(["r", "t"]);
  });

  it("the list and the plan colour the line alike: the colour rules beat the list row's muted `.msg small` (QA encargo 42)", () => {
    expect(todoCountdown(svc(), Date.parse("2026-12-07T12:00:00-04:00"))!.className).toBe("due due-ok");
    expect(todoCountdown(svc(), Date.parse("2026-12-09T09:00:00-04:00"))!.className).toBe("due due-soon");
    expect(todoCountdown(svc(), Date.parse("2026-12-10T08:00:00-04:00"))!.className).toBe("due due-late");
    const css = readFileSync(new URL("../../coach-app/src/renderer/style.css", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    // Specificity as [classes, elements]; the rule colouring every <small> inside a list row.
    const spec = (sel: string) => [(sel.match(/[.:][\w-]+/g) ?? []).length, (sel.replace(/[.:#][\w-]+/g, " ").match(/[a-z]+/gi) ?? []).length];
    const beats = (a: number[], b: number[]) => a[0]! > b[0]! || (a[0] === b[0] && a[1]! >= b[1]!);
    const rules = [...css.matchAll(/([^{}]+)\{([^}]*)\}/g)].flatMap((m) => m[1]!.split(",").map((sel) => ({ sel: sel.trim(), body: m[2]! })));
    const muted = rules.filter((r) => /(^|\s)small$/.test(r.sel) && /(^|;)\s*color\s*:/.test(r.body));
    expect(muted.map((r) => r.sel)).toContain(".msg small");
    for (const level of ["ok", "soon", "late"]) {
      const rule = rules.find((r) => r.sel.includes(`.due-${level}`) && /color\s*:/.test(r.body));
      expect(rule, level).toBeDefined();
      for (const m of muted) expect(beats(spec(rule!.sel), spec(m.sel)), `${rule!.sel} vs ${m.sel}`).toBe(true);
    }
    // One function draws the line in both places.
    const app = readFileSync(new URL("../../coach-app/src/renderer/app.ts", import.meta.url), "utf8");
    expect(app.match(/dueLine\(s\)/g)).toHaveLength(2);
    expect(app).toContain("class: due.className");
  });

  it("the oldest form first", () => {
    const list = [svc({ id: "b", intakeAt: intakeAt + 5000 }), svc({ id: "a" }), svc({ id: "c", intakeAt: null, createdAt: intakeAt + 1 })];
    expect(byUrgency(list).map((s) => s.id)).toEqual(["a", "c", "b"]);
  });
});

describe("Planes por hacer: the plan PDF's language from the form (audit point 53)", () => {
  const catalogs = { es: provisionalQuestions("es"), en: provisionalQuestions("en") };
  const asFilled = (lang: "es" | "en") => catalogs[lang].map((q) => ({ pregunta: q.pregunta }));

  it("is the language whose questions the form carries", () => {
    expect(intakeLocale(asFilled("es"), catalogs)).toBe("es");
    expect(intakeLocale(asFilled("en"), catalogs)).toBe("en");
    expect(intakeLocale(asFilled("en").slice(0, 2), catalogs)).toBe("en");
  });

  it("is unknown for another questionnaire or a tie", () => {
    expect(intakeLocale([{ pregunta: "¿Pregunta nueva?" }], catalogs)).toBeNull();
    expect(intakeLocale([], catalogs)).toBeNull();
    expect(intakeLocale([asFilled("es")[0]!, asFilled("en")[1]!], catalogs)).toBeNull();
  });
});

describe("Nueva versión (point 48): the delivered plan back in the editor", () => {
  it("planToDraft gives back the same plan for a plan made in the editor", () => {
    const d = filled();
    d.days.push({ label: "Día 2 · piernas", meals: { Desayuno: "", Almuerzo: "Arroz — 1 taza\nPollo guisado — 150 g", Merienda: "", Cena: "Ensalada" }, exercises: "Flexión de pecho 3x10\nPlancha 3x30 s descanso 45 s" });
    const plan = draftToPlan(d, LIBRARY);
    const again = planToDraft(plan, 2);
    expect(again.version).toBe(2);
    expect(again.changes).toBe("");
    expect(draftToPlan(again, LIBRARY)).toEqual(plan);
  });

  it("a new version never carries the delivered plan's PDF (point 53: each version gets its own)", () => {
    const delivered = { ...draftToPlan(filled(), LIBRARY), pdf: { id: "planpdf_svc_0123456789abcdef", name: "plan.pdf", size: 10, parts: 1, sha256: "a".repeat(64) } };
    const d = planToDraft(delivered as Parameters<typeof planToDraft>[0], 2);
    d.changes = "Nota";
    expect(versionDraftToPlan(d, LIBRARY)).not.toHaveProperty("pdf");
  });

  it("a meal the editor does not have is kept under «Cena» with its name; weeks and notes come back", () => {
    const v1 = parsePlanContent({ v: 1, kind: "diet", title: "Dieta", notes: "Agua", days: [{ label: "Lunes", meals: [{ name: "Pre-entreno", items: [{ food: "Guineo", amount: "1" }] }] }] });
    const d = planToDraft(v1, 2);
    expect(d.days[0]!.meals.Cena).toBe("Pre-entreno: Guineo — 1");
    expect(d.notes).toBe("Agua");
    expect(d.weeks).toBe("");
  });

  it("the version to deliver carries its number and the note; without a note it says what is missing", () => {
    const d = planToDraft(draftToPlan(filled(), LIBRARY), 3);
    expect(() => versionDraftToPlan(d, LIBRARY)).toThrow("bad_plan:changes_missing");
    expect(planProblem(new Error("bad_plan:changes_missing"))).toContain("Qué cambió");
    d.changes = "  Subí la sentadilla a 4 series.  ";
    expect(versionDraftToPlan(d, LIBRARY)).toMatchObject({ v: 2, version: 3, changes: "Subí la sentadilla a 4 series." });
    d.changes = "x".repeat(CHANGES_MAX + 1);
    expect(() => versionDraftToPlan(d, LIBRARY)).toThrow("bad_plan:changes");
    expect(() => versionDraftToPlan({ ...d, version: 1, changes: "ok" }, LIBRARY)).toThrow("bad_plan:planVersion");
  });

  it("the stored draft keeps the version and its note; a version draft is kept even untouched", () => {
    const d = planToDraft(draftToPlan(filled(), LIBRARY), 2);
    d.changes = "Nota";
    expect(cleanDraft(JSON.parse(JSON.stringify(d)))).toMatchObject({ version: 2, changes: "Nota" });
    expect(cleanDraft({ ...d, version: 99 })?.version).toBeUndefined();
    expect(draftHasContent({ ...emptyDraft(4), version: 2, changes: "" })).toBe(true);
    expect(draftHasContent(emptyDraft(null))).toBe(false);
  });
});

describe("Planes por hacer: templates (point 50)", () => {
  // The Central's library: every exercise by its Spanish and English names (coach-app/src/renderer/app.ts).
  const FULL = exerciseNameIndex();
  const SLOT: Record<string, string> = { Breakfast: "Desayuno", Lunch: "Almuerzo", Snack: "Merienda", Dinner: "Cena" };

  for (const id of PLAN_TEMPLATE_IDS) {
    for (const locale of ["es", "en"] as const) {
      it(`${id}.${locale}: template → draft → plan keeps every day, food, amount, exercise id and day note`, () => {
        const tpl = planTemplate(id, locale);
        const draft = templateToDraft(tpl);
        expect(draft.version).toBeUndefined();
        expect(draft.changes).toBeUndefined();
        expect(draftHasContent(draft)).toBe(true);
        const back = draftToPlan(draft, FULL);
        expect(back.title).toBe(tpl.title);
        expect(back.notes).toBe(tpl.notes);
        expect(back.v === 2 && back.weeks).toBe(tpl.v === 2 && tpl.weeks);
        expect(back.days).toHaveLength(tpl.days.length);
        tpl.days.forEach((d, i) => {
          const b = back.days[i]!;
          expect(b.label).toBe(d.label);
          expect(b.meals).toEqual(d.meals?.map((m) => ({ ...m, name: SLOT[m.name] ?? m.name })));
          // The same exercise for the phone: a library id merged into a challenge one comes back as the challenge id (ownExercise resolves both).
          expect(b.exercises?.map((e) => [e.name, e.sets, e.reps, e.rest, e.exercise])).toEqual(d.exercises?.map((e) => [e.name, e.sets, e.reps, e.rest, canonicalOwnId(e.exercise!)]));
          expect(b.note?.startsWith(d.note ?? "")).toBe(true);
          for (const e of d.exercises ?? []) if (e.note) expect(b.note).toContain(`${e.name}: ${e.note}`);
        });
        // What Marcos keeps on this PC loads again the same.
        expect(cleanDraft(JSON.parse(JSON.stringify(draft)))).toEqual(draft);
      });
    }
  }

  it("Solo dieta / Solo rutina: the part of a template goes through the editor and comes back with only meals or only exercises (GPT-053)", () => {
    for (const locale of ["es", "en"] as const) {
      const diet = draftToPlan(templateToDraft(templatePart(planTemplate("base-4", locale), "diet")), FULL);
      expect(diet.days.every((d) => !d.exercises && (d.meals?.length ?? 0) > 0)).toBe(true);
      const routine = draftToPlan(templateToDraft(templatePart(planTemplate("secado", locale), "routine")), FULL);
      expect(routine.days.every((d) => !d.meals)).toBe(true);
      expect(routine.days.some((d) => (d.exercises?.length ?? 0) > 0)).toBe(true);
    }
  });

  it("a draft saved before day notes existed still loads, and an empty note is not kept", () => {
    const old = { title: "T", notes: "", weeks: "4", days: [{ label: "Día 1", meals: { Desayuno: "Mangú", Almuerzo: "", Merienda: "", Cena: "" }, exercises: "" }] };
    expect(cleanDraft(old)).toEqual(old);
    expect(cleanDraft({ ...old, days: [{ ...old.days[0], note: "" }] })).toEqual(old);
    expect(draftToPlan({ ...old, days: [{ ...old.days[0]!, note: "Totales: 1800 kcal" }] }, []).days[0]!.note).toBe("Totales: 1800 kcal");
  });

  it("a new version keeps the delivered plan's day notes", () => {
    const plan = parsePlanContent({ v: 2, kind: "full", title: "P", days: [{ label: "Día 1", note: "Nota del día", meals: [{ name: "Desayuno", items: [{ food: "Mangú", amount: "1 taza" }] }] }] });
    expect(planToDraft(plan, 2).days[0]!.note).toBe("Nota del día");
  });
});

describe("DM-03: the Central's note on a renewal whose form was too old", () => {
  it("says «formulario de hace más de 6 meses: se pidió uno nuevo» instead of «usa el formulario anterior»", () => {
    expect(FORM_TOO_OLD_NOTE).toBe("formulario de hace más de 6 meses: se pidió uno nuevo");
    expect(renewalNote({ renewalOf: "a", hasIntake: false, intakeAt: null, reusesForm: false, formTooOld: true })).toBe(" · renovación · formulario de hace más de 6 meses: se pidió uno nuevo");
    expect(renewalNote({ renewalOf: "a", hasIntake: true, intakeAt: null, reusesForm: true })).toBe(" · renovación (usa el formulario anterior)");
    expect(renewalNote({ renewalOf: "a", hasIntake: true, intakeAt: 5, reusesForm: false, formTooOld: false })).toBe(" · renovación");
    expect(renewalNote({ renewalOf: null, hasIntake: false, formTooOld: true })).toBe("");
  });
});

