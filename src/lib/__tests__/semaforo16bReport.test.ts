/// <reference types="jest" />
/*
 * 16-b (point 82): every food of the app whose traffic light changes with the sodium and saturated-fat
 * caps, for the nutritionist's review. The whole generic list and the built-in foods go through the
 * engine twice — with the caps (CRITERIA) and without them (nutrientCaps: null) — and every difference
 * is listed. With SEMAFORO_16B_REPORT=1 it writes docs/reportes/semaforo-16b-cambios.md; otherwise it
 * checks that the committed report is what the engine gives today.
 */
import { LOCAL_FOODS } from '../../data/foods-latam';
import { CRITERIA, evaluateFood, NUTRIENT_CAPS, scoreValues, type Criteria, type FoodEvaluation, type FoodQuality } from '../foodQuality';
import { qualityOf, type FoodRow } from '../genericFoods';
import { localFoodToItem } from '../search';
import type { Nutrients } from '../types';

/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins; the app's tsconfig has no Node types */
const fs = require('fs') as { readFileSync(p: string, e: string): string; writeFileSync(p: string, d: string): void; mkdirSync(p: string, o: { recursive: boolean }): void };
const { DatabaseSync } = require('node:sqlite') as {
  DatabaseSync: new (file: string, opts: { readOnly: boolean }) => { prepare(sql: string): { all(...p: unknown[]): unknown[] } };
};
/* eslint-enable @typescript-eslint/no-require-imports */
declare const process: { env: Record<string, string | undefined> };

const REPORT = 'docs/reportes/semaforo-16b-cambios.md';
const WITHOUT_CAPS: Criteria = { ...CRITERIA, nutrientCaps: null };

type Food = { per100g: Nutrients; quality?: FoodQuality };
type Change = { id: string; name: string; list: 'app' | 'genérica'; preferred: boolean; sodium?: number; satFat?: number; before: FoodEvaluation; after: FoodEvaluation };

const genericPer100g = (r: FoodRow): Nutrients => ({
  kcal: r.kcal,
  protein: r.protein,
  carbs: r.carbs,
  fat: r.fat,
  ...(r.fiber !== null ? { fiber: r.fiber } : {}),
  ...(r.sugar !== null ? { sugar: r.sugar } : {}),
  ...(r.sodium !== null ? { sodium: r.sodium } : {}),
});

const WORDS: Record<string, string> = { green: 'verde', yellow: 'amarillo', orange: 'naranja', red: 'rojo' };
const result = (e: FoodEvaluation) => (e.status === 'complete' ? WORDS[e.light!] : e.rule === 'addedSugarUnknown' ? 'sin color (azúcar añadido)' : `sin color (${e.rule})`);
const ruleWords: Record<string, string> = { sodiumCap: 'tope de sodio', satFatCap: 'tope de grasa saturada' };
const fmt = (v: number | undefined, digits: number) => (v === undefined ? '—' : v.toFixed(digits).replace('.', ','));
const cell = (s: string) => s.replace(/\|/g, '\\|');

function changes(): { scanned: number; list: Change[] } {
  const out: Change[] = [];
  let scanned = 0;
  const visit = (id: string, name: string, list: Change['list'], preferred: boolean, food: Food) => {
    scanned++;
    const before = evaluateFood(food, WITHOUT_CAPS);
    const after = evaluateFood(food, CRITERIA);
    if (result(before) === result(after)) return;
    const v = scoreValues(food);
    out.push({ id, name, list, preferred, sodium: v.sodium, satFat: v.satFat, before, after });
  };
  for (const f of LOCAL_FOODS) visit(f.id, f.name.es, 'app', true, localFoodToItem(f, 'es'));
  const db = new DatabaseSync('assets/data/generic-foods.db', { readOnly: true });
  for (const r of db.prepare('SELECT * FROM foods ORDER BY id').all() as FoodRow[]) {
    visit(r.id, r.name_es, 'genérica', r.preferred === 1, { per100g: genericPer100g(r), quality: qualityOf(r) });
  }
  const order = (c: Change) => (c.list === 'app' ? 0 : c.preferred ? 1 : 2);
  out.sort((a, b) => order(a) - order(b) || a.name.localeCompare(b.name, 'es') || a.id.localeCompare(b.id));
  return { scanned, list: out };
}

function report(): string {
  const { scanned, list } = changes();
  const transitions = new Map<string, number>();
  for (const c of list) {
    const k = `${result(c.before)} → ${result(c.after)}`;
    transitions.set(k, (transitions.get(k) ?? 0) + 1);
  }
  const byRule = (rule: string) => list.filter((c) => c.after.rule === rule).length;
  const table = (rows: Change[]) =>
    [
      '| ID | Alimento | Lista | Sodio (mg/100 g) | Grasa saturada (g/100 g) | Antes | Ahora | Motivo |',
      '|---|---|---|---:|---:|---|---|---|',
      ...rows.map(
        (c) =>
          `| ${c.id} | ${cell(c.name)} | ${c.list === 'app' ? 'app' : c.preferred ? 'genérica (preferida)' : 'genérica'} | ${fmt(c.sodium, 0)} | ${fmt(c.satFat, 1)} | ${result(c.before)} | ${result(c.after)} | ${ruleWords[c.after.rule] ?? c.after.rule} |`,
      ),
    ].join('\n');
  const s = NUTRIENT_CAPS.sodium;
  const f = NUTRIENT_CAPS.satFat;
  return `# Semáforo 16-b: alimentos que cambian de color

Generado por \`src/lib/__tests__/semaforo16bReport.test.ts\` (\`SEMAFORO_16B_REPORT=1 npx jest semaforo16bReport\`) con el motor de la app.
Criterio: \`${CRITERIA.version}\`. **Pendiente de revisión nutricional.** El semáforo sigue apagado de inicio.

## Qué cambia

Topes nuevos por 100 g, después del corte de proteínas y de los topes de grupo:

| Nutriente | Nunca verde (como máximo amarillo) | Como máximo naranja |
|---|---|---|
| Sodio | > ${s.notGreenAbove} mg (sal > ${String((s.notGreenAbove * 2.5) / 1000).replace('.', ',')} g) | > ${s.orangeAbove} mg |
| Grasa saturada | > ${f.notGreenAbove} g | > ${f.orangeAbove} g |

- El primer escalón son los umbrales «alto» del etiquetado frontal de la Food Standards Agency del Reino Unido (Department of Health / FSA, *Guide to creating a front of pack nutrition label*, 2016): sal > 1,5 g/100 g (sodio > 0,6 g) y grasa saturada > 5 g/100 g.
- El segundo escalón (sodio > 1500 mg, saturada > 10 g → como máximo naranja) es un corte **propio y experimental** de Come Feliz, no de la FSA. Se eligió naranja, no rojo, como los demás topes; queda a criterio del profesional.
- Un valor justo en el umbral no aplica el tope. Si el alimento ya tenía un tope de grupo (procesado, frito, dulce, bebida) que lo dejaba igual, conserva ese motivo.
- Algunos alimentos que antes salían «sin color (azúcar añadido)» ahora tienen color: con el tope, los dos extremos del rango de azúcar dan el mismo color.

## Resumen

- Alimentos revisados: **${scanned}** (${LOCAL_FOODS.length} de la app + lista genérica completa).
- Cambian: **${list.length}** (por sodio: ${byRule('sodiumCap')}; por grasa saturada: ${byRule('satFatCap')}; otros motivos: ${list.length - byRule('sodiumCap') - byRule('satFatCap')}).
- En la lista de la app: ${list.filter((c) => c.list === 'app').length}. Genéricas preferidas (las que salen primero al buscar): ${list.filter((c) => c.list !== 'app' && c.preferred).length}.

| Antes → ahora | Alimentos |
|---|---:|
${[...transitions.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([k, n]) => `| ${k} | ${n} |`).join('\n')}

## Lista completa

Orden: lista de la app, genéricas preferidas y resto de genéricas; por nombre dentro de cada grupo.

${table(list)}
`;
}

describe('16-b: the report of the foods the sodium and saturated-fat caps change', () => {
  const text = report();

  it('caps what the audit found green (parmesan, dried shrimp, cod liver oil)', () => {
    expect(text).toMatch(/\| US170848 \|[^\n]*\| verde \| (amarillo|naranja) \|/);
    expect(text).toMatch(/\| US2706366 \|[^\n]*\| verde \| naranja \| tope de sodio \|/);
    expect(text).toMatch(/\| US173577 \|[^\n]*\| verde \| naranja \|/);
  });

  it('the committed report is what the engine gives today (SEMAFORO_16B_REPORT=1 rewrites it)', () => {
    if (process.env.SEMAFORO_16B_REPORT === '1') {
      fs.mkdirSync('docs/reportes', { recursive: true });
      fs.writeFileSync(REPORT, text);
    }
    expect(fs.readFileSync(REPORT, 'utf8').replace(/\r\n/g, '\n')).toBe(text);
  });
});
