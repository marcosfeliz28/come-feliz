import type { Nutrients } from './types';

/**
 * Improvements 24 and 21: the food traffic light and the «Plato Come Feliz». Decisions of the owner
 * (2 October 2026): the color follows the 2026 food pyramid (Dietary Guidelines for Americans
 * 2025–2030) and how many vitamins and minerals a food brings for its calories, and it is only shown
 * for foods with enough data. Four colors, always with words (never color alone):
 *   green  «Nutre y llena»
 *   yellow «Con medida»
 *   orange «Es comida, pero no del todo saludable: mejor de vez en cuando»
 *   red    «Aporta poco y, si es frecuente, hace daño. Es tu comida: tú decides»
 * Pure functions, tested directly. The criteria are a proposal pending professional review.
 */

/** Food groups (scripts/food-groups.js for the generic list, src/data/foodGroups.ts for the built-in one). */
export const FOOD_GROUPS = ['protein', 'processed', 'dairy', 'veg', 'fruit', 'starch', 'fat', 'treat', 'drink', 'mixed', 'other'] as const;
export type FoodGroup = (typeof FOOD_GROUPS)[number];

export type Light = 'green' | 'yellow' | 'orange' | 'red';
export const LIGHTS: Light[] = ['green', 'yellow', 'orange', 'red'];

/**
 * Per 100 g; vitamin A in µg RAE, the rest in mg (fiber, sugars and saturated fat in g). Fiber, sugars
 * and sodium are only used when the food's own values lack them (built-in foods take them from their
 * USDA record).
 */
export type QualityNutrients = {
  fiber?: number;
  sugar?: number;
  sodium?: number;
  satFat?: number;
  vitA?: number;
  vitC?: number;
  calcium?: number;
  iron?: number;
  magnesium?: number;
  potassium?: number;
};

export type FoodQuality = {
  group: FoodGroup;
  /** Fried, battered or breaded. */
  fried?: boolean;
  /** Butter, lard, margarine… */
  solidFat?: boolean;
  /** Fruit in syrup, sweetened yogurt…: their sugar isn't only their own. */
  sweetened?: boolean;
  /** Beer, wine, rum… */
  alcohol?: boolean;
  nutrients?: QualityNutrients;
};

export const isFoodGroup = (v: unknown): v is FoodGroup => typeof v === 'string' && (FOOD_GROUPS as readonly string[]).includes(v);

/**
 * Daily values (US FDA, 2016) of the nutrients of the Nutrient Rich Foods index (NRF9.3, Drewnowski)
 * without vitamin E, which is missing for most foods in the data: NRF8.3.
 */
const ENCOURAGE = {
  protein: 50,
  fiber: 28,
  vitA: 900,
  vitC: 90,
  calcium: 1300,
  iron: 18,
  magnesium: 420,
  potassium: 4700,
} as const;
/** …and the three to limit: saturated fat (g), sugars (g; the data has no added sugars) and sodium (mg). */
const LIMIT = { satFat: 20, sugar: 50, sodium: 2300 } as const;

/** Below this many kcal per 100 g (water, black coffee, diet drinks) there is no color. */
export const MIN_KCAL_FOR_LIGHT = 5;

/**
 * NRF8.3 per 100 kcal: the share of the daily value of each of 8 nutrients to encourage (each up to
 * 100 %) minus the share of the maximum of the 3 to limit. Null when a value is missing. The sugar of
 * fruit, vegetables and plain dairy is their own and isn't subtracted.
 */
export function nrfScore(per100g: Nutrients, q: FoodQuality): number | null {
  const n = q.nutrients;
  if (!n || per100g.kcal < MIN_KCAL_FOR_LIGHT) return null;
  const values: Record<keyof typeof ENCOURAGE, number | undefined> = {
    protein: per100g.protein,
    fiber: per100g.fiber ?? n.fiber,
    vitA: n.vitA,
    vitC: n.vitC,
    calcium: n.calcium,
    iron: n.iron,
    magnesium: n.magnesium,
    potassium: n.potassium,
  };
  const per100kcal = 100 / per100g.kcal;
  let good = 0;
  for (const k of Object.keys(ENCOURAGE) as (keyof typeof ENCOURAGE)[]) {
    const v = values[k];
    if (v === undefined || !Number.isFinite(v)) return null;
    good += Math.min(100, ((v * per100kcal) / ENCOURAGE[k]) * 100);
  }
  const ownSugar = (q.group === 'fruit' || q.group === 'veg' || q.group === 'dairy') && !q.sweetened;
  const limits = { satFat: n.satFat, sugar: ownSugar ? 0 : (per100g.sugar ?? n.sugar), sodium: per100g.sodium ?? n.sodium };
  let bad = 0;
  for (const k of Object.keys(LIMIT) as (keyof typeof LIMIT)[]) {
    const v = limits[k];
    if (v === undefined || !Number.isFinite(v)) return null;
    bad += ((v * per100kcal) / LIMIT[k]) * 100;
  }
  return good - bad;
}

/** Color by the score alone (cut points: about the 75th, 40th and 10th percentiles of the generic list). */
export const SCORE_CUTS = { green: 35, yellow: 10, orange: -10 } as const;
/** Protein foods and dairy turn green earlier: the 2026 pyramid puts them first. */
export const PROTEIN_GREEN_FROM = 15;

const rank: Record<Light, number> = { green: 0, yellow: 1, orange: 2, red: 3 };
const atLeast = (l: Light, floor: Light): Light => (rank[l] > rank[floor] ? floor : l);
const atMost = (l: Light, cap: Light): Light => (rank[l] < rank[cap] ? cap : l);

/**
 * The traffic light of a food, or null without enough data. The score gives the color; the 2026
 * pyramid adjusts it:
 *   - unprocessed protein foods, dairy, vegetables and fruit are never orange or red (protein and
 *     dairy are green from a score of 15);
 *   - healthy fats are «con medida» (green only with a high score); butter, lard and margarine orange;
 *   - grains, bread, roots and plantains «con medida» (the pyramid makes them smaller), orange when
 *     fried or sweetened;
 *   - processed meats, sweets and snacks, and drinks with calories at most orange; alcohol red;
 *   - anything fried at most orange.
 */
export function foodLight(food: { per100g: Nutrients; quality?: FoodQuality }): Light | null {
  const q = food.quality;
  if (!q || q.group === 'other') return null;
  const score = nrfScore(food.per100g, q);
  if (score === null) return null;
  let light: Light = score >= SCORE_CUTS.green ? 'green' : score >= SCORE_CUTS.yellow ? 'yellow' : score >= SCORE_CUTS.orange ? 'orange' : 'red';
  switch (q.group) {
    case 'protein':
    case 'dairy':
      light = score >= PROTEIN_GREEN_FROM ? 'green' : atLeast(light, 'yellow');
      break;
    case 'veg':
    case 'fruit':
      light = atLeast(light, 'yellow');
      break;
    case 'fat':
      light = q.solidFat ? 'orange' : score >= SCORE_CUTS.green ? 'green' : 'yellow';
      break;
    case 'starch':
      light = q.sweetened ? atMost(light, 'orange') : 'yellow';
      break;
    case 'drink':
      light = q.alcohol ? 'red' : atMost(light, 'orange');
      break;
    case 'processed':
    case 'treat':
      light = atMost(light, 'orange');
      break;
    case 'mixed':
      break;
  }
  if (q.fried) light = atMost(light, 'orange');
  return light;
}

/* ---------- Plato Come Feliz ---------- */

/**
 * The parts of the plate, in the order of the 2025–2030 US guidelines' pyramid. Drinks aren't on the
 * plate. Foods without a group (own foods, recipes, AI photos) are «Sin clasificar»: drawn, not
 * guessed.
 */
export const PLATE_PARTS = ['protein', 'vegFruit', 'starch', 'fat', 'mixed', 'other', 'unclassified'] as const;
export type PlatePart = (typeof PLATE_PARTS)[number];

export function platePart(group: FoodGroup): PlatePart | null {
  switch (group) {
    case 'protein':
    case 'processed':
    case 'dairy':
      return 'protein';
    case 'veg':
    case 'fruit':
      return 'vegFruit';
    case 'starch':
      return 'starch';
    case 'fat':
      return 'fat';
    case 'mixed':
      return 'mixed';
    case 'drink':
      return null;
    default:
      return 'other';
  }
}

export type Plate = {
  /** Grams of each part. */
  grams: Record<PlatePart, number>;
  /** Grams on the plate, «Sin clasificar» included. */
  total: number;
  /** How many foods have no group (own foods, recipes, AI photos): their grams are «Sin clasificar». */
  unknown: number;
  hint: 'good' | 'addVeg' | 'addProtein' | 'lessStarch' | 'mixed';
};

/**
 * The plate of a meal by weight of each part (only the grams logged; nothing is estimated). Foods
 * without a group go to «Sin clasificar». No plate when nothing logged has a group. The hint looks at
 * the classified part only and describes, without judging: protein and vegetables first, roots and
 * grains in a small portion (Come Feliz's own guide, not an official recommendation).
 */
export function plateOf(items: readonly { grams: number; group: FoodGroup | null }[]): Plate | null {
  const grams = Object.fromEntries(PLATE_PARTS.map((p) => [p, 0])) as Record<PlatePart, number>;
  let unknown = 0;
  for (const i of items) {
    if (!i.group) {
      unknown++;
      if (i.grams > 0) grams.unclassified += i.grams;
      continue;
    }
    const part = platePart(i.group);
    if (part && i.grams > 0) grams[part] += i.grams;
  }
  const classified = PLATE_PARTS.reduce((s, p) => s + (p === 'unclassified' ? 0 : grams[p]), 0);
  if (classified <= 0) return null;
  const total = classified + grams.unclassified;
  let hint: Plate['hint'] = 'good';
  if (grams.mixed >= classified / 2) hint = 'mixed';
  else if (grams.vegFruit === 0) hint = 'addVeg';
  else if (grams.protein === 0) hint = 'addProtein';
  else if (grams.starch > grams.protein && grams.starch > grams.vegFruit) hint = 'lessStarch';
  return { grams, total, unknown, hint };
}
