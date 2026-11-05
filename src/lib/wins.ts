import { isValidDateKey } from './dates';

/*
 * «Logros sin báscula» (improvement 8 of the 20 for calories and macros): what changes that the scale
 * doesn't see. The person writes it down when they notice it («duermo mejor», «la ropa me queda mejor»).
 * Nothing is computed or judged: it is their own diary of wins, kept on the phone (kv `nonScaleWins`,
 * included in the backup like the rest of the kv) and never sent anywhere.
 */

export const WIN_KINDS = ['sleep', 'energy', 'clothes', 'stairs', 'mood', 'cooking', 'water', 'strength', 'other'] as const;
export type WinKind = (typeof WIN_KINDS)[number];

export type Win = { id: string; kind: WinKind; /** Own words; required for «other», optional note for the rest. */ text?: string; date: string };

export const WINS_KV = 'nonScaleWins';
export const WIN_LIMITS = { count: 300, textChars: 120 } as const;

const isKind = (v: unknown): v is WinKind => typeof v === 'string' && (WIN_KINDS as readonly string[]).includes(v);

/** What was stored, kept only where it is valid: newest first, within the limits. */
export function sanitizeWins(raw: unknown): Win[] {
  if (!Array.isArray(raw)) return [];
  const out: Win[] = [];
  const ids = new Set<string>();
  for (const r of raw) {
    if (!r || typeof r !== 'object') continue;
    const { id, kind, text, date } = r as Record<string, unknown>;
    if (typeof id !== 'string' || !id || id.length > 64 || ids.has(id) || !isKind(kind) || typeof date !== 'string' || !isValidDateKey(date)) continue;
    const clean = typeof text === 'string' ? text.trim().slice(0, WIN_LIMITS.textChars) : '';
    if (kind === 'other' && !clean) continue;
    ids.add(id);
    out.push(clean ? { id, kind, text: clean, date } : { id, kind, date });
  }
  return sortWins(out).slice(0, WIN_LIMITS.count);
}

const sortWins = (list: Win[]) => [...list].sort((a, b) => (a.date === b.date ? b.id.localeCompare(a.id) : b.date.localeCompare(a.date)));

/**
 * Adds a win. The same kind twice on the same day (without own words) is kept once: a second tap
 * doesn't double it. Returns the same list when the win is not valid.
 */
export function addWin(list: readonly Win[], win: Win): Win[] {
  const [clean] = sanitizeWins([win]);
  if (!clean) return [...list];
  if (!clean.text && list.some((w) => w.kind === clean.kind && w.date === clean.date && !w.text)) return [...list];
  return sortWins([clean, ...list.filter((w) => w.id !== clean.id)]).slice(0, WIN_LIMITS.count);
}

export function removeWin(list: readonly Win[], id: string): Win[] {
  return list.filter((w) => w.id !== id);
}

/** How many wins of each kind, most frequent first (only kinds with at least one). */
export function winCounts(list: readonly Win[]): { kind: WinKind; count: number }[] {
  const counts = new Map<WinKind, number>();
  for (const w of list) counts.set(w.kind, (counts.get(w.kind) ?? 0) + 1);
  return [...counts].map(([kind, count]) => ({ kind, count })).sort((a, b) => b.count - a.count || WIN_KINDS.indexOf(a.kind) - WIN_KINDS.indexOf(b.kind));
}
