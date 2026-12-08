import { describe, expect, it } from "vitest";

import { cleanDraft, copiedLabel, copyWeek, draftToPlan, draftWeeks, duplicateDay, DRAFT_LIMITS, emptyDay, emptyDraft, WEEK_DAYS, type PlanDraft } from "../../coach-app/src/todoPlans";
import { exerciseNameIndex } from "../../src/lib/ownExercises";

/* L3-27: «Duplicar día» and «Copiar semana» copy inside the draft (the window asks first). */

function plan(days: number, label = (i: number) => `Día ${i + 1}`): PlanDraft {
  const d = emptyDraft(4);
  d.title = "Plan";
  d.days = Array.from({ length: days }, (_, i) => {
    const day = emptyDay(i + 1);
    day.label = label(i);
    day.meals.Desayuno = `Avena — ${40 + i} g`;
    day.exercises = "Sentadilla 3x12";
    if (i === 0) day.note = "Bebe agua";
    return day;
  });
  return d;
}

describe("L3-27: Duplicar día", () => {
  it("puts a deep copy right after the day; the next «Día N» are renumbered; the original draft is untouched", () => {
    const d = plan(3);
    const r = duplicateDay(d, 0);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.added).toBe(1);
    expect(r.draft.days.map((x) => x.label)).toEqual(["Día 1", "Día 2", "Día 3", "Día 4"]);
    expect(r.draft.days[1]!.meals.Desayuno).toBe("Avena — 40 g");
    expect(r.draft.days[1]!.note).toBe("Bebe agua");
    // A copy, not the same object: editing it does not change the day it came from.
    r.draft.days[1]!.meals.Desayuno = "Pan";
    expect(r.draft.days[0]!.meals.Desayuno).toBe("Avena — 40 g");
    expect(d.days).toHaveLength(3);
    // Still a valid plan.
    expect(draftToPlan(r.draft, exerciseNameIndex()).days).toHaveLength(4);
  });

  it("a named day gets « (copia)»; never past 31 days", () => {
    const named = plan(2, (i) => (i === 0 ? "Lunes" : "Martes"));
    const r = duplicateDay(named, 0);
    expect(r.ok && r.draft.days.map((x) => x.label)).toEqual(["Lunes", "Lunes (copia)", "Martes"]);
    const full = plan(DRAFT_LIMITS.days);
    expect(duplicateDay(full, 3)).toEqual({ ok: false, why: expect.stringContaining("31 días") });
    expect(duplicateDay(plan(2), 5).ok).toBe(false);
  });
});

describe("L3-27: Copiar semana", () => {
  it("copies a block of 7 days at the end, with the labels moved on", () => {
    const d = plan(7, (i) => `Semana 1 · ${["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"][i]}`);
    expect(draftWeeks(d)).toBe(1);
    const r = copyWeek(d, 0);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.added).toBe(WEEK_DAYS);
    expect(r.draft.days).toHaveLength(14);
    expect(r.draft.days[7]!.label).toBe("Semana 2 · Lunes");
    expect(r.draft.days[13]!.label).toBe("Semana 2 · Domingo");
    expect(r.draft.days[8]!.meals.Desayuno).toBe("Avena — 41 g");
    expect(d.days).toHaveLength(7);
    // What the window keeps on disk accepts it as it is.
    expect(cleanDraft(r.draft)!.days).toHaveLength(14);
  });

  it("a shorter last week copies what it has; «Día N» take their new numbers", () => {
    const d = plan(10);
    expect(draftWeeks(d)).toBe(2);
    const r = copyWeek(d, 1);
    expect(r.ok && r.draft.days.map((x) => x.label).slice(10)).toEqual(["Día 11", "Día 12", "Día 13"]);
  });

  it("refuses, with the reason, when the week does not fit or does not exist", () => {
    expect(copyWeek(plan(28), 0)).toEqual({ ok: false, why: expect.stringContaining("No cabe") });
    expect(copyWeek(plan(7), 1).ok).toBe(false);
    expect(copyWeek(plan(7), -1).ok).toBe(false);
  });

  it("labels: Día N renumbered, Semana N moved, others marked as a copy", () => {
    expect(copiedLabel("Día 2", 8, 1)).toBe("Día 9");
    expect(copiedLabel("Semana 3 · Viernes", 20, 1)).toBe("Semana 4 · Viernes");
    expect(copiedLabel("Pierna", 4, 1)).toBe("Pierna (copia)");
  });
});

describe("L3-27: the window asks before copying", () => {
  it("both buttons confirm first", async () => {
    const { readFileSync } = await import("node:fs");
    const app = readFileSync(new URL("../../coach-app/src/renderer/app.ts", import.meta.url), "utf8");
    expect(app).toContain("duplicateDay(draft, i)");
    expect(app).toContain("copyWeek(draft, w)");
    expect(app).toMatch(/function applyCopy[\s\S]*?if \(!confirm\(question\)\) return;/);
  });
});
