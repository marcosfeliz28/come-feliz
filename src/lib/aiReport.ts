import type { AiItem } from './api';

/*
 * «Reportar un problema con este resultado» on the AI photo (server: POST /v1/ai/report, docs/API.md).
 * Google Play asks apps with AI-generated content to let people report it from inside the app, and Apple
 * reviews the same. What goes to the server: the reason, the person's optional note and what the AI
 * answered (names, grams, kcal). Never the photo.
 */

export const AI_REPORT_REASONS = ['wrong_food', 'wrong_amount', 'offensive', 'other'] as const;
export type AiReportReason = (typeof AI_REPORT_REASONS)[number];

/** Server limits (server/src/routes/aiReport.ts, AI_REPORT_LIMITS). */
export const AI_REPORT_NOTE_MAX = 500;
const MAX_ITEMS = 20;
const NAME_MAX = 120;
const REQUEST_KEY = /^[A-Za-z0-9-]{8,64}$/;

export type AiReportPayload = {
  reason: AiReportReason;
  note?: string;
  requestKey?: string;
  items: { name: string; grams: number; kcal: number }[];
};

const chars = (text: string, max: number) => [...text].slice(0, max).join('');
const clamp = (v: number, max: number) => Math.round(Math.min(max, Math.max(0, v)));

/** What is sent: within the server's limits, so a long note or a big plate never makes the report fail. */
export function aiReportPayload(
  reason: AiReportReason,
  note: string,
  requestKey: string | null | undefined,
  items: readonly Pick<AiItem, 'name' | 'grams' | 'calories'>[],
): AiReportPayload {
  const text = chars(note.trim(), AI_REPORT_NOTE_MAX).trim();
  return {
    reason,
    ...(text ? { note: text } : {}),
    ...(requestKey && REQUEST_KEY.test(requestKey) ? { requestKey } : {}),
    items: items
      .filter((i) => i.name.trim() !== '' && Number.isFinite(i.grams) && Number.isFinite(i.calories))
      .slice(0, MAX_ITEMS)
      .map((i) => ({ name: chars(i.name.trim(), NAME_MAX), grams: clamp(i.grams, 5000), kcal: clamp(i.calories, 20000) })),
  };
}
