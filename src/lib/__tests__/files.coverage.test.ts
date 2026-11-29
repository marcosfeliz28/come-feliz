/// <reference types="jest" />
/*
 * src/lib/files.ts: sharing a text file, picking a backup file (size limits, cancel), and the copy kept before a
 * restore. expo-file-system, the picker and the share sheet are faked in memory.
 */
const mockFs = {
  files: new Map<string, { text: string; size?: number | null }>(),
  dirs: new Set<string>(),
  created: [] as string[],
  deleteThrows: false,
  moveThrows: false,
};
jest.mock('expo-file-system', () => {
  class File {
    uri: string;
    constructor(base: unknown, name?: string) {
      const prefix = typeof base === 'string' ? base : (base as { uri: string }).uri;
      this.uri = name === undefined ? prefix : `${prefix.replace(/\/$/, '')}/${name}`;
    }
    get exists() {
      return mockFs.files.has(this.uri);
    }
    get size() {
      return mockFs.files.get(this.uri)?.size ?? null;
    }
    create() {
      mockFs.created.push(this.uri);
      mockFs.files.set(this.uri, { text: '' });
    }
    write(text: string) {
      mockFs.files.set(this.uri, { text });
    }
    async text() {
      return mockFs.files.get(this.uri)?.text ?? '';
    }
    delete() {
      if (mockFs.deleteThrows) throw new Error('delete failed');
      mockFs.files.delete(this.uri);
    }
    moveSync(dest: { uri: string }, opts?: { overwrite?: boolean }) {
      if (mockFs.moveThrows) throw new Error('move failed');
      if (mockFs.files.has(dest.uri) && !opts?.overwrite) throw new Error('exists');
      mockFs.files.set(dest.uri, mockFs.files.get(this.uri) as { text: string });
      mockFs.files.delete(this.uri);
      this.uri = dest.uri;
    }
  }
  class Directory {
    uri: string;
    constructor(base: { uri: string }, name: string) {
      this.uri = `${base.uri.replace(/\/$/, '')}/${name}`;
    }
    get exists() {
      return mockFs.dirs.has(this.uri);
    }
    create() {
      mockFs.dirs.add(this.uri);
    }
    delete() {
      if (mockFs.deleteThrows) throw new Error('delete failed');
      mockFs.dirs.delete(this.uri);
      for (const k of [...mockFs.files.keys()]) if (k.startsWith(`${this.uri}/`)) mockFs.files.delete(k);
    }
  }
  return { File, Directory, Paths: { cache: { uri: 'file:///cache' }, document: { uri: 'file:///doc' } } };
});
const mockPick = jest.fn();
jest.mock('expo-document-picker', () => ({ getDocumentAsync: (o: unknown) => mockPick(o) }));
jest.mock('expo-sharing', () => ({ isAvailableAsync: jest.fn(), shareAsync: jest.fn() }));

/* eslint-disable import/first -- jest.mock must come before the imports it affects */
import {
  clearStaleExports,
  commitAutoBackup,
  discardAutoBackup,
  MAX_BACKUP_BYTES,
  pickJsonFile,
  readAutoBackup,
  saveAutoBackup,
  shareTextFile,
} from '../files';
/* eslint-enable import/first */

const mockShare = jest.requireMock('expo-sharing') as { isAvailableAsync: jest.Mock; shareAsync: jest.Mock };

beforeEach(() => {
  jest.clearAllMocks();
  mockFs.files.clear();
  mockFs.dirs.clear();
  mockFs.created.length = 0;
  mockFs.deleteThrows = false;
  mockFs.moveThrows = false;
  mockShare.isAvailableAsync.mockResolvedValue(true);
});

describe('shareTextFile', () => {
  it('writes the file in the cache and opens the share sheet', async () => {
    await shareTextFile('respaldo.json', '{"a":1}', 'application/json', 'Respaldo');
    expect(mockShare.shareAsync).toHaveBeenCalledWith('file:///cache/exports/respaldo.json', { mimeType: 'application/json', dialogTitle: 'Respaldo' });
  });

  it('the temporary copy exists while the sheet is open and is deleted when it closes (E03)', async () => {
    let during: string | undefined;
    mockShare.shareAsync.mockImplementation(async () => {
      during = mockFs.files.get('file:///cache/exports/respaldo.json')?.text;
    });
    await shareTextFile('respaldo.json', '{"a":1}', 'application/json');
    expect(during).toBe('{"a":1}');
    expect(mockFs.files.has('file:///cache/exports/respaldo.json')).toBe(false);
  });

  it('is deleted too when the sheet fails or sharing is unavailable, and the original error surfaces', async () => {
    mockShare.shareAsync.mockRejectedValue(new Error('boom'));
    await expect(shareTextFile('a.csv', 'x', 'text/csv')).rejects.toThrow('boom');
    expect(mockFs.files.size).toBe(0);
    mockShare.isAvailableAsync.mockResolvedValue(false);
    await expect(shareTextFile('b.csv', 'x', 'text/csv')).rejects.toThrow('sharing_unavailable');
    expect(mockFs.files.size).toBe(0);
  });

  it('a clean-up that fails does not turn a successful share into an error', async () => {
    mockShare.shareAsync.mockResolvedValue(undefined);
    mockFs.deleteThrows = true;
    await expect(shareTextFile('a.csv', 'x', 'text/csv')).resolves.toBeUndefined();
  });

  it('clearStaleExports sweeps what an interrupted app left, and never throws', () => {
    mockFs.dirs.add('file:///cache/exports');
    mockFs.files.set('file:///cache/exports/old.csv', { text: 'x' });
    mockFs.files.set('file:///cache/other.json', { text: 'keep' });
    clearStaleExports();
    expect(mockFs.files.has('file:///cache/exports/old.csv')).toBe(false);
    expect(mockFs.files.has('file:///cache/other.json')).toBe(true);
    clearStaleExports(); // nothing there: fine
    mockFs.dirs.add('file:///cache/exports');
    mockFs.deleteThrows = true;
    expect(() => clearStaleExports()).not.toThrow();
  });

  it('where sharing is not available it fails with «sharing_unavailable» and shares nothing', async () => {
    mockShare.isAvailableAsync.mockResolvedValue(false);
    await expect(shareTextFile('a.csv', 'x', 'text/csv')).rejects.toThrow('sharing_unavailable');
    expect(mockShare.shareAsync).not.toHaveBeenCalled();
  });
});

describe('pickJsonFile', () => {
  it('cancelled, or no file chosen: null', async () => {
    mockPick.mockResolvedValue({ canceled: true, assets: null });
    expect(await pickJsonFile()).toBeNull();
    mockPick.mockResolvedValue({ canceled: false, assets: [] });
    expect(await pickJsonFile()).toBeNull();
    mockPick.mockResolvedValue({ canceled: false });
    expect(await pickJsonFile()).toBeNull();
  });

  it('returns the text of the chosen file', async () => {
    mockFs.files.set('file:///cache/b.json', { text: '{"ok":true}' });
    mockPick.mockResolvedValue({ canceled: false, assets: [{ uri: 'file:///cache/b.json', size: 11 }] });
    expect(await pickJsonFile()).toBe('{"ok":true}');
    // The cache copy made by the picker is deleted once read (E03).
    expect(mockFs.files.has('file:///cache/b.json')).toBe(false);
    expect(mockPick).toHaveBeenCalledWith({ type: ['application/json', 'text/plain', '*/*'], copyToCacheDirectory: true });
  });

  it('the size limit is exact: 20 MB is accepted, one byte more is «file_too_large» and the file is never read', async () => {
    mockFs.files.set('file:///cache/b.json', { text: 'x' });
    mockPick.mockResolvedValue({ canceled: false, assets: [{ uri: 'file:///cache/b.json', size: MAX_BACKUP_BYTES }] });
    expect(await pickJsonFile()).toBe('x');
    mockPick.mockResolvedValue({ canceled: false, assets: [{ uri: 'file:///cache/b.json', size: MAX_BACKUP_BYTES + 1 }] });
    await expect(pickJsonFile()).rejects.toThrow('file_too_large');
  });

  it('when the picker does not know the size, the file reports it, and then the text is measured', async () => {
    mockFs.files.set('file:///cache/c.json', { text: 'y', size: MAX_BACKUP_BYTES + 5 });
    mockPick.mockResolvedValue({ canceled: false, assets: [{ uri: 'file:///cache/c.json' }] });
    await expect(pickJsonFile()).rejects.toThrow('file_too_large');
    mockFs.files.set('file:///cache/d.json', { text: 'z'.repeat(MAX_BACKUP_BYTES + 1) });
    mockPick.mockResolvedValue({ canceled: false, assets: [{ uri: 'file:///cache/d.json' }] });
    await expect(pickJsonFile()).rejects.toThrow('file_too_large');
    mockFs.files.set('file:///cache/e.json', { text: 'small' });
    mockPick.mockResolvedValue({ canceled: false, assets: [{ uri: 'file:///cache/e.json' }] });
    expect(await pickJsonFile()).toBe('small');
  });
});

describe('the copy kept before a restore', () => {
  it('nothing saved yet: null', async () => {
    expect(await readAutoBackup()).toBeNull();
  });

  it('is saved in «respaldos», read back, and replaced by the next one', async () => {
    saveAutoBackup('{"v":1}');
    commitAutoBackup();
    expect(mockFs.dirs.has('file:///doc/respaldos')).toBe(true);
    expect(await readAutoBackup()).toBe('{"v":1}');
    saveAutoBackup('{"v":2}');
    commitAutoBackup();
    expect(await readAutoBackup()).toBe('{"v":2}');
    expect(mockFs.files.has('file:///doc/respaldos/antes-de-restaurar.json.tmp')).toBe(false);
  });

  it('a staged copy does not touch the previous copy until it is committed (E02)', async () => {
    saveAutoBackup('{"v":1}');
    commitAutoBackup();
    saveAutoBackup('{"v":2}');
    expect(await readAutoBackup()).toBe('{"v":1}');
    discardAutoBackup();
    expect(await readAutoBackup()).toBe('{"v":1}');
    expect(mockFs.files.has('file:///doc/respaldos/antes-de-restaurar.json.tmp')).toBe(false);
  });

  it('a commit that fails keeps the previous copy', async () => {
    saveAutoBackup('{"v":1}');
    commitAutoBackup();
    saveAutoBackup('{"v":2}');
    mockFs.moveThrows = true;
    expect(() => commitAutoBackup()).toThrow('move failed');
    expect(await readAutoBackup()).toBe('{"v":1}');
  });
});
