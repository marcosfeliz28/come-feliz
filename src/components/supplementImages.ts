import type { ImageSourcePropType } from 'react-native';

import type { SupplementCategory } from '../lib/supplements';
import type { IconName } from './ui';

/*
 * Pictures for the supplements area (owner's decision, 24 November 2026: �tiene que tener imagen�).
 * Every supplement always shows its category's icon; a generic illustration (no brands, no text, no
 * hands, no pills with doses) replaces it when one is delivered. ChatGPT makes them
 * (docs/GUIA_AUDITORIA_CHATGPT.md, �Im�genes�): first one per category, then one per supplement,
 * as WebP in two sizes like the food photos (thumbs/ 384 px, webp/ 1024 px). Add each file here.
 */
export type SupplementPhotoFiles = { small: ImageSourcePropType; large: ImageSourcePropType };

export const SUPPLEMENT_CATEGORY_ICONS: Record<SupplementCategory, IconName> = {
  proteinas: 'barbell-outline',
  aminoacidos: 'git-network-outline',
  vitaminas: 'sunny-outline',
  minerales: 'diamond-outline',
  acidos_grasos: 'water-outline',
  rendimiento: 'flash-outline',
  plantas: 'leaf-outline',
  probioticos: 'flask-outline',
  otros: 'ellipse-outline',
};

/*
 * Category package photographs (audit points 27, 41, 46). The nine reference packshots in assets/supplements/category/ show real
 * brands, and their reuse-rights record (assets/supplements/category/sources.json, `reuse_rights_clearance`) is still pending, so
 * no build bundles them: nothing here requires those files, the catalog tiles draw `SupplementCategoryIcon` instead, and
 * `scripts/supplement-photo-rights.mjs` blocks any store build the moment a source file references them again without a cleared
 * record. The files stay on disk. To bring them back once the written permission is recorded, require them here (category ->
 * {small, large}) and the gate will check the record covers their exact bytes.
 */
export const SUPPLEMENT_CATEGORY_PHOTOS: Partial<Record<SupplementCategory, SupplementPhotoFiles>> = {};

/*
 * One illustration per supplement id (assets/supplements/<id>). Only the approved ones are bundled (audit point 41): the other
 * 80 delivered illustrations stay on disk, out of the app, until an approved manifest names them. Add the file here together
 * with its id in APPROVED_SUPPLEMENT_PHOTO_IDS.
 */
export const SUPPLEMENT_PHOTOS: Record<string, SupplementPhotoFiles> = {
  'spirulina': { small: require('../../assets/supplements/thumbs/spirulina.webp'), large: require('../../assets/supplements/webp/spirulina.webp') },
};

/*
 * Which individual photographs the entry may show. Marcos approved 62 composed PNGs on 27 Nov 2026 (aprobados/sesion-2-62-pantallas-27/,
 * manifiesto.json); that decision "no añade aprobación individual" of loose photographs. The only entry photograph that appears in
 * an approved design is spirulina (39, 40, 54; its WebP is in sesion-2-v2/SHA256SUMS.txt). All the other delivered files
 * came from ChatGPT deliveries (B1 and H7 batches, docs/diseno/suplementos-manifest.json lists hashes, not approval) and no approved
 * manifest includes them, so the entry shows its category icon and the approved «Sin fotografía individual.» line instead. The files
 * stay on disk for a later approval: to approve one, add its id here with the manifest that approves it, and its files above.
 */
export const APPROVED_SUPPLEMENT_PHOTO_IDS: readonly string[] = ['spirulina'];

/** The individual photograph an entry may show: only an approved one, else null (the approved «no individual photograph» line). */
export function approvedSupplementPhoto(id: string): SupplementPhotoFiles | null {
  return APPROVED_SUPPLEMENT_PHOTO_IDS.includes(id) ? (SUPPLEMENT_PHOTOS[id] ?? null) : null;
}
