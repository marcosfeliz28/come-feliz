import { percentsTo100 } from './format';
import type { ActivityLevel, FoodItem, Goals, MacroStyle, MacroTotals, Nutrients, Profile } from './types';

export const ACTIVITY_FACTORS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

/** kcal in 1 kg of body weight change (commonly used approximation). */
export const KCAL_PER_KG = 7700;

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

/** Body-mass index (kg/m²). */
export function bmi(profile: Pick<Profile, 'weightKg' | 'heightCm'>): number {
  const m = profile.heightCm / 100;
  return m > 0 ? profile.weightKg / (m * m) : NaN;
}

/** Below this BMI the app never calculates a deficit ("Bajar" is not offered; point 68). */
export const UNDERWEIGHT_BMI = 18.5;

export function isUnderweight(profile: Pick<Profile, 'weightKg' | 'heightCm'>): boolean {
  return bmi(profile) < UNDERWEIGHT_BMI;
}

/**
 * How the calorie target came out (points 67 and 68):
 * - 'normal': maintenance ± the chosen weekly pace;
 * - 'floor': losing, the minimum (MIN_KCAL) stopped the deficit, so the real pace is slower than chosen;
 * - 'no_deficit': losing, but the estimated expenditure is already at or under the minimum: no deficit at all;
 * - 'underweight': losing with a BMI under 18.5: no deficit at all;
 * - 'below_floor': maintaining or gaining with a target under the minimum (informative only).
 */
export type CalorieCase = 'normal' | 'floor' | 'no_deficit' | 'underweight' | 'below_floor';

export type CaloriePlan = {
  kcal: number;
  /** Estimated expenditure, rounded like the target. */
  maintenance: number;
  floor: number;
  requestedRateKg: number;
  /** The weekly change the target really gives (kg/week, positive), to show instead of the chosen one. */
  actualRateKg: number;
  case: CalorieCase;
};

const round10 = (n: number) => Math.round(n / 10) * 10;

/**
 * Daily calorie target and why. "Bajar" never gives more than "Mantener" (the minimum can only shorten the
 * deficit, never turn it into a surplus) and "Subir" never less (audit B1: 45 kg, 150 cm, 80 years, sedentary
 * gave Bajar 1200 · Mantener 990).
 */
export function caloriePlan(profile: Profile, now?: Date): CaloriePlan {
  const exact = tdee(profile, now);
  const maintenance = round10(exact);
  const floor = MIN_KCAL[profile.sex];
  const requestedRateKg = profile.goal === 'maintain' ? 0 : profile.weeklyRateKg;
  const dailyDelta = (requestedRateKg * KCAL_PER_KG) / 7;
  const base = { maintenance, floor, requestedRateKg };
  if (profile.goal === 'lose') {
    if (isUnderweight(profile)) return { ...base, kcal: maintenance, actualRateKg: 0, case: 'underweight' };
    if (maintenance <= floor) return { ...base, kcal: maintenance, actualRateKg: 0, case: 'no_deficit' };
    if (exact - dailyDelta < floor) {
      const kcal = Math.min(maintenance, floor);
      const actualRateKg = Math.max(0, Math.round((((exact - kcal) * 7) / KCAL_PER_KG) * 100) / 100);
      return { ...base, kcal, actualRateKg, case: 'floor' };
    }
    return { ...base, kcal: Math.min(maintenance, round10(exact - dailyDelta)), actualRateKg: requestedRateKg, case: 'normal' };
  }
  const kcal = profile.goal === 'gain' ? Math.max(maintenance, round10(exact + dailyDelta)) : maintenance;
  return { ...base, kcal, actualRateKg: requestedRateKg, case: kcal < floor ? 'below_floor' : 'normal' };
}

/** Daily calorie target (see `caloriePlan`). */
export function targetCalories(profile: Profile, now?: Date): number {
  return caloriePlan(profile, now).kcal;
}

/**
 * 'high_protein' (the default, the owner's decision as coach): protein at 50 % of calories (his range:
 * 45–55 %), carbohydrates at 23 % (his range: 20–26 %), fat the rest (about 27 %, never above 35 %). This is more protein
 * than the official guides (1.2–1.6 g/kg in the Dietary Guidelines for Americans 2025–2030; 10–35 % of
 * calories in the US National Academies range), so the app shows a warning with it.
 */
export const HIGH_PROTEIN_SPLIT = {
  protein: { min: 0.45, max: 0.55, target: 0.5 },
  carbs: { min: 0.2, max: 0.26, target: 0.23 },
} as const;
/**
 * Safety ceiling of the high-protein split: never above 3 g of protein per kg of body weight (of the
 * reference weight with a BMI of 30 or more, see `proteinReferenceWeight`). The calories it frees go first to
 * carbohydrates, up to the top of their range (26 %), and the rest to fat, but fat never above MAX_FAT_SHARE
 * (point 72): beyond that, carbohydrates take the rest. The app then shows the resulting split.
 */
export const MAX_PROTEIN_G_PER_KG = 3;
/**
 * And never above 500 g a day. This is NOT a clinical limit: it is GOAL_LIMITS.protein.max
 * (validate.ts), the largest protein goal the app stores, accepts when editing goals and restores from
 * a backup. The formula stops there so a calculated goal can always be saved and restored. It only
 * binds when 50 % of the calories is above 500 g (4000 kcal or more) and 3 g/kg is too (167 kg or
 * more). The app then says it is the app's technical maximum (see `proteinCap`).
 */
export const MAX_PROTEIN_G = 500;

/**
 * With a BMI of 30 or more, protein is calculated on a reference weight instead of the total one (point 72,
 * audit C3: 450 g a day for 150 kg). The reference is the adjusted body weight (weight at BMI 25 plus 40 % of
 * the rest), but never under the weight at BMI 30, so crossing BMI 30 never drops protein suddenly.
 */
export const ADJUSTED_WEIGHT_BMI = 30;

export function proteinReferenceWeight(profile: Pick<Profile, 'weightKg' | 'heightCm'>): number {
  const h = profile.heightCm / 100;
  if (!(h > 0) || bmi(profile) < ADJUSTED_WEIGHT_BMI) return profile.weightKg;
  const ideal = 25 * h * h;
  const adjusted = ideal + 0.4 * (profile.weightKg - ideal);
  return Math.min(profile.weightKg, Math.max(adjusted, ADJUSTED_WEIGHT_BMI * h * h));
}

/** True when protein uses the reference weight (BMI of 30 or more). */
export function usesAdjustedWeight(profile: Pick<Profile, 'weightKg' | 'heightCm'>): boolean {
  return proteinReferenceWeight(profile) < profile.weightKg;
}

/**
 * Fat never above 35 % of the calories (point 72, audit C1: up to 58 % when the protein ceiling acted). What it
 * frees goes to carbohydrates.
 */
export const MAX_FAT_SHARE = 0.35;

/** Which ceiling lowered the high-protein goal: 3 g/kg, the app's 500 g maximum, or none. */
export type ProteinCap = 'per_kg' | 'app_max' | null;

/**
 * Protein of the high-protein split for `kcal` and a body weight, and which ceiling (if any) lowered
 * it below 50 % of the calories. When both apply, the lower one wins (equal: 'app_max').
 */
export function highProteinGrams(kcal: number, weightKg: number): { protein: number; wanted: number; cap: ProteinCap } {
  const wanted = Math.round((kcal * HIGH_PROTEIN_SPLIT.protein.target) / 4);
  const perKg = Math.round(weightKg * MAX_PROTEIN_G_PER_KG);
  const protein = Math.min(wanted, perKg, MAX_PROTEIN_G);
  const cap: ProteinCap = protein >= wanted ? null : protein === MAX_PROTEIN_G ? 'app_max' : 'per_kg';
  return { protein, wanted, cap };
}

/** 'balanced': protein 1.6 g/kg (top of the Dietary Guidelines 2025–2030 range), at most 35 % of calories. */
export const BALANCED_PROTEIN_G_PER_KG = 1.6;
const BALANCED_MAX_PROTEIN_SHARE = 0.35;
/** 'balanced': fat share of calories; carbohydrates fill the rest. */
const BALANCED_FAT_SHARE = 0.27;

export const DEFAULT_MACRO_STYLE: MacroStyle = 'high_protein';

/** Macro goals for the profile's split (see HIGH_PROTEIN_SPLIT and the 'balanced' constants). */
export function calculateGoals(profile: Profile, now?: Date): Goals {
  return goalsForCalories(targetCalories(profile, now), profile);
}

/** The profile's macro split for a given calorie target (the same rules as `calculateGoals`). */
export function goalsForCalories(kcal: number, profile: Profile): Goals {
  let protein: number;
  let carbs: number;
  let fat: number;
  const refWeight = proteinReferenceWeight(profile);
  if ((profile.macroStyle ?? DEFAULT_MACRO_STYLE) === 'high_protein') {
    const split = highProteinGrams(kcal, refWeight);
    const wanted = split.wanted;
    protein = split.protein;
    const freedShare = ((wanted - protein) * 4) / kcal;
    const carbShare = Math.min(HIGH_PROTEIN_SPLIT.carbs.max, HIGH_PROTEIN_SPLIT.carbs.target + freedShare);
    carbs = Math.round((kcal * carbShare) / 4);
    fat = Math.max(0, Math.round((kcal - protein * 4 - carbs * 4) / 9));
    const maxFat = Math.round((kcal * MAX_FAT_SHARE) / 9);
    if (fat > maxFat) {
      fat = maxFat;
      carbs = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4));
    }
  } else {
    protein = Math.min(Math.round(refWeight * BALANCED_PROTEIN_G_PER_KG), Math.round((kcal * BALANCED_MAX_PROTEIN_SHARE) / 4));
    fat = Math.round((kcal * BALANCED_FAT_SHARE) / 9);
    carbs = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4));
  }
  const waterMl = Math.round((profile.weightKg * 35) / 50) * 50;
  return { kcal, protein, carbs, fat, waterMl: Math.min(Math.max(waterMl, 1500), 4500), custom: false };
}

/** True when `goals` are exactly what the app calculates for `profile` now (not hand-set, older or reviewed goals). */
export function isCurrentCalculation(goals: Goals | null | undefined, profile: Profile, now?: Date): boolean {
  if (!goals || goals.custom) return false;
  const c = calculateGoals(profile, now);
  return goals.kcal === c.kcal && goals.protein === c.protein && goals.carbs === c.carbs && goals.fat === c.fat;
}

/** Which ceiling lowers protein below 50 % for this profile, if any (the app explains each one). */
export function proteinCap(profile: Profile, now?: Date): ProteinCap {
  if ((profile.macroStyle ?? DEFAULT_MACRO_STYLE) !== 'high_protein') return null;
  return highProteinGrams(targetCalories(profile, now), proteinReferenceWeight(profile)).cap;
}

/** True when a ceiling (3 g/kg or the app's 500 g maximum) lowers protein below 50 % for this profile. */
export function proteinCeilingApplies(profile: Profile, now?: Date): boolean {
  return proteinCap(profile, now) !== null;
}

/** The split actually shown: whole percentages of the calories coming from each macro, adding up to 100. */
export function macroPercents(t: MacroTotals): { protein: number; carbs: number; fat: number } {
  const [protein, carbs, fat] = percentsTo100([t.protein * 4, t.carbs * 4, t.fat * 9].map((v) => (Number.isFinite(v) ? v : 0)));
  return { protein, carbs, fat };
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

/** Fiber, sugars and sodium for `grams` of a food, each null when the food has no value for it. */
export function microsForGrams(per100g: Nutrients, grams: number): { fiber: number | null; sugar: number | null; sodium: number | null } {
  const f = grams / 100;
  const scale = (v: number | undefined) => (v === undefined || !Number.isFinite(v) ? null : v * f);
  return { fiber: scale(per100g.fiber), sugar: scale(per100g.sugar), sodium: scale(per100g.sodium) };
}

export type MicroTotal = { amount: number; withData: number };

/**
 * Totals of fiber, sugars and sodium over some entries, counting only those that have each value,
 * and how many do (so the screen can say "in 3 of 5 foods" instead of passing a gap off as zero).
 */
export function sumMicros(entries: readonly { fiber?: number | null; sugar?: number | null; sodium?: number | null }[]): {
  fiber: MicroTotal;
  sugar: MicroTotal;
  sodium: MicroTotal;
  total: number;
} {
  const sum = (key: 'fiber' | 'sugar' | 'sodium'): MicroTotal => {
    const known = entries.map((e) => e[key]).filter((v): v is number => typeof v === 'number' && Number.isFinite(v));
    return { amount: known.reduce((s, v) => s + v, 0), withData: known.length };
  };
  return { fiber: sum('fiber'), sugar: sum('sugar'), sodium: sum('sodium'), total: entries.length };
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

/**
 * True when a food has clearly more calories than its macros explain (alcohol: 7 kcal/g in no macro). Foods with a
 * missing macro are left out: there the gap is missing data, not alcohol.
 */
export function hasOtherEnergy(food: Pick<FoodItem, 'per100g' | 'missing'>): boolean {
  if (food.missing && food.missing.length > 0) return false;
  const n = food.per100g;
  const atwater = n.protein * 4 + n.carbs * 4 + n.fat * 9;
  return n.kcal >= 30 && n.kcal - atwater > Math.max(30, 0.25 * n.kcal);
}
