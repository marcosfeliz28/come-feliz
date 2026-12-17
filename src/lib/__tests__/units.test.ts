import { kgToLb, lbToKg, cmToFtIn, ftInToCm, heightForDisplay } from "../units";

describe("units", () => {
  it("kgToLb conversión correcta", () => {
    expect(kgToLb(70)).toBeCloseTo(154.32, 1);
    expect(kgToLb(0)).toBe(0);
  });

  it("lbToKg inversa de kgToLb", () => {
    const kg = 70;
    const lb = kgToLb(kg);
    expect(lbToKg(lb)).toBeCloseTo(kg, 2);
  });

  it("cmToFtIn y ftInToCm son inversas", () => {
    const cm = 180;
    const { ft, inches } = cmToFtIn(cm);
    expect(ftInToCm(ft, inches)).toBeCloseTo(cm, 0); // redondeo a pulgadas enteras
  });

  it("heightForDisplay devuelve formato correcto", () => {
    const result = heightForDisplay(180);
    expect(result.cm).toBe(180);
    expect(result.ft).toBe(5);
    expect(result.inches).toBeCloseTo(10.9, 0); // 180cm ≈ 5'11"
  });
});