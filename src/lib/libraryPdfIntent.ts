import { requireOptionalNativeModule } from 'expo';
import { startActivityAsync } from 'expo-intent-launcher';

import { withHeavyMediaReleased } from './heavyMedia';
import { LibraryPdfViewerBusyError, type LibraryPdfIntent, type LibraryPdfPort } from './libraryPdf';
import { materializeBundledLibraryPdf } from './libraryPdfAndroid';

const ALREADY_STARTED = 'E_ACTIVITY_ALREADY_STARTED';
/** Only a guard so the button never spins forever; with FLAG_ACTIVITY_NEW_TASK the native call settles at once. */
export const LIBRARY_PDF_LAUNCH_GUARD_MS = 5_000;

/**
 * The app's own Android module (modules/external-viewer): a plain startActivity with the read grant, no result slot.
 * QA 52 item 10: on Android 10 expo-intent-launcher's single result slot stayed taken after the first viewer (its
 * onActivityResult never arrived, or arrived before the slot was stored), so every later tap was «viewer busy» until
 * the app was killed; JS cannot free that slot. Null in a build without the module: the launcher is used as before.
 */
export type ExternalViewerNative = { viewAsync(uri: string, mimeType: string): Promise<void> };

let viewer: ExternalViewerNative | null | undefined;

function externalViewer(): ExternalViewerNative | null {
  if (viewer === undefined) viewer = requireOptionalNativeModule<ExternalViewerNative>('ExternalViewer');
  return viewer;
}

/** Tests: a fake module, none (null), or back to the real lookup (undefined). */
export function setExternalViewerForTests(fake: ExternalViewerNative | null | undefined): void {
  viewer = fake;
}

export async function launchLibraryPdfView(intent: LibraryPdfIntent, guardMs = LIBRARY_PDF_LAUNCH_GUARD_MS): Promise<void> {
  // intent.flags carries FLAG_ACTIVITY_NEW_TASK (and the read grant): the viewer runs in its own task. With the app's
  // module nothing waits for a result. Without it (older build), Android should answer RESULT_CANCELED at once and free
  // the launcher's slot; canceled is not a failure. A missing viewer rejects either way.
  const native = externalViewer();
  let guard: ReturnType<typeof setTimeout> | undefined;
  try {
    // The app's images are let go while the viewer covers it (src/lib/heavyMedia.ts): the viewer opens in its own
    // task, so the call settles at once and the images stay released until the person comes back.
    await withHeavyMediaReleased(() => Promise.race([
      native
        ? native.viewAsync(intent.data, intent.type)
        : startActivityAsync(intent.action, { data: intent.data, type: intent.type, flags: intent.flags }),
      new Promise<void>((resolve) => { guard = setTimeout(resolve, guardMs); }),
    ]), { untilReturn: true });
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
