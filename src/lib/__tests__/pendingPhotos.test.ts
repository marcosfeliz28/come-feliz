/// <reference types="jest" />
/*
 * A photo saved to log later reaches the photo and search screens by its id, and the file is looked
 * up among this phone's saved photos: a link can't bring in another image (security review,
 * 3 October 2026). The store of saved photos is simulated here (jest.mock is hoisted above the import).
 */
import { pendingPhotoUri } from '../pendingPhotos';

const mockSaved = [
  { id: 3, date: '2026-10-02', meal: 'lunch', uri: 'file:///doc/por-anotar/3.jpg' },
  { id: 12, date: '2026-10-03', meal: 'dinner', uri: 'file:///doc/por-anotar/12.jpg' },
];
const mockState = { fail: false };
jest.mock('../../db/repo', () => ({}));
jest.mock('../photoStore', () => ({
  createPhotoStore: () => ({
    list: async () => {
      if (mockState.fail) throw new Error('no files');
      return mockSaved;
    },
  }),
}));


describe('a saved photo, by its id', () => {
  it('the id of a saved photo gives its file', async () => {
    expect(await pendingPhotoUri('3')).toBe('file:///doc/por-anotar/3.jpg');
    expect(await pendingPhotoUri('12')).toBe('file:///doc/por-anotar/12.jpg');
  });

  it('anything else gives nothing: unknown ids, addresses, other folders, other types', async () => {
    for (const bad of ['4', '0', '03', '-3', '3.0', ' 3', '', 'https://attacker.test/x.jpg', 'file:///doc/progreso/1.jpg', '../3', '9'.repeat(17)]) {
      expect(await pendingPhotoUri(bad)).toBeNull();
    }
    expect(await pendingPhotoUri(undefined)).toBeNull();
    expect(await pendingPhotoUri(['3'])).toBeNull();
    expect(await pendingPhotoUri(3)).toBeNull();
  });

  it('if the saved photos cannot be read, nothing is shown (the screen falls back to taking a new photo)', async () => {
    mockState.fail = true;
    expect(await pendingPhotoUri('3')).toBeNull();
    mockState.fail = false;
  });
});
