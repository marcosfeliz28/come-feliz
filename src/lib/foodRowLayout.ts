/**
 * Food list rows (search, recent, favorites): [art | name + details | kcal › ]. With enlarged text on a narrow window the
 * calories column takes so much room that the name is left one word per line and cut off («Arroz / blanco / (con …», audit of
 * 29 Nov 2026, 320 dp, «Muy grande»). From that point the calories go under the details, and the name gets the whole column.
 * Pure so it can be tested without rendering.
 */

/** Windows narrower than this (dp) cannot hold the calories beside the name with enlarged text. */
export const FOOD_ROW_NARROW_WIDTH = 400;
/** Text scale (the app's size times the phone's) above which the calories no longer fit beside the name. */
export const FOOD_ROW_STACK_SCALE = 1.15;

/** True when the calories of a food row must go under its name instead of beside it. */
export function shouldStackFoodKcal(width: number, textScale: number): boolean {
  const w = Number.isFinite(width) ? width : Infinity;
  const k = Number.isFinite(textScale) ? textScale : 1;
  return w < FOOD_ROW_NARROW_WIDTH && k > FOOD_ROW_STACK_SCALE;
}
