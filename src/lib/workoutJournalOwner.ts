import { Platform } from 'react-native';

import { APP_USER_ID_RE, getActiveAppUserId } from './accountState';

const STORAGE_KEY = 'come-feliz.workout-journal-owner.v1';

/** Web has no secure device identity. Give only this local journal an opaque owner. */
export function localWorkoutJournalOwner(
  storage: Pick<Storage, 'getItem' | 'setItem'>,
  random: () => string,
): string | null {
  try {
    const existing = storage.getItem(STORAGE_KEY);
    if (existing !== null) return APP_USER_ID_RE.test(existing) ? existing : null;
    const created = random();
    if (!APP_USER_ID_RE.test(created)) return null;
    storage.setItem(STORAGE_KEY, created);
    return storage.getItem(STORAGE_KEY) === created ? created : null;
  } catch {
    return null;
  }
}

export async function getWorkoutJournalOwner(): Promise<string | null> {
  if (Platform.OS !== 'web') return getActiveAppUserId();
  if (typeof window === 'undefined') return null;
  try {
    return localWorkoutJournalOwner(window.localStorage, () => {
      const bytes = window.crypto.getRandomValues(new Uint8Array(32));
      const token = window.btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      return 'cf_' + token;
    });
  } catch {
    return null;
  }
}
