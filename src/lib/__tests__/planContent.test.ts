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

describe('plan v:2 (meals and exercises in the same day)', () => {
  const v2 = {
    v: 2,
    kind: 'full',
    title: 'Plan de Ana, semana 1',
    weeks: 4,
    days: [
      { label: 'Lunes', meals: [{ name: 'Desayuno', items: [{ food: 'Mangú', amount: '1 taza' }] }], exercises: [{ exercise: 'squat', name: 'Sentadilla', sets: '3', reps: '12' }] },
      { label: 'Martes', meals: [{ name: 'Almuerzo', items: [{ food: 'Pollo guisado' }] }] },
      { label: 'Domingo', note: 'Descanso: camina 20 minutos.' },
    ],
  };

  it('reads days with meals, exercises, both, or only a note', () => {
    const p = parsePlanContent(v2);
    expect(p).toMatchObject({ v: 2, kind: 'full', weeks: 4 });
    expect(p.days[0]!.exercises![0]).toEqual({ exercise: 'squat', name: 'Sentadilla', sets: '3', reps: '12' });
    expect(p.days[1]!.exercises).toBeUndefined();
    expect(p.days[2]).toEqual({ label: 'Domingo', note: 'Descanso: camina 20 minutos.' });
  });

  it('refuses an empty day, a bad exercise id, wrong weeks or a mixed-up kind', () => {
    expect(() => parsePlanContent({ ...v2, days: [{ label: 'Vacío' }] })).toThrow('bad_plan:day0.empty');
    expect(() => parsePlanContent({ ...v2, days: [{ label: 'X', exercises: [{ exercise: 'No Vale', name: 'a', sets: '1', reps: '1' }] }] })).toThrow('bad_plan:exercise0.id');
    expect(() => parsePlanContent({ ...v2, weeks: 20 })).toThrow('bad_plan:weeks');
    expect(() => parsePlanContent({ ...v2, kind: 'diet' })).toThrow('bad_plan:kind');
    expect(() => parsePlanContent({ ...v2, v: 1 })).toThrow('bad_plan:kind');
  });

  it('keeps v:1 exactly as before, ignoring exercise ids there', () => {
    const p = parsePlanContent({ v: 1, kind: 'routine', title: 'R', days: [{ label: 'D', exercises: [{ exercise: 'squat', name: 'Sentadilla', sets: '3', reps: '12' }] }] });
    expect(p.days[0]!.exercises![0]).toEqual({ name: 'Sentadilla', sets: '3', reps: '12' });
  });
});

describe('a new version of a plan (audit point 48)', () => {
  const v2 = { v: 2, kind: 'full', title: 'Plan', days: [{ label: 'Día 1', meals: [{ name: 'Desayuno', items: [{ food: 'Mangú', amount: '' }] }] }] };

  it('keeps the version and the note «Qué cambió», trimmed', () => {
    expect(parsePlanContent({ ...v2, version: 3, changes: '  Cambié la cena.  ' })).toMatchObject({ version: 3, changes: 'Cambié la cena.' });
    expect(parsePlanContent(v2)).not.toHaveProperty('version');
  });

  it('refuses a version out of range or a note too long', () => {
    expect(() => parsePlanContent({ ...v2, version: 0 })).toThrow('bad_plan:planVersion');
    expect(() => parsePlanContent({ ...v2, version: 2.5 })).toThrow('bad_plan:planVersion');
    expect(() => parsePlanContent({ ...v2, version: PLAN_LIMITS.versions + 1 })).toThrow('bad_plan:planVersion');
    expect(() => parsePlanContent({ ...v2, changes: 'x'.repeat(PLAN_LIMITS.changes + 1) })).toThrow('bad_plan:changes');
  });

  it('a v:1 plan has no version fields, whatever it carries', () => {
    const p = parsePlanContent({ v: 1, kind: 'diet', title: 'D', version: 4, changes: 'x', days: [{ label: 'D', meals: [] }] });
    expect(p).not.toHaveProperty('version');
    expect(p).not.toHaveProperty('changes');
  });
});
