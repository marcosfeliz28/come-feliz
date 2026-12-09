import { OFF_USER_AGENT } from '../config';
import { plausibleKcal, PRODUCT_BRAND_MAX, PRODUCT_NAME_MAX, PRODUCT_SERVING_LABEL_MAX, productText, safeProductImageUrl } from './foodPlausibility';
import type { FoodItem, Locale, MacroKey, Nutrients, Serving } from './types';

/**
 * Open Food Facts (free, open database of packaged products).
 * Limits: ~100 product reads/min and ~10 searches/min per user, so searches run only
 * when the user explicitly asks for them.
 */
const BASE = 'https://world.openfoodfacts.org';
const FIELDS = [
  'code',
  'product_name',
  'product_name_es',
  'product_name_en',
  'generic_name',
  'brands',
  'nutriments',
  'serving_size',
  'serving_quantity',
  'image_front_small_url',
].join(',');

type OffNutriments = Record<string, number | string | undefined>;

/** As Open Food Facts sends it: any field can come with another type (numbers for names, objects…). */
export type OffProduct = {
  code?: string | number;
  product_name?: unknown;
  product_name_es?: unknown;
  product_name_en?: unknown;
  generic_name?: unknown;
  brands?: unknown;
  nutriments?: OffNutriments;
  serving_size?: unknown;
  serving_quantity?: number | string;
  image_front_small_url?: unknown;
};

/** A number from the data; an empty or blank string is missing, not 0 (audit B3: `''` became 0 kcal). */
const num = (v: unknown): number | undefined => {
  const n = typeof v === 'string' ? (v.trim() === '' ? NaN : Number(v)) : v;
  return typeof n === 'number' && Number.isFinite(n) && n >= 0 ? n : undefined;
};

/** Smallest serving weight taken from the data (0.0001 g was accepted). */
const MIN_SERVING_G = 1;
const MAX_SERVING_G = 5000;

/** Macros absent from the product data (as opposed to a real 0). */
export function missingMacros(n: OffNutriments | undefined): MacroKey[] {
  const fields: [MacroKey, string][] = [
    ['protein', 'proteins_100g'],
    ['carbs', 'carbohydrates_100g'],
    ['fat', 'fat_100g'],
  ];
  return fields.filter(([, field]) => num(n?.[field]) === undefined).map(([key]) => key);
}

/**
 * Nutrients per 100 g, or null when there is no energy or the values are not possible (point 69: the same filter
 * as our products server; kJ written as kcal is converted when the macros confirm it).
 */
export function mapOffNutrients(n: OffNutriments | undefined): Nutrients | null {
  if (!n || typeof n !== 'object') return null;
  let rawKcal = num(n['energy-kcal_100g']);
  if (rawKcal === undefined) {
    const kj = num(n['energy-kj_100g']) ?? num(n['energy_100g']);
    if (kj !== undefined) rawKcal = kj / 4.184;
  }
  if (rawKcal === undefined) return null;
  const protein = num(n['proteins_100g']);
  const carbs = num(n['carbohydrates_100g']);
  const fat = num(n['fat_100g']);
  const alcohol = num(n['alcohol_100g']);
  const kcal = plausibleKcal({ kcal: rawKcal, protein, carbs, fat, alcoholVol: alcohol !== undefined && alcohol <= 100 ? alcohol : undefined });
  if (kcal === null) return null;
  const sodiumG = num(n['sodium_100g']);
  return {
    kcal,
    // A missing macro counts as 0 g in the diary; the product says which ones are missing (`missing`, «Sin dato»).
    protein: protein ?? 0,
    carbs: carbs ?? 0,
    fat: fat ?? 0,
    fiber: num(n['fiber_100g']),
    sugar: num(n['sugars_100g']),
    sodium: sodiumG !== undefined ? sodiumG * 1000 : undefined,
  };
}

export function mapOffProduct(p: OffProduct, locale: Locale, servingLabel: string): FoodItem | null {
  if (!p || typeof p !== 'object') return null;
  // Codes come as text or as a number; anything else, or longer than a barcode, is not a usable product.
  const code = productText(p.code, 64);
  const per100g = mapOffNutrients(p.nutriments);
  const name =
    productText(locale === 'es' ? p.product_name_es : p.product_name_en, PRODUCT_NAME_MAX) ||
    productText(p.product_name, PRODUCT_NAME_MAX) ||
    productText(p.generic_name, PRODUCT_NAME_MAX);
  if (!code || code.length > 32 || !per100g || !name) return null;

  const servings: Serving[] = [];
  const servingGrams = num(p.serving_quantity);
  if (servingGrams !== undefined && servingGrams >= MIN_SERVING_G && servingGrams < MAX_SERVING_G) {
    const size = productText(p.serving_size, PRODUCT_SERVING_LABEL_MAX);
    servings.push({ label: size ? `${servingLabel} (${size})` : servingLabel, grams: servingGrams });
  }
  servings.push({ label: '100 g', grams: 100 });

  const missing = missingMacros(p.nutriments);
  const brand = productText(typeof p.brands === 'string' ? p.brands.split(',')[0] : p.brands, PRODUCT_BRAND_MAX);
  const imageUrl = safeProductImageUrl(p.image_front_small_url);
  return {
    ...(missing.length > 0 ? { missing } : {}),
    key: `off:${code}`,
    source: 'off',
    ...(/^\d+$/.test(code) ? { reference: `off:${code}` } : {}),
    name,
    brand: brand || undefined,
    barcode: code,
    ...(imageUrl ? { imageUrl } : {}),
    per100g,
    servings,
  };
}

/** A request that gets no answer ends as an error, so the screen shows «Revisa tu conexión» instead of spinning forever. */
export const OFF_TIMEOUT_MS = 15_000;

/**
 * Why a request failed, so the screen does not blame the person's internet when Open Food Facts answered with an error or
 * did not answer in time (QA encargo 51: «Revisa tu internet» with the wifi working and the API answering from a PC).
 * `network`: no answer at all (no connection, DNS, TLS); `service`: an HTTP error or an unreadable body; `timeout`: no
 * answer within OFF_TIMEOUT_MS.
 */
export type OffErrorKind = 'network' | 'service' | 'timeout';

const tagged = (error: unknown, kind: OffErrorKind) => {
  if (error && typeof error === 'object') (error as { offKind?: OffErrorKind }).offKind = kind;
  return error;
};

/** The kind of a failed Open Food Facts request; anything not tagged is treated as a connection problem. */
export function offErrorKind(error: unknown): OffErrorKind {
  const kind = error && typeof error === 'object' ? (error as { offKind?: unknown }).offKind : undefined;
  return kind === 'service' || kind === 'timeout' ? kind : 'network';
}

async function getJson(url: string, signal?: AbortSignal): Promise<unknown> {
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, OFF_TIMEOUT_MS);
  const abort = () => controller.abort();
  if (signal?.aborted) controller.abort();
  signal?.addEventListener('abort', abort);
  try {
    let res: Response;
    try {
      res = await fetch(url, { headers: { 'User-Agent': OFF_USER_AGENT, Accept: 'application/json' }, signal: controller.signal });
    } catch (error) {
      throw tagged(error, timedOut && !signal?.aborted ? 'timeout' : 'network');
    }
    if (!res.ok) throw tagged(new Error(`Open Food Facts HTTP ${res.status}`), 'service');
    try {
      return await res.json();
    } catch (error) {
      throw tagged(error, timedOut && !signal?.aborted ? 'timeout' : 'service');
    }
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', abort);
  }
}

/** Returns null when the product doesn't exist or has no usable nutrition data. */
export async function fetchProductByBarcode(
  barcode: string,
  locale: Locale,
  servingLabel: string,
  signal?: AbortSignal,
): Promise<FoodItem | null> {
  const code = barcode.replace(/\D/g, '');
  if (!code) return null;
  const data = (await getJson(`${BASE}/api/v2/product/${code}.json?fields=${FIELDS}`, signal)) as {
    status?: number;
    product?: OffProduct;
  };
  if (data.status !== 1 || !data.product) return null;
  return mapOffProduct({ ...data.product, code: data.product.code ?? code }, locale, servingLabel);
}

export async function searchProducts(
  query: string,
  locale: Locale,
  servingLabel: string,
  signal?: AbortSignal,
): Promise<FoodItem[]> {
  const params = new URLSearchParams({
    search_terms: query,
    search_simple: '1',
    action: 'process',
    json: '1',
    page_size: '25',
    lc: locale,
    fields: FIELDS,
  });
  const data = (await getJson(`${BASE}/cgi/search.pl?${params.toString()}`, signal)) as { products?: OffProduct[] };
  const seen = new Set<string>();
  const items: FoodItem[] = [];
  for (const p of Array.isArray(data?.products) ? data.products : []) {
    // One malformed product never takes the whole search down (audit C5).
    let item: FoodItem | null = null;
    try {
      item = mapOffProduct(p, locale, servingLabel);
    } catch {
      item = null;
    }
    if (item && !seen.has(item.key)) {
      seen.add(item.key);
      items.push(item);
    }
  }
  return items;
}
