import {
  ANDROID_VIEW_ACTION,
  FLAG_ACTIVITY_NEW_TASK,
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
    const result = await openLibraryPdf('library-fixture-v1', port);

    expect(result.status).toBe('opened');
    expect(port.launchView).toHaveBeenCalledWith({
      action: ANDROID_VIEW_ACTION,
      data: 'content://comefeliz.qa/library/fixture.pdf',
      type: LIBRARY_PDF_MIME,
      flags: FLAG_ACTIVITY_NEW_TASK | FLAG_GRANT_READ_URI_PERMISSION,
    });
    expect(FLAG_ACTIVITY_NEW_TASK | FLAG_GRANT_READ_URI_PERMISSION).toBe(0x10000001);
  });

  it('never deletes the copy after a launch: the viewer reads it after the call returns', async () => {
    const { port, release } = fakePort();
    expect(await openLibraryPdf('library-fixture-v1', port)).toEqual({ status: 'opened' });
    expect(release).not.toHaveBeenCalled();
  });

  it('fails closed for a non-content URI', async () => {
    const release = jest.fn(async () => undefined);
    const { port } = fakePort({
      materialize: jest.fn(async () => ({ contentUri: 'file:///cache/fixture.pdf', release })),
    });
    expect(await openLibraryPdf('library-fixture-v1', port)).toEqual({
      status: 'unavailable',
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
    const result = await openLibraryPdf('library-fixture-v1', port);
    expect(result).toEqual({
      status: 'unavailable',
    });
    expect(release).toHaveBeenCalledTimes(1);
  });

  it('returns localized allowlist failures', async () => {
    const { port } = fakePort();
    expect(await openLibraryPdf('unknown', port)).toEqual({
      status: 'not_allowed',
    });
    expect(await openLibraryPdf('unknown', port)).toEqual({
      status: 'not_allowed',
    });
    expect(port.materialize).not.toHaveBeenCalled();
  });
});
