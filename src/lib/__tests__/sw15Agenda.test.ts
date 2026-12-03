import { kvGet, kvSet } from '../../db/repo';
import { getActiveAppUserId } from '../accountState';
import { readSw15Agenda, sanitizeAgenda, writeSw15AgendaDay } from '../sw15Agenda';

jest.mock('../../db/repo', () => ({ kvGet: jest.fn(), kvSet: jest.fn() }));
jest.mock('../accountState', () => ({ getActiveAppUserId: jest.fn() }));

const values = new Map<string, unknown>();
beforeEach(() => {
  jest.clearAllMocks();
  values.clear();
  (kvGet as jest.Mock).mockImplementation(async (key: string) => values.get(key));
  jest.mocked(kvSet).mockImplementation(async (key: string, value: unknown) => { values.set(key, value); });
  jest.mocked(getActiveAppUserId).mockResolvedValue('owner-a');
});

test('accepts only actual ISO calendar days and short routine IDs', () => {
  expect(sanitizeAgenda({ '2026-12-03': 'one', '2026-02-30': 'two', '2026-12-04': {}, '2026-12-05': 'a,b' })).toEqual({ '2026-12-03': 'one' });
});

test('writes only to the owner scope, serializes choices, and can remove one day', async () => {
  await Promise.all([writeSw15AgendaDay('owner-a', '2026-12-03', 'one'), writeSw15AgendaDay('owner-a', '2026-12-04', 'two')]);
  expect(await readSw15Agenda('owner-a')).toEqual({ '2026-12-03': 'one', '2026-12-04': 'two' });
  expect(await readSw15Agenda('owner-b')).toEqual({});
  await writeSw15AgendaDay('owner-a', '2026-12-03', null);
  expect(await readSw15Agenda('owner-a')).toEqual({ '2026-12-04': 'two' });
});

test('denies a stale owner and malformed selections without writing', async () => {
  await expect(writeSw15AgendaDay('owner-b', '2026-12-03', 'one')).rejects.toThrow();
  await expect(writeSw15AgendaDay('owner-a', '2026-02-30', 'one')).rejects.toThrow();
  expect(kvSet).not.toHaveBeenCalled();
});
