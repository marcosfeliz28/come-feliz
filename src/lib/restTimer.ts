import { kvDelete, kvGet, kvSet } from '../db/repo';

/*
 * L2-05: the routine being done and its rest between sets survive closing the app. The rest is kept as the moment it ends
 * (not as seconds left), with the exercise the person is on and the sets saved in this run, so reopening shows the same
 * exercise, the same «series registradas» and the same end of the rest. While a
 * rest is ahead, the reminder planning (src/lib/notifications.ts) adds one local notice at its end, with the same
 * permission and quiet hours as the other reminders; it is never asked for from here. «Saltar», the next or previous
 * exercise and «Terminar» remove the rest, and the next planning cancels its notice.
 *
 * This phone only (kv, DEVICE_ONLY_KV in backups), one run at a time, for one profile owner; a run left more than
 * RUN_MAX_AGE_MS ago is forgotten.
 */

export const ROUTINE_RUN_KV = 'routineRun';
/** The notice's `data.type`, so the app can recognise it (src/lib/notifications.ts). */
export const REST_NOTICE_TYPE = 'restEnd';
export const RUN_MAX_AGE_MS = 12 * 3_600_000;
/** The longest rest kept (60 s, plus «+15 s» taps). Anything longer is not a rest between sets. */
export const REST_MAX_MS = 30 * 60_000;

/** A set saved in this run: its row id, the exercise (step) it belongs to and its day, so the counter and the summary come back too. */
export type RunSet = { id: number; step: number; date: string };
export type RoutineRun = { owner: string | null; routineId: string; index: number; restUntil: number | null; at: number; sets: RunSet[] };
const MAX_RUN_SETS = 1000; // the same as the diary's limit per exercise and day (MAX_SETS_PER_DAY), so a reopened run keeps all of them
const runSet = (v: unknown): RunSet | null => {
  if (!v || typeof v !== 'object') return null;
  const r = v as Record<string, unknown>;
  if (typeof r.id !== 'number' || !Number.isInteger(r.id) || r.id <= 0) return null;
  if (typeof r.step !== 'number' || !Number.isInteger(r.step) || r.step < 0 || r.step > 500) return null;
  if (typeof r.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(r.date)) return null;
  return { id: r.id, step: r.step, date: r.date };
};
type Stored = RoutineRun & { v: 1 };

/** A stored run, or null when it is malformed or too old. A rest already over (or absurd) is dropped, the run kept. */
export function sanitizeRoutineRun(raw: unknown, now: number): RoutineRun | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Partial<Stored>;
  if (r.v !== 1 || typeof r.routineId !== 'string' || !r.routineId) return null;
  if (!(r.owner === null || typeof r.owner === 'string')) return null;
  if (typeof r.index !== 'number' || !Number.isInteger(r.index) || r.index < 0 || r.index > 500) return null;
  if (typeof r.at !== 'number' || !Number.isFinite(r.at) || r.at > now + 60_000 || now - r.at > RUN_MAX_AGE_MS) return null;
  const until = typeof r.restUntil === 'number' && Number.isFinite(r.restUntil) && r.restUntil > now && r.restUntil - now <= REST_MAX_MS ? r.restUntil : null;
  const sets = (Array.isArray(r.sets) ? r.sets : []).map(runSet).filter((x): x is RunSet => x !== null).slice(0, MAX_RUN_SETS);
  return { owner: r.owner, routineId: r.routineId, index: r.index, restUntil: until, at: r.at, sets };
}

/** The run of this owner and routine, or null. Never throws. */
export async function loadRoutineRun(owner: string | null, routineId: string, now: number): Promise<RoutineRun | null> {
  try {
    const run = sanitizeRoutineRun(await kvGet<unknown>(ROUTINE_RUN_KV), now);
    return run && run.owner === owner && run.routineId === routineId ? run : null;
  } catch {
    return null;
  }
}

/** Keeps where the run is. Never throws (the run itself never depends on it). */
export async function saveRoutineRun(run: RoutineRun): Promise<void> {
  try {
    await kvSet(ROUTINE_RUN_KV, { v: 1, ...run } satisfies Stored);
  } catch {
    // Only the reopening convenience is lost.
  }
}

/** The run ended (or was left): nothing to reopen, no notice to plan. Never throws. */
export async function clearRoutineRun(): Promise<void> {
  try {
    await kvDelete(ROUTINE_RUN_KV);
  } catch {
    // A stale run is dropped by its age anyway.
  }
}

/** For the reminder planning: when the rest kept on this phone ends, if that is still ahead. */
export async function restEndAt(now: number): Promise<number | null> {
  return sanitizeRoutineRun(await kvGet<unknown>(ROUTINE_RUN_KV), now)?.restUntil ?? null;
}

/**
 * Whether the routine screen is showing the rest clock right now. Then the clock itself vibrates and tells the screen reader
 * at zero, so the notice is not shown on top (src/lib/notifications.ts, the notification handler).
 */
let clockShowing = false;
export const setRestClockShowing = (showing: boolean) => {
  clockShowing = showing;
};
export const restClockShowing = () => clockShowing;
