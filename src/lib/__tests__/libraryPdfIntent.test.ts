import { startActivityAsync } from 'expo-intent-launcher';

import { LibraryPdfViewerBusyError, LIBRARY_PDF_VIEW_FLAGS, openLibraryPdf, type LibraryPdfPort } from '../libraryPdf';
import { createLibraryPdfQaController } from '../libraryPdfQa';
import { launchLibraryPdfView, LIBRARY_PDF_LAUNCH_GUARD_MS, setExternalViewerForTests } from '../libraryPdfIntent';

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

beforeEach(() => {
  (startActivityAsync as jest.Mock).mockReset();
  // The tests below are the fallback for builds without the app's module (modules/external-viewer).
  setExternalViewerForTests(null);
});
afterAll(() => setExternalViewerForTests(undefined));

describe('fallback: expo-intent-launcher (QA 35: Firefox never returned, every later tap was «viewer busy»)', () => {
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

describe('the app\'s own viewer module (QA 52 item 10: Android 10 opened the PDF only once)', () => {
  const viewAsync = jest.fn<Promise<void>, [string, string]>();
  beforeEach(() => {
    viewAsync.mockReset();
    setExternalViewerForTests({ viewAsync });
  });

  it('the fallback reproduces the defect: once the launcher keeps its result slot, every later tap is viewer_busy', async () => {
    setExternalViewerForTests(null);
    const { controller } = setup();
    // Android 10: the first launch opens the viewer but its result never frees the native slot.
    (startActivityAsync as jest.Mock)
      .mockResolvedValueOnce({ resultCode: 0 })
      .mockRejectedValue(Object.assign(new Error('already started'), { code: 'E_ACTIVITY_ALREADY_STARTED' }));
    expect(await controller.open('android', qa)).toEqual({ status: 'opened' });
    expect(await controller.open('android', qa)).toEqual({ status: 'viewer_busy' });
    expect(await controller.open('android', qa)).toEqual({ status: 'viewer_busy' });
  });

  it('with the module every tap opens the viewer, and the result slot of the launcher is never used', async () => {
    const { controller, release } = setup();
    viewAsync.mockResolvedValue(undefined);
    for (let i = 0; i < 5; i++) expect(await controller.open('android', qa)).toEqual({ status: 'opened' });
    expect(viewAsync).toHaveBeenCalledTimes(5);
    expect(viewAsync).toHaveBeenCalledWith('content://qa/cache/test.pdf', 'application/pdf');
    expect(startActivityAsync).not.toHaveBeenCalled();
    expect(release).not.toHaveBeenCalled();
  });

  it('a missing viewer is still unavailable and its copy is cleaned', async () => {
    const { controller, release } = setup();
    viewAsync.mockRejectedValueOnce(new Error('No Activity found to handle Intent'));
    expect(await controller.open('android', qa)).toEqual({ status: 'unavailable' });
    expect(release).toHaveBeenCalledTimes(1);
    viewAsync.mockResolvedValueOnce(undefined);
    expect(await controller.open('android', qa)).toEqual({ status: 'opened' });
  });

  it('a module call that never settles still re-enables the button after the guard', async () => {
    jest.useFakeTimers();
    try {
      const { controller } = setup();
      viewAsync.mockReturnValueOnce(new Promise(() => undefined));
      const first = controller.open('android', qa);
      await jest.advanceTimersByTimeAsync(LIBRARY_PDF_LAUNCH_GUARD_MS);
      expect(await first).toEqual({ status: 'opened' });
      viewAsync.mockResolvedValueOnce(undefined);
      expect(await controller.open('android', qa)).toEqual({ status: 'opened' });
    } finally {
      jest.useRealTimers();
    }
  });
});

describe('modules/external-viewer (autolinked local Android module)', () => {
  /* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins; the app's tsconfig has no Node types */
  const { readFileSync } = require('node:fs') as { readFileSync(p: string, enc: string): string };
  const { join } = require('node:path') as { join(...parts: string[]): string };
  /* eslint-enable @typescript-eslint/no-require-imports */
  const dir = join(process.cwd(), 'modules/external-viewer');

  it('registers the ExternalViewer module that src/lib/libraryPdfIntent.ts looks up', () => {
    const config = JSON.parse(readFileSync(join(dir, 'expo-module.config.json'), 'utf8')) as { platforms: string[]; android: { modules: string[] } };
    expect(config.platforms).toEqual(['android']);
    expect(config.android.modules).toEqual(['expo.modules.externalviewer.ExternalViewerModule']);
    const kt = readFileSync(join(dir, 'android/src/main/java/expo/modules/externalviewer/ExternalViewerModule.kt'), 'utf8');
    expect(kt).toContain('Name("ExternalViewer")');
    expect(kt).toContain('AsyncFunction("viewAsync")');
  });

  it('starts the viewer without waiting for a result, in a new task, with only the read grant', () => {
    const kt = readFileSync(join(dir, 'android/src/main/java/expo/modules/externalviewer/ExternalViewerModule.kt'), 'utf8');
    expect(kt).toContain('context.startActivity(intent)');
    expect(kt).not.toMatch(/startActivityForResult\(/);
    expect(kt).toContain('Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_GRANT_READ_URI_PERMISSION');
    expect(readFileSync(join(dir, 'android/src/main/AndroidManifest.xml'), 'utf8')).not.toContain('uses-permission');
  });
});
