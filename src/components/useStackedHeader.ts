import { useWindowDimensions } from 'react-native';

import { type HeaderBrandPlace, shouldStackHeader } from '../lib/headerLayout';
import { useTextScale } from './ui';

/** True when the «Atrás» / brand bar must use two rows at this window width and text scale (app setting × phone). */
export function useStackedHeader(brand: HeaderBrandPlace = 'edge'): boolean {
  const { width } = useWindowDimensions();
  return shouldStackHeader(width, useTextScale(), brand);
}
