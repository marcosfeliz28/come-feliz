import { API_URL } from '../config';
import { isPlausible, PRODUCT_BRAND_MAX, PRODUCT_NAME_MAX, PRODUCT_SERVING_LABEL_MAX, productText } from './foodPlausibility';
import { fetchProductByBarcode } from './openfoodfacts';
import type { FoodItem, Locale, Nutrients, Serving } from './types';

/**
 * Branded products by barcode. First our server (GET /v1/products/:code: USDA Branded Foods and a
 * filtered copy of Open Food Facts, about 2 million products), then Open Food Facts itself when the
 * server doesn't have the product, isn't set up yet (503) or can't be reached.
 */

const SERVER_TIMEOUT_MS = 4000;
/** After a failure the server is skipped for a while, so each scan doesn't wait for it again. */
const SERVER_RETRY_MS = 10 * 60 * 1000;
let serverSkippedUntil = 0;

type ServerProduct = {
  code?: unknown;
  name?: unknown;
  brand?: unknown;
  per100g?: Record<string, unknown>;
  serving?: { label?: unknown; grams?: unknown } | null;
  source?: unknown;
  ref?: unknown;
};

const amount = (v: unknown): number | undefined => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : undefined);

/** The server's answer as a food, or null if it isn't a usable product. */
export function serverProductToItem(p: ServerProduct, code: string, servingLabel: string): FoodItem | null {
  const name = productText(p.name, PRODUCT_NAME_MAX);
  const n = p.per100g && typeof p.per100g === 'object' ? p.per100g : {};
  const kcal = amount(n.kcal);
  const protein = amount(n.protein);
  const carbs = amount(n.carbs);
  const fat = amount(n.fat);
  if (!name || kcal === undefined || protein === undefined || carbs === undefined || fat === undefined) return null;
  if (p.source !== 'usda' && p.source !== 'off') return null;
  // The same plausibility rules as the server's own filter (point 69), in case an older or faulty server answers.
  if (!isPlausible({ kcal, protein, carbs, fat })) return null;
  const per100g: Nutrients = { kcal, protein, carbs, fat };
  if (amount(n.fiber) !== undefined) per100g.fiber = amount(n.fiber);
  if (amount(n.sugar) !== undefined) per100g.sugar = amount(n.sugar);
  if (amount(n.sodium) !== undefined) per100g.sodium = amount(n.sodium);

  const servings: Serving[] = [];
  const grams = amount(p.serving?.grams);
  if (grams !== undefined && grams >= 1 && grams < 5000) {
    const size = productText(p.serving?.label, PRODUCT_SERVING_LABEL_MAX);
    servings.push({ label: size ? `${servingLabel} (${size})` : servingLabel, grams });
  }
  servings.push({ label: '100 g', grams: 100 });

  const usda = p.source === 'usda';
  const ref = typeof p.ref === 'string' && /^\d+$/.test(p.ref) ? p.ref : null;
  return {
    key: `${usda ? 'brand' : 'off'}:${code}`,
    source: usda ? 'brand' : 'off',
    name,
    brand: productText(p.brand, PRODUCT_BRAND_MAX) || undefined,
    barcode: code,
    per100g,
    servings,
    ...(ref ? { reference: `${usda ? 'usda' : 'off'}:${ref}` } : {}),
  };
}

/** The product from our server; null when the server doesn't have it; throws when it can't answer. */
export async function fetchServerProduct(code: string, servingLabel: string, signal?: AbortSignal): Promise<FoodItem | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), SERVER_TIMEOUT_MS);
  const abort = () => controller.abort();
  signal?.addEventListener('abort', abort);
  try {
    const res = await fetch(`${API_URL}/v1/products/${code}`, { headers: { Accept: 'application/json' }, signal: controller.signal });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`Products HTTP ${res.status}`);
    const body = (await res.json()) as { product?: ServerProduct };
    return body.product ? serverProductToItem(body.product, code, servingLabel) : null;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', abort);
  }
}

/** Our server first, then Open Food Facts. Null when neither has the product. */
export async function lookupBarcode(barcode: string, locale: Locale, servingLabel: string, signal?: AbortSignal): Promise<FoodItem | null> {
  const code = barcode.replace(/\D/g, '');
  if (code.length < 8 || code.length > 14) return fetchProductByBarcode(code, locale, servingLabel, signal);
  if (API_URL && Date.now() >= serverSkippedUntil) {
    try {
      const item = await fetchServerProduct(code, servingLabel, signal);
      if (item) return item;
    } catch (error) {
      if (signal?.aborted) throw error;
      serverSkippedUntil = Date.now() + SERVER_RETRY_MS;
    }
  }
  return fetchProductByBarcode(code, locale, servingLabel, signal);
}

/** Tests only. */
export function resetServerSkip() {
  serverSkippedUntil = 0;
}
