import { useApp } from '../store/app';
import { ApiError, codeStatus } from './api';

const MIN_INTERVAL_MS = 10 * 60 * 1000;
let lastRefresh = 0;

/**
 * Asks the server for the current state of the coach code, so extensions and revocations made
 * in /admin reach the app. Offline or server errors keep the stored access until it expires.
 */
export async function refreshCoachAccess(force = false): Promise<void> {
  const { coach } = useApp.getState();
  if (!coach?.token) return;
  if (!force && Date.now() - lastRefresh < MIN_INTERVAL_MS) return;
  lastRefresh = Date.now();
  try {
    const status = await codeStatus(coach.token);
    const { setCoach, tick } = useApp.getState();
    await setCoach(status.valid ? { ...coach, token: status.token, expiresAt: status.expiresAt } : null);
    tick();
  } catch (error) {
    if (!(error instanceof ApiError)) console.warn('Coach refresh', error);
  }
}
