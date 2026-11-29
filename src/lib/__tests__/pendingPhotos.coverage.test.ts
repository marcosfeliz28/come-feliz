/// <reference types="jest" />
/*
 * src/lib/pendingPhotos.ts, the part that pendingPhotos.test.ts does not reach: saving a photo to log later
 * (its row carries the date and the meal in the file prefix), listing without the file names, and deleting.
 */
jest.mock('../photoStore', () => {
  const store = { add: jest.fn(), list: jest.fn(), remove: jest.fn() };
  return { createPhotoStore: () => store, mockStore: store };
});
const mockInsert = jest.fn();
jest.mock('../../db/repo', () => ({
  insertPendingPhoto: (...a: unknown[]) => mockInsert(...a),
  listPendingPhotoRows: jest.fn(),
  deletePendingPhotoRow: jest.fn(),
}));

/* eslint-disable import/first -- jest.mock must come before the imports it affects */
import { addPendingPhoto, deletePendingPhoto, listPendingPhotos, pendingPhotoUri } from '../pendingPhotos';
/* eslint-enable import/first */

const mockStore = (jest.requireMock('../photoStore') as { mockStore: { add: jest.Mock; list: jest.Mock; remove: jest.Mock } }).mockStore;

beforeEach(() => jest.clearAllMocks());

describe('addPendingPhoto', () => {
  it('names the file after the day and the meal, and inserts the row with that file', async () => {
    mockStore.add.mockImplementation(async (_s, _p, insert: (f: string) => Promise<number>) => void (await insert('2026-11-29-lunch-1.jpg')));
    mockInsert.mockResolvedValue(5);
    const source = { uri: 'file:///cache/x.jpg', width: 3000, height: 2000 };
    await addPendingPhoto(source, '2026-11-29', 'lunch');
    expect(mockStore.add).toHaveBeenCalledWith(source, '2026-11-29-lunch', expect.any(Function));
    expect(mockInsert).toHaveBeenCalledWith('2026-11-29', 'lunch', '2026-11-29-lunch-1.jpg');
  });

  it('a failure saving the photo reaches the caller', async () => {
    mockStore.add.mockRejectedValue(new Error('disk full'));
    await expect(addPendingPhoto({ uri: 'u', width: 1, height: 1 }, '2026-11-29', 'snack')).rejects.toThrow('disk full');
  });
});

describe('listPendingPhotos', () => {
  it('keeps id, date, meal and uri only (never the stored file name)', async () => {
    mockStore.list.mockResolvedValue([{ id: 1, date: '2026-11-28', meal: 'dinner', uri: 'file:///a.jpg', file: 'secret-name.jpg' }]);
    expect(await listPendingPhotos()).toEqual([{ id: 1, date: '2026-11-28', meal: 'dinner', uri: 'file:///a.jpg' }]);
  });

  it('empty when nothing is waiting', async () => {
    mockStore.list.mockResolvedValue([]);
    expect(await listPendingPhotos()).toEqual([]);
    expect(await pendingPhotoUri('1')).toBeNull();
  });
});

describe('deletePendingPhoto', () => {
  it('asks the store to remove it', async () => {
    mockStore.remove.mockResolvedValue(undefined);
    const photo = { id: 2, date: '2026-11-28', meal: 'lunch' as const, uri: 'file:///b.jpg' };
    await deletePendingPhoto(photo);
    expect(mockStore.remove).toHaveBeenCalledWith(photo);
  });
});
