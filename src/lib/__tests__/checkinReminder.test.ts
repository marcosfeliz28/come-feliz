/// <reference types="jest" />
/* The weekly check-in reminder (audit point 60): day and time, rest time, plan window and the week already sent. */
import { checkinReminderTimes, checkinWeekday, DEFAULT_CHECKIN_REMINDER, outsideQuiet, sanitizeCheckinReminder } from '../checkinReminder';

const at = (y: number, m: number, d: number, h = 0, min = 0) => new Date(y, m - 1, d, h, min, 0, 0);
const plain = (dates: Date[]) => dates.map((d) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`);

describe('check-in reminder', () => {
  it('by default: 7 days after day 1, on its weekday, at 10:00, and the week after', () => {
    // Day 1 on Wednesday 2 December 2026.
    const times = checkinReminderTimes({ settings: DEFAULT_CHECKIN_REMINDER, startDate: '2026-12-02', now: at(2026, 12, 2, 9) });
    expect(plain(times)).toEqual(['2026-12-9 10:00', '2026-12-16 10:00']);
    expect(checkinWeekday(DEFAULT_CHECKIN_REMINDER, '2026-12-02')).toBe(3);
  });

  it('on the day and time the client chose, never before the first week is over', () => {
    const settings = { enabled: true, weekday: 0, hour: 18, minute: 30 };
    expect(plain(checkinReminderTimes({ settings, startDate: '2026-12-02', now: at(2026, 12, 3) }))).toEqual(['2026-12-13 18:30', '2026-12-20 18:30']);
    // Later in the plan: the next ones from now; today's if it is still ahead.
    expect(plain(checkinReminderTimes({ settings, startDate: '2026-10-01', now: at(2026, 12, 6, 12) }))).toEqual(['2026-12-6 18:30', '2026-12-13 18:30']);
    expect(plain(checkinReminderTimes({ settings, startDate: '2026-10-01', now: at(2026, 12, 6, 19) }))).toEqual(['2026-12-13 18:30', '2026-12-20 18:30']);
  });

  it('moves out of the rest time, to its end (the next morning when it crosses midnight)', () => {
    const quiet = { enabled: true, start: 22 * 60, end: 7 * 60 };
    expect(plain([outsideQuiet(at(2026, 12, 9, 23), quiet)])).toEqual(['2026-12-10 7:00']);
    expect(plain([outsideQuiet(at(2026, 12, 9, 6), quiet)])).toEqual(['2026-12-9 7:00']);
    expect(outsideQuiet(at(2026, 12, 9, 10), quiet).getHours()).toBe(10);
    expect(outsideQuiet(at(2026, 12, 9, 23), { ...quiet, enabled: false }).getHours()).toBe(23);
    const settings = { enabled: true, weekday: 3, hour: 9, minute: 0 };
    const morning = { enabled: true, start: 6 * 60, end: 11 * 60 };
    expect(plain(checkinReminderTimes({ settings, startDate: '2026-12-02', now: at(2026, 12, 3), quiet: morning }))).toEqual(['2026-12-9 11:00', '2026-12-16 11:00']);
  });

  it('skips the week already sent, stops after the plan ends, and plans nothing when off or without day 1', () => {
    const base = { settings: DEFAULT_CHECKIN_REMINDER, startDate: '2026-12-02', now: at(2026, 12, 3) };
    expect(plain(checkinReminderTimes({ ...base, sentWeek: '2026-12-07' }))).toEqual(['2026-12-16 10:00', '2026-12-23 10:00']);
    expect(plain(checkinReminderTimes({ ...base, endDate: '2026-12-12' }))).toEqual(['2026-12-9 10:00']);
    expect(checkinReminderTimes({ ...base, settings: { ...DEFAULT_CHECKIN_REMINDER, enabled: false } })).toEqual([]);
    expect(checkinReminderTimes({ ...base, startDate: null })).toEqual([]);
  });

  it('a stored setting that is not valid falls back to the default', () => {
    expect(sanitizeCheckinReminder(null)).toEqual(DEFAULT_CHECKIN_REMINDER);
    expect(sanitizeCheckinReminder({ enabled: false, weekday: 9, hour: 25, minute: 7 })).toEqual({ enabled: false, weekday: null, hour: 10, minute: 0 });
    expect(sanitizeCheckinReminder({ weekday: 5, hour: 20, minute: 45 })).toEqual({ enabled: true, weekday: 5, hour: 20, minute: 45 });
  });
});
