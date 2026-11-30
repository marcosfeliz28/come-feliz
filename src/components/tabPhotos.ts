import type { ImageSourcePropType } from 'react-native';

/**
 * The five places of the bottom bar, by route name, in one map: a route that is not here (/progress, /settings) keeps its
 * address but has no place in the bar. Real photographs (owner's approval, 29 Nov 2026). Decorative: the label names the tab.
 */
export const TAB_PHOTOS: Readonly<Record<string, ImageSourcePropType>> = {
  index: require('../../assets/icons/tabs/hoy.webp'),
  // TODO icono: provisional, va assets/icons/tabs/ejercicios.webp
  training: require('../../assets/icons/tabs/progreso.webp'),
  log: require('../../assets/icons/tabs/registrar.webp'),
  // TODO icono: provisional, va assets/icons/tabs/planes.webp
  plans: require('../../assets/icons/tabs/ajustes.webp'),
  coach: require('../../assets/icons/tabs/coach.webp'),
};
