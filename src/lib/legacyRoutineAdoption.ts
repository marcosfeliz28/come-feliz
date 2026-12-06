import { kvGet } from '../db/repo';
import { canAdoptPreProfileData } from './legacyWorkoutSets';
import {
  LEGACY_ROUTINE_ADOPTIONS_KV,
  LEGACY_ROUTINES_KV,
  newLegacyCopyId,
  pendingLegacyRoutines,
  planLegacyAdoption,
  planLegacyUndo,
  readLegacyRoutineList,
  sanitizeLegacyRoutineAdoptions,
  type LegacyRoutine,
  type LegacyRoutineAdoptions,
} from './legacyRoutines';
import { mutatePersonalRoutines, type PersonalRoutineOwnerSource, type PersonalRoutinePermit } from './personalRoutineStore';
import type { Routine } from './routines';

export const LEGACY_ROUTINE_ADOPTION_REFUSED = 'legacy_routine_adoption_refused';

const KV_UPSERT = 'INSERT INTO kv (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value';

type Reader = { getFirstAsync<T>(sql: string, ...params: (string | number)[]): Promise<T | null> };
type Writer = Reader & { runAsync(sql: string, ...params: (string | number)[]): Promise<unknown> };

const parse = (value: string | undefined): unknown => {
  if (value === undefined) return null;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
};

async function readKv(tx: Reader, key: string): Promise<unknown> {
  return parse((await tx.getFirstAsync<{ value: string }>('SELECT value FROM kv WHERE key = ?', key))?.value);
}

const asRecord = (raw: unknown): LegacyRoutineAdoptions => sanitizeLegacyRoutineAdoptions(raw) ?? { batches: [] };

async function writeRecord(tx: Writer, record: LegacyRoutineAdoptions): Promise<void> {
  if (record.batches.length === 0) await tx.runAsync('DELETE FROM kv WHERE key = ?', LEGACY_ROUTINE_ADOPTIONS_KV);
  else await tx.runAsync(KV_UPSERT, LEGACY_ROUTINE_ADOPTIONS_KV, JSON.stringify(record));
}

/** The old routines still to offer to this profile (`personal` is the list the screen has open). Read-only. */
export async function readPendingLegacyRoutines(personal: readonly Routine[]): Promise<LegacyRoutine[]> {
  const legacy = readLegacyRoutineList(await kvGet<unknown>(LEGACY_ROUTINES_KV));
  if (legacy.length === 0) return [];
  return pendingLegacyRoutines(legacy, personal, asRecord(await kvGet<unknown>(LEGACY_ROUTINE_ADOPTIONS_KV)));
}

/**
 * «Añadirlas a mis rutinas»: copies the pending, adoptable old routines into the permit owner's own routines (new ids,
 * as many as fit in 30, exact duplicates skipped) and records the copies, in one transaction. The kv `routines` is not
 * changed. The multi-profile guard is checked right before the write; when it refuses, nothing changes.
 */
export async function adoptLegacyRoutines(
  ownerSource: PersonalRoutineOwnerSource,
  permit: PersonalRoutinePermit,
  { guard = canAdoptPreProfileData, now = Date.now(), newId = newLegacyCopyId }: {
    guard?: (owner: string) => Promise<boolean>;
    now?: number;
    newId?: () => string;
  } = {},
): Promise<{ added: number; left: number }> {
  if (!(await guard(permit.ownerAppUserId))) throw new Error(LEGACY_ROUTINE_ADOPTION_REFUSED);
  return mutatePersonalRoutines(ownerSource, permit, async (current, tx) => {
    const legacy = readLegacyRoutineList(await readKv(tx, LEGACY_ROUTINES_KV));
    const record = asRecord(await readKv(tx, LEGACY_ROUTINE_ADOPTIONS_KV));
    const plan = planLegacyAdoption(pendingLegacyRoutines(legacy, current, record), current, { newId, now });
    if (plan.entries.length === 0) return { next: null, result: { added: 0, left: plan.left } };
    record.batches.push({ owner: permit.ownerAppUserId, at: now, entries: plan.entries });
    // At most 100 batches are kept; the oldest record goes first (its copies simply stay as the person's routines).
    while (record.batches.length > 100) record.batches.shift();
    await writeRecord(tx, record);
    return { next: plan.next, result: { added: plan.entries.length, left: plan.left } };
  });
}

/**
 * «Deshacer»: the latest adoption of the permit owner is undone. Only the copies that are still exactly as made are
 * removed; the ones the person changed stay. Returns how many were removed and kept.
 */
export async function undoLegacyRoutineAdoption(
  ownerSource: PersonalRoutineOwnerSource,
  permit: PersonalRoutinePermit,
): Promise<{ removed: number; kept: number }> {
  return mutatePersonalRoutines(ownerSource, permit, async (current, tx) => {
    const record = asRecord(await readKv(tx, LEGACY_ROUTINE_ADOPTIONS_KV));
    let index = -1;
    for (let i = record.batches.length - 1; i >= 0; i--) {
      if (record.batches[i].owner === permit.ownerAppUserId) { index = i; break; }
    }
    if (index < 0) return { next: null, result: { removed: 0, kept: 0 } };
    const plan = planLegacyUndo(current, record.batches[index]);
    if (plan.kept.length > 0) record.batches[index] = { ...record.batches[index], entries: plan.kept };
    else record.batches.splice(index, 1);
    await writeRecord(tx, record);
    return { next: plan.removed > 0 ? plan.next : null, result: { removed: plan.removed, kept: plan.kept.length } };
  });
}
