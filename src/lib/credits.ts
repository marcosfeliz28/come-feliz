import { useApp } from '../store/app';
import { ApiError, getCredits } from './api';
import { sanitizeCreditSources } from './creditSources';
import { getAppUserId } from './purchases';

/**
 * Asks the server how many AI photo credits are left. `refresh` makes the server re-read the
 * purchases (use it right after buying a pack or redeeming a code). Errors keep the last value.
 */
export async function refreshCredits(refresh = false): Promise<void> {
  // Only once RevenueCat is set up with this device's id (not in Expo Go or on web).
  if (!(await getAppUserId())) return;
  try {
    const res = await getCredits(refresh);
    // L2-10: the split by origin when the server sends it (an older server does not: the total alone is shown).
    const sources = sanitizeCreditSources(res.creditSources, res.credits.remaining);
    useApp.getState().setCredits(sources ? { ...res.credits, sources } : res.credits);
  } catch (error) {
    if (!(error instanceof ApiError)) console.warn('Credits refresh', error);
  }
}
