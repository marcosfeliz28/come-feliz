import { kvGet, kvListByPrefix } from '../db/repo';
import { isAccountTransitioning } from './accountState';
import {
  LEGACY_ROUTINE_ADOPTIONS_KV,
  LEGACY_ROUTINES_KV,
  liveAdoptionEntries,
  newLegacyCopyId,
  pendingLegacyRoutines,
  planLegacyAdoption,
  planLegacyUndo,
  readLegacyRoutineList,
  readOtherProfileRoutines,
  routineFingerprint,
  sanitizeLegacyRoutineAdoptions,
  type LegacyRoutine,
  type LegacyRoutineAdoptions,
} from './legacyRoutines';
import { PERSONAL_ROUTINE_STORAGE_KEY_PREFIX } from './personalRoutineStorageScope';
import { mutatePersonalRoutines, PERSONAL_ROUTINE_OWNER_CHANGED, type PersonalRoutineOwnerSource, type PersonalRoutinePermit } from './personalRoutineStore';
import type { Routine } from './routines';

const KV_UPSERT = 'INSERT INTO kv (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value';

type Reader = {
  getFirstAsync<T>(sql: string, ...params: (string | number)[]): Promise<T | null>;
  getAllAsync<T>(sql: string, ...params: (string | number)[]): Promise<T[]>;
};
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

/** Every personal store on this phone, read in `tx` (key and parsed value). */
async function readStores(tx: Reader): Promise<{ key: string; value: unknown }[]> {
  const rows = await tx.getAllAsync<{ key: string; value: string }>(
    'SELECT key, value FROM kv WHERE substr(key, 1, ?) = ? ORDER BY key',
    PERSONAL_ROUTINE_STORAGE_KEY_PREFIX.length,
    PERSONAL_ROUTINE_STORAGE_KEY_PREFIX,
  );
  return rows.map((row) => ({ key: row.key, value: parse(row.value) }));
}

/** The old list followed by the routines of every other id's store (not `owner`'s). */
const allFromBefore = (legacyRaw: unknown, stores: readonly { key: string; value: unknown }[], owner: string | null): LegacyRoutine[] => [
  ...readLegacyRoutineList(legacyRaw),
  ...readOtherProfileRoutines(stores, PERSONAL_ROUTINE_STORAGE_KEY_PREFIX, owner),
];

/**
 * «Rutinas de antes en este teléfono» for `owner` (`personal` is the list the screen has open): the old list and the
 * routines other ids keep here, minus what `owner` already has or adopted. With no owner (no identity, or the
 * profile's list could not be opened: pass `[]`) everything is listed, read-only. Needs no permit; changes nothing.
 */
export async function readPendingLegacyRoutines(personal: readonly Routine[], owner: string | null): Promise<LegacyRoutine[]> {
  const legacy = allFromBefore(await kvGet<unknown>(LEGACY_ROUTINES_KV), await kvListByPrefix(PERSONAL_ROUTINE_STORAGE_KEY_PREFIX), owner);
  if (legacy.length === 0) return [];
  return pendingLegacyRoutines(legacy, personal, asRecord(await kvGet<unknown>(LEGACY_ROUTINE_ADOPTIONS_KV)), owner);
}

/**
 * «Añadirlas a mis rutinas», after the person confirmed they are theirs: copies the pending, adoptable routines from
 * before into the permit owner's own routines (new ids, as many as fit in 30, exact duplicates skipped) and records
 * the copies, in one transaction. Only routines whose fingerprint is in `confirmed` (what the confirmation showed) are
 * copied, so nothing the person did not see is added. Originals are never changed or deleted. The permit's owner and
 * identity epoch are checked inside the transaction (mutatePersonalRoutines), and an account change refuses.
 */
export async function adoptLegacyRoutines(
  ownerSource: PersonalRoutineOwnerSource,
  permit: PersonalRoutinePermit,
  { confirmed, now = Date.now(), newId = newLegacyCopyId }: {
    confirmed?: ReadonlySet<string>;
    now?: number;
    newId?: () => string;
  } = {},
): Promise<{ added: number; left: number }> {
  if (isAccountTransitioning()) throw new Error(PERSONAL_ROUTINE_OWNER_CHANGED);
  const owner = permit.ownerAppUserId;
  return mutatePersonalRoutines(ownerSource, permit, async (current, tx) => {
    if (isAccountTransitioning()) throw new Error(PERSONAL_ROUTINE_OWNER_CHANGED);
    const legacy = allFromBefore(await readKv(tx, LEGACY_ROUTINES_KV), await readStores(tx), owner);
    const record = asRecord(await readKv(tx, LEGACY_ROUTINE_ADOPTIONS_KV));
    const pending = pendingLegacyRoutines(legacy, current, record, owner)
      .filter((item) => !confirmed || confirmed.has(routineFingerprint(item.routine)));
    const plan = planLegacyAdoption(pending, current, { newId, now });
    if (plan.entries.length === 0) return { next: null, result: { added: 0, left: plan.left } };
    // This owner's entries whose copy was deleted leave the record (their routines are offered again).
    const live = new Set(liveAdoptionEntries(record, current, owner));
    record.batches = record.batches
      .map((b) => (b.owner === owner ? { ...b, entries: b.entries.filter((e) => live.has(e)) } : b))
      .filter((b) => b.entries.length > 0);
    record.batches.push({ owner, at: now, entries: plan.entries });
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
