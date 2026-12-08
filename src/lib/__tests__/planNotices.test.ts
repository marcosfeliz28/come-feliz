/// <reference types="jest" />
import { CAPACITY_NOTICE_TYPE, capacityNoticeAt, PLAN_END_NOTICE_TYPE, planEndNoticeAt, planEndNotices, planNoticeRoute } from '../planNotices';

const quiet = { enabled: true, start: 22 * 60, end: 11 * 60 };

describe('planNotices: one notice 5 days before a plan ends (L3-21)', () => {
  it('goes off 5 days before the last day at 10:00, moved out of the rest time', () => {
    expect(planEndNoticeAt('2026-12-31')).toEqual(new Date(2026, 11, 26, 10, 0, 0));
    expect(planEndNoticeAt('2027-01-03')).toEqual(new Date(2026, 11, 29, 10, 0, 0));
    expect(planEndNoticeAt('2026-12-31', quiet)).toEqual(new Date(2026, 11, 26, 11, 0, 0));
    expect(planEndNoticeAt('mañana')).toBeNull();
  });

  it('only for a running coach plan with its last day; a paused plan waits and a reto never gets one', () => {
    const now = new Date(2026, 11, 8, 9);
    const { notices, passed } = planEndNotices({
      now,
      done: [],
      services: [
        { id: 'run', kind: 'plan', state: 'active', endDate: '2026-12-31' },
        { id: 'paused', kind: 'plan', state: 'paused', endDate: '2026-12-31' },
        { id: 'reto', kind: 'guide', state: 'active', endDate: '2026-12-31' },
        { id: 'noEnd', kind: 'plan', state: 'active', endDate: null },
        { id: 'over', kind: 'plan', state: 'finished', endDate: '2026-12-01' },
      ],
    });
    expect(notices).toEqual([{ serviceId: 'run', endDate: '2026-12-31', at: new Date(2026, 11, 26, 10) }]);
    expect(passed).toEqual([]);
  });

  it('once its moment passed it is remembered, so a pause that moves the end never plans a second one', () => {
    const services = [{ id: 'p1', kind: 'plan', state: 'active', endDate: '2026-12-31' }];
    const after = planEndNotices({ services, now: new Date(2026, 11, 26, 10, 1), done: [] });
    expect(after).toEqual({ notices: [], passed: ['p1'] });
    // The pause moved the end 10 days later: still none, it is in «done».
    const moved = planEndNotices({ services: [{ ...services[0]!, endDate: '2027-01-10' }], now: new Date(2026, 11, 27), done: ['p1'] });
    expect(moved).toEqual({ notices: [], passed: [] });
  });

  it('a tap on it opens «Mi plan»; any other notification is not its business', () => {
    expect(planNoticeRoute({ type: PLAN_END_NOTICE_TYPE })).toBe('/my-plan');
    expect(planNoticeRoute({ type: 'reto_tip', day: 3 })).toBeNull();
    expect(planNoticeRoute(null)).toBeNull();
  });

  it('L3-22: the capacity notice goes off at the server\'s resetsAt, or when the rest time ends, never before', () => {
    // Midnight opening Monday (as the server's weekBounds gives it, here in the phone's own time).
    const resetsAt = new Date(2026, 11, 14, 0, 0).getTime();
    expect(capacityNoticeAt(resetsAt)).toEqual(new Date(resetsAt));
    // Inside a 22:00–07:00 rest time: at 07:00 the same morning, never earlier than resetsAt.
    expect(capacityNoticeAt(resetsAt, { enabled: true, start: 22 * 60, end: 7 * 60 })).toEqual(new Date(2026, 11, 14, 7, 0));
    expect(capacityNoticeAt(Number.NaN)).toBeNull();
    expect(capacityNoticeAt(0)).toBeNull();
    expect(planNoticeRoute({ type: CAPACITY_NOTICE_TYPE })).toBe('/plans');
  });
});
