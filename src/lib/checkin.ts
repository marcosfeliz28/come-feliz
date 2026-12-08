/*
 * Weekly check-in («Revisión semanal», coaching improvement 1). The client answers a few questions once a week and
 * it travels as an ordinary chat text (end-to-end encrypted, src/lib/e2e.ts), so the server needs nothing new and
 * keeps reading nothing. The text is readable by a person, and its last line carries the same answers as data, so
 * the coach's program (coach-app) can show them as a card. Shared by the app and the program.
 */

import { CHECKIN_PHOTO_LIMITS, sanitizeCheckInPhotoRef, type CheckInPhotoAngle, type CheckInPhotoRef } from './checkinPhotos';

export const CHECKIN_TAG = 'cf-checkin-v1';
/** Waist and hip in centimetres (point 60): only plausible values are kept, never interpreted. */
export const CHECKIN_LIMITS = { textChars: 500, cmMin: 40, cmMax: 250 } as const;

export type CheckIn = {
  v: 1;
  /** Monday of the week it is about ('YYYY-MM-DD'). */
  week: string;
  /** 1 (very hard) to 5 (very good). */
  feeling: 1 | 2 | 3 | 4 | 5;
  /** Shared only when the client chooses to. */
  weightKg?: number;
  /** Days with something logged in that week, 0 to 7 (from the app, not typed). */
  daysLogged?: number;
  hardest?: string;
  proud?: string;
  question?: string;
  /**
   * Point 60, optional and only when the client adds them: waist and hip (cm) and up to 3 progress photos. Still v:1:
   * an older Central ignores what it does not know. The photos themselves travel sealed (src/lib/checkinPhotos.ts);
   * here only their references.
   */
  waistCm?: number;
  hipCm?: number;
  photos?: CheckInPhotoRef[];
};

export type CheckInWords = {
  title: (week: string) => string;
  feeling: (n: number) => string;
  weight: (kg: number) => string;
  days: (n: number) => string;
  hardest: string;
  proud: string;
  question: string;
  waist?: (cm: number) => string;
  hip?: (cm: number) => string;
  photos?: (n: number) => string;
  /** L3-11: the name of a photo's angle, added after the photo count when the client tagged any. */
  angle?: (angle: CheckInPhotoAngle) => string;
};

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const cleanText = (v: unknown) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, CHECKIN_LIMITS.textChars) : '');

/** Only what is valid; null when the essentials (week and feeling) are not. */
export function sanitizeCheckIn(raw: unknown): CheckIn | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (r.v !== 1 || typeof r.week !== 'string' || !DATE.test(r.week)) return null;
  const feeling = r.feeling;
  if (feeling !== 1 && feeling !== 2 && feeling !== 3 && feeling !== 4 && feeling !== 5) return null;
  const out: CheckIn = { v: 1, week: r.week, feeling };
  if (typeof r.weightKg === 'number' && r.weightKg >= 25 && r.weightKg <= 400) out.weightKg = Math.round(r.weightKg * 10) / 10;
  if (typeof r.daysLogged === 'number' && Number.isInteger(r.daysLogged) && r.daysLogged >= 0 && r.daysLogged <= 7) out.daysLogged = r.daysLogged;
  for (const k of ['hardest', 'proud', 'question'] as const) {
    const v = cleanText(r[k]);
    if (v) out[k] = v;
  }
  for (const k of ['waistCm', 'hipCm'] as const) {
    const v = r[k];
    if (typeof v === 'number' && v >= CHECKIN_LIMITS.cmMin && v <= CHECKIN_LIMITS.cmMax) out[k] = Math.round(v * 10) / 10;
  }
  if (Array.isArray(r.photos)) {
    const photos = r.photos
      .slice(0, 10)
      .map(sanitizeCheckInPhotoRef)
      .filter((p): p is CheckInPhotoRef => p !== null)
      .slice(0, CHECKIN_PHOTO_LIMITS.photos);
    if (photos.length) out.photos = photos;
  }
  return out;
}

/** The chat text: readable lines, then one line with the data for the coach's program. */
export function checkInText(c: CheckIn, words: CheckInWords): string {
  const clean = sanitizeCheckIn(c);
  if (!clean) throw new Error('bad_checkin');
  const lines = [words.title(clean.week), words.feeling(clean.feeling)];
  if (clean.weightKg !== undefined) lines.push(words.weight(clean.weightKg));
  if (clean.daysLogged !== undefined) lines.push(words.days(clean.daysLogged));
  if (clean.hardest) lines.push(`${words.hardest}: ${clean.hardest}`);
  if (clean.proud) lines.push(`${words.proud}: ${clean.proud}`);
  if (clean.question) lines.push(`${words.question}: ${clean.question}`);
  if (clean.waistCm !== undefined) lines.push(words.waist ? words.waist(clean.waistCm) : `Waist: ${clean.waistCm} cm`);
  if (clean.hipCm !== undefined) lines.push(words.hip ? words.hip(clean.hipCm) : `Hip: ${clean.hipCm} cm`);
  if (clean.photos) {
    const count = words.photos ? words.photos(clean.photos.length) : `Photos: ${clean.photos.length}`;
    const angles = clean.photos.map((p) => p.angle).filter((a): a is CheckInPhotoAngle => a !== undefined);
    lines.push(angles.length ? `${count} (${angles.map((a) => (words.angle ? words.angle(a) : a)).join(', ')})` : count);
  }
  lines.push(`[${CHECKIN_TAG} ${JSON.stringify(clean)}]`);
  return lines.join('\n');
}

const DATA_LINE = new RegExp(`\\n?\\[${CHECKIN_TAG} (\\{[^\\n]*\\})\\]\\s*$`);

/** The answers inside a chat text, or null when it is not a check-in. */
export function parseCheckIn(text: string): CheckIn | null {
  const m = DATA_LINE.exec(text);
  if (!m) return null;
  try {
    return sanitizeCheckIn(JSON.parse(m[1]!));
  } catch {
    return null;
  }
}

/** The text without its data line, for showing in a chat bubble. */
export function checkInDisplayText(text: string): string {
  return text.replace(DATA_LINE, '');
}

/** Monday of the week of `date` ('YYYY-MM-DD'). */
export function weekStart(date: string): string {
  const [y, m, d] = date.split('-').map(Number);
  const t = new Date(Date.UTC(y ?? 1970, (m ?? 1) - 1, d ?? 1));
  const back = (t.getUTCDay() + 6) % 7;
  t.setUTCDate(t.getUTCDate() - back);
  return t.toISOString().slice(0, 10);
}
