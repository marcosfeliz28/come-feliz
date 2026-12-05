import { runInTransaction } from '../db';
import { kvGet } from '../db/repo';
import {
  isAccountIdentityEpochCurrent,
  readAccountIdentityEpoch,
  type AccountIdentityEpoch,
} from './accountIdentityEpoch';
import { APP_USER_ID_RE } from './accountState';
import { sanitizeRoutines, type Routine, type RoutineItem } from './routines';

export const PERSONAL_ROUTINE_OWNER_UNAVAILABLE = 'personal_routine_owner_unavailable';
export const PERSONAL_ROUTINE_OWNER_CHANGED = 'personal_routine_owner_changed';
export const PERSONAL_ROUTINE_PAYLOAD_INVALID = 'personal_routine_payload_invalid';
export const PERSONAL_ROUTINE_PROVENANCE_UNSUPPORTED = 'personal_routine_provenance_unsupported';

const KEY_PREFIX = 'personalRoutines:v1:';
const UPSERT = 'INSERT INTO kv (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value';

/** The caller supplies the authenticated app identity; this store never infers one from profile data. */
export type PersonalRoutineOwnerSource = { current(): Promise<string | null> };

type OwnerSnapshot = Readonly<{ ownerAppUserId: string; epoch: AccountIdentityEpoch }>;
declare const permitBrand: unique symbol;
export type PersonalRoutinePermit = OwnerSnapshot & { readonly [permitBrand]: true };

type PersonalRoutineEnvelope = {
  version: 1;
  scope: 'personal';
  ownerAppUserId: string;
  routines: Routine[];
};

export const personalRoutineStorageKey = (ownerAppUserId: string): string => `${KEY_PREFIX}${ownerAppUserId}`;

async function activeOwnerSnapshot(ownerSource: PersonalRoutineOwnerSource): Promise<OwnerSnapshot> {
  const epoch = readAccountIdentityEpoch();
  if (!epoch) throw new Error(PERSONAL_ROUTINE_OWNER_CHANGED);
  const ownerAppUserId = await ownerSource.current();
  if (!ownerAppUserId || !APP_USER_ID_RE.test(ownerAppUserId)) throw new Error(PERSONAL_ROUTINE_OWNER_UNAVAILABLE);
  const snapshot = Object.freeze({ ownerAppUserId, epoch });
  await assertOwnerCurrent(ownerSource, snapshot);
  return snapshot;
}

async function assertOwnerCurrent(ownerSource: PersonalRoutineOwnerSource, snapshot: OwnerSnapshot): Promise<void> {
  if (!isAccountIdentityEpochCurrent(snapshot.epoch)) throw new Error(PERSONAL_ROUTINE_OWNER_CHANGED);
  const active = await ownerSource.current();
  if (active !== snapshot.ownerAppUserId || !isAccountIdentityEpochCurrent(snapshot.epoch)) {
    throw new Error(PERSONAL_ROUTINE_OWNER_CHANGED);
  }
}

/** Capture once when an editor opens; every later write must present this permit. */
export async function capturePersonalRoutinePermit(ownerSource: PersonalRoutineOwnerSource): Promise<PersonalRoutinePermit> {
  return Object.freeze(await activeOwnerSnapshot(ownerSource)) as PersonalRoutinePermit;
}

function sanitizeEnvelope(raw: unknown, ownerAppUserId: string): Routine[] {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return [];
  const envelope = raw as Partial<PersonalRoutineEnvelope>;
  if (envelope.version !== 1 || envelope.scope !== 'personal' || envelope.ownerAppUserId !== ownerAppUserId) return [];
  if (hasUnsupportedProvenance(envelope.routines)) return [];
  const clean = sanitizeRoutines(envelope.routines);
  return isExactPersonalPayload(envelope.routines, clean) ? clean : [];
}

/** Reads only the active owner's new key. It never falls back to the historical `routines` key. */
export async function readPersonalRoutines(ownerSource: PersonalRoutineOwnerSource): Promise<Routine[]> {
  const snapshot = await activeOwnerSnapshot(ownerSource);
  const routines = sanitizeEnvelope(
    await kvGet<unknown>(personalRoutineStorageKey(snapshot.ownerAppUserId)),
    snapshot.ownerAppUserId,
  );
  await assertOwnerCurrent(ownerSource, snapshot);
  return routines;
}

const allowedRoutineKeys = new Set(['id', 'name', 'items', 'createdAt', 'updatedAt']);
const allowedItemKeys = new Set(['exercise', 'sets', 'reps', 'seconds']);
const provenanceKeys = new Set(['origin', 'source', 'grantId', 'serviceId', 'planId', 'delivery']);

function sameItem(raw: unknown, clean: RoutineItem): boolean {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
  const item = raw as Record<string, unknown>;
  if (Object.keys(item).some((key) => !allowedItemKeys.has(key))) return false;
  return item.exercise === clean.exercise && item.sets === clean.sets && item.reps === clean.reps && item.seconds === clean.seconds;
}

function isExactPersonalPayload(raw: unknown, clean: Routine[]): raw is Routine[] {
  if (!Array.isArray(raw) || raw.length !== clean.length) return false;
  return raw.every((candidate, index) => {
    if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) return false;
    const routine = candidate as Record<string, unknown>;
    if (Object.keys(routine).some((key) => !allowedRoutineKeys.has(key))) return false;
    const expected = clean[index];
    return routine.id === expected.id
      && routine.name === expected.name
      && routine.createdAt === expected.createdAt
      && routine.updatedAt === expected.updatedAt
      && Array.isArray(routine.items)
      && routine.items.length === expected.items.length
      && routine.items.every((item, itemIndex) => sameItem(item, expected.items[itemIndex]));
  });
}

function hasUnsupportedProvenance(raw: unknown): boolean {
  return Array.isArray(raw) && raw.some((candidate) => candidate && typeof candidate === 'object'
    && Object.keys(candidate as Record<string, unknown>).some((key) => provenanceKeys.has(key)));
}

/** Personal-only write. Gift/plan provenance has no path here and fails closed. */
export async function writePersonalRoutines(
  list: Routine[],
  ownerSource: PersonalRoutineOwnerSource,
  permit: PersonalRoutinePermit,
): Promise<void> {
  if (hasUnsupportedProvenance(list)) throw new Error(PERSONAL_ROUTINE_PROVENANCE_UNSUPPORTED);
  const clean = sanitizeRoutines(list);
  if (!isExactPersonalPayload(list, clean)) throw new Error(PERSONAL_ROUTINE_PAYLOAD_INVALID);

  await assertOwnerCurrent(ownerSource, permit);
  const envelope: PersonalRoutineEnvelope = {
    version: 1,
    scope: 'personal',
    ownerAppUserId: permit.ownerAppUserId,
    routines: clean,
  };
  await runInTransaction(async (tx) => {
    await assertOwnerCurrent(ownerSource, permit);
    await tx.runAsync(UPSERT, personalRoutineStorageKey(permit.ownerAppUserId), JSON.stringify(envelope));
    // If identity changes while SQLite is awaiting, throwing here rolls the transaction back.
    await assertOwnerCurrent(ownerSource, permit);
  });
}
