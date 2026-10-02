import { COACH_TIPS, type CoachTip, type CoachTipTopic } from '../data/coachTips';
import { daysBetween } from './dates';

/**
 * The coach's reserve message of the day and the checks of a message from the server: pure functions
 * (src/lib/coachMessages.ts does the fetching and the notifications).
 */

/** Day 0 of the reserve messages. */
export const TIP_EPOCH = '2026-01-01';

/** The reserve messages interleaved by topic (protein, vegetables, water… then the next of each). */
export function interleaveTips(tips: readonly CoachTip[]): CoachTip[] {
  const byTopic = new Map<CoachTipTopic, CoachTip[]>();
  for (const tip of tips) byTopic.set(tip.topic, [...(byTopic.get(tip.topic) ?? []), tip]);
  const lists = [...byTopic.values()];
  const out: CoachTip[] = [];
  for (let i = 0; out.length < tips.length; i++) for (const list of lists) if (list[i]) out.push(list[i]);
  return out;
}

const ORDERED = interleaveTips(COACH_TIPS);

/** The reserve message of a day (they start again after the last one). */
export function tipOfDay(dateKey: string, tips: readonly CoachTip[] = ORDERED): CoachTip {
  const n = tips.length;
  const day = daysBetween(TIP_EPOCH, dateKey);
  return tips[((day % n) + n) % n];
}

export type LiveMessage = { id: string; text: string; createdAt: string; audience: 'all' | 'coach' };

export function sanitizeLiveMessage(v: unknown): LiveMessage | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as Record<string, unknown>;
  if (typeof o.id !== 'string' || o.id.length === 0 || o.id.length > 64) return null;
  if (typeof o.text !== 'string' || o.text.trim() === '' || o.text.length > 600) return null;
  if (typeof o.createdAt !== 'string' || !Number.isFinite(Date.parse(o.createdAt))) return null;
  return { id: o.id, text: o.text.trim(), createdAt: o.createdAt, audience: o.audience === 'coach' ? 'coach' : 'all' };
}
