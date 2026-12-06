import { startActivityAsync } from 'expo-intent-launcher';

import type { LibraryPdfIntent, LibraryPdfPort } from './libraryPdf';
import { materializeBundledLibraryPdf } from './libraryPdfAndroid';

export async function launchLibraryPdfView(intent: LibraryPdfIntent): Promise<void> {
  // startActivityAsync uses startActivityForResult: it settles on Activity return,
  // not at launch. Canceled is an ordinary Back/return, not a missing viewer.
  await startActivityAsync(intent.action, {
    data: intent.data,
    type: intent.type,
    flags: intent.flags,
  });
}

export const androidLibraryPdfPort: LibraryPdfPort = {
  materialize: materializeBundledLibraryPdf,
  launchView: launchLibraryPdfView,
};
