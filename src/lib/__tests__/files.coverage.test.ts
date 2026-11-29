/// <reference types="jest" />
/*
 * src/lib/files.ts: sharing a text file, picking a backup file (size limits, cancel), and the copy kept before a
 * restore. expo-file-system, the picker and the share sheet are faked in memory.
 */
const mockFs = {
  files: new Map<string, { text: string; size?: number | null }>(),
  dirs: new Set<string>(),
  created: [] as string[],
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
  }
  return { File, Directory, Paths: { cache: { uri: 'file:///cache' }, document: { uri: 'file:///doc' } } };
});
const mockPick = jest.fn();
jest.mock('expo-document-picker', () => ({ getDocumentAsync: (o: unknown) => mockPick(o) }));
jest.mock('expo-sharing', () => ({ isAvailableAsync: jest.fn(), shareAsync: jest.fn() }));

/* eslint-disable import/first -- jest.mock must come before the imports it affects */
import { MAX_BACKUP_BYTES, pickJsonFile, readAutoBackup, saveAutoBackup, shareTextFile } from '../files';
/* eslint-enable import/first */

const mockShare = jest.requireMock('expo-sharing') as { isAvailableAsync: jest.Mock; shareAsync: jest.Mock };

beforeEach(() => {
  jest.clearAllMocks();
  mockFs.files.clear();
  mockFs.dirs.clear();
  mockFs.created.length = 0;
  mockShare.isAvailableAsync.mockResolvedValue(true);
});

describe('shareTextFile', () => {
  it('writes the file in the cache and opens the share sheet', async () => {
    await shareTextFile('respaldo.json', '{"a":1}', 'application/json', 'Respaldo');
    expect(mockFs.files.get('file:///cache/respaldo.json')?.text).toBe('{"a":1}');
    expect(mockShare.shareAsync).toHaveBeenCalledWith('file:///cache/respaldo.json', { mimeType: 'application/json', dialogTitle: 'Respaldo' });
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
    expect(mockFs.dirs.has('file:///doc/respaldos')).toBe(true);
    expect(await readAutoBackup()).toBe('{"v":1}');
    saveAutoBackup('{"v":2}');
    expect(await readAutoBackup()).toBe('{"v":2}');
  });
});
