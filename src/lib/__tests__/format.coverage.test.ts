/// <reference types="jest" />
/* src/lib/format.ts: numbers (non-finite, decimals, locales), date labels around daylight-saving changes, percentages. */
import {
  formatDateFull,
  formatDateLong,
  formatDateShort,
  formatDayMonth,
  formatDayMonthLong,
  formatFixed,
  formatMonthYear,
  formatNumber,
  formatPortion,
  formatTargetDay,
  formatTime,
  formatWeekdayShort,
  percentsTo100,
} from '../format';

describe('formatNumber / formatFixed', () => {
  it('non-finite numbers show a dash, never NaN or Infinity', () => {
    for (const n of [NaN, Infinity, -Infinity]) {
      expect(formatNumber(n, 'es')).toBe('–');
      expect(formatFixed(n, 'en', 1)).toBe('–');
    }
  });

  it('rounds to the decimals asked and drops trailing zeros (formatNumber)', () => {
    expect(formatNumber(1234.5678, 'en', 2)).toBe('1,234.57');
    expect(formatNumber(1.0, 'en', 2)).toBe('1');
    expect(formatNumber(0.5, 'en')).toBe('1');
    expect(formatNumber(-0.4, 'en')).toMatch(/^-?0$/);
    expect(formatNumber(1234.5, 'es', 1)).toBe('1,234.5');
  });

  it('keeps the decimals when asked (formatFixed): «1.0», not «1»', () => {
    expect(formatFixed(1, 'en', 1)).toBe('1.0');
    expect(formatFixed(2.345, 'en', 2)).toMatch(/^2\.3[45]$/);
    expect(formatFixed(0, 'es', 0)).toBe('0');
  });
});

describe('date labels (the key is read as a local day, also on the days the clock changes)', () => {
  it('day and month in both languages', () => {
    expect(formatDayMonth('2026-09-26', 'en')).toBe('Sep 26');
    expect(formatDayMonth('2026-09-26', 'es')).toMatch(/^26 sep/);
    expect(formatDayMonthLong('2026-11-26', 'en')).toBe('November 26');
    expect(formatDayMonthLong('2026-11-26', 'es')).toBe('26 de noviembre');
  });

  it('month and year start with a capital letter', () => {
    expect(formatMonthYear('2026-11-29', 'en')).toBe('November 2026');
    expect(formatMonthYear('2026-11-29', 'es')).toBe('Noviembre de 2026');
  });

  it('long and short dates', () => {
    expect(formatDateLong('2026-09-30', 'en')).toBe('Wednesday, September 30');
    expect(formatDateLong('2026-09-30', 'es')).toMatch(/^Miércoles, 30 de septiembre$/);
    expect(formatDateShort('2026-09-30', 'en')).toBe('9/30');
    expect(formatDateShort('2026-09-30', 'es')).toBe('30/9');
  });

  it('weekday abbreviation has no dot', () => {
    expect(formatWeekdayShort('2026-11-30', 'en')).toBe('Mon');
    expect(formatWeekdayShort('2026-11-30', 'es')).not.toContain('.');
    expect(formatWeekdayShort('2026-11-30', 'es')).toMatch(/^lun/);
  });

  it('spring-forward (2026-03-08) and fall-back (2026-11-01) days keep their own date', () => {
    expect(formatDateFull('2026-03-08', 'en')).toBe('03/08/2026');
    expect(formatDateFull('2026-11-01', 'en')).toBe('11/01/2026');
    expect(formatDateFull('2026-11-01', 'es')).toBe('01/11/2026');
    expect(formatDayMonthLong('2026-03-08', 'en')).toBe('March 8');
    expect(formatWeekdayShort('2026-03-08', 'en')).toBe('Sun');
  });

  it('formatDateFull accepts a Date as well as a key', () => {
    expect(formatDateFull(new Date(2026, 11, 31, 23, 59), 'en')).toBe('12/31/2026');
  });
});

describe('formatTime', () => {
  it('pads hours and minutes', () => {
    expect(formatTime(0, 0)).toBe('00:00');
    expect(formatTime(7, 5)).toBe('07:05');
    expect(formatTime(23, 59)).toBe('23:59');
  });
});

describe('percentsTo100', () => {
  it('adds up to exactly 100 (largest remainder)', () => {
    expect(percentsTo100([1, 1, 1])).toEqual([34, 33, 33]);
    expect(percentsTo100([50, 30, 20])).toEqual([50, 30, 20]);
    const out = percentsTo100([333, 333, 334]);
    expect(out.reduce((a, b) => a + b, 0)).toBe(100);
  });

  it('all zero, empty or negative gives zeros; zero shares stay zero; negatives count as zero', () => {
    expect(percentsTo100([])).toEqual([]);
    expect(percentsTo100([0, 0])).toEqual([0, 0]);
    expect(percentsTo100([-5, -1])).toEqual([0, 0]);
    expect(percentsTo100([0, 10, 0])).toEqual([0, 100, 0]);
    expect(percentsTo100([-3, 1, 1])).toEqual([0, 50, 50]);
  });

  it('a single share is 100', () => {
    expect(percentsTo100([7])).toEqual([100]);
  });
});

describe('formatPortion (L2-02)', () => {
  it('one serving is its label; any other amount says how many', () => {
    expect(formatPortion(1, '1 taza', 'es')).toBe('1 taza');
    expect(formatPortion(1.5, '1 taza', 'es')).toBe('1.5 × 1 taza');
    expect(formatPortion(2, '1 cup', 'en')).toBe('2 × 1 cup');
  });
});

describe('formatTargetDay (L2-01)', () => {
  it('weekday, day and month, inside a sentence', () => {
    expect(formatTargetDay('2026-12-07', 'es')).toBe('lunes 7 de diciembre');
    expect(formatTargetDay('2026-12-07', 'en')).toBe('Monday, December 7');
  });
});
