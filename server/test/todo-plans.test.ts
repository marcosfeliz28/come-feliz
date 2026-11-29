import { describe, expect, it } from "vitest";

import { CoachClient, createCoachKeys } from "../../coach-app/src/core";
import { draftToPlan, emptyDraft, groupServices, planProblem, productLabel, type PlanDraft } from "../../coach-app/src/todoPlans";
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
    ]);
    expect(groups.map((g) => [g.title, g.items.map((s) => s.id)])).toEqual([
      ["Por preparar", ["b", "f"]],
      ["Esperando formulario", ["a"]],
      ["Entregados", ["c"]],
      ["No viables", ["d"]],
    ]);
  });

  it("names the product in weeks", () => {
    expect(productLabel("plan_4", 4)).toBe("4 semanas");
    expect(productLabel("plan_4", null)).toBe("4 semanas");
    expect(productLabel("plan_1", 1)).toBe("1 semana");
    expect(productLabel("otro", null)).toBe("Plan personalizado");
    expect(productLabel("gluteos_8", 8)).toBe("Glúteos · 8 semanas");
    expect(productLabel("gluteos_12", null)).toBe("Glúteos · 12 semanas");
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
