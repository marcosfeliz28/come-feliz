/**
 * Plausibility of a product's nutrition per 100 g (point 69, audit B3). The same rules as our products server
 * (`server/products/rows.ts`, `nutrition()`): 0–902 kcal, macros adding up to 101 g at most, and energy consistent
 * with 4-4-9 within 20 % or 30 kcal. Open Food Facts can be edited by anyone, and the text search and the scanner
 * fallback read it directly, so the app applies the same filter on its side.
 */
export const PLAUSIBLE_MAX_KCAL = 902;
export const PLAUSIBLE_MAX_MACRO_SUM = 101;
export const PLAUSIBLE_MAX_MACRO = 100;
const KJ_PER_KCAL = 4.184;
/** kcal per % vol of alcohol in 100 g (7 kcal/g × 0.789 g/ml). */
const KCAL_PER_ALCOHOL_VOL = 7 * 0.789;

export type PlausibilityInput = {
  kcal: number;
  protein?: number;
  carbs?: number;
  fat?: number;
  /** Alcohol in % vol (Open Food Facts' `alcohol_100g`), so wine and spirits are not taken for errors. */
  alcoholVol?: number;
};

/** Energy from the macros (4-4-9) and alcohol, or null when a macro is missing. */
export function atwaterKcal(n: PlausibilityInput): number | null {
  if (n.protein === undefined || n.carbs === undefined || n.fat === undefined) return null;
  return 4 * n.protein + 4 * n.carbs + 9 * n.fat + KCAL_PER_ALCOHOL_VOL * (n.alcoholVol ?? 0);
}

function energyMatches(kcal: number, atwater: number): boolean {
  return Math.abs(atwater - kcal) <= Math.max(0.2 * kcal, 30);
}

/**
 * True when the values are possible for 100 g. The energy check only runs when the three macros are known: a
 * product with a missing macro is shown as «Sin dato», not rejected.
 */
export function isPlausible(n: PlausibilityInput): boolean {
  if (!Number.isFinite(n.kcal) || n.kcal < 0 || n.kcal > PLAUSIBLE_MAX_KCAL) return false;
  const macros = [n.protein, n.carbs, n.fat].filter((v): v is number => v !== undefined);
  if (macros.some((v) => !Number.isFinite(v) || v < 0 || v > PLAUSIBLE_MAX_MACRO)) return false;
  if (macros.reduce((s, v) => s + v, 0) > PLAUSIBLE_MAX_MACRO_SUM) return false;
  const atwater = atwaterKcal(n);
  return atwater === null || energyMatches(n.kcal, atwater);
}

/**
 * The kcal to use, or null when the product is implausible. A value that is really kJ written as kcal (a common
 * error: 3700 «kcal» with 100 g of fat) is converted, but only when the converted value matches the macros.
 */
export function plausibleKcal(n: PlausibilityInput): number | null {
  if (isPlausible(n)) return n.kcal;
  if (atwaterKcal(n) !== null) {
    const converted = n.kcal / KJ_PER_KCAL;
    if (isPlausible({ ...n, kcal: converted })) return converted;
  }
  return null;
}

/** Longest product name and brand kept from Open Food Facts or the server (backups always restore them). */
export const PRODUCT_NAME_MAX = 120;
export const PRODUCT_BRAND_MAX = 80;
export const PRODUCT_SERVING_LABEL_MAX = 40;

/** Text of a product field: strings and numbers (Open Food Facts sometimes sends `product_name: 123`), trimmed. */
export function productText(v: unknown, max: number): string {
  const s = typeof v === 'string' ? v : typeof v === 'number' && Number.isFinite(v) ? String(v) : '';
  return s.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max).trim();
}

/** Product photos are only loaded over https from Open Food Facts' own image hosts. */
const SAFE_IMAGE_URL = /^https:\/\/(images|static)\.openfoodfacts\.org\/[^\s@]*$/;

export function safeProductImageUrl(v: unknown): string | undefined {
  return typeof v === 'string' && v.length <= 500 && SAFE_IMAGE_URL.test(v) ? v : undefined;
}
