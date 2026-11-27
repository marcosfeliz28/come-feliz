/// <reference types="jest" />
const mockKv = new Map<string, unknown>();
const mockKvSet = jest.fn(async (key: string, value: unknown) => {
  mockKv.set(key, JSON.parse(JSON.stringify(value)));
});
const mockKvDelete = jest.fn(async (key: string) => {
  mockKv.delete(key);
});
jest.mock('../../db/repo', () => ({
  kvGet: async (key: string) => mockKv.get(key) ?? null,
  kvSet: (key: string, value: unknown) => mockKvSet(key, value),
  kvDelete: (key: string) => mockKvDelete(key),
}));

/* eslint-disable import/first -- jest.mock must come before the imports it affects */
import { PLATE_DRAFT_KV_KEY, PLATE_DRAFT_MAX, sanitizePlateDraft, savedPlateDraft, type PlateDraftItem } from '../plateDraft';
import { restorePlateDraft, usePlateDraft } from '../../store/plateDraft';
/* eslint-enable import/first */

const pollo: PlateDraftItem = {
  date: '2026-11-27',
  meal: 'dinner',
  foodKey: 'gen:US171077',
  name: 'Pollo guisado',
  brand: null,
  grams: 120,
  servingLabel: '1 porción',
  quantity: 1,
  kcal: 200,
  protein: 30,
  carbs: 2,
  fat: 8,
  fiber: 0,
  group: 'protein',
};
const agua: PlateDraftItem = { ...pollo, foodKey: 'local:agua', name: 'Agua', grams: 250, kcal: 0, protein: 0, carbs: 0, fat: 0, group: null, liquid: true };
const valid = savedPlateDraft('dinner', '2026-11-27', [pollo, agua], 1000);

/** The store as a new run of the app finds it: nothing touched yet. */
function freshStore(): typeof import('../../store/plateDraft') {
  jest.resetModules();
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- a new module registry per run of the app
  return require('../../store/plateDraft');
}

const reset = () => usePlateDraft.setState({ meal: 'lunch', date: '', items: [], restored: false });

beforeEach(() => {
  jest.useFakeTimers();
  mockKv.clear();
  mockKvSet.mockClear();
  mockKvDelete.mockClear();
  reset();
  jest.advanceTimersByTime(1000);
  mockKvDelete.mockClear();
});
afterEach(() => jest.useRealTimers());

describe('the plate kept on the device', () => {
  it('writes the plate shortly after the last change, in one write', () => {
    usePlateDraft.getState().start('dinner', '2026-11-27');
    usePlateDraft.getState().add(pollo);
    usePlateDraft.getState().add(agua);
    jest.advanceTimersByTime(299);
    expect(mockKvSet).not.toHaveBeenCalled();
    jest.advanceTimersByTime(1);
    expect(mockKvSet).toHaveBeenCalledTimes(1);
    expect(mockKvSet.mock.calls[0]![0]).toBe(PLATE_DRAFT_KV_KEY);
    expect(sanitizePlateDraft(mockKv.get(PLATE_DRAFT_KV_KEY))).toMatchObject({ meal: 'dinner', date: '2026-11-27', items: [pollo, agua] });
  });

  it('forgets the plate when it is saved (clear), when a food is removed until empty, and cancels a pending write', () => {
    usePlateDraft.getState().start('dinner', '2026-11-27');
    usePlateDraft.getState().add(pollo);
    jest.advanceTimersByTime(300);
    expect(mockKv.has(PLATE_DRAFT_KV_KEY)).toBe(true);

    usePlateDraft.getState().remove(0);
    expect(mockKv.has(PLATE_DRAFT_KV_KEY)).toBe(false);

    usePlateDraft.getState().add(pollo);
    jest.advanceTimersByTime(300);
    usePlateDraft.getState().clear(); // saved or discarded
    expect(mockKv.has(PLATE_DRAFT_KV_KEY)).toBe(false);

    mockKvSet.mockClear();
    usePlateDraft.getState().add(pollo);
    usePlateDraft.getState().clear(); // the write still waiting must not bring it back
    jest.advanceTimersByTime(1000);
    expect(mockKvSet).not.toHaveBeenCalled();
    expect(mockKv.has(PLATE_DRAFT_KV_KEY)).toBe(false);
  });

  it('brings the plate back at launch, and starting it again goes on with it instead of emptying it', async () => {
    mockKv.set(PLATE_DRAFT_KV_KEY, valid);
    const fresh = freshStore();
    expect(await fresh.restorePlateDraft()).toBe(true);
    expect(fresh.usePlateDraft.getState()).toMatchObject({ meal: 'dinner', date: '2026-11-27', restored: true });
    expect(fresh.usePlateDraft.getState().items).toEqual([pollo, agua]);
    fresh.usePlateDraft.getState().start('lunch', '2026-11-28'); // «Arma tu plato» from Add
    expect(fresh.usePlateDraft.getState()).toMatchObject({ meal: 'dinner', date: '2026-11-27', restored: false });
    expect(fresh.usePlateDraft.getState().items).toHaveLength(2);
    expect(mockKv.has(PLATE_DRAFT_KV_KEY)).toBe(true);
    // Once it was opened, the next «Arma tu plato» is a new plate, as before.
    fresh.usePlateDraft.getState().start('lunch', '2026-11-28');
    expect(fresh.usePlateDraft.getState().items).toEqual([]);
    expect(mockKv.has(PLATE_DRAFT_KV_KEY)).toBe(false);
  });

  it('does not restore over a plate already started in this run', async () => {
    usePlateDraft.getState().start('lunch', '2026-11-28');
    mockKv.set(PLATE_DRAFT_KV_KEY, valid);
    expect(await restorePlateDraft()).toBe(false);
    expect(usePlateDraft.getState().items).toEqual([]);
  });

  it('ignores and removes damaged or old-format data, and never throws', async () => {
    for (const bad of ['text', { items: [pollo] }, { ...valid, version: 2 }, { ...valid, items: [{ ...pollo, kcal: 'mucho' }] }]) {
      const fresh = freshStore();
      mockKv.set(PLATE_DRAFT_KV_KEY, bad);
      expect(await fresh.restorePlateDraft()).toBe(false);
      expect(fresh.usePlateDraft.getState().items).toEqual([]);
      expect(mockKv.has(PLATE_DRAFT_KV_KEY)).toBe(false);
    }
    const fresh = freshStore();
    expect(await fresh.restorePlateDraft()).toBe(false); // nothing kept
  });
});

describe('sanitizePlateDraft', () => {
  it('keeps a valid plate as it is, and drops unknown fields', () => {
    expect(sanitizePlateDraft(valid)).toEqual(valid);
    expect(sanitizePlateDraft({ ...valid, extra: 1, items: [{ ...pollo, extra: 1 }, agua] })).toEqual(valid);
  });

  it('rejects what is not a plate of this format', () => {
    expect(sanitizePlateDraft(null)).toBeNull();
    expect(sanitizePlateDraft([])).toBeNull();
    expect(sanitizePlateDraft({ ...valid, version: undefined })).toBeNull(); // older format, no version
    expect(sanitizePlateDraft({ ...valid, items: [] })).toBeNull();
    expect(sanitizePlateDraft({ ...valid, items: Array(PLATE_DRAFT_MAX + 1).fill(pollo) })).toBeNull();
    expect(sanitizePlateDraft({ ...valid, meal: 'brunch' })).toBeNull();
    expect(sanitizePlateDraft({ ...valid, date: '2026-02-30' })).toBeNull();
    expect(sanitizePlateDraft({ ...valid, date: 'ayer' })).toBeNull();
    expect(sanitizePlateDraft({ ...valid, items: [{ ...pollo, grams: -5 }] })).toBeNull();
    expect(sanitizePlateDraft({ ...valid, items: [{ ...pollo, quantity: 0 }] })).toBeNull();
    expect(sanitizePlateDraft({ ...valid, items: [{ ...pollo, group: 'candy' }] })).toBeNull();
    expect(sanitizePlateDraft({ ...valid, items: [{ ...pollo, name: 'x'.repeat(201) }] })).toBeNull();
    expect(sanitizePlateDraft({ ...valid, items: [{ ...pollo, sugar: Infinity }] })).toBeNull();
    expect(sanitizePlateDraft({ ...valid, items: [{ ...pollo, liquid: 'si' }] })).toBeNull();
  });
});
