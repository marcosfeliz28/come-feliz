import { useColorScheme } from 'react-native';

export type Colors = {
  background: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  text: string;
  textMuted: string;
  primary: string;
  onPrimary: string;
  primarySoft: string;
  success: string;
  danger: string;
  warning: string;
  protein: string;
  carbs: string;
  fat: string;
  water: string;
  track: string;
};

const light: Colors = {
  background: '#FFF8F3',
  surface: '#FFFFFF',
  surfaceAlt: '#FBEFE6',
  border: '#EADFD6',
  text: '#1B1B1F',
  textMuted: '#6B6570',
  primary: '#D9480F',
  onPrimary: '#FFFFFF',
  primarySoft: '#FFE3D3',
  success: '#2B8A3E',
  danger: '#C92A2A',
  warning: '#E67700',
  protein: '#1C7ED6',
  carbs: '#E8A100',
  fat: '#9C36B5',
  water: '#1098AD',
  track: '#F1E6DD',
};

const dark: Colors = {
  background: '#141216',
  surface: '#1F1C22',
  surfaceAlt: '#29252D',
  border: '#37323B',
  text: '#F4F1F5',
  textMuted: '#A9A2AD',
  primary: '#FF8A4C',
  onPrimary: '#1B1B1F',
  primarySoft: '#3D2419',
  success: '#69DB7C',
  danger: '#FF8787',
  warning: '#FFC078',
  protein: '#74C0FC',
  carbs: '#FFD43B',
  fat: '#DA77F2',
  water: '#66D9E8',
  track: '#332E37',
};

export const palettes = { light, dark };

export function useColors(): Colors {
  return useColorScheme() === 'dark' ? dark : light;
}

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };

export const radius = { sm: 8, md: 12, lg: 16, xl: 24, pill: 999 };

export const font = {
  small: 13,
  body: 16,
  large: 18,
  title: 22,
  hero: 34,
};
