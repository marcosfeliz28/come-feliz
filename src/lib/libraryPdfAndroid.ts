import { Asset } from 'expo-asset';
import { Directory, File, Paths } from 'expo-file-system';

import type { LibraryPdfDescriptor, LibraryPdfLease } from './libraryPdf';

const ASSET_MODULES = {
  'library-fixture-v1': require('../../assets/library/library-fixture-v1.pdf'),
} as const;

export async function materializeBundledLibraryPdf(
  descriptor: LibraryPdfDescriptor,
): Promise<LibraryPdfLease> {
  const moduleId = ASSET_MODULES[descriptor.assetKey];
  const asset = Asset.fromModule(moduleId);
  // A packaged asset has a local file URI. Do not allow Metro/HTTP downloads.
  const localUri = asset.localUri ?? asset.uri;
  if (!localUri.startsWith('file://')) throw new Error('library_pdf_not_bundled');

  const cache = new Directory(Paths.cache, 'library-pdf');
  if (!cache.exists) cache.create({ intermediates: true, idempotent: true });

  const source = new File(localUri);
  const target = new File(cache, descriptor.fileName);
  const release = async () => {
    if (target.exists) target.delete();
  };

  try {
    await release();
    await source.copy(target, { overwrite: true });
    const contentUri = target.contentUri;
    if (!contentUri.startsWith('content://')) throw new Error('library_pdf_content_uri_missing');
    return { contentUri, release };
  } catch (error) {
    try { await release(); } catch { /* Preserve the initial failure. */ }
    throw error;
  }
}
