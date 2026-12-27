import { kvGet, kvSet } from '../db/repo';
import { getActiveAppUserId } from './accountState';

/**
 * «Mis suplementos» (audit point 44): the supplements a person says they take, and an optional daily reminder. HEALTH DATA THAT
 * STAYS ON THIS PHONE: one kv row per profile owner (`suppTaking.v1:<owner id>`, like the exercise favourites), never sent to the
 * server, the coach or the AI; it travels only in the person's own backup file, and «Borrar todos mis datos» removes it.
 * With no profile owner (web, or the secure storage is unavailable) nothing can be stored: `read` returns null and writes throw.
 */

export const SUPPLEMENTS_TAKING_KEY_PREFIX = 'suppTaking.v1:';
export const MAX_TAKING = 60;
/** The list already holds MAX_TAKING entries: the screen says so instead of doing nothing. */
export class SupplementsListFullError extends Error {}
export const SUPPLEMENT_ID_RE = /^[a-z0-9][a-z0-9-]{0,79}$/;

export type SupplementReminder = { enabled: boolean; hour: number; minute: number };
export type SupplementsTaking = { ids: string[]; reminder: SupplementReminder };

export const DEFAULT_SUPPLEMENT_REMINDER: SupplementReminder = { enabled: false, hour: 9, minute: 0 };

/**
 * The risk-flagged entries of the catalog (`risk` set: high risk or banned in sport; the «Evita» list of partitionByRisk). Owner's
 * decision (7 Dec 2026, option A): they cannot be marked «Lo tomo», added to «Mis suplementos» or reminded. Their sheet stays
 * readable with its warning. A list saved before this keeps them (nothing of the person's is deleted): they are shown with
 * the warning, never counted for the reminder, and can be removed. Kept here as ids so the reminder planner does not load the
 * whole catalog; supplementsTaking.test.ts checks it is exactly the catalog's risk-flagged set.
 */
export const RISK_FLAGGED_SUPPLEMENT_IDS: ReadonlySet<string> = new Set(['dmaa', 'ephedra', 'sarms', 'yohimbe']);

/** Whether an entry may be added to the list (and reminded): never a risk-flagged one. */
export function canAddToSupplementList(id: string): boolean {
  return !RISK_FLAGGED_SUPPLEMENT_IDS.has(id);
}

const isInt = (v: unknown, min: number, max: number): v is number => typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max;

/** Anything stored (or restored from a file) becomes a valid value: unknown shapes give the empty state, never an error. */
export function sanitizeTaking(raw: unknown): SupplementsTaking {
  const out: SupplementsTaking = { ids: [], reminder: { ...DEFAULT_SUPPLEMENT_REMINDER } };
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  const r = raw as Record<string, unknown>;
  if (Array.isArray(r.ids)) {
    out.ids = [...new Set(r.ids.filter((id): id is string => typeof id === 'string' && SUPPLEMENT_ID_RE.test(id)))].slice(0, MAX_TAKING);
  }
  const rem = r.reminder as Record<string, unknown> | undefined;
  if (rem && typeof rem === 'object' && isInt(rem.hour, 0, 23) && isInt(rem.minute, 0, 59)) {
    out.reminder = { enabled: rem.enabled === true, hour: rem.hour, minute: rem.minute };
  }
  return out;
}

let writes: Promise<unknown> = Promise.resolve();

/** The active profile's list and reminder, or null when this phone has no profile owner. Re-checks the owner after the read. */
export async function readSupplementsTaking(): Promise<SupplementsTaking | null> {
  const owner = await getActiveAppUserId();
  if (!owner) return null;
  const value = sanitizeTaking(await kvGet<unknown>(SUPPLEMENTS_TAKING_KEY_PREFIX + owner));
  // The profile can change during the read: never show the previous profile's list.
  return (await getActiveAppUserId()) === owner ? value : null;
}

async function mutate(change: (current: SupplementsTaking) => SupplementsTaking): Promise<SupplementsTaking> {
  const owner = await getActiveAppUserId();
  if (!owner) throw new Error('Supplements list unavailable');
  const op = writes.then(async () => {
    const before = sanitizeTaking(await kvGet<unknown>(SUPPLEMENTS_TAKING_KEY_PREFIX + owner));
    if ((await getActiveAppUserId()) !== owner) throw new Error('Supplements profile changed');
    const next = sanitizeTaking(change(before));
    await kvSet(SUPPLEMENTS_TAKING_KEY_PREFIX + owner, next);
    return next;
  });
  writes = op.catch(() => undefined);
  return op;
}

/** Marks or unmarks «Lo tomo». Returns the new state. A risk-flagged entry can be removed but never added. */
export function setSupplementTaking(id: string, taking: boolean): Promise<SupplementsTaking> {
  if (!SUPPLEMENT_ID_RE.test(id)) return Promise.reject(new Error('Invalid supplement id'));
  if (taking && !canAddToSupplementList(id)) return Promise.reject(new Error('Risk-flagged supplement cannot be added'));
  return mutate((cur) => {
    const ids = taking ? [...new Set([...cur.ids, id])] : cur.ids.filter((x) => x !== id);
    if (ids.length > MAX_TAKING) throw new SupplementsListFullError('Supplements list capacity reached');
    return { ...cur, ids };
  });
}

/** Saves the daily reminder (time and on/off). */
export function setSupplementReminder(reminder: SupplementReminder): Promise<SupplementsTaking> {
  return mutate((cur) => ({ ...cur, reminder }));
}

/**
 * When the daily reminder should go off, or null: only with the reminder on AND at least one supplement marked that is not
 * risk-flagged (a kept, older risk-flagged item never makes it sound), and only for the active profile. Read by the reminder planner (src/lib/notifications.ts), which applies the quiet hours and days.
 */
export async function supplementReminderTime(): Promise<{ hour: number; minute: number } | null> {
  const taking = await readSupplementsTaking();
  if (!taking || !taking.reminder.enabled || !taking.ids.some(canAddToSupplementList)) return null;
  return { hour: taking.reminder.hour, minute: taking.reminder.minute };
}

/**
 * The plain text a person can share with their doctor through the phone's share sheet. Names only, from the catalog: no amounts
 * (the app gives none for a person), nothing about the body, and the app's own notice at the end.
 */
export function supplementsShareText(
  names: readonly string[],
  strings: { title: string; intro: string; dateLabel: string; coachLine: string; notice: string },
  date: string,
): string {
  return [
    strings.title,
    `${strings.dateLabel}: ${date}`,
    '',
    strings.intro,
    ...names.map((n) => `• ${n}`),
    '',
    strings.coachLine,
    strings.notice,
  ].join('\n');
}
