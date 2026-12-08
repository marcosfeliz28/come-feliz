/// <reference types="jest" />
/* src/lib/credits.ts: the AI photo credits are refreshed only with RevenueCat ready, and an error keeps the last value. */
const mockSetCredits = jest.fn();
jest.mock('../../store/app', () => ({ useApp: { getState: () => ({ setCredits: mockSetCredits }) } }));
const mockGetAppUserId = jest.fn();
jest.mock('../purchases', () => ({ getAppUserId: () => mockGetAppUserId() }));
const mockGetCredits = jest.fn();
jest.mock('../api', () => ({
  ApiError: class ApiError extends Error {},
  getCredits: (refresh: boolean) => mockGetCredits(refresh),
}));

/* eslint-disable import/first -- jest.mock must come before the imports it affects */
import { ApiError } from '../api';
import { refreshCredits } from '../credits';
/* eslint-enable import/first */

beforeEach(() => {
  jest.clearAllMocks();
  mockGetAppUserId.mockResolvedValue('cf_user');
  jest.spyOn(console, 'warn').mockImplementation(() => undefined);
});

describe('refreshCredits', () => {
  it('does nothing (no server call) without a RevenueCat user id: Expo Go or web', async () => {
    mockGetAppUserId.mockResolvedValue(null);
    await refreshCredits();
    expect(mockGetCredits).not.toHaveBeenCalled();
    expect(mockSetCredits).not.toHaveBeenCalled();
  });

  it('stores the credits the server answers, and passes `refresh` on', async () => {
    mockGetCredits.mockResolvedValue({ credits: 42 });
    await refreshCredits();
    expect(mockGetCredits).toHaveBeenLastCalledWith(false);
    expect(mockSetCredits).toHaveBeenCalledWith(42);
    await refreshCredits(true);
    expect(mockGetCredits).toHaveBeenLastCalledWith(true);
  });

  it('L2-10: keeps the split by origin when it adds up to the total, and drops it otherwise (total only)', async () => {
    mockGetCredits.mockResolvedValue({ credits: { granted: 50, used: 10, remaining: 40 }, creditSources: { macros: 10, pack: 30, legacy: 0 } });
    await refreshCredits();
    expect(mockSetCredits).toHaveBeenLastCalledWith({ granted: 50, used: 10, remaining: 40, sources: { macros: 10, pack: 30, legacy: 0 } });
    mockGetCredits.mockResolvedValue({ credits: { granted: 50, used: 10, remaining: 40 }, creditSources: { macros: 10, pack: 20, legacy: 0 } });
    await refreshCredits();
    expect(mockSetCredits).toHaveBeenLastCalledWith({ granted: 50, used: 10, remaining: 40 });
    // An older server: no split at all.
    mockGetCredits.mockResolvedValue({ credits: { granted: 5, used: 0, remaining: 5 } });
    await refreshCredits();
    expect(mockSetCredits).toHaveBeenLastCalledWith({ granted: 5, used: 0, remaining: 5 });
  });

  it('a server error (ApiError) keeps the last value silently', async () => {
    mockGetCredits.mockRejectedValue(new ApiError('network', 0));
    await expect(refreshCredits()).resolves.toBeUndefined();
    expect(mockSetCredits).not.toHaveBeenCalled();
    expect(console.warn).not.toHaveBeenCalled();
  });

  it('any other error is logged, never thrown, and keeps the last value', async () => {
    mockGetCredits.mockRejectedValue(new TypeError('boom'));
    await expect(refreshCredits()).resolves.toBeUndefined();
    expect(mockSetCredits).not.toHaveBeenCalled();
    expect(console.warn).toHaveBeenCalled();
  });
});
