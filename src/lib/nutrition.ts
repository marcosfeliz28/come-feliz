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
 * 'high_protein' (the default, the owner's decision as coach; «decisión de Marcos», 9 Dec 2026, replacing the former 50 %):
 * protein at 40 % of calories (his range: 35–45 %). Carbohydrates would keep his 23 %, but fat would then be 37 %, above
 * MAX_FAT_SHARE (35 %), so carbohydrates go up instead: the split is protein 40 %, carbohydrates 25 %, fat 35 %. When a
 * ceiling lowers protein, what it frees goes to carbohydrates (fat is already at its 35 % maximum). This is more protein than
 * the official guides (1.2–1.6 g/kg in the Dietary Guidelines for Americans 2025–2030; 10–35 % of calories in the US National
 * Academies range), so the app shows a warning with it.
 */
export const HIGH_PROTEIN_SPLIT = {
  protein: { min: 0.35, max: 0.45, target: 0.4 },
  carbs: { min: 0.23, max: 0.3, target: 0.25 },
} as const;
/**
 * Safety ceiling of the high-protein split: never above 3.75 g of protein per kg of LEAN body mass (owner, 7 Dec 2026: «a su
 * peso de músculo, no de grasa total»; see `leanBodyMassKg`). 3.75 g/kg of lean mass is about 3 g/kg of total weight for a
 * normal-weight man (the owner's reference profile keeps 239 g of its former 240 g), and the former ceiling of 3 g per kg of
 * total weight (MAX_PROTEIN_G_PER_KG) still holds for very lean people, whose lean mass is close to their weight. The calories it
 * frees go first to
 * carbohydrates, up to the top of their range (30 %), and the rest to fat, but fat never above MAX_FAT_SHARE (point 72):
 * beyond that, carbohydrates take the rest (with the 40/25/35 split, fat is already at 35 %, so all of it goes to carbohydrates). The app then shows the resulting split.
 */
export const MAX_PROTEIN_G_PER_KG_LEAN = 3.75;
/** The safety ceiling on total weight: never above 3 g of protein per kg of body weight, whatever the lean mass. */
export const MAX_PROTEIN_G_PER_KG = 3;
/**
 * And never above 500 g a day. This is NOT a clinical limit: it is GOAL_LIMITS.protein.max
 * (validate.ts), the largest protein goal the app stores, accepts when editing goals and restores from
 * a backup. The formula stops there so a calculated goal can always be saved and restored. It only
 * binds when 40 % of the calories is above 500 g (5000 kcal or more) and 3.75 g/kg of lean mass is too (134 kg of lean
 * mass or more). The app then says it is the app's technical maximum (see `proteinCap`).
 */
export const MAX_PROTEIN_G = 500;

/**
 * Body-fat range the estimate is held to (whole %). The upper bound also keeps lean mass rising with weight: the Deurenberg
 * estimate grows with BMI, so without it lean mass (weight × (1 − fat)) would start to fall for very high weights.
 */
export const BODY_FAT_RANGE = { male: { min: 8, max: 42 }, female: { min: 15, max: 48 } } as const;

/**
 * Estimated body fat (%), Deurenberg, Weststrate and Seidell (1991, Br J Nutr 65:105–114), from BMI, age and sex:
 * 1.20 × BMI + 0.23 × age − 10.8 × sex − 5.4 (sex 1 for men, 0 for women). An estimate, held to BODY_FAT_RANGE.
 */
export function estimatedBodyFatPct(profile: Pick<Profile, 'sex' | 'weightKg' | 'heightCm' | 'birthYear'>, now?: Date): number {
  const age = ageFromBirthYear(profile.birthYear, now);
  const raw = 1.2 * bmi(profile) + 0.23 * age - 10.8 * (profile.sex === 'male' ? 1 : 0) - 5.4;
  const range = BODY_FAT_RANGE[profile.sex];
  return Number.isFinite(raw) ? Math.min(range.max, Math.max(range.min, raw)) : range.max;
}

/** The body-fat figure a person may type in their profile (whole or decimal %): validate.ts and ProfileForm use the same range. */
export const OWN_BODY_FAT_RANGE = { min: 3, max: 60 } as const;

/** Whether `pct` is a body-fat figure the profile accepts (OWN_BODY_FAT_RANGE). */
export function isOwnBodyFatPct(pct: unknown): pct is number {
  return typeof pct === 'number' && Number.isFinite(pct) && pct >= OWN_BODY_FAT_RANGE.min && pct <= OWN_BODY_FAT_RANGE.max;
}

/**
 * The body fat protein is calculated with: the profile's own figure when it has one (owner, 7 Dec 2026: lean mass =
 * weight × (1 − body fat), with the figure as typed, not held to the estimate's range), else the estimate. The ceiling on
 * total weight (MAX_PROTEIN_G_PER_KG) still caps protein for a very lean person.
 */
export function bodyFatPctForProtein(profile: Pick<Profile, 'sex' | 'weightKg' | 'heightCm' | 'birthYear' | 'bodyFatPct'>, now?: Date): number {
  return hasOwnBodyFat(profile) ? profile.bodyFatPct : estimatedBodyFatPct(profile, now);
}

/** Whether the profile carries the person's own body-fat figure (else protein uses the estimate). */
export function hasOwnBodyFat<P extends Pick<Profile, 'bodyFatPct'>>(profile: P): profile is P & { bodyFatPct: number } {
  return isOwnBodyFatPct(profile.bodyFatPct);
}

/**
 * Lean body mass (kg): weight without the body fat. Protein is calculated on it, not on the total weight (owner, 7 Dec 2026),
 * which replaces the adjusted-weight rule for a BMI of 30 or more (point 72, audit C3).
 */
export function leanBodyMassKg(profile: Pick<Profile, 'sex' | 'weightKg' | 'heightCm' | 'birthYear' | 'bodyFatPct'>, now?: Date): number {
  return profile.weightKg * (1 - bodyFatPctForProtein(profile, now) / 100);
}

/**
 * Fat never above 35 % of the calories (point 72, audit C1: up to 58 % when the protein ceiling acted). What it
 * frees goes to carbohydrates.
 */
export const MAX_FAT_SHARE = 0.35;

/** Which ceiling lowered the high-protein goal: 3.75 g/kg of lean mass, the app's 500 g maximum, or none. */
export type ProteinCap = 'per_kg' | 'app_max' | null;

/**
 * Protein of the high-protein split for `kcal`, a lean body mass and (optionally) the total weight, and which ceiling (if any)
 * lowered it below 40 % of the calories. When both apply, the lower one wins (equal: 'app_max').
 */
export function highProteinGrams(kcal: number, leanKg: number, weightKg = Infinity): { protein: number; wanted: number; cap: ProteinCap } {
  const wanted = Math.round((kcal * HIGH_PROTEIN_SPLIT.protein.target) / 4);
  const perKg = Math.round(Math.min(leanKg * MAX_PROTEIN_G_PER_KG_LEAN, weightKg * MAX_PROTEIN_G_PER_KG));
  const protein = Math.min(wanted, perKg, MAX_PROTEIN_G);
  const cap: ProteinCap = protein >= wanted ? null : protein === MAX_PROTEIN_G ? 'app_max' : 'per_kg';
  return { protein, wanted, cap };
}

/**
 * 'balanced': protein 2 g per kg of lean body mass, never above 1.6 g per kg of total weight (the top of the Dietary Guidelines
 * 2025–2030 range, stated per kg of body weight; 2 g/kg of lean mass is about that for a normal-weight man), and at most 35 % of
 * calories.
 */
export const BALANCED_PROTEIN_G_PER_KG_LEAN = 2;
export const BALANCED_PROTEIN_G_PER_KG = 1.6;
const BALANCED_MAX_PROTEIN_SHARE = 0.35;
/** 'balanced': fat share of calories; carbohydrates fill the rest. */
const BALANCED_FAT_SHARE = 0.27;

/** 'balanced' protein before its 35 % limit: 2 g/kg of lean mass, never above 1.6 g/kg of total weight. */
function balancedPerKgGrams(leanKg: number, weightKg: number): number {
  return Math.min(leanKg * BALANCED_PROTEIN_G_PER_KG_LEAN, weightKg * BALANCED_PROTEIN_G_PER_KG);
}

export const DEFAULT_MACRO_STYLE: MacroStyle = 'high_protein';

/** Macro goals for the profile's split (see HIGH_PROTEIN_SPLIT and the 'balanced' constants). */
export function calculateGoals(profile: Profile, now?: Date): Goals {
  return goalsForCalories(targetCalories(profile, now), profile, now);
}

/** The profile's macro split for a given calorie target (the same rules as `calculateGoals`). */
export function goalsForCalories(kcal: number, profile: Profile, now?: Date): Goals {
  let protein: number;
  let carbs: number;
  let fat: number;
  const leanKg = leanBodyMassKg(profile, now);
  if ((profile.macroStyle ?? DEFAULT_MACRO_STYLE) === 'high_protein') {
    const split = highProteinGrams(kcal, leanKg, profile.weightKg);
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
    protein = Math.min(Math.round(balancedPerKgGrams(leanKg, profile.weightKg)), Math.round((kcal * BALANCED_MAX_PROTEIN_SHARE) / 4));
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

/** Which ceiling lowers protein below 40 % for this profile, if any (the app explains each one). */
export function proteinCap(profile: Profile, now?: Date): ProteinCap {
  if ((profile.macroStyle ?? DEFAULT_MACRO_STYLE) !== 'high_protein') return null;
  return highProteinGrams(targetCalories(profile, now), leanBodyMassKg(profile, now), profile.weightKg).cap;
}

/** True when a ceiling (3.75 g/kg of lean mass or the app's 500 g maximum) lowers protein below 40 % for this profile. */
export function proteinCeilingApplies(profile: Profile, now?: Date): boolean {
  return proteinCap(profile, now) !== null;
}

/**
 * True when the calculated protein comes from the lean body mass (the app then says so): high protein held by its ceiling of
 * 3.75 g/kg of lean mass, or balanced at its 2 g/kg of lean mass (not at its 35 % limit nor at the total-weight ceiling).
 */
export function proteinFromLeanMass(profile: Profile, now?: Date): boolean {
  const kcal = targetCalories(profile, now);
  const leanKg = leanBodyMassKg(profile, now);
  const w = profile.weightKg;
  if ((profile.macroStyle ?? DEFAULT_MACRO_STYLE) === 'high_protein') {
    return highProteinGrams(kcal, leanKg, w).cap === 'per_kg' && leanKg * MAX_PROTEIN_G_PER_KG_LEAN < w * MAX_PROTEIN_G_PER_KG;
  }
  const lean = Math.round(leanKg * BALANCED_PROTEIN_G_PER_KG_LEAN);
  return leanKg * BALANCED_PROTEIN_G_PER_KG_LEAN < w * BALANCED_PROTEIN_G_PER_KG && lean <= Math.round((kcal * BALANCED_MAX_PROTEIN_SHARE) / 4);
}

/** The split actually shown: whole percentages of the calories coming from each macro, adding up to 100. */
export function macroPercents(t: MacroTotals): { protein: number; carbs: number; fat: number } {
  const [protein = 0, carbs = 0, fat = 0] = percentsTo100([t.protein * 4, t.carbs * 4, t.fat * 9].map((v) => (Number.isFinite(v) ? v : 0)));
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
