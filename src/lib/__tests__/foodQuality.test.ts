/// <reference types="jest" />
/*
 * The traffic light (improvement 24, experimental criterion reviewed on 3 October 2026) and the
 * Plato Come Feliz (improvement 21): the documented rules on made-up foods with known scores, then
 * the cases of the review (P1, P6) on real records of the bundled generic list and the built-in list.
 * Each expected value comes from the rule as documented in src/lib/foodQuality.ts, not from what the
 * screen showed before.
 */
import { GROUPED_IDS, localFoodGroup } from '../../data/foodGroups';
import { LOCAL_FOODS } from '../../data/foods-latam';
import { CRITERIA, criteriaErrors, evaluateFood, foodLight, NUTRIENT_UNITS, withProposals, type Criteria, type FoodGroup, type FoodQuality } from '../foodQuality';
import { formatNumber, percentsTo100 } from '../format';
import { macroEnergyShare } from '../nutrition';
import { qualityOf, type FoodRow } from '../genericFoods';
import { localFoodToItem } from '../search';

/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins; the app's tsconfig has no Node types */
const { DatabaseSync } = require('node:sqlite') as {
  DatabaseSync: new (file: string, opts: { readOnly: boolean }) => { prepare(sql: string): { get(...p: unknown[]): unknown; all(...p: unknown[]): unknown[] } };
};
/* eslint-enable @typescript-eslint/no-require-imports */

/* ---------- Made-up foods with a score we can compute by hand ---------- */

// 100 kcal per 100 g and every other nutrient zero: score = 2 × protein − 5 × saturated fat.
const ZERO = { fiber: 0, sugar: 0, sodium: 0, satFat: 0, vitA: 0, vitC: 0, calcium: 0, iron: 0, magnesium: 0, potassium: 0 };
const scored = (protein: number, satFat = 0, quality: Partial<FoodQuality> = {}) => ({
  per100g: { kcal: 100, protein, carbs: quality.nutrients?.sugar ?? 0, fat: satFat + 1 },
  quality: { group: 'veg' as FoodGroup, addedSugar: 'none' as const, ...quality, nutrients: { ...ZERO, satFat, ...quality.nutrients } },
});

describe('the score and its cut points (experimental: 35 / 10 / −10)', () => {
  it('the hand-computed score', () => {
    expect(evaluateFood(scored(20)).score).toBe(40);
    expect(evaluateFood(scored(0, 3)).score).toBe(-15);
    expect(CRITERIA.version).toMatch(/experimental/);
  });

  it('exact cuts and the values just above and below each one', () => {
    const light = (protein: number, satFat = 0) => evaluateFood(scored(protein, satFat)).light;
    expect(light(17.55)).toBe('green'); // 35.1
    expect(light(17.5)).toBe('green'); // 35: the cut itself is green
    expect(light(17.45)).toBe('yellow'); // 34.9
    expect(light(5.05)).toBe('yellow'); // 10.1
    expect(light(5)).toBe('yellow'); // 10
    expect(light(4.95)).toBe('orange'); // 9.9
    expect(light(0, 1.98)).toBe('orange'); // −9.9
    expect(light(0, 2)).toBe('orange'); // −10
    expect(light(0, 2.02)).toBe('red'); // −10.1
  });

  it('protein foods and dairy green from 15 (an experimental parameter); changing it changes those foods only', () => {
    const protein = (p: number, c?: Criteria) => evaluateFood(scored(p, 0, { group: 'protein' }), c);
    expect(protein(7.5)).toMatchObject({ light: 'green', rule: 'proteinCut' }); // 15
    expect(protein(7.45)).toMatchObject({ light: 'yellow', rule: 'score' }); // 14.9
    expect(evaluateFood(scored(7.5, 0, { group: 'dairy' })).rule).toBe('proteinCut');
    expect(evaluateFood(scored(7.5, 0, { group: 'veg' })).light).toBe('yellow');
    const at20 = withProposals(CRITERIA, { proteinGreenFrom: 20 });
    expect(protein(7.5, at20).light).toBe('yellow');
    expect(protein(10, at20)).toMatchObject({ light: 'green', rule: 'proteinCut' }); // 20
    expect(evaluateFood(scored(10, 0, { group: 'veg' }), at20).light).toBe('yellow');
  });

  it('proposals: blank keeps the current value, 0 and negatives are kept, out of order is refused', () => {
    expect(withProposals(CRITERIA, { green: '', yellow: null, orange: undefined })).toEqual(CRITERIA);
    expect(withProposals(CRITERIA, { green: 'cuarenta' })).toEqual(CRITERIA);
    const zero = withProposals(CRITERIA, { yellow: 0 });
    expect(zero.cuts).toEqual({ green: 35, yellow: 0, orange: -10 });
    expect(zero.version).toBe(`${CRITERIA.version}+propuesta`);
    expect(evaluateFood(scored(0.5), zero).light).toBe('yellow'); // 1 ≥ 0
    const negative = withProposals(CRITERIA, { orange: -20 });
    expect(criteriaErrors(negative)).toEqual([]);
    expect(evaluateFood(scored(0, 3), negative).light).toBe('orange'); // −15 ≥ −20
    const disordered = withProposals(CRITERIA, { green: 5 });
    expect(criteriaErrors(disordered)).toEqual(['cuts_out_of_order']);
    expect(evaluateFood(scored(20), disordered)).toMatchObject({ status: 'invalid', light: null, rule: 'invalidCriteria' });
    expect(criteriaErrors({ ...CRITERIA, cuts: { ...CRITERIA.cuts, yellow: Number.NaN } })).toEqual(['cuts_not_numbers']);
  });
});

describe('what the score needs: missing is not zero', () => {
  it('a missing nutrient makes the evaluation incomplete and names it; zero is a value', () => {
    const missing = scored(20);
    delete (missing.quality.nutrients as Partial<typeof ZERO>).vitA;
    expect(evaluateFood(missing)).toMatchObject({ status: 'incomplete', light: null, rule: 'missingNutrients', missing: ['vitA'] });
    expect(evaluateFood(scored(20))).toMatchObject({ status: 'complete', light: 'green' });
    // Nothing known but the macronutrients: all the rest is missing (sugars too: their basis is unknown).
    expect(evaluateFood({ per100g: { kcal: 100, protein: 5, carbs: 10, fat: 1 }, quality: { group: 'veg' } }).missing).toEqual(
      Object.keys(NUTRIENT_UNITS).filter((k) => k !== 'protein'),
    );
  });

  it('an incomplete result is never a color, whatever its partial score', () => {
    const veryRich = scored(40);
    delete (veryRich.quality.nutrients as Partial<typeof ZERO>).sodium;
    expect(foodLight(veryRich)).toBeNull();
  });

  it('sugars: «none» doesn’t need them; unknown gives a range and no color when its ends differ', () => {
    const noSugar = scored(20);
    delete (noSugar.quality.nutrients as Partial<typeof ZERO>).sugar;
    expect(evaluateFood(noSugar).status).toBe('complete');
    noSugar.quality.addedSugar = 'unknown';
    expect(evaluateFood(noSugar).missing).toEqual(['sugar']);
    // 20 g of sugar per 100 kcal: −40 if all of it is added, 0 if none is.
    const sweet = (addedSugar: 'none' | 'all' | 'unknown') => evaluateFood(scored(20, 0, { addedSugar, nutrients: { sugar: 20 } }));
    expect(sweet('none')).toMatchObject({ status: 'complete', score: 40, scoreRange: [40, 40], light: 'green' });
    expect(sweet('all')).toMatchObject({ status: 'complete', score: 0, scoreRange: [0, 0], light: 'orange' });
    expect(sweet('unknown')).toMatchObject({ status: 'incomplete', light: null, rule: 'addedSugarUnknown', scoreRange: [0, 40], lightRange: ['orange', 'green'] });
    // Same color at both ends: complete, with no single score.
    expect(evaluateFood(scored(20, 0, { addedSugar: 'unknown', nutrients: { sugar: 1 } }))).toMatchObject({ status: 'complete', light: 'green', score: null, scoreRange: [38, 40] });
  });

  it('no color for zero or very low energy, foods without a group or in «other»', () => {
    expect(evaluateFood({ ...scored(0), per100g: { kcal: 0, protein: 0, carbs: 0, fat: 0 } })).toMatchObject({ status: 'notApplicable', rule: 'lowEnergy' });
    expect(evaluateFood({ ...scored(0), per100g: { kcal: 4.9, protein: 0, carbs: 1, fat: 0 } }).rule).toBe('lowEnergy');
    expect(evaluateFood({ ...scored(0), per100g: { kcal: 5, protein: 0, carbs: 1, fat: 0.1 } }).status).toBe('complete');
    expect(evaluateFood({ per100g: scored(10).per100g }).rule).toBe('noGroup');
    expect(evaluateFood(scored(10, 0, { group: 'other' })).rule).toBe('otherGroup');
  });
});

describe('invalid data and incompatible units', () => {
  const invalid = (per100g: Partial<ReturnType<typeof scored>['per100g']>, nutrients: Partial<typeof ZERO> = {}) => {
    const f = scored(10, 1, { nutrients });
    return evaluateFood({ ...f, per100g: { ...f.per100g, ...per100g } });
  };

  it('negative, not a number, or more than 100 g of macronutrients in 100 g', () => {
    expect(invalid({}, { sodium: -1 })).toMatchObject({ status: 'invalid', light: null, rule: 'invalidData', problems: ['sodium_invalid'] });
    expect(invalid({}, { vitC: Number.NaN }).problems).toEqual(['vitC_invalid']);
    expect(invalid({ kcal: 950 }).problems).toEqual(['kcal_too_high']);
    expect(invalid({ carbs: 95 }).problems).toEqual(['macros_over_100g']);
  });

  it('values in the wrong unit: saturated fat in mg, vitamin A in IU, sugars above the carbohydrates', () => {
    expect(invalid({}, { satFat: 1500 }).problems).toEqual(['satFat_too_high', 'satFat_over_fat']);
    expect(invalid({}, { vitA: 60_000 }).problems).toEqual(['vitA_too_high']);
    expect(invalid({ carbs: 5 }, { sugar: 9 }).problems).toEqual(['sugar_over_carbs']);
  });

  it('the generic list takes vitamin A only in µg RAE and per 100 g, and never makes up a missing value', () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { qualityColumns } = require('../../../scripts/build-generic-foods.js') as { qualityColumns: (f: Record<string, string>) => Record<string, unknown> };
    const row = { categoria_es: 'Vegetales y productos de vegetales', nombre_es: 'Zanahorias, crudas', nombre_en: 'Carrots, raw', fuente: 'USDA_SR_Legacy' };
    expect(qualityColumns({ ...row, vit_a_rae_ug: '835', grasa_saturada_g: '0.04' })).toMatchObject({ vit_a: 835, sat_fat: 0.04, data_set: 'SR Legacy' });
    // A value in IU (another column) is not converted: vitamin A stays missing.
    expect(qualityColumns({ ...row, vit_a_iu: '16706' })).toMatchObject({ vit_a: null, sat_fat: null, potassium: null });
    expect(NUTRIENT_UNITS).toMatchObject({ vitA: 'µg RAE', sodium: 'mg', satFat: 'g', sugar: 'g' });
  });
});

describe('group and format: rules that cap, and none that lift', () => {
  it('a group never makes a color better: no floors for protein, dairy, vegetables, fruit, fats or roots', () => {
    for (const group of ['protein', 'dairy', 'veg', 'fruit', 'fat', 'starch'] as const) expect(evaluateFood(scored(0, 3, { group })).light).toBe('red');
  });

  it('roots and grains get the color of their score: no fixed yellow, no green by name', () => {
    expect(evaluateFood(scored(20, 0, { group: 'starch' })).light).toBe('green');
    expect(evaluateFood(scored(4, 0, { group: 'starch' })).light).toBe('orange');
  });

  it('liquids other than milk and plant drinks at most orange; milk and plant drinks by their group', () => {
    expect(evaluateFood(scored(20, 0, { group: 'drink', liquid: true }))).toMatchObject({ light: 'orange', rule: 'drinkCap' });
    expect(evaluateFood(scored(20, 0, { group: 'fruit', liquid: true }))).toMatchObject({ light: 'orange', rule: 'drinkCap' });
    expect(evaluateFood(scored(20, 0, { group: 'veg', liquid: true })).rule).toBe('drinkCap');
    expect(evaluateFood(scored(20, 0, { group: 'dairy', liquid: true }))).toMatchObject({ light: 'green', rule: 'score' });
    expect(evaluateFood(scored(20, 0, { group: 'plantDrink', liquid: true }))).toMatchObject({ light: 'green', rule: 'score' });
    // A broth is a liquid (off the plate) but a mixed dish: judged by its score.
    expect(evaluateFood(scored(20, 0, { group: 'mixed', liquid: true }))).toMatchObject({ light: 'green', rule: 'score' });
  });

  it('processed meats, sweets and snacks at most orange; sweetened roots, grains and cereals too (kept from the first version)', () => {
    expect(evaluateFood(scored(20, 0, { group: 'processed' })).rule).toBe('processedCap');
    expect(evaluateFood(scored(20, 0, { group: 'treat' })).rule).toBe('treatCap');
    expect(evaluateFood(scored(0, 3, { group: 'treat' })).light).toBe('red');
    expect(evaluateFood(scored(20, 0, { group: 'starch', sweetened: true }))).toMatchObject({ light: 'orange', rule: 'sweetenedCap' });
    expect(evaluateFood(scored(20, 0, { group: 'fruit', sweetened: true })).light).toBe('green');
    // Fortified corn flakes: green by their score, orange because they are sweetened.
    expect(local('b-corn-flakes')).toMatchObject({ light: 'orange', rule: 'sweetenedCap' });
  });

  it('cooking: deep-fried, battered or breaded at most orange; pan-fried with its fat counted and no added fat by score', () => {
    expect(evaluateFood(scored(20, 0, { preparation: 'deepFried' }))).toMatchObject({ light: 'orange', rule: 'deepFriedCap' });
    expect(evaluateFood(scored(20, 0, { preparation: 'fried' }))).toMatchObject({ light: 'green', rule: 'score' });
    expect(evaluateFood(scored(20, 0, { preparation: 'noAddedFat' }))).toMatchObject({ light: 'green', rule: 'score' });
  });

  it('alcohol: red with its own rule, before everything else (also before missing values)', () => {
    expect(evaluateFood({ per100g: { kcal: 230, protein: 0, carbs: 0, fat: 0 }, quality: { group: 'drink', liquid: true, alcohol: true } })).toMatchObject({
      status: 'complete',
      light: 'red',
      rule: 'alcohol',
    });
  });
});

/* ---------- Real records: the review's cases ---------- */

const db = new DatabaseSync('assets/data/generic-foods.db', { readOnly: true });
const genericRow = (id: string) => {
  const row = db.prepare('SELECT * FROM foods WHERE id = ?').get(id) as FoodRow | undefined;
  if (!row) throw new Error(`not in the list: ${id}`);
  return row;
};
const generic = (id: string) => {
  const row = genericRow(id);
  const per100g = { kcal: row.kcal, protein: row.protein, carbs: row.carbs, fat: row.fat, fiber: row.fiber ?? undefined, sugar: row.sugar ?? undefined, sodium: row.sodium ?? undefined };
  const quality = qualityOf(row);
  return { quality, ...evaluateFood({ per100g, quality }) };
};
const local = (id: string) => {
  const f = LOCAL_FOODS.find((x) => x.id === id);
  if (!f) throw new Error(id);
  const item = localFoodToItem(f, 'es');
  return { quality: item.quality, ...evaluateFood(item) };
};
/** What must match for two records to get «the same treatment». */
const treatment = (r: ReturnType<typeof generic>) => ({ group: r.quality?.group, liquid: r.quality?.liquid ?? false, rule: r.rule, light: r.light });

describe('P1: the five inconsistencies of the review', () => {
  it('coconut water: a drink in both lists (it was a fat in the generic one), same rule and color', () => {
    const expected = { group: 'drink', liquid: true, rule: 'drinkCap', light: 'orange' };
    for (const id of ['US170174', 'US174831', 'US2707572']) expect(treatment(generic(id))).toEqual(expected);
    expect(treatment(local('dr-agua-coco'))).toEqual(expected);
    // Sweetened: its added sugar is unknown, the cap decides at both ends.
    expect(generic('US2707573')).toMatchObject({ status: 'complete', light: 'orange', rule: 'drinkCap', quality: { addedSugar: 'unknown' } });
  });

  it('butter: a fat in both lists (the generic one called it dairy), by its score', () => {
    for (const r of [generic('US173410'), generic('US173430'), local('b-mantequilla')]) {
      expect(r).toMatchObject({ status: 'complete', light: 'red', rule: 'score', quality: { group: 'fat', solidFat: true } });
    }
  });

  it('oat and unsweetened almond drinks: the same group and rules; their nutrients set the color', () => {
    const oat = generic('US2705412');
    const almond = generic('US174832');
    expect(oat.quality).toMatchObject({ group: 'plantDrink', liquid: true, addedSugar: 'unknown' });
    expect(almond.quality).toMatchObject({ group: 'plantDrink', liquid: true, addedSugar: 'none' });
    expect([oat.rule, almond.rule]).toEqual(['score', 'score']);
    // Different results are justified by the values: oat 25.7–34.8, unsweetened almond 110.3 (fortified, 15 kcal).
    expect(oat).toMatchObject({ light: 'yellow', scoreRange: [25.7, 34.8] });
    expect(almond).toMatchObject({ light: 'green', score: 110.3 });
  });

  it('sweetened coconut and fruit in syrup: their group no longer protects them', () => {
    expect(generic('US168586')).toMatchObject({ status: 'complete', light: 'red', quality: { group: 'fat', addedSugar: 'unknown' } });
    expect(generic('US168178')).toMatchObject({ status: 'incomplete', light: null, rule: 'addedSugarUnknown', lightRange: ['red', 'yellow'], quality: { group: 'fruit', sweetened: true } });
    // Data package v2.1: its macros are TACO's verified value; USDA's sugar (18.64 g, above TACO's 16.88 g
    // carbs) is hidden since 7 November 2026, so it is incomplete and gets no light.
    expect(generic('US169112')).toMatchObject({ status: 'incomplete', light: null, rule: 'missingNutrients', quality: { group: 'fruit', sweetened: true } });
  });

  it('an egg fried with no added fat is not treated as fried: same as a hard-boiled egg', () => {
    const noFat = generic('US2707156');
    expect(noFat.quality?.preparation).toBe('noAddedFat');
    expect(treatment(noFat)).toEqual(treatment(generic('US173424')));
    expect(noFat).toMatchObject({ light: 'green', rule: 'proteinCut' });
    // Fried in a pan with oil: its fat is in its values, no cap (it is not deep-fried).
    expect(local('do-huevo-frito')).toMatchObject({ light: 'green', quality: { preparation: 'fried' } });
  });
});

describe('P6: more cases, and when different preparations must differ', () => {
  it('lemon juice: a fruit juice in every data set (FNDDS files it as a condiment), capped as a liquid', () => {
    expect(treatment(generic('US167747'))).toEqual({ group: 'fruit', liquid: true, rule: 'drinkCap', light: 'orange' });
    expect(treatment(generic('US2709181'))).toEqual(treatment(generic('US167747')));
    // The app's own «Limón (jugo)» is lime juice: the same treatment.
    expect(treatment(local('fr-limon'))).toEqual(treatment(generic('US167747')));
    // The whole lemon is eaten, not drunk: green by its score. The difference is the (experimental) liquid cap.
    expect(generic('US167746')).toMatchObject({ light: 'green', rule: 'score', quality: { group: 'fruit' } });
  });

  it('tomato juice: a vegetable juice in both data sets (SR Legacy filed it with vegetables, without the cap)', () => {
    for (const id of ['US170545', 'US2709728']) expect(treatment(generic(id))).toEqual({ group: 'veg', liquid: true, rule: 'drinkCap', light: 'orange' });
  });

  it('oils by their own values: olive, coconut and palm are not assumed to be the same', () => {
    expect(generic('US171413')).toMatchObject({ light: 'orange', score: -7.5 });
    expect(generic('US2710182')).toMatchObject({ light: 'red', score: -46 });
    expect(generic('US171015')).toMatchObject({ light: 'red', score: -27.9 });
    // A coconut oil record without fiber and vitamins A and C: incomplete, not «zero».
    expect(generic('US330458')).toMatchObject({ status: 'incomplete', missing: ['fiber', 'vitA', 'vitC'] });
  });

  it('milk is dairy and a liquid: judged as dairy (no drink cap); a record without fiber is incomplete', () => {
    expect(generic('US171265')).toMatchObject({ light: 'green', rule: 'proteinCut', quality: { group: 'dairy', liquid: true } });
    expect(generic('US746782')).toMatchObject({ status: 'incomplete', missing: ['fiber', 'vitC'] });
  });

  it('deep-fried, the cap; water has no color', () => {
    expect(generic('US2709461')).toMatchObject({ light: 'orange', rule: 'deepFriedCap', quality: { preparation: 'deepFried' } });
    expect(local('do-tostones')).toMatchObject({ light: 'orange', rule: 'deepFriedCap' });
    expect(generic('US2710707')).toMatchObject({ status: 'notApplicable', rule: 'lowEnergy' });
  });

  it('built-in foods without a USDA record: incomplete, naming what is missing (not «no USDA record»)', () => {
    expect(local('do-mangu')).toMatchObject({ status: 'incomplete', rule: 'missingNutrients' });
    expect(local('do-mangu').missing).toContain('vitA');
    expect(local('dr-cerveza')).toMatchObject({ light: 'red', rule: 'alcohol' });
    expect(local('b-azucar')).toMatchObject({ light: 'red', quality: { addedSugar: 'all' } });
  });
});

describe('ids and lists', () => {
  it('no repeated ids, in either list', () => {
    const ids = LOCAL_FOODS.map((f) => f.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(db.prepare('SELECT id FROM foods GROUP BY id HAVING COUNT(*) > 1').all()).toEqual([]);
  });

  it('every food listed by id exists in the built-in list, and every built-in food has a group', () => {
    const ids = new Set(LOCAL_FOODS.map((f) => f.id));
    expect(GROUPED_IDS.filter((id) => !ids.has(id))).toEqual([]);
    for (const f of LOCAL_FOODS) expect(localFoodGroup(f.id, f.category).group).toBeTruthy();
  });

  it('the generic list keeps its source: data set and USDA id', () => {
    expect(genericRow('US170174')).toMatchObject({ data_set: 'SR Legacy' });
    expect(genericRow('US2707156')).toMatchObject({ data_set: 'FNDDS' });
    expect(genericRow('US2705412')).toMatchObject({ data_set: 'FNDDS' });
  });
});

describe('food groups of the generic list (scripts/food-groups.js)', () => {
  type Out = { group: string; preparation: string | null; addedSugar: string; liquid: boolean; solidFat: boolean; sweetened: boolean; alcohol: boolean };
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { groupOf } = require('../../../scripts/food-groups.js') as { groupOf: (f: { category_es: string; name_es: string; name_en?: string; alcohol_g?: string }) => Out };

  it('category first, then the name: roots and plantains are starch, avocado a fat, bacon processed', () => {
    expect(groupOf({ category_es: 'Frutas y jugos de frutas', name_es: 'Mangos, crudos' }).group).toBe('fruit');
    expect(groupOf({ category_es: 'Frutas y jugos de frutas', name_es: 'Plátanos, verdes, hervidos' }).group).toBe('starch');
    expect(groupOf({ category_es: 'Frutas y jugos de frutas', name_es: 'Aguacates, crudos' }).group).toBe('fat');
    expect(groupOf({ category_es: 'Productos lácteos y huevos', name_es: 'Huevo, entero, cocido, duro' }).group).toBe('protein');
    expect(groupOf({ category_es: 'Productos lácteos y huevos', name_es: 'Queso Oaxaca, sólido' }).group).toBe('dairy');
    expect(groupOf({ category_es: 'Productos de cerdo', name_es: 'Tocineta (bacon), cruda' }).group).toBe('processed');
    expect(groupOf({ category_es: 'Vegetales y productos de vegetales', name_es: 'Hojas de batata, crudas' }).group).toBe('veg');
    expect(groupOf({ category_es: 'Productos de panadería', name_es: 'Galletas, con chispas de chocolate' }).group).toBe('treat');
    expect(groupOf({ category_es: 'Platos mixtos con carne', name_es: 'Albóndigas, estilo puertorriqueño' }).group).toBe('mixed');
  });

  it('decided before the category: coconut water, plant drinks, nut butters, butter, juices', () => {
    expect(groupOf({ category_es: 'Productos de nueces y semillas', name_es: 'Nueces, agua de coco (líquido de los cocos)' })).toMatchObject({ group: 'drink', liquid: true });
    expect(groupOf({ category_es: 'Legumbres y productos de legumbres', name_es: 'Leche de soya, sin azúcar' })).toMatchObject({ group: 'plantDrink', addedSugar: 'none' });
    expect(groupOf({ category_es: 'Leche vegetal', name_es: 'Leche de coco, para cocinar' })).toMatchObject({ group: 'fat', liquid: false });
    expect(groupOf({ category_es: 'Legumbres y productos de legumbres', name_es: 'Mantequilla de maní, cremosa' })).toMatchObject({ group: 'fat', solidFat: false });
    expect(groupOf({ category_es: 'Productos lácteos y huevos', name_es: 'Mantequilla, salada' })).toMatchObject({ group: 'fat', solidFat: true });
    expect(groupOf({ category_es: 'Mostaza y otros condimentos', name_es: 'Jugo de limón, 100%, recién exprimido' })).toMatchObject({ group: 'fruit', liquid: true, addedSugar: 'none' });
    expect(groupOf({ category_es: 'Vegetales y productos de vegetales', name_es: 'Jugo de tomate, enlatado' })).toMatchObject({ group: 'veg', liquid: true });
  });

  it('how it was cooked, from the record’s words: «sin grasa añadida» beats «frito»; breaded is deep-fried', () => {
    expect(groupOf({ category_es: 'Huevos', name_es: 'Huevo, entero, frito sin grasa añadida', name_en: 'Egg, whole, fried, no added fat' }).preparation).toBe('noAddedFat');
    expect(groupOf({ category_es: 'Pollo', name_es: 'Ala de pollo, frita, empanizada', name_en: 'Chicken wing, fried, coated' }).preparation).toBe('deepFried');
    expect(groupOf({ category_es: 'Huevos', name_es: 'Huevo, entero, frito', name_en: 'Egg, whole, fried' }).preparation).toBe('fried');
    expect(groupOf({ category_es: 'Pollo', name_es: 'Pollo, asado', name_en: 'Chicken, roasted' }).preparation).toBeNull();
  });

  it('added sugar: sweeteners all, plain foods none, the rest unknown', () => {
    expect(groupOf({ category_es: 'Azúcares y miel', name_es: 'Miel', name_en: 'Honey' }).addedSugar).toBe('all');
    expect(groupOf({ category_es: 'Refrescos', name_es: 'Refresco de cola', name_en: 'Beverages, carbonated, cola, regular' }).addedSugar).toBe('all');
    expect(groupOf({ category_es: 'Frutas y jugos de frutas', name_es: 'Mangos, crudos' }).addedSugar).toBe('none');
    expect(groupOf({ category_es: 'Frutas y jugos de frutas', name_es: 'Peras, enlatadas, en almíbar' })).toMatchObject({ addedSugar: 'unknown', sweetened: true });
    expect(groupOf({ category_es: 'Productos de panadería', name_es: 'Pan, blanco' }).addedSugar).toBe('unknown');
    expect(groupOf({ category_es: 'Cereales y pasta', name_es: 'Arroz, blanco, cocido' }).addedSugar).toBe('none');
  });

  it('review of the review (3 October): words that misled the rules', () => {
    const g = (category_es: string, name_es: string, name_en = '') => groupOf({ category_es, name_es, name_en });
    // «repollo» is not «pollo».
    expect(g('Repollo', 'Repollo verde, crudo').group).toBe('veg');
    // Flavoured yogurt may have added sugar; sweet corn, sweet cherries and freshwater fish don't.
    expect(g('Productos lácteos y huevos', 'Yogur, de frutas, bajo en grasa').addedSugar).toBe('unknown');
    expect(g('Productos lácteos y huevos', 'Yogur, de vainilla, bajo en grasa').addedSugar).toBe('unknown');
    expect(g('Vegetales y productos de vegetales', 'Maíz dulce, amarillo, crudo').addedSugar).toBe('none');
    expect(g('Frutas y jugos de frutas', 'Cerezas, dulces, crudas').addedSugar).toBe('none');
    expect(g('Productos de pescados y mariscos', 'Pescado, lubina de agua dulce, especies mixtas, crudo').addedSugar).toBe('none');
    expect(g('Vegetales y productos de vegetales', 'Guisantes verdes dulces, enlatados, con sodio y azúcar añadidos').addedSugar).toBe('unknown');
    // «Sugar-apples» is a fruit; a sugar substitute isn't sugar; sugar is.
    expect(g('Frutas y jugos de frutas', 'Chirimoya de azúcar (sweetsop), cruda', 'Sugar-apples, (sweetsop), raw').addedSugar).toBe('none');
    expect(g('Sustitutos de azúcar', 'Sustituto de azúcar, stevia, líquido', 'Sugar substitute, stevia, liquid').addedSugar).not.toBe('all');
    expect(g('Azúcares y miel', 'Azúcares, granulados', 'Sugars, granulated').addedSugar).toBe('all');
    // Tonic water is a sweetened soda; muffins and flavoured oatmeal are made starches.
    expect(g('Agua saborizada o carbonatada', 'Agua tónica', 'Tonic water')).toMatchObject({ group: 'drink', addedSugar: 'all' });
    expect(g('Productos de panadería', 'Muffins, de salvado de trigo, tipo tostadora con pasas').addedSugar).toBe('unknown');
    expect(g('Cereales calientes', 'Avena, instantánea, sabor a arce').addedSugar).toBe('unknown');
    // Frosted cereals are sweetened; fritters are deep-fried; frying oil is not «a fried food».
    expect(g('Cereales de desayuno', 'Cereales listos para comer, Frosted Flakes (hojuelas escarchadas)', 'Cereals ready-to-eat, Frosted Flakes')).toMatchObject({ group: 'starch', sweetened: true });
    expect(g('Platos mixtos de mariscos', 'Bacalaítos fritos').preparation).toBe('deepFried');
    expect(g('Grasas y aceites', 'Aceite, industrial, soya, refinado, para wok y fritura ligera').preparation).toBeNull();
    // Broths and reconstituted powdered milk are drunk; canned chicken «con caldo» and dry bouillon aren't.
    expect(g('Sopas', 'Sopa, caldo de pollo, lista para servir')).toMatchObject({ group: 'mixed', liquid: true });
    expect(g('Sopas', 'Sopa, caldo de pollo o bouillon, seco').liquid).toBe(false);
    expect(g('Productos de aves', 'Pollo, enlatado, solo carne, con caldo').liquid).toBe(false);
    expect(g('Productos lácteos y huevos', 'Leche, en polvo, reconstituida, entera')).toMatchObject({ group: 'dairy', liquid: true });
  });

  it('alcohol by its content when the record has it (from 0.5 g per 100 g), else by name', () => {
    expect(groupOf({ category_es: 'Cerveza', name_es: 'Cerveza, regular', alcohol_g: '3.9' }).alcohol).toBe(true);
    expect(groupOf({ category_es: 'Cerveza', name_es: 'Cerveza sin alcohol', alcohol_g: '0.3' }).alcohol).toBe(false);
    expect(groupOf({ category_es: 'Bebidas', name_es: 'Bebidas, carbonatadas, cerveza de raíz (root beer)', alcohol_g: '0' }).alcohol).toBe(false);
    expect(groupOf({ category_es: 'Vino', name_es: 'Vino, tinto' }).alcohol).toBe(true);
  });
});

describe('percentages that add up to 100 (redesign, REG05 and REG06)', () => {
  it('the spec’s lunch: 50 g protein, 75 g carbohydrates, 30 g fat → 26 / 39 / 35 % of the energy', () => {
    const share = macroEnergyShare({ kcal: 770, protein: 50, carbs: 75, fat: 30 });
    expect(percentsTo100([share.protein, share.carbs, share.fat])).toEqual([26, 39, 35]);
    // 770 of a 2,000 kcal goal is 38.5 %.
    expect(formatNumber((770 / 2000) * 100, 'es', 1)).toBe('38.5');
  });

  it('always 100: the largest remainders get the points left; zero stays zero', () => {
    expect(percentsTo100([1, 1, 1])).toEqual([34, 33, 33]);
    expect(percentsTo100([130, 100, 158, 50, 80]).reduce((s, v) => s + v, 0)).toBe(100);
    expect(percentsTo100([0, 5, 0])).toEqual([0, 100, 0]);
    expect(percentsTo100([0, 0])).toEqual([0, 0]);
  });
});
