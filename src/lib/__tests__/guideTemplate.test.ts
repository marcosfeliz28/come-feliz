/// <reference types="jest" />
/* The challenge Marcos writes (src/lib/guideTemplate.ts) and how the app uses it instead of the example. */
import { exampleTemplate, guideDay, setPublishedTemplate, templateCatalog, activeTemplateId } from '../guideExample';
import { extendLegacyTemplate, LEGACY_TEMPLATE_DAYS, parseGuideTemplate, TEMPLATE_DAYS } from '../guideTemplate';

describe('published challenge template', () => {
  afterEach(() => setPublishedTemplate(null));

  it('the example passes the checks, and an edited copy replaces the example days', () => {
    const t = parseGuideTemplate(exampleTemplate(), templateCatalog());
    expect(t.cut).toHaveLength(28);
    const own = { ...t, id: 'marcos-1', bulk: undefined };
    own.cut[0] = { rest: false, meals: [{ meal: 'lunch', items: [{ food: 'b-pechuga-plancha', grams: 150 }] }], routine: [{ exercise: 'squat', sets: 5, reps: 10 }] };
    setPublishedTemplate(parseGuideTemplate(own, templateCatalog()));
    expect(activeTemplateId()).toBe('marcos-1');
    expect(guideDay('cut', 1)).toMatchObject({ meals: [{ meal: 'lunch', items: [{ food: 'b-pechuga-plancha', grams: 150 }] }], routine: [{ exercise: 'squat', sets: 5, reps: 10 }] });
    // «Aumento» without its own days: more of the same.
    expect(guideDay('bulk', 1).meals[0]!.items[0]!.grams).toBe(195);
  });

  it('refuses unknown foods or exercises, wrong amounts, duplicated meals and a wrong number of days', () => {
    const cat = templateCatalog();
    const base = exampleTemplate();
    const withDay0 = (d: unknown) => ({ ...base, cut: [d, ...base.cut.slice(1)] });
    expect(() => parseGuideTemplate(withDay0({ rest: false, meals: [{ meal: 'lunch', items: [{ food: 'pizza-x', grams: 100 }] }], routine: [] }), cat)).toThrow();
    expect(() => parseGuideTemplate(withDay0({ rest: false, meals: [{ meal: 'lunch', items: [{ food: 'b-brocoli', grams: 0 }] }], routine: [] }), cat)).toThrow();
    expect(() => parseGuideTemplate(withDay0({ rest: false, meals: [{ meal: 'lunch', items: [{ food: 'b-brocoli', grams: 50 }] }, { meal: 'lunch', items: [{ food: 'b-brocoli', grams: 50 }] }], routine: [] }), cat)).toThrow();
    expect(() => parseGuideTemplate(withDay0({ rest: false, meals: [{ meal: 'lunch', items: [{ food: 'b-brocoli', grams: 50 }] }], routine: [{ exercise: 'backflip', sets: 3, reps: 5 }] }), cat)).toThrow();
    expect(() => parseGuideTemplate(withDay0({ rest: false, meals: [{ meal: 'lunch', items: [{ food: 'b-brocoli', grams: 50 }] }], routine: [{ exercise: 'squat', sets: 3, reps: 5, seconds: 30 }] }), cat)).toThrow();
    expect(() => parseGuideTemplate({ ...base, cut: base.cut.slice(0, 20) }, cat)).toThrow();
    // A challenge of the old length (21 days) is not accepted as it is.
    expect(() => parseGuideTemplate({ ...base, cut: base.cut.slice(0, 21) }, cat)).toThrow();
    expect(() => parseGuideTemplate({ ...base, id: 'Con Espacios' }, cat)).toThrow();
  });

  it('carries the coach message for each day, and checks it', () => {
    const cat = templateCatalog();
    const base = { ...exampleTemplate(), id: 'marcos-2' };
    const messages = Array.from({ length: TEMPLATE_DAYS }, (_, i) => (i === 0 ? '  ¡Bienvenido al reto!  ' : i === 6 ? 'Una semana: ¡bien hecho!' : ''));
    const t = parseGuideTemplate({ ...base, messages }, cat);
    expect(t.messages?.[0]).toBe('¡Bienvenido al reto!');
    setPublishedTemplate(t);
    expect(guideDay('cut', 1).message).toBe('¡Bienvenido al reto!');
    expect(guideDay('bulk', 7).message).toBe('Una semana: ¡bien hecho!');
    expect(guideDay('cut', 2).message).toBeUndefined();
    // All empty: no messages at all; wrong length or too long: refused.
    expect(parseGuideTemplate({ ...base, messages: Array(TEMPLATE_DAYS).fill(' ') }, cat).messages).toBeUndefined();
    expect(() => parseGuideTemplate({ ...base, messages: ['hola'] }, cat)).toThrow('bad_template:messages');
    expect(() => parseGuideTemplate({ ...base, messages: Array(TEMPLATE_DAYS).fill('x'.repeat(601)) }, cat)).toThrow('bad_template:message1');
    expect(() => parseGuideTemplate({ ...base, messages: Array(TEMPLATE_DAYS).fill(5) }, cat)).toThrow();
  });

  it('a challenge published at 21 days opens in the Central with days 22 to 28 from the example, its messages kept', () => {
    const cat = templateCatalog();
    const example = exampleTemplate();
    const own = { ...example, id: 'marcos-21', cut: example.cut.slice(0, LEGACY_TEMPLATE_DAYS), messages: Array.from({ length: LEGACY_TEMPLATE_DAYS }, (_, i) => (i === 0 ? 'Hola' : '')) };
    delete (own as { bulk?: unknown }).bulk;
    const extended = parseGuideTemplate(extendLegacyTemplate(own, example), cat);
    expect(extended.cut).toHaveLength(TEMPLATE_DAYS);
    expect(extended.cut.slice(21)).toEqual(example.cut.slice(21));
    expect(extended.messages).toHaveLength(TEMPLATE_DAYS);
    expect(extended.messages?.[0]).toBe('Hola');
    expect(extended.id).toBe('marcos-21');
    // Already 28 days, or not a challenge: nothing to extend.
    expect(extendLegacyTemplate(example, example)).toBeNull();
    expect(extendLegacyTemplate('x', example)).toBeNull();
  });
});
