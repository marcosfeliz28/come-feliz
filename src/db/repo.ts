import { addDays } from '../lib/dates';
import type { Fast } from '../lib/fasting';
import { APP_USER_ID_RE, getAccountTransitionVersion, isAccountTransitioning } from '../lib/accountState';
import type { FoodItem, LogEntry, MacroTotals, MealType, MeasurementKind } from '../lib/types';
import {
  MAX_ADOPTION_BATCHES,
  sanitizeFoodItem,
  sanitizeWorkoutSetAdoptions,
  WORKOUT_SET_ADOPTIONS_KV,
  type WorkoutSetAdoptionBatch,
  type WorkoutSetAdoptions,
} from '../lib/validate';
import { getWorkoutJournalOwner } from '../lib/workoutJournalOwner';
import type { SQLiteDatabase } from 'expo-sqlite';

import { getDb, runInTransaction, withWriteLock } from './index';

/** Runs a single write through the shared write queue. */
function write<T>(task: (db: SQLiteDatabase) => Promise<T>): Promise<T> {
  return withWriteLock(async () => task(await getDb()));
}

/* ---------- key/value settings ---------- */

export async function kvGet<T>(key: string): Promise<T | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ value: string }>('SELECT value FROM kv WHERE key = ?', key);
  if (!row) return null;
  try {
    return JSON.parse(row.value) as T;
  } catch {
    return null;
  }
}

/** Every kv row whose key starts with `prefix`, parsed (an unreadable value comes back as null), in key order. */
export async function kvListByPrefix(prefix: string): Promise<{ key: string; value: unknown }[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<{ key: string; value: string }>(
    'SELECT key, value FROM kv WHERE substr(key, 1, ?) = ? ORDER BY key',
    prefix.length,
    prefix,
  );
  return rows.map((row) => {
    try {
      return { key: row.key, value: JSON.parse(row.value) as unknown };
    } catch {
      return { key: row.key, value: null };
    }
  });
}

const KV_UPSERT = 'INSERT INTO kv (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value';

export function kvSet(key: string, value: unknown): Promise<void> {
  return write(async (db) => {
    await db.runAsync(KV_UPSERT, key, JSON.stringify(value));
  });
}

/** Saves several settings atomically (e.g. profile + goals). */
export function kvSetMany(values: Record<string, unknown>): Promise<void> {
  return runInTransaction(async (tx) => {
    for (const [key, value] of Object.entries(values)) {
      await tx.runAsync(KV_UPSERT, key, JSON.stringify(value));
    }
  });
}

export function kvDelete(key: string): Promise<void> {
  return write(async (db) => {
    await db.runAsync('DELETE FROM kv WHERE key = ?', key);
  });
}

/* ---------- diary entries ---------- */

type EntryRow = {
  id: number;
  date: string;
  meal: MealType;
  food_key: string;
  name: string;
  brand: string | null;
  grams: number;
  serving_label: string;
  quantity: number;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number | null;
  sugar?: number | null;
  sodium?: number | null;
  created_at: number;
};

const toEntry = (r: EntryRow): LogEntry => ({
  id: r.id,
  date: r.date,
  meal: r.meal,
  foodKey: r.food_key,
  name: r.name,
  brand: r.brand,
  grams: r.grams,
  servingLabel: r.serving_label,
  quantity: r.quantity,
  kcal: r.kcal,
  protein: r.protein,
  carbs: r.carbs,
  fat: r.fat,
  fiber: r.fiber ?? null,
  sugar: r.sugar ?? null,
  sodium: r.sodium ?? null,
  createdAt: r.created_at,
});

export type NewEntry = Omit<LogEntry, 'id' | 'createdAt'>;

/** Inserts one entry with the given connection (inside a caller's transaction). Returns its id. */
export async function insertEntry(db: SQLiteDatabase, entry: NewEntry): Promise<number> {
  const res = await db.runAsync(
    `INSERT INTO entries (date, meal, food_key, name, brand, grams, serving_label, quantity, kcal, protein, carbs, fat, fiber, sugar, sodium, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    entry.date,
    entry.meal,
    entry.foodKey,
    entry.name,
    entry.brand ?? null,
    entry.grams,
    entry.servingLabel,
    entry.quantity,
    entry.kcal,
    entry.protein,
    entry.carbs,
    entry.fat,
    entry.fiber ?? null,
    entry.sugar ?? null,
    entry.sodium ?? null,
    Date.now(),
  );
  return res.lastInsertRowId;
}

export function addEntry(entry: NewEntry): Promise<number> {
  return write((db) => insertEntry(db, entry));
}

/** Adds several entries at once (all or nothing). Returns their ids, in order (for undo). */
export async function addEntries(entries: NewEntry[]): Promise<number[]> {
  const ids: number[] = [];
  await runInTransaction(async (tx) => {
    for (const e of entries) ids.push(await insertEntry(tx, e));
  });
  return ids;
}

/** Deletes several entries at once (all or nothing). Existing callers keep their normal semantics. */
export function deleteEntries(ids: number[]): Promise<void> {
  return runInTransaction(async (tx) => {
    for (const id of ids) await tx.runAsync('DELETE FROM entries WHERE id = ?', id);
  });
}

/**
 * Undo only the exact rows just inserted by a logging action.
 *
 * Unlike a general delete, undo must never report success when SQLite changed no row: otherwise the
 * offer disappears while the food remains. The preflight also keeps a stale or malformed undo token
 * from deleting a partial set. Any failure rolls the transaction back and lets the UI offer Retry.
 */
export function undoEntries(ids: number[]): Promise<void> {
  const exactIds = [...new Set(ids)];
  if (
    exactIds.length === 0 ||
    exactIds.length !== ids.length ||
    exactIds.some((id) => !Number.isSafeInteger(id) || id <= 0)
  ) {
    return Promise.reject(new Error('undo_invalid_entry_ids'));
  }

  return runInTransaction(async (tx) => {
    const placeholders = exactIds.map(() => '?').join(', ');
    const before = await tx.getAllAsync<{ id: number }>(
      `SELECT id FROM entries WHERE id IN (${placeholders})`,
      ...exactIds,
    );
    if (before.length !== exactIds.length) throw new Error('undo_entries_missing');

    for (const id of exactIds) {
      const result = await tx.runAsync('DELETE FROM entries WHERE id = ?', id);
      if (result.changes !== 1) throw new Error('undo_delete_failed');
    }

    const remaining = await tx.getAllAsync<{ id: number }>(
      `SELECT id FROM entries WHERE id IN (${placeholders})`,
      ...exactIds,
    );
    if (remaining.length !== 0) throw new Error('undo_delete_failed');
  });
}

/** An entry logged again, on another day or meal, with its own nutrients copied (a snapshot). */
export const entryCopy = (e: Omit<LogEntry, 'id' | 'createdAt' | 'date' | 'meal'>, date: string, meal: MealType): NewEntry => ({
  date,
  meal,
  foodKey: e.foodKey,
  name: e.name,
  brand: e.brand ?? null,
  grams: e.grams,
  servingLabel: e.servingLabel,
  quantity: e.quantity,
  kcal: e.kcal,
  protein: e.protein,
  carbs: e.carbs,
  fat: e.fat,
  fiber: e.fiber ?? null,
  sugar: e.sugar ?? null,
  sodium: e.sodium ?? null,
});

/** A meal on one day: its entries, for copying (improvement 13). */
export type DayMeal = { date: string; meal: MealType; entries: LogEntry[]; kcal: number };

/**
 * The last days (newest first, before or after `exceptDate`) that have entries in `meal`, for the
 * "copy from another day" list. At most `limit` days.
 */
export async function listDayMeals(meal: MealType, exceptDate: string, limit = 14): Promise<DayMeal[]> {
  const db = await getDb();
  const days = await db.getAllAsync<{ date: string }>(
    'SELECT DISTINCT date FROM entries WHERE meal = ? AND date <> ? ORDER BY date DESC LIMIT ?',
    meal,
    exceptDate,
    limit,
  );
  const out: DayMeal[] = [];
  for (const { date } of days) {
    const rows = await db.getAllAsync<EntryRow>('SELECT * FROM entries WHERE date = ? AND meal = ? ORDER BY created_at', date, meal);
    const entries = rows.map(toEntry);
    out.push({ date, meal, entries, kcal: entries.reduce((s, e) => s + e.kcal, 0) });
  }
  return out;
}

/** Copies a meal of one day into a meal of another day (all or nothing). Returns the new ids (for undo). */
export async function copyMeal(from: { date: string; meal: MealType }, to: { date: string; meal: MealType }): Promise<number[]> {
  const ids: number[] = [];
  await runInTransaction(async (tx) => {
    const rows = await tx.getAllAsync<EntryRow>('SELECT * FROM entries WHERE date = ? AND meal = ? ORDER BY created_at', from.date, from.meal);
    for (const row of rows) ids.push(await insertEntry(tx, entryCopy(toEntry(row), to.date, to.meal)));
  });
  return ids;
}

export function updateEntry(id: number, entry: NewEntry): Promise<void> {
  return write(async (db) => {
    await db.runAsync(
      `UPDATE entries SET date = ?, meal = ?, food_key = ?, name = ?, brand = ?, grams = ?, serving_label = ?,
     quantity = ?, kcal = ?, protein = ?, carbs = ?, fat = ?, fiber = ?, sugar = ?, sodium = ? WHERE id = ?`,
      entry.date,
      entry.meal,
      entry.foodKey,
      entry.name,
      entry.brand ?? null,
      entry.grams,
      entry.servingLabel,
      entry.quantity,
      entry.kcal,
      entry.protein,
      entry.carbs,
      entry.fat,
      entry.fiber ?? null,
      entry.sugar ?? null,
      entry.sodium ?? null,
      id,
    );
  });
}

export function deleteEntry(id: number): Promise<void> {
  return write(async (db) => {
    await db.runAsync('DELETE FROM entries WHERE id = ?', id);
  });
}

export async function getEntry(id: number): Promise<LogEntry | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<EntryRow>('SELECT * FROM entries WHERE id = ?', id);
  return row ? toEntry(row) : null;
}

export async function getEntriesForDate(date: string): Promise<LogEntry[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<EntryRow>('SELECT * FROM entries WHERE date = ? ORDER BY created_at', date);
  return rows.map(toEntry);
}

export async function getEntriesInRange(from: string, to: string): Promise<LogEntry[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<EntryRow>(
    'SELECT * FROM entries WHERE date BETWEEN ? AND ? ORDER BY date, created_at',
    from,
    to,
  );
  return rows.map(toEntry);
}

export type DayTotals = MacroTotals & { date: string };

export async function getDailyTotals(from: string, to: string): Promise<DayTotals[]> {
  const db = await getDb();
  return db.getAllAsync<DayTotals>(
    `SELECT date, SUM(kcal) AS kcal, SUM(protein) AS protein, SUM(carbs) AS carbs, SUM(fat) AS fat
     FROM entries WHERE date BETWEEN ? AND ? GROUP BY date ORDER BY date`,
    from,
    to,
  );
}

/** Most recently logged distinct foods, newest first. */
export async function getRecentEntries(limit = 40): Promise<LogEntry[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<EntryRow>(
    `SELECT e.* FROM entries e
     JOIN (SELECT food_key, MAX(id) AS max_id FROM entries GROUP BY food_key) last ON last.max_id = e.id
     ORDER BY e.created_at DESC LIMIT ?`,
    limit,
  );
  return rows.map(toEntry);
}

/** How many times each food was logged (for «Las que más anotas» in the ideas). */
export async function listFoodUseCounts(): Promise<Map<string, number>> {
  const db = await getDb();
  const rows = await db.getAllAsync<{ food_key: string; n: number }>('SELECT food_key, COUNT(*) AS n FROM entries GROUP BY food_key');
  return new Map(rows.map((r) => [r.food_key, r.n]));
}

/** Days with at least one food logged, up to `until` (included), newest first. For the logging streak. */
export async function listLoggedDays(until: string): Promise<string[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<{ date: string }>(
    'SELECT DISTINCT date FROM entries WHERE date <= ? ORDER BY date DESC',
    until,
  );
  return rows.map((r) => r.date);
}

/** Count days with a diary entry in the seven local calendar days ending on today. */
export async function countCheckInLoggedDays(today: string): Promise<number> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ n: number }>(
    'SELECT COUNT(DISTINCT date) AS n FROM entries WHERE date BETWEEN ? AND ?',
    addDays(today, -6),
    today,
  );
  return row?.n ?? 0;
}

/* ---------- food cache & favorites ---------- */

export function cacheFood(item: FoodItem): Promise<void> {
  return write(async (db) => {
    await db.runAsync(
      `INSERT INTO food_cache (food_key, data, updated_at) VALUES (?, ?, ?)
     ON CONFLICT(food_key) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at`,
      item.key,
      JSON.stringify(item),
      Date.now(),
    );
  });
}

export async function getCachedFood(key: string): Promise<FoodItem | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ data: string }>('SELECT data FROM food_cache WHERE food_key = ?', key);
  if (!row) return null;
  try {
    // Downloaded data: only a well-formed food is used (a broken row must not crash the food screen).
    return sanitizeFoodItem(JSON.parse(row.data), key);
  } catch {
    return null;
  }
}

export async function listFavoriteKeys(): Promise<string[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<{ food_key: string }>('SELECT food_key FROM favorites ORDER BY created_at DESC');
  return rows.map((r) => r.food_key);
}

export async function isFavorite(key: string): Promise<boolean> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM favorites WHERE food_key = ?', key);
  return (row?.n ?? 0) > 0;
}

export async function setFavorite(item: FoodItem, favorite: boolean): Promise<void> {
  if (favorite) await cacheFood(item);
  await write(async (db) => {
    if (favorite) {
      await db.runAsync('INSERT OR REPLACE INTO favorites (food_key, created_at) VALUES (?, ?)', item.key, Date.now());
    } else {
      await db.runAsync('DELETE FROM favorites WHERE food_key = ?', item.key);
    }
  });
}

/* ---------- custom foods ---------- */

export type CustomFood = {
  id: number;
  name: string;
  brand: string | null;
  barcode: string | null;
  servingLabel: string;
  servingGrams: number;
  /** Values for one serving. */
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
};

type CustomFoodRow = {
  id: number;
  name: string;
  brand: string | null;
  barcode: string | null;
  serving_label: string;
  serving_grams: number;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
};

const toCustomFood = (r: CustomFoodRow): CustomFood => ({
  id: r.id,
  name: r.name,
  brand: r.brand,
  barcode: r.barcode,
  servingLabel: r.serving_label,
  servingGrams: r.serving_grams,
  kcal: r.kcal,
  protein: r.protein,
  carbs: r.carbs,
  fat: r.fat,
});

export async function listCustomFoods(): Promise<CustomFood[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<CustomFoodRow>('SELECT * FROM custom_foods ORDER BY name COLLATE NOCASE');
  return rows.map(toCustomFood);
}

export async function getCustomFood(id: number): Promise<CustomFood | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<CustomFoodRow>('SELECT * FROM custom_foods WHERE id = ?', id);
  return row ? toCustomFood(row) : null;
}

export async function findCustomFoodByBarcode(barcode: string): Promise<CustomFood | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<CustomFoodRow>('SELECT * FROM custom_foods WHERE barcode = ? LIMIT 1', barcode);
  return row ? toCustomFood(row) : null;
}

export function saveCustomFood(food: Omit<CustomFood, 'id'> & { id?: number }): Promise<number> {
  return write(async (db) => {
    if (food.id) {
      await db.runAsync(
        `UPDATE custom_foods SET name = ?, brand = ?, barcode = ?, serving_label = ?, serving_grams = ?,
       kcal = ?, protein = ?, carbs = ?, fat = ? WHERE id = ?`,
        food.name,
        food.brand,
        food.barcode,
        food.servingLabel,
        food.servingGrams,
        food.kcal,
        food.protein,
        food.carbs,
        food.fat,
        food.id,
      );
      return food.id;
    }
    const res = await db.runAsync(
      `INSERT INTO custom_foods (name, brand, barcode, serving_label, serving_grams, kcal, protein, carbs, fat, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      food.name,
      food.brand,
      food.barcode,
      food.servingLabel,
      food.servingGrams,
      food.kcal,
      food.protein,
      food.carbs,
      food.fat,
      Date.now(),
    );
    return res.lastInsertRowId;
  });
}

export function deleteCustomFood(id: number): Promise<void> {
  return runInTransaction(async (tx) => {
    await tx.runAsync('DELETE FROM custom_foods WHERE id = ?', id);
    await tx.runAsync('DELETE FROM favorites WHERE food_key = ?', `custom:${id}`);
    await tx.runAsync('DELETE FROM custom_portions WHERE food_key = ?', `custom:${id}`);
  });
}

/* ---------- recipes ---------- */

export type RecipeItem = MacroTotals & { foodKey: string; name: string; grams: number };

export type Recipe = {
  id: number;
  name: string;
  servings: number;
  /** Weight of the finished dish, if the user weighed it (null: sum of the raw ingredients). */
  cookedGrams: number | null;
  items: RecipeItem[];
};

type RecipeRow = { id: number; name: string; servings: number; cooked_grams: number | null };

const toRecipeItem = (i: RecipeItemRow): RecipeItem => ({
  foodKey: i.food_key,
  name: i.name,
  grams: i.grams,
  kcal: i.kcal,
  protein: i.protein,
  carbs: i.carbs,
  fat: i.fat,
});

type RecipeItemRow = MacroTotals & { recipe_id: number; food_key: string; name: string; grams: number };

export async function listRecipes(): Promise<Recipe[]> {
  const db = await getDb();
  const recipes = await db.getAllAsync<RecipeRow>(
    'SELECT id, name, servings, cooked_grams FROM recipes ORDER BY name COLLATE NOCASE',
  );
  const items = await db.getAllAsync<RecipeItemRow>('SELECT * FROM recipe_items ORDER BY id');
  // Group the ingredients once, instead of filtering all of them for every recipe.
  const byRecipe = new Map<number, RecipeItem[]>();
  for (const i of items) {
    const list = byRecipe.get(i.recipe_id);
    if (list) list.push(toRecipeItem(i));
    else byRecipe.set(i.recipe_id, [toRecipeItem(i)]);
  }
  return recipes.map((r) => ({
    id: r.id,
    name: r.name,
    servings: r.servings,
    cookedGrams: r.cooked_grams,
    items: byRecipe.get(r.id) ?? [],
  }));
}

export async function getRecipe(id: number): Promise<Recipe | null> {
  const db = await getDb();
  const r = await db.getFirstAsync<RecipeRow>('SELECT id, name, servings, cooked_grams FROM recipes WHERE id = ?', id);
  if (!r) return null;
  const items = await db.getAllAsync<RecipeItemRow>('SELECT * FROM recipe_items WHERE recipe_id = ? ORDER BY id', id);
  return { id: r.id, name: r.name, servings: r.servings, cookedGrams: r.cooked_grams, items: items.map(toRecipeItem) };
}

export async function saveRecipe(recipe: Omit<Recipe, 'id'> & { id?: number }): Promise<number> {
  let id = recipe.id ?? 0;
  await runInTransaction(async (tx) => {
    if (id) {
      await tx.runAsync(
        'UPDATE recipes SET name = ?, servings = ?, cooked_grams = ? WHERE id = ?',
        recipe.name,
        recipe.servings,
        recipe.cookedGrams,
        id,
      );
      await tx.runAsync('DELETE FROM recipe_items WHERE recipe_id = ?', id);
    } else {
      const res = await tx.runAsync(
        'INSERT INTO recipes (name, servings, cooked_grams, created_at) VALUES (?, ?, ?, ?)',
        recipe.name,
        recipe.servings,
        recipe.cookedGrams,
        Date.now(),
      );
      id = res.lastInsertRowId;
    }
    for (const i of recipe.items) {
      await tx.runAsync(
        `INSERT INTO recipe_items (recipe_id, food_key, name, grams, kcal, protein, carbs, fat)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        id,
        i.foodKey,
        i.name,
        i.grams,
        i.kcal,
        i.protein,
        i.carbs,
        i.fat,
      );
    }
  });
  return id;
}

export function deleteRecipe(id: number): Promise<void> {
  return runInTransaction(async (tx) => {
    // Explicitly: the exclusive-transaction connection on native doesn't enforce ON DELETE CASCADE
    // (foreign keys can't be switched on once its BEGIN has run).
    await tx.runAsync('DELETE FROM recipe_items WHERE recipe_id = ?', id);
    await tx.runAsync('DELETE FROM recipes WHERE id = ?', id);
    await tx.runAsync('DELETE FROM favorites WHERE food_key = ?', `recipe:${id}`);
    await tx.runAsync('DELETE FROM custom_portions WHERE food_key = ?', `recipe:${id}`);
  });
}

/* ---------- water ---------- */

export async function getWater(date: string): Promise<number> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ ml: number }>('SELECT ml FROM water WHERE date = ?', date);
  return row?.ml ?? 0;
}

export function setWater(date: string, ml: number): Promise<void> {
  return write(async (db) => {
    await db.runAsync(
      'INSERT INTO water (date, ml) VALUES (?, ?) ON CONFLICT(date) DO UPDATE SET ml = excluded.ml',
      date,
      Math.max(0, ml),
    );
  });
}

export async function getWaterRange(from: string, to: string): Promise<{ date: string; ml: number }[]> {
  const db = await getDb();
  return db.getAllAsync('SELECT date, ml FROM water WHERE date BETWEEN ? AND ? ORDER BY date', from, to);
}

/* ---------- weight ---------- */

export type WeightRow = { date: string; kg: number };

export function setWeight(date: string, kg: number): Promise<void> {
  return write(async (db) => {
    await db.runAsync(
      `INSERT INTO weights (date, kg, created_at) VALUES (?, ?, ?)
     ON CONFLICT(date) DO UPDATE SET kg = excluded.kg, created_at = excluded.created_at`,
      date,
      kg,
      Date.now(),
    );
  });
}

/**
 * Moves a weigh-in to another date (and sets its weight) in one transaction: if anything fails, the
 * weigh-in stays where it was (audit, 3 October 2026). Refuses to overwrite another day's weigh-in.
 */
export async function moveWeight(fromDate: string, toDate: string, kg: number): Promise<void> {
  await runInTransaction(async (tx) => {
    if (fromDate !== toDate) {
      const taken = await tx.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM weights WHERE date = ?', toDate);
      if ((taken?.n ?? 0) > 0) throw new Error('weight_date_taken');
      await tx.runAsync('DELETE FROM weights WHERE date = ?', fromDate);
    }
    await tx.runAsync(
      `INSERT INTO weights (date, kg, created_at) VALUES (?, ?, ?)
     ON CONFLICT(date) DO UPDATE SET kg = excluded.kg, created_at = excluded.created_at`,
      toDate,
      kg,
      Date.now(),
    );
  });
}

export function deleteWeight(date: string): Promise<void> {
  return write(async (db) => {
    await db.runAsync('DELETE FROM weights WHERE date = ?', date);
  });
}

export async function listWeights(from?: string, to?: string): Promise<WeightRow[]> {
  const db = await getDb();
  if (from && to) {
    return db.getAllAsync<WeightRow>('SELECT date, kg FROM weights WHERE date BETWEEN ? AND ? ORDER BY date', from, to);
  }
  return db.getAllAsync<WeightRow>('SELECT date, kg FROM weights ORDER BY date');
}

export async function latestWeight(): Promise<WeightRow | null> {
  const db = await getDb();
  return db.getFirstAsync<WeightRow>('SELECT date, kg FROM weights ORDER BY date DESC LIMIT 1');
}

/* ---------- saved meals (improvement 14) ---------- */

export type SavedMealItem = Omit<LogEntry, 'id' | 'createdAt' | 'date' | 'meal'>;
export type SavedMeal = { id: number; name: string; items: SavedMealItem[]; kcal: number };

type SavedMealItemRow = {
  saved_meal_id: number;
  food_key: string;
  name: string;
  brand: string | null;
  grams: number;
  serving_label: string;
  quantity: number;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number | null;
  sugar?: number | null;
  sodium?: number | null;
};

const toSavedItem = (r: SavedMealItemRow): SavedMealItem => ({
  foodKey: r.food_key,
  name: r.name,
  brand: r.brand,
  grams: r.grams,
  servingLabel: r.serving_label,
  quantity: r.quantity,
  kcal: r.kcal,
  protein: r.protein,
  carbs: r.carbs,
  fat: r.fat,
  fiber: r.fiber ?? null,
  sugar: r.sugar ?? null,
  sodium: r.sodium ?? null,
});

/** Saved meals, most recently created first, with their foods. */
export async function listSavedMeals(): Promise<SavedMeal[]> {
  const db = await getDb();
  const meals = await db.getAllAsync<{ id: number; name: string }>('SELECT id, name FROM saved_meals ORDER BY created_at DESC, id DESC');
  const items = await db.getAllAsync<SavedMealItemRow>('SELECT * FROM saved_meal_items ORDER BY id');
  return meals.map((m) => {
    const own = items.filter((i) => i.saved_meal_id === m.id).map(toSavedItem);
    return { id: m.id, name: m.name, items: own, kcal: own.reduce((s, i) => s + i.kcal, 0) };
  });
}

/** Saves foods (e.g. today's breakfast) as a meal to log again in one go. Returns its id. */
export async function saveMeal(name: string, items: SavedMealItem[]): Promise<number> {
  let id = 0;
  await runInTransaction(async (tx) => {
    const res = await tx.runAsync('INSERT INTO saved_meals (name, created_at) VALUES (?, ?)', name, Date.now());
    id = res.lastInsertRowId;
    for (const i of items) {
      await tx.runAsync(
        `INSERT INTO saved_meal_items (saved_meal_id, food_key, name, brand, grams, serving_label, quantity, kcal, protein, carbs, fat, fiber, sugar, sodium)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        id,
        i.foodKey,
        i.name,
        i.brand ?? null,
        i.grams,
        i.servingLabel,
        i.quantity,
        i.kcal,
        i.protein,
        i.carbs,
        i.fat,
        i.fiber ?? null,
        i.sugar ?? null,
        i.sodium ?? null,
      );
    }
  });
  return id;
}

export function deleteSavedMeal(id: number): Promise<void> {
  return runInTransaction(async (tx) => {
    // Explicitly, like recipes: the declared cascade is not enforced on native (src/db/integrity.ts).
    await tx.runAsync('DELETE FROM saved_meal_items WHERE saved_meal_id = ?', id);
    await tx.runAsync('DELETE FROM saved_meals WHERE id = ?', id);
  });
}

/** Logs every food of a saved meal into a day's meal (all or nothing). Returns the new ids (for undo). */
export async function logSavedMeal(id: number, date: string, meal: MealType): Promise<number[]> {
  const ids: number[] = [];
  await runInTransaction(async (tx) => {
    const rows = await tx.getAllAsync<SavedMealItemRow>('SELECT * FROM saved_meal_items WHERE saved_meal_id = ? ORDER BY id', id);
    for (const row of rows) ids.push(await insertEntry(tx, entryCopy(toSavedItem(row), date, meal)));
  });
  return ids;
}

/* ---------- day status ---------- */

/** Whether the user said this day's log is complete (null: not said). */
export async function getDayComplete(date: string): Promise<boolean | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ complete: number }>('SELECT complete FROM day_status WHERE date = ?', date);
  return row ? row.complete === 1 : null;
}

export function setDayComplete(date: string, complete: boolean): Promise<void> {
  return write(async (db) => {
    await db.runAsync(
      `INSERT INTO day_status (date, complete, updated_at) VALUES (?, ?, ?)
       ON CONFLICT(date) DO UPDATE SET complete = excluded.complete, updated_at = excluded.updated_at`,
      date,
      complete ? 1 : 0,
      Date.now(),
    );
  });
}

/** Days marked complete between two dates (inclusive). */
export async function listCompleteDays(from: string, to: string): Promise<string[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<{ date: string }>(
    'SELECT date FROM day_status WHERE complete = 1 AND date BETWEEN ? AND ? ORDER BY date',
    from,
    to,
  );
  return rows.map((r) => r.date);
}

/* ---------- body measurements (improvement 5) ---------- */

export type MeasurementRow = { date: string; kind: MeasurementKind; cm: number };

/** Saves the measurements of one day (one per kind; a new value replaces that day's old one). */
export function setMeasurements(date: string, values: Partial<Record<MeasurementKind, number>>): Promise<void> {
  return runInTransaction(async (tx) => {
    for (const [kind, cm] of Object.entries(values)) {
      if (cm === undefined) continue;
      await tx.runAsync(
        `INSERT INTO measurements (date, kind, cm, created_at) VALUES (?, ?, ?, ?)
         ON CONFLICT(date, kind) DO UPDATE SET cm = excluded.cm`,
        date,
        kind,
        cm,
        Date.now(),
      );
    }
  });
}

/** Every measurement, oldest first. */
export async function listMeasurements(): Promise<MeasurementRow[]> {
  const db = await getDb();
  return db.getAllAsync<MeasurementRow>('SELECT date, kind, cm FROM measurements ORDER BY date, kind');
}

export function deleteMeasurementsOfDay(date: string): Promise<void> {
  return write(async (db) => {
    await db.runAsync('DELETE FROM measurements WHERE date = ?', date);
  });
}

/* ---------- progress photos (rows; the files: src/lib/progressPhotos.ts) ---------- */

export type ProgressPhotoRow = { id: number; date: string; file: string };

export function insertProgressPhoto(date: string, file: string): Promise<number> {
  return write(async (db) => {
    const res = await db.runAsync('INSERT INTO progress_photos (date, file, created_at) VALUES (?, ?, ?)', date, file, Date.now());
    return res.lastInsertRowId;
  });
}

/** Progress photos, oldest first. */
export async function listProgressPhotoRows(): Promise<ProgressPhotoRow[]> {
  const db = await getDb();
  return db.getAllAsync<ProgressPhotoRow>('SELECT id, date, file FROM progress_photos ORDER BY date, id');
}

export function deleteProgressPhotoRow(id: number): Promise<void> {
  return write(async (db) => {
    await db.runAsync('DELETE FROM progress_photos WHERE id = ?', id);
  });
}

/* ---------- photos to log later (improvement 28) ---------- */

export type PendingPhotoRow = { id: number; date: string; meal: MealType; file: string };

export function insertPendingPhoto(date: string, meal: MealType, file: string): Promise<number> {
  return write(async (db) => {
    const res = await db.runAsync('INSERT INTO pending_photos (date, meal, file, created_at) VALUES (?, ?, ?, ?)', date, meal, file, Date.now());
    return res.lastInsertRowId;
  });
}

/** Photos waiting to be logged, oldest first. */
export async function listPendingPhotoRows(): Promise<PendingPhotoRow[]> {
  const db = await getDb();
  return db.getAllAsync<PendingPhotoRow>('SELECT id, date, meal, file FROM pending_photos ORDER BY created_at, id');
}

export function deletePendingPhotoRow(id: number): Promise<void> {
  return write(async (db) => {
    await db.runAsync('DELETE FROM pending_photos WHERE id = ?', id);
  });
}

/* ---------- the user's household portions (phase 6) ---------- */

export type CustomPortion = { id: number; foodKey: string; label: string; grams: number };

/** The user's own portions of a food, oldest first. */
export async function listCustomPortions(foodKey: string): Promise<CustomPortion[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<{ id: number; food_key: string; label: string; grams: number }>(
    'SELECT id, food_key, label, grams FROM custom_portions WHERE food_key = ? ORDER BY id',
    foodKey,
  );
  return rows.map((r) => ({ id: r.id, foodKey: r.food_key, label: r.label, grams: r.grams }));
}

/** Saves a portion of a food (the same name again replaces its grams). */
export function saveCustomPortion(foodKey: string, label: string, grams: number): Promise<void> {
  return write(async (db) => {
    await db.runAsync(
      `INSERT INTO custom_portions (food_key, label, grams, created_at) VALUES (?, ?, ?, ?)
       ON CONFLICT(food_key, label) DO UPDATE SET grams = excluded.grams`,
      foodKey,
      label,
      grams,
      Date.now(),
    );
  });
}

export function deleteCustomPortion(id: number): Promise<void> {
  return write(async (db) => {
    await db.runAsync('DELETE FROM custom_portions WHERE id = ?', id);
  });
}

/* ---------- intermittent fasts (improvement 11) ---------- */

type FastRow = { id: number; started_at: number; ended_at: number | null; target_hours: number };
const toFast = (r: FastRow): Fast => ({ id: r.id, startedAt: r.started_at, endedAt: r.ended_at, targetHours: r.target_hours });

/** The fast running now, if any. */
export async function getActiveFast(): Promise<Fast | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<FastRow>(
    'SELECT id, started_at, ended_at, target_hours FROM fasts WHERE ended_at IS NULL ORDER BY started_at DESC LIMIT 1',
  );
  return row ? toFast(row) : null;
}

/** The latest fasts (finished or not), newest first. */
export async function listFasts(limit = 7): Promise<Fast[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<FastRow>(
    'SELECT id, started_at, ended_at, target_hours FROM fasts ORDER BY started_at DESC, id DESC LIMIT ?',
    limit,
  );
  return rows.map(toFast);
}

/** Starts a fast. One at a time: a fast still running is ended at the new start. */
export async function startFast(targetHours: number, startedAt: number): Promise<number> {
  let id = 0;
  await runInTransaction(async (tx) => {
    await tx.runAsync('UPDATE fasts SET ended_at = MAX(started_at, ?) WHERE ended_at IS NULL', startedAt);
    const res = await tx.runAsync(
      'INSERT INTO fasts (started_at, ended_at, target_hours, created_at) VALUES (?, NULL, ?, ?)',
      startedAt,
      targetHours,
      Date.now(),
    );
    id = res.lastInsertRowId;
  });
  return id;
}

export function endFast(id: number, endedAt: number): Promise<void> {
  return write(async (db) => {
    await db.runAsync('UPDATE fasts SET ended_at = MAX(started_at, ?) WHERE id = ? AND ended_at IS NULL', endedAt, id);
  });
}

/** Moves the start of the running fast ("I started earlier"). */
export function setFastStart(id: number, startedAt: number): Promise<void> {
  return write(async (db) => {
    await db.runAsync('UPDATE fasts SET started_at = ? WHERE id = ? AND ended_at IS NULL', startedAt, id);
  });
}

/** When the fast before the running one ended (a new start can't go earlier than that). */
export async function previousFastEnd(beforeStart: number): Promise<number | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ ended_at: number }>(
    'SELECT ended_at FROM fasts WHERE ended_at IS NOT NULL AND ended_at <= ? ORDER BY ended_at DESC LIMIT 1',
    beforeStart,
  );
  return row?.ended_at ?? null;
}

export function deleteFast(id: number): Promise<void> {
  return write(async (db) => {
    await db.runAsync('DELETE FROM fasts WHERE id = ?', id);
  });
}

/* ---------- exercise sets (registro de series, table workout_sets) ---------- */

/** Where a set was logged: free training, a guide round or a plan. */
export type WorkoutSource = 'free' | 'guide' | 'plan';

export type WorkoutSet = {
  id: number;
  /** Active app identity that logged the set; null only for preserved rows from before schema 11. */
  ownerAppUserId: string | null;
  /** 'YYYY-MM-DD', local. */
  date: string;
  /** Id of the exercise, e.g. 'squat'. */
  exercise: string;
  setNo: number;
  /** null = no weight (bodyweight). */
  kg: number | null;
  /** null when the set is timed. */
  reps: number | null;
  /** null when the set counts repetitions. */
  seconds: number | null;
  source: WorkoutSource;
  createdAt: number;
};

export type NewWorkoutSet = Omit<WorkoutSet, 'id' | 'createdAt' | 'ownerAppUserId'>;

type WorkoutSetRow = {
  id: number;
  owner_app_user_id: string | null;
  date: string;
  exercise: string;
  set_no: number;
  kg: number | null;
  reps: number | null;
  seconds: number | null;
  source: WorkoutSource;
  created_at: number;
};

const toWorkoutSet = (r: WorkoutSetRow): WorkoutSet => ({
  id: r.id,
  ownerAppUserId: r.owner_app_user_id,
  date: r.date,
  exercise: r.exercise,
  setNo: r.set_no,
  kg: r.kg,
  reps: r.reps,
  seconds: r.seconds,
  source: r.source,
  createdAt: r.created_at,
});

const WORKOUT_SET_COLUMNS = 'id, owner_app_user_id, date, exercise, set_no, kg, reps, seconds, source, created_at';

/**
 * Resolve at the operation boundary so an account switch cannot reuse the previous account's scope.
 * Account state only calls the repo's kv functions when these operations run; it does not read them
 * during module initialisation, so the live ES-module bindings keep this dependency safe.
 */
async function requireWorkoutOwner(expectedOwner?: string): Promise<string> {
  if (isAccountTransitioning()) throw new Error('workout_owner_transition');
  const version = getAccountTransitionVersion();
  const owner = await getWorkoutJournalOwner();
  if (isAccountTransitioning() || getAccountTransitionVersion() !== version) throw new Error('workout_owner_transition');
  if (!owner || !APP_USER_ID_RE.test(owner)) throw new Error('workout_owner_unavailable');
  if (expectedOwner !== undefined && owner !== expectedOwner) throw new Error('workout_owner_changed');
  return owner;
}

export function addWorkoutSet(s: NewWorkoutSet, expectedOwner?: string): Promise<number> {
  const version = getAccountTransitionVersion();
  return requireWorkoutOwner(expectedOwner).then((owner) => write(async (db) => {
    if (isAccountTransitioning() || getAccountTransitionVersion() !== version) throw new Error('workout_owner_transition');
    const res = await db.runAsync(
      'INSERT INTO workout_sets (owner_app_user_id, date, exercise, set_no, kg, reps, seconds, source, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      owner,
      s.date,
      s.exercise,
      s.setNo,
      s.kg,
      s.reps,
      s.seconds,
      s.source,
      Date.now(),
    );
    return res.lastInsertRowId;
  }));
}

/** Changes the given fields of a set; the others, and its creation time, stay as they are. */
export function updateWorkoutSet(id: number, patch: Partial<NewWorkoutSet>, expectedOwner?: string): Promise<void> {
  const columns: Record<keyof NewWorkoutSet, string> = {
    date: 'date',
    exercise: 'exercise',
    setNo: 'set_no',
    kg: 'kg',
    reps: 'reps',
    seconds: 'seconds',
    source: 'source',
  };
  const keys = (Object.keys(columns) as (keyof NewWorkoutSet)[]).filter((k) => patch[k] !== undefined);
  if (keys.length === 0) return Promise.resolve();
  return requireWorkoutOwner(expectedOwner).then((owner) => write(async (db) => {
    const result = await db.runAsync(
      `UPDATE workout_sets SET ${keys.map((k) => `${columns[k]} = ?`).join(', ')} WHERE id = ? AND owner_app_user_id = ?`,
      ...keys.map((k) => patch[k] as string | number | null),
      id,
      owner,
    );
    if (result.changes !== 1) throw new Error('workout_set_not_owned');
  }));
}

export function deleteWorkoutSet(id: number, expectedOwner?: string): Promise<void> {
  return requireWorkoutOwner(expectedOwner).then((owner) => write(async (db) => {
    const result = await db.runAsync('DELETE FROM workout_sets WHERE id = ? AND owner_app_user_id = ?', id, owner);
    if (result.changes !== 1) throw new Error('workout_set_not_owned');
  }));
}

/** Every set of an exercise, oldest first (by date, then set number). */
export async function listWorkoutSets(exercise: string): Promise<WorkoutSet[]> {
  const owner = await requireWorkoutOwner();
  const db = await getDb();
  const rows = await db.getAllAsync<WorkoutSetRow>(
    `SELECT ${WORKOUT_SET_COLUMNS} FROM workout_sets WHERE owner_app_user_id = ? AND exercise = ? ORDER BY date, set_no, id`,
    owner,
    exercise,
  );
  return rows.map(toWorkoutSet);
}

/** The sets logged on one day, grouped by exercise and in set order. */
export async function listWorkoutSetsForDate(date: string): Promise<WorkoutSet[]> {
  const owner = await requireWorkoutOwner();
  const db = await getDb();
  const rows = await db.getAllAsync<WorkoutSetRow>(
    `SELECT ${WORKOUT_SET_COLUMNS} FROM workout_sets WHERE owner_app_user_id = ? AND date = ? ORDER BY exercise, set_no, id`,
    owner,
    date,
  );
  return rows.map(toWorkoutSet);
}


/* ---------- sets from before (no owner, or another id of this phone) ---------- */

/**
 * Sets with no profile: saved before profiles existed (schema 11), or brought in by a device backup (a restore always
 * inserts sets unowned, src/lib/backup.ts). Reading them needs no verified profile: they belong to none.
 */
export async function listUnownedWorkoutSets(): Promise<WorkoutSet[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<WorkoutSetRow>(
    `SELECT ${WORKOUT_SET_COLUMNS} FROM workout_sets WHERE owner_app_user_id IS NULL ORDER BY date, exercise, set_no, id`,
  );
  return rows.map(toWorkoutSet);
}

/**
 * «Series de antes en este teléfono»: every set this phone holds that is not owned by `owner` (the active profile):
 * the unowned ones and the ones saved under any other id this phone had (another account, an earlier identity after a
 * reinstall or a relink). With no owner (`null`) that is every set. Shown read-only; nothing here changes a row: they
 * only move to a profile when the person holding the phone adds them explicitly (`adoptUnownedWorkoutSets`).
 */
export async function listWorkoutSetsNotOwnedBy(owner: string | null): Promise<WorkoutSet[]> {
  const db = await getDb();
  const rows = owner === null
    ? await db.getAllAsync<WorkoutSetRow>(`SELECT ${WORKOUT_SET_COLUMNS} FROM workout_sets ORDER BY date, exercise, set_no, id`)
    : await db.getAllAsync<WorkoutSetRow>(
      `SELECT ${WORKOUT_SET_COLUMNS} FROM workout_sets WHERE owner_app_user_id IS NULL OR owner_app_user_id <> ? ORDER BY date, exercise, set_no, id`,
      owner,
    );
  return rows.map(toWorkoutSet);
}

/** Every set of the verified profile `expectedOwner`, in ONE query, oldest first (by date, exercise, set number). */
export async function listOwnWorkoutSets(expectedOwner?: string): Promise<WorkoutSet[]> {
  const owner = await requireWorkoutOwner(expectedOwner);
  const db = await getDb();
  const rows = await db.getAllAsync<WorkoutSetRow>(
    `SELECT ${WORKOUT_SET_COLUMNS} FROM workout_sets WHERE owner_app_user_id = ? ORDER BY date, exercise, set_no, id`,
    owner,
  );
  return rows.map(toWorkoutSet);
}

/** SQLite limits the parameters of one statement; long id lists go in pieces. */
const ID_CHUNK = 500;
function idChunks(ids: readonly number[]): number[][] {
  const out: number[][] = [];
  for (let i = 0; i < ids.length; i += ID_CHUNK) out.push(ids.slice(i, i + ID_CHUNK));
  return out;
}

async function readAdoptions(db: SQLiteDatabase): Promise<WorkoutSetAdoptions> {
  const row = await db.getFirstAsync<{ value: string }>('SELECT value FROM kv WHERE key = ?', WORKOUT_SET_ADOPTIONS_KV);
  if (!row) return { batches: [] };
  try {
    return sanitizeWorkoutSetAdoptions(JSON.parse(row.value)) ?? { batches: [] };
  } catch {
    return { batches: [] };
  }
}

async function writeAdoptions(db: SQLiteDatabase, adoptions: WorkoutSetAdoptions): Promise<void> {
  if (adoptions.batches.length === 0) await db.runAsync('DELETE FROM kv WHERE key = ?', WORKOUT_SET_ADOPTIONS_KV);
  else await db.runAsync(KV_UPSERT, WORKOUT_SET_ADOPTIONS_KV, JSON.stringify(adoptions));
}

/**
 * «Añadirlas a mi perfil»: the person holding the phone said these sets are theirs. Moves exactly the given rows that
 * are not already the verified profile `expectedOwner`'s (unowned, or under another id of this phone) to it, in one
 * transaction, and records which ids changed and what owner each had, for «Deshacer». Returns those ids; none when
 * there was nothing left to add (then the record is left as it was). Refuses during an account change.
 */
export async function adoptUnownedWorkoutSets(ids: readonly number[], expectedOwner: string): Promise<number[]> {
  const version = getAccountTransitionVersion();
  const owner = await requireWorkoutOwner(expectedOwner);
  const wanted = [...new Set(ids)].filter((id) => Number.isSafeInteger(id) && id > 0);
  if (wanted.length === 0) return [];
  let adopted: number[] = [];
  await runInTransaction(async (tx) => {
    if (isAccountTransitioning() || getAccountTransitionVersion() !== version) throw new Error('workout_owner_transition');
    const changed: number[] = [];
    const previous: Record<string, string> = {};
    for (const chunk of idChunks(wanted)) {
      const marks = chunk.map(() => '?').join(', ');
      const rows = await tx.getAllAsync<{ id: number; owner: string | null }>(
        `SELECT id, owner_app_user_id AS owner FROM workout_sets
          WHERE (owner_app_user_id IS NULL OR owner_app_user_id <> ?) AND id IN (${marks})`,
        owner,
        ...chunk,
      );
      if (rows.length === 0) continue;
      const found = rows.map((r) => r.id);
      const result = await tx.runAsync(
        `UPDATE workout_sets SET owner_app_user_id = ?
          WHERE (owner_app_user_id IS NULL OR owner_app_user_id <> ?) AND id IN (${found.map(() => '?').join(', ')})`,
        owner,
        owner,
        ...found,
      );
      if (result.changes !== found.length) throw new Error('workout_adoption_conflict');
      for (const r of rows) if (r.owner !== null) previous[String(r.id)] = r.owner;
      changed.push(...found);
    }
    if (changed.length === 0) return;
    const record = await readAdoptions(tx);
    const batch: WorkoutSetAdoptionBatch = { owner, ids: changed.sort((a, b) => a - b), at: Date.now() };
    if (Object.keys(previous).length > 0) batch.previous = previous;
    record.batches.push(batch);
    // The record holds at most MAX_ADOPTION_BATCHES: the oldest go first (their sets simply stay with the profile).
    // Past the limit the whole record would be read as malformed, and every «Deshacer» lost.
    while (record.batches.length > MAX_ADOPTION_BATCHES) record.batches.shift();
    await writeAdoptions(tx, record);
    adopted = changed;
  });
  return adopted;
}

/**
 * Undoes the latest adoption of the verified profile `expectedOwner`: exactly the recorded ids go back to the owner each
 * had before (none, or the other id recorded in `previous`), and only those that still belong to that profile. Returns
 * how many sets went back (0 when there is nothing to undo).
 */
export async function undoWorkoutSetAdoption(expectedOwner: string): Promise<number> {
  const version = getAccountTransitionVersion();
  const owner = await requireWorkoutOwner(expectedOwner);
  let restored = 0;
  await runInTransaction(async (tx) => {
    if (isAccountTransitioning() || getAccountTransitionVersion() !== version) throw new Error('workout_owner_transition');
    const record = await readAdoptions(tx);
    let index = -1;
    for (let i = record.batches.length - 1; i >= 0; i--) {
      if (record.batches[i]?.owner === owner) { index = i; break; }
    }
    const [batch] = index < 0 ? [] : record.batches.splice(index, 1);
    if (!batch) return;
    // Grouped by the owner each row had before: null (unowned) or another id.
    const groups = new Map<string | null, number[]>();
    for (const id of batch.ids) {
      const before = batch.previous?.[String(id)] ?? null;
      groups.set(before, [...(groups.get(before) ?? []), id]);
    }
    let changes = 0;
    for (const [before, groupIds] of groups) {
      for (const chunk of idChunks(groupIds)) {
        const result = await tx.runAsync(
          `UPDATE workout_sets SET owner_app_user_id = ? WHERE owner_app_user_id = ? AND id IN (${chunk.map(() => '?').join(', ')})`,
          before,
          owner,
          ...chunk,
        );
        changes += result.changes;
      }
    }
    await writeAdoptions(tx, record);
    restored = changes;
  });
  return restored;
}

