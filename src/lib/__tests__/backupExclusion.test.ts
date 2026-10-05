/// <reference types="jest" />
/*
 * The diary and the private photos stay out of the iPhone's iCloud backup (owner, 5 October 2026; Apple's
 * rule 5.1.3): the database folder and the three private folders are marked on iOS, nothing happens
 * elsewhere, and a failure on one path never stops the others nor the app.
 */
import { markExcluded, PRIVATE_FOLDERS, privateDataPaths, type BackupExclusionNative } from '../backupExclusion';

const DOCS = 'file:///var/mobile/Containers/Data/Application/ABC/Documents/';
const DB = 'file:///var/mobile/Containers/Data/Application/ABC/Documents/SQLite';

function fakeNative(fails: string[] = [], throws: string[] = []): BackupExclusionNative & { calls: string[] } {
  const calls: string[] = [];
  return {
    calls,
    excludeFromBackup: (path) => {
      calls.push(path);
      if (throws.includes(path)) throw new Error('boom');
      return !fails.includes(path);
    },
    isExcludedFromBackup: () => null,
  };
}

describe('backup exclusion (iCloud)', () => {
  it('covers the database and the progress, to-log and before-restore folders', () => {
    expect(PRIVATE_FOLDERS).toEqual(['progreso', 'por-anotar', 'respaldos']);
    expect(privateDataPaths(DOCS, DB)).toEqual([DB, `${DOCS}progreso`, `${DOCS}por-anotar`, `${DOCS}respaldos`]);
    // Without a trailing slash on the documents folder, and without a database folder.
    expect(privateDataPaths(DOCS.slice(0, -1), '')).toEqual([`${DOCS}progreso`, `${DOCS}por-anotar`, `${DOCS}respaldos`]);
  });

  it('marks every path on iOS', () => {
    const native = fakeNative();
    const paths = privateDataPaths(DOCS, DB);
    expect(markExcluded(native, 'ios', paths)).toEqual({ supported: true, marked: paths, failed: [] });
    expect(native.calls).toEqual(paths);
  });

  it('does nothing on Android, on the web or without the native module', () => {
    const native = fakeNative();
    expect(markExcluded(native, 'android', [DB])).toEqual({ supported: false, marked: [], failed: [] });
    expect(markExcluded(native, 'web', [DB])).toEqual({ supported: false, marked: [], failed: [] });
    expect(markExcluded(null, 'ios', [DB])).toEqual({ supported: false, marked: [], failed: [] });
    expect(native.calls).toEqual([]);
  });

  it('a path that fails or throws is reported, and the others are still marked', () => {
    const paths = privateDataPaths(DOCS, DB);
    const native = fakeNative([`${DOCS}progreso`], [DB]);
    const result = markExcluded(native, 'ios', paths);
    expect(result.failed).toEqual([DB, `${DOCS}progreso`]);
    expect(result.marked).toEqual([`${DOCS}por-anotar`, `${DOCS}respaldos`]);
  });
});
