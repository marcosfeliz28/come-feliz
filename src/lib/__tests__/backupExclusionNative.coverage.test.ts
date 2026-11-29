/// <reference types="jest" />
/* eslint-disable @typescript-eslint/no-require-imports -- the platform changes per test, so the module is loaded fresh */
/*
 * src/lib/backupExclusionNative.ts: on iPhone the database and private folders are marked as not for iCloud;
 * elsewhere nothing happens; a failure never throws and is reported as «setup».
 */
const mockDirs = new Set<string>();
const mockCreated: string[] = [];
let mockCreateThrows = false;
const mockNative = { excludeFromBackup: jest.fn(), isExcludedFromBackup: jest.fn() };
let mockNativeModule: typeof mockNative | null = mockNative;

type Mod = typeof import('../backupExclusionNative');
function load(os: string, dbDir: unknown = 'file:///db/SQLite'): Mod {
  let mod!: Mod;
  jest.isolateModules(() => {
    jest.doMock('react-native', () => ({ Platform: { OS: os } }));
    jest.doMock('expo', () => ({ requireOptionalNativeModule: () => mockNativeModule }));
    jest.doMock('expo-sqlite', () => ({ defaultDatabaseDirectory: dbDir }));
    jest.doMock('expo-file-system', () => ({
      Paths: { document: { uri: 'file:///doc/' } },
      Directory: class {
        uri: string;
        constructor(base: { uri: string }, name: string) {
          this.uri = `${base.uri}${name}`;
        }
        get exists() {
          return mockDirs.has(this.uri);
        }
        create() {
          if (mockCreateThrows) throw new Error('read-only');
          mockCreated.push(this.uri);
          mockDirs.add(this.uri);
        }
      },
    }));
    mod = require('../backupExclusionNative') as Mod;
  });
  return mod;
}

beforeEach(() => {
  jest.clearAllMocks();
  mockDirs.clear();
  mockCreated.length = 0;
  mockCreateThrows = false;
  mockNativeModule = mockNative;
  mockNative.excludeFromBackup.mockReturnValue(true);
});

describe('excludePrivateDataFromICloud', () => {
  it('not on iPhone: unsupported, nothing created or marked', () => {
    for (const os of ['android', 'web']) {
      const m = load(os);
      expect(m.excludePrivateDataFromICloud()).toEqual({ supported: false, marked: [], failed: [] });
      expect(m.lastExclusion()).toEqual({ supported: false, marked: [], failed: [] });
    }
    expect(mockNative.excludeFromBackup).not.toHaveBeenCalled();
    expect(mockCreated).toEqual([]);
  });

  it('on iPhone: creates the missing private folders and marks the database folder and each private folder', () => {
    mockDirs.add('file:///doc/progreso');
    const m = load('ios');
    const res = m.excludePrivateDataFromICloud();
    expect(mockCreated).toEqual(['file:///doc/por-anotar', 'file:///doc/respaldos']);
    expect(res).toEqual({
      supported: true,
      marked: ['file:///db/SQLite', 'file:///doc/progreso', 'file:///doc/por-anotar', 'file:///doc/respaldos'],
      failed: [],
    });
    expect(m.lastExclusion()).toBe(res);
  });

  it('a path the native module refuses is reported as failed, the rest are still marked', () => {
    mockNative.excludeFromBackup.mockImplementation((p: string) => p !== 'file:///doc/respaldos');
    const res = load('ios').excludePrivateDataFromICloud();
    expect(res.failed).toEqual(['file:///doc/respaldos']);
    expect(res.marked).toHaveLength(3);
  });

  it('an unknown database folder (null) is skipped, not marked as an empty path', () => {
    const res = load('ios', null).excludePrivateDataFromICloud();
    expect(res.marked).toEqual(['file:///doc/progreso', 'file:///doc/por-anotar', 'file:///doc/respaldos']);
  });

  it('an older build without the native module: unsupported but the folders are still created', () => {
    mockNativeModule = null;
    const res = load('ios').excludePrivateDataFromICloud();
    expect(res).toEqual({ supported: false, marked: [], failed: [] });
    expect(mockCreated).toHaveLength(3);
  });

  it('a folder that cannot be created never throws: «setup» failed, keeping whether the module exists', () => {
    mockCreateThrows = true;
    expect(load('ios').excludePrivateDataFromICloud()).toEqual({ supported: true, marked: [], failed: ['setup'] });
    mockNativeModule = null;
    expect(load('ios').excludePrivateDataFromICloud()).toEqual({ supported: false, marked: [], failed: ['setup'] });
  });

  it('lastExclusion is null before the first call', () => {
    expect(load('ios').lastExclusion()).toBeNull();
  });
});
