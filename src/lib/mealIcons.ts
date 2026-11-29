import type { ImageSourcePropType } from 'react-native';

import type { MealType } from './types';

/** The food objects Marcos approved on 29 Nov 2026 (assets/icons/comidas/sha256.json). Decorative: the word names the meal. */
export const MEAL_ART: Record<MealType, ImageSourcePropType> = {
  breakfast: require('../../assets/icons/comidas/comida-desayuno.png') as ImageSourcePropType,
  lunch: require('../../assets/icons/comidas/comida-almuerzo.png') as ImageSourcePropType,
  dinner: require('../../assets/icons/comidas/comida-cena.png') as ImageSourcePropType,
  snack: require('../../assets/icons/comidas/comida-meriendas.png') as ImageSourcePropType,
};

export const MANUAL_ART = require('../../assets/icons/comidas/registrar-manual.png') as ImageSourcePropType;
