/**
 * A link opened while the app is still starting (QA 40 D1: `comefeliz-qa:///workout-exercise?id=…` right after launch left
 * the app on Inicio). Two things drop it during boot: the root layout renders no navigator until the diary is loaded, and
 * the root Stack is re-keyed once the session identity resolves (`rootNavigatorKey`), which resets it to `index`.
 *
 * `src/app/+native-intent.ts` notes every incoming link here until the root layout calls `takeStartupLink()` once the
 * navigator is mounted with its final key; the layout then opens the held path (only if the screen is not already there).
 * After that point links are left to expo-router as usual. Nothing here blocks or rewrites the link itself.
 */
let settled = false;
let pending: string | null = null;

/** The in-app path of a deep link (`scheme:///path?q`, `scheme://path?q`, `https://host/path?q` or `/path`); null for the root. */
export function inAppPath(url: string): string | null {
  if (typeof url !== 'string' || !url.trim()) return null;
  let rest: string;
  const web = /^https?:\/\/[^/?#]*(.*)$/i.exec(url);
  const custom = /^[a-z][a-z0-9+.-]*:\/\/(.*)$/i.exec(url);
  if (web) rest = web[1];
  else if (custom) rest = custom[1];
  else rest = url;
  rest = rest.replace(/#.*$/, '');
  // Expo Go / dev-client form: exp://host/--/path
  rest = rest.replace(/^[^?]*?\/--\//, '/');
  if (!rest.startsWith('/')) rest = `/${rest}`;
  rest = rest.replace(/^\/{2,}/, '/');
  const path = rest.split('?')[0];
  if (path === '/' || path === '') return null;
  return rest;
}

/** Called for every incoming link (initial and later). Holds the latest one only while the app is starting. */
export function noteStartupLink(url: string): void {
  if (settled) return;
  const path = inAppPath(url);
  if (path) pending = path;
}

/** The navigator is mounted for good: returns the held path (once) and stops holding new links. */
export function takeStartupLink(): string | null {
  settled = true;
  const path = pending;
  pending = null;
  return path;
}

/** Whether `href` already points at the screen `pathname` shows (query ignored), so the replay never pushes it twice. */
export function samePath(href: string, pathname: string): boolean {
  const strip = (p: string) => (p.split('?')[0].replace(/\/+$/, '') || '/');
  return strip(href) === strip(pathname);
}

/** Tests only. */
export function resetStartupLinkForTests(): void {
  settled = false;
  pending = null;
}
