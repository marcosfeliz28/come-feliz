import { Platform } from 'react-native';

import { APP_USER_ID_RE, getActiveAppUserId, isAccountTransitioning } from './accountState';

/*
 * Data from before on this phone: sets with no owner or under another id of this phone, the old kv `routines` and the
 * routines other ids keep here (src/lib/legacyRoutines.ts). This phone cannot know who used it before (the account may
 * have been founded on another phone, a relink or a reinstall gives a new id), so the person holding the phone
 * decides, explicitly: «Añadirlas a mi perfil» / «Añadirlas a mis rutinas» are offered whenever there is a verified
 * active owner, always behind a confirmation that says «Solo si son tuyas» and the exact count. Nothing is ever
 * attributed without that confirmation.
 */

/**
 * Whether `owner` may adopt data from before right now: it is the verified active profile and no account change is in
 * progress. The write itself checks both again (src/db/repo.ts, src/lib/legacyRoutineAdoption.ts). Web has no verified
 * device identity (its journal owner is a local token), so there the data from before stays read-only. Any read error
 * also means «no».
 */
export async function canAdoptPreProfileData(owner: string): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    if (!APP_USER_ID_RE.test(owner) || isAccountTransitioning()) return false;
    if ((await getActiveAppUserId()) !== owner) return false;
    return !isAccountTransitioning();
  } catch (error) {
    console.warn('Active profile not verified', error);
    return false;
  }
}

/** The same check, under the name «Mis récords» uses for the sets from before. */
export const canAdoptUnownedWorkoutSets = canAdoptPreProfileData;
