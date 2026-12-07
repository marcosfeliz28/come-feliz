/**
 * GET /v1/products/:code — a branded product by barcode, from the products database (binding
 * PRODUCTS, a separate D1 database loaded with `npm run products:build`).
 *
 * Public and without a session: it only reads public data (USDA Branded Foods and a filtered copy
 * of Open Food Facts) and stores nothing. When the product isn't here (404) or the database isn't
 * set up (503) the app asks Open Food Facts itself, as before.
 */
import { type Env, perIpHourlyLimit } from "../env";
import { barcodeKeys } from "../lib/barcode";
import { hourBucket } from "../lib/dates";
import { errorResponse, json, limiterIp, rateLimited } from "../lib/http";
import { reserveAttempt } from "../lib/usage";

type Row = {
  source: "usda" | "off";
  gtin: string;
  name: string;
  brand: string | null;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number | null;
  sugar: number | null;
  sodium: number | null;
  serving_label: string | null;
  serving_grams: number | null;
  ref: string;
};

const FIELDS = "gtin, name, brand, kcal, protein, carbs, fat, fiber, sugar, sodium, serving_label, serving_grams, ref";

/**
 * Lookups per IP per clock hour (PRODUCT_LOOKUPS_PER_IP_PER_HOUR overrides it). The route is public and reads a D1
 * database, so it is counted (audit of 7 December 2026); high because a carrier's shared IP (CGNAT) carries many
 * people and a person scanning a shopping cart makes dozens of lookups. Phones cache each answer for a day.
 */
export const PRODUCT_LOOKUPS_PER_IP_PER_HOUR = 600;

/** The data doesn't change between loads, so phones may keep an answer for a day (a miss for an hour). */
const FOUND_CACHE = "public, max-age=86400";
const MISSING_CACHE = "public, max-age=3600";

const notFound = () => {
  const res = errorResponse(404, "product_not_found", "Producto no encontrado.");
  res.headers.set("Cache-Control", MISSING_CACHE);
  return res;
};

const withoutNull = <T extends Record<string, unknown>>(o: T) =>
  Object.fromEntries(Object.entries(o).filter(([, v]) => v !== null)) as Partial<T>;

export async function handleProduct(request: Request, env: Env, code: string, now: number = Date.now()): Promise<Response> {
  if (!/^\d{8,14}$/.test(code)) return errorResponse(400, "invalid_barcode", "Código de barras no válido.");
  if (!env.PRODUCTS) return errorResponse(503, "products_unavailable", "La búsqueda de productos no está activada.");
  // Only requests that would read the products database are counted (the counters live in the main database).
  const limit = perIpHourlyLimit(env.PRODUCT_LOOKUPS_PER_IP_PER_HOUR, PRODUCT_LOOKUPS_PER_IP_PER_HOUR);
  if ((await reserveAttempt(env.DB, `products:${limiterIp(request)}`, hourBucket(now), limit)) === null) throw rateLimited("products_ip");
  // Wrong check digit, or a store/coupon code that names a different product in each shop.
  const keys = barcodeKeys(code);
  if (keys.length === 0) return notFound();

  const [first, second = first] = keys as [string, string?];
  const { results } = await env.PRODUCTS.prepare(
    `SELECT 'usda' AS source, ${FIELDS} FROM usda_products WHERE gtin IN (?1, ?2)
     UNION ALL
     SELECT 'off' AS source, ${FIELDS} FROM off_products WHERE gtin IN (?1, ?2)`,
  )
    .bind(first, second)
    .all<Row>();
  // The code as scanned before its UPC-E reading; the manufacturer's label (USDA) before Open Food Facts.
  const rank = (r: Row) => keys.indexOf(r.gtin) * 2 + (r.source === "usda" ? 0 : 1);
  const row = [...results].sort((a, b) => rank(a) - rank(b))[0];
  if (!row) return notFound();

  return json(
    {
      product: {
        code,
        name: row.name,
        ...(row.brand ? { brand: row.brand } : {}),
        per100g: withoutNull({
          kcal: row.kcal,
          protein: row.protein,
          carbs: row.carbs,
          fat: row.fat,
          fiber: row.fiber,
          sugar: row.sugar,
          sodium: row.sodium,
        }),
        serving: row.serving_grams ? { label: row.serving_label, grams: row.serving_grams } : null,
        source: row.source,
        ref: row.ref,
      },
    },
    200,
    { "Cache-Control": FOUND_CACHE },
  );
}
