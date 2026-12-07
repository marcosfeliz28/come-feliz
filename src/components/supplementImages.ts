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
 * Category package photographs (audit points 27, 41, 46): nine reference packshots of real brands (assets/supplements/category/),
 * shown on the catalog's category tiles with the «Envase de referencia» label and the no-sponsorship note. Their reuse rights are
 * recorded as cleared in assets/supplements/category/sources.json (`reuse_rights_clearance`: the owner's statement of 7 Dec 2026
 * that he holds the brands' written permissions), and `scripts/supplement-photo-rights.mjs` blocks store builds if that record
 * stops covering the exact bytes of these files. A category without a photo here falls back to `SupplementCategoryIcon`.
 */
export const SUPPLEMENT_CATEGORY_PHOTOS: Partial<Record<SupplementCategory, SupplementPhotoFiles>> = {
  'proteinas': { small: require('../../assets/supplements/category/thumbs/proteinas.webp'), large: require('../../assets/supplements/category/webp/proteinas.webp') },
  'aminoacidos': { small: require('../../assets/supplements/category/thumbs/aminoacidos.webp'), large: require('../../assets/supplements/category/webp/aminoacidos.webp') },
  'vitaminas': { small: require('../../assets/supplements/category/thumbs/vitaminas.webp'), large: require('../../assets/supplements/category/webp/vitaminas.webp') },
  'minerales': { small: require('../../assets/supplements/category/thumbs/minerales.webp'), large: require('../../assets/supplements/category/webp/minerales.webp') },
  'acidos_grasos': { small: require('../../assets/supplements/category/thumbs/acidos_grasos.webp'), large: require('../../assets/supplements/category/webp/acidos_grasos.webp') },
  'rendimiento': { small: require('../../assets/supplements/category/thumbs/rendimiento.webp'), large: require('../../assets/supplements/category/webp/rendimiento.webp') },
  'plantas': { small: require('../../assets/supplements/category/thumbs/plantas.webp'), large: require('../../assets/supplements/category/webp/plantas.webp') },
  'probioticos': { small: require('../../assets/supplements/category/thumbs/probioticos.webp'), large: require('../../assets/supplements/category/webp/probioticos.webp') },
  'otros': { small: require('../../assets/supplements/category/thumbs/otros.webp'), large: require('../../assets/supplements/category/webp/otros.webp') },
};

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
