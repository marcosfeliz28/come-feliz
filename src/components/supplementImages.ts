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

/** One illustration per category (assets/supplements/category/), when delivered. */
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

/** One illustration per supplement id (assets/supplements/<id>), when delivered. */
export const SUPPLEMENT_PHOTOS: Record<string, SupplementPhotoFiles> = {};

/** The picture for a supplement: its own, else its category's, else none (the icon is shown). */
export function supplementPhoto(id: string, category: SupplementCategory): SupplementPhotoFiles | null {
  return SUPPLEMENT_PHOTOS[id] ?? SUPPLEMENT_CATEGORY_PHOTOS[category] ?? null;
}
