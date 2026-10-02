import type { ImageSourcePropType } from 'react-native';

import type { FoodPhotoKind } from '../lib/foodPhotoMatch';

/**
 * The app's food photos (assets/food-photos), made one by one with ChatGPT for Come Feliz and
 * received on 2 October 2026 (origin and checksums in docs/AUDITORIA.md). They are illustrations of
 * a kind of food, not photos of measured plates. Each comes in two sizes of the same JPG: 384 px
 * for thumbnails and 1024 px for the big pictures, so a list never loads the big one.
 *
 * Which foods show a photo is decided in src/lib/foodPhotoMatch.ts. A kind missing here keeps its
 * drawing (src/components/foodArt.ts): plato, pollo, pescado, víveres, tostones and sopa had not
 * arrived complete when these were added; each goes in as one more line, e.g.
 *   plate: { small: require('../../assets/food-photos/plato-384.jpg'), large: require('../../assets/food-photos/plato.jpg') },
 */
export type FoodPhotoFiles = { small: ImageSourcePropType; large: ImageSourcePropType };

export const FOOD_PHOTOS: Partial<Record<FoodPhotoKind, FoodPhotoFiles>> = {
  rice: { small: require('../../assets/food-photos/arroz-384.jpg'), large: require('../../assets/food-photos/arroz.jpg') },
  beans: { small: require('../../assets/food-photos/habichuelas-384.jpg'), large: require('../../assets/food-photos/habichuelas.jpg') },
  eggs: { small: require('../../assets/food-photos/huevos-384.jpg'), large: require('../../assets/food-photos/huevos.jpg') },
  meat: { small: require('../../assets/food-photos/carne-384.jpg'), large: require('../../assets/food-photos/carne.jpg') },
  salad: { small: require('../../assets/food-photos/ensalada-384.jpg'), large: require('../../assets/food-photos/ensalada.jpg') },
  oats: { small: require('../../assets/food-photos/avena-384.jpg'), large: require('../../assets/food-photos/avena.jpg') },
  fruit: { small: require('../../assets/food-photos/fruta-384.jpg'), large: require('../../assets/food-photos/fruta.jpg') },
  bread: { small: require('../../assets/food-photos/pan-384.jpg'), large: require('../../assets/food-photos/pan.jpg') },
  dairy: { small: require('../../assets/food-photos/lacteos-384.jpg'), large: require('../../assets/food-photos/lacteos.jpg') },
  drink: { small: require('../../assets/food-photos/bebida-384.jpg'), large: require('../../assets/food-photos/bebida.jpg') },
  coffee: { small: require('../../assets/food-photos/cafe-384.jpg'), large: require('../../assets/food-photos/cafe.jpg') },
  sweet: { small: require('../../assets/food-photos/dulce-384.jpg'), large: require('../../assets/food-photos/dulce.jpg') },
};
