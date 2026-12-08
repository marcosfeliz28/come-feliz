/// <reference types="jest" />
import { addDays } from '../dates';
import { planWeeks } from '../planRun';
import { inRenewalWindow, oneMonthProduct, renewalOffers, RENEW_AFTER_DAYS, RENEW_BEFORE_DAYS, type RenewableService } from '../planRenewal';
import type { ProductId } from '../plans';

/* L2-21: «Renovar 1 mes» on the plan card, from 7 days before the end until 30 days after; same line, 1-month SKU only. */

const TODAY = '2026-12-08';
const all = () => true;
const svc = (over: Partial<RenewableService>): RenewableService => ({ id: 's1', product: 'plan_8', state: 'active', endDate: addDays(TODAY, 3), ...over });

describe('renewal window', () => {
  it('opens 7 days before the last day and closes 30 days after it', () => {
    expect(RENEW_BEFORE_DAYS).toBe(7);
    expect(RENEW_AFTER_DAYS).toBe(30);
    expect(inRenewalWindow(addDays(TODAY, 8), TODAY)).toBe(false);
    expect(inRenewalWindow(addDays(TODAY, 7), TODAY)).toBe(true);
    expect(inRenewalWindow(TODAY, TODAY)).toBe(true);
    expect(inRenewalWindow(addDays(TODAY, -30), TODAY)).toBe(true);
    expect(inRenewalWindow(addDays(TODAY, -31), TODAY)).toBe(false);
  });
});

describe('which product the button opens', () => {
  it('the 1-month product of the same line, from the catalogue; no SKU of its own and none for a reto', () => {
    expect(oneMonthProduct('plan')).toBe('plan_4');
    expect(oneMonthProduct('gluteos')).toBe('gluteos_4');
    expect(oneMonthProduct('solo-rutina')).toBe('rutina_4');
    expect(oneMonthProduct('solo-dieta')).toBe('dieta_4');
    expect(oneMonthProduct('reto')).toBeNull();
  });

  it.each([
    ['plan_12', 'plan_4'],
    ['gluteos_8', 'gluteos_4'],
    ['rutina_4', 'rutina_4'],
    ['dieta_4', 'dieta_4'],
    ['plan_16', 'plan_4'], // a retired 16-week plan renews with the 1-month SKU too
  ] as [ProductId, ProductId][])('%s renews with %s', (product, renew) => {
    expect(renewalOffers([svc({ product })], TODAY, all).get('s1')).toBe(renew);
  });

  it('retos never get the button', () => {
    expect(renewalOffers([svc({ product: 'guide_cut' })], TODAY, all).size).toBe(0);
  });

  it('Solo rutina and Solo dieta have a card (their length comes from the catalogue)', () => {
    expect(planWeeks('rutina_4')).toBe(4);
    expect(planWeeks('dieta_4')).toBe(4);
    expect(planWeeks('guide_cut')).toBe(0);
  });
});

describe('when the button shows', () => {
  it('a running plan near its end and a finished one within 30 days; not a plan far from its end', () => {
    expect(renewalOffers([svc({ endDate: addDays(TODAY, 8) })], TODAY, all).size).toBe(0);
    expect(renewalOffers([svc({ endDate: addDays(TODAY, 7) })], TODAY, all).size).toBe(1);
    expect(renewalOffers([svc({ state: 'finished', endDate: addDays(TODAY, -30) })], TODAY, all).size).toBe(1);
    expect(renewalOffers([svc({ state: 'finished', endDate: addDays(TODAY, -31) })], TODAY, all).size).toBe(0);
  });

  it('not while paused, delivered, refunded, or without a known last day', () => {
    for (const state of ['paused', 'delivered', 'refunded', 'in_review']) expect(renewalOffers([svc({ state })], TODAY, all).size).toBe(0);
    expect(renewalOffers([svc({ state: 'finished', endDate: null })], TODAY, all).size).toBe(0);
  });

  it('not when this build cannot sell the 1-month product', () => {
    expect(renewalOffers([svc({})], TODAY, () => false).size).toBe(0);
  });

  it('not when a renewal is already bought, or another line is open (never two plans at once)', () => {
    expect(renewalOffers([svc({}), svc({ id: 's2', product: 'plan_4', state: 'in_review', endDate: null })], TODAY, all).size).toBe(0);
    expect(renewalOffers([svc({ state: 'finished', endDate: addDays(TODAY, -2) }), svc({ id: 's2', product: 'gluteos_4', state: 'active', endDate: addDays(TODAY, 20) })], TODAY, all).has('s1')).toBe(false);
  });

  it('one button per line: the plan that ends last', () => {
    const offers = renewalOffers([svc({ id: 'old', state: 'finished', endDate: addDays(TODAY, -20) }), svc({ id: 'new', state: 'finished', endDate: addDays(TODAY, -1) })], TODAY, all);
    expect([...offers.keys()]).toEqual(['new']);
  });
});
