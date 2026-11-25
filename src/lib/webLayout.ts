import { Platform } from 'react-native';

import { CONTENT_MAX_WIDTH } from '../theme';

/**
 * Side padding that keeps the tab bar's buttons inside the readable column when the app runs in a wide
 * browser window. Phones and the native apps get 0: the bar keeps its full width there.
 */
export function tabBarSidePadding(width: number, platform: string = Platform.OS): number {
  if (platform !== 'web') return 0;
  return Math.max(0, Math.floor((width - CONTENT_MAX_WIDTH) / 2));
}

/**
 * The browser's file storage (where the web version keeps the diary) lets one tab at a time open the database.
 * A second tab fails at start with this error: it gets its own message instead of a generic «algo salió mal».
 */
export function isStorageBusyError(e: unknown): boolean {
  const text = e instanceof Error ? `${e.name} ${e.message}` : String(e ?? '');
  return /NoModificationAllowedError|createSyncAccessHandle|Access Handles cannot be created/i.test(text);
}

/** Colour of the browser's address bar: the app's forest green in light mode, its deep forest in dark mode. */
export function webThemeColor(scheme: string | null | undefined): string {
  return scheme === 'dark' ? '#10201B' : '#183E33';
}
