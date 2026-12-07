/*
 * A plan Marcos sends to one client from his desktop program (docs/CENTRAL_COACH.md, batch C6): a diet or a routine,
 * written by him. It travels end-to-end encrypted (cf-box-v1) as this JSON; the app and the program both check it
 * with parsePlanContent, so a broken or oversized plan is never shown. Plain text only: nothing is rendered as HTML.
 */

export const PLAN_KINDS = ['diet', 'routine'] as const;
export type PlanKind = (typeof PLAN_KINDS)[number];

export type DietItem = { food: string; amount: string };
export type DietMeal = { name: string; items: DietItem[]; note?: string };
/** `exercise`: id in the app's own library (src/lib/ownExercises.ts), when Marcos picked one: «Anotar series» opens it. */
export type RoutineExercise = { name: string; sets: string; reps: string; rest?: string; note?: string; exercise?: string };
export type PlanDay = { label: string; meals?: DietMeal[]; exercises?: RoutineExercise[]; note?: string };

/**
 * v:1 — a diet OR a routine (kind). v:2 (phase C, docs/FASE_C_PLAN_PERSONALIZADO.md) — one plan whose days carry
 * meals AND exercises (kind 'full'), with its length in weeks. The app reads both; the program keeps writing v:1 to
 * clients that may still have an older app.
 */
export type PlanContent =
  | { v: 1; kind: PlanKind; title: string; notes?: string; days: PlanDay[] }
  | {
      v: 2;
      kind: 'full';
      title: string;
      notes?: string;
      weeks?: number;
      /**
       * Point 48 (new versions after delivery): which version this is (2, 3…; missing on the plan as first delivered)
       * and Marcos's short note «Qué cambió». Both travel inside the sealed box; an older app ignores them.
       */
      version?: number;
      changes?: string;
      days: PlanDay[];
    };

export const PLAN_LIMITS = { title: 80, text: 120, note: 1000, notes: 3000, changes: 500, days: 31, meals: 8, items: 20, exercises: 20, versions: 30 } as const;

const fail = (why: string): never => {
  throw new Error(`bad_plan:${why}`);
};

function str(v: unknown, max: number, field: string, optional = false): string | undefined {
  if (v === undefined || v === null || v === '') {
    if (optional) return undefined;
    fail(field);
  }
  if (typeof v !== 'string') return fail(field);
  const s = v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
  if (s === '') return optional ? undefined : fail(field);
  if ([...s].length > max) fail(field);
  return s;
}

function list(v: unknown, max: number, field: string): unknown[] {
  if (!Array.isArray(v) || v.length > max) fail(field);
  return v as unknown[];
}

const rec = (v: unknown, field: string): Record<string, unknown> => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : fail(field));

const EXERCISE_ID = /^[a-z0-9][a-z0-9_-]{1,59}$/;

function parseMeals(v: unknown, i: number): DietMeal[] {
  return list(v, PLAN_LIMITS.meals, `day${i}.meals`).map((m, j) => {
    const meal = rec(m, `meal${j}`);
    const note = str(meal.note, PLAN_LIMITS.note, `meal${j}.note`, true);
    return {
      name: str(meal.name, PLAN_LIMITS.text, `meal${j}.name`)!,
      items: list(meal.items, PLAN_LIMITS.items, `meal${j}.items`).map((it, k) => {
        const item = rec(it, `item${k}`);
        return { food: str(item.food, PLAN_LIMITS.text, `item${k}.food`)!, amount: str(item.amount, PLAN_LIMITS.text, `item${k}.amount`, true) ?? '' };
      }),
      ...(note ? { note } : {}),
    };
  });
}

function parseExercises(v: unknown, i: number, withIds: boolean): RoutineExercise[] {
  return list(v, PLAN_LIMITS.exercises, `day${i}.exercises`).map((e, j) => {
    const ex = rec(e, `exercise${j}`);
    const rest = str(ex.rest, PLAN_LIMITS.text, `exercise${j}.rest`, true);
    const exNote = str(ex.note, PLAN_LIMITS.note, `exercise${j}.note`, true);
    let id: string | undefined;
    if (withIds && ex.exercise !== undefined) {
      if (typeof ex.exercise !== 'string' || !EXERCISE_ID.test(ex.exercise)) fail(`exercise${j}.id`);
      id = ex.exercise as string;
    }
    return {
      name: str(ex.name, PLAN_LIMITS.text, `exercise${j}.name`)!,
      sets: str(ex.sets, 20, `exercise${j}.sets`)!,
      reps: str(ex.reps, 40, `exercise${j}.reps`)!,
      ...(rest ? { rest } : {}),
      ...(exNote ? { note: exNote } : {}),
      ...(id ? { exercise: id } : {}),
    };
  });
}

/** The plan, cleaned and within limits, or an error saying which part is wrong. */
export function parsePlanContent(raw: unknown): PlanContent {
  const p = rec(raw, 'plan');
  if (p.v !== 1 && p.v !== 2) fail('version');
  const v2 = p.v === 2;
  const kind = p.kind;
  if (v2 ? kind !== 'full' : kind !== 'diet' && kind !== 'routine') return fail('kind');
  const days = list(p.days, PLAN_LIMITS.days, 'days').map((d, i): PlanDay => {
    const day = rec(d, `day${i}`);
    const label = str(day.label, PLAN_LIMITS.text, `day${i}.label`)!;
    const note = str(day.note, PLAN_LIMITS.note, `day${i}.note`, true);
    if (!v2) {
      return kind === 'diet' ? { label, meals: parseMeals(day.meals, i), ...(note ? { note } : {}) } : { label, exercises: parseExercises(day.exercises, i, false), ...(note ? { note } : {}) };
    }
    // v:2: meals, exercises or both; a day with neither (and no note) says nothing.
    const meals = day.meals === undefined ? [] : parseMeals(day.meals, i);
    const exercises = day.exercises === undefined ? [] : parseExercises(day.exercises, i, true);
    if (!meals.length && !exercises.length && !note) fail(`day${i}.empty`);
    return { label, ...(meals.length ? { meals } : {}), ...(exercises.length ? { exercises } : {}), ...(note ? { note } : {}) };
  });
  if (days.length === 0) fail('days');
  const notes = str(p.notes, PLAN_LIMITS.notes, 'notes', true);
  const title = str(p.title, PLAN_LIMITS.title, 'title')!;
  if (v2) {
    let weeks: number | undefined;
    if (p.weeks !== undefined) {
      if (!Number.isInteger(p.weeks) || (p.weeks as number) < 1 || (p.weeks as number) > 16) fail('weeks');
      weeks = p.weeks as number;
    }
    let version: number | undefined;
    if (p.version !== undefined) {
      if (!Number.isInteger(p.version) || (p.version as number) < 1 || (p.version as number) > PLAN_LIMITS.versions) fail('planVersion');
      version = p.version as number;
    }
    const changes = str(p.changes, PLAN_LIMITS.changes, 'changes', true);
    return { v: 2, kind: 'full', title, ...(notes ? { notes } : {}), ...(weeks ? { weeks } : {}), ...(version ? { version } : {}), ...(changes ? { changes } : {}), days };
  }
  return { v: 1, kind: kind as PlanKind, title, ...(notes ? { notes } : {}), days };
}

/**
 * The simple text Marcos writes in his program, one line per food: «Mangú — 1 taza» (or «Mangú: 1 taza», or just
 * «Mangú»). Empty lines are skipped.
 */
export function parseFoodLines(text: string): DietItem[] {
  return text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const m = /^(.*?)\s*(?:—|–|-|:)\s+(.+)$/.exec(l);
      return m ? { food: m[1]!.trim(), amount: m[2]!.trim() } : { food: l, amount: '' };
    });
}

/** One exercise per line: «Sentadilla 4x12 descanso 60 s» → name, sets, reps and rest. */
export function parseExerciseLine(line: string): RoutineExercise | null {
  const l = line.trim();
  if (!l) return null;
  const m = /^(.*?)\s+(\d{1,2})\s*[x×]\s*([\w\-–/ ]+?)(?:\s+(?:descanso|rest)\s+(.+))?$/i.exec(l);
  if (!m) return { name: l, sets: '-', reps: '-' };
  return { name: m[1]!.trim(), sets: m[2]!, reps: m[3]!.trim(), ...(m[4] ? { rest: m[4].trim() } : {}) };
}
