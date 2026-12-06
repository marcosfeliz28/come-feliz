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
  // Allowlist: only an embedded resource (bare res/raw name, no scheme) or a
  // file:// URI. Anything else (Metro http, remote or other schemes) is refused,
  // so downloadAsync() below can never reach the network.
  if (asset.uri.includes(':') && !asset.uri.startsWith('file://')) throw new Error('library_pdf_not_bundled');
  // In a release APK the PDF lives in res/raw and `uri` is a bare resource name
  // (or file:///android_res/...), with no `localUri` yet. downloadAsync() copies
  // that embedded resource out of the APK to ExponentAsset-<hash>.pdf in the
  // private cache.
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
