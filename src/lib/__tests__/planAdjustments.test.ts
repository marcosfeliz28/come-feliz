/// <reference types="jest" />
import { adjustmentDays, nextAdjustment, nextAdjustmentDay } from '../planAdjustments';

describe('planAdjustments: the coach\'s adjustment every 28 days (L3-05)', () => {
  it('every 28 days from day 1, never on the last day nor after it', () => {
    expect(adjustmentDays(28)).toEqual([]);
    expect(adjustmentDays(56)).toEqual([28]);
    expect(adjustmentDays(84)).toEqual([28, 56]);
    expect(adjustmentDays(0)).toEqual([]);
    expect(adjustmentDays(Number.NaN)).toEqual([]);
  });

  it('the next one counts today\'s', () => {
    expect(nextAdjustmentDay(84, 1)).toBe(28);
    expect(nextAdjustmentDay(84, 28)).toBe(28);
    expect(nextAdjustmentDay(84, 29)).toBe(56);
    expect(nextAdjustmentDay(84, 57)).toBeNull();
    expect(nextAdjustmentDay(28, 1)).toBeNull();
  });

  it('dates the next one from the signed service, leaving the paused days out', () => {
    const base = { state: 'active', startDate: '2026-12-07', endDate: '2027-02-28', totalDays: 84 };
    expect(nextAdjustment({ ...base, today: '2026-12-07' })).toEqual({ day: 28, date: '2027-01-03' });
    expect(nextAdjustment({ ...base, today: '2027-01-04' })).toEqual({ day: 56, date: '2027-01-31' });
    expect(nextAdjustment({ ...base, today: '2027-02-01' })).toBeNull();
    // Paused 5 days already: the last day moved to 5 March, day 56 to 5 Feb.
    expect(nextAdjustment({ ...base, endDate: '2027-03-05', today: '2027-01-10' })).toEqual({ day: 56, date: '2027-02-05' });
    // While paused the date is not known.
    expect(nextAdjustment({ ...base, state: 'paused', today: '2026-12-20' })).toEqual({ day: 28, date: null });
    // Before day 1: from day 1.
    expect(nextAdjustment({ ...base, today: '2026-12-01' })).toEqual({ day: 28, date: '2027-01-03' });
  });

  it('nothing for a plan that is not running, of 4 weeks, past its end, or with a bad date', () => {
    const base = { startDate: '2026-12-07', endDate: '2027-01-31', totalDays: 56, today: '2026-12-10' };
    expect(nextAdjustment({ ...base, state: 'delivered' })).toBeNull();
    expect(nextAdjustment({ ...base, state: 'finished' })).toBeNull();
    expect(nextAdjustment({ ...base, state: 'active', totalDays: 28 })).toBeNull();
    expect(nextAdjustment({ ...base, state: 'active', today: '2027-02-01' })).toBeNull();
    expect(nextAdjustment({ ...base, state: 'active', startDate: null })).toBeNull();
    expect(nextAdjustment({ ...base, state: 'active', startDate: 'mañana' })).toBeNull();
  });
});
