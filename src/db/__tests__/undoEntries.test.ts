jest.mock('../../db', () => jest.requireActual('../../testSupport/sqliteDb').dbModule());

import { addEntry, getEntriesForDate, undoEntries } from '../repo';
import {
  closeTestDb,
  forceNextEntryDeleteNoChanges,
  openTestDb,
} from '../../testSupport/sqliteDb';

const TODAY = '2026-11-29';
const YESTERDAY = '2026-11-28';

const entry = (date: string, name: string) => ({
  date,
  meal: 'lunch' as const,
  foodKey: `test:${name}`,
  name,
  brand: null,
  grams: 100,
  servingLabel: '1',
  quantity: 1,
  kcal: 100,
  protein: 1,
  carbs: 1,
  fat: 1,
});

beforeEach(openTestDb);
afterEach(closeTestDb);

describe('verified diary undo', () => {
  it('removes only C and preserves witnesses A today and B yesterday', async () => {
    const a = await addEntry(entry(TODAY, 'A'));
    const b = await addEntry(entry(YESTERDAY, 'B'));
    const c = await addEntry(entry(YESTERDAY, 'C'));

    expect(new Set([a, b, c]).size).toBe(3);
    await undoEntries([c]);

    expect((await getEntriesForDate(TODAY)).map((item) => item.id)).toEqual([a]);
    expect((await getEntriesForDate(YESTERDAY)).map((item) => item.id)).toEqual([b]);
    // A second read represents reopening the selected date: SQLite, not stale component state, is authoritative.
    expect((await getEntriesForDate(YESTERDAY)).map((item) => item.id)).toEqual([b]);
  });

  it('rolls back and reports failure when native DELETE changes zero rows', async () => {
    const a = await addEntry(entry(TODAY, 'A'));
    const b = await addEntry(entry(YESTERDAY, 'B'));
    const c = await addEntry(entry(YESTERDAY, 'C'));

    forceNextEntryDeleteNoChanges();
    await expect(undoEntries([c])).rejects.toThrow('undo_delete_failed');

    expect((await getEntriesForDate(TODAY)).map((item) => item.id)).toEqual([a]);
    expect((await getEntriesForDate(YESTERDAY)).map((item) => item.id)).toEqual([b, c]);
  });

  it('rejects a stale or malformed token without deleting either witness', async () => {
    const a = await addEntry(entry(TODAY, 'A'));
    const b = await addEntry(entry(YESTERDAY, 'B'));

    await expect(undoEntries([Number.MAX_SAFE_INTEGER])).rejects.toThrow('undo_entries_missing');
    await expect(undoEntries([b, b])).rejects.toThrow('undo_invalid_entry_ids');

    expect((await getEntriesForDate(TODAY)).map((item) => item.id)).toEqual([a]);
    expect((await getEntriesForDate(YESTERDAY)).map((item) => item.id)).toEqual([b]);
  });
});
