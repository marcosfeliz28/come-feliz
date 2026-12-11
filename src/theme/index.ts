import { useSyncExternalStore } from 'react';
import { Appearance, NativeModules, Platform, TurboModuleRegistry, useColorScheme, type TextStyle } from 'react-native';

import { resolveScheme, type AppearanceSetting, type Scheme } from '../lib/appearance';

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
  /** Carbohydrate and fat colors for text (names, small labels): the bar colors are only 3:1 on white (point 87, AA 4.5:1). */
  carbsText: string;
  fatText: string;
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
  /**
   * Section headings (owner, 8 Dec 2026: «títulos en negrita y de otro color», so a heading never looks like a choice). A
   * medium green in light, mint in dark: apart from the body ink by lightness and weight (700), and from the selected
   * chips and options, which stay terracotta / peach (c.primary) or a filled deep green with white text (c.inverse).
   */
  heading: string;
  /**
   * Editorial screens (ChatGPT's approved dark designs of 26 Nov 2026, measured by Claude from the PNGs in
   * docs/DISENO_PANTALLAS_MEDIDAS.md, pending ChatGPT's confirmation). In light mode they map to the current palette
   * (the light designs are still pending).
   */
  edBackground: string;
  edCard: string;
  /** Tiles inside a card (meal tiles, coach cards) and the tab bar. */
  edTile: string;
  /** Round chip behind a realistic object; in dark a muted sand so the forest-green objects stay visible (QA 11 Dec 2026). */
  objectChip: string;
  edTabBar: string;
  edBorder: string;
  /** Mint button / bar and its text. */
  edMint: string;
  edOnMint: string;
  /** Peach (terracotta in light) button and its text. */
  edPeach: string;
  edOnPeach: string;
  /** Cream panel («Plan de hoy», search field, coach chat card) and its ink / secondary ink. */
  edCream: string;
  edOnCream: string;
  edOnCreamMuted: string;
  /** Secondary text on editorial cards (v2 spec, 26 Nov 2026) and the fill under the chart / behind the coach initial. */
  edMuted: string;
  edChart: string;
  /** Small pill («Próximamente», «Ejemplo») and its text. */
  edPill: string;
  edOnPill: string;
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
  carbsText: '#9E4422',
  fatText: '#7E5C08',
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
  heading: '#2E6F5B',
  // Light editorial palette (ChatGPT's approved light screens of 26 Nov 2026, measured by Claude from
  // assets/ui/revision-editorial-2026-11-26/aprobados/0X-*-claro.png): warm page, card almost the page's tone with a fine
  // border, deep green controls (buttons, switches, bars), terracotta action, pale terracotta pills.
  edBackground: '#F7F5F1',
  // v2 (aprobados/APROBACION-TIPO-NAV-V2.md, tipo-nav-v2/ESPECIFICACION.md): card, border and secondary text of the table.
  edCard: '#FFFCF7',
  edTile: '#EAE5DE',
  objectChip: '#EAE5DE',
  edTabBar: '#FFFCF7',
  edBorder: '#D7CCBD',
  edMuted: '#52675C',
  edChart: '#E8EDE5',
  edMint: '#1D4B3E',
  edOnMint: '#FFFFFF',
  edPeach: '#B74426',
  edOnPeach: '#FFFFFF',
  edCream: '#FBECE3',
  edOnCream: '#183E33',
  edOnCreamMuted: '#4F5F57',
  edPill: '#EBD2C6',
  edOnPill: '#9A3B1F',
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
  carbsText: '#F0A07A',
  fatText: '#E3C25B',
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
  heading: '#A9D6C1',
  // ChatGPT's ficha editorial 390 (assets/ui/FICHA-EDITORIAL-390.md) fixes page, card, mint and action colors; tile, tab bar,
  // border and cream panel are not in the ficha, so they keep the values measured earlier (docs/DISENO_PANTALLAS_MEDIDAS.md).
  edBackground: '#10201B',
  edCard: '#192C25',
  edTile: '#1B362A',
  objectChip: '#B3A68F',
  edTabBar: '#192C25',
  edBorder: '#63776A',
  edMuted: '#C9D8CE',
  edChart: '#294536',
  edMint: '#A9D6C1',
  edOnMint: '#10201B',
  edPeach: '#FFB39F',
  edOnPeach: '#10201B',
  edCream: '#F5E0D0',
  edOnCream: '#183E33',
  edOnCreamMuted: '#4F5F57',
  edPill: '#FFB39F',
  edOnPill: '#10201B',
};

export const palettes = { light, dark };

/** True in light appearance: the editorial screens have their own approved light layouts. */
export function useIsLight(): boolean {
  return useScheme() === 'light';
}

export function useColors(): Colors {
  return useScheme() === 'dark' ? dark : light;
}

/** The person's «Apariencia» choice (the store applies it, like the text size). `system` follows the phone. */
let appearance: AppearanceSetting = 'system';
const appearanceListeners = new Set<() => void>();

export function applyAppearance(next: AppearanceSetting): void {
  if (next === appearance) return;
  appearance = next;
  appearanceListeners.forEach((listener) => listener());
}

export const getAppearance = (): AppearanceSetting => appearance;

const subscribeAppearance = (listener: () => void) => {
  appearanceListeners.add(listener);
  return () => {
    appearanceListeners.delete(listener);
  };
};

/**
 * The phone's scheme read straight from the native module, for Android's first frame (QA 41: in dark mode the app showed
 * one frame in the light theme while the splash faded). React Native caches the first `Appearance.getColorScheme()`; the
 * root layout reads it while the bundle loads, before the activity is attached, and on the ZTE that answer is «light» until
 * the next appearance event. `syncSystemScheme()` runs just before the diary is marked ready (the splash still covers the
 * screen) and re-reads the native value, so the first frame that is shown already has the right theme. Later appearance
 * events replace it, as before. `null` means «nothing read yet»: React Native's own value is used.
 */
type NativeSchemeReader = { getColorScheme?: () => string | null | undefined };
let freshSystem: 'light' | 'dark' | null = null;
const systemListeners = new Set<() => void>();
const setFreshSystem = (next: 'light' | 'dark' | null) => {
  if (next === freshSystem) return;
  freshSystem = next;
  systemListeners.forEach((listener) => listener());
};
const getFreshSystem = () => freshSystem;
const subscribeFreshSystem = (listener: () => void) => {
  systemListeners.add(listener);
  return () => {
    systemListeners.delete(listener);
  };
};

/** Reads the phone's scheme from the native module, bypassing React Native's cached first answer. */
export function readNativeSystemScheme(): 'light' | 'dark' | null {
  try {
    const native = (TurboModuleRegistry?.get?.('Appearance') ?? NativeModules?.Appearance) as NativeSchemeReader | null | undefined;
    const value = native?.getColorScheme?.();
    return value === 'dark' || value === 'light' ? value : null;
  } catch {
    return null;
  }
}

let listeningToAppearance = false;
/** Android only: refresh the phone's scheme before the first visible frame (and keep following later changes). */
export function syncSystemScheme(read: () => 'light' | 'dark' | null = readNativeSystemScheme): void {
  if (Platform.OS !== 'android') return;
  if (!listeningToAppearance) {
    listeningToAppearance = true;
    Appearance.addChangeListener(({ colorScheme }) => setFreshSystem(colorScheme === 'dark' || colorScheme === 'light' ? colorScheme : null));
  }
  const value = read();
  if (value) setFreshSystem(value);
}

/** Tests only. */
export function resetSystemSchemeForTests(): void {
  setFreshSystem(null);
}

/** The scheme the app draws: the chosen appearance, or the phone's. */
export function useScheme(): Scheme {
  const reported = useColorScheme();
  const fresh = useSyncExternalStore(subscribeFreshSystem, getFreshSystem, getFreshSystem);
  const setting = useSyncExternalStore(subscribeAppearance, getAppearance, getAppearance);
  return resolveScheme(setting, fresh ?? reported);
}

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };

/** Side padding of a screen: 20, or 16 on the narrowest phones (320 wide). */
export const screenPadding = (width: number) => (width < 360 ? 16 : 20);

/** Content stops growing here on tablets and computers; wider, it is centered. */
export const CONTENT_MAX_WIDTH = 720;

/**
 * Density of the working screens (owner, Dec 2026: «el espacio más pequeño… que ocupe menos espacio las áreas», «que se vea más
 * cosas en el celular»). Screens opt in (`Screen dense`, `EdScreen dense`); touch targets stay at TOUCH (48 / 52).
 */
export const DENSITY = {
  /** Between the sections of a screen (was 22-24). */
  section: 14,
  /** Between the cards of a list (was 10-16). */
  item: 8,
  /** Padding inside a card (was 20). */
  cardPad: 14,
  /** A navigation card with icon and title (was 76): icon beside the title instead of above it. */
  card: 60,
  /** Under the title of a screen header (was 6). */
  header: 4,
  /** Top padding of a screen (was 20). */
  top: 12,
  /** Bottom padding of a scrolling screen (was 64; 32 on editorial screens). */
  bottom: 32,
} as const;

/** Laptops, tablets and the web from this width: a wider column and two columns for lists of cards. */
export const WIDE_MIN_WIDTH = 768;
/** The column of a card-list screen on a wide window (forms and reading text keep CONTENT_MAX_WIDTH). */
export const WIDE_CONTENT_MAX_WIDTH = 1080;
export const isWide = (width: number) => width >= WIDE_MIN_WIDTH;

/**
 * Tablets (QA 52, emulator D, ~800 dp wide): screens filled the whole width, with lines of text past 100 characters. The
 * shared containers (Screen, EdScreen, GalaxyScreen, ListScreen) keep their column, side padding included, to this width,
 * centered. A card-list screen that asks for `wide` gets WIDE_CONTENT_MAX_WIDTH only from a laptop-wide window
 * (WIDE_COLUMN_MIN_WIDTH): on a tablet held upright it keeps the reading column too.
 */
export const CONTENT_COLUMN_MAX = 750;
export const WIDE_COLUMN_MIN_WIDTH = 1024;
export function contentColumnMaxWidth(width: number, wide = false): number {
  return wide && width >= WIDE_COLUMN_MIN_WIDTH ? WIDE_CONTENT_MAX_WIDTH : CONTENT_COLUMN_MAX;
}

/** Minimum sizes of touch targets (plan, 25 Nov 2026): buttons 52, rows, chips and hit areas 48. */
export const TOUCH = { button: 52, target: 48 } as const;

/** Controls 12, cards 20, sheets 24 (tokens.json). */
export const radius = { sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, pill: 999 };

/** Editorial screens (ficha editorial 390): card 20, photo 24, field 14, primary button 16, chip 12. */
export const ED_RADIUS = { card: 20, photo: 24, field: 14, button: 16, chip: 12 } as const;

/**
 * The app's body font (ChatGPT's typography spec, 26 Nov 2026): IBM Plex Sans, SIL Open Font License 1.1
 * (assets/fonts/OFL-IBMPlexSans.txt): the official variable font (weights 100-700) on iOS and the web, and on Android the
 * official static file of each weight used (400-700 and their italics; a variable file there draws only its default
 * weight, QA 52 item 7). Embedded by the expo-font plugin (app.config.ts) and loaded on the web by
 * src/theme/loadFonts.web.ts. Android names the family in its font XML; iOS reads it from the file.
 */
export const FONT_FAMILY = Platform.select({
  android: 'IBMPlexSans',
  ios: 'IBM Plex Sans',
  default: "'IBM Plex Sans', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
});

/** The serif of the share card's headline (board 4): DM Serif Display, regular only. */
export const FONT_SERIF = Platform.select({
  android: 'DMSerifDisplay',
  ios: 'DM Serif Display',
  default: "'DM Serif Display', Georgia, 'Times New Roman', serif",
});

/**
 * The display serif of the editorial titles («Hoy», «Agua», «Tu comida de hoy»): Source Serif 4 (SIL OFL 1.1,
 * assets/fonts/OFL-SourceSerif4.txt), the official variable font (Android: the static 400/600/700 files, see FONT_FAMILY).
 * One token, `font.display`.
 */
export const DISPLAY_FONT = Platform.select({
  ios: 'Source Serif 4',
  android: 'SourceSerif4',
  default: "'Source Serif 4', Georgia, 'Times New Roman', serif",
}) as string;

/**
 * The app's text size setting (improvement 29), on top of the phone's own text size, as factors of «Normal»
 * (docs/LEVANTAMIENTO-TIPOGRAFIA.md §3.3, owner's approval Dec 2026). Body text after rounding: 12 / 13 / 16 / 18 (body 13 x 0.93 / 1 / 1.2 / 1.35).
 * Each role has a floor (caption, body and bodySmall 12; subtitle and heading 13), so «Pequeña» never draws text under 12.
 */
export const TEXT_SCALES = { small: 0.93, normal: 1, large: 1.2, xlarge: 1.35 } as const;

/**
 * The bottom bar keeps the label sizes it had before the Dec 2026 density change (owner: do not change the bar): its `tab`
 * type follows the previous scales (body 14 / 16 / 18 / 21), not TEXT_SCALES. Only EdTabBar reads `edType('tab')`.
 */
const TAB_SCALES: Record<keyof typeof TEXT_SCALES, number> = { small: 14 / 16, normal: 1, large: 18 / 16, xlarge: 21 / 16 };
let textSize: keyof typeof TEXT_SCALES = 'normal';

/**
 * Type scale of the five editorial screens, from ChatGPT's ficha editorial 390 (assets/ui/FICHA-EDITORIAL-390.md): size and line
 * height at text size 1x. Serif = Source Serif 4, sans = IBM Plex Sans. Read it with `edType`, which follows the text size setting.
 */
export const ED_TYPE = {
  /*
   * ChatGPT's editorial premium V1 (assets/ui/editorial-premium-v1/README.md, approved by Marcos 28 Nov 2026): the sizes, line
   * heights and tracking below are the README table. Its weights 650 (brand, titles, metric, button) and 630 (card title) do not
   * exist in React Native, which takes steps of 100: 650 is mapped to '700' and 630 to '600', the nearest step. ChatGPT may
   * change that mapping. Native weights are not verified on a phone.
   */
  /** Screen title: Source Serif 4, 51/49, 650 (here 700). */
  screenTitle: { serif: true, weight: '700', size: 51, line: 49, track: -0.045 },
  sectionTitle: { serif: true, weight: '600', size: 28, line: 33, track: -0.02 },
  /** Card title: Source Serif 4, 24-26/26 (25 here), 630 (here 600). */
  cardTitle: { serif: true, weight: '600', size: 25, line: 26, track: -0.025 },
  /** Brand «COME FELIZ»: Source Serif 4, 25/25, 650 (here 700), tracking -0.035em. */
  brand: { serif: true, weight: '700', size: 25, line: 25, track: -0.035 },
  /** Small capitals above a title («PESO ACTUAL», v2): sans 650 16, +0.04em. */
  overline: { serif: false, weight: '700', size: 16, line: 20, track: 0.04 },
  /** Metric of a card («750 / 2,000 ml»): IBM Plex Sans 17/21, 650 (here 700), tabular figures. */
  metric: { serif: false, weight: '700', size: 17, line: 21, tnum: true, track: -0.025 },
  dataMain: { serif: false, weight: '700', size: 34, line: 40, tnum: true, track: -0.045 },
  dataSecondary: { serif: false, weight: '600', size: 24, line: 30, tnum: true },
  /** Body: IBM Plex Sans 17/23. */
  body: { serif: false, weight: '400', size: 17, line: 23 },
  label: { serif: false, weight: '500', size: 16, line: 22 },
  button: { serif: false, weight: '600', size: 16, line: 22 },
  tab: { serif: false, weight: '500', size: 16, line: 20, track: -0.03 },
  note: { serif: false, weight: '400', size: 16, line: 22 },
} as const;

export type EdTypeKey = keyof typeof ED_TYPE;

/** The role each editorial step now draws with (docs/LEVANTAMIENTO-TIPOGRAFIA.md §3.2). `brand` and `tab` keep their own sizes. */
export const ED_ROLE: Record<Exclude<EdTypeKey, 'brand' | 'tab'>, TypeRole> = {
  screenTitle: 'h1',
  sectionTitle: 'h2',
  cardTitle: 'title',
  overline: 'overline',
  metric: 'numSm',
  dataMain: 'numLg',
  dataSecondary: 'numMd',
  body: 'body',
  label: 'label',
  button: 'button',
  note: 'body',
};

/** «COME FELIZ» is a logo: 19 at «Normal», following the body size (one factor for the whole app, not 0.875 and 0.9). */
const BRAND_NORMAL = 19;

/**
 * Text style of one editorial step, scaled with the app's text size setting (and the phone's own). Every step except the brand
 * and the bottom bar's `tab` is a role of `type`, so the editorial screens and the rest of the app share one scale.
 */
export function edType(key: EdTypeKey, opts?: { wide?: boolean }): TextStyle {
  if (key === 'tab' || key === 'brand') {
    const t = ED_TYPE[key];
    // The bar keeps its pre-density sizes (TAB_SCALES); the brand follows the body size.
    const k = key === 'tab' ? TAB_SCALES[textSize] : (BRAND_NORMAL / t.size) * (Number(type.body.fontSize) / NORMAL_BODY);
    const fontSize = Math.round(t.size * k);
    return {
      fontFamily: t.serif ? DISPLAY_FONT : FONT_FAMILY,
      fontWeight: t.weight,
      fontSize,
      lineHeight: Math.round(t.line * k),
      letterSpacing: Math.round(t.size * k * t.track * 100) / 100,
    };
  }
  if (key !== 'screenTitle') return { ...type[ED_ROLE[key]] };
  const style = titleType('h1', !!opts?.wide);
  const size = Number(style.fontSize);
  return {
    ...style,
    // Android clips the descender of a line shorter than its glyphs even with the padding below («g» of «Registrar comida»,
    // phone tests 30 Nov), so there the title gets a line of 1.18 × its size; web and iOS keep the role's line.
    ...(Platform.OS === 'android' ? { lineHeight: Math.round(size * 1.18) } : null),
    // A title line shorter than its glyphs clips the descender of «Hoy» on the web when the title is clamped to some lines.
    // Padding below the line keeps it whole, and the same negative margin leaves the layout where it was.
    paddingBottom: Math.round(size * 0.16),
    marginBottom: -Math.round(size * 0.16),
  };
}

/**
 * Typographic roles (docs/LEVANTAMIENTO-TIPOGRAFIA.md §3.2, approved by the owner in Dec 2026 with the smaller titles). One table
 * replaces the loose `font.*` keys, the `ED_TYPE` steps and the fixed sizes: each screen asks for a role (`type.body`, `type.h1`).
 * Sizes and line heights are at «Normal»; TEXT_SCALES multiplies them, never below the role's floor, and the line height keeps
 * the role's proportion. The phone's own text size enlarges them on top, up to the role's cap (components/typography.tsx).
 */
export type TypeRole =
  | 'display'
  | 'h1'
  | 'h2'
  | 'title'
  | 'subtitle'
  | 'heading'
  | 'subheading'
  | 'body'
  | 'bodyStrong'
  | 'bodySmall'
  | 'label'
  | 'caption'
  | 'overline'
  | 'button'
  | 'numLg'
  | 'numMd'
  | 'numSm';

type RoleSpec = {
  size: number;
  line: number;
  weight: TextStyle['fontWeight'];
  /** Smallest size at any text size setting. */
  floor?: number;
  /** Tracking in em (React Native takes dp: size × em). */
  track?: number;
  serif?: boolean;
  tnum?: boolean;
  upper?: boolean;
};

export const TYPE_ROLES: Record<TypeRole, RoleSpec> = {
  // Weights (§3.1.4): 700 only for h1, display, section headings (`heading`, owner 8 Dec 2026) and large numbers; 600 for
  // emphasis; 400 for running text.
  display: { size: 36, line: 38, weight: '700', track: -0.02, tnum: true },
  h1: { size: 30, line: 33, weight: '700', track: -0.02, serif: true },
  h2: { size: 21, line: 25, weight: '600', track: -0.01, serif: true },
  title: { size: 18, line: 23, weight: '600', track: -0.01, serif: true },
  subtitle: { size: 14, line: 20, weight: '600', floor: 13 },
  /** A section heading (SectionTitle): the subtitle's size in bold, with c.heading, so it never reads as an option title. */
  heading: { size: 14, line: 20, weight: '700', track: 0.01, floor: 13 },
  /**
   * The question or sub-topic over a group of choices (owner, 8 Dec 2026): bold 700 in c.heading, one step under `heading`.
   * 15, so it stays above the body size at every text size and keeps its 700 in dark mode (darkSmallText only lightens the body
   * size or less).
   */
  subheading: { size: 14, line: 19, weight: '700', track: 0.01, floor: 13 },
  body: { size: 13, line: 19, weight: '400', floor: 12 },
  bodyStrong: { size: 13, line: 19, weight: '600', floor: 12 },
  bodySmall: { size: 12, line: 17, weight: '400', track: 0.005, floor: 12 },
  label: { size: 12, line: 17, weight: '600', track: 0.005, floor: 12 },
  caption: { size: 12, line: 16, weight: '400', track: 0.01, floor: 12 },
  overline: { size: 12, line: 16, weight: '700', track: 0.08, upper: true, floor: 12 },
  button: { size: 13, line: 19, weight: '600', floor: 12 },
  numLg: { size: 25, line: 30, weight: '700', track: -0.02, tnum: true },
  numMd: { size: 18, line: 22, weight: '600', track: -0.01, tnum: true },
  numSm: { size: 13, line: 17, weight: '600', tnum: true, floor: 12 },
};

/** Laptop and tablet (isWide): the body stays the same; only h1 and display go one step up (§3.2). */
const WIDE_ROLES: Partial<Record<TypeRole, Pick<RoleSpec, 'size' | 'line'>>> = {
  h1: { size: 37, line: 39 },
  display: { size: 44, line: 46 },
};

/** The token each role replaced in the migration (phases 0-2); `font.*` and `edType` are now aliases of these roles. */
export const TYPE_ALIASES: Record<TypeRole, string> = {
  display: 'fixed 48 / font.hero + 20',
  h1: "edType('screenTitle')",
  h2: "edType('sectionTitle'), font.page",
  title: "edType('cardTitle'), font.title",
  subtitle: 'font.large',
  heading: 'SectionTitle (font.large + 600)',
  subheading: 'labels of choice groups (font.body / font.small + 600)',
  body: "font.body, edType('body' | 'note')",
  bodyStrong: 'font.body + 600',
  bodySmall: 'font.small',
  label: "edType('label'), font.small + 1",
  caption: 'font.meta, chart axes',
  overline: "edType('overline')",
  button: "edType('button')",
  numLg: "edType('dataMain'), font.hero, fixed 38",
  numMd: "edType('dataSecondary')",
  numSm: "edType('metric')",
};

/** Largest phone text size multiplier per role: 1.5 for body, labels and captions; 1.25 for h1, display, overline and num-lg. */
export const TYPE_MAX_MULTIPLIER: Record<TypeRole, number> = {
  display: 1.25,
  h1: 1.25,
  h2: 1.5,
  title: 1.5,
  subtitle: 1.5,
  heading: 1.5,
  subheading: 1.5,
  body: 1.5,
  bodyStrong: 1.5,
  bodySmall: 1.5,
  label: 1.5,
  caption: 1.5,
  overline: 1.25,
  button: 1.5,
  numLg: 1.25,
  numMd: 1.5,
  numSm: 1.5,
};

const roleStyle = (role: TypeRole, k: number, wide = false): TextStyle => {
  const r = { ...TYPE_ROLES[role], ...(wide ? WIDE_ROLES[role] : null) };
  const fontSize = Math.max(r.floor ?? 0, Math.round(r.size * k));
  return {
    fontFamily: r.serif ? DISPLAY_FONT : FONT_FAMILY,
    fontWeight: r.weight,
    fontSize,
    lineHeight: Math.round((r.line * fontSize) / r.size),
    ...(r.track ? { letterSpacing: Math.round(fontSize * r.track * 100) / 100 } : null),
    ...(r.tnum ? { fontVariant: ['tabular-nums'] as TextStyle['fontVariant'] } : null),
    ...(r.upper ? { textTransform: 'uppercase' as const } : null),
  };
};

const scaledType = (k: number) =>
  Object.fromEntries((Object.keys(TYPE_ROLES) as TypeRole[]).map((role) => [role, roleStyle(role, k)])) as Record<TypeRole, TextStyle>;

/** Text style of each role at the current text size; read when a component renders, updated in place by `applyTextSize`. */
export const type: Record<TypeRole, TextStyle> = scaledType(TEXT_SCALES.normal);

/** Body size at «Normal»: sizes that are not roles (the brand) follow the body's ratio to it. */
const NORMAL_BODY = TYPE_ROLES.body.size;

/** Font size of a role at the current text size, as a number (for SVG text and size arithmetic). */
export const typeSize = (role: TypeRole): number => Number(type[role].fontSize);

/** h1 or display for the window: one step up on a wide window (laptop, tablet, web), as on the phone otherwise. */
export function titleType(role: 'h1' | 'display', wide: boolean): TextStyle {
  return wide ? roleStyle(role, TEXT_SCALES[textSize], true) : { ...type[role] };
}

/**
 * Longest line of running text (§3.6): 32 em, about 65-70 characters of IBM Plex Sans. For paragraphs (ficha, help, chat), not
 * for lists or forms; on a phone the column is narrower than this, so it only acts on wide windows.
 */
export const READING_MAX_EM = 32;
export const readingWidth = (fontSize: number): number => Math.round(fontSize * READING_MAX_EM);

/** The role behind each `font.*` key: the screens that still read `font.small` draw the body-small role, and so on. */
const FONT_ROLE = { meta: 'caption', small: 'bodySmall', body: 'body', large: 'subtitle', title: 'title', page: 'h2', hero: 'numLg' } as const satisfies Record<string, TypeRole>;

const scaledFont = () =>
  Object.fromEntries(Object.entries(FONT_ROLE).map(([key, role]) => [key, typeSize(role)])) as Record<keyof typeof FONT_ROLE, number>;

/** `font.*` sizes at «Normal» (the old 1x base no longer exists: TEXT_SCALES are factors of Normal). */
export const BASE_FONT = scaledFont();

/**
 * Font sizes, read when each component renders. They start at «Normal» (so a screen drawn before the store applies the
 * setting already has the Normal sizes); `applyTextSize` changes them in place; the root layout then remounts the navigator
 * so every screen renders with the new sizes. Each key is an alias of a role (FONT_ROLE).
 */
export const font = { ...scaledFont(), display: DISPLAY_FONT };

export function applyTextSize(size: keyof typeof TEXT_SCALES): void {
  textSize = size in TEXT_SCALES ? size : 'normal';
  Object.assign(type, scaledType(TEXT_SCALES[textSize]));
  Object.assign(font, scaledFont());
}
