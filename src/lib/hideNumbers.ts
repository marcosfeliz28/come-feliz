/**
 * «Ocultar calorías y números» (setting `hideNumbers`): the energy and macronutrient figures that are
 * left out wherever the app only shows them (Hoy, Progreso, food lists, meals, comparisons). Screens
 * where the person types numbers themselves (goals, own foods) keep them.
 */
export const HIDDEN_NUTRIENT_KEYS = ['kcal', 'protein', 'carbs', 'fat'] as const;

/** Whether a nutrient row (`kcal`, `protein`, `carbs`, `fat`, `fiber`...) is left out when numbers are hidden. */
export function isHiddenNutrient(key: string, hideNumbers: boolean): boolean {
  return hideNumbers && (HIDDEN_NUTRIENT_KEYS as readonly string[]).includes(key);
}

/** Rows of a comparison table that stay visible. */
export function visibleNutrientRows<T extends { key: string }>(rows: readonly T[], hideNumbers: boolean): T[] {
  return rows.filter((r) => !isHiddenNutrient(r.key, hideNumbers));
}
