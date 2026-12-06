import { OFF_USER_AGENT } from '../config';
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

export type OffProduct = {
  code?: string;
  product_name?: string;
  product_name_es?: string;
  product_name_en?: string;
  generic_name?: string;
  brands?: string;
  nutriments?: OffNutriments;
  serving_size?: string;
  serving_quantity?: number | string;
  image_front_small_url?: string;
};

const num = (v: unknown): number | undefined => {
  const n = typeof v === 'string' ? Number(v) : v;
  return typeof n === 'number' && Number.isFinite(n) && n >= 0 ? n : undefined;
};

/** Macros absent from the product data (as opposed to a real 0). */
export function missingMacros(n: OffNutriments | undefined): MacroKey[] {
  const fields: [MacroKey, string][] = [
    ['protein', 'proteins_100g'],
    ['carbs', 'carbohydrates_100g'],
    ['fat', 'fat_100g'],
  ];
  return fields.filter(([, field]) => num(n?.[field]) === undefined).map(([key]) => key);
}

export function mapOffNutrients(n: OffNutriments | undefined): Nutrients | null {
  if (!n) return null;
  let kcal = num(n['energy-kcal_100g']);
  if (kcal === undefined) {
    const kj = num(n['energy-kj_100g']) ?? num(n['energy_100g']);
    if (kj !== undefined) kcal = kj / 4.184;
  }
  if (kcal === undefined) return null;
  const sodiumG = num(n['sodium_100g']);
  return {
    kcal,
    protein: num(n['proteins_100g']) ?? 0,
    carbs: num(n['carbohydrates_100g']) ?? 0,
    fat: num(n['fat_100g']) ?? 0,
    fiber: num(n['fiber_100g']),
    sugar: num(n['sugars_100g']),
    sodium: sodiumG !== undefined ? sodiumG * 1000 : undefined,
  };
}

export function mapOffProduct(p: OffProduct, locale: Locale, servingLabel: string): FoodItem | null {
  const code = p.code?.trim();
  const per100g = mapOffNutrients(p.nutriments);
  const name =
    (locale === 'es' ? p.product_name_es : p.product_name_en)?.trim() ||
    p.product_name?.trim() ||
    p.generic_name?.trim();
  if (!code || !per100g || !name) return null;

  const servings: Serving[] = [];
  const servingGrams = num(p.serving_quantity);
  if (servingGrams && servingGrams > 0 && servingGrams < 5000) {
    const size = p.serving_size?.trim();
    servings.push({ label: size ? `${servingLabel} (${size})` : servingLabel, grams: servingGrams });
  }
  servings.push({ label: '100 g', grams: 100 });

  const missing = missingMacros(p.nutriments);
  return {
    ...(missing.length > 0 ? { missing } : {}),
    key: `off:${code}`,
    source: 'off',
    ...(/^\d+$/.test(code) ? { reference: `off:${code}` } : {}),
    name,
    brand: p.brands?.split(',')[0]?.trim() || undefined,
    barcode: code,
    imageUrl: p.image_front_small_url,
    per100g,
    servings,
  };
}

/** A request that gets no answer ends as an error, so the screen shows «Revisa tu conexión» instead of spinning forever. */
export const OFF_TIMEOUT_MS = 15_000;

async function getJson(url: string, signal?: AbortSignal): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), OFF_TIMEOUT_MS);
  const abort = () => controller.abort();
  if (signal?.aborted) controller.abort();
  signal?.addEventListener('abort', abort);
  try {
    const res = await fetch(url, { headers: { 'User-Agent': OFF_USER_AGENT, Accept: 'application/json' }, signal: controller.signal });
    if (!res.ok) throw new Error(`Open Food Facts HTTP ${res.status}`);
    return await res.json();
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
  for (const p of data.products ?? []) {
    const item = mapOffProduct(p, locale, servingLabel);
    if (item && !seen.has(item.key)) {
      seen.add(item.key);
      items.push(item);
    }
  }
  return items;
}
