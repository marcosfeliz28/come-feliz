import { describe, expect, it } from "vitest";

import {
  appendLine,
  catalogFoodLine,
  dayTotals,
  dayTotalsText,
  draftToPlan,
  emptyDraft,
  exerciseVideoLabel,
  exerciseVideoWarnings,
  FOOD_CATALOG,
  gramsOf,
  libraryExerciseLine,
  noteWithTotals,
  planToDraft,
  templateToDraft,
  totalsLine,
  VIDEO_INDEX,
  type PlanDraft,
} from "../../coach-app/src/todoPlans";
import { LOCAL_FOODS } from "../../src/data/foods-latam";
import { exerciseNameIndex } from "../../src/lib/ownExercises";
import { parseExerciseLine, parseFoodLines } from "../../src/lib/planContent";
import { PLAN_TEMPLATE_IDS, planTemplate } from "../../src/lib/planTemplates";

/* L3-26: foods from the app's catalogue (grams) and exercises from its library, with the day's totals in the note. */

const LIBRARY = exerciseNameIndex();
const food = (id: string) => FOOD_CATALOG.find((f) => f.id === id)!;
const MANGU = food("do-mangu");

function draft(meals: Partial<PlanDraft["days"][number]["meals"]>, exercises = "", note?: string): PlanDraft {
  const d = emptyDraft(4);
  d.title = "Plan";
  d.days[0]!.meals = { ...d.days[0]!.meals, ...meals };
  d.days[0]!.exercises = exercises;
  if (note !== undefined) d.days[0]!.note = note;
  return d;
}

describe("L3-26: the lists", () => {
  it("the food list is the app's catalogue, ids and values included", () => {
    expect(FOOD_CATALOG).toHaveLength(LOCAL_FOODS.length);
    expect(MANGU).toEqual({ id: "do-mangu", es: "Mangú", en: expect.stringContaining("Mangú"), per100g: { kcal: 155, protein: 1, carbs: 27, fat: 5.2 } });
  });

  it("every catalogue name, in both languages, comes back whole from the line the list writes", () => {
    for (const f of FOOD_CATALOG) {
      for (const locale of ["es", "en"] as const) {
        const [item] = parseFoodLines(catalogFoodLine(f, 150, locale));
        expect(item).toEqual({ food: locale === "es" ? f.es : f.en, amount: "150 g" });
      }
    }
  });

  it("every library exercise comes back whole and gets its id in the plan (the phone opens its video)", () => {
    for (const e of LIBRARY) {
      const line = libraryExerciseLine(e.name, 3, "12", "60 s");
      expect(parseExerciseLine(line)).toEqual({ name: e.name, sets: "3", reps: "12", rest: "60 s" });
    }
    const pick = LIBRARY.find((e) => VIDEO_INDEX.withVideo.has(e.id))!;
    const plan = draftToPlan(draft({}, libraryExerciseLine(pick.name, 4, "10", "")), LIBRARY);
    expect(plan.days[0]!.exercises![0]).toMatchObject({ name: pick.name, sets: "4", reps: "10", exercise: pick.id });
    expect(exerciseVideoLabel(pick.id)).toBe("con video");
  });

  it("a picked exercise without video is still warned about (L2-24)", () => {
    const none = LIBRARY.find((e) => !VIDEO_INDEX.withVideo.has(e.id) && !VIDEO_INDEX.held.has(e.id))!;
    expect(exerciseVideoLabel(none.id)).toBe("sin video");
    const [w] = exerciseVideoWarnings(draft({}, libraryExerciseLine(none.name, 3, "12", "60 s")), LIBRARY);
    expect(w).toMatchObject({ name: none.name, reason: "no_video" });
  });

  it("a picked line goes under what the box had; free text stays", () => {
    expect(appendLine("Agua con limón\n\n", "Mangú — 150 g")).toBe("Agua con limón\nMangú — 150 g");
    expect(appendLine("", "Mangú — 150 g")).toBe("Mangú — 150 g");
  });
});

describe("L3-26: the day's totals", () => {
  it("adds up catalogue foods in grams; free-text lines and other amounts are listed, not guessed", () => {
    const t = dayTotals(draft({ Desayuno: "Mangú — 200 g\nCafé con leche — 1 taza", Almuerzo: "Algo de mi abuela" }).days[0]!);
    expect(t.counted).toBe(1);
    expect(t.kcal).toBeCloseTo(310, 5);
    expect(t.carbs).toBeCloseTo(54, 5);
    expect(t.skipped).toEqual([
      { meal: "Desayuno", line: "Café con leche — 1 taza", why: expect.stringMatching(/unknown|no_grams/) },
      { meal: "Almuerzo", line: "Algo de mi abuela", why: "unknown" },
    ]);
    expect(dayTotalsText(t)).toMatch(/^Totales orientativos del día: 310 kcal · proteína 2 g · carbohidratos 54 g · grasa 10,4 g \(1 alimento de la lista\)\. No se suman: «Café con leche — 1 taza»/);
    expect(gramsOf("82,5 g")).toBe(82.5);
    expect(gramsOf("1 taza")).toBeNull();
  });

  it("matches every template day's own totals (the catalogue is the same)", () => {
    for (const id of PLAN_TEMPLATE_IDS) {
      for (const locale of ["es", "en"] as const) {
        const tpl = planTemplate(id, locale);
        const d = templateToDraft(tpl);
        d.days.forEach((day, i) => {
          if (!tpl.days[i]!.meals) return;
          const t = dayTotals(day);
          expect(t.skipped).toEqual([]);
          expect(t.locale).toBe(locale);
          const shown = /(\d+) kcal/.exec(tpl.days[i]!.note!)![1];
          expect(Math.abs(Math.round(t.kcal) - Number(shown))).toBeLessThanOrEqual(1);
        });
        // The template's note lines are kept word for word (within rounding, the line is not rewritten).
        expect(draftToPlan(d, LIBRARY, 16).days.map((x) => x.note)).toEqual(draftToPlan(templateToDraft(tpl), LIBRARY, 16).days.map((x) => x.note));
        draftToPlan(d, LIBRARY, 16).days.forEach((day, i) => expect(day.note!.startsWith(tpl.days[i]!.note ?? "")).toBe(true));
      }
    }
  });
});

describe("L3-26: the totals are kept in the plan, with the free note", () => {
  it("a day with list foods gets the totals line first; Marcos's note stays under it", () => {
    const plan = draftToPlan(draft({ Desayuno: catalogFoodLine(MANGU, 200, "es") }, "", "Toma agua antes de cada comida."), LIBRARY);
    expect(plan.days[0]!.meals![0]!.items[0]).toEqual({ food: "Mangú", amount: "200 g" });
    expect(plan.days[0]!.note).toBe("Totales diarios aproximados: 310 kcal · Proteína 2 g · Carbohidratos 54 g · Grasa 10,4 g.\nToma agua antes de cada comida.");
  });

  it("changing the foods rewrites only the totals line; the plan reopened as a draft gives the same plan", () => {
    const first = draftToPlan(draft({ Desayuno: "Mangú — 200 g" }, "", "Nota libre"), LIBRARY);
    const again = planToDraft(first, 2);
    again.days[0]!.meals.Desayuno = "Mangú — 100 g";
    const second = draftToPlan(again, LIBRARY);
    expect(second.days[0]!.note).toBe("Totales diarios aproximados: 155 kcal · Proteína 1 g · Carbohidratos 27 g · Grasa 5,2 g.\nNota libre");
    expect(draftToPlan(planToDraft(second, 3), LIBRARY)).toEqual(second);
  });

  it("a day with lines that are not summed gets no totals (a partial sum never reaches the client); a stale line goes", () => {
    const mixed = draftToPlan(draft({ Desayuno: "Mangú — 200 g\nCafé con leche — 1 taza" }, "", "Nota libre"), LIBRARY);
    expect(mixed.days[0]!.note).toBe("Nota libre");
    // A plan that had the line, edited so one food is no longer in grams: the old (now wrong) line is removed.
    const before = draftToPlan(draft({ Desayuno: "Mangú — 200 g" }, "", "Nota libre"), LIBRARY);
    const again = planToDraft(before, 2);
    again.days[0]!.meals.Almuerzo = "Sopa de la abuela";
    expect(draftToPlan(again, LIBRARY).days[0]!.note).toBe("Nota libre");
    const t = dayTotals(again.days[0]!);
    expect(dayTotalsText(t)).toContain("incompletos y no van al plan del cliente");
    expect(dayTotalsText(dayTotals(draft({ Desayuno: "Mangú — 200 g" }).days[0]!))).toContain("Van en la nota del día del plan.");
  });

  it("English names give the English line; without list foods the note is not touched", () => {
    const en = draftToPlan(draft({ Cena: catalogFoodLine(MANGU, 100, "en") }), LIBRARY);
    expect(en.days[0]!.note).toBe(totalsLine({ kcal: 155, protein: 1, carbs: 27, fat: 5.2 }, "en"));
    expect(en.days[0]!.note).toMatch(/^Estimated daily totals: 155 kcal · Protein 1 g · Carbs 27 g · Fat 5.2 g\.$/);
    const free = draftToPlan(draft({ Desayuno: "Mangú" }, "", "Totales: 1800 kcal"), LIBRARY);
    expect(free.days[0]!.note).toBe("Totales: 1800 kcal");
    const t = dayTotals(draft({ Desayuno: "Mangú" }).days[0]!);
    expect(noteWithTotals("solo texto", t)).toBe("solo texto");
  });
});
