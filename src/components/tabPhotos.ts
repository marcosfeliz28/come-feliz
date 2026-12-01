import type { ImageSourcePropType } from 'react-native';

/**
 * The seven places of the approved SW-16 B7 bottom bar, by route name.
 * Real photographic/3D objects approved for the app; decorative because the accessible label names every tab.
 */
export const TAB_PHOTOS: Readonly<Record<string, ImageSourcePropType>> = {
  index: require('../../assets/icons/tabs/hoy.webp'),
  progress: require('../../assets/icons/tabs/progreso.webp'),
  training: require('../../assets/icons/tabs/ejercicios.webp'),
  log: require('../../assets/icons/tabs/registrar.webp'),
  plans: require('../../assets/icons/tabs/planes.webp'),
  coach: require('../../assets/icons/tabs/coach.webp'),
  settings: require('../../assets/icons/tabs/ajustes.webp'),
};
