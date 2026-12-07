/*
 * Central de Marcos: private notes, tags and saved replies, and the «Necesitan atención» list. Pure functions,
 * shared by the main process and the tests. Notes and tags stay on this PC (settings.bin, protected by the
 * operating system); the server never sees them.
 */

export const CARE_LIMITS = { noteChars: 4000, tags: 8, tagChars: 24, replies: 30, replyChars: 1000 } as const;

/**
 * A client id is the app user id the server gives each phone («cf_» + 43 base64url characters, server/src/lib/session.ts).
 * It is the key of the names, notes, tags and chat keys kept in settings.bin: anything else (a name like `__proto__` or
 * `constructor`, a long or odd string) is never used as a key (security audit of 7 December 2026).
 */
export const CLIENT_ID_RE = /^cf_[A-Za-z0-9_-]{43}$/;
export const isClientId = (v: unknown): v is string => typeof v === 'string' && CLIENT_ID_RE.test(v);

/**
 * A per-client map read from settings.bin, rebuilt with only the entries whose key is a client id and whose value
 * passes `clean` (null/undefined drops it). Never trusts the file's own object: the result has a plain prototype.
 */
export function cleanByClient<T>(raw: unknown, clean: (value: unknown) => T | null | undefined): Record<string, T> {
  const out: Record<string, T> = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const [id, value] of Object.entries(raw)) {
    if (!isClientId(id)) continue;
    const kept = clean(value);
    if (kept !== null && kept !== undefined) out[id] = kept;
  }
  return out;
}

/** A client is «quiet» after this many days without any message in the chat. */
export const QUIET_DAYS = 7;
const DAY_MS = 86_400_000;

export type CareThread = { client: string; lastAt: number | null; unread: number };

export type Attention = { client: string; reason: 'waiting' | 'quiet'; days: number };

/**
 * Who needs Marcos now, most urgent first:
 * - «waiting»: the client wrote and Marcos has not read it, oldest message first;
 * - «quiet»: nobody has written for QUIET_DAYS days or more, longest silence first.
 * Clients tagged «pausa» are left out of «quiet» (on holiday, plan finished…).
 */
export function needsAttention(threads: readonly CareThread[], tags: Record<string, readonly string[]>, now: number): Attention[] {
  const waiting: Attention[] = [];
  const quiet: Attention[] = [];
  for (const t of threads) {
    const days = t.lastAt ? Math.max(0, Math.floor((now - t.lastAt) / DAY_MS)) : 0;
    if (t.unread > 0) waiting.push({ client: t.client, reason: 'waiting', days });
    else if (t.lastAt && days >= QUIET_DAYS && !(tags[t.client] ?? []).includes('pausa')) quiet.push({ client: t.client, reason: 'quiet', days });
  }
  waiting.sort((a, b) => b.days - a.days);
  quiet.sort((a, b) => b.days - a.days);
  return [...waiting, ...quiet];
}

/** Tags written as «perder grasa, rodilla, Pausa» → ['perder grasa', 'rodilla', 'pausa']: trimmed, lower case, no repeats. */
export function cleanTags(raw: unknown): string[] {
  const list = Array.isArray(raw) ? raw : typeof raw === 'string' ? raw.split(',') : [];
  const out: string[] = [];
  for (const item of list) {
    if (typeof item !== 'string') continue;
    const tag = item.trim().toLowerCase().replace(/\s+/g, ' ').slice(0, CARE_LIMITS.tagChars);
    if (tag && !out.includes(tag)) out.push(tag);
    if (out.length === CARE_LIMITS.tags) break;
  }
  return out;
}

export function cleanNote(raw: unknown): string {
  return typeof raw === 'string' ? raw.slice(0, CARE_LIMITS.noteChars).trim() : '';
}

/** Saved replies: non-empty, trimmed, no repeats, within the limits. */
export function cleanReplies(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const out: string[] = [];
  for (const item of raw) {
    if (typeof item !== 'string') continue;
    const text = item.trim().slice(0, CARE_LIMITS.replyChars);
    if (text && !out.includes(text)) out.push(text);
    if (out.length === CARE_LIMITS.replies) break;
  }
  return out;
}

/** «{nombre}» in a saved reply becomes the client's name (or nothing, if Marcos has not named them). */
export function fillReply(text: string, name: string | null): string {
  const filled = name ? text.replace(/\{nombre\}/gi, name) : text.replace(/,?\s*\{nombre\}/gi, '');
  return filled.replace(/ +([,.!?])/g, '$1').replace(/ {2,}/g, ' ').trim();
}

/**
 * Brand rules (docs/AUDITORIA.md): Marcos is not a doctor or dietitian, no guaranteed results, no supplements.
 * Only a warning before publishing or saving; Marcos decides.
 */
const BRAND_RULES: [RegExp, string][] = [
  [/garantiz/i, 'No prometas resultados garantizados.'],
  [/suplement/i, 'No recomiendes suplementos.'],
  [/\bsoy (?:tu )?(?:m[eé]dico|nutricionista|doctor)/i, 'No te presentes como médico ni nutricionista.'],
];

export function brandWarnings(text: string): string[] {
  return BRAND_RULES.filter(([re]) => re.test(text)).map(([, why]) => why);
}

/** Starting replies, written in Marcos's voice; he can change or delete them. Nothing medical, no promises. */
export const DEFAULT_REPLIES = [
  '¡Hola {nombre}! Ya vi tu mensaje, te respondo con calma hoy mismo.',
  '¡Buen trabajo esta semana, {nombre}! Lo importante es la constancia, no la perfección.',
  '¿Cómo te fue con el plan esta semana? Cuéntame qué te costó más.',
  'Recuerda: si algo te duele o te sientes mal, para y consulta con tu médico.',
];
