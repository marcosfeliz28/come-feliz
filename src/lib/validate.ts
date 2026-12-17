import { z } from 'zod';

import type { ReminderSettings, ReminderTime } from '../store/app';
import type { QuietHours } from './reminderPlan';
import { isValidDateKey } from './dates';
import { FASTING_HOURS } from './fasting';
import { safeProductImageUrl } from './foodPlausibility';
import { calculateGoals, isOwnBodyFatPct } from './nutrition';
import { MEASUREMENT_KINDS } from './types';
import type {
  ActivityLevel,
  AppMode,
  FoodItem,
  FoodSource,
  Goals,
  GoalType,
  MacroStyle,
  Nutrients,
  Profile,
  Serving,
  TextSize,
  Tier,
  UnitSystem,
} from './types';

/*
 * Runtime checks for data read from storage or from backup files. TypeScript types don't protect
 * against old versions, hand-edited files or corruption, so every value is checked before use.
 */

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const num = (v: unknown, min: number, max: number): v is number =>
  typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max;
const oneOf = <T extends string>(v: unknown, values: readonly T[]): v is T =>
  typeof v === 'string' && values.includes(v as T);

const ACTIVITIES: readonly ActivityLevel[] = ['sedentary', 'light', 'moderate', 'active', 'very_active'];
const GOALS: readonly GoalType[] = ['lose', 'maintain', 'gain'];
const UNITS: readonly UnitSystem[] = ['imperial', 'metric'];
const MACRO_STYLES: readonly MacroStyle[] = ['high_protein', 'balanced'];
const TIERS: readonly Tier[] = ['free', 'basic', 'plus', 'coach'];

export const MIN_AGE = 18;
/** The weights a profile and a weigh-in accept, in kg (Perfil, Peso and the stored profile use the same range). */
export const PROFILE_WEIGHT_KG = { min: 30, max: 300 } as const;
/** Oldest age a stored profile may have (the form asks for 100 at most). */
const MAX_STORED_AGE = 120;

export function sanitizeProfile(v: unknown, now: Date = new Date()): Profile | null {
  if (!isObj(v)) return null;
  const year = now.getFullYear();
  if (!oneOf(v.sex, ['male', 'female'] as const)) return null;
  // The form accepts up to 100 years; stored profiles get some slack so they stay valid as years pass.
  if (!num(v.birthYear, year - MAX_STORED_AGE, year - MIN_AGE) || !Number.isInteger(v.birthYear)) return null;
  if (!num(v.heightCm, 100, 250) || !num(v.weightKg, PROFILE_WEIGHT_KG.min, PROFILE_WEIGHT_KG.max)) return null;
  if (!oneOf(v.activity, ACTIVITIES) || !oneOf(v.goal, GOALS) || !oneOf(v.units, UNITS)) return null;
  if (!num(v.weeklyRateKg, 0, 1.5)) return null;
  const name = typeof v.name === 'string' ? v.name.trim().slice(0, 40) : '';
  return {
    ...(name ? { name } : {}),
    sex: v.sex,
    birthYear: v.birthYear,
    heightCm: v.heightCm,
    weightKg: v.weightKg,
    activity: v.activity,
    goal: v.goal,
    weeklyRateKg: v.weeklyRateKg,
    units: v.units,
    ...(oneOf(v.macroStyle, MACRO_STYLES) ? { macroStyle: v.macroStyle } : {}),
    // Optional: profiles and backups made before it existed simply have no figure (protein then uses the estimate).
    ...(isOwnBodyFatPct(v.bodyFatPct) ? { bodyFatPct: v.bodyFatPct } : {}),
  };
}

const FOOD_SOURCES: readonly FoodSource[] = ['local', 'generic', 'brand', 'off', 'custom', 'recipe', 'ai', 'quick'];

/**
 * A food read back from the food cache (downloaded products, AI results), or null when it isn't a
 * usable food for `key`: the food screen, the scanner and favorites rely on its nutrients and servings.
 */
export function sanitizeFoodItem(v: unknown, key: string): FoodItem | null {
  if (!isObj(v) || v.key !== key || typeof v.name !== 'string' || !v.name.trim() || !oneOf(v.source, FOOD_SOURCES)) return null;
  const n = v.per100g;
  if (!isObj(n) || !num(n.kcal, 0, 1000) || !num(n.protein, 0, 100) || !num(n.carbs, 0, 100) || !num(n.fat, 0, 100)) return null;
  const per100g: Nutrients = { kcal: n.kcal, protein: n.protein, carbs: n.carbs, fat: n.fat };
  if (num(n.fiber, 0, 100)) per100g.fiber = n.fiber;
  if (num(n.sugar, 0, 100)) per100g.sugar = n.sugar;
  if (num(n.sodium, 0, 100_000)) per100g.sodium = n.sodium;
  const servings = (Array.isArray(v.servings) ? v.servings : []).filter(
    (s): s is Serving => isObj(s) && typeof s.label === 'string' && num(s.grams, 0.01, 100_000),
  );
  if (servings.length === 0) return null;
  // A cached product photo is only kept if it is https from Open Food Facts (point 69: no requests to other hosts).
  const item: FoodItem = { ...(v as FoodItem), per100g, servings };
  const imageUrl = safeProductImageUrl(v.imageUrl);
  if (imageUrl) item.imageUrl = imageUrl;
  else delete item.imageUrl;
  return item;
}

/**
 * Limits of a daily goal. The same ones apply to calculated goals, hand-edited goals and backups,
 * so every goal the app accepts can be saved, exported and restored.
 */
export const GOAL_LIMITS = {
  kcal: { min: 800, max: 8000 },
  protein: { min: 0, max: 500 },
  carbs: { min: 0, max: 1000 },
  fat: { min: 0, max: 400 },
  waterMl: { min: 500, max: 8000 },
} as const;

export type GoalField = keyof typeof GOAL_LIMITS;

/** First goal value outside GOAL_LIMITS, or null when all are valid. */
export function goalOutOfRange(g: Record<GoalField, unknown>): GoalField | null {
  for (const field of Object.keys(GOAL_LIMITS) as GoalField[]) {
    if (!num(g[field], GOAL_LIMITS[field].min, GOAL_LIMITS[field].max)) return field;
  }
  return null;
}

/**
 * Goals to save with a changed profile: hand-edited goals stay; otherwise they are recalculated,
 * unless the new ones fall outside GOAL_LIMITS (e.g. a weight logged far above the profile's), in
 * which case the previous goals stay so every backup can still be restored.
 */
export function goalsForProfile(profile: Profile, current: Goals | null, now?: Date): Goals {
  if (current?.custom) return current;
  const calculated = calculateGoals(profile, now);
  return goalOutOfRange(calculated) && current ? current : calculated;
}

/**
 * A profile is only accepted if the goals calculated from it fit GOAL_LIMITS. Otherwise the form
 * explains why instead of saving goals that could not be restored later (extreme heights, weights
 * or ages). Returns the first field out of range, or null.
 */
export function calculatedGoalsProblem(profile: Profile, now?: Date): GoalField | null {
  return goalOutOfRange(calculateGoals(profile, now));
}

export function sanitizeGoals(v: unknown): Goals | null {
  if (!isObj(v)) return null;
  if (goalOutOfRange(v as Record<GoalField, unknown>)) return null;
  const g = v as Record<GoalField, number>;
  return {
    kcal: g.kcal,
    protein: g.protein,
    carbs: g.carbs,
    fat: g.fat,
    waterMl: g.waterMl,
    custom: v.custom === true,
  };
}

function sanitizeTime(v: unknown, fallback: ReminderTime): ReminderTime {
  if (!isObj(v)) return fallback;
  const hour = num(v.hour, 0, 23) && Number.isInteger(v.hour) ? v.hour : fallback.hour;
  const minute = num(v.minute, 0, 59) && Number.isInteger(v.minute) ? v.minute : fallback.minute;
  return { enabled: v.enabled === true, hour, minute };
}

export function sanitizeReminders(v: unknown, defaults: ReminderSettings): ReminderSettings {
  const o = isObj(v) ? v : {};
  return {
    breakfast: sanitizeTime(o.breakfast, defaults.breakfast),
    lunch: sanitizeTime(o.lunch, defaults.lunch),
    dinner: sanitizeTime(o.dinner, defaults.dinner),
    water: { enabled: isObj(o.water) && o.water.enabled === true, everyHours: isObj(o.water) && o.water.everyHours === 3 ? 3 : 2 },
    quiet: sanitizeQuiet(o.quiet, defaults.quiet),
    days: sanitizeDays(o.days, defaults.days),
    // Saved before the switch existed: on, as for everyone (only an explicit «off» turns it off).
    retoTips: o.retoTips !== false,
    // The same for the plan-end notice (L3-21).
    planEnd: o.planEnd !== false,
  };
}

/** Rest time: whole minutes after midnight, on the quarter hour; the default when anything is off. */
function sanitizeQuiet(v: unknown, fallback: QuietHours): QuietHours {
  if (!isObj(v)) return fallback;
  const ok = (m: unknown): m is number => num(m, 0, 24 * 60 - 1) && Number.isInteger(m) && m % 15 === 0;
  return { enabled: v.enabled === true, start: ok(v.start) ? v.start : fallback.start, end: ok(v.end) ? v.end : fallback.end };
}

/** Days of the week (0–6), each once and in order; never empty (no days would mean no reminders at all). */
function sanitizeDays(v: unknown, fallback: number[]): number[] {
  if (!Array.isArray(v)) return fallback;
  const days = [...new Set(v.filter((d): d is number => Number.isInteger(d) && d >= 0 && d <= 6))].sort((a, b) => a - b);
  return days.length > 0 ? days : fallback;
}

export const sanitizeTier = (v: unknown): Tier => (oneOf(v, TIERS) ? v : 'free');

/** A household portion the user defines for a food: its name and its weight. */
export const CUSTOM_PORTION_LIMITS = { label: 40, grams: { min: 1, max: 2000 } } as const;

/** A body measurement the app accepts, in cm (improvement 5). */
export const MEASUREMENT_LIMITS_CM = { min: 10, max: 300 } as const;

export const sanitizeMode = (v: unknown): AppMode => (v === 'advanced' ? 'advanced' : 'simple');

export const sanitizeTextSize = (v: unknown): TextSize =>
  v === 'small' || v === 'large' || v === 'xlarge' ? v : 'normal';

export const sanitizeLanguage = (v: unknown): 'system' | 'es' | 'en' =>
  oneOf(v, ['system', 'es', 'en'] as const) ? v : 'system';

export function sanitizeDateTime(v: unknown): string | null {
  return typeof v === 'string' && Number.isFinite(Date.parse(v)) ? v : null;
}

/* ---------- recipes ---------- */

/**
 * The same limits everywhere a recipe is used (editor, drafts, backups, diary): any number of
 * servings above 0 (0.5 or 2.5 are fine), and an optional final cooked weight.
 */
export const RECIPE_LIMITS = {
  servings: { min: 0.1, max: 100 },
  cookedGrams: { min: 1, max: 50_000 },
} as const;

export const isValidServings = (v: unknown): v is number =>
  num(v, RECIPE_LIMITS.servings.min, RECIPE_LIMITS.servings.max);

export const isValidCookedGrams = (v: unknown): v is number =>
  num(v, RECIPE_LIMITS.cookedGrams.min, RECIPE_LIMITS.cookedGrams.max);

/* ---------- unsaved recipe drafts ---------- */

/** kv keys of unsaved recipe drafts ("recipeDraft:new", "recipeDraft:<id>"). Never exported in backups. */
export const RECIPE_DRAFT_KV_PREFIX = 'recipeDraft:';

export type SavedRecipeDraft = {
  id: number | null;
  name: string;
  servings: number;
  servingsText: string;
  /** What the user typed in "final cooked weight" ('' = not weighed). */
  cookedGramsText: string;
  items: { foodKey: string; name: string; grams: number; kcal: number; protein: number; carbs: number; fat: number }[];
  updatedAt: number;
};

const shortText = (v: unknown, max: number): v is string => typeof v === 'string' && v.length <= max;

/** A kept recipe draft, or null if it is missing or damaged (then it is simply not offered). */
export function sanitizeRecipeDraft(v: unknown): SavedRecipeDraft | null {
  if (!isObj(v) || !Array.isArray(v.items) || v.items.length > 500) return null;
  const id = v.id === null || v.id === undefined ? null : v.id;
  if (id !== null && !(typeof id === 'number' && Number.isInteger(id) && id > 0)) return null;
  if (!shortText(v.name, 200) || !shortText(v.servingsText, 20) || !num(v.servings, 0.01, 1000)) return null;
  if (!num(v.updatedAt, 0, Number.MAX_SAFE_INTEGER)) return null;
  const items: SavedRecipeDraft['items'] = [];
  for (const i of v.items) {
    if (!isObj(i) || !shortText(i.foodKey, 200) || !shortText(i.name, 200) || !num(i.grams, 0.01, 100_000)) return null;
    if (![i.kcal, i.protein, i.carbs, i.fat].every((n) => num(n, 0, 1_000_000))) return null;
    items.push({
      foodKey: i.foodKey,
      name: i.name,
      grams: i.grams,
      kcal: i.kcal as number,
      protein: i.protein as number,
      carbs: i.carbs as number,
      fat: i.fat as number,
    });
  }
  const cookedGramsText = shortText(v.cookedGramsText, 20) ? v.cookedGramsText : '';
  return { id, name: v.name, servings: v.servings, servingsText: v.servingsText, cookedGramsText, items, updatedAt: v.updatedAt };
}

/* ---------- backup rows (backup file format version 1) ---------- */

/*
 * Every table and row of a backup is checked with Zod before anything is deleted. Unknown columns
 * are dropped; missing tables, bad rows, duplicate keys, orphans or invalid settings reject the
 * whole file, so a damaged backup never replaces good data.
 */

const MAX_NUMBER = 1e7;

/** Largest value (grams, kcal, macros, micros) a diary entry may hold: the backup accepts exactly up to here. */
export const MAX_ENTRY_VALUE = MAX_NUMBER;

/** True when every number is finite, not negative and within what a backup can restore. */
export function withinBackupLimit(values: readonly (number | null | undefined)[]): boolean {
  return values.every((v) => v == null || (Number.isFinite(v) && v >= 0 && v <= MAX_NUMBER));
}

/**
 * Most sets of one exercise in one day. set_no counts them from 1, so it is also the largest set number a
 * backup may hold; the set log refuses a set past this limit.
 */
export const MAX_SETS_PER_DAY = 1000;

/**
 * Exercise sets from before profiles (schema 11) that the person explicitly added to their profile in «Mis récords»
 * («Añadirlas a mi perfil»). Each batch says which profile took exactly which row ids, so «Deshacer» can put exactly
 * those rows back as unowned while they still belong to that profile. Kept in kv on this phone, next to the local row
 * ids it names: it is neither exported nor imported by a device backup, and a restore (which only adds the file's sets
 * as unowned rows) leaves it as it was (src/lib/backup.ts PROFILE_BACKUP_REQUIRED_KV_KEYS).
 * `previous` names, for each adopted row that had an owner before (another id of this phone), that exact previous
 * owner, so «Deshacer» gives each row back exactly what it had; a row not in it had no owner. Records written before
 * `previous` existed have none (all their rows were unowned) and stay valid.
 */
export const WORKOUT_SET_ADOPTIONS_KV = 'workoutSetAdoptions';
export type WorkoutSetAdoptionBatch = { owner: string; ids: number[]; at: number; previous?: Record<string, string> };
export type WorkoutSetAdoptions = { batches: WorkoutSetAdoptionBatch[] };
const APP_USER_ID = /^cf_[A-Za-z0-9_-]{43}$/;
/** The record keeps at most this many batches; adding one past it drops the oldest (src/db/repo.ts). */
export const MAX_ADOPTION_BATCHES = 100;
const MAX_ADOPTED_IDS = 1_000_000;

/** The adoption record, or null when it is malformed (then it is ignored, never half-trusted). */
export function sanitizeWorkoutSetAdoptions(v: unknown): WorkoutSetAdoptions | null {
  if (!isObj(v) || !Array.isArray(v.batches) || v.batches.length > MAX_ADOPTION_BATCHES) return null;
  const batches: WorkoutSetAdoptionBatch[] = [];
  for (const b of v.batches) {
    if (!isObj(b) || typeof b.owner !== 'string' || !APP_USER_ID.test(b.owner)) return null;
    if (!Array.isArray(b.ids) || b.ids.length === 0 || b.ids.length > MAX_ADOPTED_IDS) return null;
    if (!b.ids.every((id) => Number.isSafeInteger(id) && (id as number) > 0)) return null;
    if (!Number.isSafeInteger(b.at)) return null;
    const ids = [...(b.ids as number[])];
    if (b.previous === undefined) {
      batches.push({ owner: b.owner, ids, at: b.at as number });
      continue;
    }
    if (!isObj(b.previous)) return null;
    const known = new Set(ids.map(String));
    const previous: Record<string, string> = {};
    for (const [id, value] of Object.entries(b.previous)) {
      if (!known.has(id) || typeof value !== 'string' || value.length === 0 || value.length > 200) return null;
      previous[id] = value;
    }
    batches.push({ owner: b.owner, ids, at: b.at as number, previous });
  }
  return { batches };
}

/**
 * Limits of the custom-food form: well inside what backups accept (MAX_NUMBER, 1000-character brand and
 * barcode), so a food saved by hand can always be restored. A barcode typed in the calories field is
 * caught here instead of breaking every later backup.
 */
export const CUSTOM_FOOD_LIMITS = {
  servingGrams: 5000,
  /** Smallest serving: with it, kcal per 100 g stays below what a food can hold (see kcalPer100Max). */
  servingGramsMin: 0.1,
  kcal: 20000,
  kcalPer100Max: 1000,
  macroGrams: 5000,
  nameLength: 200,
  servingLabelLength: 60,
  brandLength: 100,
  barcodeLength: 32,
} as const;

export type CustomFoodField = 'servingGrams' | 'kcal' | 'protein' | 'carbs' | 'fat';
export type CustomFoodProblem = 'invalid' | 'kcalPer100' | 'macroOverServing' | 'macroSumOverServing';

/**
 * What is wrong with the numbers of a custom food, by field (empty when it is fine). Every value that passes
 * can be logged in any amount the diary accepts, exported and restored: the limits sit inside the backup's.
 */
export function customFoodProblems(v: Record<CustomFoodField, number>): Partial<Record<CustomFoodField, CustomFoodProblem>> {
  const L = CUSTOM_FOOD_LIMITS;
  const out: Partial<Record<CustomFoodField, CustomFoodProblem>> = {};
  const max: Record<CustomFoodField, number> = { servingGrams: L.servingGrams, kcal: L.kcal, protein: L.macroGrams, carbs: L.macroGrams, fat: L.macroGrams };
  for (const key of Object.keys(max) as CustomFoodField[]) {
    const n = v[key];
    if (!Number.isFinite(n) || n < 0 || n > max[key] || (key === 'servingGrams' && n < L.servingGramsMin)) out[key] = 'invalid';
  }
  if (!out.servingGrams) {
    const grams = v.servingGrams;
    if (!out.kcal && (v.kcal / grams) * 100 > L.kcalPer100Max) out.kcal = 'kcalPer100';
    // A serving cannot hold more grams of a nutrient than it weighs.
    for (const key of ['protein', 'carbs', 'fat'] as const) if (!out[key] && v[key] > grams) out[key] = 'macroOverServing';
    // Nor all three together (point 83, audit C6: 100 + 100 + 100 g in a 100 g serving). 1 % of slack for rounding.
    if (!out.protein && !out.carbs && !out.fat && v.protein + v.carbs + v.fat > grams * 1.01 + 0.05) {
      for (const key of ['protein', 'carbs', 'fat'] as const) if (v[key] > 0) out[key] = 'macroSumOverServing';
    }
  }
  return out;
}

/**
 * Calories that do not match the macros (4-4-9) by more than 25 % or 30 kcal (point 83, audit C6: 0 kcal with
 * 1700 kcal of macros). Not an error, since labels round and some foods have alcohol or polyols: the form warns and
 * asks for a confirmation. Returns the kcal the macros give, or null when they match.
 */
export function macroEnergyMismatch(v: { kcal: number; protein: number; carbs: number; fat: number }): number | null {
  if (![v.kcal, v.protein, v.carbs, v.fat].every(Number.isFinite)) return null;
  const expected = v.protein * 4 + v.carbs * 4 + v.fat * 9;
  return Math.abs(expected - v.kcal) > Math.max(0.25 * Math.max(v.kcal, expected), 30) ? Math.round(expected) : null;
}

/**
 * Calories typed with decimals («2,5»): the app shows whole kcal, so «2,5» would read «3» with no word about it. Returns the
 * whole number that will be shown when the rounding moves the value by more than 5 % (so «52,5» on a label stays quiet), else null.
 */
export function kcalRoundingShift(kcal: number): number | null {
  if (!Number.isFinite(kcal) || kcal <= 0 || Number.isInteger(kcal)) return null;
  const shown = Math.round(kcal);
  return Math.abs(shown - kcal) / kcal > 0.05 ? shown : null;
}

/**
 * Warnings (never errors) for goals set by hand (point 83, audit C9): calories under the minimum the app uses
 * for calculated goals, and macros whose energy is more than 10 % (and 50 kcal) away from the calorie goal.
 */
export function handGoalsWarnings(
  g: { kcal: number; protein: number; carbs: number; fat: number },
  floor: number,
  /** What the app calculates for the profile: never warn about a goal at or above it (point 67, low expenditure). */
  calculatedKcal: number | null = null,
): { belowFloor: boolean; macroKcal: number | null } {
  const macroKcal = g.protein * 4 + g.carbs * 4 + g.fat * 9;
  const off = Number.isFinite(macroKcal) && Number.isFinite(g.kcal) && g.kcal > 0 && Math.abs(macroKcal - g.kcal) > Math.max(0.1 * g.kcal, 50);
  const below = Number.isFinite(g.kcal) && g.kcal > 0 && g.kcal < floor && !(calculatedKcal !== null && g.kcal >= calculatedKcal);
  return { belowFloor: below, macroKcal: off ? Math.round(macroKcal) : null };
}

const zInt = z.number().int().min(0).max(Number.MAX_SAFE_INTEGER);
const zNum = z.number().finite().min(0).max(MAX_NUMBER);
const zText = z.string().max(100_000);
const zShortTextOrNull = z
  .string()
  .max(1000)
  .nullish()
  .transform((v) => v ?? null);
const zDate = z.string().refine(isValidDateKey);
/** Fiber, sugars (g) or sodium (mg) of an entry: absent in backups before schema version 6. */
const zMicro = (max: number) =>
  z
    .number()
    .finite()
    .min(0)
    .max(max)
    .nullish()
    .transform((v) => v ?? null);
// The same bound as grams and kcal: any entry the app can save can be restored (audit, 3 October 2026).
const MICROS = { fiber: zMicro(MAX_NUMBER), sugar: zMicro(MAX_NUMBER), sodium: zMicro(MAX_NUMBER) };

/** Row schema of each table restored from a backup. Their keys are the columns written to SQLite. */
export const BACKUP_TABLE_SCHEMAS = {
  kv: z.object({ key: zText, value: zText }),
  entries: z.object({
    id: zInt,
    date: zDate,
    meal: z.enum(['breakfast', 'lunch', 'dinner', 'snack']),
    food_key: zText,
    name: zText,
    brand: zShortTextOrNull,
    grams: zNum,
    serving_label: zText,
    quantity: zNum.refine((v) => v > 0),
    kcal: zNum,
    protein: zNum,
    carbs: zNum,
    fat: zNum,
    ...MICROS,
    created_at: zInt,
  }),
  custom_foods: z.object({
    id: zInt,
    name: zText,
    brand: zShortTextOrNull,
    barcode: zShortTextOrNull,
    serving_label: zText,
    serving_grams: zNum.refine((v) => v > 0),
    kcal: zNum,
    protein: zNum,
    carbs: zNum,
    fat: zNum,
    created_at: zInt,
  }),
  recipes: z.object({
    id: zInt,
    name: zText,
    servings: zNum.refine(isValidServings),
    // Absent in backups from before the cooked weight existed (schema version 1).
    cooked_grams: z
      .number()
      .finite()
      .min(RECIPE_LIMITS.cookedGrams.min)
      .max(RECIPE_LIMITS.cookedGrams.max)
      .nullish()
      .transform((v) => v ?? null),
    created_at: zInt,
  }),
  recipe_items: z.object({
    id: zInt,
    recipe_id: zInt,
    food_key: zText,
    name: zText,
    grams: zNum,
    kcal: zNum,
    protein: zNum,
    carbs: zNum,
    fat: zNum,
  }),
  favorites: z.object({ food_key: zText, created_at: zInt }),
  water: z.object({ date: zDate, ml: zNum }),
  weights: z.object({ date: zDate, kg: z.number().finite().min(20).max(400), created_at: zInt }),
  // Schema version 3 (phase 6).
  saved_meals: z.object({ id: zInt, name: zText, created_at: zInt }),
  saved_meal_items: z.object({
    id: zInt,
    saved_meal_id: zInt,
    food_key: zText,
    name: zText,
    brand: zShortTextOrNull,
    grams: zNum,
    serving_label: zText,
    quantity: zNum.refine((v) => v > 0),
    kcal: zNum,
    protein: zNum,
    carbs: zNum,
    fat: zNum,
    ...MICROS,
  }),
  day_status: z.object({ date: zDate, complete: z.union([z.literal(0), z.literal(1)]), updated_at: zInt }),
  // Schema version 4 (phase 6). Progress photos don't travel in backups (their files stay on the phone).
  measurements: z.object({
    id: zInt,
    date: zDate,
    kind: z.enum(MEASUREMENT_KINDS),
    cm: z.number().finite().min(MEASUREMENT_LIMITS_CM.min).max(MEASUREMENT_LIMITS_CM.max),
    created_at: zInt,
  }),
  // Schema version 5 (phase 6): the user's household portions.
  custom_portions: z.object({
    id: zInt,
    food_key: zText,
    label: z.string().min(1).max(CUSTOM_PORTION_LIMITS.label),
    grams: z.number().finite().min(CUSTOM_PORTION_LIMITS.grams.min).max(CUSTOM_PORTION_LIMITS.grams.max),
    created_at: zInt,
  }),
  // Schema version 7 (Hoy avanzado): intermittent fasts.
  fasts: z.object({
    id: zInt,
    started_at: zInt,
    ended_at: zInt.nullish().transform((v) => v ?? null),
    target_hours: z.number().int().min(FASTING_HOURS.min).max(FASTING_HOURS.max),
    created_at: zInt,
  }),
  // Schema version 10 (registro de series): the sets of each exercise, with their weight and reps or time.
  workout_sets: z.object({
    id: zInt,
    // Missing in backups before schema 11. Preserve those rows as explicitly unowned; never infer an owner.
    owner_app_user_id: z.string().regex(APP_USER_ID).nullable().optional().transform((v) => v ?? null),
    date: zDate,
    exercise: z.string().min(1).max(80),
    set_no: z.number().int().min(1).max(MAX_SETS_PER_DAY),
    kg: z.number().finite().min(0).max(1000).nullish().transform((v) => v ?? null),
    reps: z.number().int().min(0).max(1000).nullish().transform((v) => v ?? null),
    seconds: z.number().int().min(0).max(36000).nullish().transform((v) => v ?? null),
    source: z.enum(['free', 'guide', 'plan']),
    created_at: zInt,
  }),
} as const;

export type BackupTable = keyof typeof BACKUP_TABLE_SCHEMAS;

/** Tables of a backup, in insert order (parents before children). */
export const BACKUP_TABLES = Object.keys(BACKUP_TABLE_SCHEMAS) as BackupTable[];

/** Columns of each table, taken from the schemas (never from the file). */
export const BACKUP_COLUMNS = Object.fromEntries(
  BACKUP_TABLES.map((t) => [t, Object.keys(BACKUP_TABLE_SCHEMAS[t].shape)]),
) as Record<BackupTable, string[]>;

/** Primary key of each table (must match the SQLite schema in src/db/schema.ts). */
export const BACKUP_PRIMARY_KEYS: Record<BackupTable, string> = {
  kv: 'key',
  entries: 'id',
  custom_foods: 'id',
  recipes: 'id',
  recipe_items: 'id',
  favorites: 'food_key',
  water: 'date',
  weights: 'date',
  saved_meals: 'id',
  saved_meal_items: 'id',
  day_status: 'date',
  measurements: 'id',
  custom_portions: 'id',
  fasts: 'id',
  workout_sets: 'id',
};

/**
 * Tables added after the first backup format: a backup from an older schema version doesn't have
 * them, and restores them as empty. From the version that adds them on, they must be in the file.
 */
export const BACKUP_TABLES_SINCE: Partial<Record<BackupTable, number>> = {
  saved_meals: 3,
  saved_meal_items: 3,
  day_status: 3,
  measurements: 4,
  custom_portions: 5,
  fasts: 7,
  workout_sets: 10,
};

/**
 * The kv keys a backup may bring back (security audit of 7 December 2026: an explicit allowlist, no longer a denylist).
 * Every key the app itself writes and that is not device-only (src/lib/backup.ts DEVICE_ONLY_KV) or handled apart
 * (the old routines `routines`, the personal stores and the adoption records, which inspectBackup separates before this
 * check). Anything else in a file is ignored and counted (`ignored.kv_unknown_keys`), never written to this phone, so a
 * file cannot plant a setting the app did not ask for. A new setting must be added here to travel in backups
 * (src/lib/__tests__/backupKvAllowlist.test.ts scans the source for the keys the app writes and fails for one that is in no list).
 */
export const BACKUP_KV_KEYS: ReadonlySet<string> = new Set([
  'profile',
  'goals',
  // L3-02: the goal in force on each day (src/lib/goalHistory.ts).
  'goalHistory',
  // Exercise calories typed per day in «Mis macros de hoy» (src/lib/dailyMacros.ts); a bad entry is dropped when read.
  'exerciseKcal',
  'language',
  'reminders',
  'celebrations',
  'appMode',
  'textSize',
  'showBadges',
  'proteinSplit',
  'showFoodLight',
  'showCoachTip',
  'startTab',
  'hideNumbers',
  'weighFrequency',
  'appearance',
  'reduceMotion',
  'ideasSort',
  'fastingHours',
  'fastingNotice',
  'targetWeightKg',
  // QA encargo 51: the first weigh-in kept apart, so «Inicio» on Peso survives a second weight that day (weightStart.ts).
  'weightStart',
  'weeklyReview',
  'weeklyReviewDay',
  'streakCelebrated',
  'nonScaleWins',
  'habits',
  'muscleNames',
  'guideShowMacros',
  // The challenge Marcos published: checked again against his key on every load (guideTemplateRuntime.ts).
  'guideTemplate',
  'coachShareInclude',
  'coachMessageDismissed',
  // The old routines list: the restore merges it (legacyRoutines.ts).
  'routines',
]);

/** Keys one per profile, with the profile's id after the prefix (exercise favourites, workout schedule, «Mis suplementos»). */
export const BACKUP_KV_KEY_PATTERNS: readonly RegExp[] = [
  /^sw15\.exerciseFavorites\.v1:[A-Za-z0-9_-]{1,100}$/,
  /^sw15\.workoutSchedule\.v1\.[A-Za-z0-9_-]{1,100}$/,
  // «Mis suplementos» (point 44): the list and reminder of one profile. Health data: it travels only in the person's own backup file.
  /^suppTaking\.v1:[A-Za-z0-9_-]{1,100}$/,
];

export const isBackupKvKey = (key: unknown): key is string =>
  typeof key === 'string' && (BACKUP_KV_KEYS.has(key) || BACKUP_KV_KEY_PATTERNS.some((pattern) => pattern.test(key)));

/**
 * Tables that older backups may contain but that are not restored: `food_cache` only holds product
 * data downloaded from Open Food Facts, which the app downloads again when needed. The exception is
 * the data of a favourite food that only the cache holds (`favoriteFoodRows`).
 */
export const IGNORED_BACKUP_TABLES = ['food_cache'] as const;

/** A cached food is a few kilobytes; a longer one in a backup is not taken. */
const MAX_CACHED_FOOD_CHARS = 50_000;

/** Foods that live in the app (local, generic) or in the backup's own tables (custom foods, recipes). */
const OWN_FOOD_KEY = /^(local|gen|custom|recipe):/;

/**
 * The cached data of the favourite foods that only the cache holds (a product downloaded from the
 * internet, a food read by the AI), so the favourite still shows after restoring on another phone
 * (A6, 5 October 2026). Only a favourite in the same file whose data passes the check the app makes
 * when it reads the cache (`sanitizeFoodItem`) is kept; the rest of the cache is not restored.
 */
function favoriteFoodRows(list: unknown, favoriteKeys: ReadonlySet<string>): Record<string, unknown>[] {
  if (!Array.isArray(list)) return [];
  const rows = new Map<string, Record<string, unknown>>();
  for (const row of list) {
    if (!isObj(row) || typeof row.food_key !== 'string' || typeof row.data !== 'string' || row.data.length > MAX_CACHED_FOOD_CHARS) continue;
    const key = row.food_key;
    if (!favoriteKeys.has(key) || OWN_FOOD_KEY.test(key) || rows.has(key)) continue;
    let food: FoodItem | null = null;
    try {
      food = sanitizeFoodItem(JSON.parse(row.data), key);
    } catch {
      food = null;
    }
    if (food) rows.set(key, { food_key: key, data: JSON.stringify(food), updated_at: Number.isInteger(row.updated_at) ? row.updated_at : 0 });
  }
  return [...rows.values()];
}

export type BackupCheck =
  | {
      ok: true;
      rows: Record<BackupTable, Record<string, unknown>[]>;
      counts: Record<BackupTable, number>;
      /** Rows of ignored tables that were in the file (not restored). */
      ignored: Record<string, number>;
      /** The cached data of favourite foods to put back in the food cache (`favoriteFoodRows`). */
      favoriteFoods: Record<string, unknown>[];
    }
  | { ok: false; reason: string };

/**
 * `isKnownNotRestored`: kv keys a file may carry that were never meant to be restored (device-only settings, drafts):
 * left out silently. Every other key outside the allowlist is left out and counted in `ignored.kv_unknown_keys`.
 */
export function checkBackupTables(
  tables: unknown,
  schemaVersion = Number.MAX_SAFE_INTEGER,
  isKnownNotRestored: (key: string) => boolean = () => false,
): BackupCheck {
  if (!isObj(tables)) return { ok: false, reason: 'tables' };
  let unknownKvKeys = 0;
  const rows = {} as Record<BackupTable, Record<string, unknown>[]>;
  const counts = {} as Record<BackupTable, number>;
  for (const table of BACKUP_TABLES) {
    const since = BACKUP_TABLES_SINCE[table];
    const list = tables[table] === undefined && since !== undefined && schemaVersion < since ? [] : tables[table];
    if (!Array.isArray(list)) return { ok: false, reason: `${table}: missing` };
    const clean: Record<string, unknown>[] = [];
    for (let i = 0; i < list.length; i++) {
      const parsed = BACKUP_TABLE_SCHEMAS[table].safeParse(list[i]);
      if (!parsed.success) {
        const col = parsed.error.issues[0]?.path[0];
        return { ok: false, reason: col === undefined ? `${table}[${i}]` : `${table}[${i}].${String(col)}` };
      }
      const kvKey = table === 'kv' ? (parsed.data as { key: string }).key : null;
      if (kvKey !== null && !isBackupKvKey(kvKey)) {
        if (!isKnownNotRestored(kvKey)) unknownKvKeys++;
        continue;
      }
      clean.push(parsed.data);
    }
    rows[table] = clean;
    counts[table] = clean.length;
  }

  // Each row's primary key must be unique: the restore inserts rows and would fail halfway.
  for (const table of BACKUP_TABLES) {
    const key = BACKUP_PRIMARY_KEYS[table];
    const seen = new Set(rows[table].map((r) => r[key]));
    if (seen.size !== rows[table].length) return { ok: false, reason: `${table}: duplicate ${key}` };
  }

  const recipeIds = new Set(rows.recipes.map((r) => r.id));
  if (rows.recipe_items.some((i) => !recipeIds.has(i.recipe_id))) return { ok: false, reason: 'recipe_items: recipe_id' };
  // One portion per food and name (the table's UNIQUE (food_key, label)).
  const portions = new Set(rows.custom_portions.map((p) => `${String(p.food_key)}|${String(p.label)}`));
  if (portions.size !== rows.custom_portions.length) return { ok: false, reason: 'custom_portions: duplicate food and name' };
  // One measurement per kind and day (the table's UNIQUE (date, kind)).
  const measured = new Set(rows.measurements.map((m) => `${String(m.date)}|${String(m.kind)}`));
  if (measured.size !== rows.measurements.length) return { ok: false, reason: 'measurements: duplicate date and kind' };
  // A fast ends after it starts, and only one can be running.
  if (rows.fasts.some((f) => f.ended_at !== null && (f.ended_at as number) < (f.started_at as number))) {
    return { ok: false, reason: 'fasts: ended_at' };
  }
  if (rows.fasts.filter((f) => f.ended_at === null).length > 1) return { ok: false, reason: 'fasts: more than one running' };
  const savedMealIds = new Set(rows.saved_meals.map((r) => r.id));
  if (rows.saved_meal_items.some((i) => !savedMealIds.has(i.saved_meal_id))) {
    return { ok: false, reason: 'saved_meal_items: saved_meal_id' };
  }
  // Favorites of a custom food or recipe that isn't in the file point at nothing: left out (src/db/integrity.ts).
  const customIds = new Set(rows.custom_foods.map((r) => r.id));
  const dangling = (key: unknown) => {
    const m = /^(custom|recipe):(\d+)$/.exec(String(key));
    return !!m && !(m[1] === 'custom' ? customIds : recipeIds).has(Number(m[2]));
  };
  const danglingFavorites = rows.favorites.filter((f) => dangling(f.food_key)).length;
  if (danglingFavorites > 0) {
    rows.favorites = rows.favorites.filter((f) => !dangling(f.food_key));
    counts.favorites = rows.favorites.length;
  }
  // Likewise the user's portions of a custom food or recipe that isn't in the file.
  const danglingPortions = rows.custom_portions.filter((p) => dangling(p.food_key)).length;
  if (danglingPortions > 0) {
    rows.custom_portions = rows.custom_portions.filter((p) => !dangling(p.food_key));
    counts.custom_portions = rows.custom_portions.length;
  }

  // Settings stored as JSON must still be valid.
  for (const kv of rows.kv) {
    let value: unknown;
    try {
      value = JSON.parse(kv.value as string);
    } catch {
      return { ok: false, reason: `kv.${String(kv.key)}` };
    }
    if (kv.key === 'profile' && !sanitizeProfile(value)) return { ok: false, reason: 'kv.profile' };
    if (kv.key === 'goals' && !sanitizeGoals(value)) return { ok: false, reason: 'kv.goals' };
    // The entries themselves are checked when the app reads them (sanitizeGoalHistory): a bad one is dropped, never used.
    if (kv.key === 'goalHistory' && !Array.isArray(value)) return { ok: false, reason: 'kv.goalHistory' };
    if (kv.key === WORKOUT_SET_ADOPTIONS_KV && !sanitizeWorkoutSetAdoptions(value)) return { ok: false, reason: `kv.${WORKOUT_SET_ADOPTIONS_KV}` };
  }

  const favoriteFoods = favoriteFoodRows(tables.food_cache, new Set(rows.favorites.map((f) => String(f.food_key))));
  const ignored: Record<string, number> = {};
  for (const table of IGNORED_BACKUP_TABLES) {
    const list = tables[table];
    const skipped = Array.isArray(list) ? list.length - (table === 'food_cache' ? favoriteFoods.length : 0) : 0;
    if (skipped > 0) ignored[table] = skipped;
  }
  if (unknownKvKeys > 0) ignored.kv_unknown_keys = unknownKvKeys;
  if (danglingFavorites > 0) ignored.favorites = danglingFavorites;
  if (danglingPortions > 0) ignored.custom_portions = danglingPortions;
  return { ok: true, rows, counts, ignored, favoriteFoods };
}
