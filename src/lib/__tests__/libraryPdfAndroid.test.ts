import { resolveLibraryPdf } from '../libraryPdf';
import { LIBRARY_PDF_STALE_MS, materializeBundledLibraryPdf, pruneStaleLibraryPdfCopies } from '../libraryPdfAndroid';

const mockFromModule = jest.fn();
const mockCopy = jest.fn();
const mockDirectory = jest.fn();
const mockTarget = { exists: false, contentUri: 'content://app/cache/synthetic.pdf', delete: jest.fn() };
jest.mock('expo-asset', () => ({ Asset: { fromModule: (...args: unknown[]) => mockFromModule(...args) } }));
jest.mock('expo-file-system', () => ({
  Paths: { cache: 'file:///private/cache/' },
  Directory: function (...args: unknown[]) { return mockDirectory(...args); },
  File: function (...args: unknown[]) { return args.length === 1 ? { copy: mockCopy } : mockTarget; },
}));
jest.mock('../../../assets/library/library-fixture-v1.pdf', () => 1);


const fixture = resolveLibraryPdf('library-fixture-v1')!;
beforeEach(() => {
  jest.clearAllMocks();
  mockTarget.exists = false;
  mockTarget.contentUri = 'content://app/cache/synthetic.pdf';
  mockTarget.delete.mockImplementation(() => { mockTarget.exists = false; });
  mockDirectory.mockReturnValue({ exists: true, list: () => [] });
  mockCopy.mockImplementation(async () => { mockTarget.exists = true; });
});

it('rejects HTTP/Metro and never downloads or opens a URI', async () => {
  const downloadAsync = jest.fn();
  mockFromModule.mockReturnValue({ uri: 'https://example.invalid/fixture.pdf', localUri: null, downloadAsync });
  await expect(materializeBundledLibraryPdf(fixture)).rejects.toThrow('library_pdf_not_bundled');
  expect(downloadAsync).not.toHaveBeenCalled();
  expect(mockCopy).not.toHaveBeenCalled();
});

it.each(['content://other.app/fixture.pdf', 'ftp://example.invalid/fixture.pdf', 'data:application/pdf;base64,AAAA'])(
  'refuses non-file scheme %s without extracting or copying',
  async (uri) => {
    const downloadAsync = jest.fn();
    mockFromModule.mockReturnValue({ uri, localUri: null, downloadAsync });
    await expect(materializeBundledLibraryPdf(fixture)).rejects.toThrow('library_pdf_not_bundled');
    expect(downloadAsync).not.toHaveBeenCalled();
    expect(mockCopy).not.toHaveBeenCalled();
  },
);

it('prunes only copies older than an hour before a new launch, never the recent ones', async () => {
  const now = 10 * LIBRARY_PDF_STALE_MS;
  const stale = { lastModified: now - LIBRARY_PDF_STALE_MS - 1, delete: jest.fn() };
  const recent = { lastModified: now - 60_000, delete: jest.fn() };
  const unknown = { lastModified: null, delete: jest.fn() };
  const locked = { lastModified: 0, delete: jest.fn(() => { throw new Error('busy'); }) };
  const after = { lastModified: 0, delete: jest.fn() };
  pruneStaleLibraryPdfCopies({ list: () => [stale, recent, unknown, locked, after] } as never, now);
  expect(stale.delete).toHaveBeenCalledTimes(1);
  expect(recent.delete).not.toHaveBeenCalled();
  expect(unknown.delete).not.toHaveBeenCalled();
  expect(after.delete).toHaveBeenCalledTimes(1);
  expect(() => pruneStaleLibraryPdfCopies({ list: () => { throw new Error('gone'); } } as never, now)).not.toThrow();
});

it('materialize prunes the existing cache folder first', async () => {
  const old = { lastModified: 1, delete: jest.fn() };
  mockDirectory.mockReturnValue({ exists: true, list: () => [old] });
  mockFromModule.mockReturnValue({ uri: 'assets_library_libraryfixturev1', localUri: 'file:///embedded/asset.pdf' });
  await materializeBundledLibraryPdf(fixture);
  expect(old.delete).toHaveBeenCalledTimes(1);
});

it('copies only local fixture and deletes its private copy upon release (failure path)', async () => {
  mockFromModule.mockReturnValue({ uri: 'assets_library_libraryfixturev1', localUri: 'file:///embedded/asset.pdf' });
  const lease = await materializeBundledLibraryPdf(fixture);
  expect(lease.contentUri).toBe(mockTarget.contentUri);
  expect(mockDirectory).toHaveBeenCalledWith('file:///private/cache/', 'library-pdf');
  expect(mockCopy).toHaveBeenCalledWith(mockTarget, { overwrite: true });
  expect(mockTarget.delete).not.toHaveBeenCalled();
  await lease.release();
  expect(mockTarget.delete).toHaveBeenCalledTimes(1);
});

it.each([
  ['a bare res/raw resource name', 'assets_library_libraryfixturev1'],
  ['an android_res URI', 'file:///android_res/raw/assets_library_libraryfixturev1.pdf'],
])('extracts the embedded release asset from %s before copying it', async (_label, uri) => {
  const asset: { uri: string; localUri: string | null; downloadAsync: jest.Mock } = {
    uri,
    localUri: null,
    downloadAsync: jest.fn(async () => {
      asset.localUri = 'file:///data/user/0/app/cache/ExponentAsset-abc.pdf';
      return asset;
    }),
  };
  mockFromModule.mockReturnValue(asset);
  const lease = await materializeBundledLibraryPdf(fixture);
  expect(asset.downloadAsync).toHaveBeenCalledTimes(1);
  expect(mockCopy).toHaveBeenCalledWith(mockTarget, { overwrite: true });
  expect(lease.contentUri).toBe(mockTarget.contentUri);
});

it('rejects an embedded asset that still has no local file after extraction', async () => {
  mockFromModule.mockReturnValue({ uri: 'assets_library_libraryfixturev1', localUri: null, downloadAsync: jest.fn(async () => undefined) });
  await expect(materializeBundledLibraryPdf(fixture)).rejects.toThrow('library_pdf_not_bundled');
  expect(mockCopy).not.toHaveBeenCalled();
});

it('deletes a failed temporary copy without masking the failure', async () => {
  mockFromModule.mockReturnValue({ uri: 'file:///embedded/synthetic.pdf', localUri: 'file:///embedded/synthetic.pdf' });
  mockCopy.mockImplementationOnce(async () => {
    mockTarget.exists = true;
    throw new Error('copy-failed');
  });
  await expect(materializeBundledLibraryPdf(fixture)).rejects.toThrow('copy-failed');
  expect(mockTarget.delete).toHaveBeenCalledTimes(1);
});
