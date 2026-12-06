import { ROUTINE_LIMITS, sanitizeRoutineList, type Routine } from './routines';

/*
 * «Rutinas de antes en este teléfono»: the routines of the historical kv `routines` (saved before profiles existed, or
 * brought in by a device backup) and the routines that any other id of this phone keeps in its own store
 * (`personalRoutines:v1:<id>`: another account, an earlier identity after a reinstall or a relink). They are shown
 * apart and read-only in «Mis rutinas», and are only copied into the active profile's routines when the person holding
 * the phone says they are theirs («Añadirlas a mis rutinas»). Nothing is deleted: neither the kv `routines` nor any
 * other store. Pure: src/lib/legacyRoutineAdoption.ts reads and writes.
 */

/** The historical key of «Mis rutinas» (before profiles). Read and merged, never deleted. */
export const LEGACY_ROUTINES_KV = 'routines';

/**
 * Which old routines this phone copied into which profile, and the exact copies made, so «Deshacer» removes only copies
 * that are still unchanged. Device-local like `workoutSetAdoptions`: it names copies in this phone's personal stores, so
 * it is neither exported nor imported by a device backup, and a restore leaves it as it is (src/lib/backup.ts).
 */
export const LEGACY_ROUTINE_ADOPTIONS_KV = 'legacyRoutineAdoptions';

/**
 * The old list is not capped at 30 (a backup may add to it), only bounded so a file cannot grow it without end. A
 * restore never drops an entry to make room: what is there stays, nothing more is added, and the person is told how
 * many routines could not be kept (src/app/(tabs)/settings.tsx).
 */
export const LEGACY_ROUTINES_MAX = 300;

export type LegacyRoutineAdoptionEntry = { fingerprint: string; copy: Routine };
export type LegacyRoutineAdoptionBatch = { owner: string; at: number; entries: LegacyRoutineAdoptionEntry[] };
export type LegacyRoutineAdoptions = { batches: LegacyRoutineAdoptionBatch[] };

/**
 * A routine from before as shown: `adoptable` is false when it carries plan/gift provenance (then it stays read-only).
 * `from` is null for the old list, or the id whose store holds it.
 */
export type LegacyRoutine = { key: string; routine: Routine; adoptable: boolean; from?: string | null };

const APP_USER_ID = /^cf_[A-Za-z0-9_-]{43}$/;
const MAX_BATCHES = 100;
const PROVENANCE_KEYS = ['origin', 'source', 'grantId', 'serviceId', 'planId', 'delivery'];

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

/** What makes two routines the same: the trimmed name and the ordered items (ids and times do not count). */
export function routineFingerprint(r: Pick<Routine, 'name' | 'items'>): string {
  return JSON.stringify([r.name.trim(), r.items.map((i) => [i.exercise, i.sets, i.reps ?? null, i.seconds ?? null])]);
}

export const hasRoutineProvenance = (raw: unknown): boolean => isObj(raw) && PROVENANCE_KEYS.some((key) => key in raw);

/** One routine read through the app's sanitizer, or null when it is not a valid routine. */
const sanitizeOne = (raw: unknown): Routine | null => sanitizeRoutineList([raw], 1)[0] ?? null;

/**
 * The old routines as stored, each valid one with its position; nothing is dropped for a repeated id, and a list longer
 * than LEGACY_ROUTINES_MAX (written by an older version) is shown whole.
 */
export function readLegacyRoutineList(raw: unknown): LegacyRoutine[] {
  if (!Array.isArray(raw)) return [];
  const out: LegacyRoutine[] = [];
  raw.forEach((candidate, index) => {
    const routine = sanitizeOne(candidate);
    if (routine) out.push({ key: `${index}:${routine.id}`, routine, adoptable: !hasRoutineProvenance(candidate), from: null });
  });
  return out;
}

/**
 * The routines other ids keep on this phone: every personal store (`rows`: key and parsed value, keys starting with
 * `prefix`) whose id is not `owner` (with no owner, every store). Each valid routine is read on its own (one invalid
 * routine does not hide the rest); plan/gift provenance makes it read-only, never hidden.
 */
export function readOtherProfileRoutines(
  rows: readonly { key: string; value: unknown }[],
  prefix: string,
  owner: string | null,
): LegacyRoutine[] {
  const out: LegacyRoutine[] = [];
  for (const row of rows) {
    if (!row.key.startsWith(prefix)) continue;
    const id = row.key.slice(prefix.length);
    if (owner !== null && id === owner) continue;
    if (!isObj(row.value) || !Array.isArray(row.value.routines)) continue;
    row.value.routines.forEach((candidate, index) => {
      const routine = sanitizeOne(candidate);
      if (routine) out.push({ key: `${id}:${index}:${routine.id}`, routine, adoptable: !hasRoutineProvenance(candidate), from: id });
    });
  }
  return out;
}

/** The adoption record, or null when malformed (then it is ignored, never half-trusted). */
export function sanitizeLegacyRoutineAdoptions(v: unknown): LegacyRoutineAdoptions | null {
  if (!isObj(v) || !Array.isArray(v.batches) || v.batches.length > MAX_BATCHES) return null;
  const batches: LegacyRoutineAdoptionBatch[] = [];
  for (const b of v.batches) {
    if (!isObj(b) || typeof b.owner !== 'string' || !APP_USER_ID.test(b.owner) || !Number.isSafeInteger(b.at)) return null;
    if (!Array.isArray(b.entries) || b.entries.length === 0 || b.entries.length > ROUTINE_LIMITS.routines) return null;
    const entries: LegacyRoutineAdoptionEntry[] = [];
    for (const e of b.entries) {
      if (!isObj(e) || typeof e.fingerprint !== 'string') return null;
      const copy = sanitizeOne(e.copy);
      if (!copy || routineFingerprint(copy) !== e.fingerprint) return null;
      entries.push({ fingerprint: e.fingerprint, copy });
    }
    batches.push({ owner: b.owner, at: b.at as number, entries });
  }
  return { batches };
}

/**
 * Entries of `owner`'s adoptions whose copy still exists in its routines (changed or not). An entry whose copy was
 * deleted no longer counts: its routine from before is offered again.
 */
export function liveAdoptionEntries(record: LegacyRoutineAdoptions, personal: readonly Routine[], owner: string | null): LegacyRoutineAdoptionEntry[] {
  if (owner === null) return [];
  const ids = new Set(personal.map((r) => r.id));
  return record.batches.filter((b) => b.owner === owner).flatMap((b) => b.entries.filter((e) => ids.has(e.copy.id)));
}

/**
 * The routines from before still to offer to `owner`: not the same as one it already has, and not adopted by it
 * already (by its own adoption record, while the copy exists). The same routine twice is offered once.
 */
export function pendingLegacyRoutines(
  legacy: readonly LegacyRoutine[],
  personal: readonly Routine[],
  record: LegacyRoutineAdoptions,
  owner: string | null,
): LegacyRoutine[] {
  const done = new Set<string>([
    ...personal.map(routineFingerprint),
    ...liveAdoptionEntries(record, personal, owner).map((e) => e.fingerprint),
  ]);
  const out: LegacyRoutine[] = [];
  for (const item of legacy) {
    const fp = routineFingerprint(item.routine);
    if (done.has(fp)) continue;
    done.add(fp);
    out.push(item);
  }
  return out;
}

/**
 * Copies of the adoptable pending routines appended to the profile's list, with new ids, as many as fit in
 * ROUTINE_LIMITS.routines. `left` says how many adoptable ones did not fit (they stay in «Rutinas anteriores»).
 */
export function planLegacyAdoption(
  pending: readonly LegacyRoutine[],
  personal: readonly Routine[],
  { newId, now }: { newId: () => string; now: number },
): { next: Routine[]; entries: LegacyRoutineAdoptionEntry[]; left: number } {
  const adoptable = pending.filter((p) => p.adoptable);
  const room = Math.max(0, ROUTINE_LIMITS.routines - personal.length);
  const taken = new Set(personal.map((r) => r.id));
  const entries: LegacyRoutineAdoptionEntry[] = [];
  for (const item of adoptable.slice(0, room)) {
    let id = newId();
    while (taken.has(id)) id = newId();
    taken.add(id);
    const copy: Routine = {
      id,
      name: item.routine.name,
      items: item.routine.items.map((i) => ({ ...i })),
      createdAt: now,
      updatedAt: now,
    };
    entries.push({ fingerprint: routineFingerprint(copy), copy });
  }
  return { next: [...personal, ...entries.map((e) => e.copy)], entries, left: adoptable.length - entries.length };
}

const sameRoutine = (a: Routine, b: Routine) =>
  a.id === b.id && a.createdAt === b.createdAt && a.updatedAt === b.updatedAt && routineFingerprint(a) === routineFingerprint(b);

/**
 * Undo of one adoption: removes the copies that are still exactly as they were made. A copy the person changed stays
 * (and keeps its entry, so its old routine is not offered again); a copy already deleted just leaves the record.
 */
export function planLegacyUndo(
  personal: readonly Routine[],
  batch: LegacyRoutineAdoptionBatch,
): { next: Routine[]; removed: number; kept: LegacyRoutineAdoptionEntry[] } {
  const remove = new Set<string>();
  const kept: LegacyRoutineAdoptionEntry[] = [];
  for (const entry of batch.entries) {
    const current = personal.find((r) => r.id === entry.copy.id);
    if (!current) continue;
    if (sameRoutine(current, entry.copy)) remove.add(current.id);
    else kept.push(entry);
  }
  return { next: personal.filter((r) => !remove.has(r.id)), removed: remove.size, kept };
}

/** A routine id for a copy (same shape as src/lib/routineStore.ts newRoutineId). */
export const newLegacyCopyId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

/**
 * What a device backup restore leaves in the old list: everything already on this phone, exactly as stored, followed by
 * the file's routines that are not already there (by fingerprint) nor in `known` (the fingerprints of the routines this
 * phone's profiles already have), each with a new id if its id is taken. Nothing already there is ever dropped: past
 * LEGACY_ROUTINES_MAX no more are added, and `notKept` says how many new ones could not be kept. `merged` is null when
 * nothing is added (then the stored value is not rewritten) or when the stored value is not a list (it is left alone;
 * then every new routine counts as not kept).
 */
export function planLegacyRoutineMerge(
  localRaw: unknown,
  incoming: readonly Routine[],
  newId: () => string = newLegacyCopyId,
  known: ReadonlySet<string> = new Set(),
): { merged: unknown[] | null; added: number; notKept: number } {
  if (incoming.length === 0) return { merged: null, added: 0, notKept: 0 };
  const unreadable = localRaw !== null && localRaw !== undefined && !Array.isArray(localRaw);
  const local: unknown[] = Array.isArray(localRaw) ? [...localRaw] : [];
  const fingerprints = new Set([...known, ...readLegacyRoutineList(local).map((l) => routineFingerprint(l.routine))]);
  const ids = new Set(local.filter(isObj).map((r) => r.id).filter((id): id is string => typeof id === 'string'));
  let added = 0;
  let notKept = 0;
  for (const routine of incoming) {
    const fp = routineFingerprint(routine);
    if (fingerprints.has(fp)) continue;
    fingerprints.add(fp);
    if (unreadable || local.length >= LEGACY_ROUTINES_MAX) {
      notKept++;
      continue;
    }
    let id = routine.id;
    while (ids.has(id)) id = newId();
    ids.add(id);
    local.push({ ...routine, id, items: routine.items.map((i) => ({ ...i })) });
    added++;
  }
  return { merged: added > 0 ? local : null, added, notKept };
}

/** The merged old list of `planLegacyRoutineMerge`, or null when nothing is added. */
export function mergeIntoLegacyRoutines(
  localRaw: unknown,
  incoming: readonly Routine[],
  newId: () => string = newLegacyCopyId,
  known: ReadonlySet<string> = new Set(),
): unknown[] | null {
  return planLegacyRoutineMerge(localRaw, incoming, newId, known).merged;
}

/**
 * The routines a device backup file brings for «Rutinas de antes»: its old list and the routines of every personal
 * store it carries (whoever the store names: a file is no proof of a profile, so they are never put in one). Routines
 * with plan/gift provenance are left out. Deduplicated by fingerprint. At most LEGACY_ROUTINES_MAX are taken (the old
 * list holds no more); `overLimit` counts the distinct ones left out for that, so the person can be told.
 */
export function legacyRoutinesFromBackupCounted(
  legacyRaw: unknown,
  personalEnvelopes: readonly unknown[],
): { routines: Routine[]; overLimit: number } {
  const out: Routine[] = [];
  const seen = new Set<string>();
  let overLimit = 0;
  const add = (candidates: unknown) => {
    if (!Array.isArray(candidates)) return;
    for (const candidate of candidates) {
      if (hasRoutineProvenance(candidate)) continue;
      const routine = sanitizeOne(candidate);
      if (!routine) continue;
      const fp = routineFingerprint(routine);
      if (seen.has(fp)) continue;
      seen.add(fp);
      if (out.length >= LEGACY_ROUTINES_MAX) overLimit++;
      else out.push(routine);
    }
  };
  add(legacyRaw);
  for (const envelope of personalEnvelopes) {
    if (isObj(envelope) && envelope.version === 1 && envelope.scope === 'personal') add(envelope.routines);
  }
  return { routines: out, overLimit };
}

/** The routines of `legacyRoutinesFromBackupCounted`. */
export function legacyRoutinesFromBackup(legacyRaw: unknown, personalEnvelopes: readonly unknown[]): Routine[] {
  return legacyRoutinesFromBackupCounted(legacyRaw, personalEnvelopes).routines;
}
