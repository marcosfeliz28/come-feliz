import type { FoodQuality } from './foodQuality';

export type Locale = 'es' | 'en';

export type LocalizedText = { es: string; en: string };

/** Nutrients. For per-100 g values, liquids use 100 ml ≈ 100 g. */
export type Nutrients = {
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number;
  sugar?: number;
  /** Milligrams. */
  sodium?: number;
};

export type MacroTotals = Pick<Nutrients, 'kcal' | 'protein' | 'carbs' | 'fat'>;

export type FoodCategory =
  | 'dominican'
  | 'latin'
  | 'fruit'
  | 'vegetable'
  | 'protein'
  | 'dairy'
  | 'grain'
  | 'drink'
  | 'snack'
  | 'fat'
  | 'sweet'
  | 'other';

/** Entry of the built-in food list (src/data/foods-latam.ts). */
export type LocalFood = {
  /** Stable id, e.g. 'do-mangu'. Never change once published. */
  id: string;
  name: LocalizedText;
  /** Extra search terms (either language, lowercase, accents optional). */
  aliases?: string[];
  category: FoodCategory;
  per100g: Nutrients;
  /** First serving is the default one. */
  servings: { label: LocalizedText; grams: number }[];
  /**
   * Where the values per 100 g come from, when they match an official record:
   * 'usda:<FDC id>' (USDA FoodData Central) or 'cofid:<code>' (UK CoFID 2021). No source means
   * a typical home recipe, pending professional review.
   */
  source?: string;
};

/** 'brand': a branded product from USDA Branded Foods (manufacturer's label), found by barcode. */
export type FoodSource = 'local' | 'generic' | 'brand' | 'off' | 'custom' | 'recipe' | 'ai' | 'quick';

export type Serving = { label: string; grams: number };

/** A food ready to be logged, whatever its origin. */
export type FoodItem = {
  /** `${source}:${id}`, e.g. 'local:do-mangu', 'off:7501055363057', 'custom:12'. */
  key: string;
  source: FoodSource;
  name: string;
  brand?: string;
  barcode?: string;
  imageUrl?: string;
  per100g: Nutrients;
  servings: Serving[];
  /** Macros the source didn't provide (shown as 0 g, with a warning). */
  missing?: MacroKey[];
  /** Official record the values come from (see LocalFood.source and dataSourceLabel). */
  reference?: string;
  /** Food group and nutrients for the traffic light and the Plato Come Feliz (src/lib/foodQuality.ts). */
  quality?: FoodQuality;
  /** Rebuilt from a past diary entry (entryToItem): only a fallback, never cached over the real food. */
  fromEntry?: boolean;
  /** L3-01: rice, beans and starchy roots say whether the record is raw or cooked (src/lib/cookState.ts). */
  cookState?: 'raw' | 'cooked';
};

export type MacroKey = 'protein' | 'carbs' | 'fat';

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export const MEAL_TYPES: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack'];

export type LogEntry = {
  id: number;
  /** Local date, 'YYYY-MM-DD'. */
  date: string;
  meal: MealType;
  foodKey: string;
  name: string;
  brand?: string | null;
  /** Total grams eaten (serving grams × quantity). */
  grams: number;
  servingLabel: string;
  quantity: number;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  /**
   * Fiber and sugars (g) and sodium (mg) of what was eaten, when the food has them (schema
   * version 6, improvement 31). Null or absent: the food has no value for it (older entries, AI
   * estimates, custom foods).
   */
  fiber?: number | null;
  sugar?: number | null;
  sodium?: number | null;
  createdAt: number;
};

export type Tier = 'free' | 'basic' | 'plus' | 'coach';

export type Sex = 'male' | 'female';

export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';

export type GoalType = 'lose' | 'maintain' | 'gain';

export type UnitSystem = 'imperial' | 'metric';

/**
 * How the calories are split into macros. 'high_protein' (the default, the coach's decision): protein
 * at 40 % of calories (35–45 %), carbohydrates 25 % and fat 35 % (9 Dec 2026); 'balanced': protein by body
 * weight (at most 1.6 g/kg and 35 %), fat at 27 % and carbohydrates the rest.
 */
export type MacroStyle = 'high_protein' | 'balanced';

/**
 * Which tools the app shows (phase 6): 'simple' is the everyday app; 'advanced' adds tools for people
 * who want more detail (measurements, progress photos, comparing periods…). The plan decides what is
 * paid; the mode only decides what is shown.
 */
export type AppMode = 'simple' | 'advanced';

/** Body measurements (improvement 5, Avanzado), stored in cm. */
export const MEASUREMENT_KINDS = ['waist', 'hip', 'chest', 'arm', 'thigh', 'neck'] as const;
export type MeasurementKind = (typeof MEASUREMENT_KINDS)[number];

/** Size of the app's text, on top of the phone's own text size (improvement 29). */
export type TextSize = 'small' | 'normal' | 'large' | 'xlarge';

export type Profile = {
  name?: string;
  sex: Sex;
  birthYear: number;
  heightCm: number;
  weightKg: number;
  activity: ActivityLevel;
  goal: GoalType;
  /** Target change per week in kg (positive number), used for lose/gain. */
  weeklyRateKg: number;
  units: UnitSystem;
  /** Missing in profiles saved before it existed: 'high_protein'. */
  macroStyle?: MacroStyle;
  /**
   * The person's own body-fat percentage, when known. Protein is calculated on lean body mass (weight without fat); without
   * this figure the app estimates body fat from BMI, age and sex (`estimatedBodyFatPct`).
   */
  bodyFatPct?: number;
};

export type Goals = {
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  waterMl: number;
  /** True when the user edited the numbers by hand. */
  custom: boolean;
};
