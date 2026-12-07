import { openLibraryPdf, type LibraryPdfPort } from './libraryPdf';

export function libraryPdfQaEnabled(platform: string, applicationId: string | null): boolean {
  return platform === 'android' && applicationId === 'com.marcosfeliz.comefeliz.qa';
}

/** One controller per mounted button; the native launch settles at once (new-task launch, src/lib/libraryPdf.ts). */
export function createLibraryPdfQaController(port: LibraryPdfPort) {
  let busy = false;
  return {
    async open(platform: string, applicationId: string | null) {
      if (!libraryPdfQaEnabled(platform, applicationId)) return { status: 'disabled' as const };
      if (busy) return { status: 'busy' as const };
      busy = true;
      try {
        return await openLibraryPdf('library-fixture-v1', port);
      } finally {
        busy = false;
      }
    },
  };
}
