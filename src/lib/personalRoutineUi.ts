import { getActiveAppUserId } from './accountState';
import { isAccountIdentityEpochCurrent } from './accountIdentityEpoch';
import {
  capturePersonalRoutinePermit,
  PERSONAL_ROUTINE_OWNER_CHANGED,
  readPersonalRoutines,
  writePersonalRoutines,
  type PersonalRoutineOwnerSource,
  type PersonalRoutinePermit,
} from './personalRoutineStore';
import type { Routine } from './routines';

/** Production adapter: identity comes only from the account boundary, never from profile content. */
export const personalRoutineOwnerSource: PersonalRoutineOwnerSource = Object.freeze({ current: getActiveAppUserId });

export type PersonalRoutineUiSession = Readonly<{
  ownerAppUserId: string;
  permit: PersonalRoutinePermit;
  routines: Routine[];
}>;

/** Capture once when a list/editor opens. The permit intentionally cannot survive an identity epoch change. */
export async function openPersonalRoutineUiSession(
  ownerSource: PersonalRoutineOwnerSource = personalRoutineOwnerSource,
): Promise<PersonalRoutineUiSession> {
  const permit = await capturePersonalRoutinePermit(ownerSource);
  const routines = await readPersonalRoutines(ownerSource);
  if (!isAccountIdentityEpochCurrent(permit.epoch) || await ownerSource.current() !== permit.ownerAppUserId) {
    throw new Error(PERSONAL_ROUTINE_OWNER_CHANGED);
  }
  return Object.freeze({ ownerAppUserId: permit.ownerAppUserId, permit, routines });
}

export function savePersonalRoutineUiSession(
  session: PersonalRoutineUiSession,
  routines: Routine[],
  ownerSource: PersonalRoutineOwnerSource = personalRoutineOwnerSource,
): Promise<void> {
  return writePersonalRoutines(routines, ownerSource, session.permit);
}

export function readPersonalRoutinesForUi(
  ownerSource: PersonalRoutineOwnerSource = personalRoutineOwnerSource,
): Promise<Routine[]> {
  return readPersonalRoutines(ownerSource);
}
