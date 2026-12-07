import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { isAbsolute, join, relative } from 'node:path';

const REQUIRED_CATEGORIES = [
  'proteinas', 'aminoacidos', 'vitaminas', 'minerales', 'acidos-grasos',
  'rendimiento', 'plantas', 'probioticos', 'otros',
];

/** Where an app source file references the category package photos (`assets/supplements/category/...`). */
const CATEGORY_PHOTO_REF = /assets\/supplements\/category\/(?:thumbs|webp|source)\//;
const SOURCE_FILE = /\.(?:[cm]?[jt]sx?)$/;
const TEST_FILE = /(?:\.test\.|\.spec\.)[cm]?[jt]sx?$/;

function sourceFiles(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = join(dir, d.name);
    if (d.isDirectory()) return d.name === '__tests__' || d.name === 'node_modules' ? [] : sourceFiles(p);
    return SOURCE_FILE.test(d.name) && !TEST_FILE.test(d.name) ? [p] : [];
  });
}

/**
 * App source files (under src/, tests excluded) that reference the category package photos, relative to root. When the list is
 * empty no build can bundle them (Metro only packs what a source file requires), so there is nothing whose rights need clearing.
 */
export function categoryPhotoReferences(root) {
  return sourceFiles(join(root, 'src'))
    .filter((file) => CATEGORY_PHOTO_REF.test(readFileSync(file, 'utf8')))
    .map((file) => relative(root, file));
}

/**
 * Return a blocking reason until written reuse permission covers each shipped category image and its exact bytes. While no app
 * source file references those images (the catalog draws the category icons instead), none is shipped and nothing blocks.
 */
export function supplementPhotoRightsBlock(root) {
  if (categoryPhotoReferences(root).length === 0) return null;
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
