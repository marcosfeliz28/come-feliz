import {
  ANDROID_VIEW_ACTION,
  FLAG_GRANT_READ_URI_PERMISSION,
  LIBRARY_PDF_MIME,
  openLibraryPdf,
  resolveLibraryPdf,
  type LibraryPdfPort,
} from '../libraryPdf';

function fakePort(overrides: Partial<LibraryPdfPort> = {}) {
  const release = jest.fn(async () => undefined);
  const port: LibraryPdfPort = {
    materialize: jest.fn(async () => ({ contentUri: 'content://comefeliz.qa/library/fixture.pdf', release })),
    launchView: jest.fn(async () => undefined),
    ...overrides,
  };
  return { port, release };
}

describe('Library PDF contract', () => {
  it('allows only the bundled synthetic fixture', () => {
    expect(resolveLibraryPdf('library-fixture-v1')?.mimeType).toBe('application/pdf');
    expect(resolveLibraryPdf('https://example.com/book.pdf')).toBeNull();
    expect(resolveLibraryPdf('file:///sdcard/private.pdf')).toBeNull();
  });

  it('launches ACTION_VIEW with a read-only content URI and exact MIME', async () => {
    const { port } = fakePort();
    const result = await openLibraryPdf('library-fixture-v1', 'es', port);

    expect(result.status).toBe('opened');
    expect(port.launchView).toHaveBeenCalledWith({
      action: ANDROID_VIEW_ACTION,
      data: 'content://comefeliz.qa/library/fixture.pdf',
      type: LIBRARY_PDF_MIME,
      flags: FLAG_GRANT_READ_URI_PERMISSION,
    });
  });

  it('does not clean the lease while the external viewer may still be reading', async () => {
    const { port, release } = fakePort();
    const result = await openLibraryPdf('library-fixture-v1', 'es', port);
    expect(release).not.toHaveBeenCalled();
    expect(result.status).toBe('opened');
    if (result.status === 'opened') await result.release();
    expect(release).toHaveBeenCalledTimes(1);
  });

  it('releases at most once', async () => {
    const { port, release } = fakePort();
    const result = await openLibraryPdf('library-fixture-v1', 'es', port);
    if (result.status !== 'opened') throw new Error('expected opened');
    await result.release();
    await result.release();
    expect(release).toHaveBeenCalledTimes(1);
  });

  it('fails closed for a non-content URI', async () => {
    const release = jest.fn(async () => undefined);
    const { port } = fakePort({
      materialize: jest.fn(async () => ({ contentUri: 'file:///cache/fixture.pdf', release })),
    });
    expect(await openLibraryPdf('library-fixture-v1', 'es', port)).toEqual({
      status: 'unavailable',
      message: 'No hay un lector de PDF disponible. Instala uno e inténtalo de nuevo.',
    });
    expect(port.launchView).not.toHaveBeenCalled();
    expect(release).toHaveBeenCalledTimes(1);
  });

  it('cleans immediately when no viewer handles ACTION_VIEW', async () => {
    const { port, release } = fakePort({
      launchView: jest.fn(async () => {
        throw new Error('ActivityNotFoundException');
      }),
    });
    const result = await openLibraryPdf('library-fixture-v1', 'en', port);
    expect(result).toEqual({
      status: 'unavailable',
      message: 'No PDF reader is available. Install one and try again.',
    });
    expect(release).toHaveBeenCalledTimes(1);
  });

  it('returns localized allowlist failures', async () => {
    const { port } = fakePort();
    expect(await openLibraryPdf('unknown', 'es', port)).toEqual({
      status: 'not_allowed',
      message: 'Este documento no está autorizado para abrirse desde Biblioteca.',
    });
    expect(await openLibraryPdf('unknown', 'en', port)).toEqual({
      status: 'not_allowed',
      message: 'This document is not allowed to open from Library.',
    });
    expect(port.materialize).not.toHaveBeenCalled();
  });
});
