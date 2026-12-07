/// <reference types="jest" />

const mockKv = new Map<string, unknown>();
const mockDevice = `cf_${'d'.repeat(43)}`;
const OWNER_A = `cf_${'a'.repeat(43)}`;
const OWNER_B = `cf_${'b'.repeat(43)}`;

const mockKvSet = jest.fn(async (key: string, value: unknown) => {
  mockKv.set(key, value);
});

jest.mock('../../db/repo', () => ({
  kvGet: jest.fn(async (key: string) => mockKv.get(key) ?? null),
  kvSet: (key: string, value: unknown) => mockKvSet(key, value),
  kvDelete: jest.fn(async (key: string) => {
    mockKv.delete(key);
  }),
}));

jest.mock('../identity', () => ({
  getIdentity: jest.fn(async () => ({ appUserId: mockDevice })),
}));

/* eslint-disable import/first -- accountState must load after its synthetic storage and identity doubles */
import {
  getAccountTransitionVersion,
  isAccountTransitioning,
  resetAccountStateCache,
  setLinkedAccount,
} from '../accountState';
import {
  isAccountIdentityEpochCurrent,
  readAccountIdentityEpoch,
  subscribeAccountIdentityEpoch,
} from '../accountIdentityEpoch';

const linked = (appUserId: string) => ({ appUserId, provider: 'google' as const, linkedAt: '2026-12-05T00:00:00.000Z' });

beforeEach(() => {
  mockKv.clear();
  mockKvSet.mockReset();
  mockKvSet.mockImplementation(async (key: string, value: unknown) => {
    mockKv.set(key, value);
  });
  resetAccountStateCache();
});

describe('read-only account identity epoch adapter', () => {
  it('invalidates a snapshot across A to B to A even when the owner string returns to A', async () => {
    await setLinkedAccount(linked(OWNER_A));
    const captured = readAccountIdentityEpoch();
    expect(captured).not.toBeNull();
    const notifications: (number | null)[] = [];
    const unsubscribe = subscribeAccountIdentityEpoch((snapshot) => notifications.push(snapshot?.version ?? null));

    await setLinkedAccount(linked(OWNER_B));
    await setLinkedAccount(linked(OWNER_A));

    expect(isAccountIdentityEpochCurrent(captured!)).toBe(false);
    expect(readAccountIdentityEpoch()?.version).toBe(captured!.version + 2);
    expect(notifications).toEqual([null, captured!.version + 1, null, captured!.version + 2]);
    unsubscribe();
  });

  it('fails closed while a transition is awaiting persistence', async () => {
    await setLinkedAccount(linked(OWNER_A));
    const captured = readAccountIdentityEpoch()!;
    let release!: () => void;
    mockKvSet.mockImplementationOnce(
      () => new Promise<void>((resolve) => {
        release = resolve;
      }),
    );

    const pending = setLinkedAccount(linked(OWNER_B));
    expect(isAccountTransitioning()).toBe(true);
    expect(readAccountIdentityEpoch()).toBeNull();
    expect(isAccountIdentityEpochCurrent(captured)).toBe(false);

    release();
    await pending;
    expect(readAccountIdentityEpoch()?.version).toBe(captured.version + 1);
  });

  it('invalidates old work and closes the barrier when a transition fails', async () => {
    await setLinkedAccount(linked(OWNER_A));
    const captured = readAccountIdentityEpoch()!;
    const notifications: (number | null)[] = [];
    const unsubscribe = subscribeAccountIdentityEpoch((snapshot) => notifications.push(snapshot?.version ?? null));
    mockKvSet.mockRejectedValueOnce(new Error('synthetic storage failure'));

    await expect(setLinkedAccount(linked(OWNER_B))).rejects.toThrow('synthetic storage failure');

    expect(isAccountTransitioning()).toBe(false);
    expect(getAccountTransitionVersion()).toBe(captured.version + 1);
    expect(isAccountIdentityEpochCurrent(captured)).toBe(false);
    expect(readAccountIdentityEpoch()).toEqual({ version: captured.version + 1 });
    expect(notifications).toEqual([null, captured.version + 1]);
    unsubscribe();
  });
});
