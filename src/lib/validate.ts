import type { ReminderSettings, ReminderTime } from '../store/app';
import { isValidDateKey } from './dates';
import type { ActivityLevel, Goals, GoalType, Profile, Tier, UnitSystem } from './types';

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
const TIERS: readonly Tier[] = ['free', 'basic', 'plus', 'coach'];

export const MIN_AGE = 18;

export function sanitizeProfile(v: unknown, now: Date = new Date()): Profile | null {
  if (!isObj(v)) return null;
  const year = now.getFullYear();
  if (!oneOf(v.sex, ['male', 'female'] as const)) return null;
  if (!num(v.birthYear, year - 100, year - MIN_AGE) || !Number.isInteger(v.birthYear)) return null;
  if (!num(v.heightCm, 100, 250) || !num(v.weightKg, 30, 300)) return null;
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
  };
}

export function sanitizeGoals(v: unknown): Goals | null {
  if (!isObj(v)) return null;
  if (!num(v.kcal, 800, 8000) || !num(v.protein, 0, 500) || !num(v.carbs, 0, 1000) || !num(v.fat, 0, 400)) return null;
  if (!num(v.waterMl, 500, 8000)) return null;
  return {
    kcal: v.kcal,
    protein: v.protein,
    carbs: v.carbs,
    fat: v.fat,
    waterMl: v.waterMl,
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
    water: { enabled: isObj(o.water) && o.water.enabled === true },
  };
}

export const sanitizeTier = (v: unknown): Tier => (oneOf(v, TIERS) ? v : 'free');

export const sanitizeLanguage = (v: unknown): 'system' | 'es' | 'en' =>
  oneOf(v, ['system', 'es', 'en'] as const) ? v : 'system';

export function sanitizeDateTime(v: unknown): string | null {
  return typeof v === 'string' && Number.isFinite(Date.parse(v)) ? v : null;
}

/* ---------- unsaved recipe drafts ---------- */

/** kv keys of unsaved recipe drafts ("recipeDraft:new", "recipeDraft:<id>"). Never exported in backups. */
export const RECIPE_DRAFT_KV_PREFIX = 'recipeDraft:';

export type SavedRecipeDraft = {
  id: number | null;
  name: string;
  servings: number;
  servingsText: string;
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
  return { id, name: v.name, servings: v.servings, servingsText: v.servingsText, items, updatedAt: v.updatedAt };
}

/* ---------- backup rows ---------- */

type ColumnType = 'int' | 'num' | 'text' | 'text?' | 'date';
type TableSchema = Record<string, ColumnType>;

/** Expected columns of each table in a backup (schema version 1). */
export const BACKUP_SCHEMA: Record<string, TableSchema> = {
  kv: { key: 'text', value: 'text' },
  entries: {
    id: 'int',
    date: 'date',
    meal: 'text',
    food_key: 'text',
    name: 'text',
    brand: 'text?',
    grams: 'num',
    serving_label: 'text',
    quantity: 'num',
    kcal: 'num',
    protein: 'num',
    carbs: 'num',
    fat: 'num',
    created_at: 'int',
  },
  custom_foods: {
    id: 'int',
    name: 'text',
    brand: 'text?',
    barcode: 'text?',
    serving_label: 'text',
    serving_grams: 'num',
    kcal: 'num',
    protein: 'num',
    carbs: 'num',
    fat: 'num',
    created_at: 'int',
  },
  recipes: { id: 'int', name: 'text', servings: 'num', created_at: 'int' },
  recipe_items: {
    id: 'int',
    recipe_id: 'int',
    food_key: 'text',
    name: 'text',
    grams: 'num',
    kcal: 'num',
    protein: 'num',
    carbs: 'num',
    fat: 'num',
  },
  favorites: { food_key: 'text', created_at: 'int' },
  food_cache: { food_key: 'text', data: 'text', updated_at: 'int' },
  water: { date: 'date', ml: 'num' },
  weights: { date: 'date', kg: 'num', created_at: 'int' },
};

/** Primary key of each backup table (must match the SQLite schema in src/db/index.ts). */
export const BACKUP_PRIMARY_KEYS: Record<string, string> = {
  kv: 'key',
  entries: 'id',
  custom_foods: 'id',
  recipes: 'id',
  recipe_items: 'id',
  favorites: 'food_key',
  food_cache: 'food_key',
  water: 'date',
  weights: 'date',
};

const MAX_NUMBER = 1e7;

function checkValue(type: ColumnType, v: unknown): boolean {
  switch (type) {
    case 'int':
      return typeof v === 'number' && Number.isInteger(v) && v >= 0;
    case 'num':
      return num(v, 0, MAX_NUMBER);
    case 'text':
      return typeof v === 'string' && v.length <= 100_000;
    case 'text?':
      return v === null || v === undefined || (typeof v === 'string' && v.length <= 1000);
    case 'date':
      return typeof v === 'string' && isValidDateKey(v);
  }
}

export type BackupCheck =
  | { ok: true; rows: Record<string, Record<string, unknown>[]>; counts: Record<string, number> }
  | { ok: false; reason: string };

/**
 * Validates every row of a backup and returns only the known columns. Rejects the whole file on
 * the first problem so a damaged backup never replaces good data.
 */
export function checkBackupTables(tables: unknown): BackupCheck {
  if (!isObj(tables)) return { ok: false, reason: 'tables' };
  const rows: Record<string, Record<string, unknown>[]> = {};
  const counts: Record<string, number> = {};
  for (const [table, schema] of Object.entries(BACKUP_SCHEMA)) {
    const list = tables[table];
    if (!Array.isArray(list)) return { ok: false, reason: `${table}: missing` };
    const clean: Record<string, unknown>[] = [];
    for (let i = 0; i < list.length; i++) {
      const row = list[i];
      if (!isObj(row)) return { ok: false, reason: `${table}[${i}]` };
      const out: Record<string, unknown> = {};
      for (const [col, type] of Object.entries(schema)) {
        if (!checkValue(type, row[col])) return { ok: false, reason: `${table}[${i}].${col}` };
        out[col] = row[col] ?? null;
      }
      clean.push(out);
    }
    rows[table] = clean;
    counts[table] = clean.length;
  }

  // Each row's primary key must be unique: a restore would otherwise silently drop rows.
  for (const [table, key] of Object.entries(BACKUP_PRIMARY_KEYS)) {
    const seen = new Set(rows[table].map((r) => r[key]));
    if (seen.size !== rows[table].length) return { ok: false, reason: `${table}: duplicate ${key}` };
  }

  // Values that must make sense beyond their type.
  const meals = ['breakfast', 'lunch', 'dinner', 'snack'];
  if (rows.entries.some((e) => !meals.includes(e.meal as string) || (e.quantity as number) <= 0)) {
    return { ok: false, reason: 'entries: meal/quantity' };
  }
  if (rows.recipes.some((r) => (r.servings as number) < 1)) return { ok: false, reason: 'recipes: servings' };
  if (rows.custom_foods.some((f) => (f.serving_grams as number) <= 0))
    return { ok: false, reason: 'custom_foods: grams' };
  if (rows.weights.some((w) => !num(w.kg, 20, 400))) return { ok: false, reason: 'weights: kg' };
  const recipeIds = new Set(rows.recipes.map((r) => r.id));
  if (rows.recipe_items.some((i) => !recipeIds.has(i.recipe_id)))
    return { ok: false, reason: 'recipe_items: recipe_id' };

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
  }
  return { ok: true, rows, counts };
}
