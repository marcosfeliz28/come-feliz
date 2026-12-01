/** SW-16 option 2, selected by Marcos on 1 Dec 2026. */
export const DIRECT_TAB_ROUTES = ['index', 'training', 'log', 'plans', 'coach'] as const;
export const MORE_TAB_ROUTES = ['progress', 'settings'] as const;
export const ALL_TAB_ROUTES = [...DIRECT_TAB_ROUTES, ...MORE_TAB_ROUTES] as const;

export type DirectTabRoute = (typeof DIRECT_TAB_ROUTES)[number];
export type MoreTabRoute = (typeof MORE_TAB_ROUTES)[number];
export type AppTabRoute = (typeof ALL_TAB_ROUTES)[number];

/** Visible height before the phone safe-area inset. */
export const SW16_TAB_BAR_HEIGHT = 82;

/** Six controls (five destinations plus More) leave 53.3 dp on a 320 dp phone. */
export const SW16_TAB_MIN_CELL_WIDTH = 44;

/** The full active destination name is the only visible label in the compact bar. */
export const SW16_TAB_LABEL_SIZE = 16;
