import type { MacroKey, Nutrients } from './types';

/*
 * «Comparar dos alimentos» (improvement 3 of the 20 for calories and macros): two foods side by side,
 * per 100 g (the only fair comparison: portions differ) and per the first portion of each. The screen
 * says which has more or less of each thing, as a fact, never as «better» or «worse».
 */

export const COMPARE_ROWS = ['kcal', 'protein', 'carbs', 'fat', 'fiber', 'sugar', 'sodium'] as const;
export type CompareRow = (typeof COMPARE_ROWS)[number];

export type CompareCell = { a: number | null; b: number | null; /** Which one has more (null: equal, or a value is missing). */ more: 'a' | 'b' | null };

/** Differences smaller than this share of the bigger value are called equal (rounding of the sources). */
const SAME_SHARE = 0.05;

function cell(a: number | null | undefined, b: number | null | undefined): CompareCell {
  const x = typeof a === 'number' && Number.isFinite(a) ? a : null;
  const y = typeof b === 'number' && Number.isFinite(b) ? b : null;
  if (x === null || y === null) return { a: x, b: y, more: null };
  const big = Math.max(Math.abs(x), Math.abs(y));
  if (big === 0 || Math.abs(x - y) <= big * SAME_SHARE) return { a: x, b: y, more: null };
  return { a: x, b: y, more: x > y ? 'a' : 'b' };
}

export type CompareSide = { per100g: Nutrients; /** Macros the source didn't give (FoodItem.missing). */ missing?: readonly MacroKey[]; grams?: number };

/** Each nutrient for `grams` of each food (100 g by default). Values a source lacks stay null, never 0. */
export function compareFoods(a: CompareSide, b: CompareSide): Record<CompareRow, CompareCell> {
  const at = (side: CompareSide, key: CompareRow) => {
    if ((side.missing as readonly string[] | undefined)?.includes(key)) return null;
    const v = side.per100g[key];
    return typeof v === 'number' ? (v * (side.grams ?? 100)) / 100 : null;
  };
  return Object.fromEntries(COMPARE_ROWS.map((k) => [k, cell(at(a, k), at(b, k))])) as Record<CompareRow, CompareCell>;
}
