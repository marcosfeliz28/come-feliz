import type { ImageSourcePropType } from 'react-native';

import type { FoodArtKind } from '../lib/foodArt';

/**
 * Real photos that replace a drawing (src/components/foodArt.ts), one per kind of food. The owner
 * chose (2 October 2026) to have them made one by one with ChatGPT, following
 * docs/FOTOS_PARA_CHATGPT.md, and to add them here as they arrive: e.g.
 *   plate: require('../../assets/food-photos/plato.jpg'),
 * A kind without a photo keeps its drawing. Each photo is decorative: it shows the kind of food, never
 * the portion, the ingredients or the calories of what was logged.
 */
export const FOOD_PHOTOS: Partial<Record<FoodArtKind, ImageSourcePropType>> = {};
