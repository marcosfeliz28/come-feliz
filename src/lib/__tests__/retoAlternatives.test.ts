/*
 * L3-09 (owner-approved, 8 Dec 2026): the Dominican alternatives of the 28-day templates. The proportional formulas with Dot's
 * own table, the foods behind them, and that Secado and Aumento carry the same alternative, with the same grams, in ES and EN.
 */
import { LOCAL_FOODS } from '../../data/foods-latam';
import { CHICKEN_GRILLED_PROTEIN_X100, RETO_ALTERNATIVES, RETO_ALTERNATIVE_TEXT, TURKEY_PROTEIN_X100 } from '../../data/retoAlternatives';
import { isAlternativeNoteLine, planTemplate, PLAN_TEMPLATE_IDS, templatePart } from '../planTemplates';
import { PLAN_LIMITS } from '../planContent';
import { alternativeFor, alternativeNoteLines, alternativeShortText, proportionalGrams } from '../retoAlternatives';

const FOOD = new Map(LOCAL_FOODS.map((f) => [f.id, f]));
const grams = (food: string, g: number) => alternativeFor(food, g, 'es')!.foods.map((f) => f.grams);

describe('L3-09: proportional alternatives', () => {
  it('rounds to whole grams, half up, without floating-point slips', () => {
    expect(proportionalGrams(165, 70, 100)).toBe(116); // 115.5 (0.7 × 165 is 115.49999… in floating point)
    expect(proportionalGrams(175, 70, 100)).toBe(123); // 122.5
    expect(proportionalGrams(130, 75, 100)).toBe(98); // 97.5
    expect(proportionalGrams(10, 1, 1)).toBe(10);
  });

  it('matches every row of Dot’s table', () => {
    // Fresas → lechosa: 0.70 ×.
    expect([130, 140, 165, 175].map((g) => grams('fr-fresas', g)[0])).toEqual([91, 98, 116, 123]);
    // Pavo → pollo a la plancha (USDA 171534): × 30.1 / 30.54.
    expect([130, 155, 160, 185].map((g) => grams('b-pavo-pechuga', g)[0])).toEqual([128, 153, 158, 182]);
    // Almendras → maní sin sal: the same grams.
    expect([10, 15, 20].map((g) => grams('b-almendras', g)[0])).toEqual([10, 15, 20]);
    // Salmón → tilapia 0.875 × + aguacate 0.75 ×.
    expect([120, 130, 145, 160, 175].map((g) => grams('b-salmon', g))).toEqual([
      [105, 90],
      [114, 98],
      [127, 109],
      [140, 120],
      [153, 131],
    ]);
    // The reto screen's own portions (guideExample.ts): fresas 100 g, pavo 120 g, salmón 110 g.
    expect(grams('fr-fresas', 100)).toEqual([70]);
    expect(grams('b-pavo-pechuga', 120)).toEqual([118]);
    expect(grams('b-salmon', 110)).toEqual([96, 83]);
    expect(alternativeFor('b-arroz-integral', 100, 'es')).toBeNull();
  });

  it('every food exists in the catalogue; the chicken record is USDA FDC 171534 and its ratio uses the catalogue protein', () => {
    for (const a of RETO_ALTERNATIVES) {
      expect(FOOD.has(a.from)).toBe(true);
      for (const p of a.parts) expect(FOOD.has(p.food)).toBe(true);
    }
    expect(RETO_ALTERNATIVES.map((a) => a.from)).toEqual(['fr-fresas', 'b-pavo-pechuga', 'b-almendras', 'b-salmon']);
    const chicken = FOOD.get('b-pechuga-parrilla')!;
    expect(chicken.source).toBe('usda:171534');
    expect(chicken.per100g).toMatchObject({ kcal: 151, protein: 30.54, carbs: 0, fat: 3.17, sodium: 52 });
    expect(Math.round(FOOD.get('b-pavo-pechuga')!.per100g.protein * 100)).toBe(TURKEY_PROTEIN_X100);
    expect(Math.round(chicken.per100g.protein * 100)).toBe(CHICKEN_GRILLED_PROTEIN_X100);
    // Its names differ from the older record's, so a template line by name never changes food.
    expect(chicken.name.es).not.toBe(FOOD.get('b-pechuga-plancha')!.name.es);
    expect(chicken.name.en).not.toBe(FOOD.get('b-pechuga-plancha')!.name.en);
  });

  it('peanuts: unsalted only, never the salted alias, always with the allergy warning', () => {
    for (const locale of ['es', 'en'] as const) {
      const alt = alternativeFor('b-almendras', 20, locale)!;
      expect(alt.foods[0]!.name).toBe(locale === 'es' ? 'Maní tostado sin sal' : 'Unsalted roasted peanuts');
      expect(alt.foods[0]!.name).not.toMatch(/salado|\bsalted/i);
      expect(alternativeShortText(alt, locale)).toContain(locale === 'es' ? 'No uses maní si tienes alergia al maní.' : 'peanut allergy');
    }
    expect(alternativeShortText(alternativeFor('fr-fresas', 100, 'es')!, 'es')).toBe('Alternativa: Lechosa 70 g.');
    expect(alternativeShortText(alternativeFor('b-salmon', 120, 'en')!, 'en')).toBe('Optional alternative: Grilled tilapia 105 g and Avocado 90 g.');
  });

  it('the notice is the owner-approved line, and no text makes a claim', () => {
    expect(RETO_ALTERNATIVE_TEXT.notice.es).toBe('Si no lo consigues, revisa la alternativa. La porción y los valores pueden cambiar.');
    expect(RETO_ALTERNATIVE_TEXT.notice.en).toBe('If you can’t find it, check the alternative. The serving and nutrition values may differ.');
    const all = JSON.stringify([RETO_ALTERNATIVE_TEXT, RETO_ALTERNATIVES]);
    expect(all).not.toMatch(/garantiz|guarante|cura|cure/i);
  });
});

describe('L3-09: Secado and Aumento templates', () => {
  const byName = (locale: 'es' | 'en') => new Map(LOCAL_FOODS.map((f) => [f.name[locale], f.id]));
  const numbers = (lines: string[]) => lines.map((l) => (l.match(/\d+(?= g)/g) ?? []).join(','));

  it('each day note carries the alternative of each of its foods, recomputed from the rule, the same in ES and EN', () => {
    let applications = 0;
    for (const id of ['secado', 'aumento'] as const) {
      const perLocale = (['es', 'en'] as const).map((locale) => {
        const names = byName(locale);
        return planTemplate(id, locale).days.map((d) => {
          const items = (d.meals ?? []).flatMap((m) => m.items.map((it) => ({ food: names.get(it.food)!, grams: Number(/^(\d+) g$/.exec(it.amount)![1]) })));
          const expected = alternativeNoteLines(items, locale);
          const shown = (d.note ?? '').split('\n').filter(isAlternativeNoteLine);
          expect(shown).toEqual(expected);
          // Right after the totals line, so the Central and the phone show them with the meals.
          if (expected.length) expect((d.note ?? '').split('\n').slice(1, 1 + expected.length)).toEqual(expected);
          expect((d.note ?? '').length).toBeLessThanOrEqual(PLAN_LIMITS.note);
          applications += items.filter((it) => RETO_ALTERNATIVES.some((a) => a.from === it.food)).length;
          return shown;
        });
      });
      const [es, en] = perLocale as [string[][], string[][]];
      expect(en.map((d) => d.length)).toEqual(es.map((d) => d.length));
      expect(en.map(numbers)).toEqual(es.map(numbers));
      expect(es.flat().length).toBeGreaterThan(0);
    }
    // Every application (Secado 27 + Aumento 25, in each language) is covered.
    expect(applications).toBe(2 * (27 + 25));
  });

  it('the other templates have no alternatives', () => {
    for (const id of PLAN_TEMPLATE_IDS.filter((x) => x !== 'secado' && x !== 'aumento')) {
      for (const locale of ['es', 'en'] as const) for (const d of planTemplate(id, locale).days) expect((d.note ?? '').split('\n').some(isAlternativeNoteLine)).toBe(false);
    }
  });

  it('Solo dieta keeps the alternatives with the totals; Solo rutina drops them', () => {
    for (const locale of ['es', 'en'] as const) {
      const full = planTemplate('secado', locale);
      const diet = templatePart(full, 'diet');
      const routine = templatePart(full, 'routine');
      full.days.forEach((d, i) => {
        const alt = (d.note ?? '').split('\n').filter(isAlternativeNoteLine);
        expect((diet.days[i]!.note ?? '').split('\n').filter(isAlternativeNoteLine)).toEqual(alt);
        expect((routine.days[i]!.note ?? '').split('\n').some(isAlternativeNoteLine)).toBe(false);
      });
    }
  });
});
