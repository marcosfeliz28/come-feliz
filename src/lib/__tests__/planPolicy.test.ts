/// <reference types="jest" />
import { CHAT_GRACE_DAYS, INTAKE_REFRESH_MONTHS, intakeTooOld } from '../planPolicy';

describe('plan rules shared by the app, the server and the Central (owner, 8 Dec 2026)', () => {
  it('DM-02: the chat stays open 7 days after a plan ends', () => {
    expect(CHAT_GRACE_DAYS).toBe(7);
  });

  it('DM-03: a form older than 6 calendar months is asked again; exactly 6 months is not older', () => {
    expect(INTAKE_REFRESH_MONTHS).toBe(6);
    const sent = Date.parse('2026-04-01T12:00:00Z');
    expect(intakeTooOld(sent, Date.parse('2026-10-01T12:00:00Z'))).toBe(false);
    expect(intakeTooOld(sent, Date.parse('2026-10-01T12:00:00.001Z'))).toBe(true);
    expect(intakeTooOld(sent, Date.parse('2026-09-30T23:59:59Z'))).toBe(false);
    // Across the year, and a month without that day ends on its last day.
    expect(intakeTooOld(Date.parse('2026-08-31T10:00:00Z'), Date.parse('2027-02-28T10:00:00Z'))).toBe(false);
    expect(intakeTooOld(Date.parse('2026-08-31T10:00:00Z'), Date.parse('2027-02-28T10:00:01Z'))).toBe(true);
    expect(intakeTooOld(Date.parse('2026-11-15T00:00:00Z'), Date.parse('2027-05-15T00:00:01Z'))).toBe(true);
  });
});
