import type { ImageSourcePropType } from 'react-native';

import type { FoodArtKind } from '../lib/foodArt';

/*
 * Higgsfield photographs, batch 2 (approved by Marcos 29 Nov 2026, «autorizo a todo»; assets/ui/higgsfield-fotos-2026-11-29/FICHA.md).
 * Rule from now on: pictures look like real photographs, never like a game or 3D render. All of them are decorative: the text
 * next to them says what they are. The 1024 px masters live in `masters/` and are never required, so they are not bundled.
 */

export type FoodArtFiles = { small: ImageSourcePropType; large: ImageSourcePropType };

/**
 * The photo of each kind of food: what a food without its own photo shows instead of the drawing (src/components/foodArtXml.ts stays only
 * as the last resort when the file fails). `small` is 192 px (frames up to 96 dp), `large` 384 px, as the existing food thumbnails.
 */
export const FOOD_ART_PHOTOS: Record<FoodArtKind, FoodArtFiles> = {
  plate: { small: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/plate-192.webp'), large: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/plate-384.webp') },
  rice: { small: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/rice-192.webp'), large: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/rice-384.webp') },
  beans: { small: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/beans-192.webp'), large: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/beans-384.webp') },
  chicken: { small: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/chicken-192.webp'), large: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/chicken-384.webp') },
  eggs: { small: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/eggs-192.webp'), large: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/eggs-384.webp') },
  friedEgg: { small: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/friedEgg-192.webp'), large: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/friedEgg-384.webp') },
  scrambledEgg: { small: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/scrambledEgg-192.webp'), large: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/scrambledEgg-384.webp') },
  fish: { small: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/fish-192.webp'), large: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/fish-384.webp') },
  meat: { small: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/meat-192.webp'), large: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/meat-384.webp') },
  salad: { small: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/salad-192.webp'), large: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/salad-384.webp') },
  viveres: { small: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/viveres-192.webp'), large: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/viveres-384.webp') },
  tostones: { small: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/tostones-192.webp'), large: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/tostones-384.webp') },
  oats: { small: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/oats-192.webp'), large: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/oats-384.webp') },
  fruit: { small: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/fruit-192.webp'), large: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/fruit-384.webp') },
  soup: { small: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/soup-192.webp'), large: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/soup-384.webp') },
  bread: { small: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/bread-192.webp'), large: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/bread-384.webp') },
  dairy: { small: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/dairy-192.webp'), large: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/dairy-384.webp') },
  drink: { small: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/drink-192.webp'), large: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/drink-384.webp') },
  coffee: { small: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/coffee-192.webp'), large: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/coffee-384.webp') },
  sweet: { small: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/sweet-192.webp'), large: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/sweet-384.webp') },
  oil: { small: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/oil-192.webp'), large: require('../../assets/ui/higgsfield-fotos-2026-11-29/comida/oil-384.webp') },
};

/** Progreso «Metas» card (shown at 64 dp; the 192 px file is sharp up to density 3). */
export const GOALS_PHOTO = require('../../assets/ui/higgsfield-fotos-2026-11-29/metas/metas-192.webp') as ImageSourcePropType;
export const GOALS_PHOTO_SIZE = 64;

/** Share card background (9:16, empty cream wall above a fruit bowl). */
export const SHARE_PHOTO = require('../../assets/ui/higgsfield-fotos-2026-11-29/compartir/fruta-fondo-752x1344.webp') as ImageSourcePropType;

/** Premium plan cards (52 dp box; 156 px = density 3). */
export const PLAN_PHOTOS = {
  basic: require('../../assets/ui/higgsfield-fotos-2026-11-29/planes/basico-156.webp') as ImageSourcePropType,
  plus: require('../../assets/ui/higgsfield-fotos-2026-11-29/planes/plus-156.webp') as ImageSourcePropType,
  coach: require('../../assets/ui/higgsfield-fotos-2026-11-29/planes/coach-156.webp') as ImageSourcePropType,
};

/** Constancia badges, transparent and trimmed (shown at 56 dp; 168 px = density 3). */
export const BADGE_PHOTOS = {
  streak3: require('../../assets/ui/higgsfield-fotos-2026-11-29/constancia/racha-3-168.webp') as ImageSourcePropType,
  streak7: require('../../assets/ui/higgsfield-fotos-2026-11-29/constancia/racha-7-168.webp') as ImageSourcePropType,
  streak14: require('../../assets/ui/higgsfield-fotos-2026-11-29/constancia/racha-14-168.webp') as ImageSourcePropType,
  streak30: require('../../assets/ui/higgsfield-fotos-2026-11-29/constancia/racha-30-168.webp') as ImageSourcePropType,
  streak60: require('../../assets/ui/higgsfield-fotos-2026-11-29/constancia/racha-60-168.webp') as ImageSourcePropType,
  streak100: require('../../assets/ui/higgsfield-fotos-2026-11-29/constancia/racha-100-168.webp') as ImageSourcePropType,
  firstComplete: require('../../assets/ui/higgsfield-fotos-2026-11-29/constancia/primer-dia-168.webp') as ImageSourcePropType,
  completeWeek: require('../../assets/ui/higgsfield-fotos-2026-11-29/constancia/semana-completa-168.webp') as ImageSourcePropType,
  water7: require('../../assets/ui/higgsfield-fotos-2026-11-29/constancia/agua-7-168.webp') as ImageSourcePropType,
};
