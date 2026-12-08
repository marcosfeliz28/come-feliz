/*
 * Point 50: the six example plans (ES/EN). Their numbers are recomputed here from the built-in catalog, never trusted from the
 * day notes: every food is a catalog food, every amount is in grams, the note's totals match the catalog, kcal agree with
 * 4P + 4C + 9F within 5 %, Aumento eats more than Secado, and beginner plans use only beginner exercises.
 */
import ownRaw from '../../data/own-exercises.json';
import { LOCAL_FOODS } from '../../data/foods-latam';
import { VIDEOS_UNDER_REVIEW } from '../../data/videosUnderReview';
import { parseOwnExercises } from '../ownExercises';
import { PLAN_LIMITS, type PlanContent, type PlanDay } from '../planContent';
import { PLAN_TEMPLATE_IDS, PLAN_TEMPLATE_LABELS, PLAN_TEMPLATE_LINES, PLAN_TEMPLATE_WEEKS, planTemplate, templatePart, templatesFor, templatesForWeeks, type PlanTemplateId } from '../planTemplates';
import { CATALOG } from '../serviceCatalog';

const FOOD = new Map<string, (typeof LOCAL_FOODS)[number]>();
for (const f of LOCAL_FOODS) {
  FOOD.set(`es:${f.name.es}`, f);
  FOOD.set(`en:${f.name.en}`, f);
}
const OWN = new Map(parseOwnExercises(ownRaw).exercises.map((e) => [e.id, e]));
const BEGINNER: readonly PlanTemplateId[] = ['base-4', 'secado', 'gluteos-casa'];

type Totals = { kcal: number; protein: number; carbs: number; fat: number };
function dayTotals(day: PlanDay, locale: 'es' | 'en'): Totals {
  const t = { kcal: 0, protein: 0, carbs: 0, fat: 0 };
  for (const meal of day.meals ?? []) {
    for (const it of meal.items) {
      const food = FOOD.get(`${locale}:${it.food}`);
      if (!food) throw new Error(`not in the catalog: ${it.food}`);
      const m = /^(\d+) g$/.exec(it.amount);
      if (!m) throw new Error(`amount not in grams: ${it.amount}`);
      const g = Number(m[1]);
      expect(g).toBeGreaterThan(0);
      expect(g).toBeLessThanOrEqual(1000);
      for (const k of ['kcal', 'protein', 'carbs', 'fat'] as const) t[k] += (food.per100g[k] * g) / 100;
    }
  }
  return t;
}
/** «1774 kcal · Proteína 136,6 g · Carbohidratos 205,5 g · Grasa 47,9 g» (or the English line) → numbers. */
function noteTotals(note: string): Totals {
  const n = (re: RegExp) => Number(re.exec(note)![1]!.replace(',', '.'));
  return { kcal: n(/(\d+) kcal/), protein: n(/(?:Proteína|Protein) ([\d.,]+) g/), carbs: n(/(?:Carbohidratos|Carbs) ([\d.,]+) g/), fat: n(/(?:Grasa|Fat) ([\d.,]+) g/) };
}

const plans = Object.fromEntries(PLAN_TEMPLATE_IDS.map((id) => [id, { es: planTemplate(id, 'es'), en: planTemplate(id, 'en') }])) as Record<PlanTemplateId, { es: PlanContent; en: PlanContent }>;

describe('point 50: plan templates', () => {
  it('six templates, each a valid PlanContent v:2 in both languages, within the limits', () => {
    expect(PLAN_TEMPLATE_IDS).toHaveLength(6);
    for (const id of PLAN_TEMPLATE_IDS) {
      expect(PLAN_TEMPLATE_LABELS[id]).toBeTruthy();
      for (const p of [plans[id].es, plans[id].en]) {
        expect(p).toMatchObject({ v: 2, kind: 'full' });
        expect(p.days.length).toBeLessThanOrEqual(PLAN_LIMITS.days);
        // 28 labelled days (seven per week, four weeks of the cycle), so every check below covers days 22 to 28 too.
        expect(p.days).toHaveLength(28);
        expect(p.v === 2 ? p.weeks : 0).toBe(PLAN_TEMPLATE_WEEKS[id]);
      }
    }
  });

  it('the Central offers only templates of the purchase length (all when it is neither 4 nor 8)', () => {
    expect(templatesForWeeks(4)).toEqual(['base-4', 'secado', 'gluteos-casa']);
    expect(templatesForWeeks(8)).toEqual(['continuidad-8', 'aumento', 'gluteos-gimnasio']);
    expect(templatesForWeeks(12)).toEqual([...PLAN_TEMPLATE_IDS]);
    expect(templatesForWeeks(null)).toEqual([...PLAN_TEMPLATE_IDS]);
  });

  it('the Central filters by plan line too (GPT-053): Glúteos only for Glúteos, the diet or routine part for Solo dieta / Solo rutina', () => {
    const ids = (line: string | null, weeks: number | null) => templatesFor(line, weeks).map((c) => `${c.id}:${c.part}`);
    expect(ids('plan', 4)).toEqual(['base-4:full', 'secado:full']);
    expect(ids('plan', 8)).toEqual(['continuidad-8:full', 'aumento:full']);
    expect(ids('plan', 12)).toEqual(['base-4:full', 'secado:full', 'continuidad-8:full', 'aumento:full']);
    expect(ids('gluteos', 4)).toEqual(['gluteos-casa:full']);
    expect(ids('gluteos', 8)).toEqual(['gluteos-gimnasio:full']);
    expect(ids('gluteos', 12)).toEqual(['gluteos-casa:full', 'gluteos-gimnasio:full']);
    expect(ids('solo-dieta', 4)).toEqual(['base-4:diet', 'secado:diet']);
    expect(ids('solo-rutina', 4)).toEqual(['base-4:routine', 'secado:routine']);
    // No template for that line: none, never a wrong one.
    expect(ids('reto', 4)).toEqual([]);
    expect(ids(null, 4)).toEqual([]);
    expect(ids('otra', 4)).toEqual([]);
    // Every plan line of the catalogue gets templates of its own line only.
    for (const e of CATALOG.filter((x) => x.line && x.line !== 'reto' && !x.retired)) {
      const got = templatesFor(e.line, e.weeks);
      expect(got.length).toBeGreaterThan(0);
      for (const c of got) expect(PLAN_TEMPLATE_LINES[c.id]).toBe(e.line === 'gluteos' ? 'gluteos' : 'plan');
    }
  });

  it('a Solo dieta template has only meals and the daily totals; a Solo rutina one only the routine, without meals or totals', () => {
    for (const locale of ['es', 'en'] as const) {
      const full = planTemplate('base-4', locale);
      const diet = templatePart(full, 'diet');
      const routine = templatePart(full, 'routine');
      expect(diet.days).toHaveLength(full.days.length);
      expect(routine.days).toHaveLength(full.days.length);
      diet.days.forEach((d, i) => {
        expect(d.exercises).toBeUndefined();
        expect(d.meals).toEqual(full.days[i]!.meals);
        expect(d.note).toMatch(/^(Totales diarios aproximados|Estimated daily totals):/);
        expect(d.note).not.toMatch(/Fuerza|Strength|Descanso|Rest\./);
      });
      routine.days.forEach((d, i) => {
        expect(d.meals).toBeUndefined();
        expect(d.exercises).toEqual(full.days[i]!.exercises);
        expect(d.note ?? '').not.toMatch(/kcal/);
        // A rest day keeps its note, so the day is never empty.
        if (!d.exercises) expect(d.note).toBeTruthy();
      });
      expect(templatePart(full, 'full')).toBe(full);
      // The plan notes follow the part: no equipment or weekly training steps in a diet, no portion weights in a routine.
      expect(diet.notes).not.toMatch(/Equipo|Equipment|Semana \d|Week \d|cuerpo completo|full-body/);
      expect(diet.notes).toMatch(/Pesos de porción|Weights are edible portions/);
      expect(routine.notes).toMatch(/Equipo|Equipment/);
      expect(routine.notes).not.toMatch(/Pesos de porción|Weights are edible portions/);
      // The adult-example notice stays in both.
      for (const p of [diet, routine]) expect(p.notes).toMatch(/personas adultas|for adults/);
    }
  });

  it('ES and EN are the same plan: same days, meals, amounts and exercises', () => {
    for (const id of PLAN_TEMPLATE_IDS) {
      const { es, en } = plans[id];
      expect(en.days).toHaveLength(es.days.length);
      es.days.forEach((d, i) => {
        const e = en.days[i]!;
        expect((e.meals ?? []).map((m) => m.items.map((x) => x.amount))).toEqual((d.meals ?? []).map((m) => m.items.map((x) => x.amount)));
        expect((e.exercises ?? []).map((x) => [x.exercise, x.sets, x.reps, x.rest])).toEqual((d.exercises ?? []).map((x) => [x.exercise, x.sets, x.reps, x.rest]));
        // The same catalog food behind each line.
        (d.meals ?? []).forEach((m, j) => m.items.forEach((it, k) => expect(FOOD.get(`en:${e.meals![j]!.items[k]!.food}`)?.id).toBe(FOOD.get(`es:${it.food}`)?.id)));
      });
    }
  });

  it('every food is a catalog food in grams; the note totals match the catalog and kcal agree with 4P+4C+9F within 5 %', () => {
    for (const id of PLAN_TEMPLATE_IDS) {
      for (const locale of ['es', 'en'] as const) {
        for (const day of plans[id][locale].days) {
          if (!day.meals) continue;
          const t = dayTotals(day, locale);
          const shown = noteTotals(day.note ?? '');
          expect(Math.abs(shown.kcal - t.kcal)).toBeLessThanOrEqual(1);
          for (const k of ['protein', 'carbs', 'fat'] as const) expect(Math.abs(shown[k] - t[k])).toBeLessThanOrEqual(0.15);
          const fromMacros = 4 * t.protein + 4 * t.carbs + 9 * t.fat;
          expect(Math.abs(t.kcal - fromMacros) / t.kcal).toBeLessThanOrEqual(0.05);
        }
      }
    }
  });

  it('Aumento eats at least 20 % more than Secado on every paired day, with different foods or amounts', () => {
    const cut = plans.secado.es.days;
    const bulk = plans.aumento.es.days;
    cut.forEach((d, i) => {
      const a = dayTotals(d, 'es').kcal;
      const b = dayTotals(bulk[i]!, 'es').kcal;
      expect(b / a).toBeGreaterThanOrEqual(1.2);
      expect(JSON.stringify(bulk[i]!.meals)).not.toBe(JSON.stringify(d.meals));
    });
  });

  it('every exercise is in the library, with sets, reps and rest; no held video; beginner plans only beginner moves', () => {
    for (const id of PLAN_TEMPLATE_IDS) {
      for (const day of plans[id].es.days) {
        for (const ex of day.exercises ?? []) {
          const own = OWN.get(ex.exercise ?? '');
          expect({ id, ex: ex.exercise, known: !!own }).toEqual({ id, ex: ex.exercise, known: true });
          expect(own!.name.es).toBe(ex.name);
          expect(ex.sets).toMatch(/^\d+$/);
          expect(ex.reps).toMatch(/^\d+(?: s)?$/);
          expect(ex.rest).toMatch(/^\d+ s$/);
          expect(VIDEOS_UNDER_REVIEW.has(ex.exercise!)).toBe(false);
          if (BEGINNER.includes(id)) expect({ id, ex: ex.exercise, level: own!.level }).toEqual({ id, ex: ex.exercise, level: 'principiante' });
        }
      }
      for (const day of plans[id].en.days) for (const ex of day.exercises ?? []) expect(OWN.get(ex.exercise ?? '')?.name.en).toBe(ex.name);
    }
  });

  it('no two templates share the same routine', () => {
    const routine = (id: PlanTemplateId) => JSON.stringify(plans[id].es.days.map((d) => (d.exercises ?? []).map((e) => [e.exercise, e.sets, e.reps])));
    expect(new Set(PLAN_TEMPLATE_IDS.map(routine)).size).toBe(6);
  });

  it('say they are examples, not a prescription, and promise nothing', () => {
    for (const id of PLAN_TEMPLATE_IDS) {
      expect(plans[id].es.notes).toMatch(/no es un diagnóstico|prescripción/);
      expect(plans[id].en.notes).toMatch(/not a diagnosis|prescription/);
      const all = JSON.stringify(plans[id]);
      expect(all).not.toMatch(/garantiz|guarantee|\bcura\b|\bcure|quema(?:r)? grasa|fat burn/i);
    }
  });
});

describe('exerciseNameIndex (the Central matches typed exercise lines with it)', () => {
  it('knows every name in both languages, including library names merged into a challenge exercise', () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { exerciseNameIndex } = require('../ownExercises') as typeof import('../ownExercises');
    const index = exerciseNameIndex();
    expect(index).toContainEqual({ id: 'squat', name: 'Sentadilla al aire' });
    expect(index).toContainEqual({ id: 'glute_bridge', name: 'Puente de glúteos' });
    expect(index).toContainEqual({ id: 'sentadilla-goblet', name: 'Goblet squat' });
  });
});
