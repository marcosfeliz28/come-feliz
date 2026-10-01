import type { ActivityLevel, FoodItem, Goals, MacroStyle, MacroTotals, Nutrients, Profile } from './types';

export const ACTIVITY_FACTORS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

/** kcal in 1 kg of body weight change (commonly used approximation). */
const KCAL_PER_KG = 7700;

/**
 * Lowest daily target the app will suggest when losing weight. A conservative floor for the
 * calculation, not a medical threshold: people with specific needs should follow a professional.
 */
export const MIN_KCAL = { male: 1500, female: 1200 } as const;

export function ageFromBirthYear(birthYear: number, now: Date = new Date()): number {
  return now.getFullYear() - birthYear;
}

/** Basal metabolic rate, Mifflin–St Jeor. */
export function bmr(profile: Pick<Profile, 'sex' | 'weightKg' | 'heightCm' | 'birthYear'>, now?: Date): number {
  const age = ageFromBirthYear(profile.birthYear, now);
  const base = 10 * profile.weightKg + 6.25 * profile.heightCm - 5 * age;
  return profile.sex === 'male' ? base + 5 : base - 161;
}

/** Total daily energy expenditure. */
export function tdee(profile: Profile, now?: Date): number {
  return bmr(profile, now) * ACTIVITY_FACTORS[profile.activity];
}

/** Daily calorie target, never below a safe minimum when losing weight. */
export function targetCalories(profile: Profile, now?: Date): number {
  const maintenance = tdee(profile, now);
  const dailyDelta = (profile.weeklyRateKg * KCAL_PER_KG) / 7;
  let kcal = maintenance;
  if (profile.goal === 'lose') {
    kcal = Math.max(maintenance - dailyDelta, MIN_KCAL[profile.sex]);
  } else if (profile.goal === 'gain') {
    kcal = maintenance + dailyDelta;
  }
  return Math.round(kcal / 10) * 10;
}

/**
 * Protein per kg of body weight: the top of the 1.2–1.6 g/kg range of the Dietary Guidelines for
 * Americans 2025–2030 (protein first, to keep muscle while losing fat).
 */
export const PROTEIN_G_PER_KG = 1.6;
/** Protein never above this share of calories (very heavy people with a low calorie target). */
const MAX_PROTEIN_SHARE = 0.35;
/** 'low_carb': carbohydrates within 20–26 % of calories (the coach's range); the target is the middle. */
export const LOW_CARB_RANGE = { min: 0.2, max: 0.26, target: 0.23 } as const;
/** 'balanced': fat share of calories; carbohydrates fill the rest. */
const BALANCED_FAT_SHARE = 0.27;

export const DEFAULT_MACRO_STYLE: MacroStyle = 'low_carb';

/**
 * Macro goals. Protein by body weight in both styles. 'low_carb' (default): carbohydrates at 23 % of
 * calories and fat for the rest (healthy fats: olive oil, avocado, nuts, fish); 'balanced': fat at
 * 27 % and carbohydrates for the rest.
 */
export function calculateGoals(profile: Profile, now?: Date): Goals {
  const kcal = targetCalories(profile, now);
  const protein = Math.min(Math.round(profile.weightKg * PROTEIN_G_PER_KG), Math.round((kcal * MAX_PROTEIN_SHARE) / 4));
  let carbs: number;
  let fat: number;
  if ((profile.macroStyle ?? DEFAULT_MACRO_STYLE) === 'low_carb') {
    carbs = Math.round((kcal * LOW_CARB_RANGE.target) / 4);
    fat = Math.max(0, Math.round((kcal - protein * 4 - carbs * 4) / 9));
  } else {
    fat = Math.round((kcal * BALANCED_FAT_SHARE) / 9);
    carbs = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4));
  }
  const waterMl = Math.round((profile.weightKg * 35) / 50) * 50;
  return { kcal, protein, carbs, fat, waterMl: Math.min(Math.max(waterMl, 1500), 4500), custom: false };
}

/** Nutrients for `grams` of a food given its per-100 g values. */
export function nutrientsForGrams(per100g: Nutrients, grams: number): MacroTotals {
  const f = grams / 100;
  return {
    kcal: per100g.kcal * f,
    protein: per100g.protein * f,
    carbs: per100g.carbs * f,
    fat: per100g.fat * f,
  };
}

export function sumTotals(items: MacroTotals[]): MacroTotals {
  return items.reduce(
    (acc, i) => ({
      kcal: acc.kcal + i.kcal,
      protein: acc.protein + i.protein,
      carbs: acc.carbs + i.carbs,
      fat: acc.fat + i.fat,
    }),
    { kcal: 0, protein: 0, carbs: 0, fat: 0 },
  );
}

/** Per-100 g values from totals for a known weight (used for recipes and custom foods). */
export function per100gFromTotals(totals: MacroTotals, grams: number): Nutrients {
  if (grams <= 0) return { kcal: 0, protein: 0, carbs: 0, fat: 0 };
  const f = 100 / grams;
  return {
    kcal: totals.kcal * f,
    protein: totals.protein * f,
    carbs: totals.carbs * f,
    fat: totals.fat * f,
  };
}

export function defaultServing(food: FoodItem) {
  return food.servings[0] ?? { label: '100 g', grams: 100 };
}

/** Share of calories from each macro (0–1), for the macro breakdown chart. */
export function macroEnergyShare(t: MacroTotals): { protein: number; carbs: number; fat: number } {
  const p = t.protein * 4;
  const c = t.carbs * 4;
  const f = t.fat * 9;
  const total = p + c + f;
  if (total <= 0) return { protein: 0, carbs: 0, fat: 0 };
  return { protein: p / total, carbs: c / total, fat: f / total };
}
