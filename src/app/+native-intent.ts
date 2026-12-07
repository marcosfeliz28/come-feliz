import { noteStartupLink } from '../lib/startupLink';

/**
 * expo-router calls this for every link that opens the app (not a route). It only notes the link so the root layout can
 * open it once the app has finished starting (src/lib/startupLink.ts); the path itself goes on unchanged and is never
 * awaited, so the first render is not held up.
 */
export function redirectSystemPath({ path }: { path: string; initial: boolean }): string {
  try {
    noteStartupLink(path);
  } catch {
    // Noting is best effort: the link still goes to expo-router as before.
  }
  return path;
}
