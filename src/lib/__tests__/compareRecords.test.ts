import type { WorkoutSet } from '../../db/repo';
import { compareRecords, pickSessions, summarizeSession } from '../compareRecords';

let nextId = 1;
const set = (date: string, setNo: number, kg: number | null, reps: number | null, seconds: number | null = null): WorkoutSet => ({
  id: nextId++,
  ownerAppUserId: null,
  date,
  exercise: 'squat',
  setNo,
  kg,
  reps,
  seconds,
  source: 'free',
  createdAt: 0,
});

describe('compare records (today against the previous session)', () => {
  it('summarizes a session: best weight, total reps, volume and best time, without inventing zeros', () => {
    const s = summarizeSession([set('2026-11-20', 1, 40, 10), set('2026-11-20', 2, 42.5, 8)], '2026-11-20');
    expect(s).toEqual({ date: '2026-11-20', sets: 2, bestKg: 42.5, totalReps: 18, volume: 740, bestSeconds: null });
    const timed = summarizeSession([set('2026-11-20', 1, null, null, 45)], '2026-11-20');
    expect(timed).toEqual({ date: '2026-11-20', sets: 1, bestKg: null, totalReps: null, volume: null, bestSeconds: 45 });
  });

  it('a set with weight but no reps adds to the best weight only, and reps alone give no volume', () => {
    const s = summarizeSession([set('2026-11-20', 1, 20, null), set('2026-11-20', 2, null, 12)], '2026-11-20');
    expect(s.bestKg).toBe(20);
    expect(s.totalReps).toBe(12);
    expect(s.volume).toBeNull();
  });

  it('compares today with the session before, metric by metric', () => {
    const sets = [set('2026-11-20', 1, 40, 10), set('2026-11-21', 1, 45, 8), set('2026-11-21', 2, 45, 8)];
    const c = compareRecords(sets, '2026-11-21');
    expect(c.current?.date).toBe('2026-11-21');
    expect(c.previous?.date).toBe('2026-11-20');
    expect(c.metrics.bestKg).toEqual({ current: 45, previous: 40, diff: 5 });
    expect(c.metrics.totalReps).toEqual({ current: 16, previous: 10, diff: 6 });
    expect(c.metrics.volume).toEqual({ current: 720, previous: 400, diff: 320 });
  });

  it('shows the last session when today has none, against the one before it', () => {
    const sets = [set('2026-11-18', 1, 30, 10), set('2026-11-19', 1, 35, 10)];
    const c = compareRecords(sets, '2026-11-24');
    expect(c.current?.date).toBe('2026-11-19');
    expect(c.previous?.date).toBe('2026-11-18');
    expect(c.metrics.bestKg.diff).toBe(5);
  });

  it('says there is no record when a session is missing, with no difference', () => {
    const only = compareRecords([set('2026-11-21', 1, 40, 10)], '2026-11-21');
    expect(only.previous).toBeNull();
    expect(only.metrics.bestKg).toEqual({ current: 40, previous: null, diff: null });
    const none = compareRecords([], '2026-11-21');
    expect(none.current).toBeNull();
    expect(none.metrics.totalReps).toEqual({ current: null, previous: null, diff: null });
  });

  it('a metric one session lacks is «sin registro», not zero', () => {
    const sets = [set('2026-11-20', 1, null, null, 60), set('2026-11-21', 1, 40, 10)];
    const c = compareRecords(sets, '2026-11-21');
    expect(c.metrics.bestSeconds).toEqual({ current: null, previous: 60, diff: null });
    expect(c.metrics.bestKg.previous).toBeNull();
  });

  it('picks the sessions by date, whatever the order of the sets', () => {
    const picked = pickSessions([set('2026-11-21', 2, 1, 1), set('2026-11-19', 1, 1, 1), set('2026-11-21', 1, 1, 1)], '2026-11-21');
    expect(picked.current?.sets.map((s) => s.setNo)).toEqual([1, 2]);
    expect(picked.previousDate).toBe('2026-11-19');
  });
});
