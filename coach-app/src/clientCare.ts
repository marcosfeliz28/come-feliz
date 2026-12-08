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

export type AttentionReason = 'waiting' | 'checkin_unreviewed' | 'checkin_missing' | 'quiet';
export type Attention = { client: string; reason: AttentionReason; days: number };

/**
 * L3-28: what this PC knows of a client's weekly check-ins (src/lib/checkin.ts), kept in settings.bin. The server
 * cannot read them (they travel as encrypted chat texts), so the Central notes them as it opens the messages.
 * `seq`/`week`/`at`: the newest check-in seen; `reviewedSeq`: the newest one a coach marked «revisado»;
 * `scannedAt`: the thread's lastAt when its newest messages were last looked at.
 */
export type CheckinState = { seq?: number; week?: string; at?: number; reviewedSeq?: number; scannedAt?: number };
/** A plan that is running (state active, with its day 1): the client is expected to send a check-in each week. */
export type RunningPlan = { startDate: string; endDate?: string | null };

/**
 * A check-in is expected every 7 days while a plan runs, the first one 7 days after day 1 (the phone's reminder,
 * src/lib/checkinReminder.ts). It counts as missing after 2 more days without one.
 */
export const CHECKIN_EVERY_DAYS = 7;
export const CHECKIN_GRACE_DAYS = 2;

const dateMs = (key: string) => Date.parse(`${key}T12:00:00Z`);

/** One check-in state read from settings.bin; null if there is nothing usable in it. */
export function cleanCheckin(raw: unknown): CheckinState | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  const out: CheckinState = {};
  const int = (v: unknown) => Number.isSafeInteger(v) && (v as number) >= 0;
  if (int(r.seq)) out.seq = r.seq as number;
  if (typeof r.week === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.week)) out.week = r.week;
  if (int(r.at)) out.at = r.at as number;
  if (int(r.reviewedSeq)) out.reviewedSeq = r.reviewedSeq as number;
  if (int(r.scannedAt)) out.scannedAt = r.scannedAt as number;
  return Object.keys(out).length ? out : null;
}

/** The state after seeing the check-in message `seq` (only a newer one replaces what is known). */
export function sawCheckin(state: CheckinState | undefined, seq: number, week: string, at: number): CheckinState {
  if (state?.seq !== undefined && state.seq >= seq) return state;
  return { ...state, seq, week, at };
}

/** One opened chat message as noteCheckins needs it: `checkinWeek` when it is a client's check-in. */
export type SeenMessage = { seq: number; sender: 'client' | 'coach'; createdAt: number; checkinWeek?: string };

/**
 * The state after a page of messages: the newest check-in in it is noted. The first time a client's check-ins are seen
 * (the first run after this was added, or a new PC), one the coach already answered (a coach message after it in the
 * page) counts as reviewed, so weeks-old check-ins do not all show as «sin revisar». `scannedAt`: set when the page is
 * the newest one (the thread's lastAt is its newest message).
 */
export function noteCheckinPage(state: CheckinState | undefined, page: readonly SeenMessage[], newestPage: boolean): CheckinState | undefined {
  let next = state;
  for (const m of page) if (m.sender === 'client' && m.checkinWeek) next = sawCheckin(next, m.seq, m.checkinWeek, m.createdAt);
  if (next && next !== state && state?.seq === undefined && next.seq !== undefined && page.some((m) => m.sender === 'coach' && m.seq > next!.seq!)) {
    next = { ...next, reviewedSeq: Math.max(next.reviewedSeq ?? -1, next.seq) };
  }
  if (newestPage && page.length) {
    const newest = Math.max(...page.map((m) => m.createdAt));
    if (newest > (next?.scannedAt ?? 0)) next = { ...(next ?? {}), scannedAt: newest };
  }
  return next;
}

/** Whether the newest check-in seen has not been marked as reviewed. */
export function checkinUnreviewed(state: CheckinState | undefined): boolean {
  return state?.seq !== undefined && (state.reviewedSeq ?? -1) < state.seq;
}

/**
 * Days a running plan's check-in is overdue, or null when none is missing: counted from the last check-in received
 * (or from day 1, before the first one), once more than CHECKIN_EVERY_DAYS + CHECKIN_GRACE_DAYS have passed. A plan
 * that has not started or has ended expects nothing.
 */
export function checkinOverdueDays(plan: RunningPlan | undefined, state: CheckinState | undefined, now: number): number | null {
  if (!plan || !/^\d{4}-\d{2}-\d{2}$/.test(plan.startDate)) return null;
  const start = dateMs(plan.startDate);
  if (now < start) return null;
  if (plan.endDate && /^\d{4}-\d{2}-\d{2}$/.test(plan.endDate) && now > dateMs(plan.endDate) + DAY_MS) return null;
  const from = Math.max(start, state?.at ?? 0);
  const days = Math.floor((now - from) / DAY_MS);
  return days >= CHECKIN_EVERY_DAYS + CHECKIN_GRACE_DAYS ? days : null;
}

/**
 * Who needs Marcos now, most urgent first, each client once (with the most urgent reason):
 * - «waiting»: the client wrote and Marcos has not read it, oldest message first;
 * - «checkin_unreviewed» (L3-28): a weekly check-in was received (and read) but nobody marked it «revisado»;
 * - «checkin_missing» (L3-28): a running plan's weekly check-in did not arrive (CHECKIN_EVERY_DAYS + grace), once the
 *   thread's newest messages were looked at;
 * - «quiet»: nobody has written for QUIET_DAYS days or more, longest silence first.
 * Clients tagged «pausa» are left out of «quiet» and «checkin_missing» (on holiday, plan finished…).
 */
export function needsAttention(
  threads: readonly CareThread[],
  tags: Record<string, readonly string[]>,
  now: number,
  checkins: { states?: Record<string, CheckinState>; plans?: Record<string, RunningPlan> } = {},
): Attention[] {
  const groups: Record<AttentionReason, Attention[]> = { waiting: [], checkin_unreviewed: [], checkin_missing: [], quiet: [] };
  for (const t of threads) {
    const days = t.lastAt ? Math.max(0, Math.floor((now - t.lastAt) / DAY_MS)) : 0;
    const paused = (tags[t.client] ?? []).includes('pausa');
    const state = checkins.states?.[t.client];
    // Not claimed missing until the thread's newest messages were looked at (a check-in may be among them).
    const scanned = !t.lastAt || (state?.scannedAt ?? 0) >= t.lastAt;
    const overdue = paused || !scanned ? null : checkinOverdueDays(checkins.plans?.[t.client], state, now);
    if (t.unread > 0) groups.waiting.push({ client: t.client, reason: 'waiting', days });
    else if (checkinUnreviewed(state)) groups.checkin_unreviewed.push({ client: t.client, reason: 'checkin_unreviewed', days: Math.max(0, Math.floor((now - (state!.at ?? now)) / DAY_MS)) });
    else if (overdue !== null) groups.checkin_missing.push({ client: t.client, reason: 'checkin_missing', days: overdue });
    else if (t.lastAt && days >= QUIET_DAYS && !paused) groups.quiet.push({ client: t.client, reason: 'quiet', days });
  }
  for (const g of Object.values(groups)) g.sort((a, b) => b.days - a.days);
  return [...groups.waiting, ...groups.checkin_unreviewed, ...groups.checkin_missing, ...groups.quiet];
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
