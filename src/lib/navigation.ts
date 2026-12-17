export const HOME_ROUTE = '/' as const;

export const AREA_ROUTES = {
  macros: '/macros',
  movement: '/training',
  plans: '/plans',
  coach: '/coach',
  progress: '/progress',
  settings: '/settings',
} as const;

export type AreaId = keyof typeof AREA_ROUTES;
export type AreaRoute = (typeof AREA_ROUTES)[AreaId];
export type ReturnRoute = typeof HOME_ROUTE | AreaRoute | '/log' | '/daily-macros';

/** Remount private navigation only when the scoped identity changes, never for visual preferences. */
export function rootNavigatorKey(activeAppUserId: string | null | undefined): string {
  return activeAppUserId ?? 'no-session';
}

// '/daily-macros': a guest who finishes Macros creates a profile and lands on «Mis macros de hoy».
const RETURN_ROUTES = new Set<string>([HOME_ROUTE, ...Object.values(AREA_ROUTES), '/log', '/daily-macros']);
// These entries can render a useful guest-safe surface without mounting personal records.
// Macros Simple keeps estimates ephemeral; its Advanced entitlement remains an area-owned guard.
const PUBLIC_AREAS = new Set<AreaId>(['macros']);

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/** Only internal, non-parameterized shell routes can be restored after profile setup. */
export function sanitizeReturnTo(value: string | string[] | undefined): ReturnRoute {
  const candidate = first(value);
  return candidate && RETURN_ROUTES.has(candidate) ? (candidate as ReturnRoute) : HOME_ROUTE;
}

/** Guests enter setup without mounting a private area; returning people go straight to the area. */
export function areaEntry(area: AreaId, hasProfile: boolean) {
  const returnTo = AREA_ROUTES[area];
  return hasProfile || PUBLIC_AREAS.has(area) ? returnTo : { pathname: '/onboarding' as const, params: { returnTo } };
}

export type NavigationActions = {
  canGoBack: () => boolean;
  back: () => void;
  replace: (href: typeof HOME_ROUTE) => void;
  dismissTo: (href: typeof HOME_ROUTE) => void;
};

export function backOrHome(navigation: Pick<NavigationActions, 'canGoBack' | 'back' | 'replace'>): void {
  if (navigation.canGoBack()) navigation.back();
  else navigation.replace(HOME_ROUTE);
}

export function goHome(navigation: Pick<NavigationActions, 'dismissTo'>): void {
  navigation.dismissTo(HOME_ROUTE);
}

/**
 * Let the native stack consume Android Back when it has history. A deep link without history
 * returns to Inicio; Back on Inicio is left to Android so the app can close normally.
 */
export function handleAndroidBack(pathname: string, navigation: Pick<NavigationActions, 'canGoBack' | 'replace'>): boolean {
  if (navigation.canGoBack() || pathname === HOME_ROUTE) return false;
  navigation.replace(HOME_ROUTE);
  return true;
}
