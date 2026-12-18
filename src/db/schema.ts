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
  // 3 (phase 6): saved meals (improvement 14), logged whole in one go, and whether the user says a
  // day's log is complete (used by the weekly summary; no automatic adjustments).
  `
  CREATE TABLE IF NOT EXISTS saved_meals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS saved_meal_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    saved_meal_id INTEGER NOT NULL REFERENCES saved_meals(id) ON DELETE CASCADE,
    food_key TEXT NOT NULL,
    name TEXT NOT NULL,
    brand TEXT,
    grams REAL NOT NULL,
    serving_label TEXT NOT NULL,
    quantity REAL NOT NULL,
    kcal REAL NOT NULL,
    protein REAL NOT NULL,
    carbs REAL NOT NULL,
    fat REAL NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_saved_meal_items ON saved_meal_items(saved_meal_id);

  CREATE TABLE IF NOT EXISTS day_status (
    date TEXT PRIMARY KEY NOT NULL,
    complete INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  );
  `,
  // 4 (phase 6, Avanzado): body measurements in cm (improvement 5), one per kind and day, and progress
  // photos. The photos' files stay on the phone (src/lib/progressPhotos.ts); neither the files nor
  // their rows travel in backups.
  `
  CREATE TABLE IF NOT EXISTS measurements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    kind TEXT NOT NULL,
    cm REAL NOT NULL,
    created_at INTEGER NOT NULL,
    UNIQUE (date, kind)
  );

  CREATE TABLE IF NOT EXISTS progress_photos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    file TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );
  `,
  // 5 (phase 6): household portions the user defines for a food ("1 cucharón de mi casa" = 140 g).
  `
  CREATE TABLE IF NOT EXISTS custom_portions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    food_key TEXT NOT NULL,
    label TEXT NOT NULL,
    grams REAL NOT NULL,
    created_at INTEGER NOT NULL,
    UNIQUE (food_key, label)
  );
  CREATE INDEX IF NOT EXISTS idx_custom_portions_food ON custom_portions(food_key);
  `,
  // 6 (new design): fiber, sugars and sodium of what was eaten, when the food has them (improvement
  // 31), and photos taken to log later (improvement 28; like progress photos, they stay on the phone
  // and are not in backups).
  `
  ALTER TABLE entries ADD COLUMN fiber REAL;
  ALTER TABLE entries ADD COLUMN sugar REAL;
  ALTER TABLE entries ADD COLUMN sodium REAL;
  ALTER TABLE saved_meal_items ADD COLUMN fiber REAL;
  ALTER TABLE saved_meal_items ADD COLUMN sugar REAL;
  ALTER TABLE saved_meal_items ADD COLUMN sodium REAL;
  CREATE TABLE IF NOT EXISTS pending_photos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    meal TEXT NOT NULL,
    file TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );
  `,
  // 7 (Hoy avanzado): intermittent fasts (improvement 11). Times in ms; a running fast has no end yet.
  // They travel in backups.
  `
  CREATE TABLE IF NOT EXISTS fasts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    started_at INTEGER NOT NULL,
    ended_at INTEGER,
    target_hours REAL NOT NULL,
    created_at INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_fasts_started ON fasts(started_at);
  `,
  // 8 (Retos y planes, phase A): purchased services (a guide round or a plan, proposal v2 section 5),
  // what the person marked in them (meals, sets, days) and the queue of those marks as events, each
  // with its own id, account and epoch (section 7). They stay on the phone and are not in backups: in
  // phase B the server keeps them. A meal's mark lists the diary entries «Lo comí» wrote, for undo.
  `
  CREATE TABLE IF NOT EXISTS plan_services (
    id TEXT PRIMARY KEY NOT NULL,
    product TEXT NOT NULL,
    state TEXT NOT NULL,
    template TEXT,
    start_date TEXT,
    example INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS plan_marks (
    service_id TEXT NOT NULL,
    target TEXT NOT NULL,
    done INTEGER NOT NULL,
    event_id TEXT NOT NULL,
    entries TEXT,
    updated_at INTEGER NOT NULL,
    PRIMARY KEY (service_id, target)
  );
  CREATE TABLE IF NOT EXISTS plan_events (
    id TEXT PRIMARY KEY NOT NULL,
    service_id TEXT NOT NULL,
    target TEXT NOT NULL,
    done INTEGER NOT NULL,
    account TEXT,
    epoch INTEGER NOT NULL,
    created_at INTEGER NOT NULL,
    confirmed_at INTEGER
  );
  CREATE INDEX IF NOT EXISTS idx_plan_events_queue ON plan_events(confirmed_at, created_at);
  `,
  // 9 (Retos y planes, phase B, docs/FASE_B.md): what the server says about each bought service — its last
  // day, epoch, «valid until» with the server time and signature, round and pause — and whose account it is.
  // The example of phase A keeps these empty.
  `
  ALTER TABLE plan_services ADD COLUMN end_date TEXT;
  ALTER TABLE plan_services ADD COLUMN epoch INTEGER NOT NULL DEFAULT 0;
  ALTER TABLE plan_services ADD COLUMN valid_until INTEGER;
  ALTER TABLE plan_services ADD COLUMN server_time INTEGER;
  ALTER TABLE plan_services ADD COLUMN signature TEXT;
  ALTER TABLE plan_services ADD COLUMN round INTEGER NOT NULL DEFAULT 1;
  ALTER TABLE plan_services ADD COLUMN paused_at INTEGER;
  ALTER TABLE plan_services ADD COLUMN pauses_used INTEGER NOT NULL DEFAULT 0;
  ALTER TABLE plan_services ADD COLUMN account TEXT;
  `,
  // 10 (registro de series de ejercicio): one row per set of an exercise, with the weight (kg, null for
  // bodyweight) and the reps or the seconds. «La vez pasada» and the records are read from here. Travels
  // in backups from this version on (BACKUP_TABLES_SINCE).
  `
  CREATE TABLE IF NOT EXISTS workout_sets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,            -- 'YYYY-MM-DD' local
    exercise TEXT NOT NULL,        -- id del ejercicio (p. ej. 'squat')
    set_no INTEGER NOT NULL,       -- 1, 2, 3…
    kg REAL,                       -- null = sin peso (peso corporal)
    reps INTEGER,                  -- null si es por tiempo
    seconds INTEGER,               -- null si es por repeticiones
    source TEXT NOT NULL,          -- 'free' | 'guide' | 'plan'
    created_at INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_workout_sets_ex ON workout_sets(exercise, date);
  `,
  // 11 (series by active app profile): old rows deliberately stay unowned. They remain in the database
  // and in backups, but are never silently attributed to whichever account happens to be active later.
  `
  ALTER TABLE workout_sets ADD COLUMN owner_app_user_id TEXT;
  CREATE INDEX IF NOT EXISTS idx_workout_sets_owner_ex
    ON workout_sets(owner_app_user_id, exercise, date);
  `,
  // 12 (rendimiento, 18-dic): only indexes, no data changes. «Hoy» reads the sets of one owner and day, and the
  // one-year trim of the diary searches workout_sets by date (MAX(date) and date < ?). Without these, both read
  // the whole table. The other diary tables already have date as their key or an index.
  `
  CREATE INDEX IF NOT EXISTS idx_workout_sets_owner_date ON workout_sets(owner_app_user_id, date);
  CREATE INDEX IF NOT EXISTS idx_workout_sets_date ON workout_sets(date);
  `,
];

export const SCHEMA_VERSION = MIGRATIONS.length;
