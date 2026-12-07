import { en } from '../../i18n/en';
import { es } from '../../i18n/es';
import { HOY_STACK_FONT_SCALE, HOY_STACK_WIDTH } from '../hoyLayout';
import { MEALS_FOR_FULL_RING, percentOf, remainingOf, ringProgress, ringSizeFor, shareOf, tuDiaLayout, tuDiaState } from '../tuDia';

describe('Hoy «Tu día»: state', () => {
  test('the four states come from `empty` and `hideNumbers`', () => {
    expect(tuDiaState({ empty: false, hideNumbers: false })).toBe('data');
    expect(tuDiaState({ empty: true, hideNumbers: false })).toBe('empty');
    expect(tuDiaState({ empty: false, hideNumbers: true })).toBe('words');
    expect(tuDiaState({ empty: true, hideNumbers: true })).toBe('wordsEmpty');
  });
});

describe('Hoy «Tu día»: ring', () => {
  const base = { kcal: 1120, goalKcal: 2000, mealsLogged: 2 };
  test('with data it is calories / goal, capped at 100 %', () => {
    expect(ringProgress('data', base)).toBeCloseTo(0.56);
    expect(ringProgress('data', { ...base, kcal: 2600 })).toBe(1);
    expect(ringProgress('data', { ...base, goalKcal: 0 })).toBe(0);
    expect(ringProgress('data', { ...base, kcal: Number.NaN })).toBe(0);
  });
  test('«Sin números» it is meals logged / 4, never calories', () => {
    expect(MEALS_FOR_FULL_RING).toBe(4);
    expect(ringProgress('words', base)).toBe(0.5);
    expect(ringProgress('words', { ...base, mealsLogged: 4 })).toBe(1);
    expect(ringProgress('words', { ...base, mealsLogged: 6 })).toBe(1);
    expect(ringProgress('words', { ...base, mealsLogged: 0 })).toBe(0);
  });
  test('empty is a neutral ring, not a zero record', () => {
    expect(ringProgress('empty', base)).toBe(0);
    expect(ringProgress('wordsEmpty', base)).toBe(0);
  });
  test('the ring grows with the text up to 1.3 and never shrinks', () => {
    expect(ringSizeFor(1)).toBe(148);
    expect(ringSizeFor(0.8)).toBe(148);
    expect(ringSizeFor(1.15)).toBe(170);
    expect(ringSizeFor(2)).toBe(192);
  });
});

describe('Hoy «Tu día»: numbers', () => {
  test('left or above the goal, zero counts as left', () => {
    expect(remainingOf(2000, 1120)).toEqual({ kind: 'left', amount: 880 });
    expect(remainingOf(2000, 2000)).toEqual({ kind: 'left', amount: 0 });
    expect(remainingOf(2000, 2350.4)).toEqual({ kind: 'above', amount: 350 });
    // Point 85 (coherence): consumed + remaining = goal with the rounded numbers shown.
    for (const eaten of [1234.5, 1234.4, 999.5, 0.5, 1999.5]) {
      const left = remainingOf(2000, eaten);
      expect(Math.round(eaten) + (left.kind === 'left' ? left.amount : -left.amount)).toBe(2000);
    }
  });
  test('macro percent is not capped (the text says when it is over); the bar is', () => {
    expect(percentOf(62, 120)).toBe(52);
    expect(percentOf(130, 100)).toBe(130);
    expect(percentOf(10, 0)).toBe(0);
    expect(shareOf(130, 100)).toBe(1);
    expect(shareOf(-5, 100)).toBe(0);
    expect(shareOf(5, 0)).toBe(0);
  });
});

describe('Hoy «Tu día»: layout', () => {
  test('compact below 375 dp, large above a 1.15 text scale, stacked for either', () => {
    expect(tuDiaLayout(390, 1)).toEqual({ compact: false, large: false, stacked: false });
    expect(tuDiaLayout(HOY_STACK_WIDTH - 1, 1)).toEqual({ compact: true, large: false, stacked: true });
    expect(tuDiaLayout(HOY_STACK_WIDTH, 1).compact).toBe(false);
    expect(tuDiaLayout(390, HOY_STACK_FONT_SCALE)).toMatchObject({ large: false, stacked: false });
    expect(tuDiaLayout(390, 1.3)).toEqual({ compact: false, large: true, stacked: true });
    expect(tuDiaLayout(320, 1.3)).toEqual({ compact: true, large: true, stacked: true });
    expect(tuDiaLayout(Number.NaN, Number.NaN)).toEqual({ compact: false, large: false, stacked: false });
  });
});

describe('Hoy «Tu día»: ES / EN keys', () => {
  const keys = ['leftLabel', 'aboveLabel', 'registered', 'goal', 'atAGlance', 'noEntriesShort', 'noEntriesYet'] as const;
  test.each(keys)('diary.%s exists in both languages', (key) => {
    expect(typeof es.diary[key]).toBe('string');
    expect(typeof en.diary[key]).toBe('string');
    expect(es.diary[key].length).toBeGreaterThan(0);
    expect(en.diary[key].length).toBeGreaterThan(0);
  });
  test('the macro initials exist in both languages, P / C / G in Spanish and P / C / F in English', () => {
    expect(es.diary.macroInitial).toEqual({ protein: 'P', carbs: 'C', fat: 'G' });
    expect(en.diary.macroInitial).toEqual({ protein: 'P', carbs: 'C', fat: 'F' });
  });
  test('the split labels are the words of the design', () => {
    expect([es.diary.leftLabel, es.diary.aboveLabel]).toEqual(['Te quedan', 'Por encima de la meta']);
    expect([en.diary.leftLabel, en.diary.aboveLabel]).toEqual(['Left', 'Above goal']);
  });
});
