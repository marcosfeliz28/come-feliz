import { Platform } from 'react-native';

import { DEFAULT_PORTIONS } from '../data/defaultPortions';
import { cookStateFromUsdaName } from './cookState';
import { matchScore, normalizeText, singular } from './search';
import type { FoodItem, Locale } from './types';
import { isFoodGroup, type AddedSugar, type FoodQuality, type Preparation, type QualityNutrients } from './foodQuality';

/*
 * 13.5 k generic foods from USDA FoodData Central (public domain), with Spanish and English names,
 * Dominican/Latin synonyms and household portions. They ship inside the app as a read-only SQLite
 * file (assets/data/generic-foods.db, built by scripts/build-generic-foods.js), so they work offline
 * anywhere in the world. Keys: 'gen:<id>', e.g. 'gen:US173735'.
 */

/** Bump when assets/data/generic-foods.db changes, so installed apps copy the new file. */
/** 2: food group and nutrients for the traffic light (October 2026). */
/** 3: preparation, added-sugar basis, plant drinks and data set (review of 3 October 2026). */
/** 4: data package v2.1: verified values of popular foods, preferred records, FTS5 search (6 November 2026). */
/** 5: no USDA sugar on foods with UK/AU/BR values; no portions that round to 0 g (7 November 2026). */
export const GENERIC_DB_VERSION = 5;
const DB_NAME = `generic-foods-${GENERIC_DB_VERSION}.db`;

/** The subset of expo-sqlite's database used here (also met by node:sqlite in tests). */
export type Queryable = {
  getAllAsync<T>(sql: string, ...params: (string | number)[]): Promise<T[]>;
};

export type FoodRow = {
  id: string;
  name_es: string;
  name_en: string;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number | null;
  sugar: number | null;
  sodium: number | null;
  popular: number;
  preferred: number;
  ref: string | null;
  grp: string | null;
  prep: string | null;
  added_sugar: string | null;
  flags: string | null;
  data_set: string | null;
  sat_fat: number | null;
  vit_a: number | null;
  vit_c: number | null;
  calcium: number | null;
  iron: number | null;
  magnesium: number | null;
  potassium: number | null;
};
type PortionRow = { food_id: string; label_es: string; label_en: string; grams: number };

let opening: Promise<Queryable> | null = null;

/**
 * Folder of the copy: the phone's cache, which neither iCloud nor Google back up. Apple asks that data
 * the app can re-create stays out of backups, and the 7 MB would count against the 25 MB that Google
 * keeps per app. If the phone clears its cache, the next use copies the file again. Undefined on the
 * web (expo-sqlite's own folder).
 */
export function genericDbDirectory(platform: string = Platform.OS, cacheUri?: string): string | undefined {
  if (platform === 'web') return undefined;
  /* eslint-disable-next-line @typescript-eslint/no-require-imports -- loaded on first use only */
  const uri = cacheUri ?? (require('expo-file-system') as typeof import('expo-file-system')).Paths.cache.uri;
  return `${decodeURIComponent(uri.replace(/^file:\/\//, '')).replace(/\/+$/, '')}/SQLite`;
}

/** Copies the bundled file on first use (once per version) and opens it. */
export function genericDb(): Promise<Queryable> {
  opening ??= (async () => {
    /* eslint-disable @typescript-eslint/no-require-imports -- loaded on first use only (keeps tests and startup light) */
    const SQLite = require('expo-sqlite') as typeof import('expo-sqlite');
    const asset = require('../../assets/data/generic-foods.db') as number;
    /* eslint-enable @typescript-eslint/no-require-imports */
    const dir = genericDbDirectory();
    await SQLite.importDatabaseFromAssetAsync(DB_NAME, { assetId: asset }, dir);
    let db = await SQLite.openDatabaseAsync(DB_NAME, undefined, dir);
    // The copy is not atomic on Android: a full disk or a killed app can leave half a file that would be
    // kept forever. If it doesn't read like this version's list, it is copied again over itself.
    if (!(await isComplete(db))) {
      await db.closeAsync().catch(() => {});
      await SQLite.importDatabaseFromAssetAsync(DB_NAME, { assetId: asset, forceOverwrite: true }, dir);
      db = await SQLite.openDatabaseAsync(DB_NAME, undefined, dir);
      if (!(await isComplete(db))) throw new Error('generic_db_incomplete');
    }
    // Only now, with a good copy, the copies of earlier versions go (6–7 MB each), and on the phone
    // also the ones in expo-sqlite's own folder (before 3 October 2026), which went into backups.
    for (let v = 1; v <= GENERIC_DB_VERSION; v++) {
      const name = `generic-foods-${v}.db`;
      if (v < GENERIC_DB_VERSION) await SQLite.deleteDatabaseAsync(name, dir).catch(() => {});
      if (dir) await SQLite.deleteDatabaseAsync(name).catch(() => {});
    }
    return db;
  })().catch((error) => {
    opening = null;
    throw error;
  });
  return opening;
}

/** Number of foods of the bundled list (its `meta` table says the same). */
export const GENERIC_FOOD_COUNT = 13552;

/** Whether an opened copy is this version's whole list: its meta count, its last columns and its rows. */
export async function isComplete(db: Queryable): Promise<boolean> {
  try {
    const meta = await db.getAllAsync<{ value: string }>("SELECT value FROM meta WHERE key = 'foods'");
    // Fails on an older or broken copy without this version's columns.
    await db.getAllAsync('SELECT prep, added_sugar, data_set, preferred, ref FROM foods LIMIT 1');
    const rows = await db.getAllAsync<{ n: number }>('SELECT COUNT(*) AS n FROM foods');
    return meta[0]?.value === String(GENERIC_FOOD_COUNT) && rows[0]?.n === GENERIC_FOOD_COUNT;
  } catch {
    return false;
  }
}

const optional = (v: number | null) => (v === null || v === undefined ? undefined : v);

const FOOD_COLUMNS =
  'id, name_es, name_en, kcal, protein, carbs, fat, fiber, sugar, sodium, popular, preferred, ref, grp, prep, added_sugar, flags, data_set, sat_fat, vit_a, vit_c, calcium, iron, magnesium, potassium';
const FOOD_COLUMNS_F = FOOD_COLUMNS.split(', ').map((c) => `f.${c}`).join(', ');

const isPreparation = (v: unknown): v is Preparation => v === 'deepFried' || v === 'fried' || v === 'noAddedFat';
const isAddedSugar = (v: unknown): v is AddedSugar => v === 'none' || v === 'all' || v === 'unknown';

/** Group, preparation, added-sugar basis, flags and nutrients for the traffic light (src/lib/foodQuality.ts). */
export function qualityOf(row: FoodRow): FoodQuality | undefined {
  if (!isFoodGroup(row.grp)) return undefined;
  const flags = new Set((row.flags ?? '').split(','));
  const nutrients: QualityNutrients = {};
  const put = (k: keyof QualityNutrients, v: number | null) => {
    if (v !== null && v !== undefined) nutrients[k] = v;
  };
  put('satFat', row.sat_fat);
  put('vitA', row.vit_a);
  put('vitC', row.vit_c);
  put('calcium', row.calcium);
  put('iron', row.iron);
  put('magnesium', row.magnesium);
  put('potassium', row.potassium);
  return {
    group: row.grp,
    ...(isPreparation(row.prep) ? { preparation: row.prep } : {}),
    addedSugar: isAddedSugar(row.added_sugar) ? row.added_sugar : 'unknown',
    ...(flags.has('liquid') ? { liquid: true } : {}),
    ...(flags.has('solidFat') ? { solidFat: true } : {}),
    ...(flags.has('sweetened') ? { sweetened: true } : {}),
    ...(flags.has('alcohol') ? { alcohol: true } : {}),
    nutrients,
  };
}

/**
 * Sugar is part of the carbohydrates: a food listing more sugar than carbs (sources mixed, or a data error, as in
 * 83 USDA records of v5) shows its sugar as «not available» instead of an impossible number. 0.5 g of tolerance for
 * rounding.
 */
export function plausibleSugar(sugar: number | null, carbs: number): number | undefined {
  const s = optional(sugar);
  if (s === undefined) return undefined;
  return s > carbs + 0.5 ? undefined : s;
}

/**
 * Point 78: the portions in the order the food screen offers them. The first one is what it opens with, so a food listed in
 * DEFAULT_PORTIONS gets that stored portion first; the rest keep the database order. An override that no longer matches a
 * stored portion changes nothing.
 */
export function orderPortions<T extends Pick<PortionRow, 'label_en' | 'grams'>>(foodId: string, portions: readonly T[]): T[] {
  const want = DEFAULT_PORTIONS[foodId];
  const i = want ? portions.findIndex((p) => p.label_en === want.labelEn && Math.abs(p.grams - want.grams) < 0.01) : -1;
  return i <= 0 ? portions.slice() : [portions[i]!, ...portions.slice(0, i), ...portions.slice(i + 1)];
}

/**
 * L3-46 (CL-088): USDA measures that read oddly in the Dominican Republic and Latin America: a bare amount in ounces, fluid
 * ounces, pounds, quarts or pints, a cubic or surface inch, an inch, and USDA's «Guideline amount…». Cups, spoons, units
 * (piece, slice, can, bottle, «1 cup (8 fl oz)»…) and grams stay. Read from the English label as stored.
 */
const ODD_PORTION = new RegExp(
  '^\\s*\\d[\\d.,/]*(?:\\s+\\d[\\d/]*)?\\s*(?:fl\\.?\\s?oz|oz|lbs?|cubic inch(?:es)?|surface inch(?:es)?|inch(?:es)?|quarts?|pints?|gallons?)\\b' +
    // «1 6 oz container», «6 inch sub»: a unit with its size, not an odd measure.
    '(?!\\s*(?:container|can|bottle|package|pkg|bag|jar|box|pouch|carton|cup|bar|sub|serving|piece|slice|portion|link|patty|steak|fillet)s?\\b)' +
    '|^guideline amount',
  'i',
);
export const isOddUsdaPortion = (labelEn: string): boolean => ODD_PORTION.test(labelEn);

/**
 * The portions a generic food offers: in the order of `orderPortions`, without the odd USDA measures (L3-46), except the
 * reviewed default of point 78 (a beer's «12 fl oz» can). Logged entries keep the portion they were logged with (their own
 * label and grams), so nothing already in the diary changes.
 */
export function offeredPortions<T extends Pick<PortionRow, 'label_en' | 'grams'>>(foodId: string, portions: readonly T[]): T[] {
  const want = DEFAULT_PORTIONS[foodId];
  const isDefault = (p: T) => !!want && p.label_en === want.labelEn && Math.abs(p.grams - want.grams) < 0.01;
  return orderPortions(foodId, portions).filter((p) => isDefault(p) || !isOddUsdaPortion(p.label_en));
}

/** Point 78's bar for a default serving: a food never opens on more than this (a whole roast, a whole pie). */
export const MAX_DEFAULT_PORTION_GRAMS = 400;

/**
 * L3-46: once the odd measures are gone, some foods would open on a whole roast or a whole package (over 400 g). Those open on
 * «100 g» instead; their other portions stay as choices. A reviewed default of point 78 is kept as it is.
 */
export function openWithUsualAmount<S extends { label: string; grams: number }>(foodId: string, servings: S[]): S[] {
  const first = servings[0];
  if (!first || DEFAULT_PORTIONS[foodId] || first.grams <= MAX_DEFAULT_PORTION_GRAMS) return servings;
  const i = servings.findIndex((s) => s.grams === 100 && /^100\s?g$/.test(s.label));
  return i <= 0 ? servings : [servings[i]!, ...servings.slice(0, i), ...servings.slice(i + 1)];
}

function toItem(row: FoodRow, portionRows: PortionRow[], locale: Locale): FoodItem {
  const portions = offeredPortions(row.id, portionRows);
  const sugar = plausibleSugar(row.sugar, row.carbs);
  const cookState = cookStateFromUsdaName(row.name_en);
  return {
    key: `gen:${row.id}`,
    source: 'generic',
    name: locale === 'en' ? row.name_en : row.name_es,
    per100g: {
      kcal: row.kcal,
      protein: row.protein,
      carbs: row.carbs,
      fat: row.fat,
      ...(optional(row.fiber) !== undefined ? { fiber: row.fiber! } : {}),
      ...(sugar !== undefined ? { sugar } : {}),
      ...(optional(row.sodium) !== undefined ? { sodium: row.sodium! } : {}),
    },
    ...(cookState ? { cookState } : {}),
    servings: openWithUsualAmount(row.id, [
      ...portions.map((p) => ({ label: locale === 'en' ? p.label_en : p.label_es, grams: p.grams })),
      // Foods without a USDA portion already have «100 g» (weight conversion) from the data package.
      ...(portions.some((p) => p.label_es === '100 g') ? [] : [{ label: '100 g', grams: 100 }]),
    ]),
    // The table the value comes from: USDA, or CoFID / AFCD / TACO for some verified popular foods.
    reference: row.ref ?? undefined,
    quality: qualityOf(row),
  };
}

async function portionsFor(db: Queryable, ids: string[]): Promise<Map<string, PortionRow[]>> {
  const map = new Map<string, PortionRow[]>();
  if (ids.length === 0) return map;
  const rows = await db.getAllAsync<PortionRow>(
    `SELECT food_id, label_es, label_en, grams FROM portions WHERE food_id IN (${ids.map(() => '?').join(',')}) ORDER BY rowid`,
    ...ids,
  );
  for (const r of rows) map.set(r.food_id, [...(map.get(r.food_id) ?? []), r]);
  return map;
}

/**
 * Generic foods for a search, best first: every word must start a word of the name (in either
 * language) or a synonym. Only preferred records (one per name); foods popular in the Dominican
 * Republic and Latin America first, then the FTS5 relevance (the data package's own rule).
 */
export async function searchGenericFoods(
  db: Queryable,
  query: string,
  locale: Locale,
  limit = 25,
  fts = Platform.OS !== 'web',
): Promise<FoodItem[]> {
  const words = normalizeText(query)
    .split(' ')
    .filter((w) => w.length >= 2)
    .map(singular)
    .slice(0, 6);
  if (words.length === 0) return [];
  if (fts) {
    // normalizeText leaves only letters, digits and spaces, so quoting each word is a safe FTS5 query.
    const rows = await db.getAllAsync<FoodRow>(
      `SELECT ${FOOD_COLUMNS_F} FROM buscar JOIN foods f ON f.id = buscar.id
       WHERE buscar MATCH ? AND f.preferred = 1
       ORDER BY f.popular DESC, rank LIMIT ?`,
      words.map((w) => `"${w}"*`).join(' '),
      limit,
    );
    const portions = await portionsFor(db, rows.map((r) => r.id));
    return rows.map((row) => toItem(row, portions.get(row.id) ?? [], locale));
  }
  // shortcut: expo-sqlite's web build has no FTS5, so the web keeps the LIKE search; drop it if it ever ships FTS5.
  const rows = await db.getAllAsync<FoodRow>(
    `SELECT ${FOOD_COLUMNS} FROM foods
     WHERE ${words.map(() => 'search LIKE ?').join(' AND ')} AND preferred = 1
     ORDER BY popular DESC, length(name_es) LIMIT 300`,
    ...words.map((w) => `%${w}%`),
  );
  const other: Locale = locale === 'es' ? 'en' : 'es';
  const ranked = rows
    .map((row) => {
      const name = locale === 'en' ? row.name_en : row.name_es;
      const otherName = other === 'en' ? row.name_en : row.name_es;
      const score = Math.max(matchScore(query, name) * 1.2, matchScore(query, otherName), 1);
      return { row, score };
    })
    // Popular foods first, as the phone's full-text search does (ORDER BY popular DESC, rank); then by match.
    .sort((a, b) => (b.row.popular ? 1 : 0) - (a.row.popular ? 1 : 0) || b.score - a.score)
    .slice(0, limit)
    .map((r) => r.row);
  const portions = await portionsFor(db, ranked.map((r) => r.id));
  return ranked.map((row) => toItem(row, portions.get(row.id) ?? [], locale));
}

/** One generic food by id ('US173735'), or null if it isn't in the bundled list. */
/** Generic results minus the names already shown above them (the built-in list's "Yuca frita" wins). */
export function withoutShownNames(generic: FoodItem[], shown: FoodItem[]): FoodItem[] {
  const names = new Set(shown.map((item) => normalizeText(item.name)));
  return generic.filter((item) => !names.has(normalizeText(item.name)));
}

export async function getGenericFood(db: Queryable, id: string, locale: Locale): Promise<FoodItem | null> {
  const [row] = await db.getAllAsync<FoodRow>(
    `SELECT ${FOOD_COLUMNS} FROM foods WHERE id = ?`,
    id,
  );
  if (!row) return null;
  const portions = await portionsFor(db, [id]);
  return toItem(row, portions.get(id) ?? [], locale);
}
