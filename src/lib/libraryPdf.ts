export const LIBRARY_PDF_MIME = 'application/pdf' as const;
export const ANDROID_VIEW_ACTION = 'android.intent.action.VIEW' as const;
export const FLAG_GRANT_READ_URI_PERMISSION = 1;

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
  | { status: 'opened'; release: () => Promise<void> }
  | { status: 'not_allowed' }
  | { status: 'viewer_busy' }
  | { status: 'unavailable' };

/**
 * The native launcher still holds the result slot of an earlier viewer that never returned (Android keeps it
 * until that Activity finishes). Not a missing viewer: the UI asks to close the open one instead.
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

function once(action: () => Promise<void>): () => Promise<void> {
  let done = false;
  return async () => {
    if (done) return;
    done = true;
    await action();
  };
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

    const release = once(lease.release);
    await port.launchView({
      action: ANDROID_VIEW_ACTION,
      data: lease.contentUri,
      type: LIBRARY_PDF_MIME,
      flags: FLAG_GRANT_READ_URI_PERMISSION,
    });

    // The consumer owns the lease. The Android adapter resolves when the viewer
    // returns, when the app is back in the foreground or after a timeout with the
    // app in front (src/lib/activityReturn.ts); then the QA controller releases the file.
    return { status: 'opened', release };
  } catch (error) {
    if (lease) {
      try { await once(lease.release)(); } catch { /* Cleanup failure must not reject the UI action. */ }
    }
    return { status: error instanceof LibraryPdfViewerBusyError ? 'viewer_busy' : 'unavailable' };
  }
}
