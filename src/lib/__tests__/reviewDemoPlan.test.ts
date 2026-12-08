/// <reference types="jest" />
import { isReviewDemo, REVIEW_DEMO_TEMPLATE, reviewDemoPlan } from '../../data/reviewDemoPlan';
import { en } from '../../i18n/en';
import { es } from '../../i18n/es';
import { parsePlanContent } from '../planContent';

/* L2-27: the phone's demo plan for a store-review sandbox purchase. */

describe('store-review demo plan', () => {
  it('matches the server template id, and only that id', () => {
    expect(REVIEW_DEMO_TEMPLATE).toBe('review_demo');
    expect(isReviewDemo('review_demo')).toBe(true);
    for (const t of [null, undefined, 'ejemplo-1', '']) expect(isReviewDemo(t)).toBe(false);
  });

  it('is a valid plan in both languages, labelled as a demo, with no personal data', () => {
    for (const locale of ['es', 'en']) {
      const plan = reviewDemoPlan(locale);
      expect(parsePlanContent(plan)).toEqual(plan);
      expect(plan.title).toMatch(/demostración|Demo/i);
    }
  });

  it('says it is a demo, not prepared by a coach, without health data; no doctor, nothing guaranteed', () => {
    for (const text of [es.myPlan.demo.note, en.myPlan.demo.note]) {
      expect(text).not.toMatch(/garantiz|guarante|médic|doctor|nutricionista|dietitian/i);
    }
    expect(es.myPlan.demo.note).toContain('No la preparó una coach');
    expect(en.myPlan.demo.note).toContain('No coach prepared it');
  });
});
