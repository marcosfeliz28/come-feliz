/** SW-16 option 2, selected by Marcos on 1 Dec 2026. */
export const DIRECT_TAB_ROUTES = ['index', 'training', 'log', 'plans', 'coach'] as const;
export const MORE_TAB_ROUTES = ['progress', 'settings'] as const;
export const ALL_TAB_ROUTES = [...DIRECT_TAB_ROUTES, ...MORE_TAB_ROUTES] as const;

export type DirectTabRoute = (typeof DIRECT_TAB_ROUTES)[number];
export type MoreTabRoute = (typeof MORE_TAB_ROUTES)[number];
export type AppTabRoute = (typeof ALL_TAB_ROUTES)[number];

/** Paths reached by the existing five-plus-More control; Macros is separate from the unique Home. */
export const GLOBAL_TAB_PATHS: Readonly<Record<AppTabRoute, string>> = {
  index: '/macros',
  training: '/training',
  log: '/log',
  plans: '/plans',
  coach: '/coach',
  progress: '/progress',
  settings: '/settings',
};

// UI audit of 8 Dec 2026 (A3, A4; owner, 8 Dec): the same bar on Tu día (/today) and Macros (/macros), so neither looks like
// the app was left. No new tab: /macros lights Macros, /today lights none (like Inicio).
const GLOBAL_BAR_PATHS = new Set(['/', '/today', '/macros', '/training', '/log', '/plans', '/coach', '/progress', '/settings']);

export function showsGlobalTabBar(pathname: string): boolean {
  return GLOBAL_BAR_PATHS.has(pathname);
}

export function activeGlobalTab(pathname: string): AppTabRoute | null {
  if (pathname === '/macros') return 'index';
  if (pathname === '/training') return 'training';
  if (pathname === '/log') return 'log';
  if (pathname === '/plans') return 'plans';
  if (pathname === '/coach') return 'coach';
  if (pathname === '/progress') return 'progress';
  if (pathname === '/settings') return 'settings';
  return null;
}

/** Only Macros Simple is guest-safe in this package; all personal destinations keep onboarding. */
export function globalTabDestination(route: AppTabRoute, hasProfile: boolean) {
  const returnTo = GLOBAL_TAB_PATHS[route];
  if (hasProfile || route === 'index') return returnTo;
  return { pathname: '/onboarding' as const, params: { returnTo } };
}

/** Visible height before the phone safe-area inset. */
export const SW16_TAB_BAR_HEIGHT = 82;

/** Touch target: no cell is narrower than this (six equal cells are 52 dp even at 320). */
export const SW16_TAB_MIN_CELL_WIDTH = 48;

/** The preferred label size at Normal; the bar shrinks it only as far as the six names need to fit. */
export const SW16_TAB_LABEL_SIZE = 16;

/**
 * Owner's rule (8 Dec 2026, QA 52): the bar is five destinations plus «Más», always all six on screen, never scrolled,
 * never other items. QA 52 found Coach reachable only by sliding the bar at Normal on a 360 dp phone, and at Muy grande
 * only Macros, Ejercicios and Más in view. The bar now gives six equal cells and fits the label size to the longest name:
 *
 * - the label size is the preferred size, lowered until the longest name fits its cell (measured IBM Plex Sans Bold);
 * - the label follows the phone's text size only up to TAB_LABEL_MAX_MULTIPLIER (`maxFontSizeMultiplier`), and the size
 *   is divided by that scale, so the drawn name still fits;
 * - at very large text (phone scale TAB_ICON_ONLY_SCALE or more) or when a name would be drawn below TAB_LABEL_MIN_DRAWN,
 *   the cells show the picture only; every cell keeps its full name as its accessibility label.
 *
 * Names are never shortened here: the visible names are the approved ones (tabs.* in src/i18n).
 */
export const TAB_LABEL_MAX_MULTIPLIER = 1.3;
export const TAB_ICON_ONLY_SCALE = 1.5;
export const TAB_LABEL_MIN_DRAWN = 10;
/** Space kept at each screen edge, and inside each cell on each side of its name. */
export const TAB_BAR_EDGE = 2;
export const TAB_CELL_PAD = 1;

/** Advance widths of IBM Plex Sans Bold in em (assets/fonts/IBMPlexSans-Variable.ttf at wght 700), rounded up. */
const BOLD_EM: Readonly<Record<string, number>> = {
  a: 0.57, b: 0.61, c: 0.52, d: 0.61, e: 0.57, f: 0.37, g: 0.56, h: 0.6, i: 0.29, j: 0.29, k: 0.58, l: 0.31, m: 0.9,
  n: 0.6, o: 0.57, p: 0.61, q: 0.61, r: 0.41, s: 0.51, t: 0.39, u: 0.6, v: 0.54, w: 0.85, x: 0.57, y: 0.54, z: 0.52,
  A: 0.69, B: 0.67, C: 0.66, D: 0.7, E: 0.61, F: 0.59, G: 0.72, H: 0.73, I: 0.44, J: 0.56, K: 0.7, L: 0.54, M: 0.82,
  N: 0.73, O: 0.72, P: 0.66, Q: 0.72, R: 0.68, S: 0.63, T: 0.59, U: 0.7, V: 0.66, W: 0.98, X: 0.68, Y: 0.65, Z: 0.61,
  á: 0.57, é: 0.57, í: 0.29, ó: 0.57, ú: 0.6, ñ: 0.6, ü: 0.6, ' ': 0.24,
};
/** A letter not in the table counts as a wide one. */
const UNKNOWN_EM = 0.75;

/** Width of a bar label in em, as drawn in bold. */
export function tabLabelEm(label: string): number {
  return Array.from(label).reduce((sum, ch) => sum + (BOLD_EM[ch] ?? UNKNOWN_EM), 0);
}

export type BottomBarFit = {
  /** Width of each of the equal cells. */
  cellWidth: number;
  /** fontSize to set on every label (before the phone's scale, capped at TAB_LABEL_MAX_MULTIPLIER). */
  labelSize: number;
  /** The size the longest name is drawn at (labelSize × the capped phone scale). */
  drawnSize: number;
  /** Pictures only; names stay as accessibility labels. */
  iconOnly: boolean;
};

/**
 * Fits the six names (`labels`: the five direct ones and «Más») into equal cells across `width`. Pure, for tests.
 * `preferred` is the app text preference's label size (16 at Normal); it is never exceeded.
 */
export function fitBottomBar(labels: readonly string[], width: number, fontScale = 1, preferred = SW16_TAB_LABEL_SIZE): BottomBarFit {
  const count = Math.max(1, labels.length);
  const safeWidth = Number.isFinite(width) && width > 0 ? width : 360;
  const cellWidth = (safeWidth - 2 * TAB_BAR_EDGE) / count;
  const room = cellWidth - 2 * TAB_CELL_PAD;
  const phoneScale = Number.isFinite(fontScale) && fontScale > 0 ? fontScale : 1;
  const scale = Math.min(Math.max(phoneScale, 1), TAB_LABEL_MAX_MULTIPLIER);
  const longest = Math.max(1, ...labels.map(tabLabelEm));
  const labelSize = Math.max(1, Math.min(Math.floor(preferred), Math.floor(room / (longest * scale))));
  const drawnSize = labelSize * scale;
  return { cellWidth, labelSize, drawnSize, iconOnly: phoneScale >= TAB_ICON_ONLY_SCALE || drawnSize < TAB_LABEL_MIN_DRAWN };
}
