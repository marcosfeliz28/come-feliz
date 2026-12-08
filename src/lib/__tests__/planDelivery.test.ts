/// <reference types="jest" />
import { en } from '../../i18n/en';
import { es } from '../../i18n/es';
import { COACH_HOURS, deliveryCountdown, FORM_CUTOFF_HOUR, formCountingDay, drDateKey, planDeliveryDate, planDeliveryDeadlineMs, nextCoachOpening, planDueKey, withinCoachHours } from '../planDelivery';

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
    // «El lunes es el día 1» (DM-06 A): Sunday after 18:00 is still the weekend, so it is due Tuesday too.
    expect(planDeliveryDate(dr('2026-12-13T23:59:00'))).toBe('2026-12-15');
  });

  it('DM-06 option A, «el lunes es el día 1»: the owner\'s table (week of 11 Dec 2026)', () => {
    const rows: [string, string][] = [
      ['2026-12-11T17:00:00', '2026-12-15'], // Friday 17:00 → Tuesday
      ['2026-12-11T18:00:00', '2026-12-15'], // Friday 18:00 sharp → Tuesday
      ['2026-12-11T19:00:00', '2026-12-15'], // Friday 19:00 → Tuesday
      ['2026-12-12T00:00:00', '2026-12-15'], // Saturday → Tuesday
      ['2026-12-12T12:00:00', '2026-12-15'],
      ['2026-12-12T18:30:00', '2026-12-15'], // Saturday after the cut-off: still Tuesday
      ['2026-12-12T23:59:00', '2026-12-15'], // Saturday 23:59 DR is already Sunday in UTC
      ['2026-12-13T17:59:00', '2026-12-15'], // Sunday 17:59 → Tuesday
      ['2026-12-13T18:01:00', '2026-12-15'], // Sunday 18:01 → Tuesday (was Wednesday before DM-06)
      ['2026-12-13T23:59:00', '2026-12-15'],
    ];
    for (const [at, due] of rows) expect([at, planDeliveryDate(dr(at))]).toEqual([at, due]);
    // The weekend keeps its own day; Monday is the first working day counted.
    expect(formCountingDay(dr('2026-12-13T18:01:00'))).toBe('2026-12-13');
    expect(formCountingDay(dr('2026-12-12T20:00:00'))).toBe('2026-12-12');
  });

  it('DM-06 changes nothing on weekdays: the 18:00 cut-off still moves Monday to Friday forms to the next day', () => {
    // Monday 18:30 counts from Tuesday, so it is due two working days later: Thursday 17 (as before DM-06).
    expect(formCountingDay(dr('2026-12-14T18:30:00'))).toBe('2026-12-15');
    expect(planDeliveryDate(dr('2026-12-14T18:30:00'))).toBe('2026-12-17');
    expect(planDeliveryDate(dr('2026-12-14T17:59:00'))).toBe('2026-12-16');
    // Friday 18:00 or later rolls to Saturday, which is still the weekend: Monday is day 1.
    expect(formCountingDay(dr('2026-12-11T19:00:00'))).toBe('2026-12-12');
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

  it('the plan sheet says the 18:00 cut-off and that on the weekend Monday is the first day (DM-06)', () => {
    expect(es.plans.product.planIncludes.join(' | ')).toContain('si los envías de lunes a viernes a las 18:00 o después (hora de República Dominicana), cuentan desde el día siguiente; si llegan el viernes desde las 18:00 o el fin de semana, el lunes es el primer día');
    expect(en.plans.product.planIncludes.join(' | ')).toContain('if you send them Monday to Friday at 18:00 or later (Dominican Republic time), they count from the next day; if they arrive Friday from 18:00 or on the weekend, Monday is the first day');
    expect(JSON.stringify([es, en])).not.toMatch(/después de las 18:00 \(hora|after 18:00 \(Dominican/);
    // The code it describes (L2-08): on a weekday 17:59 is still that day, 18:00 sharp is the next.
    expect(formCountingDay(dr('2026-12-07T17:59:00'))).toBe('2026-12-07');
    expect(formCountingDay(dr('2026-12-07T18:00:00'))).toBe('2026-12-08');
  });

  it('the due date is kept per purchase', () => {
    expect(planDueKey('svc1')).toBe('planDueBy:svc1');
  });
});

describe('out-of-hours notice in the chat (L2-06)', () => {
  it('within hours there is no notice', () => {
    expect(nextCoachOpening(dr('2026-12-07T10:00:00'))).toBeNull();
    expect(nextCoachOpening(dr('2026-12-12T11:59:00'))).toBeNull(); // Saturday 11:59
  });

  it('Saturday 12:00 and Sunday open again on Monday at 9:00', () => {
    expect(nextCoachOpening(dr('2026-12-12T12:00:00'))).toEqual({ at: dr('2026-12-14T09:00:00'), drDay: 1, today: false });
    expect(nextCoachOpening(dr('2026-12-13T10:00:00'))).toEqual({ at: dr('2026-12-14T09:00:00'), drDay: 1, today: false });
    expect(nextCoachOpening(dr('2026-12-13T23:59:00'))).toEqual({ at: dr('2026-12-14T09:00:00'), drDay: 1, today: false });
  });

  it('Friday 18:00 opens again on Saturday at 9:00 (Saturday has hours)', () => {
    expect(nextCoachOpening(dr('2026-12-11T18:00:00'))).toEqual({ at: dr('2026-12-12T09:00:00'), drDay: 6, today: false });
  });

  it('a weekday before 9:00 opens the same day; after 18:00, the next day', () => {
    expect(nextCoachOpening(dr('2026-12-07T08:59:00'))).toEqual({ at: dr('2026-12-07T09:00:00'), drDay: 1, today: true });
    expect(nextCoachOpening(dr('2026-12-08T19:30:00'))).toEqual({ at: dr('2026-12-09T09:00:00'), drDay: 3, today: false });
  });

  it('counts in Dominican time, not UTC: Monday 22:00 in Santo Domingo is Tuesday in UTC', () => {
    expect(nextCoachOpening(dr('2026-12-07T22:00:00'))).toEqual({ at: dr('2026-12-08T09:00:00'), drDay: 2, today: false });
  });

  it('the line says when the coach is back, never when an answer arrives', () => {
    expect(es.chat.offHours).toBe('Fuera de horario: la atención vuelve {{when}} a las {{time}} (hora de RD).');
    for (const text of [es.chat.offHours, en.chat.offHours]) expect(text).not.toMatch(/respond|respuesta|answer|reply|garantiz|guarantee/i);
    expect([1, 2, 3, 4, 5, 6].map((d) => es.chat[`offHoursDay${d}` as keyof typeof es.chat])).toEqual(['el lunes', 'el martes', 'el miércoles', 'el jueves', 'el viernes', 'el sábado']);
    expect(en.chat.offHoursDay1).toBe('on Monday');
  });
});
