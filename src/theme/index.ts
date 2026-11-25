import { Platform, useColorScheme } from 'react-native';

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
  /** The brand's deep green (2 October 2026 redesign): ring arcs, dark cards, chosen chips. */
  brand: string;
  /** Visible border of input fields (3:1 against the field and the page). */
  controlBorder: string;
  /** Traffic light dots (always next to their words) and the Plato Come Feliz parts. */
  lightGreen: string;
  lightYellow: string;
  lightOrange: string;
  lightRed: string;
  plateVeg: string;
  plateOther: string;
  /** The plan's accent (25 Nov 2026): bars and highlights; mint in dark mode. */
  accent: string;
};

/*
 * Redesign of 2 October 2026 (owner's package «Paquete_Rediseno_Come_Feliz_Claude», tokens.json):
 * canvas, deep green and terracotta, sage and peach support surfaces. Every text pair was measured at
 * 4.5:1 or more and every bar, ring and field border at 3:1 or more, in light and dark
 * (docs/AUDITORIA.md, «Rediseño»). Macros differ in lightness as well as hue: dark green protein,
 * terracotta carbohydrates, light gold fat.
 */
const light: Colors = {
  background: '#F7F5F1',
  surface: '#FFFFFF',
  surfaceAlt: '#EFEAE3',
  border: '#DED6C9',
  text: '#183E33',
  textMuted: '#4F5F57',
  primary: '#B74426',
  onPrimary: '#F7F5F1',
  primarySoft: '#FBECE3',
  success: '#2E6A4F',
  danger: '#9C2C2C',
  warning: '#E67700',
  warningText: '#8C621F',
  protein: '#2E6A4F',
  carbs: '#C0582F',
  fat: '#A87B0C',
  water: '#2F6690',
  waterSoft: '#E8F0F5',
  track: '#E8ECE8',
  inverse: '#183E33',
  onInverse: '#FFFFFF',
  onInverseMuted: '#C8D9CF',
  brand: '#183E33',
  controlBorder: '#7A8B83',
  lightGreen: '#2F7D46',
  lightYellow: '#B8860B',
  lightOrange: '#D9480F',
  lightRed: '#C92A2A',
  plateVeg: '#5E8C31',
  plateOther: '#8A8F86',
  accent: '#2E6F5B',
};

// Same meanings in dark mode, now the forest green of ChatGPT's proposal (25 November 2026,
// assets/ui/estilo/tokens-oscuro-propuesta.json; owner's decision): page, card, ink, secondary text, brand,
// green, terracotta and control border are its values (every text pair 4.5:1 or more, borders 3:1 or more).
// 25 November 2026 (docs/PLAN_REDISENO_AUDITORIA.md): surfaceAlt, border, onPrimary (#10201B on #FFB39F) and the
// mint accent follow the plan; #B74426 is never text on a dark surface (3.1:1).
const dark: Colors = {
  background: '#10201B',
  surface: '#192C25',
  surfaceAlt: '#20362D',
  border: '#2A4036',
  text: '#F7F5F1',
  textMuted: '#BACCC1',
  primary: '#FFB39F',
  onPrimary: '#10201B',
  primarySoft: '#3B231A',
  success: '#92D3B0',
  danger: '#FF8A80',
  warning: '#FFC078',
  warningText: '#E3B565',
  protein: '#92D3B0',
  carbs: '#F0A07A',
  fat: '#E3C25B',
  water: '#8CB4D0',
  waterSoft: '#1B2A33',
  track: '#2A3631',
  inverse: '#21503F',
  onInverse: '#FFFFFF',
  onInverseMuted: '#C9DCD2',
  brand: '#A9D6C1',
  controlBorder: '#82998D',
  lightGreen: '#7FD18F',
  lightYellow: '#F2C94C',
  lightOrange: '#FFA94D',
  lightRed: '#FF8787',
  plateVeg: '#B5D98A',
  plateOther: '#7D8479',
  accent: '#A9D6C1',
};

export const palettes = { light, dark };

export function useColors(): Colors {
  return useColorScheme() === 'dark' ? dark : light;
}

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };

/** Side padding of a screen: 20, or 16 on the narrowest phones (320 wide). */
export const screenPadding = (width: number) => (width < 360 ? 16 : 20);

/** Content stops growing here on tablets and computers; wider, it is centered. */
export const CONTENT_MAX_WIDTH = 720;

/** Minimum sizes of touch targets (plan, 25 Nov 2026): buttons 52, rows, chips and hit areas 48. */
export const TOUCH = { button: 52, target: 48 } as const;

/** Controls 12, cards 20, sheets 24 (tokens.json). */
export const radius = { sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, pill: 999 };

/**
 * The app's font (owner's choice, 2 October 2026: more professional than the first pick): Inter,
 * regular to bold (the app uses no heavier weight), embedded on Android and iOS by the expo-font
 * plugin (app.config.ts) and loaded on the web by src/theme/loadFonts.web.ts. Android names the
 * family in its font XML; iOS reads it from the files («Inter»).
 */
export const FONT_FAMILY = Platform.select({
  android: 'Inter',
  ios: 'Inter',
  default: "'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
});

/** The serif of the share card's headline (board 4): DM Serif Display, regular only. */
export const FONT_SERIF = Platform.select({
  android: 'DMSerifDisplay',
  ios: 'DM Serif Display',
  default: "'DM Serif Display', Georgia, 'Times New Roman', serif",
});

/** Nothing essential under 16 (25 Nov 2026 plan): body, secondary and metadata 16, page titles 28, featured numbers 36. */
const BASE_FONT = {
  meta: 16,
  small: 16,
  body: 16,
  large: 18,
  title: 22,
  page: 28,
  hero: 36,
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
