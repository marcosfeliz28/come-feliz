import type { WorkoutSet } from '../db/repo';

/*
 * Logic of the exercise set log (registro de series): «la vez pasada», one-rep max estimates, personal
 * records and the check of what the person types. Pure: no native imports, so it is tested without the
 * phone. The data comes from src/db/repo.ts (workout_sets).
 */

export type PersonalRecords = {
  /** Heaviest set (kg > 0); on a tie, the earliest one. */
  bestKg: { kg: number; reps: number | null; date: string } | null;
  /** Most reps in one set (reps > 0); on a tie, the earliest one. */
  bestReps: { reps: number; kg: number | null; date: string } | null;
  /** Highest estimated one-rep max; on a tie, the earliest one. */
  bestOneRm: { value: number; date: string } | null;
  /** Longest timed set (seconds > 0); on a tie, the earliest one. */
  bestSeconds: { seconds: number; date: string } | null;
};

export type NewRecordFlags = { kg: boolean; reps: boolean; oneRm: boolean; seconds: boolean };

export type SetInput = { kg: number | null; reps: number | null };

const LB_TO_KG = 0.45359237;
export const MAX_KG = 1000;
export const MAX_REPS = 1000;
/** Epley's formula is only used up to this many reps; beyond it the estimate is not reliable. */
const EPLEY_MAX_REPS = 12;

/** Oldest first by date, then by set number, then by id: the order in which records are reached. */
const chronological = (sets: WorkoutSet[]): WorkoutSet[] =>
  [...sets].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.setNo - b.setNo || a.id - b.id));

/**
 * The series of the last day before `before` (a 'YYYY-MM-DD' date) that has any, in set order. Empty
 * when there is no earlier day. Works on the sets of one exercise.
 */
export function lastSession(sets: WorkoutSet[], before: string): WorkoutSet[] {
  let last: string | null = null;
  for (const s of sets) {
    if (s.date < before && (last === null || s.date > last)) last = s.date;
  }
  if (last === null) return [];
  return sets.filter((s) => s.date === last).sort((a, b) => a.setNo - b.setNo || a.id - b.id);
}

/**
 * Estimated one-rep max with Epley's formula (kg × (1 + reps / 30)), rounded to 0.5 kg. Only for 1 to
 * 12 reps: outside that range, or with no weight, it returns 0.
 */
export function estimatedOneRm(kg: number, reps: number): number {
  if (!(kg > 0) || !(reps >= 1 && reps <= EPLEY_MAX_REPS)) return 0;
  return Math.round(kg * (1 + reps / 30) * 2) / 2;
}

/** The records of a set history. Sets without the value a record needs are skipped for that record. */
export function personalRecords(sets: WorkoutSet[]): PersonalRecords {
  const records: PersonalRecords = { bestKg: null, bestReps: null, bestOneRm: null, bestSeconds: null };
  for (const s of chronological(sets)) {
    if (s.kg !== null && s.kg > 0 && (records.bestKg === null || s.kg > records.bestKg.kg)) {
      records.bestKg = { kg: s.kg, reps: s.reps, date: s.date };
    }
    if (s.reps !== null && s.reps > 0 && (records.bestReps === null || s.reps > records.bestReps.reps)) {
      records.bestReps = { reps: s.reps, kg: s.kg, date: s.date };
    }
    if (s.kg !== null && s.reps !== null) {
      const value = estimatedOneRm(s.kg, s.reps);
      if (value > 0 && (records.bestOneRm === null || value > records.bestOneRm.value)) {
        records.bestOneRm = { value, date: s.date };
      }
    }
    if (s.seconds !== null && s.seconds > 0 && (records.bestSeconds === null || s.seconds > records.bestSeconds.seconds)) {
      records.bestSeconds = { seconds: s.seconds, date: s.date };
    }
  }
  return records;
}

/**
 * Which records a new set beats. `history` is the earlier sets of the exercise, without the new one.
 * A record must be strictly better than the best of the history (a tie is not a record), and the first
 * set of a kind is not a record: with nothing earlier to beat, the flag stays false.
 */
export function isNewRecord(set: SetInput & { seconds: number | null }, history: WorkoutSet[]): NewRecordFlags {
  const best = personalRecords(history);
  const beats = (value: number, previous: number | undefined) => previous !== undefined && value > previous;
  const oneRm = set.kg !== null && set.reps !== null ? estimatedOneRm(set.kg, set.reps) : 0;
  return {
    kg: set.kg !== null && set.kg > 0 && beats(set.kg, best.bestKg?.kg),
    reps: set.reps !== null && set.reps > 0 && beats(set.reps, best.bestReps?.reps),
    oneRm: oneRm > 0 && beats(oneRm, best.bestOneRm?.value),
    seconds: set.seconds !== null && set.seconds > 0 && beats(set.seconds, best.bestSeconds?.seconds),
  };
}

/** A decimal with a comma or a point; no sign, no thousands separator, no exponent. */
function parseDecimal(text: string): number | null {
  if (!/^(\d+([.,]\d*)?|[.,]\d+)$/.test(text)) return null;
  return Number(text.replace(',', '.'));
}

/**
 * Checks the weight and reps the person typed for one set. Empty fields are allowed (no weight means
 * bodyweight; reps can be left out), but not both. A weight in pounds is converted to kg. Returns null
 * when the input is not valid: a negative or malformed number, a weight over 1000 kg, reps over 1000 or
 * not a whole number.
 */
export function validateSetInput(kgText: string, repsText: string, unit: 'kg' | 'lb'): SetInput | null {
  const kgRaw = kgText.trim();
  const repsRaw = repsText.trim();
  if (kgRaw === '' && repsRaw === '') return null;

  let kg: number | null = null;
  if (kgRaw !== '') {
    const typed = parseDecimal(kgRaw);
    if (typed === null) return null;
    // Rounded to 1e-6 kg: the conversion would otherwise leave floating-point noise in the stored value.
    const converted = unit === 'lb' ? Math.round(typed * LB_TO_KG * 1e6) / 1e6 : typed;
    // The limit shown in pounds is the whole number below 1000 kg (SetLog), so that is also the most accepted.
    if (converted > MAX_KG || (unit === 'lb' && typed > Math.floor(MAX_KG / LB_TO_KG))) return null;
    kg = converted;
  }

  let reps: number | null = null;
  if (repsRaw !== '') {
    if (!/^\d+$/.test(repsRaw)) return null;
    const typed = Number(repsRaw);
    if (typed > MAX_REPS) return null;
    reps = typed;
  }

  return { kg, reps };
}

/**
 * Why `validateSetInput` refused the typed values, so the form can name the limit that was passed instead of a generic
 * «check the numbers»: 'reps' (over MAX_REPS), 'kg' (over MAX_KG once converted), or 'format' (anything else).
 * Nothing is trimmed or rewritten: the person's text stays in the field.
 */
export function setInputProblem(kgText: string, repsText: string, unit: 'kg' | 'lb'): 'reps' | 'kg' | 'format' {
  const kgRaw = kgText.trim();
  const repsRaw = repsText.trim();
  if (repsRaw !== '' && /^\d+$/.test(repsRaw) && Number(repsRaw) > MAX_REPS) return 'reps';
  if (kgRaw !== '') {
    const typed = parseDecimal(kgRaw);
    if (typed !== null && ((unit === 'lb' ? typed * LB_TO_KG : typed) > MAX_KG || (unit === 'lb' && typed > Math.floor(MAX_KG / LB_TO_KG)))) return 'kg';
  }
  return 'format';
}
