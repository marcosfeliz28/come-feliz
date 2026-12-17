import { exerciseThumb } from '../exerciseThumb';
import { ownExercise } from '../ownExercises';
import { preview21 } from '../preview21';
import { supplementById } from '../supplementCatalog';

describe('21-day preview using local examples', () => {
  it('uses 21 different menus with four portions and exact daily totals for each goal', () => {
    const plans = (['cut', 'maintain', 'bulk'] as const).map(goal => preview21(goal, 3, 'es'));
    for (const plan of plans) {
      expect(plan).toHaveLength(21);
      expect(new Set(plan.map(day => day.meals.map(m => m.detail).join('|'))).size).toBe(21);
      plan.forEach(({ meals, macros, day }, i) => {
        expect(day).toBe(i + 1);
        expect(meals).toHaveLength(4);
        for (const meal of meals) expect(meal.detail).toMatch(/\d+ g\)/);
        for (const key of ['kcal', 'protein', 'carbs', 'fat'] as const) {
          expect(macros[key]).toBeGreaterThan(0);
          expect(macros[key]).toBe(meals.reduce((sum, meal) => sum + meal[key], 0));
        }
      });
    }
    plans[1].forEach(({ macros }, i) => {
      expect(plans[0][i].macros.kcal).toBeLessThan(macros.kcal);
      expect(plans[2][i].macros.kcal).toBeGreaterThan(macros.kcal);
    });
  });

  for (const place of ['home', 'gym'] as const) {
    for (const frequency of [2, 3, 4] as const) {
      it(`schedules ${frequency} sessions a week at ${place} with valid thumbnails and translations`, () => {
        for (const locale of ['es', 'en'] as const) {
          const plan = preview21('maintain', frequency, locale, place);
          for (const start of [0, 7, 14]) {
            expect(plan.slice(start, start + 7).filter(d => d.exercises.length)).toHaveLength(frequency);
          }
          for (const { exercises } of plan) {
            expect(new Set(exercises.map(e => e.id)).size).toBe(exercises.length);
            for (const { id, name, sets } of exercises) {
              expect(ownExercise(id)?.name[locale]).toBe(name);
              expect(exerciseThumb(id)).toBeDefined();
              expect(sets).toMatch(/^\d × \d/);
              if (place === 'home') expect(ownExercise(id)?.gear).toBe('ninguno');
            }
          }
        }
      });
    }
  }

  it('links optional reading to the session and goal in both languages, without changing nutrition', () => {
    for (const goal of ['cut', 'maintain', 'bulk'] as const) {
      const es = preview21(goal, 2, 'es');
      const en = preview21(goal, 4, 'en');
      expect(es.map(d => d.macros)).toEqual(en.map(d => d.macros));
      expect(es[0].meals[0].detail).not.toBe(en[0].meals[0].detail);
      for (const locale of ['es', 'en'] as const) {
        for (const day of locale === 'es' ? es : en) {
          const [item] = day.supplements;
          expect(item.id).toBe(!day.exercises.length ? 'whey-protein' : goal === 'bulk' ? 'creatine' : 'electrolytes');
          expect(item.name).toBe(supplementById(item.id)?.name[locale]);
          expect(item.detail.startsWith(locale === 'es' ? 'Opcional.' : 'Optional.')).toBe(true);
        }
      }
    }
  });
});
