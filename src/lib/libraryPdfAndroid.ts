import { Asset } from 'expo-asset';
import { Directory, File, Paths } from 'expo-file-system';

import type { LibraryPdfDescriptor, LibraryPdfLease } from './libraryPdf';

const ASSET_MODULES = {
  'library-fixture-v1': require('../../assets/library/library-fixture-v1.pdf'),
} as const;

/** A copy handed to a viewer is kept this long: the launch returns before the viewer has read it. */
export const LIBRARY_PDF_STALE_MS = 60 * 60 * 1000;

/** Deletes files in cache/library-pdf last written more than `maxAgeMs` ago; never throws. */
export function pruneStaleLibraryPdfCopies(cache: Directory, now = Date.now(), maxAgeMs = LIBRARY_PDF_STALE_MS): void {
  try {
    for (const entry of cache.list()) {
      const modified = (entry as Partial<File>).lastModified;
      if (typeof modified !== 'number' || now - modified <= maxAgeMs) continue;
      try { entry.delete(); } catch { /* One locked file must not stop the rest. */ }
    }
  } catch { /* Cleanup is best effort; opening the PDF must not depend on it. */ }
}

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
  else pruneStaleLibraryPdfCopies(cache);

  const source = new File(localUri);
  const target = new File(cache, descriptor.fileName);
  // Only for a failed materialize/launch: after a successful launch the viewer may still be reading the copy.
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
