import type { WorkoutSet } from '../db/repo';
import type { UnitSystem } from './types';

/*
 * Display helpers of the set log (registro de series): the weight in the person's unit, the timed exercises
 * and the grouping of a session's sets («3 × 10 con 20 kg»). Pure, so they are tested without the phone.
 */

/**
 * Pounds per kilogram: the inverse of the factor the set log uses to store typed pounds (validateSetInput),
 * so a weight typed in pounds shows back as typed.
 */
const LB_PER_KG = 1 / 0.45359237;

/** Weight shown to the person: kg as stored; pounds with one decimal when the unit is imperial. */
export function displayKg(kg: number, units: UnitSystem): number {
  return units === 'imperial' ? Math.round(kg * LB_PER_KG * 10) / 10 : kg;
}

/** Unit in which a timed exercise is typed: seconds, or minutes (stored as seconds). */
export type TimedUnit = 'seconds' | 'minutes';

/** Exercises done for a time, not with weight and reps: their sets store `seconds` and no kg or reps. */
export const TIMED_EXERCISES: Readonly<Record<string, TimedUnit>> = {
  plank: 'seconds',
  jumping_jack: 'seconds',
  walk: 'minutes',
};

/** Longest time a timed set may hold, in seconds (ten hours). */
export const MAX_TIMED_SECONDS = 36000;

/** The unit of a timed exercise, or null when the exercise is done with weight and reps. */
export function timedUnit(exercise: string): TimedUnit | null {
  return Object.prototype.hasOwnProperty.call(TIMED_EXERCISES, exercise) ? TIMED_EXERCISES[exercise] : null;
}

/**
 * The seconds of a time the person typed as a whole number of `unit` (minutes are multiplied by 60). Null
 * when the text is not a whole number or the time is outside 1 to MAX_TIMED_SECONDS seconds.
 */
export function timedInputToSeconds(text: string, unit: TimedUnit): number | null {
  const raw = text.trim();
  if (!/^\d+$/.test(raw)) return null;
  const seconds = unit === 'minutes' ? Number(raw) * 60 : Number(raw);
  return seconds >= 1 && seconds <= MAX_TIMED_SECONDS ? seconds : null;
}

/** A stored time in the unit it is shown in: 1200 seconds is 20 minutes, 45 seconds is 45. */
export function timedValue(seconds: number, unit: TimedUnit): number {
  return unit === 'minutes' ? seconds / 60 : seconds;
}

export type SetGroup = { count: number; kg: number | null; reps: number | null; seconds: number | null };

/**
 * Runs of identical sets (same weight, reps and time), in set order: three sets of 10 at 20 kg are one group.
 */
export function groupSets(sets: WorkoutSet[]): SetGroup[] {
  const groups: SetGroup[] = [];
  for (const s of sets) {
    const last = groups[groups.length - 1];
    if (last && last.kg === s.kg && last.reps === s.reps && last.seconds === s.seconds) last.count += 1;
    else groups.push({ count: 1, kg: s.kg, reps: s.reps, seconds: s.seconds });
  }
  return groups;
}
