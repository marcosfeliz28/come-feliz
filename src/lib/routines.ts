import { canonicalOwnId, ownExercise } from './ownExercises';

/*
 * «Mis rutinas»: the person's own routines, a list of exercises with sets and reps (or seconds). Kept on the phone and
 * never sent anywhere. Pure: the stores read and write the kv. Each profile's routines live in its own store
 * (src/lib/personalRoutineStore.ts); the historical kv `routines` holds the routines from before profiles and those
 * brought in by a device backup, shown apart as «Rutinas anteriores» until the person adds them (src/lib/legacyRoutines.ts).
 *
 * An exercise that is no longer in the library is NOT deleted: its item is kept with its id, and it is «no disponible»
 * (see isAvailable). The editor shows it with a notice and a button to remove it, and only the person removes it; the
 * run skips it with a notice. If the exercise comes back to the library, the item works again.
 */

export const ROUTINES_KV = 'routines';

export const ROUTINE_LIMITS = {
  routines: 30,
  nameChars: 60,
  items: 20,
  sets: { min: 1, max: 10 },
  reps: { min: 1, max: 100 },
  seconds: { min: 5, max: 3600 },
  exerciseIdChars: 64,
} as const;

export type RoutineItem = { exercise: string; sets: number; reps?: number; seconds?: number };

export type Routine = { id: string; name: string; items: RoutineItem[]; createdAt: number; updatedAt: number };

/** What the person types for a routine: the name and the items, before they are saved. */
export type RoutineDraft = { name: string; items: RoutineItem[] };

/** Why a draft cannot be saved (an i18n key under routines.problem). */
export type RoutineProblem = 'name' | 'items' | 'exercise' | 'sets' | 'reps' | 'seconds';

const isIntIn = (v: unknown, min: number, max: number): v is number => typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max;
const time = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : 0);
const EXERCISE_ID = /^[a-z0-9][a-z0-9_-]*$/;

/** Is this exercise in the library now? An item that is not is kept, shown as «no disponible». */
export const isAvailable = (exercise: string): boolean => ownExercise(exercise) !== undefined;

/** The items of a routine whose exercise is still in the library. */
export const availableItems = (items: readonly RoutineItem[]): RoutineItem[] => items.filter((i) => isAvailable(i.exercise));

/** The items whose exercise is no longer in the library. */
export const unavailableItems = (items: readonly RoutineItem[]): RoutineItem[] => items.filter((i) => !isAvailable(i.exercise));

/**
 * The first problem of one item, or null. The exercise must be a well-formed id; whether it is in the library is not
 * checked here, so an item kept from before the exercise left the library is still valid.
 */
export function itemProblem(raw: unknown): RoutineProblem | null {
  const o = (raw ?? {}) as Record<string, unknown>;
  if (typeof o.exercise !== 'string' || o.exercise.length > ROUTINE_LIMITS.exerciseIdChars || !EXERCISE_ID.test(o.exercise)) return 'exercise';
  if (!isIntIn(o.sets, ROUTINE_LIMITS.sets.min, ROUTINE_LIMITS.sets.max)) return 'sets';
  if (o.reps !== undefined && !isIntIn(o.reps, ROUTINE_LIMITS.reps.min, ROUTINE_LIMITS.reps.max)) return 'reps';
  if (o.seconds !== undefined && !isIntIn(o.seconds, ROUTINE_LIMITS.seconds.min, ROUTINE_LIMITS.seconds.max)) return 'seconds';
  return null;
}

/** The first problem of a draft, or null when it can be saved. */
export function draftProblem(draft: RoutineDraft): RoutineProblem | null {
  const name = draft.name.trim();
  if (!name || name.length > ROUTINE_LIMITS.nameChars) return 'name';
  if (draft.items.length < 1 || draft.items.length > ROUTINE_LIMITS.items) return 'items';
  for (const item of draft.items) {
    const p = itemProblem(item);
    if (p) return p;
  }
  return null;
}

/** An item with only the fields it has (no undefined keys, so the kv stores what was typed). */
function cleanItem(item: RoutineItem): RoutineItem {
  const out: RoutineItem = { exercise: item.exercise, sets: item.sets };
  if (item.reps !== undefined) out.reps = item.reps;
  if (item.seconds !== undefined) out.seconds = item.seconds;
  return out;
}

/**
 * Reads what is stored: anything malformed is left out (an item with a bad exercise id or numbers, a routine with no
 * valid item or no name). An exercise no longer in the library is kept. At most 30 routines and 20 items each.
 */
export function sanitizeRoutines(raw: unknown): Routine[] {
  return sanitizeRoutineList(raw, ROUTINE_LIMITS.routines);
}

/** `sanitizeRoutines` with another limit on the number of routines (the list of «Rutinas anteriores» is not capped at 30). */
export function sanitizeRoutineList(raw: unknown, maxRoutines: number): Routine[] {
  if (!Array.isArray(raw)) return [];
  const out: Routine[] = [];
  const ids = new Set<string>();
  for (const r of raw) {
    if (out.length >= maxRoutines) break;
    if (!r || typeof r !== 'object') continue;
    const o = r as Record<string, unknown>;
    const id = typeof o.id === 'string' && o.id.length > 0 && o.id.length <= 64 && !ids.has(o.id) ? o.id : null;
    if (!id) continue;
    const name = typeof o.name === 'string' ? o.name.trim().slice(0, ROUTINE_LIMITS.nameChars).trim() : '';
    const items: RoutineItem[] = [];
    if (Array.isArray(o.items)) {
      for (const it of o.items) {
        if (items.length >= ROUTINE_LIMITS.items) break;
        const source = (it ?? {}) as Record<string, unknown>;
        // null in the file means «not set», the same as a missing field.
        const item = cleanItem({
          exercise: source.exercise as string,
          sets: source.sets as number,
          ...(source.reps !== null && source.reps !== undefined ? { reps: source.reps as number } : {}),
          ...(source.seconds !== null && source.seconds !== undefined ? { seconds: source.seconds as number } : {}),
        });
        if (!itemProblem(item)) items.push(item);
      }
    }
    if (!name || items.length === 0) continue;
    ids.add(id);
    out.push({ id, name, items, createdAt: time(o.createdAt), updatedAt: time(o.updatedAt) });
  }
  return out;
}

const draftOk = (draft: RoutineDraft) => draftProblem(draft) === null;

/** Adds a routine. Returns the same list when the draft is not valid, the id is taken or the list is full. */
export function addRoutine(list: readonly Routine[], draft: RoutineDraft, { id, now }: { id: string; now: number }): Routine[] {
  if (list.length >= ROUTINE_LIMITS.routines || list.some((r) => r.id === id) || !draftOk(draft)) return [...list];
  return [...list, { id, name: draft.name.trim(), items: draft.items.map(cleanItem), createdAt: now, updatedAt: now }];
}

/** Replaces the name and items of a routine; its creation time stays. Same list when it cannot be changed. */
export function updateRoutine(list: readonly Routine[], id: string, draft: RoutineDraft, now: number): Routine[] {
  if (!list.some((r) => r.id === id) || !draftOk(draft)) return [...list];
  return list.map((r) => (r.id === id ? { ...r, name: draft.name.trim(), items: draft.items.map(cleanItem), updatedAt: now } : r));
}

export function removeRoutine(list: readonly Routine[], id: string): Routine[] {
  return list.filter((r) => r.id !== id);
}

/**
 * A copy of a routine, placed right after it, named with the suffix («Piernas (copia)»). Same list when the id is
 * unknown, the list is full or the new name would be too long.
 */
export function duplicateRoutine(list: readonly Routine[], id: string, { newId, now, suffix }: { newId: string; now: number; suffix: string }): Routine[] {
  const index = list.findIndex((r) => r.id === id);
  if (index < 0 || list.length >= ROUTINE_LIMITS.routines || list.some((r) => r.id === newId)) return [...list];
  const source = list[index]!;
  const name = `${source.name} ${suffix}`.trim();
  if (name.length > ROUTINE_LIMITS.nameChars) return [...list];
  const copy: Routine = { id: newId, name, items: source.items.map(cleanItem), createdAt: now, updatedAt: now };
  return [...list.slice(0, index + 1), copy, ...list.slice(index + 1)];
}

/** Moves an item from one position to another; positions outside the list leave it as it is. */
export function moveItem<T>(items: readonly T[], from: number, to: number): T[] {
  const inRange = (i: number) => Number.isInteger(i) && i >= 0 && i < items.length;
  if (!inRange(from) || !inRange(to) || from === to) return [...items];
  const out = [...items];
  const [moved] = out.splice(from, 1);
  out.splice(to, 0, moved as T);
  return out;
}

/**
 * The sets logged during one run of a routine: those of this exercise (the same movement, merged ids counted as one)
 * created at or after the start of the run. Sets from before the run, or from another exercise, do not count.
 */
export function setsDoneInRun(sets: readonly { exercise: string; createdAt: number }[], exercise: string, since: number): number {
  const wanted = canonicalOwnId(exercise);
  return sets.filter((s) => s.createdAt >= since && canonicalOwnId(s.exercise) === wanted).length;
}
