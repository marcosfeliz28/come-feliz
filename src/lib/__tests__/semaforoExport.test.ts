/// <reference types="jest" />
/*
 * The rows of the review workbook, evaluated by the app's own engine (evaluateFood), so the workbook
 * and the app can't drift apart (review of 3 October 2026, priority 2). With SEMAFORO_EXPORT=1 it
 * writes docs/revision-nutricional/semaforo-v2/motor.json; otherwise it checks that the committed
 * file is what the engine gives today. The workbook is built from that file
 * (scripts/semaforo/semaforo_v2.py) and its formulas are checked against it after recalculation.
 */
import { LOCAL_FOODS } from '../../data/foods-latam';
import { CRITERIA, evaluateFood, NUTRIENT_UNITS, scoreValues, withProposals, type Criteria, type FoodQuality, type Proposals, type ScoreNutrient } from '../foodQuality';
import { qualityOf, type FoodRow } from '../genericFoods';
import { localFoodToItem } from '../search';
import type { Nutrients } from '../types';

/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins; the app's tsconfig has no Node types */
const fs = require('fs') as { readFileSync(p: string, e: string): string; writeFileSync(p: string, d: string): void };
const { DatabaseSync } = require('node:sqlite') as {
  DatabaseSync: new (file: string, opts: { readOnly: boolean }) => { prepare(sql: string): { get(...p: unknown[]): unknown; all(...p: unknown[]): unknown[] } };
};
/* eslint-enable @typescript-eslint/no-require-imports */
declare const process: { env: Record<string, string | undefined> };

const DIR = 'docs/revision-nutricional/semaforo-v2';
/** Keep the versioned V2 workbook snapshot format unchanged. */
function workbookDecision(food: Food): Omit<ReturnType<typeof evaluateFood>, 'reason'> {
  const { reason: _reason, ...decision } = evaluateFood(food);
  return decision;
}
/** Records of the review's cases (P1, P6) that aren't among the workbook's rows, for its «Casos» sheet. */
const CASES = ['US170174', 'US174831', 'US2707572', 'US2707573', 'US173410', 'US173430', 'US2705412', 'US174832', 'US168586', 'US168178', 'US169112',
  'US2707156', 'US173424', 'US167747', 'US2709181', 'US170545', 'US2709728', 'US171413', 'US2710182', 'US171015', 'US330458', 'US171265', 'US746782'];
const filas = JSON.parse(fs.readFileSync(`${DIR}/filas.json`, 'utf8')) as { app: string[]; general: string[] };

/** Raw or cooked, as the record's name says (nothing is inferred beyond the words). */
function stateOf(name: string): 'crudo' | 'cocinado' | 'no indicado' {
  const n = name.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  if (/\b(crud[oa]s?|fresc[oa]s?|raw)\b/.test(n)) return 'crudo';
  if (/\b(cocid[oa]s?|hervid[oa]s?|asad[oa]s?|frit[oa]s?|hornead[oa]s?|al horno|guisad[oa]s?|a la plancha|plancha|revuelt[oa]s?|saltead[oa]s?|tostad[oa]s?|estofad[oa]s?|cooked|boiled|roasted|fried|baked|grilled|stewed|mangu|sancocho|moro|locrio|tostones)\b/.test(n))
    return 'cocinado';
  return 'no indicado';
}

/**
 * Proposals typed in the workbook's column E, and what the engine gives with them: the workbook's
 * formulas must give the same (scripts/semaforo/semaforo_v2.py scenarios).
 */
const SCENARIOS: Proposals[] = [{ proteinGreenFrom: 20 }, { yellow: 0 }, { orange: -20, green: 50 }, { green: 5 }];

type Row = {
  list: 'app' | 'general' | 'case';
  id: string;
  name: string;
  category: string | null;
  quality: Omit<FoodQuality, 'nutrients'> | null;
  source: { kind: 'usda' | 'cofid' | 'none'; id: string | null; dataSet: string | null };
  state: string;
  per100g: { kcal: number; protein: number; carbs: number; fat: number };
  values: Record<ScoreNutrient, number | null>;
  evaluation: ReturnType<typeof workbookDecision>;
};

type Food = { per100g: Nutrients; quality?: FoodQuality };
/** One result as a short word: the color, or status:rule. */
const resultOf = (food: Food, c: Criteria) => {
  const e = evaluateFood(food, c);
  return e.status === 'complete' ? e.light! : `${e.status}:${e.rule}`;
};

function row(list: Row['list'], id: string, name: string, category: string | null, food: Food, source: Row['source']): Row & { food: Food } {
  const v = scoreValues(food);
  const { nutrients: _n, ...quality } = food.quality ?? ({} as FoodQuality);
  return {
    list,
    id,
    name,
    category,
    quality: food.quality ? quality : null,
    source,
    state: stateOf(name),
    per100g: { kcal: food.per100g.kcal, protein: food.per100g.protein, carbs: food.per100g.carbs, fat: food.per100g.fat },
    values: Object.fromEntries((Object.keys(NUTRIENT_UNITS) as ScoreNutrient[]).map((k) => [k, v[k] ?? null])) as Row['values'],
    evaluation: workbookDecision(food),
    food,
  };
}

const genericPer100g = (r: FoodRow): Nutrients => ({
  kcal: r.kcal,
  protein: r.protein,
  carbs: r.carbs,
  fat: r.fat,
  ...(r.fiber !== null ? { fiber: r.fiber } : {}),
  ...(r.sugar !== null ? { sugar: r.sugar } : {}),
  ...(r.sodium !== null ? { sodium: r.sodium } : {}),
});

/** Nearest-rank percentile of sorted values. */
const percentile = (sorted: number[], p: number) => sorted[Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1))];

/**
 * The whole generic list (13,552) through the engine: how many get each result, and how the single
 * scores spread. A description of the data, not a clinical threshold.
 */
function wholeList() {
  const db = new DatabaseSync('assets/data/generic-foods.db', { readOnly: true });
  const counts: Record<string, number> = {};
  const scores: number[] = [];
  for (const r of db.prepare('SELECT * FROM foods').all() as FoodRow[]) {
    const e = evaluateFood({ per100g: genericPer100g(r), quality: qualityOf(r) });
    const key = e.status === 'complete' ? e.light! : `${e.status}:${e.rule}`;
    counts[key] = (counts[key] ?? 0) + 1;
    if (e.score !== null && e.rule !== 'alcohol') scores.push(e.score);
  }
  scores.sort((a, b) => a - b);
  return {
    foods: Object.values(counts).reduce((s, n) => s + n, 0),
    counts: Object.fromEntries(Object.entries(counts).sort(([a], [b]) => a.localeCompare(b))),
    singleScores: scores.length,
    percentiles: { p10: percentile(scores, 10), p40: percentile(scores, 40), p75: percentile(scores, 75) },
  };
}

function exportRows() {
  const local = new Map(LOCAL_FOODS.map((f) => [f.id, f]));
  const db = new DatabaseSync('assets/data/generic-foods.db', { readOnly: true });
  const rows: (Row & { food: Food })[] = [];
  for (const id of filas.app) {
    const f = local.get(id);
    if (!f) throw new Error(`built-in food not found: ${id}`);
    const item = localFoodToItem(f, 'es');
    const [kind, ref] = (f.source ?? '').split(':');
    rows.push(row('app', id, f.name.es, f.category, item, { kind: kind === 'usda' || kind === 'cofid' ? kind : 'none', id: ref ?? null, dataSet: null }));
  }
  const generic = (list: 'general' | 'case', id: string) => {
    const r = db.prepare('SELECT * FROM foods WHERE id = ?').get(id) as (FoodRow & { category_es: string | null }) | undefined;
    if (!r) throw new Error(`generic food not found: ${id}`);
    rows.push(row(list, id, r.name_es, r.category_es, { per100g: genericPer100g(r), quality: qualityOf(r) }, { kind: 'usda', id: id.replace(/^US/, ''), dataSet: r.data_set }));
  };
  for (const id of filas.general) generic('general', id);
  for (const id of CASES) generic('case', id);
  const sheetRows = rows.filter((r) => r.list !== 'case');
  const scenarios = SCENARIOS.map((proposals) => {
    const c = withProposals(CRITERIA, proposals);
    return { proposals, criteria: c, results: sheetRows.map((r) => resultOf(r.food, c)) };
  });
  return {
    criteria: CRITERIA,
    units: NUTRIENT_UNITS,
    basis: 'per 100 g as eaten (drinks too: 100 g, not 100 ml)',
    wholeList: wholeList(),
    scenarios,
    rows: rows.map(({ food: _food, ...r }): Row => r),
  };
}

describe('the review workbook uses the app’s engine', () => {
  const data = exportRows();

  it('every row of the original workbook, same ids and order', () => {
    expect(data.rows.filter((r) => r.list === 'app').map((r) => r.id)).toEqual(filas.app);
    expect(data.rows.filter((r) => r.list === 'general').map((r) => r.id)).toEqual(filas.general);
    expect(filas.app).toHaveLength(187);
    expect(filas.general).toHaveLength(649);
  });

  it('an incomplete result is never a color and always says why', () => {
    for (const r of data.rows) {
      if (r.evaluation.status !== 'complete') expect(r.evaluation.light).toBeNull();
      if (r.evaluation.rule === 'missingNutrients') expect(r.evaluation.missing.length).toBeGreaterThan(0);
      // Missing stays missing: a null value is never turned into 0 on the way out.
      for (const k of r.evaluation.missing) expect(r.values[k]).toBeNull();
    }
  });

  it('the committed file is what the engine gives today (SEMAFORO_EXPORT=1 rewrites it)', () => {
    // One row per line: readable diffs when the engine or the data change.
    const { rows, scenarios, ...head } = data;
    const scenarioText = scenarios.map((sc) => `  ${JSON.stringify(sc)}`).join(',\n');
    const text = `${JSON.stringify(head, null, 1).replace(/\n}$/, ',\n "scenarios": [')}\n${scenarioText}\n ],\n "rows": [\n${rows.map((r) => `  ${JSON.stringify(r)}`).join(',\n')}\n ]\n}\n`;
    if (process.env.SEMAFORO_EXPORT === '1') fs.writeFileSync(`${DIR}/motor.json`, text);
    // Git can check this fixture out with CRLF on Windows. Preserve the content comparison.
    expect(fs.readFileSync(`${DIR}/motor.json`, 'utf8').replace(/\r\n/g, '\n')).toBe(text);
  });
});
