/// <reference types="jest" />
import { runRestore, type RestoreSteps } from '../restoreFlow';

const mockRestore = jest.fn();
jest.mock('../backup', () => ({ restoreBackupKeepingCopy: (...a: unknown[]) => mockRestore(...a) }));

const steps = (over: Partial<RestoreSteps> = {}): RestoreSteps => ({
  keepCopy: jest.fn(),
  finishCopy: jest.fn(),
  setUndoMarker: jest.fn(async () => undefined),
  refresh: jest.fn(async () => undefined),
  ...over,
});

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  mockRestore.mockResolvedValue({ undoAvailable: true, copyError: false });
});

describe('runRestore (E01)', () => {
  it('asks the restore to refuse when no safety copy can be made, when the app requires it', async () => {
    await runRestore({}, steps({ requireCopy: true }));
    expect(mockRestore.mock.calls[0][3]).toEqual({ requireCopy: true });
    await runRestore({}, steps());
    expect(mockRestore.mock.calls[1][3]).toEqual({ requireCopy: undefined });
  });

  it('all fine: no warnings and the marker set', async () => {
    const s = steps();
    expect(await runRestore({}, s)).toEqual({ undoAvailable: true, warnings: [] });
    expect(s.setUndoMarker).toHaveBeenCalledWith(true);
    expect(s.refresh).toHaveBeenCalled();
  });

  it('the restore itself failing throws, and nothing after it runs', async () => {
    mockRestore.mockRejectedValue(new Error('boom'));
    const s = steps();
    await expect(runRestore({}, s)).rejects.toThrow('boom');
    expect(s.setUndoMarker).not.toHaveBeenCalled();
    expect(s.refresh).not.toHaveBeenCalled();
  });

  it('a marker failure after the restore is a warning, and the refresh still runs', async () => {
    const s = steps({ setUndoMarker: jest.fn().mockRejectedValue(new Error('kv')) });
    const r = await runRestore({}, s);
    expect(r.warnings).toEqual(['marker']);
    expect(r.undoAvailable).toBe(false);
    expect(s.refresh).toHaveBeenCalled();
  });

  it('a session refresh failure is a warning, not a «failed»', async () => {
    const r = await runRestore({}, steps({ refresh: jest.fn().mockRejectedValue(new Error('load')) }));
    expect(r).toEqual({ undoAvailable: true, warnings: ['refresh'] });
  });

  it('an undo copy that could not be finalised is a warning and clears the marker', async () => {
    mockRestore.mockResolvedValue({ undoAvailable: false, copyError: true });
    const s = steps();
    const r = await runRestore({}, s);
    expect(r).toEqual({ undoAvailable: false, warnings: ['copy'] });
    expect(s.setUndoMarker).toHaveBeenCalledWith(false);
  });

  it('several later failures are all reported', async () => {
    mockRestore.mockResolvedValue({ undoAvailable: false, copyError: true });
    const r = await runRestore(
      {},
      steps({ setUndoMarker: jest.fn().mockRejectedValue(new Error('a')), refresh: jest.fn().mockRejectedValue(new Error('b')) }),
    );
    expect(r.warnings).toEqual(['copy', 'marker', 'refresh']);
  });
});
