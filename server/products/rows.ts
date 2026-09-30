/**
 * Rows of the owner's data package → products for the barcode lookup. Pure functions, shared by the
 * importer (products/build.ts) and its tests. What is kept and why is also published at /data
 * (src/pages/legal.ts), as the Open Food Facts licence asks.
 */
import { isRestricted, validBarcodeKeys } from "../src/lib/barcode";

export type Product = {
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
  servingLabel: string | null;
  servingGrams: number | null;
  ref: string;
  /** USDA only: last modification date (the newest record of a barcode wins). */
  updated?: string | null;
};

export type Rejection = "barcode" | "restricted" | "name" | "nutrition";

/**
 * Splits CSV text into records (RFC 4180: quoted fields, "" inside quotes, newlines inside quotes).
 * `feed` takes any chunk of text and returns the records completed so far; `end` returns the last.
 */
export class CsvReader {
  private field = "";
  private record: string[] = [];
  private quoted = false;
  private afterQuote = false;

  feed(text: string): string[][] {
    const out: string[][] = [];
    for (let i = 0; i < text.length; i++) {
      const ch = text[i]!;
      if (this.quoted) {
        if (ch === '"') {
          if (text[i + 1] === '"') {
            this.field += '"';
            i++;
          } else if (i + 1 === text.length) {
            // A quote at the end of the chunk: decide with the next chunk.
            this.quoted = false;
            this.afterQuote = true;
          } else {
            this.quoted = false;
          }
        } else {
          this.field += ch;
        }
        continue;
      }
      if (this.afterQuote) {
        this.afterQuote = false;
        if (ch === '"') {
          this.field += '"';
          this.quoted = true;
          continue;
        }
      }
      if (ch === '"') this.quoted = true;
      else if (ch === ",") this.endField();
      else if (ch === "\n") {
        this.endField();
        out.push(this.record);
        this.record = [];
      } else if (ch !== "\r") this.field += ch;
    }
    return out;
  }

  end(): string[][] {
    if (this.field === "" && this.record.length === 0) return [];
    this.endField();
    const last = this.record;
    this.record = [];
    return [last];
  }

  private endField() {
    this.record.push(this.field);
    this.field = "";
  }
}

/** Header row → function that reads a column by name from a record. */
export function columns(header: string[]): (record: string[], name: string) => string {
  const index = new Map(header.map((h, i) => [h.trim(), i]));
  return (record, name) => {
    const i = index.get(name);
    if (i === undefined) throw new Error(`Falta la columna «${name}» en el archivo`);
    return (record[i] ?? "").trim();
  };
}

const number = (text: string): number | null => {
  if (text === "") return null;
  const n = Number(text);
  return Number.isFinite(n) ? n : null;
};

const round = (n: number) => Math.round(n * 1000) / 1000;

const clean = (text: string, max: number) =>
  text
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);

/** Optional nutrient: kept only when it is a possible amount per 100 g. */
const optional = (text: string, max: number) => {
  const n = number(text);
  return n !== null && n >= 0 && n <= max ? round(n) : null;
};

type Nutrition = Pick<Product, "kcal" | "protein" | "carbs" | "fat" | "fiber" | "sugar" | "sodium">;

/**
 * The four macros present and possible (0–902 kcal, macros adding up to 101 g at most) and energy
 * consistent with them (4-4-9 within 20 % or 30 kcal). Same filters as the data package.
 */
export function nutrition(get: (name: string) => string): Nutrition | null {
  const kcal = number(get("kcal"));
  const protein = number(get("proteina_g"));
  const carbs = number(get("carbohidratos_g"));
  const fat = number(get("grasa_g"));
  if (kcal === null || protein === null || carbs === null || fat === null) return null;
  if (kcal < 0 || protein < 0 || carbs < 0 || fat < 0 || kcal > 902 || protein + carbs + fat > 101) return null;
  const atwater = 4 * protein + 4 * carbs + 9 * fat;
  if (Math.abs(atwater - kcal) > Math.max(0.2 * kcal, 30)) return null;
  return {
    kcal: round(kcal),
    protein: round(protein),
    carbs: round(carbs),
    fat: round(fat),
    fiber: optional(get("fibra_g"), 100),
    sugar: optional(get("azucares_g"), 100),
    sodium: optional(get("sodio_mg"), 100_000),
  };
}

/** The key of a published barcode, or why it can't be used. */
function gtinOf(code: string): string | Rejection {
  const keys = validBarcodeKeys(code);
  if (keys.length === 0) return "barcode";
  return keys.find((k) => !isRestricted(k)) ?? "restricted";
}

const servingGrams = (n: number | null) => (n !== null && n > 0 && n < 5000 ? round(n) : null);

/** A row of productos_marca_usda.csv(.gz). */
export function usdaProduct(get: (name: string) => string): Product | Rejection {
  const gtin = gtinOf(get("codigo_barras"));
  if (gtin === "barcode" || gtin === "restricted") return gtin;
  const name = clean(get("nombre"), 200);
  if (!name) return "name";
  const values = nutrition(get);
  if (!values) return "nutrition";
  const unit = get("porcion_unidad").toLowerCase();
  const grams = ["g", "grm", "ml", "mlt"].includes(unit) ? servingGrams(number(get("porcion_cantidad"))) : null;
  const household = clean(get("porcion_casera"), 60);
  return {
    gtin,
    name,
    brand: clean(get("marca"), 100) || clean(get("fabricante"), 100) || null,
    ...values,
    servingLabel: grams === null ? null : household || null,
    servingGrams: grams,
    ref: get("id").replace(/^UB/, ""),
    updated: get("fecha_modificacion") || null,
  };
}

/** A row of openfoodfacts_mundial_parte*.csv(.gz). */
export function offProduct(get: (name: string) => string): Product | Rejection {
  const code = get("codigo_barras");
  const gtin = gtinOf(code);
  if (gtin === "barcode" || gtin === "restricted") return gtin;
  const name = clean(get("nombre"), 200);
  if (!name) return "name";
  const values = nutrition(get);
  if (!values) return "nutrition";
  const grams = servingGrams(number(get("porcion_g")));
  return {
    gtin,
    name,
    brand: clean(get("marca").split(",")[0] ?? "", 100) || null,
    ...values,
    servingLabel: grams === null ? null : clean(get("porcion"), 60) || null,
    servingGrams: grams,
    ref: code.replace(/\D/g, ""),
  };
}

/** SQL literal for D1 (the import runs plain SQL files). */
export function sqlValue(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return "NULL";
  if (typeof value === "number") return Number.isFinite(value) ? String(value) : "NULL";
  return `'${value.replace(/'/g, "''")}'`;
}
