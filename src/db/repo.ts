import type { FoodItem, LogEntry, MacroTotals, MealType } from '../lib/types';
import { sanitizeFoodItem } from '../lib/validate';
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
  createdAt: r.created_at,
});

export type NewEntry = Omit<LogEntry, 'id' | 'createdAt'>;

async function insertEntry(db: SQLiteDatabase, entry: NewEntry): Promise<number> {
  const res = await db.runAsync(
    `INSERT INTO entries (date, meal, food_key, name, brand, grams, serving_label, quantity, kcal, protein, carbs, fat, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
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
    Date.now(),
  );
  return res.lastInsertRowId;
}

export function addEntry(entry: NewEntry): Promise<number> {
  return write((db) => insertEntry(db, entry));
}

/** Adds several entries at once (all or nothing). */
export function addEntries(entries: NewEntry[]): Promise<void> {
  return runInTransaction(async (tx) => {
    for (const e of entries) await insertEntry(tx, e);
  });
}

export function updateEntry(id: number, entry: NewEntry): Promise<void> {
  return write(async (db) => {
    await db.runAsync(
      `UPDATE entries SET date = ?, meal = ?, food_key = ?, name = ?, brand = ?, grams = ?, serving_label = ?,
     quantity = ?, kcal = ?, protein = ?, carbs = ?, fat = ? WHERE id = ?`,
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

/** Days with at least one food logged, up to `until` (included), newest first. For the logging streak. */
export async function listLoggedDays(until: string): Promise<string[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<{ date: string }>(
    'SELECT DISTINCT date FROM entries WHERE date <= ? ORDER BY date DESC',
    until,
  );
  return rows.map((r) => r.date);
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
