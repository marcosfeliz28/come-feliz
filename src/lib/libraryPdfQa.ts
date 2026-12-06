import { openLibraryPdf, type LibraryPdfPort } from './libraryPdf';

export function libraryPdfQaEnabled(platform: string, applicationId: string | null): boolean {
  return platform === 'android' && applicationId === 'com.marcosfeliz.comefeliz.qa';
}

/** One controller per mounted button; the native port resolves on Activity return, on foreground return or on timeout. */
export function createLibraryPdfQaController(port: LibraryPdfPort) {
  let busy = false;
  return {
    async open(platform: string, applicationId: string | null) {
      if (!libraryPdfQaEnabled(platform, applicationId)) return { status: 'disabled' as const };
      if (busy) return { status: 'busy' as const };
      busy = true;
      try {
        const result = await openLibraryPdf('library-fixture-v1', port);
        if (result.status === 'opened') {
          await result.release();
          return { status: 'returned' as const };
        }
        return result;
      } finally {
        busy = false;
      }
    },
  };
}
