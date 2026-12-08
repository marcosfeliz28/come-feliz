export const LIBRARY_PDF_MIME = 'application/pdf' as const;
export const ANDROID_VIEW_ACTION = 'android.intent.action.VIEW' as const;
export const FLAG_GRANT_READ_URI_PERMISSION = 1;
/**
 * Android `Intent.FLAG_ACTIVITY_NEW_TASK`. expo-intent-launcher always uses startActivityForResult and keeps one
 * pending promise until the launched Activity returns; a viewer in its own task (Firefox on the QA ZTE) may never
 * return, so every later launch failed with E_ACTIVITY_ALREADY_STARTED. For a new-task launch Android sends
 * RESULT_CANCELED at once, so the native call settles immediately and holds nothing.
 */
export const FLAG_ACTIVITY_NEW_TASK = 0x10000000;
export const LIBRARY_PDF_VIEW_FLAGS = FLAG_ACTIVITY_NEW_TASK | FLAG_GRANT_READ_URI_PERMISSION;

export type LibraryPdfId = 'library-fixture-v1';

export type LibraryPdfDescriptor = {
  id: LibraryPdfId;
  assetKey: LibraryPdfId;
  fileName: string;
  mimeType: typeof LIBRARY_PDF_MIME;
};

export type LibraryPdfIntent = {
  action: typeof ANDROID_VIEW_ACTION;
  data: string;
  type: typeof LIBRARY_PDF_MIME;
  flags: number;
};

export type LibraryPdfLease = {
  contentUri: string;
  release: () => Promise<void>;
};

export type LibraryPdfPort = {
  materialize: (descriptor: LibraryPdfDescriptor) => Promise<LibraryPdfLease>;
  launchView: (intent: LibraryPdfIntent) => Promise<void>;
};

export type LibraryPdfOpenResult =
  | { status: 'opened' }
  | { status: 'not_allowed' }
  | { status: 'viewer_busy' }
  | { status: 'unavailable' };

/**
 * expo-intent-launcher still holds the result slot of an earlier launch. It happened on every second tap on Android 10
 * (QA 52 item 10); builds with the app's own module (modules/external-viewer, src/lib/libraryPdfIntent.ts) do not use
 * that slot. Kept for older builds, so a stuck slot is reported as such and never as a missing viewer.
 */
export class LibraryPdfViewerBusyError extends Error {
  constructor() {
    super('library_pdf_viewer_busy');
    this.name = 'LibraryPdfViewerBusyError';
  }
}

const CATALOG: Record<LibraryPdfId, LibraryPdfDescriptor> = {
  'library-fixture-v1': {
    id: 'library-fixture-v1',
    assetKey: 'library-fixture-v1',
    fileName: 'come-feliz-library-fixture-v1.pdf',
    mimeType: LIBRARY_PDF_MIME,
  },
};

export function resolveLibraryPdf(id: string): LibraryPdfDescriptor | null {
  return Object.prototype.hasOwnProperty.call(CATALOG, id) ? CATALOG[id as LibraryPdfId] : null;
}

/** Returns a status only; the UI owns the localized text (src/i18n, diagnostics.pdfQa*). */
export async function openLibraryPdf(
  id: string,
  port: LibraryPdfPort,
): Promise<LibraryPdfOpenResult> {
  const descriptor = resolveLibraryPdf(id);
  if (!descriptor) return { status: 'not_allowed' };

  let lease: LibraryPdfLease | null = null;
  try {
    lease = await port.materialize(descriptor);
    if (!lease.contentUri.startsWith('content://')) throw new Error('library_pdf_non_content_uri');

    await port.launchView({
      action: ANDROID_VIEW_ACTION,
      data: lease.contentUri,
      type: LIBRARY_PDF_MIME,
      flags: LIBRARY_PDF_VIEW_FLAGS,
    });

    // The launch settles before the viewer reads the file, so the copy is NOT released here: the Android
    // adapter deletes stale copies (older than an hour) at the next materialize.
    return { status: 'opened' };
  } catch (error) {
    if (lease) {
      try { await lease.release(); } catch { /* Cleanup failure must not reject the UI action. */ }
    }
    return { status: error instanceof LibraryPdfViewerBusyError ? 'viewer_busy' : 'unavailable' };
  }
}
