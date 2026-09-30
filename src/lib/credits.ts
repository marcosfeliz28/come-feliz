import { useApp } from '../store/app';
import { ApiError, getCredits } from './api';
import { getAppUserId } from './purchases';

/**
 * Asks the server how many AI photo credits are left. `refresh` makes the server re-read the
 * purchases (use it right after buying a pack or redeeming a code). Errors keep the last value.
 */
export async function refreshCredits(refresh = false): Promise<void> {
  const appUserId = await getAppUserId();
  if (!appUserId) return;
  try {
    const res = await getCredits(appUserId, refresh);
    useApp.getState().setCredits(res.credits);
  } catch (error) {
    if (!(error instanceof ApiError)) console.warn('Credits refresh', error);
  }
}
