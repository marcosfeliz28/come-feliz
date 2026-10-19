/// <reference types="jest" />
/* A plan from the coach (src/lib/planContent.ts): checked the same way in the app and in his desktop program. */
import { parseExerciseLine, parseFoodLines, parsePlanContent, PLAN_LIMITS } from '../planContent';

const diet = {
  v: 1,
  kind: 'diet',
  title: 'Semana 1',
  notes: 'Toma agua en cada comida.',
  days: [{ label: 'Lunes', meals: [{ name: 'Desayuno', items: [{ food: 'Mangú', amount: '1 taza' }, { food: 'Huevos', amount: '2' }] }] }],
};

describe('plan content', () => {
  it('a diet and a routine come back cleaned', () => {
    expect(parsePlanContent({ ...diet, title: '  Semana 1 \u0007' })).toEqual({ ...diet, title: 'Semana 1' });
    const routine = { v: 1, kind: 'routine', title: 'Glúteos A', days: [{ label: 'Día 1', exercises: [{ name: 'Hip thrust', sets: '4', reps: '12', rest: '60 s' }] }] };
    expect(parsePlanContent(routine)).toEqual(routine);
  });

  it('refuses what is broken, empty or too big', () => {
    expect(() => parsePlanContent(null)).toThrow();
    expect(() => parsePlanContent({ ...diet, v: 2 })).toThrow();
    expect(() => parsePlanContent({ ...diet, kind: 'pills' })).toThrow();
    expect(() => parsePlanContent({ ...diet, days: [] })).toThrow();
    expect(() => parsePlanContent({ ...diet, title: 'x'.repeat(PLAN_LIMITS.title + 1) })).toThrow();
    expect(() => parsePlanContent({ ...diet, days: Array.from({ length: PLAN_LIMITS.days + 1 }, () => diet.days[0]) })).toThrow();
    expect(() => parsePlanContent({ ...diet, days: [{ label: 'Lunes', meals: [{ name: 'Desayuno', items: [{ amount: '1' }] }] }] })).toThrow();
  });

  it('food lines as Marcos writes them', () => {
    expect(parseFoodLines('Mangú — 1 taza\nHuevos: 2\n\nAguacate - 1/4\nCafé')).toEqual([
      { food: 'Mangú', amount: '1 taza' },
      { food: 'Huevos', amount: '2' },
      { food: 'Aguacate', amount: '1/4' },
      { food: 'Café', amount: '' },
    ]);
  });

  it('exercise lines', () => {
    expect(parseExerciseLine('Sentadilla 4x12 descanso 60 s')).toEqual({ name: 'Sentadilla', sets: '4', reps: '12', rest: '60 s' });
    expect(parseExerciseLine('Plancha 3 x 30 s')).toEqual({ name: 'Plancha', sets: '3', reps: '30 s' });
    expect(parseExerciseLine('Caminar 30 minutos')).toEqual({ name: 'Caminar 30 minutos', sets: '-', reps: '-' });
    expect(parseExerciseLine('  ')).toBeNull();
  });
});
