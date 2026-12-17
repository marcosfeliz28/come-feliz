import { provisionalQuestions, intakeConfirmation, allProvisionalQuestions, INTAKE_LOCALES } from "../intakeQuestions";

describe("intakeQuestions", () => {
  it("provisionalQuestions devuelve array con ids y types correctos", () => {
    const questions = provisionalQuestions("es");
    expect(Array.isArray(questions)).toBe(true);
    expect(questions.length).toBeGreaterThan(0);
    for (const q of questions) {
      expect(q).toHaveProperty("id");
      expect(q).toHaveProperty("tipo");
      expect(["texto", "una", "si_no"]).toContain(q.tipo);
    }
  });

  it("cada pregunta tiene obligatoria boolean", () => {
    const questions = provisionalQuestions("es");
    for (const q of questions) {
      expect(typeof q.obligatoria).toBe("boolean");
    }
  });

  it("intakeConfirmation devuelve string no vacío", () => {
    expect(typeof intakeConfirmation("es")).toBe("string");
    expect(intakeConfirmation("es").length).toBeGreaterThan(0);
    expect(typeof intakeConfirmation("en")).toBe("string");
    expect(intakeConfirmation("en").length).toBeGreaterThan(0);
  });

  it("allProvisionalQuestions devuelve array para cada locale", () => {
    const all = allProvisionalQuestions();
    expect(Array.isArray(all)).toBe(true);
    expect(all.length).toBe(INTAKE_LOCALES.length);
    for (const qs of all) {
      expect(Array.isArray(qs)).toBe(true);
      expect(qs.length).toBeGreaterThan(0);
    }
  });
});