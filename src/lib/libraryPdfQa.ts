import { openLibraryPdf, type LibraryPdfLocale, type LibraryPdfPort } from './libraryPdf';

export function libraryPdfQaEnabled(platform: string, applicationId: string | null): boolean {
  return platform === 'android' && applicationId === 'com.marcosfeliz.comefeliz.qa';
}

/** One controller per mounted button; the native port resolves only after Activity return. */
export function createLibraryPdfQaController(port: LibraryPdfPort) {
  let busy = false;
  return {
    async open(platform: string, applicationId: string | null, locale: LibraryPdfLocale) {
      if (!libraryPdfQaEnabled(platform, applicationId)) return { status: 'disabled' as const };
      if (busy) return { status: 'busy' as const };
      busy = true;
      try {
        const result = await openLibraryPdf('library-fixture-v1', locale, port);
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