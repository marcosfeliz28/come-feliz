/**
 * References between the phone's tables, and how each one is kept whole (no native imports: the same
 * SQL is used by src/db/index.ts at start, by the diagnostics screen and by the tests on real SQLite).
 *
 *   recipe_items.recipe_id → recipes.id   Declared FOREIGN KEY ... ON DELETE CASCADE, but NOT relied on:
 *                                         on native, writes run on expo-sqlite's exclusive-transaction
 *                                         connection, where `PRAGMA foreign_keys` can't be switched on
 *                                         (its BEGIN runs first). deleteRecipe deletes them explicitly,
 *                                         backups with orphans are refused, and the start cleans them.
 *   favorites.food_key "custom:N"         Text reference to custom_foods.id. deleteCustomFood deletes it;
 *   favorites.food_key "recipe:N"         to recipes.id: deleteRecipe deletes it. The start cleans both.
 *   saved_meal_items.saved_meal_id → saved_meals.id
 *                                         Same as recipe ingredients: declared cascade not relied on;
 *                                         deleteSavedMeal deletes the items explicitly, backups with
 *                                         orphans are refused, and the start cleans them.
 *   custom_portions.food_key "custom:N" / "recipe:N"
 *                                         The user's own portions of their own foods and recipes:
 *                                         deleted with them; the start cleans them. Portions of
 *                                         built-in foods (local:, generic:, off:…) stay.
 *   kv "recipeDraft:N"                    Unsaved edit of recipe N. Deleting the recipe discards it; the
 *                                         start cleans drafts of recipes that no longer exist.
 *   entries.food_key, recipe_items.food_key
 *                                         Kept on purpose when the food is deleted: entries and
 *                                         ingredients store their own nutrients (a snapshot), so the
 *                                         diary and the recipes don't change; the food screen says the
 *                                         food is no longer available.
 *   food_cache.food_key                   A cache of downloaded foods, not a reference: nothing to clean.
 */
export type OrphanCheck = { what: string; count: string; clean: string };

export const ORPHAN_CHECKS: readonly OrphanCheck[] = [
  {
    what: 'recipe_items',
    count: 'SELECT COUNT(*) AS n FROM recipe_items WHERE recipe_id NOT IN (SELECT id FROM recipes)',
    clean: 'DELETE FROM recipe_items WHERE recipe_id NOT IN (SELECT id FROM recipes)',
  },
  {
    what: 'saved_meal_items',
    count: 'SELECT COUNT(*) AS n FROM saved_meal_items WHERE saved_meal_id NOT IN (SELECT id FROM saved_meals)',
    clean: 'DELETE FROM saved_meal_items WHERE saved_meal_id NOT IN (SELECT id FROM saved_meals)',
  },
  {
    what: 'favorites_custom',
    count: `SELECT COUNT(*) AS n FROM favorites WHERE food_key LIKE 'custom:%'
              AND CAST(substr(food_key, 8) AS INTEGER) NOT IN (SELECT id FROM custom_foods)`,
    clean: `DELETE FROM favorites WHERE food_key LIKE 'custom:%'
              AND CAST(substr(food_key, 8) AS INTEGER) NOT IN (SELECT id FROM custom_foods)`,
  },
  {
    what: 'favorites_recipe',
    count: `SELECT COUNT(*) AS n FROM favorites WHERE food_key LIKE 'recipe:%'
              AND CAST(substr(food_key, 8) AS INTEGER) NOT IN (SELECT id FROM recipes)`,
    clean: `DELETE FROM favorites WHERE food_key LIKE 'recipe:%'
              AND CAST(substr(food_key, 8) AS INTEGER) NOT IN (SELECT id FROM recipes)`,
  },
  {
    what: 'portions_custom',
    count: `SELECT COUNT(*) AS n FROM custom_portions WHERE food_key LIKE 'custom:%'
              AND CAST(substr(food_key, 8) AS INTEGER) NOT IN (SELECT id FROM custom_foods)`,
    clean: `DELETE FROM custom_portions WHERE food_key LIKE 'custom:%'
              AND CAST(substr(food_key, 8) AS INTEGER) NOT IN (SELECT id FROM custom_foods)`,
  },
  {
    what: 'portions_recipe',
    count: `SELECT COUNT(*) AS n FROM custom_portions WHERE food_key LIKE 'recipe:%'
              AND CAST(substr(food_key, 8) AS INTEGER) NOT IN (SELECT id FROM recipes)`,
    clean: `DELETE FROM custom_portions WHERE food_key LIKE 'recipe:%'
              AND CAST(substr(food_key, 8) AS INTEGER) NOT IN (SELECT id FROM recipes)`,
  },
  {
    what: 'recipe_drafts',
    count: `SELECT COUNT(*) AS n FROM kv WHERE key LIKE 'recipeDraft:%' AND key <> 'recipeDraft:new'
              AND CAST(substr(key, 13) AS INTEGER) NOT IN (SELECT id FROM recipes)`,
    clean: `DELETE FROM kv WHERE key LIKE 'recipeDraft:%' AND key <> 'recipeDraft:new'
              AND CAST(substr(key, 13) AS INTEGER) NOT IN (SELECT id FROM recipes)`,
  },
];

/** All orphan clean-ups, as one script (run once at start, after the migrations). */
export const ORPHAN_CLEANUP_SQL = ORPHAN_CHECKS.map((c) => `${c.clean};`).join('\n');
