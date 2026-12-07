/// <reference types="jest" />
import type { PlanContent } from '../planContent';
import { addPlanRoutines, planRoutineImportKey, planToRoutineDrafts, repsFrom, routineName, setsFrom } from '../planRoutines';
import { ROUTINE_LIMITS, sanitizeRoutines, type Routine } from '../routines';

const plan = (days: PlanContent['days'], title = 'Plan de 4 semanas'): PlanContent => ({ v: 2, kind: 'full', title, days }) as PlanContent;

describe('planRoutines: the plan routine into «Mis rutinas» (point 52)', () => {
  it('reads sets and reps the way Marcos writes them', () => {
    expect(setsFrom('4')).toBe(4);
    expect(setsFrom('-')).toBe(3);
    expect(setsFrom('25')).toBe(ROUTINE_LIMITS.sets.max);
    expect(repsFrom('12')).toEqual({ reps: 12 });
    expect(repsFrom('8-12')).toEqual({ reps: 8 });
    expect(repsFrom('30 s')).toEqual({ seconds: 30 });
    expect(repsFrom('45 seg')).toEqual({ seconds: 45 });
    expect(repsFrom('1 min')).toEqual({ seconds: 60 });
    expect(repsFrom('2 s')).toEqual({ seconds: ROUTINE_LIMITS.seconds.min });
    expect(repsFrom('500')).toEqual({ reps: ROUTINE_LIMITS.reps.max });
    expect(repsFrom('al fallo')).toEqual({});
  });

  it('names each routine after the plan and the day, within the limit', () => {
    expect(routineName('Plan de 4 semanas', 'Día 1')).toBe('Plan de 4 semanas · Día 1');
    const long = routineName('T'.repeat(70), 'Día 1');
    expect(long.length).toBe(ROUTINE_LIMITS.nameChars);
    expect(long.endsWith('…')).toBe(true);
  });

  it('a later version of the plan (point 48) says which one in the routine name', () => {
    expect(routineName('Plan de 4 semanas', 'Día 1', 1)).toBe('Plan de 4 semanas · Día 1');
    expect(routineName('Plan de 4 semanas', 'Día 1', 3)).toBe('Plan de 4 semanas · v3 · Día 1');
    const plan = { v: 2 as const, kind: 'full' as const, title: 'Plan', version: 2, changes: 'Más series', days: [{ label: 'Día 1', exercises: [{ name: 'Sentadilla', sets: '4', reps: '12', exercise: 'squat' }] }] };
    expect(planToRoutineDrafts(plan).drafts[0]?.name).toBe('Plan · v2 · Día 1');
  });

  it('turns days with library exercises into valid routines; free-text exercises and meal-only days stay in «Mi plan»', () => {
    const { drafts, skipped } = planToRoutineDrafts(
      plan([
        { label: 'Día 1', exercises: [{ name: 'Sentadilla', sets: '4', reps: '12', rest: '60 s', exercise: 'squat' }, { name: 'Caminar', sets: '1', reps: '30 min' }] },
        { label: 'Día 2', meals: [{ name: 'Desayuno', items: [{ food: 'Mangú', amount: '1 taza' }] }] },
        { label: 'Día 3', exercises: [{ name: 'Plancha', sets: '3', reps: '30 s', exercise: 'plank' }] },
      ]),
    );
    expect(drafts).toEqual([
      { name: 'Plan de 4 semanas · Día 1', items: [{ exercise: 'squat', sets: 4, reps: 12 }] },
      { name: 'Plan de 4 semanas · Día 3', items: [{ exercise: 'plank', sets: 3, seconds: 30 }] },
    ]);
    expect(skipped).toBe(1);
    // What is added is exactly what «Mis rutinas» keeps (no unknown field, nothing dropped by the sanitizer).
    const { next } = addPlanRoutines([], drafts, (() => { let n = 0; return () => `r${++n}`; })(), 5);
    expect(sanitizeRoutines(next)).toEqual(next);
  });

  it('a day with more than 20 exercises keeps 20 and counts the rest', () => {
    const many = Array.from({ length: 23 }, (_, i) => ({ name: `Ejercicio ${i}`, sets: '3', reps: '10', exercise: `ex-${i}` }));
    const { drafts, skipped } = planToRoutineDrafts(plan([{ label: 'Día 1', exercises: many }]));
    expect(drafts[0]!.items).toHaveLength(ROUTINE_LIMITS.items);
    expect(skipped).toBe(3);
  });

  it('the same exercise twice in a day is kept once, as the routine editor allows', () => {
    const { drafts, skipped } = planToRoutineDrafts(
      plan([{ label: 'Día 1', exercises: [{ name: 'Sentadilla', sets: '4', reps: '12', exercise: 'squat' }, { name: 'Sentadilla', sets: '2', reps: '20', exercise: 'squat' }] }]),
    );
    expect(drafts[0]!.items).toEqual([{ exercise: 'squat', sets: 4, reps: 12 }]);
    expect(skipped).toBe(1);
  });

  it('adds new routines without replacing any, as many as fit under 30', () => {
    const existing: Routine[] = Array.from({ length: 29 }, (_, i) => ({ id: `e${i}`, name: `Mía ${i}`, items: [{ exercise: 'squat', sets: 3, reps: 10 }], createdAt: 1, updatedAt: 1 }));
    const drafts = [
      { name: 'A', items: [{ exercise: 'squat', sets: 3 }] },
      { name: 'B', items: [{ exercise: 'squat', sets: 3 }] },
    ];
    const r = addPlanRoutines(existing, drafts, () => 'new1', 9);
    expect(r.added).toBe(1);
    expect(r.noRoom).toBe(1);
    expect(r.next).toHaveLength(30);
    expect(r.next.slice(0, 29)).toEqual(existing);
    expect(r.next[29]).toEqual({ id: 'new1', name: 'A', items: [{ exercise: 'squat', sets: 3 }], createdAt: 9, updatedAt: 9 });
  });

  it('keeps the import record per owner and plan', () => {
    expect(planRoutineImportKey('cf_a', 'svcplan_x')).toBe('planRoutineImport:v1:cf_a:svcplan_x');
  });
});
