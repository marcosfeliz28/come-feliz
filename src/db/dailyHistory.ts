import type { SQLiteDatabase } from 'expo-sqlite';

import { APP_USER_ID_RE, getAccountTransitionVersion, isAccountTransitioning } from '../lib/accountState';
import { addDays, isValidDateKey, todayKey } from '../lib/dates';
import { GOAL_HISTORY_KV, goalsOn, sanitizeGoalHistory } from '../lib/goalHistory';
import { withPlanMacros, type PreviewPlan } from '../lib/personalizedMacros';
import type { Goals, LogEntry } from '../lib/types';
import { sanitizeGoals, sanitizeWorkoutSetAdoptions, WORKOUT_SET_ADOPTIONS_KV } from '../lib/validate';
import { getWorkoutJournalOwner } from '../lib/workoutJournalOwner';
import { getDb, runInTransaction, withWriteLock } from './index';
import type { EntryRef } from './planRepo';
import { getEntriesForDate, kvGet, listWorkoutSetsForDate, type WorkoutSet } from './repo';

export type DailyHistory = {
  date: string;
  entries: LogEntry[];
  waterMl: number | null;
  weightKg: number | null;
  complete: boolean | null;
  workoutSets: WorkoutSet[];
  goals: Goals | null;
  hasRecord: boolean;
};

function checkVersion(version: number) {
  if (isAccountTransitioning() || getAccountTransitionVersion() !== version) throw new Error('daily_history_transition');
}

async function verifyOwner(expectedOwner: string) {
  const version = getAccountTransitionVersion();
  checkVersion(version);
  if (!APP_USER_ID_RE.test(expectedOwner) || await getWorkoutJournalOwner() !== expectedOwner) {
    throw new Error('daily_history_owner');
  }
  checkVersion(version);
  return version;
}

/** One local view, serialized with restore and edits. A goal by itself is not a log. */
export async function readDailyHistory(date: string, expectedOwner: string, plan?: PreviewPlan): Promise<DailyHistory> {
  if (!isValidDateKey(date)) throw new Error('daily_history_date');
  const version = await verifyOwner(expectedOwner);
  return withWriteLock(async () => {
    checkVersion(version);
    const db = await getDb();
    const [entries, workoutSets, values, rawGoals, rawHistory] = await Promise.all([
      getEntriesForDate(date),
      listWorkoutSetsForDate(date),
      db.getFirstAsync<{ ml: number | null; kg: number | null; complete: number | null }>(
        `SELECT (SELECT ml FROM water WHERE date = ?) AS ml,
                (SELECT kg FROM weights WHERE date = ?) AS kg,
                (SELECT complete FROM day_status WHERE date = ?) AS complete`, date, date, date,
      ),
      kvGet<unknown>('goals'),
      kvGet<unknown>(GOAL_HISTORY_KV),
    ]);
    checkVersion(version);
    if (workoutSets.some((set) => set.ownerAppUserId !== expectedOwner)) throw new Error('daily_history_owner');
    const history = sanitizeGoalHistory(rawHistory, sanitizeGoals);
    const current = sanitizeGoals(rawGoals) ?? history[0]?.goals;
    const waterMl = values?.ml ?? null;
    const weightKg = values?.kg ?? null;
    const complete = values?.complete == null ? null : values.complete === 1;
    const personal = current ? goalsOn(history, date, current) : null;
    return {
      date, entries, workoutSets, waterMl, weightKg, complete,
      goals: personal && plan ? withPlanMacros(personal, plan, date) : personal,
      hasRecord: entries.length > 0 || workoutSets.length > 0 || waterMl !== null || weightKg !== null || complete !== null,
    };
  });
}

function parse(value: string | undefined): unknown {
  try { return value ? JSON.parse(value) : null; } catch { return null; }
}

async function readSetting(tx: SQLiteDatabase, key: string) {
  return parse((await tx.getFirstAsync<{ value: string }>('SELECT value FROM kv WHERE key = ?', key))?.value);
}

/** Keep the last goal before the boundary, even if the next change is much later. */
async function trimGoals(tx: SQLiteDatabase, cutoff: string) {
  const history = sanitizeGoalHistory(await readSetting(tx, GOAL_HISTORY_KV), sanitizeGoals);
  let anchor = 0;
  while (anchor + 1 < history.length && history[anchor + 1]!.from < cutoff) anchor++;
  if (anchor > 0) {
    await tx.runAsync('UPDATE kv SET value = ? WHERE key = ?', JSON.stringify(history.slice(anchor)), GOAL_HISTORY_KV);
  }
}

/** Drop only the diary links. Keep completion, event IDs, the sync queue and surviving undo links. */
async function trimMarks(tx: SQLiteDatabase, cutoff: string) {
  const marks = await tx.getAllAsync<{ service_id: string; target: string; entries: string }>(
    'SELECT service_id, target, entries FROM plan_marks WHERE entries IS NOT NULL',
  );
  if (!marks.length) return;
  const removed = new Set((await tx.getAllAsync<{ id: number }>('SELECT id FROM entries WHERE date < ?', cutoff)).map(r => r.id));
  if (!removed.size) return;
  for (const mark of marks) {
    const refs = parse(mark.entries);
    if (!Array.isArray(refs)) continue;
    const kept = refs.filter((ref: EntryRef) => !removed.has(ref?.id));
    if (kept.length !== refs.length) {
      await tx.runAsync('UPDATE plan_marks SET entries = ? WHERE service_id = ? AND target = ?',
        kept.length ? JSON.stringify(kept) : null, mark.service_id, mark.target);
    }
  }
}

/** Undo of an adoption must still work for the surviving part of a batch. */
async function removeSets(tx: SQLiteDatabase, filter: 'date < ?' | 'owner_app_user_id = ?', value: string) {
  const adoptions = sanitizeWorkoutSetAdoptions(await readSetting(tx, WORKOUT_SET_ADOPTIONS_KV));
  if (adoptions?.batches.length) {
    const removed = new Set((await tx.getAllAsync<{ id: number }>(`SELECT id FROM workout_sets WHERE ${filter}`, value)).map(r => r.id));
    if (removed.size) {
      for (const batch of adoptions.batches) {
        batch.ids = batch.ids.filter(id => !removed.has(id));
        if (batch.previous) for (const id of Object.keys(batch.previous)) if (removed.has(Number(id))) delete batch.previous[id];
      }
      adoptions.batches = adoptions.batches.filter(batch => batch.ids.length);
      if (adoptions.batches.length) {
        await tx.runAsync('UPDATE kv SET value = ? WHERE key = ?', JSON.stringify(adoptions), WORKOUT_SET_ADOPTIONS_KV);
      } else {
        await tx.runAsync('DELETE FROM kv WHERE key = ?', WORKOUT_SET_ADOPTIONS_KV);
      }
    }
  }
  await tx.runAsync(`DELETE FROM workout_sets WHERE ${filter}`, value);
}

const DEVICE_DIARY = ['entries', 'water', 'weights', 'day_status'] as const;

/** Device-wide expiry, independent of sign-in: the newest saved day (today at most) plus the 364 calendar dates before it. */
export async function trimDailyHistory(today = todayKey()): Promise<void> {
  if (!isValidDateKey(today)) throw new Error('daily_history_date');
  await runInTransaction(async tx => {
    // Marcos (18-dic): never delete more than a year before the newest saved day. A phone clock set in the future cannot
    // wipe the diary; with a right clock the newest day is today or earlier and only older days go.
    const newest = await tx.getFirstAsync<{ d: string | null }>(
      `SELECT MAX(d) AS d FROM (SELECT MAX(date) AS d FROM entries UNION ALL SELECT MAX(date) FROM water
        UNION ALL SELECT MAX(date) FROM weights UNION ALL SELECT MAX(date) FROM day_status UNION ALL SELECT MAX(date) FROM workout_sets)`);
    const latest = newest?.d && isValidDateKey(newest.d) && newest.d < today ? newest.d : today;
    const cutoff = addDays(latest, -364);
    await trimGoals(tx, cutoff);
    await trimMarks(tx, cutoff);
    for (const table of DEVICE_DIARY) await tx.runAsync(`DELETE FROM ${table} WHERE date < ?`, cutoff);
    await removeSets(tx, 'date < ?', cutoff);
  });
}

/** Explicit erase after confirmation. Only workout sets have an owner in the device schema. */
export async function clearDailyHistory(expectedOwner: string): Promise<void> {
  const version = await verifyOwner(expectedOwner);
  await runInTransaction(async tx => {
    checkVersion(version);
    await tx.runAsync('UPDATE plan_marks SET entries = NULL WHERE entries IS NOT NULL');
    for (const table of DEVICE_DIARY) await tx.runAsync(`DELETE FROM ${table}`);
    await tx.runAsync('DELETE FROM kv WHERE key = ?', GOAL_HISTORY_KV);
    await removeSets(tx, 'owner_app_user_id = ?', expectedOwner);
    checkVersion(version);
  });
}
