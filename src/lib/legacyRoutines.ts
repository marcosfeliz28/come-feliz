import { ROUTINE_LIMITS, sanitizeRoutineList, type Routine } from './routines';

/*
 * «Rutinas anteriores»: the routines of the historical kv `routines` (saved before profiles existed, or brought in by a
 * device backup). They belong to no profile, are shown apart and read-only in «Mis rutinas», and are only copied into
 * a profile's own routines when the person asks («Añadirlas a mis rutinas»). The kv `routines` is never deleted.
 * Pure: src/lib/legacyRoutineAdoption.ts reads and writes.
 */

/** The historical key of «Mis rutinas» (before profiles). Read and merged, never deleted. */
export const LEGACY_ROUTINES_KV = 'routines';

/**
 * Which old routines this phone copied into which profile, and the exact copies made, so «Deshacer» removes only copies
 * that are still unchanged. Device-local like `workoutSetAdoptions`: it names copies in this phone's personal stores, so
 * it is neither exported nor imported by a device backup, and a restore leaves it as it is (src/lib/backup.ts).
 */
export const LEGACY_ROUTINE_ADOPTIONS_KV = 'legacyRoutineAdoptions';

/** The old list is not capped at 30 (a backup may add to it), only bounded so a file cannot grow it without end. */
export const LEGACY_ROUTINES_MAX = 300;

export type LegacyRoutineAdoptionEntry = { fingerprint: string; copy: Routine };
export type LegacyRoutineAdoptionBatch = { owner: string; at: number; entries: LegacyRoutineAdoptionEntry[] };
export type LegacyRoutineAdoptions = { batches: LegacyRoutineAdoptionBatch[] };

/** An old routine as shown: `adoptable` is false when it carries plan/gift provenance (then it stays read-only). */
export type LegacyRoutine = { key: string; routine: Routine; adoptable: boolean };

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

/** The old routines as stored, each valid one with its position; nothing is dropped for a repeated id. */
export function readLegacyRoutineList(raw: unknown): LegacyRoutine[] {
  if (!Array.isArray(raw)) return [];
  const out: LegacyRoutine[] = [];
  raw.slice(0, LEGACY_ROUTINES_MAX).forEach((candidate, index) => {
    const routine = sanitizeOne(candidate);
    if (routine) out.push({ key: `${index}:${routine.id}`, routine, adoptable: !hasRoutineProvenance(candidate) });
  });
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
 * The old routines still to offer: not added before (by the record) and not the same as one the profile already has.
 * The same routine twice in the old list is offered once.
 */
export function pendingLegacyRoutines(
  legacy: readonly LegacyRoutine[],
  personal: readonly Routine[],
  record: LegacyRoutineAdoptions,
): LegacyRoutine[] {
  const done = new Set<string>([
    ...personal.map(routineFingerprint),
    ...record.batches.flatMap((b) => b.entries.map((e) => e.fingerprint)),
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
 * phone's profiles already have), each with a new id if its id is taken. Null when
 * nothing is added (then the stored value is not rewritten) or when the stored value is not a list (it is left alone).
 */
export function mergeIntoLegacyRoutines(
  localRaw: unknown,
  incoming: readonly Routine[],
  newId: () => string = newLegacyCopyId,
  known: ReadonlySet<string> = new Set(),
): unknown[] | null {
  if (incoming.length === 0) return null;
  if (localRaw !== null && localRaw !== undefined && !Array.isArray(localRaw)) return null;
  const local: unknown[] = Array.isArray(localRaw) ? [...localRaw] : [];
  const fingerprints = new Set([...known, ...readLegacyRoutineList(local).map((l) => routineFingerprint(l.routine))]);
  const ids = new Set(local.filter(isObj).map((r) => r.id).filter((id): id is string => typeof id === 'string'));
  let added = 0;
  for (const routine of incoming) {
    if (local.length >= LEGACY_ROUTINES_MAX) break;
    const fp = routineFingerprint(routine);
    if (fingerprints.has(fp)) continue;
    let id = routine.id;
    while (ids.has(id)) id = newId();
    ids.add(id);
    fingerprints.add(fp);
    local.push({ ...routine, id, items: routine.items.map((i) => ({ ...i })) });
    added++;
  }
  return added > 0 ? local : null;
}

/**
 * The routines a device backup file brings for «Rutinas anteriores»: its old list and the routines of every personal
 * store it carries (whoever the store names: a file is no proof of a profile, so they are never put in one). Routines
 * with plan/gift provenance are left out. Deduplicated by fingerprint.
 */
export function legacyRoutinesFromBackup(legacyRaw: unknown, personalEnvelopes: readonly unknown[]): Routine[] {
  const out: Routine[] = [];
  const seen = new Set<string>();
  const add = (candidates: unknown) => {
    if (!Array.isArray(candidates)) return;
    for (const candidate of candidates) {
      if (out.length >= LEGACY_ROUTINES_MAX) return;
      if (hasRoutineProvenance(candidate)) continue;
      const routine = sanitizeOne(candidate);
      if (!routine) continue;
      const fp = routineFingerprint(routine);
      if (seen.has(fp)) continue;
      seen.add(fp);
      out.push(routine);
    }
  };
  add(legacyRaw);
  for (const envelope of personalEnvelopes) {
    if (isObj(envelope) && envelope.version === 1 && envelope.scope === 'personal') add(envelope.routines);
  }
  return out;
}
