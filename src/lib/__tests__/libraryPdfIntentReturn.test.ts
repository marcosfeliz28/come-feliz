import { startActivityAsync } from 'expo-intent-launcher';

import type { AppStateLike } from '../activityReturn';
import { LibraryPdfViewerBusyError, openLibraryPdf, type LibraryPdfPort } from '../libraryPdf';
import { createLibraryPdfQaController } from '../libraryPdfQa';
import { launchLibraryPdfView } from '../libraryPdfIntent';

jest.mock('expo-intent-launcher', () => ({ startActivityAsync: jest.fn() }));
jest.mock('../libraryPdfAndroid', () => ({ materializeBundledLibraryPdf: jest.fn() }));

const qa = 'com.marcosfeliz.comefeliz.qa';

function fakeAppState() {
  const listeners = new Set<(s: string) => void>();
  const appState: AppStateLike & { emit: (s: string) => void } = {
    currentState: 'active',
    addEventListener: (_t, l) => { listeners.add(l); return { remove: () => { listeners.delete(l); } }; },
    emit(state) { this.currentState = state; listeners.forEach((l) => l(state)); },
  };
  return appState;
}

describe('D1: QA PDF button never stays busy when the viewer never returns', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  function setup() {
    const appState = fakeAppState();
    const release = jest.fn(async () => undefined);
    const port: LibraryPdfPort = {
      materialize: jest.fn(async () => ({ contentUri: 'content://qa/cache/test.pdf', release })),
      launchView: (i) => launchLibraryPdfView(i, { appState, timeoutMs: 10_000, confirmMs: 700 }),
    };
    return { appState, release, port, controller: createLibraryPdfQaController(port) };
  }

  it('foreground return ends busy, releases the copied file once and allows reopening', async () => {
    const { appState, release, controller } = setup();
    let lateResult!: (v: { resultCode: number }) => void;
    (startActivityAsync as jest.Mock).mockReturnValueOnce(new Promise((resolve) => { lateResult = resolve; }));
    const first = controller.open('android', qa);
    await jest.advanceTimersByTimeAsync(0);
    appState.emit('background'); // Firefox comes up (and fails to render).
    await jest.advanceTimersByTimeAsync(30_000);
    expect(await controller.open('android', qa)).toEqual({ status: 'busy' });
    expect(release).not.toHaveBeenCalled();
    appState.emit('active');
    await jest.advanceTimersByTimeAsync(700);
    expect(await first).toEqual({ status: 'returned' });
    expect(release).toHaveBeenCalledTimes(1);
    lateResult({ resultCode: 0 }); // Native result arrives much later: ignored.
    await jest.advanceTimersByTimeAsync(0);
    expect(release).toHaveBeenCalledTimes(1);
    (startActivityAsync as jest.Mock).mockResolvedValueOnce({ resultCode: 0 });
    expect(await controller.open('android', qa)).toEqual({ status: 'returned' });
    expect(release).toHaveBeenCalledTimes(2);
  });

  it('times out quietly when the app never leaves the foreground', async () => {
    const { release, controller } = setup();
    (startActivityAsync as jest.Mock).mockReturnValueOnce(new Promise(() => undefined));
    const first = controller.open('android', qa);
    await jest.advanceTimersByTimeAsync(10_000);
    expect(await first).toEqual({ status: 'returned' });
    expect(release).toHaveBeenCalledTimes(1);
  });

  it('a late rejection after settling does not double-release', async () => {
    const { appState, release, controller } = setup();
    let fail!: (e: Error) => void;
    (startActivityAsync as jest.Mock).mockReturnValueOnce(new Promise((_r, reject) => { fail = reject; }));
    const first = controller.open('android', qa);
    await jest.advanceTimersByTimeAsync(0);
    appState.emit('background');
    appState.emit('active');
    await jest.advanceTimersByTimeAsync(700);
    expect(await first).toEqual({ status: 'returned' });
    fail(new Error('late'));
    await jest.advanceTimersByTimeAsync(0);
    expect(release).toHaveBeenCalledTimes(1);
  });

  it('an earlier viewer still holding the native slot is reported as viewer_busy, file cleaned', async () => {
    const { release, controller } = setup();
    (startActivityAsync as jest.Mock).mockRejectedValueOnce(Object.assign(new Error('already started'), { code: 'E_ACTIVITY_ALREADY_STARTED' }));
    expect(await controller.open('android', qa)).toEqual({ status: 'viewer_busy' });
    expect(release).toHaveBeenCalledTimes(1);
  });

  it('recognises the busy slot by its native message when the code is missing', async () => {
    const { controller } = setup();
    (startActivityAsync as jest.Mock).mockRejectedValueOnce(new Error("Call to function 'ExpoIntentLauncher.startActivity' has been rejected.\n→ Caused by: IntentLauncher activity is already started. You need to wait for its result before starting another activity."));
    expect(await controller.open('android', qa)).toEqual({ status: 'viewer_busy' });
  });

  it('a missing viewer is still unavailable', async () => {
    const { release, controller } = setup();
    (startActivityAsync as jest.Mock).mockRejectedValueOnce(new Error('ActivityNotFoundException'));
    expect(await controller.open('android', qa)).toEqual({ status: 'unavailable' });
    expect(release).toHaveBeenCalledTimes(1);
  });

  it('maps only the busy error to viewer_busy in the contract', async () => {
    const release = jest.fn(async () => undefined);
    const port: LibraryPdfPort = {
      materialize: async () => ({ contentUri: 'content://qa/x.pdf', release }),
      launchView: async () => { throw new LibraryPdfViewerBusyError(); },
    };
    expect(await openLibraryPdf('library-fixture-v1', port)).toEqual({ status: 'viewer_busy' });
  });
});
