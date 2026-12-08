/// <reference types="jest" />
import { askCapacityNotice, askedCapacityNotice, CAPACITY_NOTICE_KV, capacityNoticePlan, dropCapacityNotice, PLAN_END_NOTICE_KV, planEndNoticePlan } from '../planNoticeSource';

/* The phone side of the plan-end notice (L3-21): the linked account's running plans, and the ones whose notice went off. */
const mockKv = new Map<string, unknown>();
const mockServices = jest.fn();
const mockAccount = { value: { appUserId: 'u1' } as { appUserId: string } | null };
const mockFeatures = { chat: true, plansStore: true };
jest.mock('../../config', () => ({
  get FEATURES() {
    return mockFeatures;
  },
}));
jest.mock('../../db/planRepo', () => ({ listBoughtServices: (...a: unknown[]) => mockServices(...a) }));
jest.mock('../../db/repo', () => ({
  kvGet: async (k: string) => mockKv.get(k) ?? null,
  kvSet: async (k: string, v: unknown) => void mockKv.set(k, v),
  kvDelete: async (k: string) => void mockKv.delete(k),
}));
jest.mock('../accountState', () => ({ getLinkedAccount: async () => mockAccount.value }));

const plan = (over: Record<string, unknown> = {}) => ({ id: 'p1', product: 'plan_8', state: 'active', endDate: '2026-12-31', ...over });

beforeEach(() => {
  mockKv.clear();
  mockServices.mockClear();
  mockAccount.value = { appUserId: 'u1' };
  mockFeatures.chat = true;
  mockFeatures.plansStore = true;
  mockServices.mockResolvedValue([plan(), plan({ id: 'r1', product: 'guide_cut' })]);
});

it('plans the running plan\'s notice, never a reto\'s', async () => {
  const notices = await planEndNoticePlan(new Date(2026, 11, 8), undefined);
  expect(notices.map((n) => n.serviceId)).toEqual(['p1']);
  expect(mockServices).toHaveBeenCalledWith('u1');
});

it('remembers a notice whose moment passed and never plans it again', async () => {
  expect(await planEndNoticePlan(new Date(2026, 11, 27), undefined)).toEqual([]);
  expect(mockKv.get(PLAN_END_NOTICE_KV)).toEqual(['p1']);
  // A pause moved the end later: still remembered.
  mockServices.mockResolvedValue([plan({ endDate: '2027-01-10' })]);
  expect(await planEndNoticePlan(new Date(2026, 11, 28), undefined)).toEqual([]);
});

it('nothing without plans in this build or without a linked account', async () => {
  mockFeatures.plansStore = false;
  expect(await planEndNoticePlan(new Date(2026, 11, 8), undefined)).toEqual([]);
  mockFeatures.plansStore = true;
  mockAccount.value = null;
  expect(await planEndNoticePlan(new Date(2026, 11, 8), undefined)).toEqual([]);
  expect(mockServices).not.toHaveBeenCalled();
});

it('L3-22: the notice asked for goes off at resetsAt and is dropped once it went off; it can be taken back', async () => {
  const resetsAt = Date.parse('2026-12-14T00:00:00-04:00');
  await askCapacityNotice(resetsAt);
  expect(await askedCapacityNotice(resetsAt - 1000)).toBe(resetsAt);
  expect(await capacityNoticePlan(new Date(resetsAt - 3_600_000), undefined)).toEqual(new Date(resetsAt));
  expect(await capacityNoticePlan(new Date(resetsAt + 1000), undefined)).toBeNull();
  expect(mockKv.has(CAPACITY_NOTICE_KV)).toBe(false);
  await askCapacityNotice(resetsAt);
  await dropCapacityNotice();
  expect(await askedCapacityNotice(resetsAt - 1000)).toBeNull();
  mockFeatures.plansStore = false;
  await askCapacityNotice(resetsAt);
  expect(await capacityNoticePlan(new Date(resetsAt - 1000), undefined)).toBeNull();
});
