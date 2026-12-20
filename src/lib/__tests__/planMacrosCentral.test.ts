import { draftToPlan, emptyDraft, planToDraft } from '../../../coach-app/src/todoPlans';
import { parsePlanContent, parsePlanMacros } from '../planContent';
import { activePlanMacros, withPlanMacros } from '../personalizedMacros';

const day = { label: 'Día 1', meals: [{ name: 'Desayuno', items: [{ food: 'Mangú', amount: '1 taza' }] }] };
const base = { v: 2, kind: 'full', title: 'Plan', days: [day] };
const M = { kcal: 2100, protein: 150, carbs: 220, fat: 60 };

describe('macros inside a delivered plan (19-dic)', () => {
  test('a plan without macros still opens, and an older plan has none', () => {
    expect(parsePlanContent(base)).not.toHaveProperty('macros');
  });
  test('valid macros travel in the plan; a broken value rejects the whole plan', () => {
    expect(parsePlanContent({ ...base, macros: M })).toMatchObject({ macros: M });
    for (const bad of [{ ...M, kcal: -1 }, { ...M, kcal: 20000 }, { ...M, fat: NaN }, { ...M, protein: '150' }, { kcal: 2000 }, [1, 2], 'x']) {
      expect(() => parsePlanContent({ ...base, macros: bad })).toThrow();
    }
    expect(parsePlanMacros(undefined)).toBeUndefined();
  });
  test('Central: the four fields make macros; none make none; some of them is an error', () => {
    const d = emptyDraft(4);
    d.title = 'Plan';
    d.days[0]!.meals.Desayuno = 'Mangú: 1 taza';
    expect(draftToPlan(d, [])).not.toHaveProperty('macros');
    d.macros = { kcal: '2100', protein: '150', carbs: '220', fat: '60' };
    expect(draftToPlan(d, [])).toMatchObject({ macros: M });
    d.macros = { kcal: '2100,5', protein: '150', carbs: '220', fat: '60' };
    expect(draftToPlan(d, [])).toMatchObject({ macros: { kcal: 2100.5 } });
    d.macros = { kcal: '2100', protein: '', carbs: '', fat: '' };
    expect(() => draftToPlan(d, [])).toThrow('bad_plan:macros_incomplete');
  });
  test('a delivered plan opens back in the editor with its macros', () => {
    const plan = parsePlanContent({ ...base, macros: M });
    expect(planToDraft(plan, 1).macros).toEqual({ kcal: '2100', protein: '150', carbs: '220', fat: '60' });
  });
});

describe('activePlanMacros: only a running service with its delivered plan fixes the goal', () => {
  const svc = (over = {}) => ({ id: 's1', state: 'active', startDate: '2026-12-01', endDate: '2026-12-28', ...over });
  const coach = (over = {}) => ({ id: 'svcplan_s1', ok: true, plan: { v: 2, macros: M }, ...over });
  test('active service + plan with macros', () => {
    expect(activePlanMacros([svc()], [coach()])).toMatchObject({ id: 's1', kind: 'personalized', delivered: true, state: 'active', macros: M });
  });
  test.each([
    ['service not active', [svc({ state: 'delivered' })], [coach()]],
    ['service finished', [svc({ state: 'finished' })], [coach()]],
    ['no dates yet', [svc({ startDate: null })], [coach()]],
    ['plan of another service', [svc()], [coach({ id: 'svcplan_other' })]],
    ['plan could not be opened', [svc()], [coach({ ok: false })]],
    ['plan without macros', [svc()], [coach({ plan: { v: 2 } })]],
    ['old v1 plan', [svc()], [coach({ plan: { v: 1 } })]],
    ['nothing at all', [], []],
  ])('no overlay when %s', (_name, services, plans) => {
    expect(activePlanMacros(services as never, plans as never)).toBeNull();
  });
  test('the overlay only applies inside the plan dates, and out of range macros are ignored', () => {
    const plan = activePlanMacros([svc()], [coach()])!;
    const personal = { kcal: 1800, protein: 100, carbs: 200, fat: 50, waterMl: 2000 } as never;
    expect(withPlanMacros(personal, plan, '2026-12-10')).toMatchObject(M);
    expect(withPlanMacros(personal, plan, '2026-12-29')).toBe(personal);
    expect(withPlanMacros(personal, plan, '2026-11-30')).toBe(personal);
    // The app's own limits still apply to what the Central sent (kcal under 800).
    const low = activePlanMacros([svc()], [coach({ plan: { v: 2, macros: { ...M, kcal: 300 } } })])!;
    expect(withPlanMacros(personal, low, '2026-12-10')).toBe(personal);
  });
});
