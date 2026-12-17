import { sanitizeProfile, sanitizeFoodItem, goalOutOfRange, GOAL_LIMITS, PROFILE_WEIGHT_KG, MEASUREMENT_LIMITS_CM, sanitizeGoals } from "../validate";

describe("validate", () => {
  const now = new Date();
  const currentYear = now.getFullYear();
  const validBirthYear = currentYear - 30; // 30 years old

  it("sanitizeProfile acepta perfil válido con birthYear", () => {
    const profile = sanitizeProfile({
      sex: "male",
      birthYear: validBirthYear,
      heightCm: 170,
      weightKg: 70,
      activity: "sedentary",
      goal: "maintain",
      units: "metric",
      weeklyRateKg: 0.5,
    }, now);
    expect(profile).not.toBeNull();
    expect(profile?.sex).toBe("male");
    expect(profile?.weightKg).toBe(70);
  });

  it("sanitizeProfile rechaza perfil sin birthYear", () => {
    expect(sanitizeProfile({
      sex: "male",
      heightCm: 170,
      weightKg: 70,
      activity: "sedentary",
      goal: "maintain",
      units: "metric",
      weeklyRateKg: 0.5,
    }, now)).toBeNull();
  });

  it("sanitizeProfile valida rango de peso (30-300)", () => {
    expect(sanitizeProfile({
      sex: "male",
      birthYear: validBirthYear,
      heightCm: 170,
      weightKg: 70,
      activity: "sedentary",
      goal: "maintain",
      units: "metric",
      weeklyRateKg: 0.5,
    }, now)).not.toBeNull();
    expect(sanitizeProfile({
      sex: "male",
      birthYear: validBirthYear,
      heightCm: 170,
      weightKg: 20,
      activity: "sedentary",
      goal: "maintain",
      units: "metric",
      weeklyRateKg: 0.5,
    }, now)).toBeNull(); // < 30
    expect(sanitizeProfile({
      sex: "male",
      birthYear: validBirthYear,
      heightCm: 170,
      weightKg: 400,
      activity: "sedentary",
      goal: "maintain",
      units: "metric",
      weeklyRateKg: 0.5,
    }, now)).toBeNull(); // > 300
  });

  it("sanitizeFoodItem valida food item con per100g y servings", () => {
    expect(sanitizeFoodItem({
      key: "test",
      name: "Pollo",
      source: "local",
      per100g: { kcal: 100, protein: 20, carbs: 0, fat: 5 },
      servings: [{ label: "100g", grams: 100 }],
    }, "test")).not.toBeNull();
    expect(sanitizeFoodItem({
      key: "test",
      name: "Pollo",
      source: "local",
      per100g: { kcal: 100, protein: 20, carbs: 0, fat: 5 },
    }, "test")).toBeNull(); // faltan servings
  });

  it("goalOutOfRange detecta goals fuera de rango", () => {
    expect(goalOutOfRange({ kcal: 2000, protein: 150, carbs: 200, fat: 67, waterMl: 2000 })).toBeNull();
    expect(goalOutOfRange({ kcal: 500, protein: 150, carbs: 200, fat: 67, waterMl: 2000 })).toBe("kcal"); // < 800
    expect(goalOutOfRange({ kcal: 10000, protein: 150, carbs: 200, fat: 67, waterMl: 2000 })).toBe("kcal"); // > 8000
  });

  it("sanitizeGoals valida goals completos", () => {
    expect(sanitizeGoals({
      kcal: 2000,
      protein: 150,
      carbs: 200,
      fat: 67,
      waterMl: 2000,
      custom: false,
    })).not.toBeNull();
    expect(sanitizeGoals({
      kcal: 500, // fuera de rango
      protein: 150,
      carbs: 200,
      fat: 67,
      waterMl: 2000,
      custom: false,
    })).toBeNull();
  });

  it("PROFILE_WEIGHT_KG y MEASUREMENT_LIMITS_CM tienen rangos correctos", () => {
    expect(PROFILE_WEIGHT_KG.min).toBe(30);
    expect(PROFILE_WEIGHT_KG.max).toBe(300);
    expect(MEASUREMENT_LIMITS_CM.min).toBe(10);
    expect(MEASUREMENT_LIMITS_CM.max).toBe(300);
  });

  it("GOAL_LIMITS tiene todos los campos requeridos", () => {
    expect(GOAL_LIMITS.kcal).toEqual({ min: 800, max: 8000 });
    expect(GOAL_LIMITS.protein).toEqual({ min: 0, max: 500 });
    expect(GOAL_LIMITS.carbs).toEqual({ min: 0, max: 1000 });
    expect(GOAL_LIMITS.fat).toEqual({ min: 0, max: 400 });
    expect(GOAL_LIMITS.waterMl).toEqual({ min: 500, max: 8000 });
  });
});