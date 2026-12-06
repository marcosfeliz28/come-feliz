import { Platform } from 'react-native';

import { hasLocalDataOfOtherProfiles } from '../db/repo';
import { getActiveAppUserId, getLinkedAccount, getStandaloneAppUserId } from './accountState';
import { getIdentity } from './identity';

/**
 * Multi-profile guard for data that belongs to no profile: the sets saved before profiles existed or brought in by a
 * backup (owner_app_user_id IS NULL) and the old routines (kv `routines`, src/lib/legacyRoutines.ts). One guard for both.
 *
 * This phone keeps no complete history of every profile that ever used it, so «Añadirlas a mi perfil» / «Añadirlas a
 * mis rutinas» is offered only when one profile is the only one that can be known to have used this phone:
 * - the verified owner is this device's own identity (identity.ts): not a linked account with another id, and not a
 *   standalone id the server gave after leaving an account (`standaloneAppUserId` override, a changed identity);
 * - no set on the phone belongs to any other profile, no challenge/plan data was saved under another account id, and
 *   no other profile has its own routines here.
 * Web has no device identity, so there the old data stays read-only. Any read error also means «no».
 */
export async function canAdoptPreProfileData(owner: string): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    const identity = await getIdentity();
    if (!identity || owner !== identity.appUserId) return false;
    if ((await getStandaloneAppUserId()) !== identity.appUserId) return false;
    const linked = await getLinkedAccount();
    if (linked && linked.appUserId !== identity.appUserId) return false;
    if ((await getActiveAppUserId()) !== owner) return false;
    return !(await hasLocalDataOfOtherProfiles(owner));
  } catch (error) {
    console.warn('Pre-profile data guard unavailable', error);
    return false;
  }
}

/** The same guard, under the name «Mis récords» uses for the old sets. */
export const canAdoptUnownedWorkoutSets = canAdoptPreProfileData;
