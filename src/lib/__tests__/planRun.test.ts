/// <reference types="jest" />
import { planRunView, planWeeks, startDateFor, type PlanRunService } from '../planRun';

const dr = (local: string) => Date.parse(`${local}-04:00`);
const base: PlanRunService = { product: 'plan_4', state: 'delivered', startDate: null, endDate: null, pausedAt: null, pausesUsed: 0 };

describe('planRun: «Mi plan» after delivery (point 47)', () => {
  it('knows the length of each plan product', () => {
    expect(planWeeks('plan_4')).toBe(4);
    expect(planWeeks('gluteos_16')).toBe(16);
    expect(planWeeks('guide_cut')).toBe(0);
  });

  it('a delivered plan offers day 1, today or tomorrow', () => {
    expect(planRunView(base, '2026-12-07')).toEqual({ kind: 'start' });
    expect(startDateFor('2026-12-07', false)).toBe('2026-12-07');
    expect(startDateFor('2026-12-31', true)).toBe('2027-01-01');
  });

  it('a plan that starts tomorrow says so', () => {
    const s = { ...base, state: 'active' as const, startDate: '2026-12-08', endDate: '2027-01-04' };
    expect(planRunView(s, '2026-12-07')).toEqual({ kind: 'upcoming', startDate: '2026-12-08', weeks: 4, endDate: '2027-01-04', adjustment: null });
  });

  it('counts the week while it runs, and offers the one pause', () => {
    // 4 weeks from Monday 7 Dec: last day Sunday 3 Jan.
    const s = { ...base, state: 'active' as const, startDate: '2026-12-07', endDate: '2027-01-03' };
    expect(planRunView(s, '2026-12-07')).toMatchObject({ kind: 'running', week: 1, weeks: 4, day: 1, daysLeft: 27, nearEnd: false, canPause: true });
    expect(planRunView(s, '2026-12-14')).toMatchObject({ week: 2, day: 8 });
    expect(planRunView(s, '2026-12-27')).toMatchObject({ week: 3, day: 21, daysLeft: 7, nearEnd: true });
    expect(planRunView(s, '2027-01-03')).toMatchObject({ week: 4, day: 28, daysLeft: 0, nearEnd: true });
    // After the last day, before the server says «finished».
    expect(planRunView(s, '2027-01-04')).toEqual({ kind: 'finished', endDate: '2027-01-03' });
  });

  it('after a pause, the paused days are counted out and no second pause is offered', () => {
    // Paused 5 days: the server moved the last day from 3 Jan to 8 Jan.
    const s = { ...base, state: 'active' as const, startDate: '2026-12-07', endDate: '2027-01-08', pausesUsed: 1 };
    expect(planRunView(s, '2026-12-19')).toMatchObject({ kind: 'running', day: 8, week: 2, canPause: false, endDate: '2027-01-08' });
  });

  it('while paused: the week stays where it was and the automatic end of the pause is shown', () => {
    const s = { ...base, state: 'paused' as const, startDate: '2026-12-07', endDate: '2027-01-03', pausedAt: dr('2026-12-15T20:00:00'), pausesUsed: 1 };
    // pauseDaysUsed (server) counts started days: 14 is reached just after 13 full days, on 28 Dec at 20:00.
    expect(planRunView(s, '2026-12-20')).toEqual({ kind: 'paused', week: 2, weeks: 4, pausedOn: '2026-12-15', resumesBy: '2026-12-28', adjustment: null });
    // A pause started at 23:30 ends just after 23:30 thirteen days later: still that day in Santo Domingo.
    expect(planRunView({ ...s, pausedAt: dr('2026-12-15T23:30:00') }, '2026-12-20')).toMatchObject({ resumesBy: '2026-12-28' });
  });

  it('a finished plan says when it ended; other states show nothing', () => {
    expect(planRunView({ ...base, state: 'finished', startDate: '2026-11-01', endDate: '2026-11-28' }, '2026-12-07')).toEqual({ kind: 'finished', endDate: '2026-11-28' });
    expect(planRunView({ ...base, state: 'in_review' }, '2026-12-07')).toBeNull();
    expect(planRunView({ ...base, product: 'guide_cut', state: 'active', startDate: '2026-12-01' }, '2026-12-07')).toBeNull();
  });

  it('L3-05: the next 28-day adjustment, never on the last day; none for 4 weeks', () => {
    // 4 weeks: day 28 is the last day, so no adjustment.
    const four = { ...base, state: 'active' as const, startDate: '2026-12-07', endDate: '2027-01-03' };
    expect(planRunView(four, '2026-12-10')).toMatchObject({ kind: 'running', adjustment: null });
    // 8 weeks from 7 Dec: day 28 is 3 Jan; nothing after it.
    const eight = { ...base, product: 'plan_8' as const, state: 'active' as const, startDate: '2026-12-07', endDate: '2027-01-31' };
    expect(planRunView(eight, '2026-12-07')).toMatchObject({ adjustment: { day: 28, date: '2027-01-03' } });
    expect(planRunView(eight, '2027-01-03')).toMatchObject({ day: 28, adjustment: { day: 28, date: '2027-01-03' } });
    expect(planRunView(eight, '2027-01-04')).toMatchObject({ day: 29, adjustment: null });
    // 12 weeks: days 28 and 56.
    const twelve = { ...base, product: 'plan_12' as const, state: 'active' as const, startDate: '2026-12-07', endDate: '2027-02-28' };
    expect(planRunView(twelve, '2027-01-10')).toMatchObject({ day: 35, adjustment: { day: 56, date: '2027-01-31' } });
    expect(planRunView(twelve, '2027-02-01')).toMatchObject({ adjustment: null });
    // Not started yet: the first adjustment is dated from day 1.
    expect(planRunView({ ...eight, startDate: '2026-12-08', endDate: '2027-02-01' }, '2026-12-07')).toMatchObject({ kind: 'upcoming', adjustment: { day: 28, date: '2027-01-04' } });
  });

  it('L3-05: a pause moves the adjustment date; while paused only its day is shown', () => {
    // 8 weeks paused 5 days early on: the last day moved from 31 Jan to 5 Feb, and day 28 from 3 Jan to 8 Jan.
    const after = { ...base, product: 'plan_8' as const, state: 'active' as const, startDate: '2026-12-07', endDate: '2027-02-05', pausesUsed: 1 };
    expect(planRunView(after, '2026-12-19')).toMatchObject({ day: 8, adjustment: { day: 28, date: '2027-01-08' } });
    const paused = { ...base, product: 'plan_8' as const, state: 'paused' as const, startDate: '2026-12-07', endDate: '2027-01-31', pausedAt: dr('2026-12-15T20:00:00'), pausesUsed: 1 };
    expect(planRunView(paused, '2026-12-20')).toMatchObject({ kind: 'paused', adjustment: { day: 28, date: null } });
  });
});
