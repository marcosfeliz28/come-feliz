import type { WorkoutSet } from '../../db/repo';
import { estimatedOneRm, isNewRecord, lastSession, personalRecords, setInputProblem, validateSetInput } from '../workoutLog';

const set = (over: Partial<WorkoutSet>): WorkoutSet => ({
  id: 1,
  ownerAppUserId: null,
  date: '2026-11-01',
  exercise: 'squat',
  setNo: 1,
  kg: 60,
  reps: 8,
  seconds: null,
  source: 'free',
  createdAt: 0,
  ...over,
});

describe('lastSession', () => {
  it('returns the series of the latest earlier day, in set order', () => {
    const sets = [
      set({ id: 1, date: '2026-11-01', setNo: 1, kg: 60 }),
      set({ id: 2, date: '2026-11-03', setNo: 2, kg: 70 }),
      set({ id: 3, date: '2026-11-03', setNo: 1, kg: 65 }),
      set({ id: 4, date: '2026-11-05', setNo: 1, kg: 80 }),
    ];
    expect(lastSession(sets, '2026-11-05').map((s) => [s.date, s.setNo, s.kg])).toEqual([
      ['2026-11-03', 1, 65],
      ['2026-11-03', 2, 70],
    ]);
  });

  it('is empty when no earlier day has sets, and ignores the day itself', () => {
    expect(lastSession([], '2026-11-05')).toEqual([]);
    expect(lastSession([set({ date: '2026-11-05' })], '2026-11-05')).toEqual([]);
  });
});

describe('estimatedOneRm (Epley)', () => {
  it('is kg × (1 + reps / 30), rounded to 0.5 kg', () => {
    // 100 × (1 + 10/30) = 133.33 → 133.5
    expect(estimatedOneRm(100, 10)).toBe(133.5);
    // 60 × (1 + 1/30) = 62 exactly
    expect(estimatedOneRm(60, 1)).toBe(62);
  });

  it('is 0 outside 1 to 12 reps or without weight', () => {
    expect(estimatedOneRm(100, 13)).toBe(0);
    expect(estimatedOneRm(100, 0)).toBe(0);
    expect(estimatedOneRm(0, 5)).toBe(0);
  });
});

describe('personalRecords', () => {
  it('finds the best weight, reps, estimated one-rep max and time, with their dates', () => {
    const sets = [
      set({ id: 1, date: '2026-11-01', kg: 60, reps: 10 }),
      set({ id: 2, date: '2026-11-08', kg: 80, reps: 3 }),
      set({ id: 3, date: '2026-11-10', kg: 40, reps: 12, seconds: null }),
      set({ id: 4, date: '2026-11-12', kg: null, reps: null, seconds: 90 }),
    ];
    const r = personalRecords(sets);
    expect(r.bestKg).toEqual({ kg: 80, reps: 3, date: '2026-11-08' });
    expect(r.bestReps).toEqual({ reps: 12, kg: 40, date: '2026-11-10' });
    // 60 × (1 + 10/30) = 80 ; 80 × (1 + 3/30) = 88 ; 40 × (1 + 12/30) = 56
    expect(r.bestOneRm).toEqual({ value: 88, date: '2026-11-08' });
    expect(r.bestSeconds).toEqual({ seconds: 90, date: '2026-11-12' });
  });

  it('keeps the earliest set on a tie, and is all null with no sets', () => {
    const sets = [
      set({ id: 2, date: '2026-11-08', kg: 80, reps: 5 }),
      set({ id: 1, date: '2026-11-01', kg: 80, reps: 5 }),
    ];
    expect(personalRecords(sets).bestKg).toEqual({ kg: 80, reps: 5, date: '2026-11-01' });
    expect(personalRecords([])).toEqual({ bestKg: null, bestReps: null, bestOneRm: null, bestSeconds: null });
  });
});

describe('isNewRecord', () => {
  const history = [set({ id: 1, date: '2026-11-01', kg: 80, reps: 5 })];

  it('is a record only when strictly better than the history', () => {
    // Same weight and reps as the best: a tie is not a record.
    expect(isNewRecord({ kg: 80, reps: 5, seconds: null }, history)).toEqual({ kg: false, reps: false, oneRm: false, seconds: false });
    // More weight: a weight record, and a one-rep max record too.
    expect(isNewRecord({ kg: 82.5, reps: 5, seconds: null }, history)).toMatchObject({ kg: true, oneRm: true, reps: false });
    // More reps with less weight: a reps record only (60 × 6 gives a one-rep max of 72, not above 93.5).
    expect(isNewRecord({ kg: 60, reps: 6, seconds: null }, history)).toMatchObject({ kg: false, reps: true, oneRm: false });
  });

  it('the first set of a kind is not a record', () => {
    expect(isNewRecord({ kg: 100, reps: 5, seconds: 30 }, [])).toEqual({ kg: false, reps: false, oneRm: false, seconds: false });
    // History with only timed sets: the first weighted set is not a weight record either.
    const timedOnly = [set({ id: 1, kg: null, reps: null, seconds: 60 })];
    expect(isNewRecord({ kg: 50, reps: 10, seconds: null }, timedOnly)).toMatchObject({ kg: false, reps: false, oneRm: false });
    expect(isNewRecord({ kg: null, reps: null, seconds: 75 }, timedOnly)).toMatchObject({ seconds: true });
  });
});

describe('validateSetInput', () => {
  it('reads kilos and reps, with a comma or a point as the decimal mark', () => {
    expect(validateSetInput('62,5', '8', 'kg')).toEqual({ kg: 62.5, reps: 8 });
    expect(validateSetInput('62.5', '8', 'kg')).toEqual({ kg: 62.5, reps: 8 });
    expect(validateSetInput(' 60 ', ' 10 ', 'kg')).toEqual({ kg: 60, reps: 10 });
  });

  it('converts pounds to kilos', () => {
    // 100 lb × 0.45359237 = 45.359237 kg
    expect(validateSetInput('100', '5', 'lb')).toEqual({ kg: 45.359237, reps: 5 });
  });

  it('allows an empty weight (bodyweight) or empty reps, but not both empty', () => {
    expect(validateSetInput('', '12', 'kg')).toEqual({ kg: null, reps: 12 });
    expect(validateSetInput('20', '', 'kg')).toEqual({ kg: 20, reps: null });
    expect(validateSetInput('', '', 'kg')).toBeNull();
  });

  it('rejects negatives, malformed numbers, too heavy or too many reps, and non-whole reps', () => {
    expect(validateSetInput('-5', '8', 'kg')).toBeNull();
    expect(validateSetInput('1e2', '8', 'kg')).toBeNull();
    expect(validateSetInput('6o', '8', 'kg')).toBeNull();
    expect(validateSetInput('1000,5', '8', 'kg')).toBeNull();
    expect(validateSetInput('2205', '8', 'lb')).toBeNull(); // 2205 lb = 1000.17 kg
    expect(validateSetInput('60', '1001', 'kg')).toBeNull();
    expect(validateSetInput('60', '8.5', 'kg')).toBeNull();
    expect(validateSetInput('60', '-1', 'kg')).toBeNull();
  });

  it('accepts the limits themselves', () => {
    expect(validateSetInput('1000', '1000', 'kg')).toEqual({ kg: 1000, reps: 1000 });
    // 2204 lb = 999.717583 kg, just under the limit.
    expect(validateSetInput('2204', '0', 'lb')).toEqual({ kg: 999.717583, reps: 0 });
  });
});

describe('setInputProblem (Dot: 99999 and 999999 reps)', () => {
  it('both 99999 and 999999 reps are refused and named as the reps limit, never silently accepted or trimmed', () => {
    expect(validateSetInput('', '99999', 'kg')).toBeNull();
    expect(validateSetInput('', '999999', 'kg')).toBeNull();
    expect(setInputProblem('', '99999', 'kg')).toBe('reps');
    expect(setInputProblem('', '999999', 'kg')).toBe('reps');
  });
  it('1000 reps is the last accepted value', () => {
    expect(validateSetInput('', '1000', 'kg')).toEqual({ kg: null, reps: 1000 });
    expect(validateSetInput('', '1001', 'kg')).toBeNull();
  });
  it('names the weight limit in kg and in lb', () => {
    expect(setInputProblem('1001', '5', 'kg')).toBe('kg');
    expect(setInputProblem('2300', '5', 'lb')).toBe('kg');
    expect(validateSetInput('2204', '5', 'lb')).not.toBeNull();
  });
  it('a malformed value is a format problem', () => {
    expect(setInputProblem('abc', '5', 'kg')).toBe('format');
    expect(setInputProblem('', '1.5', 'kg')).toBe('format');
  });
});
