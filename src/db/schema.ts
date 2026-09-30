/**
 * All user data lives in this on-device SQLite database. Migrations run in order and
 * `PRAGMA user_version` records the last one applied — append new migrations, never edit old ones.
 * Kept apart from index.ts (no native imports) so tests can build the same schema on real SQLite.
 */
export const MIGRATIONS: string[] = [
  `
  CREATE TABLE IF NOT EXISTS kv (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL);

  CREATE TABLE IF NOT EXISTS entries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    meal TEXT NOT NULL,
    food_key TEXT NOT NULL,
    name TEXT NOT NULL,
    brand TEXT,
    grams REAL NOT NULL,
    serving_label TEXT NOT NULL,
    quantity REAL NOT NULL,
    kcal REAL NOT NULL,
    protein REAL NOT NULL,
    carbs REAL NOT NULL,
    fat REAL NOT NULL,
    created_at INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_entries_date ON entries(date);
  CREATE INDEX IF NOT EXISTS idx_entries_food ON entries(food_key, created_at);

  CREATE TABLE IF NOT EXISTS custom_foods (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    brand TEXT,
    barcode TEXT,
    serving_label TEXT NOT NULL,
    serving_grams REAL NOT NULL,
    kcal REAL NOT NULL,
    protein REAL NOT NULL,
    carbs REAL NOT NULL,
    fat REAL NOT NULL,
    created_at INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_custom_barcode ON custom_foods(barcode);

  CREATE TABLE IF NOT EXISTS recipes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    servings REAL NOT NULL,
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS recipe_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    recipe_id INTEGER NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
    food_key TEXT NOT NULL,
    name TEXT NOT NULL,
    grams REAL NOT NULL,
    kcal REAL NOT NULL,
    protein REAL NOT NULL,
    carbs REAL NOT NULL,
    fat REAL NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_recipe_items ON recipe_items(recipe_id);

  CREATE TABLE IF NOT EXISTS favorites (food_key TEXT PRIMARY KEY NOT NULL, created_at INTEGER NOT NULL);

  CREATE TABLE IF NOT EXISTS food_cache (food_key TEXT PRIMARY KEY NOT NULL, data TEXT NOT NULL, updated_at INTEGER NOT NULL);

  CREATE TABLE IF NOT EXISTS water (date TEXT PRIMARY KEY NOT NULL, ml REAL NOT NULL);

  CREATE TABLE IF NOT EXISTS weights (date TEXT PRIMARY KEY NOT NULL, kg REAL NOT NULL, created_at INTEGER NOT NULL);
  `,
  // 2: optional final cooked weight of a recipe (nutrition per 100 g of the dish as eaten).
  `
  ALTER TABLE recipes ADD COLUMN cooked_grams REAL;
  `,
];

export const SCHEMA_VERSION = MIGRATIONS.length;
