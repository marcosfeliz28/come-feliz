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
  /** Warning color for text (the plain warning color is too light for text on white). */
  warningText: string;
  protein: string;
  carbs: string;
  fat: string;
  water: string;
  /** Background of the water row. */
  waterSoft: string;
  track: string;
  /** A dark (in dark mode, light) panel that stands out, with its text colors. */
  inverse: string;
  onInverse: string;
  onInverseMuted: string;
  /** Traffic light dots (always next to their words) and the Plato Come Feliz parts. */
  lightGreen: string;
  lightYellow: string;
  lightOrange: string;
  lightRed: string;
  plateVeg: string;
  plateOther: string;
};

/*
 * New design (ChatGPT review with Gemini's proposal, 1 October 2026): orange and cream kept, warmer
 * neutrals, and macros in sage, ochre and blue that differ in lightness. Every text pair below was
 * measured at 4.5:1 or more (white on orange 5.6:1; secondary text on cream 5.3:1).
 */
const light: Colors = {
  background: '#FAF6EF',
  surface: '#FFFFFF',
  surfaceAlt: '#F3EBDF',
  border: '#E8E4DC',
  text: '#272B25',
  textMuted: '#63685E',
  primary: '#B4431F',
  onPrimary: '#FFFFFF',
  primarySoft: '#F8E8DC',
  success: '#47664D',
  danger: '#C92A2A',
  warning: '#E67700',
  warningText: '#8C621F',
  protein: '#47664D',
  carbs: '#8C621F',
  fat: '#416780',
  water: '#416780',
  waterSoft: '#EAF0F3',
  track: '#EEE8DF',
  inverse: '#292F29',
  onInverse: '#FFFFFF',
  onInverseMuted: '#DCE0D3',
  lightGreen: '#2F7D46',
  lightYellow: '#B8860B',
  lightOrange: '#D9480F',
  lightRed: '#C92A2A',
  plateVeg: '#5E8C31',
  plateOther: '#8A8F86',
};

// Same meanings in dark mode: lighter sage, ochre and blue.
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
  success: '#8FBF98',
  danger: '#FF8787',
  warning: '#FFC078',
  warningText: '#E3B565',
  protein: '#8FBF98',
  carbs: '#E3B565',
  fat: '#8CB4D0',
  water: '#8CB4D0',
  waterSoft: '#1E2A33',
  track: '#332E37',
  inverse: '#F3EEE4',
  onInverse: '#1E221D',
  onInverseMuted: '#4E5449',
  lightGreen: '#7FD18F',
  lightYellow: '#F2C94C',
  lightOrange: '#FFA94D',
  lightRed: '#FF8787',
  plateVeg: '#B5D98A',
  plateOther: '#7D8479',
};

export const palettes = { light, dark };

export function useColors(): Colors {
  return useColorScheme() === 'dark' ? dark : light;
}

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };

export const radius = { sm: 8, md: 12, lg: 16, xl: 24, pill: 999 };

const BASE_FONT = {
  small: 13,
  body: 16,
  large: 18,
  title: 22,
  hero: 34,
};

/** The app's text size setting (improvement 29), on top of the phone's own text size. */
export const TEXT_SCALES = { normal: 1, large: 1.15, xlarge: 1.3 } as const;

/**
 * Font sizes, read when each component renders. `applyTextSize` changes them in place; the root
 * layout then remounts the navigator so every screen renders with the new sizes.
 */
export const font = { ...BASE_FONT };

export function applyTextSize(size: keyof typeof TEXT_SCALES): void {
  const k = TEXT_SCALES[size] ?? 1;
  for (const key of Object.keys(BASE_FONT) as (keyof typeof BASE_FONT)[]) font[key] = Math.round(BASE_FONT[key] * k);
}
