import type { PlanContent, RoutineExercise } from './planContent';
import { canonicalOwnId } from './ownExercises';
import { ROUTINE_LIMITS, draftProblem, type Routine, type RoutineDraft, type RoutineItem } from './routines';

/*
 * «Agregar a Mis rutinas» in «Mi plan» (audit point 52): each day of the plan with exercises from the app's library
 * becomes an editable routine of the person's own («Mis rutinas»). The plan itself is never changed: it stays in
 * «Mi plan» as Marcos sent it. A routine of «Mis rutinas» has no field for where it came from (the store refuses
 * one: personalRoutineStore.ts), so the origin is in its name and in a separate record of what was added
 * (planRoutineImportKey). Exercises Marcos wrote as free text (no library id) cannot be a routine item: they are
 * counted and stay only in «Mi plan». The routine editor allows each exercise once per routine (routine-edit.tsx), so a
 * repeat on the same day keeps its first line and the rest are counted too. Pure.
 */

/** The kv row remembering which version of a plan was added to «Mis rutinas» for this owner (its updatedAt). */
export function planRoutineImportKey(ownerAppUserId: string, planId: string): string {
  return `planRoutineImport:v1:${ownerAppUserId}:${planId}`;
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
const SECONDS = /^\s*(\d{1,4})\s*(?:s|seg|segs|segundos?|sec|secs|seconds?|")\s*$/i;
const MINUTES = /^\s*(\d{1,3})\s*(?:min|mins|minutos?|minutes?|')\s*$/i;

/** «4» → 4 sets (1–10); anything without a number → 3, the app's usual default. */
export function setsFrom(text: string): number {
  const m = /\d{1,3}/.exec(text);
  return m ? clamp(Number(m[0]), ROUTINE_LIMITS.sets.min, ROUTINE_LIMITS.sets.max) : 3;
}

/** «12» or «10-12» → reps (the first number); «30 s» or «1 min» → seconds; «-» or «al fallo» → neither. */
export function repsFrom(text: string): Pick<RoutineItem, 'reps' | 'seconds'> {
  const sec = SECONDS.exec(text);
  if (sec) return { seconds: clamp(Number(sec[1]), ROUTINE_LIMITS.seconds.min, ROUTINE_LIMITS.seconds.max) };
  const min = MINUTES.exec(text);
  if (min) return { seconds: clamp(Number(min[1]) * 60, ROUTINE_LIMITS.seconds.min, ROUTINE_LIMITS.seconds.max) };
  const m = /\d{1,4}/.exec(text);
  return m ? { reps: clamp(Number(m[0]), ROUTINE_LIMITS.reps.min, ROUTINE_LIMITS.reps.max) } : {};
}

function itemFrom(e: RoutineExercise): RoutineItem | null {
  if (!e.exercise) return null;
  return { exercise: e.exercise, sets: setsFrom(e.sets), ...repsFrom(e.reps) };
}

/**
 * «Plan de 4 semanas · Día 1», cut to the routine name limit. A later version of the plan (point 48) says which one,
 * «Plan de 4 semanas · v2 · Día 1», so its routines don't look like copies of the first ones.
 */
export function routineName(planTitle: string, dayLabel: string, version?: number): string {
  const tag = version && version > 1 ? ` · v${version}` : '';
  const full = `${planTitle.trim()}${tag} · ${dayLabel.trim()}`;
  return full.length <= ROUTINE_LIMITS.nameChars ? full : `${full.slice(0, ROUTINE_LIMITS.nameChars - 1).trimEnd()}…`;
}

/** The plan's days as routine drafts, and how many exercises stay only in «Mi plan» (no library id, repeated, or past 20). */
export function planToRoutineDrafts(plan: PlanContent): { drafts: RoutineDraft[]; skipped: number } {
  const drafts: RoutineDraft[] = [];
  let skipped = 0;
  for (const day of plan.days) {
    const items: RoutineItem[] = [];
    const seen = new Set<string>();
    for (const e of day.exercises ?? []) {
      const item = itemFrom(e);
      const key = item ? canonicalOwnId(item.exercise) : '';
      if (!item || seen.has(key) || items.length >= ROUTINE_LIMITS.items) skipped++;
      else {
        seen.add(key);
        items.push(item);
      }
    }
    if (items.length === 0) continue;
    const draft = { name: routineName(plan.title, day.label, plan.v === 2 ? plan.version : undefined), items };
    if (draftProblem(draft) === null) drafts.push(draft);
    else skipped += items.length;
  }
  return { drafts, skipped };
}

export type PlanImportResult = { next: Routine[]; added: number; noRoom: number };

/**
 * Adds the drafts to the person's routines as new routines (never replacing one), as many as fit under the limit of
 * 30; `noRoom` counts the days left out. `newId` gives each routine its id.
 */
export function addPlanRoutines(current: readonly Routine[], drafts: readonly RoutineDraft[], newId: () => string, now: number): PlanImportResult {
  const room = Math.max(0, ROUTINE_LIMITS.routines - current.length);
  const fit = drafts.slice(0, room);
  const next = [...current, ...fit.map((d) => ({ id: newId(), name: d.name, items: d.items.map((i) => ({ ...i })), createdAt: now, updatedAt: now }))];
  return { next, added: fit.length, noRoom: drafts.length - fit.length };
}
