/// <reference types="jest" />
import { en } from '../../i18n/en';
import { es } from '../../i18n/es';
import { COACH_HOURS, deliveryCountdown, FORM_CUTOFF_HOUR, formCountingDay, drDateKey, planDeliveryDate, planDeliveryDeadlineMs, planDueKey, withinCoachHours } from '../planDelivery';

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
    expect(planDeliveryDate(dr('2026-12-13T17:59:00'))).toBe('2026-12-15');
    // Sunday after 18:00 counts from Monday, so it is due Wednesday (the 18:00 cut-off, owner 7 Dec 2026).
    expect(planDeliveryDate(dr('2026-12-13T23:59:00'))).toBe('2026-12-16');
  });

  it('the 18:00 cut-off: a form received at 18:00 or later counts from the next day', () => {
    // Monday 17:59 → due Wednesday; Monday 18:30 counts from Tuesday → due Thursday.
    expect(planDeliveryDate(dr('2026-12-07T17:59:00'))).toBe('2026-12-09');
    expect(formCountingDay(dr('2026-12-07T18:00:00'))).toBe('2026-12-08');
    expect(planDeliveryDate(dr('2026-12-07T18:30:00'))).toBe('2026-12-10');
    // Thursday 24 Dec 19:00 counts from Friday 25 (a holiday that still counts) → due Tuesday 29.
    expect(planDeliveryDate(dr('2026-12-24T19:00:00'))).toBe('2026-12-29');
    expect(FORM_CUTOFF_HOUR).toBe(18);
  });

  it('a form sent late on Friday night in UTC terms is still Friday in Santo Domingo', () => {
    // Friday 21:00 DR = Saturday 01:00 UTC: still due Tuesday.
    expect(planDeliveryDate(Date.parse('2026-12-12T01:00:00Z'))).toBe('2026-12-15');
  });

  it('holidays DO count as working days (owner, 7 Dec 2026): a weekday holiday is not skipped', () => {
    // Friday 25 December (Navidad) and Friday 1 January (Año Nuevo) are working days for the count.
    expect(planDeliveryDate(dr('2026-12-23T10:00:00'))).toBe('2026-12-25');
    expect(planDeliveryDate(dr('2026-12-24T10:00:00'))).toBe('2026-12-28');
    expect(planDeliveryDate(dr('2026-12-30T10:00:00'))).toBe('2027-01-01');
    // Wednesday 6 January (Día de Reyes) and Thursday 21 January (Altagracia) are counted too.
    expect(planDeliveryDate(dr('2027-01-05T10:00:00'))).toBe('2027-01-07');
    expect(planDeliveryDate(dr('2027-01-20T10:00:00'))).toBe('2027-01-22');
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

  it('the plan sheet: the attending coach (Marcos or Génesis) reviews, follow-up is the app chat with the same hours', () => {
    const esList = es.plans.product.planIncludes.join(' | ');
    const enList = en.plans.product.planIncludes.join(' | ');
    expect(esList).toContain('tu coach revisa');
    expect(esList).not.toMatch(/él mismo|WhatsApp/);
    expect(esList).toContain('Seguimiento por el chat de la app: tu coach responde de lunes a viernes de 9:00 a 18:00 y los sábados de 9:00 a 12:00 (hora de República Dominicana)');
    expect(esList).toContain('cada 28 días');
    expect(enList).toContain('your coach reviews');
    expect(enList).not.toMatch(/himself|WhatsApp/);
    expect(enList).toContain('Follow-up in the app chat: your coach answers Monday to Friday 9:00–18:00 and Saturdays 9:00–12:00 (Dominican Republic time)');
    expect(enList).toContain('every 28 days');
  });

  it('the cut-off text says «at 18:00 or later», as formCountingDay treats 18:00 sharp (L2-08)', () => {
    const all = (o: unknown): string[] => (typeof o === 'string' ? [o] : o && typeof o === 'object' ? Object.values(o).flatMap(all) : []);
    const esText = all(es).join('\n');
    const enText = all(en).join('\n');
    expect(esText).toContain('si los envías a las 18:00 o después (hora de República Dominicana)');
    expect(esText).not.toContain('después de las 18:00');
    expect(enText).toContain('if you send them at 18:00 or later (Dominican Republic time)');
    expect(enText).not.toContain('after 18:00');
    // The code it describes: 17:59 is still that day, 18:00 sharp is the next.
    expect(formCountingDay(dr('2026-12-07T17:59:00'))).toBe('2026-12-07');
    expect(formCountingDay(dr('2026-12-07T18:00:00'))).toBe('2026-12-08');
  });

  it('the due date is kept per purchase', () => {
    expect(planDueKey('svc1')).toBe('planDueBy:svc1');
  });
});
