/** Approved SW-16 B7 bottom navigation (Marcos, 1 Dec 2026). */
export const B7_TAB_ROUTES = ['index', 'progress', 'training', 'log', 'plans', 'coach', 'settings'] as const;

export type B7TabRoute = (typeof B7_TAB_ROUTES)[number];

/** Visible height before the phone safe-area inset. */
export const B7_TAB_BAR_HEIGHT = 72;

/**
 * Seven equal cells still leave at least 45.7 dp on a 320 dp phone.
 * Vertical height is 72 dp; the full accessible name remains on the tab.
 */
export const B7_TAB_MIN_CELL_WIDTH = 44;

const ES_SHORT: Readonly<Record<B7TabRoute, string>> = {
  index: 'Macros',
  progress: 'Progre.',
  training: 'Entrena',
  log: 'Añadir',
  plans: 'Planes',
  coach: 'Coach',
  settings: 'Ajustes',
};

const EN_SHORT: Readonly<Record<B7TabRoute, string>> = {
  index: 'Macros',
  progress: 'Progr.',
  training: 'Train',
  log: 'Add',
  plans: 'Plans',
  coach: 'Coach',
  settings: 'Settings',
};

export function b7TabLabel(route: B7TabRoute, locale: string): string {
  return (locale.toLowerCase().startsWith('en') ? EN_SHORT : ES_SHORT)[route];
}
