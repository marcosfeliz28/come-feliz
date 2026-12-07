/// <reference types="jest" />
import { en } from '../../i18n/en';
import { es } from '../../i18n/es';
import { COACH_HOURS, deliveryCountdown, drDateKey, planDeliveryDate, planDeliveryDeadlineMs, planDueKey, withinCoachHours } from '../planDelivery';

// Moments written in Dominican time (UTC−4).
const dr = (local: string) => Date.parse(`${local}-04:00`);

describe('planDelivery: 2 business days in Dominican time', () => {
  it('uses the Dominican day, not the device or UTC day', () => {
    // 23:30 in Santo Domingo is already the next day in UTC.
    expect(drDateKey(dr('2026-12-07T23:30:00'))).toBe('2026-12-07');
    expect(drDateKey(dr('2026-12-08T00:10:00'))).toBe('2026-12-08');
  });

  it('weekdays: two working days later', () => {
    // Monday 7 Dec → Wednesday 9; Wednesday 9 → Friday 11; Thursday 10 → Monday 14; Friday 11 → Tuesday 15.
    expect(planDeliveryDate(dr('2026-12-07T10:00:00'))).toBe('2026-12-09');
    expect(planDeliveryDate(dr('2026-12-09T17:59:00'))).toBe('2026-12-11');
    expect(planDeliveryDate(dr('2026-12-10T08:00:00'))).toBe('2026-12-14');
    expect(planDeliveryDate(dr('2026-12-11T22:00:00'))).toBe('2026-12-15');
  });

  it('a form sent on the weekend counts from Monday', () => {
    expect(planDeliveryDate(dr('2026-12-12T12:00:00'))).toBe('2026-12-15');
    expect(planDeliveryDate(dr('2026-12-13T23:59:00'))).toBe('2026-12-15');
  });

  it('a form sent late on Friday night in UTC terms is still Friday in Santo Domingo', () => {
    // Friday 21:00 DR = Saturday 01:00 UTC: still due Tuesday.
    expect(planDeliveryDate(Date.parse('2026-12-12T01:00:00Z'))).toBe('2026-12-15');
  });

  it('the deadline is 18:00 Dominican time of the last day', () => {
    expect(planDeliveryDeadlineMs(dr('2026-12-07T10:00:00'))).toBe(dr('2026-12-09T18:00:00'));
  });

  it('countdown: ok, soon (24 h or less) and late, with whole hours', () => {
    const intake = dr('2026-12-07T10:00:00'); // due Wed 9 Dec 18:00
    expect(deliveryCountdown(intake, dr('2026-12-07T12:00:00'))).toMatchObject({ date: '2026-12-09', hoursLeft: 54, level: 'ok' });
    expect(deliveryCountdown(intake, dr('2026-12-08T18:00:00'))).toMatchObject({ hoursLeft: 24, level: 'soon' });
    expect(deliveryCountdown(intake, dr('2026-12-09T17:30:00'))).toMatchObject({ hoursLeft: 0, level: 'soon' });
    expect(deliveryCountdown(intake, dr('2026-12-09T19:30:00'))).toMatchObject({ hoursLeft: -2, level: 'late' });
  });

  it('coach hours: Monday to Friday 9:00–18:00 Dominican time', () => {
    expect(withinCoachHours(dr('2026-12-07T09:00:00'))).toBe(true);
    expect(withinCoachHours(dr('2026-12-07T17:59:00'))).toBe(true);
    expect(withinCoachHours(dr('2026-12-07T18:00:00'))).toBe(false);
    expect(withinCoachHours(dr('2026-12-07T08:59:00'))).toBe(false);
    expect(withinCoachHours(dr('2026-12-12T11:00:00'))).toBe(true); // Saturday 9-12
    expect(withinCoachHours(dr('2026-12-12T12:00:00'))).toBe(false); // Saturday after 12
    expect(withinCoachHours(dr('2026-12-12T08:59:00'))).toBe(false);
    expect(withinCoachHours(dr('2026-12-13T11:00:00'))).toBe(false); // Sunday
  });
});

describe('chat hours text (owner, 7 December 2026)', () => {
  it('both languages give the coach hours (Mon–Fri 9–18, Sat 9–12, Sunday off), as COACH_HOURS', () => {
    expect(COACH_HOURS).toEqual({ firstDay: 1, lastDay: 5, open: 9, close: 18, saturday: { open: 9, close: 12 } });
    expect(es.chat.hours).toBe('Respondemos de lunes a viernes de 9:00 a 18:00 y los sábados de 9:00 a 12:00 (hora de República Dominicana). Domingo libre.');
    expect(en.chat.hours).toBe('We reply Monday to Friday 9:00–18:00 and Saturdays 9:00–12:00 (Dominican Republic time). Closed on Sundays.');
  });

  it('the due date is kept per purchase', () => {
    expect(planDueKey('svc1')).toBe('planDueBy:svc1');
  });
});
