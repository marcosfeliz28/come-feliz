import type { WorkoutSet } from '../db/repo';

/*
 * «Comparar récords»: today's session of one exercise against the one before (or the last session, when today has
 * none). A value a session does not have is «sin registro» (null), never a zero: a difference is only given when
 * both sessions have the value. Pure: the screen gives the sets of one exercise.
 */

export type SessionSummary = {
  date: string;
  sets: number;
  /** Heaviest set in kg (sets with weight). */
  bestKg: number | null;
  /** Repetitions added up (sets that count reps). */
  totalReps: number | null;
  /** Volume: kg × reps added up over the sets with both. */
  volume: number | null;
  /** Longest timed set in seconds. */
  bestSeconds: number | null;
};

export type MetricKey = 'bestKg' | 'totalReps' | 'volume' | 'bestSeconds';
export const METRICS: readonly MetricKey[] = ['bestKg', 'totalReps', 'volume', 'bestSeconds'];

export type MetricDiff = { current: number | null; previous: number | null; diff: number | null };

export type Comparison = {
  current: SessionSummary | null;
  previous: SessionSummary | null;
  metrics: Record<MetricKey, MetricDiff>;
};

const round1 = (n: number) => Math.round(n * 10) / 10;

/** The summary of one session's sets (all of them on `date`). */
export function summarizeSession(sets: WorkoutSet[], date: string): SessionSummary {
  const weighted = sets.filter((s) => s.kg !== null && s.kg > 0);
  const withReps = sets.filter((s) => s.reps !== null && s.reps > 0);
  const both = weighted.filter((s) => s.reps !== null && s.reps > 0);
  const timed = sets.filter((s) => s.seconds !== null && s.seconds > 0);
  return {
    date,
    sets: sets.length,
    bestKg: weighted.length ? Math.max(...weighted.map((s) => s.kg as number)) : null,
    totalReps: withReps.length ? withReps.reduce((sum, s) => sum + (s.reps as number), 0) : null,
    volume: both.length ? round1(both.reduce((sum, s) => sum + (s.kg as number) * (s.reps as number), 0)) : null,
    bestSeconds: timed.length ? Math.max(...timed.map((s) => s.seconds as number)) : null,
  };
}

/** The days that have sets, oldest first. */
export function sessionDates(sets: WorkoutSet[]): string[] {
  return [...new Set(sets.map((s) => s.date))].sort();
}

/**
 * The two sessions to compare: the one of `today` (or the latest one, when today has none) and the latest one
 * before it. Empty when there are no sets at all.
 */
export function pickSessions(sets: WorkoutSet[], today: string): { current: { date: string; sets: WorkoutSet[] } | null; previousDate: string | null } {
  const dates = sessionDates(sets);
  if (dates.length === 0) return { current: null, previousDate: null };
  const currentDate = dates.includes(today) ? today : dates[dates.length - 1]!;
  const previousDate = [...dates].reverse().find((d) => d < currentDate) ?? null;
  const day = sets.filter((s) => s.date === currentDate).sort((a, b) => a.setNo - b.setNo || a.id - b.id);
  return { current: { date: currentDate, sets: day }, previousDate };
}

/** Compares the sessions of one exercise. `sets` are that exercise's sets, in any order. */
export function compareRecords(sets: WorkoutSet[], today: string): Comparison {
  const picked = pickSessions(sets, today);
  const current = picked.current ? summarizeSession(picked.current.sets, picked.current.date) : null;
  const previous = picked.previousDate ? summarizeSession(sets.filter((s) => s.date === picked.previousDate), picked.previousDate) : null;
  const metrics = {} as Record<MetricKey, MetricDiff>;
  for (const key of METRICS) {
    const c = current ? current[key] : null;
    const p = previous ? previous[key] : null;
    metrics[key] = { current: c, previous: p, diff: c !== null && p !== null ? round1(c - p) : null };
  }
  return { current, previous, metrics };
}
