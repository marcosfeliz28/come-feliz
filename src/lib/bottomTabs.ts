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

const GLOBAL_BAR_PATHS = new Set(['/', '/training', '/log', '/plans', '/coach', '/progress', '/settings']);

export function showsGlobalTabBar(pathname: string): boolean {
  return GLOBAL_BAR_PATHS.has(pathname);
}

export function activeGlobalTab(pathname: string): AppTabRoute | null {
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

/** Every direct destination can grow inside the horizontal rail; More stays fixed. */
export const SW16_TAB_MIN_CELL_WIDTH = 48;

/** Every destination name remains visible at the product accessibility floor. */
export const SW16_TAB_LABEL_SIZE = 16;

/** Conservative IBM Plex Sans estimate used before native text measurement. */
export function sw16LabelWidth(label: string, fontScale = 1, fontSize = SW16_TAB_LABEL_SIZE): number {
  const scale = Math.min(Math.max(Number.isFinite(fontScale) ? fontScale : 1, 1), 2);
  return Math.max(SW16_TAB_MIN_CELL_WIDTH, Math.ceil(Array.from(label).length * 0.5 * fontSize * scale + 8));
}

/** Horizontal padding of each bar cell (EdTabBar `paddingHorizontal: 8` on both sides). */
export const SW16_TAB_CELL_PADDING = 8;

/**
 * Width of the fixed More cell. Its text must never be ellipsized («M…» at Grande and Muy grande, QA 35): it counts the
 * cell's padding and a wider per-letter estimate («M» is wide). «Más»/«More» at 16 dp and scale 1 stay at 48.
 */
export function sw16MoreWidth(label: string, fontScale = 1, fontSize = SW16_TAB_LABEL_SIZE): number {
  const scale = Math.min(Math.max(Number.isFinite(fontScale) ? fontScale : 1, 1), 2);
  return Math.max(SW16_TAB_MIN_CELL_WIDTH, Math.ceil(Array.from(label).length * 0.62 * fontSize * scale + 2 * SW16_TAB_CELL_PADDING));
}

export function sw16Layout(
  labels: readonly string[],
  availableWidth: number,
  fontScale = 1,
  moreLabel = 'Más',
  fontSize = SW16_TAB_LABEL_SIZE,
) {
  const moreWidth = sw16MoreWidth(moreLabel, fontScale, fontSize);
  const directWidths = labels.map((label) => sw16LabelWidth(label, fontScale, fontSize));
  const directAvailable = Math.max(0, availableWidth - moreWidth);
  return {
    moreWidth,
    directWidths,
    directAvailable,
    scrollDirect: directWidths.reduce((sum, width) => sum + width, 0) > directAvailable,
  };
}

/**
 * The bar's label size: the app text preference (`preferred`) only as far as the five direct names and More still fit
 * without scrolling, never below the 16 dp floor. At Normal (16) nothing changes; at Grande/Muy grande on a phone the
 * labels stay at 16 instead of pushing destinations off the rail (QA 35: only Macros, Ejercicios, Registrar and «M…»).
 */
export function sw16BarLabelSize(
  labels: readonly string[],
  availableWidth: number,
  fontScale = 1,
  moreLabel = 'Más',
  preferred = SW16_TAB_LABEL_SIZE,
): number {
  for (let size = Math.floor(preferred); size > SW16_TAB_LABEL_SIZE; size -= 1) {
    if (!sw16Layout(labels, availableWidth, fontScale, moreLabel, size).scrollDirect) return size;
  }
  return SW16_TAB_LABEL_SIZE;
}
