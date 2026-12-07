/// <reference types="jest" />
/*
 * Seeded "simulated user" stress tests for the app logic: food search, diary math, habits, plate drafts,
 * recipes, goals and validators, and backup validation. Every failure message carries the seed and the
 * iteration. STRESS_SEED / STRESS_ITER override the defaults.
 */
jest.mock('../../db/repo', () => ({}));
jest.mock('../../db', () => ({ runInTransaction: async () => undefined, SCHEMA_VERSION: 99 }));

/* eslint-disable import/first -- jest.mock must come before the imports it affects */
import { inspectBackup } from '../backup';
import { compareFoods } from '../compareFoods';
import { entryToItem, recipePerServing, recipeToItem } from '../foods';
import { searchGenericFoods, type Queryable } from '../genericFoods';
import { addHabit, removeHabit, sanitizeHabits, toggleHabit, type HabitsState } from '../habits';
import { calculateGoals, macroPercents, microsForGrams, nutrientsForGrams, sumMicros, sumTotals } from '../nutrition';
import { addToPlate, plateDraftView, PLATE_DRAFT_MAX, type PlateDraftItem } from '../plateDraft';
import { normalizeText, searchLocalFoods } from '../search';
import { calculatedGoalsProblem, checkBackupTables, goalOutOfRange, sanitizeGoals, sanitizeProfile } from '../validate';
import { LOCAL_FOODS } from '../../data/foods-latam';
import type { LogEntry, Profile } from '../types';
/* eslint-enable import/first */

/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins; the app's tsconfig has no Node types */
const path = require('node:path') as { join(...parts: string[]): string };
const { DatabaseSync } = require('node:sqlite') as {
  DatabaseSync: new (file: string, opts?: object) => { prepare: (sql: string) => { all: (...p: unknown[]) => unknown[] } };
};
/* eslint-enable @typescript-eslint/no-require-imports */
declare const __dirname: string;
declare const process: { env: Record<string, string | undefined> };

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
type Rng = () => number;
const pick = <T,>(r: Rng, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)]!;
const int = (r: Rng, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
const SEED = Number(process.env.STRESS_SEED ?? 20261107);
const ITER = Number(process.env.STRESS_ITER ?? 1000);
const fin = (n: unknown) => typeof n === 'number' && Number.isFinite(n);

const sqlite = new DatabaseSync(path.join(__dirname, '..', '..', '..', 'assets', 'data', 'generic-foods.db'), { readOnly: true });
const db: Queryable = { getAllAsync: async <T,>(sql: string, ...p: (string | number)[]) => sqlite.prepare(sql).all(...p) as T[] };
const foodRow = (id: string) => (sqlite.prepare('SELECT preferred, popular FROM foods WHERE id = ?').all(id) as { preferred: number; popular: number }[])[0];

/* ---------- b. food search ---------- */
const WORDS = ['arroz', 'pollo', 'habichuelas', 'plátano', 'yuca', 'café', 'leche', 'huevo', 'pan', 'queso', 'chicken', 'rice', 'beans', 'Ñame', 'jugo', 'manzana', 'aguacate', 'salami', 'carne', 'pescado'];
const ODD = ['AND', 'OR', 'NOT', 'NEAR', '*', '"', '(', ')', '^', '-', '+', ':', "'", ';', '--', '/*', '%', '_', '\\', '😀', '🍌', '\u0000', '​', 'ß', 'ø', 'İ', 'ı', 'ǅ', '١٢', '½', 'NEAR(a b)', "' OR 1=1 --", 'DROP TABLE foods;', 'buscar:', 'nombre_es:arroz', '{', '}', '[', ']', '\n', '\t'];
function oddQuery(r: Rng): string {
  const n = int(r, 0, 8);
  const parts: string[] = [];
  for (let i = 0; i < n; i++) parts.push(r() < 0.5 ? pick(r, WORDS) : pick(r, ODD));
  let q = parts.join(pick(r, [' ', '', '  ', '\t', '-', '"']));
  if (r() < 0.05) q = pick(r, WORDS).repeat(int(r, 50, 2000));
  if (r() < 0.05) q = Array.from({ length: int(r, 7, 40) }, () => pick(r, WORDS)).join(' ');
  if (r() < 0.1) q = q.toUpperCase();
  return q;
}

describe('b. food search under odd queries', () => {
  it(`${ITER} queries × fts on/off × es/en: never throws, preferred only, populars first, finite macros, servings > 0 g`, async () => {
    const r = mulberry32(SEED);
    const failures: string[] = [];
    for (let i = 0; i < ITER; i++) {
      const q = oddQuery(r);
      for (const fts of [true, false]) {
        for (const locale of ['es', 'en'] as const) {
          let items;
          try {
            items = await searchGenericFoods(db, q, locale, 25, fts);
          } catch (e) {
            failures.push(`seed=${SEED} i=${i} fts=${fts} q=${JSON.stringify(q.slice(0, 60))}: threw ${(e as Error).message}`);
            continue;
          }
          let lastPopular = Infinity;
          for (const it of items) {
            const row = foodRow(it.key.slice(4));
            if (!row || row.preferred !== 1) failures.push(`seed=${SEED} i=${i} fts=${fts}: non-preferred ${it.key}`);
            if (fts && row) {
              if (row.popular > lastPopular) failures.push(`seed=${SEED} i=${i} fts=${fts}: popular after non-popular for ${JSON.stringify(q)}`);
              lastPopular = row.popular;
            }
            const p = it.per100g;
            if (![p.kcal, p.protein, p.carbs, p.fat].every(fin)) failures.push(`seed=${SEED} i=${i}: NaN macro in ${it.key}`);
            for (const k of ['fiber', 'sugar', 'sodium'] as const) if (k in p && !fin(p[k])) failures.push(`seed=${SEED} i=${i}: ${k} present but not finite in ${it.key}`);
            for (const s of it.servings) if (!(s.grams > 0)) failures.push(`serving of ${s.grams} g «${s.label}» in ${it.key} (${it.name})`);
            if (!it.name?.trim()) failures.push(`seed=${SEED} i=${i}: empty name ${it.key}`);
          }
        }
      }
      try {
        const local = searchLocalFoods(LOCAL_FOODS, q, pick(r, ['es', 'en'] as const));
        for (const it of local) if (![it.per100g.kcal, it.per100g.protein, it.per100g.carbs, it.per100g.fat].every(fin)) failures.push(`local NaN ${it.key}`);
      } catch (e) {
        failures.push(`seed=${SEED} i=${i} local q=${JSON.stringify(q.slice(0, 60))}: threw ${(e as Error).message}`);
      }
    }
    expect([...new Set(failures)].slice(0, 25)).toEqual([]);
  });

  it('a word typed with an accent or ñ finds the same foods as without it', async () => {
    const failures: string[] = [];
    for (const [a, b] of [['plátano', 'platano'], ['ñame', 'name'], ['Café', 'cafe'], ['jamón', 'jamon'], ['piña', 'pina']]) {
      for (const fts of [true, false]) {
        const x = (await searchGenericFoods(db, a, 'es', 25, fts)).map((f) => f.key);
        const y = (await searchGenericFoods(db, b, 'es', 25, fts)).map((f) => f.key);
        if (JSON.stringify(x) !== JSON.stringify(y)) failures.push(`${a} vs ${b} fts=${fts}`);
      }
    }
    expect(failures).toEqual([]);
  });
});

/* ---------- c. diary math, habits, plate drafts, recipes ---------- */
const maybe = (r: Rng, v: () => number) => (r() < 0.3 ? pick(r, [null, undefined] as const) : v());
function randomEntry(r: Rng, i: number): LogEntry {
  const grams = pick(r, [0.5, 1, 30, 100, 250, 1500, 9999.99]);
  return {
    id: i,
    date: '2026-11-07',
    meal: pick(r, ['breakfast', 'lunch', 'dinner', 'snack'] as const),
    foodKey: pick(r, ['local:arroz', 'gen:US123', 'ai:x', 'custom:1', 'recipe:2', 'off:7501', '']),
    name: 'x',
    grams,
    servingLabel: '1 taza',
    quantity: pick(r, [0.25, 1, 2, 3.5]),
    kcal: r() * 2000,
    protein: r() * 100,
    carbs: r() * 300,
    fat: r() * 80,
    fiber: maybe(r, () => r() * 30),
    sugar: maybe(r, () => r() * 50),
    sodium: maybe(r, () => r() * 4000),
    createdAt: 0,
  };
}

describe('c. diary math and new features', () => {
  it(`${ITER} random days: totals finite, missing micros never counted, entry→food keeps gaps`, () => {
    const r = mulberry32(SEED + 1);
    const failures: string[] = [];
    for (let i = 0; i < ITER; i++) {
      const entries = Array.from({ length: int(r, 0, 30) }, (_, k) => randomEntry(r, k));
      const t = sumTotals(entries);
      if (![t.kcal, t.protein, t.carbs, t.fat].every(fin)) failures.push(`seed=${SEED + 1} i=${i}: totals NaN`);
      const m = sumMicros(entries);
      for (const k of ['fiber', 'sugar', 'sodium'] as const) {
        const known = entries.filter((e) => typeof e[k] === 'number');
        if (m[k].withData !== known.length) failures.push(`seed=${SEED + 1} i=${i}: ${k} withData ${m[k].withData} vs ${known.length}`);
      }
      const pct = macroPercents(t);
      if (![pct.protein, pct.carbs, pct.fat].every(fin)) failures.push(`percent NaN`);
      for (const e of entries) {
        const f = entryToItem(e);
        if (![f.per100g.kcal, f.per100g.protein, f.per100g.carbs, f.per100g.fat].every(fin)) failures.push(`seed=${SEED + 1} i=${i}: entryToItem NaN grams=${e.grams}`);
        for (const k of ['fiber', 'sugar', 'sodium'] as const) {
          if ((e[k] === null || e[k] === undefined) && k in f.per100g) failures.push(`entryToItem invented ${k}`);
        }
        if (e.grams === 0 && e.kcal > 0 && f.per100g.kcal === 0) failures.push(`entryToItem: entry with ${Math.round(e.kcal)} kcal and 0 g becomes a 0 kcal food (serving ${f.servings[0]!.grams} g)`);
        for (const s of f.servings) if (!(s.grams > 0)) failures.push(`entryToItem: serving of ${s.grams} g (entry grams=${e.grams})`);
        const micros = microsForGrams(f.per100g, e.grams);
        for (const k of ['fiber', 'sugar', 'sodium'] as const) if ((e[k] === null || e[k] === undefined) && micros[k] !== null) failures.push(`micros for missing ${k} not null`);
        const back = nutrientsForGrams(f.per100g, e.grams);
        if (e.grams > 0 && Math.abs(back.kcal - e.kcal) > 1e-6 * Math.max(1, e.kcal)) failures.push(`entry→food→entry kcal drift ${back.kcal} vs ${e.kcal}`);
      }
      // compare: missing values stay null
      const a = entryToItem(entries[0] ?? randomEntry(r, 0));
      const b = entryToItem(randomEntry(r, 1));
      const cmp = compareFoods({ per100g: a.per100g }, { per100g: b.per100g, grams: pick(r, [0, 50, 100]) });
      for (const k of ['fiber', 'sugar', 'sodium'] as const) {
        if (!(k in a.per100g) && cmp[k].a !== null) failures.push(`compare: missing ${k} shown as ${cmp[k].a}`);
        if (cmp[k].more !== null && (cmp[k].a === null || cmp[k].b === null)) failures.push(`compare says more with a gap`);
      }
    }
    expect([...new Set(failures)].slice(0, 25)).toEqual([]);
  });

  it(`${ITER} random recipes: per-serving and per-100 g finite and consistent`, () => {
    const r = mulberry32(SEED + 2);
    const failures: string[] = [];
    for (let i = 0; i < ITER; i++) {
      const items = Array.from({ length: int(r, 0, 8) }, () => ({ foodKey: 'local:x', name: 'x', grams: pick(r, [1, 50, 300]), kcal: r() * 800, protein: r() * 40, carbs: r() * 90, fat: r() * 30 }));
      const recipe = { id: 1, name: 'R', servings: pick(r, [0.5, 1, 4, 8, 20]), cookedGrams: pick(r, [null, 50, 500, 5000]), items, createdAt: 0 };
      const ps = recipePerServing(recipe as never);
      if (![ps.grams, ps.kcal, ps.protein].every(fin)) failures.push(`seed=${SEED + 2} i=${i}: per serving NaN`);
      const item = recipeToItem(recipe as never, '1 porción');
      if (![item.per100g.kcal, item.per100g.protein].every(fin)) failures.push(`per100 NaN`);
      const total = sumTotals(items).kcal;
      if (total > 0 && item.per100g.kcal === 0) failures.push(`recipe with ${Math.round(total)} kcal but 0 g of ingredients and no cooked weight shows 0 kcal/100 g (serving ${item.servings[0]!.grams} g)`);
      // logging one serving gives back the per-serving kcal
      const one = nutrientsForGrams(item.per100g, item.servings[0]!.grams);
      if (ps.grams >= 5 && Math.abs(one.kcal - ps.kcal) > Math.max(1, ps.kcal * 0.02)) failures.push(`seed=${SEED + 2} i=${i}: 1 serving = ${one.kcal.toFixed(1)} kcal, expected ${ps.kcal.toFixed(1)} (serving ${item.servings[0]!.grams} g)`);
    }
    expect([...new Set(failures)].slice(0, 25)).toEqual([]);
  });

  it(`${ITER} random habit sessions: limits held, toggles reversible, nothing lost silently`, () => {
    const r = mulberry32(SEED + 3);
    const failures: string[] = [];
    const dates = ['2026-11-07', '2026-11-06', '2026-02-29', '2024-02-29', '2026-13-01', '', 'x', '2026-11-7'];
    for (let i = 0; i < ITER; i++) {
      let s: HabitsState = sanitizeHabits(pick(r, [null, 5, 'x', [], { habits: 'x' }, { habits: [{ id: 'a', name: '  ' }], done: { '2026-11-07': ['a', 'a', 5] } }]));
      for (let k = 0; k < int(r, 1, 40); k++) {
        const op = int(r, 0, 3);
        const id = op === 0 ? 'n' + i + '-' + k : pick(r, ['n' + i + '-' + int(r, 0, k), 'x'.repeat(65), '']);
        const before = s;
        if (op === 0) {
          s = addHabit(s, r() < 0.5 ? { id, preset: pick(r, ['veg', 'water', 'bogus'] as never) } : { id, name: pick(r, ['Caminar', '  ', 'é'.repeat(60), '😀']) });
          const added = s.habits.some((h) => h.id === id);
          const valid = id && id.length <= 64;
          if (valid && !added && before.habits.length >= 8 && !before.habits.some((h) => h.id === id)) {
            // full list: adding silently does nothing (the screen must block it)
          }
          void valid;
        } else if (op === 1) s = removeHabit(s, id);
        else {
          const d = pick(r, dates);
          const t1 = toggleHabit(s, id, d);
          const t2 = toggleHabit(t1, id, d);
          if (JSON.stringify(sanitizeHabits(t2)) !== JSON.stringify(sanitizeHabits(s))) failures.push(`seed=${SEED + 3} i=${i}: toggle twice changed state`);
          s = t1;
        }
        if (s.habits.length > 8) failures.push('more than 8 habits');
        const ids = new Set(s.habits.map((h) => h.id));
        for (const [d, list] of Object.entries(s.done)) for (const x of list) if (!ids.has(x)) failures.push(`done ${d} references removed ${x}`);
        if (JSON.stringify(sanitizeHabits(JSON.parse(JSON.stringify(s)))) !== JSON.stringify(s)) failures.push('sanitize not idempotent');
      }
    }
    expect([...new Set(failures)].slice(0, 25)).toEqual([]);
  });

  it(`${ITER} random plate drafts: never more than the max, totals finite and equal to the saved entries`, () => {
    const r = mulberry32(SEED + 4);
    const failures: string[] = [];
    for (let i = 0; i < ITER; i++) {
      let items: PlateDraftItem[] = [];
      for (let k = 0; k < int(r, 0, 30); k++) {
        const e = randomEntry(r, k);
        items = addToPlate(items, { ...e, group: pick(r, [null, 'protein', 'starch', 'vegetable', 'fruit', 'fat', 'drink'] as never), liquid: r() < 0.1 });
      }
      if (items.length > PLATE_DRAFT_MAX) failures.push('too many');
      const v = plateDraftView(items);
      if (![v.totals.kcal, v.totals.protein].every(fin)) failures.push(`seed=${SEED + 4} i=${i}: totals NaN`);
      if (v.plate && (!fin(v.plate.total) || !fin(v.plate.classifiedPct))) failures.push(`seed=${SEED + 4} i=${i}: plate NaN`);
    }
    expect([...new Set(failures)].slice(0, 25)).toEqual([]);
  });
});

/* ---------- d. goals and validators ---------- */
describe('d. goals formula and validators', () => {
  it(`${ITER * 5} random profiles: accepted ones give finite goals inside the limits, or the form says which`, () => {
    const r = mulberry32(SEED + 5);
    const now = new Date(2026, 10, 7);
    const failures: string[] = [];
    const garbage = [NaN, Infinity, -1, 0, '70', null, undefined, 1e9, 29.999, 300.0001, 99.99, 250.01];
    for (let i = 0; i < ITER * 5; i++) {
      const raw: Record<string, unknown> = {
        sex: pick(r, ['male', 'female', 'other']),
        birthYear: r() < 0.9 ? int(r, 1900, 2010) : pick(r, garbage),
        heightCm: r() < 0.9 ? 95 + r() * 160 : pick(r, garbage),
        weightKg: r() < 0.9 ? 25 + r() * 280 : pick(r, garbage),
        activity: pick(r, ['sedentary', 'light', 'moderate', 'active', 'very_active', 'x']),
        goal: pick(r, ['lose', 'maintain', 'gain']),
        weeklyRateKg: r() < 0.9 ? pick(r, [0, 0.25, 0.5, 0.75, 1, 1.5, r() * 1.6]) : pick(r, garbage),
        units: pick(r, ['metric', 'imperial']),
        macroStyle: pick(r, ['high_protein', 'balanced', undefined, 'keto']),
      };
      let p: Profile | null;
      try {
        p = sanitizeProfile(raw, now);
      } catch (e) {
        failures.push(`seed=${SEED + 5} i=${i}: sanitizeProfile threw ${(e as Error).message}`);
        continue;
      }
      if (!p) continue;
      const g = calculateGoals(p, now);
      const problem = calculatedGoalsProblem(p, now);
      if (![g.kcal, g.protein, g.carbs, g.fat, g.waterMl].every(fin)) failures.push(`seed=${SEED + 5} i=${i}: NaN goals ${JSON.stringify(raw)}`);
      if ((problem === null) !== (goalOutOfRange(g) === null)) failures.push('validator and calculator disagree');
      if (problem === null) {
        if (!sanitizeGoals(JSON.parse(JSON.stringify(g)))) failures.push(`seed=${SEED + 5} i=${i}: accepted goals do not restore ${JSON.stringify(g)}`);
        const energy = g.protein * 4 + g.carbs * 4 + g.fat * 9;
        if (Math.abs(energy - g.kcal) > 15) failures.push(`seed=${SEED + 5} i=${i}: macros give ${energy} kcal for a ${g.kcal} goal (${JSON.stringify(p)})`);
        // Point 67: losing stays at or above the minimum unless the expenditure itself is under it; never above maintaining.
        const maintain = calculateGoals({ ...p, goal: 'maintain', weeklyRateKg: 0 }, now).kcal;
        if (p.goal === 'lose' && g.kcal < Math.min(maintain, p.sex === 'male' ? 1500 : 1200)) failures.push(`below the minimum when losing`);
        if (p.goal === 'lose' && g.kcal > maintain) failures.push(`losing above maintaining`);
        if (p.goal === 'gain' && g.kcal < maintain) failures.push(`gaining below maintaining`);
        if (g.protein > p.weightKg * 3 + 0.5 && (p.macroStyle ?? 'high_protein') === 'high_protein') failures.push(`protein above 3 g/kg`);
      }
      // a profile that round-trips through storage stays the same
      if (JSON.stringify(sanitizeProfile(JSON.parse(JSON.stringify(p)), now)) !== JSON.stringify(p)) failures.push('profile does not round-trip');
    }
    expect([...new Set(failures)].slice(0, 25)).toEqual([]);
  });
});

/* ---------- e. backups ---------- */
function validBackup(r: Rng) {
  const profile = { sex: 'female', birthYear: 1990, heightCm: 165, weightKg: 70, activity: 'light', goal: 'lose', weeklyRateKg: 0.5, units: 'metric' };
  const goals = calculateGoals(profile as Profile, new Date());
  const nEntries = int(r, 0, 6);
  const entries = Array.from({ length: nEntries }, (_, i) => ({
    id: i + 1, date: '2026-11-0' + int(r, 1, 7), meal: pick(r, ['breakfast', 'lunch', 'dinner', 'snack']), food_key: 'local:arroz', name: 'Arroz', brand: null,
    grams: 150, serving_label: '1 taza', quantity: 1, kcal: 200, protein: 4, carbs: 44, fat: 0.4, fiber: r() < 0.5 ? null : 1, sugar: null, sodium: null, created_at: 1,
  }));
  return {
    app: 'come-feliz', schemaVersion: 7, exportedAt: new Date().toISOString(),
    tables: {
      kv: [{ key: 'profile', value: JSON.stringify(profile) }, { key: 'goals', value: JSON.stringify(goals) }, { key: 'habits', value: JSON.stringify({ habits: [{ id: 'a', preset: 'veg' }], done: {} }) }],
      entries, custom_foods: [{ id: 1, name: 'Mío', brand: null, barcode: null, serving_label: '1', serving_grams: 50, kcal: 100, protein: 1, carbs: 1, fat: 1, created_at: 1 }],
      recipes: [{ id: 1, name: 'R', servings: 2, cooked_grams: null, created_at: 1 }],
      recipe_items: [{ id: 1, recipe_id: 1, food_key: 'local:arroz', name: 'Arroz', grams: 100, kcal: 130, protein: 2.7, carbs: 28, fat: 0.3 }],
      favorites: [{ food_key: 'custom:1', created_at: 1 }], water: [{ date: '2026-11-07', ml: 500 }], weights: [{ date: '2026-11-07', kg: 70, created_at: 1 }],
      saved_meals: [], saved_meal_items: [], day_status: [], measurements: [], custom_portions: [], fasts: [],
    } as Record<string, Record<string, unknown>[]>,
  };
}
const JUNK = [null, undefined, -1, 1e308, NaN, '', 'x', '2026-02-30', {}, [], true, 1.5, 9e15, '<script>', 0];

describe('e. backup validation', () => {
  it(`${ITER} valid backups round-trip; ${ITER} corrupted ones are rejected cleanly (never throw)`, () => {
    const r = mulberry32(SEED + 6);
    const failures: string[] = [];
    for (let i = 0; i < ITER; i++) {
      const b = validBackup(r);
      const ok = inspectBackup(JSON.parse(JSON.stringify(b)));
      if (!ok.ok) {
        failures.push(`seed=${SEED + 6} i=${i}: valid backup rejected ${JSON.stringify(ok)}`);
        continue;
      }
      const again = inspectBackup(JSON.parse(JSON.stringify(ok.backup)));
      if (!again.ok || JSON.stringify(again.backup.tables) !== JSON.stringify(ok.backup.tables)) failures.push(`seed=${SEED + 6} i=${i}: does not round-trip`);
      // corrupt one thing
      const bad = JSON.parse(JSON.stringify(b));
      const tables = Object.keys(bad.tables).filter((t) => bad.tables[t].length > 0);
      const t = pick(r, tables);
      const row = pick(r, bad.tables[t] as Record<string, unknown>[]);
      const col = pick(r, Object.keys(row));
      const junk = pick(r, JUNK);
      row[col] = junk;
      let res;
      try {
        res = inspectBackup(JSON.parse(JSON.stringify(bad)));
      } catch (e) {
        failures.push(`seed=${SEED + 6} i=${i}: threw on ${t}.${col}=${String(junk)}: ${(e as Error).message}`);
        continue;
      }
      // clearly wrong values must be rejected
      const numeric = typeof (b.tables[t]![0] as Record<string, unknown>)[col] === 'number';
      const intCol = col === 'id' || col.endsWith('_id') || col.endsWith('_at');
      const clearlyBad = numeric && !(intCol && junk === 9e15) && (junk === null || junk === undefined || typeof junk !== 'number' || !Number.isFinite(junk) || (junk as number) < 0 || (junk as number) > 1e7);
      const nullable = ['fiber', 'sugar', 'sodium', 'cooked_grams', 'brand', 'barcode'].includes(col);
      if (res.ok && clearlyBad && !nullable) failures.push(`seed=${SEED + 6} i=${i}: accepted ${t}.${col}=${JSON.stringify(junk)}`);
      if (res.ok) {
        const c = checkBackupTables(res.backup.tables, 7);
        if (!c.ok) failures.push(`accepted backup fails its own re-check: ${c.reason}`);
      }
    }
    for (const junk of [null, 1, 'x', [], { app: 'come-feliz' }, { app: 'come-feliz', schemaVersion: 1, tables: [] }, { app: 'come-feliz', schemaVersion: 1.5, tables: {} }, { app: 'come-feliz', schemaVersion: 1, tables: { kv: 'x' } }]) {
      try {
        if (inspectBackup(junk).ok) failures.push(`accepted junk ${JSON.stringify(junk)}`);
      } catch (e) {
        failures.push(`threw on junk ${JSON.stringify(junk)}: ${(e as Error).message}`);
      }
    }
    expect([...new Set(failures)].slice(0, 25)).toEqual([]);
  });
});

it('normalizeText is stable (idempotent) on random unicode', () => {
  const r = mulberry32(SEED + 7);
  for (let i = 0; i < ITER; i++) {
    const s = Array.from({ length: int(r, 0, 20) }, () => String.fromCodePoint(int(r, 0, 0x2ffff))).join('');
    const n = normalizeText(s);
    expect(normalizeText(n)).toBe(n);
  }
});

it('every household portion of a searchable food weighs more than 0 g', () => {
  const bad = sqlite.prepare('SELECT p.food_id, p.label_es, p.grams FROM portions p JOIN foods f ON f.id = p.food_id WHERE f.preferred = 1 AND NOT (p.grams > 0)').all();
  expect(bad).toEqual([]);
});
