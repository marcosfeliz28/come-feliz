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
  REFERENCE_PRICES_USD,
  resetStartRedirect,
  sanitizeStartTab,
  takeStartRedirect,
  PURCHASABLE_PRODUCT_IDS,
} from '../plans';

const allNo = (ids: string[]) => Object.fromEntries(ids.map((id) => [id, false]));

describe('products', () => {
  it('two guides and three plan lengths (1, 2 and 3 months; the 16 weeks are retired but still read)', () => {
    expect(guideProduct('cut')).toBe('guide_cut');
    expect(guideProduct('bulk')).toBe('guide_bulk');
    expect(PLAN_WEEKS.map(planProduct)).toEqual(['plan_4', 'plan_8', 'plan_12']);
    expect(productKind('guide_bulk')).toBe('guide');
    expect(productKind('plan_12')).toBe('plan');
    expect(productKind('rutina_4')).toBe('plan');
    expect(productKind('dieta_4')).toBe('plan');
    // A retired 16-week service a tester already has is still understood (nothing local is dropped), never sold.
    expect(isProductId('plan_16')).toBe(true);
    expect(PURCHASABLE_PRODUCT_IDS).not.toContain('plan_16');
    expect(PURCHASABLE_PRODUCT_IDS).not.toContain('gluteos_16');
    expect(isProductId('plan_31')).toBe(false);
    expect(isProductId(undefined)).toBe(false);
  });

  it('reference prices in USD (QA preview only; the owner, 7 Dec 2026)', () => {
    expect(REFERENCE_PRICES_USD).toEqual({
      guide: 30,
      plan: { 4: 150, 8: 285, 12: 330 },
      glutes: { 4: 128, 8: 242, 12: 280 },
      soloRutina: 70,
      soloDieta: 70,
      tools: { macrosAvanzada: 19.99, rutinaAvanzada: 14.99, completa: 29.99 },
      photoPack: 4.99,
    });
    // Glúteos: 15 % less than Plan completo, rounded to whole dollars.
    for (const weeks of PLAN_WEEKS) expect(Math.abs(REFERENCE_PRICES_USD.glutes[weeks] - REFERENCE_PRICES_USD.plan[weeks] * 0.85)).toBeLessThanOrEqual(0.5);
    // Every length of a plan has its price.
    for (const weeks of PLAN_WEEKS) expect([weeks, REFERENCE_PRICES_USD.plan[weeks] > 0, REFERENCE_PRICES_USD.glutes[weeks] > 0]).toEqual([weeks, true, true]);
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

  it('owner\'s rule: any «yes» excludes, nothing waits on a doctor\'s approval', () => {
    for (const id of ids) expect(evaluateEligibility(female, { ...allNo(ids), [id]: true }, true)).toBe('not_eligible');
    expect(evaluateEligibility(male, { ...allNo(ids), pregnancy: undefined, heart: true }, true)).toBe('not_eligible');
    for (const q of ELIGIBILITY_QUESTIONS) expect(q.effect).toBe('exclude');
  });

  it('if a question ever asked for review, an excluding «yes» would still win', () => {
    const mixed = [
      { id: 'a', effect: 'exclude' as const },
      { id: 'b', effect: 'review' as const },
    ];
    expect(evaluateEligibility(mixed, { a: true, b: true }, true)).toBe('not_eligible');
    expect(evaluateEligibility(mixed, { a: false, b: true }, true)).toBe('needs_review');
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

describe('the plan lines of the one catalogue (owner, 7 Dec 2026)', () => {
  const { lineProducts, referencePriceUsd, isServiceLine } = jest.requireActual<typeof import('../plans')>('../plans');
  it('each line lists its published products, shortest first; the retired 16-week plans never appear', () => {
    expect(lineProducts('plan').map((p) => p.id)).toEqual(['plan_4', 'plan_8', 'plan_12']);
    expect(lineProducts('gluteos').map((p) => p.id)).toEqual(['gluteos_4', 'gluteos_8', 'gluteos_12']);
    expect(lineProducts('solo-rutina')).toEqual([{ id: 'rutina_4', weeks: 4 }]);
    expect(lineProducts('solo-dieta')).toEqual([{ id: 'dieta_4', weeks: 4 }]);
    expect(lineProducts('reto').map((p) => p.id).sort()).toEqual(['guide_bulk', 'guide_cut']);
  });
  it('the QA reference prices follow the table: Glúteos 128/242/280, Solo 70; none for a retired id', () => {
    expect(['gluteos_4', 'gluteos_8', 'gluteos_12', 'rutina_4', 'dieta_4', 'plan_8', 'guide_cut'].map((id) => referencePriceUsd(id as never))).toEqual([128, 242, 280, 70, 70, 285, 30]);
    expect(referencePriceUsd('plan_16')).toBeNull();
    expect(isServiceLine('gluteos')).toBe(true);
    expect(isServiceLine('coach')).toBe(false);
  });
});
