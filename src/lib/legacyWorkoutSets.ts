import { Platform } from 'react-native';

import { hasLocalDataOfOtherProfiles } from '../db/repo';
import { getActiveAppUserId, getLinkedAccount, getStandaloneAppUserId } from './accountState';
import { getIdentity } from './identity';

/**
 * Multi-profile guard for the sets saved before profiles existed (schema 11, owner_app_user_id IS NULL).
 *
 * This phone keeps no complete history of every profile that ever used it, so «Añadirlas a mi perfil» is offered only
 * when one profile is the only one that can be known to have used this phone's journal:
 * - the verified owner is this device's own identity (identity.ts): not a linked account with another id, and not a
 *   standalone id the server gave after leaving an account (`standaloneAppUserId` override, a changed identity);
 * - no set on the phone belongs to any other profile, and no challenge/plan data was saved under another account id.
 * Web has no device identity, so there the old sets stay read-only. Any read error also means «no».
 */
export async function canAdoptUnownedWorkoutSets(owner: string): Promise<boolean> {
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
    console.warn('Old sets guard unavailable', error);
    return false;
  }
}
