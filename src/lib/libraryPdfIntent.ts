import { startActivityAsync } from 'expo-intent-launcher';
import { AppState } from 'react-native';

import { awaitActivityReturn, type ActivityReturnDeps } from './activityReturn';
import { LibraryPdfViewerBusyError, type LibraryPdfIntent, type LibraryPdfPort } from './libraryPdf';
import { materializeBundledLibraryPdf } from './libraryPdfAndroid';

const ALREADY_STARTED = 'E_ACTIVITY_ALREADY_STARTED';

export async function launchLibraryPdfView(
  intent: LibraryPdfIntent,
  deps: ActivityReturnDeps = { appState: AppState },
): Promise<void> {
  // startActivityAsync uses startActivityForResult: it settles on Activity return,
  // not at launch, and some viewers (Firefox on a ZTE, QA) return late or never.
  // So this also settles when the app is back in front or after a timeout
  // (awaitActivityReturn). Canceled is an ordinary Back/return, not a missing viewer.
  try {
    await awaitActivityReturn(
      () => startActivityAsync(intent.action, {
        data: intent.data,
        type: intent.type,
        flags: intent.flags,
      }),
      deps,
    );
  } catch (error) {
    // expo-modules-core keeps the legacy code through FunctionCallException; the message is a fallback.
    const e = error as { code?: unknown; message?: unknown } | null;
    if (e?.code === ALREADY_STARTED || (typeof e?.message === 'string' && /activity is already started/i.test(e.message))) {
      throw new LibraryPdfViewerBusyError();
    }
    throw error;
  }
}

export const androidLibraryPdfPort: LibraryPdfPort = {
  materialize: materializeBundledLibraryPdf,
  launchView: launchLibraryPdfView,
};
