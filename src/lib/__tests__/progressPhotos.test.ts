/// <reference types="jest" />
/*
 * Progress photos (improvement 5): the copy is re-encoded (no metadata) into the app's own folder,
 * and the rows and the files always match. expo-file-system, the image re-encoder and the database
 * rows are simulated in memory here: the real file system is checked on a phone (pending).
 */
const mockFiles = new Map<string, string>();
const mockRows: { id: number; date: string; file: string }[] = [];
const mockState = { nextId: 1, failInsert: false, encoded: 0 };

jest.mock('expo-file-system', () => {
  class MockFile {
    uri: string;
    constructor(dirOrUri: { uri: string } | string, name?: string) {
      this.uri = typeof dirOrUri === 'string' ? dirOrUri : `${dirOrUri.uri}/${name}`;
    }
    get name() {
      return this.uri.split('/').pop() ?? '';
    }
    get exists() {
      return mockFiles.has(this.uri);
    }
    delete() {
      mockFiles.delete(this.uri);
    }
    move(target: MockFile) {
      mockFiles.set(target.uri, mockFiles.get(this.uri) ?? '');
      mockFiles.delete(this.uri);
    }
  }
  class MockDirectory {
    uri: string;
    constructor(parent: { uri: string }, name: string) {
      this.uri = `${parent.uri}/${name}`;
    }
    get exists() {
      return true;
    }
    create() {}
    list() {
      return [...mockFiles.keys()].filter((k) => k.startsWith(`${this.uri}/`)).map((k) => new MockFile(k));
    }
  }
  return { File: MockFile, Directory: MockDirectory, Paths: { document: { uri: 'doc' } } };
});

jest.mock('expo-image-manipulator', () => ({
  SaveFormat: { JPEG: 'jpeg' },
  ImageManipulator: {
    manipulate: (uri: string) => {
      const context = {
        resize: () => context,
        renderAsync: async () => ({
          saveAsync: async () => {
            mockState.encoded++;
            const out = `cache/encoded-${mockState.encoded}.jpg`;
            mockFiles.set(out, `re-encoded ${uri}`);
            return { uri: out };
          },
        }),
      };
      return context;
    },
  },
}));

jest.mock('../../db/repo', () => ({
  insertProgressPhoto: async (date: string, file: string) => {
    if (mockState.failInsert) throw new Error('disk full');
    const id = mockState.nextId++;
    mockRows.push({ id, date, file });
    return id;
  },
  listProgressPhotoRows: async () => [...mockRows],
  deleteProgressPhotoRow: async (id: number) => {
    const i = mockRows.findIndex((r) => r.id === id);
    if (i >= 0) mockRows.splice(i, 1);
  },
}));

/* eslint-disable import/first -- jest.mock must come before the imports it affects */
import { addProgressPhoto, deleteProgressPhoto, listProgressPhotos } from '../progressPhotos';

beforeEach(() => {
  mockFiles.clear();
  mockRows.length = 0;
  Object.assign(mockState, { nextId: 1, failInsert: false, encoded: 0 });
});

describe('progress photos (improvement 5)', () => {
  it('saves a re-encoded copy in the app folder (not the original) with its row', async () => {
    mockFiles.set('gallery/IMG_1.jpg', 'original with GPS');
    await addProgressPhoto({ uri: 'gallery/IMG_1.jpg', width: 4000, height: 3000 }, '2026-10-01');
    const photos = await listProgressPhotos();
    expect(photos).toHaveLength(1);
    expect(photos[0].date).toBe('2026-10-01');
    expect(photos[0].uri.startsWith('doc/progreso/2026-10-01-')).toBe(true);
    expect(mockFiles.get(photos[0].uri)).toBe('re-encoded gallery/IMG_1.jpg');
    // The original stays where it was; the temporary encoded file was moved, not copied.
    expect(mockFiles.get('gallery/IMG_1.jpg')).toBe('original with GPS');
    expect([...mockFiles.keys()].some((k) => k.startsWith('cache/'))).toBe(false);
  });

  it('if the row can’t be saved, the file is removed too', async () => {
    mockState.failInsert = true;
    await expect(addProgressPhoto({ uri: 'gallery/IMG_2.jpg', width: 100, height: 100 }, '2026-10-01')).rejects.toThrow('disk full');
    expect([...mockFiles.keys()].filter((k) => k.startsWith('doc/progreso/'))).toEqual([]);
  });

  it('the list repairs itself: rows without a file are dropped, files without a row are deleted', async () => {
    mockRows.push({ id: 7, date: '2026-09-01', file: 'missing.jpg' }, { id: 8, date: '2026-09-15', file: 'kept.jpg' });
    mockFiles.set('doc/progreso/kept.jpg', 'x');
    mockFiles.set('doc/progreso/stray.jpg', 'x');
    const photos = await listProgressPhotos();
    expect(photos.map((p) => p.id)).toEqual([8]);
    expect(mockRows.map((r) => r.id)).toEqual([8]);
    expect(mockFiles.has('doc/progreso/stray.jpg')).toBe(false);
    expect(mockFiles.has('doc/progreso/kept.jpg')).toBe(true);
  });

  it('deleting removes the row and the file', async () => {
    await addProgressPhoto({ uri: 'gallery/IMG_3.jpg', width: 100, height: 100 }, '2026-10-01');
    const [photo] = await listProgressPhotos();
    await deleteProgressPhoto(photo);
    expect(mockRows).toEqual([]);
    expect(mockFiles.has(photo.uri)).toBe(false);
  });
});
