import { startActivityAsync } from 'expo-intent-launcher';

import { LibraryPdfViewerBusyError, LIBRARY_PDF_VIEW_FLAGS, openLibraryPdf, type LibraryPdfPort } from '../libraryPdf';
import { createLibraryPdfQaController } from '../libraryPdfQa';
import { launchLibraryPdfView, LIBRARY_PDF_LAUNCH_GUARD_MS } from '../libraryPdfIntent';

jest.mock('expo-intent-launcher', () => ({ startActivityAsync: jest.fn() }));
jest.mock('../libraryPdfAndroid', () => ({ materializeBundledLibraryPdf: jest.fn() }));

const qa = 'com.marcosfeliz.comefeliz.qa';
const intent = { action: 'android.intent.action.VIEW', data: 'content://qa/test.pdf', type: 'application/pdf', flags: LIBRARY_PDF_VIEW_FLAGS } as const;

function setup() {
  const release = jest.fn(async () => undefined);
  const port: LibraryPdfPort = {
    materialize: jest.fn(async () => ({ contentUri: 'content://qa/cache/test.pdf', release })),
    launchView: (i) => launchLibraryPdfView(i),
  };
  return { release, port, controller: createLibraryPdfQaController(port) };
}

beforeEach(() => (startActivityAsync as jest.Mock).mockReset());

describe('native intent adapter (QA 35: Firefox never returned, every later tap was «viewer busy»)', () => {
  it('launches in a new task with the read grant, so the native result slot is freed at once', async () => {
    (startActivityAsync as jest.Mock).mockResolvedValue({ resultCode: 0 }); // Android: RESULT_CANCELED for a new-task launch.
    await launchLibraryPdfView(intent);
    expect(startActivityAsync).toHaveBeenCalledWith(intent.action, { data: intent.data, type: 'application/pdf', flags: 0x10000001 });
  });

  it('a viewer that never returns does not block the next taps and the copy is never deleted under it', async () => {
    const { release, controller } = setup();
    // Firefox case: the viewer stays alive and shows nothing; the new-task launch still answers immediately.
    (startActivityAsync as jest.Mock).mockResolvedValue({ resultCode: 0 });
    expect(await controller.open('android', qa)).toEqual({ status: 'opened' });
    expect(await controller.open('android', qa)).toEqual({ status: 'opened' });
    expect(await controller.open('android', qa)).toEqual({ status: 'opened' });
    expect(startActivityAsync).toHaveBeenCalledTimes(3);
    expect(release).not.toHaveBeenCalled();
  });

  it('never leaves the button spinning if the native call does not settle', async () => {
    jest.useFakeTimers();
    try {
      const { release, controller } = setup();
      (startActivityAsync as jest.Mock).mockReturnValueOnce(new Promise(() => undefined));
      const first = controller.open('android', qa);
      await jest.advanceTimersByTimeAsync(LIBRARY_PDF_LAUNCH_GUARD_MS);
      expect(await first).toEqual({ status: 'opened' });
      expect(release).not.toHaveBeenCalled();
    } finally {
      jest.useRealTimers();
    }
  });

  it('a missing viewer is still unavailable and its copy is cleaned', async () => {
    const { release, controller } = setup();
    (startActivityAsync as jest.Mock).mockRejectedValueOnce(new Error('ActivityNotFoundException'));
    expect(await controller.open('android', qa)).toEqual({ status: 'unavailable' });
    expect(release).toHaveBeenCalledTimes(1);
  });

  it('a stuck native slot is reported as viewer_busy (code or native message), copy cleaned', async () => {
    const { release, controller } = setup();
    (startActivityAsync as jest.Mock).mockRejectedValueOnce(Object.assign(new Error('already started'), { code: 'E_ACTIVITY_ALREADY_STARTED' }));
    expect(await controller.open('android', qa)).toEqual({ status: 'viewer_busy' });
    expect(release).toHaveBeenCalledTimes(1);
    (startActivityAsync as jest.Mock).mockRejectedValueOnce(new Error("Call to function 'ExpoIntentLauncher.startActivity' has been rejected.\n→ Caused by: IntentLauncher activity is already started. You need to wait for its result before starting another activity."));
    expect(await controller.open('android', qa)).toEqual({ status: 'viewer_busy' });
  });

  it('maps only the busy error to viewer_busy in the contract', async () => {
    const port: LibraryPdfPort = {
      materialize: async () => ({ contentUri: 'content://qa/x.pdf', release: async () => undefined }),
      launchView: async () => { throw new LibraryPdfViewerBusyError(); },
    };
    expect(await openLibraryPdf('library-fixture-v1', port)).toEqual({ status: 'viewer_busy' });
  });
});
