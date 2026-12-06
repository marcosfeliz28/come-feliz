import { startActivityAsync } from 'expo-intent-launcher';

import { LibraryPdfViewerBusyError, type LibraryPdfIntent, type LibraryPdfPort } from './libraryPdf';
import { materializeBundledLibraryPdf } from './libraryPdfAndroid';

const ALREADY_STARTED = 'E_ACTIVITY_ALREADY_STARTED';
/** Only a guard so the button never spins forever; with FLAG_ACTIVITY_NEW_TASK the native call settles at once. */
export const LIBRARY_PDF_LAUNCH_GUARD_MS = 5_000;

export async function launchLibraryPdfView(intent: LibraryPdfIntent, guardMs = LIBRARY_PDF_LAUNCH_GUARD_MS): Promise<void> {
  // intent.flags carries FLAG_ACTIVITY_NEW_TASK: Android answers RESULT_CANCELED immediately, so the launcher's
  // single pending result slot is freed whatever the viewer does. Canceled is not a failure; a missing viewer rejects.
  let guard: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([
      startActivityAsync(intent.action, { data: intent.data, type: intent.type, flags: intent.flags }),
      new Promise<void>((resolve) => { guard = setTimeout(resolve, guardMs); }),
    ]);
  } catch (error) {
    // expo-modules-core keeps the legacy code through FunctionCallException; the message is a fallback.
    const e = error as { code?: unknown; message?: unknown } | null;
    if (e?.code === ALREADY_STARTED || (typeof e?.message === 'string' && /activity is already started/i.test(e.message))) {
      throw new LibraryPdfViewerBusyError();
    }
    throw error;
  } finally {
    clearTimeout(guard);
  }
}

export const androidLibraryPdfPort: LibraryPdfPort = {
  materialize: materializeBundledLibraryPdf,
  launchView: launchLibraryPdfView,
};
