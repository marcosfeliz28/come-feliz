/// <reference types="jest" />
/*
 * «Retos y planes», phase A (proposal v2 after the audit of 3 October 2026): the health requirements
 * come before any purchase, a «yes» that excludes or needs review never leads to buying, and the app
 * opens on the chosen path once per launch.
 */
import {
  ELIGIBILITY_QUESTIONS,
  evaluateEligibility,
  guideProduct,
  isProductId,
  planProduct,
  PLAN_WEEKS,
  productKind,
  questionsFor,
  resetStartRedirect,
  sanitizeStartTab,
  takeStartRedirect,
} from '../plans';

const allNo = (ids: string[]) => Object.fromEntries(ids.map((id) => [id, false]));

describe('products', () => {
  it('six products: two guides and four plan lengths', () => {
    expect(guideProduct('cut')).toBe('guide_cut');
    expect(guideProduct('bulk')).toBe('guide_bulk');
    expect(PLAN_WEEKS.map(planProduct)).toEqual(['plan_4', 'plan_8', 'plan_12', 'plan_16']);
    expect(productKind('guide_bulk')).toBe('guide');
    expect(productKind('plan_12')).toBe('plan');
    expect(isProductId('plan_16')).toBe(true);
    expect(isProductId('plan_31')).toBe(false);
    expect(isProductId(undefined)).toBe(false);
  });
});

describe('health requirements, before paying', () => {
  const female = questionsFor({ sex: 'female' });
  const male = questionsFor({ sex: 'male' });
  const ids = female.map((q) => q.id);

  it('pregnancy is not asked to men; everything else is asked to everyone', () => {
    expect(ids).toEqual(ELIGIBILITY_QUESTIONS.map((q) => q.id));
    expect(male.map((q) => q.id)).toEqual(ids.filter((id) => id !== 'pregnancy'));
    expect(questionsFor(null).map((q) => q.id)).toEqual(ids);
  });

  it('nothing is decided until every question is answered and the consent ticked', () => {
    expect(evaluateEligibility(female, {}, true)).toBe('incomplete');
    expect(evaluateEligibility(female, allNo(ids), false)).toBe('incomplete');
    expect(evaluateEligibility(female, { ...allNo(ids), heart: undefined }, true)).toBe('incomplete');
    expect(evaluateEligibility(female, allNo(ids), true)).toBe('eligible');
  });

  it('a «yes» that excludes wins over one that asks for review', () => {
    expect(evaluateEligibility(female, { ...allNo(ids), pregnancy: true }, true)).toBe('not_eligible');
    expect(evaluateEligibility(female, { ...allNo(ids), eatingDisorder: true, kidney: true }, true)).toBe('not_eligible');
    expect(evaluateEligibility(female, { ...allNo(ids), glucoseMeds: true }, true)).toBe('needs_review');
    expect(evaluateEligibility(male, { ...allNo(ids), pregnancy: undefined, heart: true }, true)).toBe('needs_review');
  });

  it('every question either excludes or asks for review: none is decorative', () => {
    for (const q of ELIGIBILITY_QUESTIONS) expect(['exclude', 'review']).toContain(q.effect);
  });
});

describe('where the app opens', () => {
  beforeEach(resetStartRedirect);

  it('«Retos y planes» opens once per launch, only with the preview on', () => {
    expect(takeStartRedirect('plans', true)).toBe(true);
    expect(takeStartRedirect('plans', true)).toBe(false);
    resetStartRedirect();
    expect(takeStartRedirect('plans', false)).toBe(false);
    resetStartRedirect();
    expect(takeStartRedirect('today', true)).toBe(false);
  });

  it('an unknown stored value opens «Hoy»', () => {
    expect(sanitizeStartTab('plans')).toBe('plans');
    expect(sanitizeStartTab('coach')).toBe('today');
    expect(sanitizeStartTab(null)).toBe('today');
  });
});
