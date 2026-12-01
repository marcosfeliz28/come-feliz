import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { isAbsolute, join, relative } from 'node:path';

const REQUIRED_CATEGORIES = [
  'proteinas', 'aminoacidos', 'vitaminas', 'minerales', 'acidos-grasos',
  'rendimiento', 'plantas', 'probioticos', 'otros',
];

/** Return a blocking reason until written reuse permission covers each shipped category image and its exact bytes. */
export function supplementPhotoRightsBlock(root) {
  const manifest = JSON.parse(readFileSync(join(root, 'assets/supplements/category/sources.json'), 'utf8'));
  const clearance = manifest.reuse_rights_clearance;
  if (clearance?.status !== 'cleared' || !Array.isArray(clearance.evidence)
    || typeof clearance.reviewed_by !== 'string' || !clearance.reviewed_by.trim()
    || typeof clearance.reviewed_at !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(clearance.reviewed_at)) {
    return 'Supplement package photos have no recorded reuse-rights clearance.';
  }

  if (!Array.isArray(manifest.products) || manifest.products.length !== REQUIRED_CATEGORIES.length
    || REQUIRED_CATEGORIES.some((category) => manifest.products.filter((p) => p?.category === category).length !== 1)) {
    return 'The image source manifest does not contain exactly one record for each of the nine shipped categories.';
  }

  for (const category of REQUIRED_CATEGORIES) {
    const product = manifest.products.find((entry) => entry?.category === category);
    const proof = clearance.evidence.find((entry) => entry?.category === product.category);
    const permitted = Array.isArray(proof?.permitted_uses) && proof.permitted_uses.includes('app') && proof.permitted_uses.includes('store');
    const evidenceLocation = typeof proof?.evidence_uri === 'string' && isEvidenceLocation(root, proof.evidence_uri);
    if (!proof || !permitted || !evidenceLocation || !Array.isArray(proof.covered_sha256)) {
      return `Reuse-rights evidence is incomplete for ${product.category}.`;
    }

    const categoryKey = product.category.replaceAll('-', '_');
    const expectedFiles = [`${product.category}-384.webp`, `${product.category}-1024.webp`];
    const displayHashes = product.display_sha256 ?? {};
    if (Object.keys(displayHashes).sort().join('|') !== expectedFiles.sort().join('|')) {
      return `Source manifest must list exact 384/1024 image hashes for ${product.category}.`;
    }
    for (const [filename, expectedHash] of Object.entries(displayHashes)) {
      const folder = filename.includes('384') ? 'thumbs' : 'webp';
      const assetPath = join(root, 'assets/supplements/category', folder, `${categoryKey}.webp`);
      const actualHash = createHash('sha256').update(readFileSync(assetPath)).digest('hex');
      if (actualHash !== expectedHash) return `Source manifest hash mismatch for ${product.category}/${filename}.`;
      if (!proof.covered_sha256.includes(expectedHash)) return `Reuse-rights evidence does not cover ${product.category}/${filename}.`;
    }
  }
  return null;
}

function isEvidenceLocation(root, value) {
  const locator = value.trim();
  try {
    const url = new URL(locator);
    return url.protocol === 'https:';
  } catch {
    if (isAbsolute(locator)) return false;
    const resolved = join(root, locator);
    return !relative(root, resolved).startsWith('..') && existsSync(resolved) && statSync(resolved).isFile();
  }
}
