import { remainingOf, percentOf, shareOf, tuDiaState, ringProgress, TuDiaState } from "../tuDia";

describe("tuDia", () => {
  it("remainingOf devuelve objeto con kind y amount", () => {
    expect(remainingOf(2000, 500)).toEqual({ kind: "left", amount: 1500 });
    expect(remainingOf(1800, 1800)).toEqual({ kind: "left", amount: 0 });
    expect(remainingOf(1500, 2000)).toEqual({ kind: "above", amount: 500 });
  });

  it("percentOf calcula porcentaje correctamente", () => {
    expect(percentOf(500, 2000)).toBe(25);
    expect(percentOf(2000, 2000)).toBe(100);
    expect(percentOf(2500, 2000)).toBe(125);
    expect(percentOf(0, 2000)).toBe(0);
    expect(percentOf(500, 0)).toBe(0);
  });

  it("shareOf calcula share 0-1", () => {
    expect(shareOf(500, 2000)).toBe(0.25);
    expect(shareOf(2000, 2000)).toBe(1);
    expect(shareOf(0, 2000)).toBe(0);
    expect(shareOf(500, 0)).toBe(0);
  });

  it("tuDiaState devuelve estado correcto", () => {
    expect(tuDiaState({ empty: true, hideNumbers: true })).toBe("wordsEmpty");
    expect(tuDiaState({ empty: true, hideNumbers: false })).toBe("empty");
    expect(tuDiaState({ empty: false, hideNumbers: true })).toBe("words");
    expect(tuDiaState({ empty: false, hideNumbers: false })).toBe("data");
  });

  it("ringProgress calcula progreso del ring", () => {
    const state: TuDiaState = "data";
    expect(ringProgress(state, { kcal: 500, goalKcal: 2000, mealsLogged: 0 })).toBe(0.25);
    expect(ringProgress(state, { kcal: 2000, goalKcal: 2000, mealsLogged: 0 })).toBe(1);
    expect(ringProgress(state, { kcal: 3000, goalKcal: 2000, mealsLogged: 0 })).toBe(1);
    
    const wordsState: TuDiaState = "words";
    expect(ringProgress(wordsState, { kcal: 0, goalKcal: 2000, mealsLogged: 2 })).toBe(0.5);
    expect(ringProgress(wordsState, { kcal: 0, goalKcal: 2000, mealsLogged: 4 })).toBe(1);
  });
});