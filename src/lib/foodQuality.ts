import type { Nutrients } from './types';

/**
 * Improvements 24 and 21: the food traffic light and the «Plato Come Feliz».
 *
 * The traffic light is an EXPERIMENTAL criterion of Come Feliz (version in CRITERIA), not a validated
 * one: an adaptation of the Nutrient Rich Foods index (NRF9.3, Drewnowski and Fulgoni) without
 * vitamin E, with the cut points and the caps below pending professional review. Four colors, always
 * with words (never color alone; src/i18n `light.*`). One function decides everything —
 * evaluateFood — and the app and the review workbook use it (src/lib/__tests__/semaforoExport.test.ts).
 *
 * Order, each step final (review of 3 October 2026):
 *   1. criteria that can't be used → no evaluation («invalid»); no group → no color;
 *   2. data that can't be right → no evaluation («invalid»); group «other» (spices, condiments) or
 *      under 5 kcal per 100 g → no color;
 *   3. alcohol (by its content or the record) → red with its own message, before anything else;
 *   4. a nutrient the score needs is missing → «incomplete», naming it (missing is not zero);
 *   5. the score: NRF8.3 per 100 kcal. Added sugars aren't in the data, so the score is a range:
 *      with none of the sugar added and with all of it added (FDA: sugars naturally in milk, fruit
 *      and vegetables are not added). Both ends get a color; if they differ → «incomplete»;
 *   6. color by the cut points; protein foods and dairy turn green from their own (experimental) cut;
 *   7. caps, never a better color than orange (experimental, pending review): drinks and juices
 *      (milk, plant drinks and broths are liquids too, judged by their group), processed meats, sweets and
 *      snacks, sweetened roots, grains and cereals, and battered, breaded or deep-fried foods;
 *   8. sodium and saturated-fat caps (16-b, December 2026; NUTRIENT_CAPS): a food «high» in either, per
 *      100 g, is never green, and a very high one never better than orange. Applied after the protein
 *      cut, so a salty cheese or a fatty dairy can't be green by its group.
 * A group never makes a color better: there are no floors (a group doesn't cancel sodium, saturated
 * fat or sugar). Frying is read from how the record says it was cooked, never from the word alone.
 */

/** Food groups (scripts/food-groups.js for the generic list, src/data/foodGroups.ts for the built-in one). */
export const FOOD_GROUPS = ['protein', 'processed', 'dairy', 'veg', 'fruit', 'starch', 'fat', 'treat', 'drink', 'plantDrink', 'mixed', 'other'] as const;
export type FoodGroup = (typeof FOOD_GROUPS)[number];

export type Light = 'green' | 'yellow' | 'orange' | 'red';
export const LIGHTS: Light[] = ['green', 'yellow', 'orange', 'red'];

/**
 * Per 100 g as eaten: fiber, sugars and saturated fat in g; sodium, vitamin C, calcium, iron,
 * magnesium and potassium in mg; vitamin A in µg RAE (NUTRIENT_UNITS). Fiber, sugars and sodium are
 * only used when the food's own values lack them. Absent = not known (never read as zero).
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

/** The nutrients of the score, in the units the data must come in (importers check their columns against these). */
export const NUTRIENT_UNITS = {
  protein: 'g',
  fiber: 'g',
  vitA: 'µg RAE',
  vitC: 'mg',
  calcium: 'mg',
  iron: 'mg',
  magnesium: 'mg',
  potassium: 'mg',
  satFat: 'g',
  sugar: 'g',
  sodium: 'mg',
} as const;
export type ScoreNutrient = keyof typeof NUTRIENT_UNITS;

/**
 * How a food was cooked, as its record says (USDA's description or the built-in recipe):
 * battered, breaded or deep-fried; fried or sautéed with fat (the fat is in its values); cooked with
 * no added fat. Absent: the record doesn't say.
 */
export type Preparation = 'deepFried' | 'fried' | 'noAddedFat';

/**
 * Whether the food's sugars are added sugars (FDA definition): 'none' = all naturally in it (plain
 * fruit, vegetables, milk, meat, 100 % juice…), 'all' = the food is a sweetener or sweetened only with
 * one (sugar, honey, syrup, regular soda), 'unknown' = some may be added. Absent = 'unknown'.
 */
export type AddedSugar = 'none' | 'all' | 'unknown';

export type FoodQuality = {
  group: FoodGroup;
  preparation?: Preparation;
  addedSugar?: AddedSugar;
  /** Beer, wine, rum… (by its alcohol content or its record). */
  alcohol?: boolean;
  /** Drunk rather than eaten (milk, juices, plant drinks…): not on the plate. */
  liquid?: boolean;
  /** Butter, lard, margarine (shown in the review; not a rule: saturated fat is in the score). */
  solidFat?: boolean;
  /** In syrup or sweetened, by its name (its added sugar is unknown; sweetened starches are capped). */
  sweetened?: boolean;
  nutrients?: QualityNutrients;
};

export const isFoodGroup = (v: unknown): v is FoodGroup => typeof v === 'string' && (FOOD_GROUPS as readonly string[]).includes(v);

export type NutrientCap = { notGreenAbove: number; orangeAbove: number };
export type NutrientCaps = { sodium: NutrientCap; satFat: NutrientCap };
/**
 * Sodium and saturated-fat caps per 100 g (16-b, experimental, pending the nutritionist's review).
 * First tier («never green»): the UK Food Standards Agency front-of-pack «high» thresholds for foods,
 * per 100 g — salt > 1.5 g (sodium > 0.6 g = 600 mg) and saturated fat > 5 g (Department of Health /
 * FSA, «Guide to creating a front of pack (FoP) nutrition label for pre-packed products sold through
 * retail outlets», 2016). Second tier («never better than orange»): Come Feliz's own experimental cut
 * (sodium > 1500 mg, saturated fat > 10 g), not an FSA value. A value exactly at a threshold doesn't cap.
 */
export const NUTRIENT_CAPS: NutrientCaps = {
  sodium: { notGreenAbove: 600, orangeAbove: 1500 },
  satFat: { notGreenAbove: 5, orangeAbove: 10 },
};

/**
 * The experimental criterion: its version and its cut points (score per 100 kcal). The general cuts
 * were set by looking at how the generic list's scores spread (October 2026): they are not clinical
 * thresholds, and the protein cut has no source. Both stay as they were, labelled experimental,
 * until a professional reviews them (docs/revision-nutricional).
 */
export type Criteria = {
  version: string;
  cuts: { green: number; yellow: number; orange: number };
  /** Protein foods and dairy are green from this score (experimental, no source). */
  proteinGreenFrom: number;
  /** Sodium and saturated-fat caps (16-b); null = without them (only to list what they change). */
  nutrientCaps: NutrientCaps | null;
};
export const CRITERIA: Criteria = {
  version: 'semaforo-experimental-2026-12-07',
  cuts: { green: 35, yellow: 10, orange: -10 },
  proteinGreenFrom: 15,
  nutrientCaps: NUTRIENT_CAPS,
};

/** What is wrong with a criterion (empty = usable): numbers, and the general cuts in order. */
export function criteriaErrors(c: Criteria): string[] {
  const errors: string[] = [];
  const values = [c.cuts.green, c.cuts.yellow, c.cuts.orange, c.proteinGreenFrom];
  if (!values.every((v) => typeof v === 'number' && Number.isFinite(v))) errors.push('cuts_not_numbers');
  else if (!(c.cuts.green > c.cuts.yellow && c.cuts.yellow > c.cuts.orange)) errors.push('cuts_out_of_order');
  return errors;
}

/** Proposed values for the cut points, as the review workbook takes them (column E of «1. Reglas»). */
export type Proposals = Partial<Record<'green' | 'yellow' | 'orange' | 'proteinGreenFrom', unknown>>;

/**
 * The criterion with the proposals that are numbers (0 too); a blank or a text keeps the current value.
 * Same rule as the workbook's formula =IF(ISNUMBER(E3),E3,B3). The result may be out of order:
 * criteriaErrors says so and evaluateFood refuses it.
 */
export function withProposals(c: Criteria, p: Proposals): Criteria {
  const pick = (v: unknown, current: number) => (typeof v === 'number' && Number.isFinite(v) ? v : current);
  const next: Criteria = {
    version: c.version,
    cuts: { green: pick(p.green, c.cuts.green), yellow: pick(p.yellow, c.cuts.yellow), orange: pick(p.orange, c.cuts.orange) },
    proteinGreenFrom: pick(p.proteinGreenFrom, c.proteinGreenFrom),
    nutrientCaps: c.nutrientCaps,
  };
  const changed =
    next.cuts.green !== c.cuts.green || next.cuts.yellow !== c.cuts.yellow || next.cuts.orange !== c.cuts.orange || next.proteinGreenFrom !== c.proteinGreenFrom;
  return changed ? { ...next, version: `${c.version}+propuesta` } : next;
}

/**
 * Daily values (US FDA, 2016) of the Nutrient Rich Foods index (NRF9.3) without vitamin E: NRF8.3.
 * Sugars to limit = ADDED sugars (DV 50 g); see AddedSugar for how the range is kept.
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
const LIMIT = { satFat: 20, sugar: 50, sodium: 2300 } as const;

/** Below this many kcal per 100 g (water, black coffee, diet drinks) there is no color. */
export const MIN_KCAL_FOR_LIGHT = 5;

/** Physical limits per 100 g: a value above them can't be right (wrong units or a typo). */
const MAX_PER_100G: Record<ScoreNutrient | 'carbs' | 'fat', number> = {
  protein: 100,
  carbs: 100,
  fat: 100,
  fiber: 100,
  sugar: 100,
  satFat: 100,
  sodium: 40_000, // table salt: about 38,800 mg
  potassium: 60_000,
  calcium: 40_000,
  iron: 1_000,
  magnesium: 30_000,
  vitC: 20_000,
  vitA: 50_000,
};

/** Every rule, in the order the engine can reach them (tests walk this list for ES/EN reason parity). */
export const RULE_IDS = [
  'invalidCriteria',
  'invalidData',
  'noGroup',
  'otherGroup',
  'lowEnergy',
  'alcohol',
  'missingNutrients',
  'addedSugarUnknown',
  'score',
  'proteinCut',
  'drinkCap',
  'processedCap',
  'treatCap',
  'sweetenedCap',
  'deepFriedCap',
  'sodiumCap',
  'satFatCap',
] as const;

export type RuleId = (typeof RULE_IDS)[number];

export type EvaluationStatus = 'complete' | 'incomplete' | 'notApplicable' | 'invalid';

export type FoodDecision = {
  status: EvaluationStatus;
  /** Only when complete. */
  light: Light | null;
  /** NRF8.3 per 100 kcal when it is one number (the added sugar is known), else null. */
  score: number | null;
  /** [all its sugar added, none added]; equal ends when the added sugar is known. */
  scoreRange: [number, number] | null;
  /** The colors at both ends of the range (for the review, also when they differ). */
  lightRange: [Light, Light] | null;
  /** The rule that decided. */
  rule: RuleId;
  /** Nutrients the score needs and the data lacks (missing ≠ zero). */
  missing: ScoreNutrient[];
  /** Wrong values (for 'invalidData'). */
  problems: string[];
  version: string;
};

type NoColorRule = 'invalidCriteria' | 'invalidData' | 'noGroup' | 'otherGroup' | 'lowEnergy' | 'missingNutrients' | 'addedSugarUnknown';
type ColorRule = Exclude<RuleId, NoColorRule>;

/** Stable explanation keys and data; the UI supplies localized wording, not policy. */
export type FoodEvaluationReason =
  | { kind: 'color'; key: `light.rule.${ColorRule}` }
  | { kind: 'noColor'; key: `light.none.${NoColorRule}`; detailKey?: 'light.noGroupHint' }
  | { kind: 'missing'; key: 'light.none.missingNutrients'; detailKey: 'light.missing'; nutrients: readonly ScoreNutrient[] }
  | { kind: 'range'; key: 'light.none.addedSugarUnknown'; detailKey: 'light.sugarRange'; colors: readonly [Light, Light] };

export type FoodEvaluation = FoodDecision & { reason: FoodEvaluationReason };

type Food = { per100g: Nutrients; quality?: FoodQuality };

const RANK: Record<Light, number> = { green: 0, yellow: 1, orange: 2, red: 3 };
/** Never a better color than `cap`. */
const capAt = (l: Light, cap: Light): Light => (RANK[l] < RANK[cap] ? cap : l);

/** The values of the score, from the food's own values first, then its nutrient record. */
export function scoreValues(food: Food): Record<ScoreNutrient, number | undefined> {
  return scoreInputs(food.per100g, food.quality?.nutrients ?? {});
}

function scoreInputs(per100g: Nutrients, n: QualityNutrients): Record<ScoreNutrient, number | undefined> {
  return {
    protein: per100g.protein,
    fiber: per100g.fiber ?? n.fiber,
    vitA: n.vitA,
    vitC: n.vitC,
    calcium: n.calcium,
    iron: n.iron,
    magnesium: n.magnesium,
    potassium: n.potassium,
    satFat: n.satFat,
    sugar: per100g.sugar ?? n.sugar,
    sodium: per100g.sodium ?? n.sodium,
  };
}

/** Values that can't be right: negative, not numbers, above physical limits, or parts above their whole. */
function dataProblems(per100g: Nutrients, v: Record<ScoreNutrient, number | undefined>): string[] {
  const problems: string[] = [];
  const check = (key: ScoreNutrient | 'carbs' | 'fat' | 'kcal', value: unknown) => {
    if (value === undefined) return;
    if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) problems.push(`${key}_invalid`);
    else if (key !== 'kcal' && value > MAX_PER_100G[key]) problems.push(`${key}_too_high`);
  };
  check('kcal', per100g.kcal);
  check('carbs', per100g.carbs);
  check('fat', per100g.fat);
  for (const k of Object.keys(v) as ScoreNutrient[]) check(k, v[k]);
  if (per100g.kcal > 902) problems.push('kcal_too_high');
  const macros = (per100g.protein ?? 0) + (per100g.carbs ?? 0) + (per100g.fat ?? 0);
  if (Number.isFinite(macros) && macros > 101) problems.push('macros_over_100g');
  // A part can't weigh more than its whole (half a gram of rounding allowed): typical of mg given as g.
  if (v.satFat !== undefined && Number.isFinite(per100g.fat) && v.satFat > per100g.fat + 0.5) problems.push('satFat_over_fat');
  if (v.sugar !== undefined && Number.isFinite(per100g.carbs) && v.sugar > per100g.carbs + 0.5) problems.push('sugar_over_carbs');
  return problems;
}

/** NRF8.3 per 100 kcal with `added` grams of added sugar per 100 g. */
function nrf(per100g: Nutrients, v: Record<ScoreNutrient, number | undefined>, added: number): number {
  const per100kcal = 100 / per100g.kcal;
  let good = 0;
  for (const k of Object.keys(ENCOURAGE) as (keyof typeof ENCOURAGE)[]) good += Math.min(100, ((v[k]! * per100kcal) / ENCOURAGE[k]) * 100);
  const bad = ((v.satFat! * per100kcal) / LIMIT.satFat) * 100 + ((added * per100kcal) / LIMIT.sugar) * 100 + ((v.sodium! * per100kcal) / LIMIT.sodium) * 100;
  return Math.round((good - bad) * 10) / 10;
}

/** Color of one score, and the rule that set it. */
function colorOf(score: number, q: FoodQuality, c: Criteria, v: Pick<Record<ScoreNutrient, number | undefined>, 'sodium' | 'satFat'>): { light: Light; rule: RuleId } {
  let light: Light = score >= c.cuts.green ? 'green' : score >= c.cuts.yellow ? 'yellow' : score >= c.cuts.orange ? 'orange' : 'red';
  let rule: RuleId = 'score';
  if ((q.group === 'protein' || q.group === 'dairy') && light !== 'green' && score >= c.proteinGreenFrom) {
    light = 'green';
    rule = 'proteinCut';
  }
  const cap = (applies: boolean, id: RuleId, level: Light = 'orange') => {
    if (!applies) return;
    const capped = capAt(light, level);
    if (capped !== light) {
      light = capped;
      rule = id;
    }
  };
  // Group and format are separate: a liquid milk is dairy AND a drink. Precedence (explicit): the group
  // «drink» (coconut water, sodas, coffee with sugar…) and juices (fruit or vegetables, liquid) at most
  // orange; milk, plant drinks and broths are judged by their group.
  cap(q.group === 'drink' || (q.liquid === true && (q.group === 'fruit' || q.group === 'veg')), 'drinkCap');
  cap(q.group === 'processed', 'processedCap');
  cap(q.group === 'treat', 'treatCap');
  // Kept from the first version: roots, grains and cereals sweetened by their name (granola, frosted cereals).
  cap(q.group === 'starch' && q.sweetened === true, 'sweetenedCap');
  cap(q.preparation === 'deepFried', 'deepFriedCap');
  // 16-b: after the group caps, so a processed meat or a fried food keeps its own reason when both apply.
  const nutrientCap = (value: number | undefined, limits: NutrientCap | undefined, id: RuleId) => {
    if (value === undefined || !limits) return;
    cap(value > limits.orangeAbove, id, 'orange');
    cap(value > limits.notGreenAbove, id, 'yellow');
  };
  nutrientCap(v.sodium, c.nutrientCaps?.sodium, 'sodiumCap');
  nutrientCap(v.satFat, c.nutrientCaps?.satFat, 'satFatCap');
  return { light, rule };
}

/** The traffic light of a food, with the decision trace in the order documented above. */
function decideFood(food: Food, c: Criteria): FoodDecision {
  const base = { light: null, score: null, scoreRange: null, lightRange: null, missing: [] as ScoreNutrient[], problems: [] as string[], version: c.version };
  if (criteriaErrors(c).length > 0) return { ...base, status: 'invalid', rule: 'invalidCriteria', problems: criteriaErrors(c) };
  const q = food.quality;
  if (!q || !isFoodGroup(q.group)) return { ...base, status: 'notApplicable', rule: 'noGroup' };
  const v = scoreInputs(food.per100g, q.nutrients ?? {});
  const problems = dataProblems(food.per100g, v);
  if (problems.length > 0) return { ...base, status: 'invalid', rule: 'invalidData', problems };
  if (q.group === 'other') return { ...base, status: 'notApplicable', rule: 'otherGroup' };
  if (!(food.per100g.kcal >= MIN_KCAL_FOR_LIGHT)) return { ...base, status: 'notApplicable', rule: 'lowEnergy' };
  if (q.alcohol) return { ...base, status: 'complete', light: 'red', rule: 'alcohol' };

  const addedSugar = q.addedSugar ?? 'unknown';
  const needed = (Object.keys(NUTRIENT_UNITS) as ScoreNutrient[]).filter((k) => k !== 'sugar' || addedSugar !== 'none');
  const missing = needed.filter((k) => v[k] === undefined);
  if (missing.length > 0) return { ...base, status: 'incomplete', rule: 'missingNutrients', missing };

  const lo = nrf(food.per100g, v, addedSugar === 'none' ? 0 : v.sugar!);
  const hi = nrf(food.per100g, v, addedSugar === 'all' ? v.sugar! : 0);
  const atLo = colorOf(lo, q, c, v);
  const atHi = colorOf(hi, q, c, v);
  const scoreRange: [number, number] = [lo, hi];
  const lightRange: [Light, Light] = [atLo.light, atHi.light];
  if (atLo.light !== atHi.light) return { ...base, status: 'incomplete', rule: 'addedSugarUnknown', scoreRange, lightRange };
  // Same color at both ends: the rule is the special one if it acted at either end (it was needed there).
  const rule = atLo.rule !== 'score' ? atLo.rule : atHi.rule;
  return { ...base, status: 'complete', light: atLo.light, rule, score: lo === hi ? lo : null, scoreRange, lightRange };
}

/** The reason of a decision (exported for the ES/EN parity test). */
export function explainDecision(e: FoodDecision): FoodEvaluationReason {
  switch (e.rule) {
    case 'missingNutrients':
      return { kind: 'missing', key: 'light.none.missingNutrients', detailKey: 'light.missing', nutrients: e.missing };
    case 'addedSugarUnknown':
      return e.lightRange
        ? { kind: 'range', key: 'light.none.addedSugarUnknown', detailKey: 'light.sugarRange', colors: e.lightRange }
        : { kind: 'noColor', key: 'light.none.addedSugarUnknown' };
    case 'noGroup':
      return { kind: 'noColor', key: 'light.none.noGroup', detailKey: 'light.noGroupHint' };
    case 'invalidCriteria':
    case 'invalidData':
    case 'otherGroup':
    case 'lowEnergy':
      return { kind: 'noColor', key: `light.none.${e.rule}` };
    default:
      return { kind: 'color', key: `light.rule.${e.rule}` };
  }
}

/** One decision + its reproducible reason, for lists, detail, and review exports. */
export function evaluateFood(food: Food, c: Criteria = CRITERIA): FoodEvaluation {
  const decision = decideFood(food, c);
  return { ...decision, reason: explainDecision(decision) };
}

/** The color alone (null unless the evaluation is complete). */
export function foodLight(food: Food, c: Criteria = CRITERIA): Light | null {
  return evaluateFood(food, c).light;
}

/* ---------- Plato Come Feliz ---------- */

/**
 * The parts of the plate, in the order of the 2025–2030 US guidelines' pyramid. What is drunk (milk,
 * juices, drinks) isn't on the plate. Foods without a group (own foods, AI photos, recipes without
 * known ingredients) are «Sin clasificar»: drawn and counted, never guessed or left out.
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
    case 'plantDrink':
      return null;
    default:
      return 'other';
  }
}

/** One logged food for the plate: its grams, its group (null = unknown) and whether it is drunk. */
export type PlateItem = { grams: number; group: FoodGroup | null; liquid?: boolean; recipe?: string };

export type Plate = {
  /** Grams of each part. */
  grams: Record<PlatePart, number>;
  /** Grams on the plate, «Sin clasificar» included (what is drunk is not). */
  total: number;
  /** Grams with a known part. */
  classified: number;
  /** Whole percentage of the plate's grams that is classified, rounded down (never overstated). */
  classifiedPct: number;
  /** True when every gram on the plate is classified: only then can the plate be judged as a whole. */
  complete: boolean;
  /** How many logged foods have no group, or recipes with an ingredient of unknown group: their grams are «Sin clasificar». */
  unknown: number;
  /** Grams left off the plate because they are drunk. */
  drunk: number;
  /** Recipes split into their ingredients (their names). */
  recipes: string[];
  /**
   * Computed on the classified grams only. With unclassified grams the screen says it can't tell
   * whether the meal is balanced and words the hint as a fact about the classified part.
   */
  hint: 'good' | 'addVeg' | 'addProtein' | 'addFat' | 'lessStarch' | 'mixed' | 'none';
};

/**
 * A recipe eaten as `grams` (of the finished dish), split among its ingredients by their raw weight.
 * Liquid ingredients (water, broth, milk…) are left out of the split: their weight is already in the
 * cooked dish (absorbed or evaporated), so counting it again would count it twice. If every
 * ingredient is a liquid, the dish is drunk. An approximation, labelled as such on screen: raw weights,
 * no yield factor per ingredient. The cooked weight changes the grams of a serving, not the split.
 */
export function recipePlateItems(grams: number, recipe: { name: string; items: readonly { grams: number; group: FoodGroup | null; liquid?: boolean }[] }): PlateItem[] {
  const solid = recipe.items.filter((i) => i.grams > 0 && !i.liquid);
  const raw = solid.reduce((s, i) => s + i.grams, 0);
  if (!(grams > 0)) return [];
  if (raw <= 0) return [{ grams, group: null, liquid: recipe.items.length > 0 && recipe.items.every((i) => i.liquid), recipe: recipe.name }];
  return solid.map((i) => ({ grams: (grams * i.grams) / raw, group: i.group, recipe: recipe.name }));
}

/**
 * What the plate card says (i18n keys), from the plate alone: a verdict only when every gram is
 * classified; otherwise that balance can't be told, and a fact about the classified part.
 */
export function plateMessage(plate: Plate): string[] {
  if (plate.complete) return [`plate.hint.${plate.hint}`];
  if (plate.hint === 'none') return ['plate.partial.none'];
  return ['plate.partial.lead', `plate.partial.${plate.hint}`];
}

/**
 * The plate of a meal by the weight of each part: only the grams logged, not their calories nor the
 * room they take on a plate. Foods without a group go to «Sin clasificar» and stay in the total. No
 * plate when nothing is on it (nothing logged, or only drinks). The hint describes the classified part
 * without judging it: protein, vegetables and a fat, roots and grains in a small portion (Come Feliz's
 * own guide, not an official recommendation; the fat was added by the owner on 5 October 2026).
 */
export function plateOf(items: readonly PlateItem[]): Plate | null {
  const grams = Object.fromEntries(PLATE_PARTS.map((p) => [p, 0])) as Record<PlatePart, number>;
  let unknown = 0;
  let drunk = 0;
  const recipes = new Set<string>();
  // A recipe with ingredients of unknown group counts once, as one logged food.
  const recipesWithUnknown = new Set<string>();
  for (const i of items) {
    if (!(i.grams > 0)) continue;
    if (i.recipe) recipes.add(i.recipe);
    if (i.liquid) {
      drunk += i.grams;
      continue;
    }
    if (!i.group) {
      if (i.recipe) recipesWithUnknown.add(i.recipe);
      else unknown++;
      grams.unclassified += i.grams;
      continue;
    }
    const part = platePart(i.group);
    if (part) grams[part] += i.grams;
    else drunk += i.grams;
  }
  unknown += recipesWithUnknown.size;
  const classified = PLATE_PARTS.reduce((s, p) => s + (p === 'unclassified' ? 0 : grams[p]), 0);
  const total = classified + grams.unclassified;
  if (total <= 0) return null;
  let hint: Plate['hint'] = 'good';
  if (classified <= 0) hint = 'none';
  else if (grams.mixed >= classified / 2) hint = 'mixed';
  else if (grams.vegFruit === 0) hint = 'addVeg';
  else if (grams.protein === 0) hint = 'addProtein';
  else if (grams.fat === 0) hint = 'addFat';
  else if (grams.starch > grams.protein && grams.starch > grams.vegFruit) hint = 'lessStarch';
  const complete = grams.unclassified === 0;
  return {
    grams,
    total,
    classified,
    classifiedPct: complete ? 100 : Math.floor((classified / total) * 100),
    complete,
    unknown,
    drunk,
    recipes: [...recipes],
    hint,
  };
}
