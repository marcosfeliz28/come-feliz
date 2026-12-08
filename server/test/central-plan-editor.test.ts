import { describe, expect, it } from "vitest";

import {
  draftToPlan,
  emptyDraft,
  exerciseVideoWarnings,
  LEGACY_PLAN_MAX_WEEKS,
  maxPlanWeeks,
  NEW_PLAN_MAX_WEEKS,
  nameSimilarity,
  planProblem,
  planToDraft,
  similarNames,
  versionDraftToPlan,
  VIDEO_INDEX,
  videoWarningText,
  type PlanDraft,
} from "../../coach-app/src/todoPlans";
import { EXERCISE_IDS_VIDEO_HELD, EXERCISE_IDS_WITH_VIDEO } from "../../src/lib/exerciseVideoIndex";
import { exerciseNameIndex } from "../../src/lib/ownExercises";
import { parsePlanContent } from "../../src/lib/planContent";

/* L2-24: the Central's editor warns about exercises without video and allows at most 12 weeks for new plans. */

const LIBRARY = exerciseNameIndex();
const nameOf = (id: string) => LIBRARY.find((e) => e.id === id)!.name;
const WITH = EXERCISE_IDS_WITH_VIDEO[0]!;
const HELD = EXERCISE_IDS_VIDEO_HELD[0]!;
const NO_VIDEO = [...new Set(LIBRARY.map((e) => e.id))].find((id) => !VIDEO_INDEX.withVideo.has(id) && !VIDEO_INDEX.held.has(id))!;

function draft(exercises: string, over: Partial<PlanDraft> = {}): PlanDraft {
  const d = emptyDraft(4);
  d.title = "Plan";
  d.days[0]!.label = "Pierna";
  d.days[0]!.exercises = exercises;
  return { ...d, ...over };
}

describe("exercises without video", () => {
  it("the index covers library exercises only, and both lists are real ids", () => {
    const ids = new Set(LIBRARY.map((e) => e.id));
    for (const id of [...EXERCISE_IDS_WITH_VIDEO, ...EXERCISE_IDS_VIDEO_HELD]) expect(ids.has(id)).toBe(true);
    expect(NO_VIDEO).toBeTruthy();
  });

  it("a line whose exercise has a video gives no warning", () => {
    expect(exerciseVideoWarnings(draft(`${nameOf(WITH)} 3x10`), LIBRARY)).toEqual([]);
  });

  it("a name the library does not know: «sin video: revisa el nombre», with similar names", () => {
    const real = nameOf(WITH);
    const typo = real.slice(0, -1); // one letter missing
    const [w] = exerciseVideoWarnings(draft(`${typo} 3x10 descanso 60 s`), LIBRARY);
    expect(w).toMatchObject({ day: 1, dayLabel: "Pierna", name: typo, reason: "unknown" });
    expect(w!.suggestions).toContain(real);
    const text = videoWarningText(w!);
    expect(text).toContain("sin video: revisa el nombre");
    expect(text).toContain(`«${real}»`);
    expect(text).toMatch(/^Día 1 \(Pierna\) · /);
  });

  it("a known exercise without video, and one whose video is held under review, are told apart", () => {
    const warnings = exerciseVideoWarnings(draft(`${nameOf(NO_VIDEO)} 3x10\n${nameOf(HELD)} 3x10`), LIBRARY);
    expect(warnings.map((w) => w.reason)).toEqual(["no_video", "held"]);
    expect(videoWarningText(warnings[0]!)).toContain("sin video: este ejercicio no tiene video en la app");
    expect(videoWarningText(warnings[1]!)).toContain("sin video: su video está en revisión");
    // Suggestions for a known exercise are only exercises with a video.
    for (const w of warnings) for (const n of w.suggestions) expect(VIDEO_INDEX.withVideo.has(LIBRARY.find((e) => e.name === n)!.id)).toBe(true);
  });

  it("names are compared without accents, case or extra spaces; free text like «Caminar 20 min» is warned as unknown", () => {
    const upper = `  ${nameOf(WITH).toUpperCase()}  `;
    expect(exerciseVideoWarnings(draft(`${upper} 3x10`), LIBRARY)).toEqual([]);
    expect(exerciseVideoWarnings(draft("Caminar 20 min"), LIBRARY)[0]).toMatchObject({ reason: "unknown" });
  });

  it("similarity: a typo is close, an unrelated name is not", () => {
    expect(nameSimilarity("Sentadila búlgara", "Sentadilla búlgara")).toBeGreaterThan(0.8);
    expect(nameSimilarity("Plancha", "Curl de bíceps")).toBeLessThan(0.5);
    expect(similarNames("zzzz qqqq", LIBRARY)).toEqual([]);
    expect(similarNames(nameOf(WITH), LIBRARY)).not.toContain(nameOf(WITH));
  });
});

describe("weeks: at most 12 for new plans, old 16-week plans still open", () => {
  it("new plans: 12 is the most", () => {
    expect(NEW_PLAN_MAX_WEEKS).toBe(12);
    expect(maxPlanWeeks(4)).toBe(12);
    expect(maxPlanWeeks(12)).toBe(12);
    expect(maxPlanWeeks(null)).toBe(12);
    const ok = draftToPlan(draft("", { weeks: "12", days: [{ ...emptyDraft(4).days[0]!, meals: { Desayuno: "Mangú", Almuerzo: "", Merienda: "", Cena: "" } }] }), LIBRARY);
    expect(ok.v === 2 && ok.weeks).toBe(12);
    expect(() => draftToPlan(draft("Sentadilla 3x10", { weeks: "16" }), LIBRARY)).toThrow("bad_plan:weeks_max_12");
    expect(planProblem(new Error("bad_plan:weeks_max_12"))).toBe("Las semanas deben ser un número entero entre 1 y 12, o déjalo vacío: los planes nuevos son de 1, 2 o 3 meses.");
  });

  it("a purchase of the retired 16 weeks keeps 16, and a delivered 16-week plan opens and gets new versions", () => {
    expect(maxPlanWeeks(16)).toBe(LEGACY_PLAN_MAX_WEEKS);
    const old = draftToPlan(draft("Sentadilla 3x10", { weeks: "16" }), LIBRARY, maxPlanWeeks(16));
    expect(old.v === 2 && old.weeks).toBe(16);
    expect(parsePlanContent(old)).toEqual(old); // the phone still opens it
    const next = planToDraft(old, 2);
    next.changes = "Más descanso";
    const v2 = versionDraftToPlan(next, LIBRARY, maxPlanWeeks(16));
    expect(v2.v === 2 && v2.weeks).toBe(16);
  });

  it("the editor and the main process use the same limit", async () => {
    const { readFileSync } = await import("node:fs");
    const app = readFileSync(new URL("../../coach-app/src/renderer/app.ts", import.meta.url), "utf8");
    const main = readFileSync(new URL("../../coach-app/src/main.ts", import.meta.url), "utf8");
    expect(app).toContain("max: String(maxPlanWeeks(s.weeks))");
    expect(app).not.toContain("max: '16'");
    expect(main).toContain("maxPlanWeeks(service.weeks)");
  });
});
