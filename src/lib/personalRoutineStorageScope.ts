/** Storage namespace reserved for personal routines with an authenticated owner. */
export const PERSONAL_ROUTINE_STORAGE_KEY_PREFIX = 'personalRoutines:v1:';

export const personalRoutineStorageKey = (ownerAppUserId: string): string =>
  `${PERSONAL_ROUTINE_STORAGE_KEY_PREFIX}${ownerAppUserId}`;
