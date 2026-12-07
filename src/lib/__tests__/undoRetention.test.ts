/// <reference types="jest" />
/*
 * The copy kept before a restore («Deshacer la restauración») is deleted after 30 days, or when the person confirms
 * they no longer need it (security audit of 7 December 2026).
 */
import { discardUndoCopy, expireUndoCopy, undoCopyExpired, UNDO_COPY_RETENTION_MS, type UndoRetentionDeps } from '../undoRetention';

const NOW = Date.UTC(2026, 11, 7, 12, 0, 0);
const iso = (ms: number) => new Date(ms).toISOString();

const deps = (marker: unknown, over: Partial<UndoRetentionDeps> = {}): UndoRetentionDeps & { calls: string[] } => {
  const calls: string[] = [];
  return {
    calls,
    readMarker: async () => marker,
    clearMarker: async () => void calls.push('marker'),
    deleteCopy: () => void calls.push('file'),
    ...over,
  };
};

beforeEach(() => jest.spyOn(console, 'warn').mockImplementation(() => undefined));
afterEach(() => jest.restoreAllMocks());

describe('undoCopyExpired', () => {
  it('is 30 days exactly', () => {
    expect(UNDO_COPY_RETENTION_MS).toBe(30 * 24 * 3600 * 1000);
    expect(undoCopyExpired(iso(NOW - UNDO_COPY_RETENTION_MS + 1), NOW)).toBe(false);
    expect(undoCopyExpired(iso(NOW - UNDO_COPY_RETENTION_MS), NOW)).toBe(true);
    expect(undoCopyExpired(iso(NOW - 1000), NOW)).toBe(false);
  });

  it('treats a missing, unreadable or future marker as expired (nothing could say how old the copy is)', () => {
    for (const marker of [null, undefined, 5, {}, 'yesterday', '', iso(NOW + 60_000)]) expect(undoCopyExpired(marker, NOW)).toBe(true);
  });
});

describe('expireUndoCopy (app start)', () => {
  it('keeps a recent copy and touches nothing', async () => {
    const d = deps(iso(NOW - 29 * 24 * 3600 * 1000));
    expect(await expireUndoCopy(NOW, d)).toBe('kept');
    expect(d.calls).toEqual([]);
  });

  it('deletes the file first and then the marker once the copy is 30 days old', async () => {
    const d = deps(iso(NOW - 31 * 24 * 3600 * 1000));
    expect(await expireUndoCopy(NOW, d)).toBe('deleted');
    expect(d.calls).toEqual(['file', 'marker']);
  });

  it('deletes an orphan copy whose marker is gone', async () => {
    const d = deps(null);
    expect(await expireUndoCopy(NOW, d)).toBe('deleted');
    expect(d.calls).toEqual(['file', 'marker']);
  });

  it('keeps the marker when the file cannot be deleted, so the next start tries again, and never throws', async () => {
    const d = deps(iso(NOW - 40 * 24 * 3600 * 1000), { deleteCopy: () => { throw new Error('busy'); } });
    expect(await expireUndoCopy(NOW, d)).toBe('failed');
    expect(d.calls).toEqual([]);
    const unreadable = deps(null, { readMarker: async () => { throw new Error('db'); } });
    expect(await expireUndoCopy(NOW, unreadable)).toBe('failed');
  });
});

describe('discardUndoCopy («ya no necesito deshacer»)', () => {
  it('deletes the file and the marker', async () => {
    const d = deps(iso(NOW));
    await discardUndoCopy(d);
    expect(d.calls).toEqual(['file', 'marker']);
  });

  it('throws and keeps the marker when the file stays, so «Deshacer» is still offered', async () => {
    const d = deps(iso(NOW), { deleteCopy: () => { throw new Error('busy'); } });
    await expect(discardUndoCopy(d)).rejects.toThrow('busy');
    expect(d.calls).toEqual([]);
  });
});
