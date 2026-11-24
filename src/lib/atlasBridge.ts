import { MUSCLES, type Muscle } from './muscles';

/*
 * Messages between the app and the 3D atlas page (assets/atlas/atlas.html, shown in a WebView; contract in
 * docs/INSTRUCTIVO_CHATGPT_PAQUETE_G.md, G1). The page is third-party code: everything it sends is checked here and
 * anything else is ignored. What the app sends is built here too, never from free text.
 */

export type AtlasEvent = { type: 'ready' } | { type: 'muscle'; muscle: Muscle } | { type: 'no3d' };
export type AtlasCommand = { type: 'lang'; lang: 'es' | 'en' } | { type: 'side'; side: 'front' | 'back' } | { type: 'select'; muscle: Muscle | null };

const MAX_MESSAGE = 500;

/** One message from the page, or null when it isn't one of the three allowed. */
export function parseAtlasEvent(data: unknown): AtlasEvent | null {
  if (typeof data !== 'string' || data.length > MAX_MESSAGE) return null;
  let raw: unknown;
  try {
    raw = JSON.parse(data);
  } catch {
    return null;
  }
  if (!raw || typeof raw !== 'object') return null;
  const m = raw as Record<string, unknown>;
  if (m.type === 'ready' || m.type === 'no3d') return { type: m.type };
  if (m.type === 'muscle' && typeof m.muscle === 'string' && (MUSCLES as readonly string[]).includes(m.muscle)) return { type: 'muscle', muscle: m.muscle as Muscle };
  return null;
}

/** The script that delivers one command to the page (injectJavaScript); the JSON is the only variable part. */
export function atlasCommandScript(cmd: AtlasCommand): string {
  return `window.postMessage(${JSON.stringify(JSON.stringify(cmd))}, '*'); true;`;
}
