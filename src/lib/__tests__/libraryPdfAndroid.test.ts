import { resolveLibraryPdf } from '../libraryPdf';
import { materializeBundledLibraryPdf } from '../libraryPdfAndroid';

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
  mockDirectory.mockReturnValue({ exists: true });
  mockCopy.mockImplementation(async () => { mockTarget.exists = true; });
});

it('rejects HTTP/Metro and never downloads or opens a URI', async () => {
  const downloadAsync = jest.fn();
  mockFromModule.mockReturnValue({ uri: 'https://example.invalid/fixture.pdf', localUri: null, downloadAsync });
  await expect(materializeBundledLibraryPdf(fixture)).rejects.toThrow('library_pdf_not_bundled');
  expect(downloadAsync).not.toHaveBeenCalled();
  expect(mockCopy).not.toHaveBeenCalled();
});

it('copies only local fixture and deletes its private copy upon release', async () => {
  mockFromModule.mockReturnValue({ uri: 'https://example.invalid/unused', localUri: 'file:///embedded/asset.pdf' });
  const lease = await materializeBundledLibraryPdf(fixture);
  expect(lease.contentUri).toBe(mockTarget.contentUri);
  expect(mockDirectory).toHaveBeenCalledWith('file:///private/cache/', 'library-pdf');
  expect(mockCopy).toHaveBeenCalledWith(mockTarget, { overwrite: true });
  expect(mockTarget.delete).not.toHaveBeenCalled();
  await lease.release();
  expect(mockTarget.delete).toHaveBeenCalledTimes(1);
});

it('deletes a failed temporary copy without masking the failure', async () => {
  mockFromModule.mockReturnValue({ uri: 'file:///embedded/synthetic.pdf', localUri: null });
  mockCopy.mockImplementationOnce(async () => {
    mockTarget.exists = true;
    throw new Error('copy-failed');
  });
  await expect(materializeBundledLibraryPdf(fixture)).rejects.toThrow('copy-failed');
  expect(mockTarget.delete).toHaveBeenCalledTimes(1);
});
