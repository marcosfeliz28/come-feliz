/// <reference types="jest" />
/* The challenge Marcos writes (src/lib/guideTemplate.ts) and how the app uses it instead of the example. */
import { exampleTemplate, guideDay, setPublishedTemplate, templateCatalog, activeTemplateId } from '../guideExample';
import { parseGuideTemplate } from '../guideTemplate';

describe('published challenge template', () => {
  afterEach(() => setPublishedTemplate(null));

  it('the example passes the checks, and an edited copy replaces the example days', () => {
    const t = parseGuideTemplate(exampleTemplate(), templateCatalog());
    expect(t.cut).toHaveLength(21);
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
    expect(() => parseGuideTemplate({ ...base, id: 'Con Espacios' }, cat)).toThrow();
  });
});
