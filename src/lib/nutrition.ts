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
 * 'high_protein' (the default, the owner's decision as coach): protein at 50 % of calories (his range:
 * 45–55 %), carbohydrates at 23 % (his range: 20–26 %), fat the rest (about 27 %). This is more protein
 * than the official guides (1.2–1.6 g/kg in the Dietary Guidelines for Americans 2025–2030; 10–35 % of
 * calories in the US National Academies range), so the app shows a warning with it.
 */
export const HIGH_PROTEIN_SPLIT = {
  protein: { min: 0.45, max: 0.55, target: 0.5 },
  carbs: { min: 0.2, max: 0.26, target: 0.23 },
} as const;
/**
 * Safety ceiling of the high-protein split: never above 3 g of protein per kg of body weight (people
 * with a high calorie target). The calories it frees go first to carbohydrates, up to the top of their
 * range (26 %), and the rest to fat; the app then shows the resulting split, not the nominal one.
 */
export const MAX_PROTEIN_G_PER_KG = 3;
/** And never above 500 g a day (GOAL_LIMITS.protein.max), so very large people can finish onboarding. */
export const MAX_PROTEIN_G = 500;

/** 'balanced': protein 1.6 g/kg (top of the Dietary Guidelines 2025–2030 range), at most 35 % of calories. */
export const BALANCED_PROTEIN_G_PER_KG = 1.6;
const BALANCED_MAX_PROTEIN_SHARE = 0.35;
/** 'balanced': fat share of calories; carbohydrates fill the rest. */
const BALANCED_FAT_SHARE = 0.27;

export const DEFAULT_MACRO_STYLE: MacroStyle = 'high_protein';

/** Macro goals for the profile's split (see HIGH_PROTEIN_SPLIT and the 'balanced' constants). */
export function calculateGoals(profile: Profile, now?: Date): Goals {
  const kcal = targetCalories(profile, now);
  let protein: number;
  let carbs: number;
  let fat: number;
  if ((profile.macroStyle ?? DEFAULT_MACRO_STYLE) === 'high_protein') {
    const wanted = Math.round((kcal * HIGH_PROTEIN_SPLIT.protein.target) / 4);
    protein = Math.min(wanted, Math.round(profile.weightKg * MAX_PROTEIN_G_PER_KG), MAX_PROTEIN_G);
    const freedShare = ((wanted - protein) * 4) / kcal;
    const carbShare = Math.min(HIGH_PROTEIN_SPLIT.carbs.max, HIGH_PROTEIN_SPLIT.carbs.target + freedShare);
    carbs = Math.round((kcal * carbShare) / 4);
    fat = Math.max(0, Math.round((kcal - protein * 4 - carbs * 4) / 9));
  } else {
    protein = Math.min(Math.round(profile.weightKg * BALANCED_PROTEIN_G_PER_KG), Math.round((kcal * BALANCED_MAX_PROTEIN_SHARE) / 4));
    fat = Math.round((kcal * BALANCED_FAT_SHARE) / 9);
    carbs = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4));
  }
  const waterMl = Math.round((profile.weightKg * 35) / 50) * 50;
  return { kcal, protein, carbs, fat, waterMl: Math.min(Math.max(waterMl, 1500), 4500), custom: false };
}

/** True when the 3 g/kg ceiling lowers protein below 50 % for this profile (the app explains it). */
export function proteinCeilingApplies(profile: Profile, now?: Date): boolean {
  if ((profile.macroStyle ?? DEFAULT_MACRO_STYLE) !== 'high_protein') return false;
  const kcal = targetCalories(profile, now);
  return Math.min(Math.round(profile.weightKg * MAX_PROTEIN_G_PER_KG), MAX_PROTEIN_G) < Math.round((kcal * HIGH_PROTEIN_SPLIT.protein.target) / 4);
}

/** The split actually shown: whole percentages of the calories coming from each macro. */
export function macroPercents(t: MacroTotals): { protein: number; carbs: number; fat: number } {
  const share = macroEnergyShare(t);
  return { protein: Math.round(share.protein * 100), carbs: Math.round(share.carbs * 100), fat: Math.round(share.fat * 100) };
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
