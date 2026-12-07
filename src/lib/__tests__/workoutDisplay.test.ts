import type { WorkoutSet } from '../../db/repo';
import { displayKg, groupSets, TIMED_EXERCISES, timedInputToSeconds, timedUnit, timedValue } from '../workoutDisplay';

const set = (setNo: number, kg: number | null, reps: number | null, seconds: number | null = null): WorkoutSet => ({
  id: setNo,
  ownerAppUserId: null,
  date: '2026-11-24',
  exercise: 'squat',
  setNo,
  kg,
  reps,
  seconds,
  source: 'free',
  createdAt: 0,
});

describe('displayKg', () => {
  it('keeps kilograms in the metric unit', () => {
    expect(displayKg(20, 'metric')).toBe(20);
  });

  it('converts to pounds with one decimal in the imperial unit', () => {
    expect(displayKg(20, 'imperial')).toBe(44.1);
    expect(displayKg(10, 'imperial')).toBe(22);
    expect(displayKg(22.5, 'imperial')).toBe(49.6);
  });

  it('does not round pounds to half pounds: 45.93 kg (about 101.25 lb) shows as 101.3', () => {
    expect(displayKg(45.93, 'imperial')).toBe(101.3);
  });
});

describe('timed exercises', () => {
  it('lists plank and jumping jack in seconds and walk in minutes', () => {
    expect(TIMED_EXERCISES).toEqual({ plank: 'seconds', jumping_jack: 'seconds', walk: 'minutes' });
  });

  it('gives the unit of a timed exercise and null for the others', () => {
    expect(timedUnit('plank')).toBe('seconds');
    expect(timedUnit('walk')).toBe('minutes');
    expect(timedUnit('squat')).toBeNull();
    expect(timedUnit('constructor')).toBeNull();
  });

  it('turns typed minutes into seconds and keeps typed seconds', () => {
    expect(timedInputToSeconds('45', 'seconds')).toBe(45);
    expect(timedInputToSeconds(' 20 ', 'minutes')).toBe(1200);
    expect(timedInputToSeconds('600', 'minutes')).toBe(36000);
  });

  it('refuses times that are not whole numbers or are outside 1 to 36000 seconds', () => {
    expect(timedInputToSeconds('', 'seconds')).toBeNull();
    expect(timedInputToSeconds('0', 'seconds')).toBeNull();
    expect(timedInputToSeconds('1.5', 'minutes')).toBeNull();
    expect(timedInputToSeconds('-5', 'seconds')).toBeNull();
    expect(timedInputToSeconds('36001', 'seconds')).toBeNull();
    expect(timedInputToSeconds('601', 'minutes')).toBeNull();
    expect(timedInputToSeconds('9'.repeat(400), 'seconds')).toBeNull();
  });

  it('shows a stored time in its unit', () => {
    expect(timedValue(1200, 'minutes')).toBe(20);
    expect(timedValue(45, 'seconds')).toBe(45);
  });
});

describe('groupSets', () => {
  it('joins consecutive sets with the same weight and reps', () => {
    expect(groupSets([set(1, 20, 10), set(2, 20, 10), set(3, 20, 10)])).toEqual([{ count: 3, kg: 20, reps: 10, seconds: null }]);
  });

  it('starts a new group when weight or reps change, and keeps the order', () => {
    expect(groupSets([set(1, 20, 10), set(2, 22.5, 8), set(3, 20, 10), set(4, null, 12)])).toEqual([
      { count: 1, kg: 20, reps: 10, seconds: null },
      { count: 1, kg: 22.5, reps: 8, seconds: null },
      { count: 1, kg: 20, reps: 10, seconds: null },
      { count: 1, kg: null, reps: 12, seconds: null },
    ]);
  });

  it('groups timed sets by their time, not as one group of empty sets', () => {
    expect(groupSets([set(1, null, null, 45), set(2, null, null, 45), set(3, null, null, 60)])).toEqual([
      { count: 2, kg: null, reps: null, seconds: 45 },
      { count: 1, kg: null, reps: null, seconds: 60 },
    ]);
  });

  it('returns no groups for no sets', () => {
    expect(groupSets([])).toEqual([]);
  });
});
