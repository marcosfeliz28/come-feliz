import type { ImageSourcePropType } from 'react-native';

import type { FoodPhotoKind } from '../lib/foodPhotoMatch';

/**
 * The app's 21 food photos (assets/food-photos), received on 2 October 2026: 18 made with ChatGPT
 * and 3 (huevo frito, huevo revuelto, aceite) with Higgsfield. Origin, sizes and checksums per file in
 * docs/fotos-comida/manifest.json and docs/AUDITORIA.md. They are illustrations of a kind of food,
 * not photos of measured plates.
 *
 * Each comes as WebP in two sizes, as delivered: `thumbs/` (384 px) for thumbnails and `webp/`
 * (1024 px) for the big pictures, so a list never loads the big one. The JPG copies of the delivery
 * are not bundled. Which foods show a photo is decided in src/lib/foodPhotoMatch.ts; a missing kind
 * keeps its drawing (src/components/foodArt.ts).
 */
export type FoodPhotoFiles = { small: ImageSourcePropType; large: ImageSourcePropType };

export const FOOD_PHOTOS: Record<FoodPhotoKind, FoodPhotoFiles> = {
  plate: { small: require('../../assets/food-photos/thumbs/plato.webp'), large: require('../../assets/food-photos/webp/plato.webp') },
  rice: { small: require('../../assets/food-photos/thumbs/arroz.webp'), large: require('../../assets/food-photos/webp/arroz.webp') },
  beans: { small: require('../../assets/food-photos/thumbs/habichuelas.webp'), large: require('../../assets/food-photos/webp/habichuelas.webp') },
  chicken: { small: require('../../assets/food-photos/thumbs/pollo.webp'), large: require('../../assets/food-photos/webp/pollo.webp') },
  eggs: { small: require('../../assets/food-photos/thumbs/huevos.webp'), large: require('../../assets/food-photos/webp/huevos.webp') },
  fish: { small: require('../../assets/food-photos/thumbs/pescado.webp'), large: require('../../assets/food-photos/webp/pescado.webp') },
  meat: { small: require('../../assets/food-photos/thumbs/carne.webp'), large: require('../../assets/food-photos/webp/carne.webp') },
  salad: { small: require('../../assets/food-photos/thumbs/ensalada.webp'), large: require('../../assets/food-photos/webp/ensalada.webp') },
  viveres: { small: require('../../assets/food-photos/thumbs/viveres.webp'), large: require('../../assets/food-photos/webp/viveres.webp') },
  tostones: { small: require('../../assets/food-photos/thumbs/tostones.webp'), large: require('../../assets/food-photos/webp/tostones.webp') },
  oats: { small: require('../../assets/food-photos/thumbs/avena.webp'), large: require('../../assets/food-photos/webp/avena.webp') },
  fruit: { small: require('../../assets/food-photos/thumbs/fruta.webp'), large: require('../../assets/food-photos/webp/fruta.webp') },
  soup: { small: require('../../assets/food-photos/thumbs/sopa.webp'), large: require('../../assets/food-photos/webp/sopa.webp') },
  bread: { small: require('../../assets/food-photos/thumbs/pan.webp'), large: require('../../assets/food-photos/webp/pan.webp') },
  dairy: { small: require('../../assets/food-photos/thumbs/lacteos.webp'), large: require('../../assets/food-photos/webp/lacteos.webp') },
  drink: { small: require('../../assets/food-photos/thumbs/bebida.webp'), large: require('../../assets/food-photos/webp/bebida.webp') },
  coffee: { small: require('../../assets/food-photos/thumbs/cafe.webp'), large: require('../../assets/food-photos/webp/cafe.webp') },
  sweet: { small: require('../../assets/food-photos/thumbs/dulce.webp'), large: require('../../assets/food-photos/webp/dulce.webp') },
  friedEgg: { small: require('../../assets/food-photos/thumbs/huevo-frito.webp'), large: require('../../assets/food-photos/webp/huevo-frito.webp') },
  scrambledEgg: {
    small: require('../../assets/food-photos/thumbs/huevo-revuelto.webp'),
    large: require('../../assets/food-photos/webp/huevo-revuelto.webp'),
  },
  oil: { small: require('../../assets/food-photos/thumbs/aceite.webp'), large: require('../../assets/food-photos/webp/aceite.webp') },
};
