/// <reference types="jest" />
/*
 * DS-074 and DS-072: one percent format across the app («50 %» with a narrow no-break space in Spanish, «50%» in English),
 * and one vocabulary for the activity level in onboarding and Macros.
 */
import { en } from '../../i18n/en';
import { es } from '../../i18n/es';
import { formatNumber, formatPercent, PERCENT_SPACE_ES } from '../format';

describe('formatPercent (DS-074)', () => {
  it('writes «50 %» with a narrow no-break space in Spanish and «50%» in English', () => {
    expect(PERCENT_SPACE_ES).toBe('\u202F');
    expect(formatPercent(50, 'es')).toBe('50\u202F%');
    expect(formatPercent(50, 'en')).toBe('50%');
    // The number keeps the language's own separators (es-DO writes 12.5).
    expect(formatPercent(12.5, 'es', 1)).toBe(`${formatNumber(12.5, 'es', 1)}\u202F%`);
    expect(formatPercent(12.5, 'en', 1)).toBe('12.5%');
    expect(formatPercent(Number.NaN, 'en')).toBe('–%');
  });

  it('the translations use the same format: no «50 %» with a plain space, no space before % in English', () => {
    const strings = (o: unknown): string[] => (typeof o === 'string' ? [o] : o && typeof o === 'object' ? Object.values(o).flatMap(strings) : []);
    expect(strings(es).length).toBeGreaterThan(1000);
    for (const s of strings(es)) expect(s).not.toMatch(/(\d|\}\}) %/);
    for (const s of strings(en)) expect(s).not.toMatch(/(\d|\}\})\s%/);
  });
});

describe('activity level words (DS-072)', () => {
  it('onboarding and Macros use the Macros words, in Spanish and English', () => {
    for (const t of [es, en]) {
      expect(t.profile.activity).toEqual({
        sedentary: t.macrosArea.sedentary,
        light: t.macrosArea.light,
        moderate: t.macrosArea.moderate,
        active: t.macrosArea.active,
        very_active: t.macrosArea.veryActive,
      });
    }
    expect(es.profile.activity.moderate).toBe('Media');
    expect(en.profile.activity.very_active).toBe('Very high');
  });
});
