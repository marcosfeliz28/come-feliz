import { cleanDraft, cleanDrafts, draftHasContent, draftToPlan, emptyDraft, planProblem, planToDraft } from '../../../coach-app/src/todoPlans';
import { MACRO_RANGE, parsePlanContent, parsePlanMacros } from '../planContent';
import { GOAL_LIMITS } from '../validate';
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

describe('QA 20-dic (Dot): drafts keep the macros and the range is the app\'s', () => {
  const draft = () => { const d = emptyDraft(4); d.title = 'Plan'; d.days[0]!.meals.Desayuno = 'Mangú: 1 taza'; return d; };
  test('the plan limits are the same as the phone\'s own goal limits', () => {
    for (const k of ['kcal', 'protein', 'carbs', 'fat'] as const) expect([GOAL_LIMITS[k].min, GOAL_LIMITS[k].max]).toEqual([...MACRO_RANGE[k]]);
  });
  test('the Central refuses what the phone would ignore (300 kcal) and says why', () => {
    const d = draft();
    d.macros = { kcal: '300', protein: '150', carbs: '220', fat: '60' };
    let why: unknown;
    try { draftToPlan(d, []); } catch (e) { why = e; }
    expect(why).toBeInstanceOf(Error);
    expect(planProblem(why)).toContain('entre 800 y 8000');
    d.macros = { kcal: '800', protein: '500', carbs: '1000', fat: '400' };
    expect(draftToPlan(d, [])).toMatchObject({ macros: { kcal: 800, fat: 400 } });
    d.macros = { kcal: '8001', protein: '150', carbs: '220', fat: '60' };
    expect(() => draftToPlan(d, [])).toThrow();
  });
  test('text that is not a number is refused, never turned into zero', () => {
    const d = draft();
    d.macros = { kcal: 'abc', protein: '150', carbs: '220', fat: '60' };
    expect(() => draftToPlan(d, [])).toThrow();
  });
  test('a saved draft keeps its macros, even partial, and does not turn them into numbers', () => {
    const d = draft();
    d.macros = { kcal: '2100', protein: '', carbs: '', fat: '' };
    const back = cleanDraft(JSON.parse(JSON.stringify(d)))!;
    expect(back.macros).toEqual({ kcal: '2100', protein: '', carbs: '', fat: '' });
    expect(() => draftToPlan(back, [])).toThrow('bad_plan:macros_incomplete');
    d.macros = { kcal: '2100', protein: '150', carbs: '220', fat: '60' };
    expect(draftToPlan(cleanDraft(JSON.parse(JSON.stringify(d)))!, [])).toMatchObject({ macros: M });
  });
  test('a draft with nothing but macros is worth keeping; empty macros are not stored', () => {
    const d = emptyDraft(null);
    expect(draftHasContent(d)).toBe(false);
    d.macros = { kcal: '2000', protein: '', carbs: '', fat: '' };
    expect(draftHasContent(d)).toBe(true);
    d.macros = { kcal: '', protein: '', carbs: '', fat: '' };
    expect(cleanDraft(JSON.parse(JSON.stringify(d)))).not.toHaveProperty('macros');
  });
  test('drafts.bin survives a restart with the macros (cleanDrafts)', () => {
    const d = draft();
    d.macros = { kcal: '2100', protein: '150', carbs: '', fat: '' };
    expect(cleanDrafts({ abcdefgh12: JSON.parse(JSON.stringify(d)) }).abcdefgh12!.macros).toEqual(d.macros);
  });
  test('garbage in drafts.bin macros is cut, not thrown', () => {
    const d = JSON.parse(JSON.stringify(draft()));
    d.macros = { kcal: 'x'.repeat(100), protein: 5, carbs: null, fat: ['1'] };
    expect(cleanDraft(d)!.macros).toEqual({ kcal: 'xxxxxxxx', protein: '', carbs: '', fat: '' });
  });
});
