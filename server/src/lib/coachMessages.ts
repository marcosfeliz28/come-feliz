/**
 * Coach messages (table coach_messages, migration 0010; docs/API.md, «Mensajes del coach»): short texts
 * the coach writes in /panel. The app shows the newest one that applies to the user
 * (POST /v1/coach/messages); they can also go out as push notifications (lib/push.ts).
 *   - audience 'all': everyone who uses the app; 'coach': only users whose effective tier is still the retired Coach
 *     tier (never sold again, structure of 7 Dec 2026). Clients of a reto or a coach plan are followed in the Central's chat.
 *   - Shown until expires_at (1, 3 or 7 days). A soft delete hides it at once and moves expires_at to the
 *     moment of the deletion, so the daily cron removes every message 30 days after it stopped being shown.
 */
import type { Locale } from "./validation";

export type Audience = "all" | "coach";
export const AUDIENCES: readonly Audience[] = ["all", "coach"];
/** Longest text of a message (each language), in Unicode code points. */
export const MESSAGE_MAX_CHARS = 280;
/** «Mostrar durante» choices, in days. */
export const DISPLAY_DAYS: readonly number[] = [1, 3, 7];
export const DEFAULT_DISPLAY_DAYS = 1;
/** Messages listed in the panel (newest first). */
export const PANEL_LIST_LIMIT = 30;

export interface CoachMessageRow {
  id: string;
  text_es: string;
  text_en: string | null;
  audience: Audience;
  created_at: number;
  expires_at: number;
  push: number;
  push_sent: number;
  push_failed: number;
  deleted: number;
}

/** What the app receives. */
export interface AppMessage {
  id: string;
  text: string;
  createdAt: string;
  audience: Audience;
}

/** What the panel receives. */
export interface PanelMessage {
  id: string;
  textEs: string;
  textEn: string | null;
  audience: Audience;
  createdAt: string;
  expiresAt: string;
  push: boolean;
  pushSent: number;
  pushFailed: number;
  /** active: the app shows it · expired: its days are over · deleted: removed from the panel. */
  status: "active" | "expired" | "deleted";
}

const COLUMNS = "id, text_es, text_en, audience, created_at, expires_at, push, push_sent, push_failed, deleted";

/**
 * Message text as stored: control characters (line breaks included, and U+2028/U+2029) become one space,
 * then the text is trimmed. Not a string → "". The length is checked separately (`isTooLong`).
 */
export function cleanMessageText(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]+/g, " ").trim();
}

/** More than MESSAGE_MAX_CHARS code points (an emoji counts as one, as in the panel's counter). */
export function isTooLong(text: string): boolean {
  return Array.from(text).length > MESSAGE_MAX_CHARS;
}

/** The text for `locale`: English when asked for and written, Spanish otherwise. */
export function messageText(row: Pick<CoachMessageRow, "text_es" | "text_en">, locale: Locale): string {
  const en = row.text_en?.trim() ?? "";
  return locale === "en" && en !== "" ? en : row.text_es;
}

export function toAppMessage(row: CoachMessageRow, locale: Locale): AppMessage {
  return {
    id: row.id,
    text: messageText(row, locale),
    createdAt: new Date(row.created_at).toISOString(),
    audience: row.audience,
  };
}

export function toPanelMessage(row: CoachMessageRow, now: number): PanelMessage {
  return {
    id: row.id,
    textEs: row.text_es,
    textEn: row.text_en,
    audience: row.audience,
    createdAt: new Date(row.created_at).toISOString(),
    expiresAt: new Date(row.expires_at).toISOString(),
    push: row.push === 1,
    pushSent: row.push_sent,
    pushFailed: row.push_failed,
    status: row.deleted ? "deleted" : row.expires_at <= now ? "expired" : "active",
  };
}

/**
 * The newest message the app should show now: not deleted, not expired, for everyone — or for whoever keeps the
 * retired Coach tier when `isCoach`.
 */
export async function currentMessage(db: D1Database, now: number, isCoach: boolean): Promise<CoachMessageRow | null> {
  return db
    .prepare(
      `SELECT ${COLUMNS} FROM coach_messages
       WHERE deleted = 0 AND expires_at > ?1 AND (audience = 'all' OR ?2 = 1)
       ORDER BY created_at DESC, id DESC LIMIT 1`,
    )
    .bind(now, isCoach ? 1 : 0)
    .first<CoachMessageRow>();
}

export interface NewMessage {
  textEs: string;
  textEn: string | null;
  audience: Audience;
  days: number;
  push: boolean;
}

export async function insertMessage(db: D1Database, input: NewMessage, now: number): Promise<CoachMessageRow> {
  const row: CoachMessageRow = {
    id: crypto.randomUUID(),
    text_es: input.textEs,
    text_en: input.textEn,
    audience: input.audience,
    created_at: now,
    expires_at: now + input.days * 24 * 3600 * 1000,
    push: input.push ? 1 : 0,
    push_sent: 0,
    push_failed: 0,
    deleted: 0,
  };
  await db
    .prepare(
      `INSERT INTO coach_messages (id, text_es, text_en, audience, created_at, expires_at, push, push_sent, push_failed, deleted)
       VALUES (?, ?, ?, ?, ?, ?, ?, 0, 0, 0)`,
    )
    .bind(row.id, row.text_es, row.text_en, row.audience, row.created_at, row.expires_at, row.push)
    .run();
  return row;
}

/** The newest messages for the panel, deleted ones included. */
export async function listMessages(db: D1Database, limit: number = PANEL_LIST_LIMIT): Promise<CoachMessageRow[]> {
  const { results } = await db
    .prepare(`SELECT ${COLUMNS} FROM coach_messages ORDER BY created_at DESC, id DESC LIMIT ?`)
    .bind(limit)
    .all<CoachMessageRow>();
  return results;
}

/**
 * Soft delete: the app stops showing it at once (expires_at moves to `now` if it was later). Deleting
 * again changes nothing. Returns the row, or null when there is no message with that id.
 */
export async function softDeleteMessage(db: D1Database, id: string, now: number): Promise<CoachMessageRow | null> {
  return db
    .prepare(`UPDATE coach_messages SET deleted = 1, expires_at = MIN(expires_at, ?2) WHERE id = ?1 RETURNING ${COLUMNS}`)
    .bind(id, now)
    .first<CoachMessageRow>();
}
