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
  // Never fetch over the network (Metro dev server or any remote URL).
  if (/^https?:/i.test(asset.uri)) throw new Error('library_pdf_not_bundled');
  // In a release APK the PDF lives in res/raw and `uri` is a bare resource name
  // (or file:///android_res/...), with no `localUri` yet. downloadAsync() copies
  // that embedded resource to the private cache on the device; it reads the APK,
  // not the network, because http(s) was rejected above.
  if (!asset.localUri) await asset.downloadAsync();
  const localUri = asset.localUri ?? '';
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
