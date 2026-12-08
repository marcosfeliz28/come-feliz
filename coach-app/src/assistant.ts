/*
 * Central de Marcos: Marcos's assistant (docs/ASISTENTE_COACH_CLAUDE.md). Pure functions shared by the main process
 * and the tests. The chat is end-to-end encrypted, so only this program has the text: it sends the pieces Claude
 * needs to the server (signed request), which stores nothing. Nothing here sends a message by itself except the
 * optional «respuestas automáticas básicas», off by default.
 */
import { checkInDisplayText, parseCheckIn } from '../../src/lib/checkin';
import type { OpenedMessage, CoachService } from './core';
import { needsAttention, QUIET_DAYS, type CareThread } from './clientCare';

const DAY_MS = 86_400_000;
const days = (from: number, now: number) => Math.max(0, Math.floor((now - from) / DAY_MS));

export const ASSISTANT_LIMITS = { contextMessages: 20, draftMessages: 12, messageChars: 2000, faqChars: 6000, autoPerClientHours: 6, autoPerDay: 20, planEndingDays: 3 } as const;

export type AssistantSettings = {
  /** «Respuestas automáticas básicas»: OFF unless Marcos turns it on. */
  auto: boolean;
  /** Marcos's own answers to the basic questions: the only facts the assistant may use to answer. */
  faq: string;
  /** Per client: the last message (seq) already looked at, so each one is judged once. */
  done: Record<string, number>;
  /** Per client: last message (seq) the LOCAL red-line wall already looked at (works with the switch off). */
  seen: Record<string, number>;
  /** When the last auto-replies went out (ms), for the limits. */
  sent: { client: string; at: number }[];
  /** Messages the assistant left for Marcos (never auto-answered), newest last. */
  flags: Flag[];
  /** Crises whose fixed safe message has NOT reached the client yet (the urgent alert is already saved). Retried every round until sent or Marcos answers. */
  crisisUnsent: { client: string; seq: number; at: number }[];
  /** Clients Marcos excluded with «No usar el asistente con este cliente»: their text NEVER goes to the server assistant. */
  excluded: string[];
};

export type Flag = { client: string; seq: number; at: number; category: string; urgent: boolean };

export const DEFAULT_ASSISTANT: AssistantSettings = { auto: false, faq: '', done: {}, seen: {}, sent: [], flags: [], crisisUnsent: [], excluded: [] };

export function cleanAssistant(raw: unknown): AssistantSettings {
  const r = (typeof raw === 'object' && raw !== null ? raw : {}) as Partial<AssistantSettings>;
  return {
    auto: r.auto === true,
    faq: typeof r.faq === 'string' ? r.faq.slice(0, ASSISTANT_LIMITS.faqChars) : '',
    seen: typeof r.seen === 'object' && r.seen !== null ? r.seen : {},
    done: typeof r.done === 'object' && r.done !== null ? r.done : {},
    sent: Array.isArray(r.sent) ? r.sent.slice(-200) : [],
    flags: Array.isArray(r.flags) ? r.flags.slice(-100) : [],
    crisisUnsent: Array.isArray(r.crisisUnsent) ? r.crisisUnsent.slice(-50) : [],
    excluded: Array.isArray(r.excluded) ? [...new Set(r.excluded.filter((x): x is string => typeof x === 'string' && x.length > 0 && x.length <= 128))].slice(0, 5000) : [],
  };
}

/** Allowed unless Marcos excluded this client. */
export const assistantExcluded = (s: Pick<AssistantSettings, 'excluded'>, client: string): boolean => s.excluded.includes(client);

export type ChatLine = { from: 'client' | 'coach'; text: string; days?: number };

/** The last messages as plain text for Claude: text only (check-ins as their readable part), voice notes as a marker. */
export function toLines(messages: readonly OpenedMessage[], now: number, max: number = ASSISTANT_LIMITS.contextMessages): ChatLine[] {
  const out: ChatLine[] = [];
  for (const m of messages.slice(-max)) {
    if (!m.ok) continue;
    const from = m.sender;
    const text = m.text !== undefined ? checkInDisplayText(m.text).trim() : m.audio ? '[nota de voz, sin transcribir]' : '';
    if (text) out.push({ from, text: text.slice(0, ASSISTANT_LIMITS.messageChars), days: days(m.createdAt, now) });
  }
  return out;
}

/** «Plan de 4 semanas · Activo · termina en 3 días» for the client's purchases, or ''. */
export function planStatus(services: readonly CoachService[], client: string, now: number): string {
  const mine = services.filter((s) => s.client === client && s.state !== 'not_viable');
  return mine
    .map((s) => {
      const left = daysLeft(s, now);
      const weeks = s.weeks ? `${s.weeks} semanas` : 'plan personalizado';
      const end = left === null ? '' : left < 0 ? ' · ya terminó' : left === 0 ? ' · termina hoy' : ` · termina en ${left} d`;
      return `${weeks} (${s.state})${end}`;
    })
    .join('; ');
}

/** Days until a started plan ends (negative: it already ended); null without start date or length. Pauses count. */
export function daysLeft(s: Pick<CoachService, 'startDate' | 'weeks' | 'state' | 'endDate'>, now: number): number | null {
  if (!s.startDate || !s.weeks || (s.state !== 'active' && s.state !== 'delivered')) return null;
  // The server's last day includes the days the plan was paused; without it (older server), day 1 + its weeks.
  const end = s.endDate ? Date.parse(`${s.endDate}T00:00:00Z`) + DAY_MS : Date.parse(`${s.startDate}T00:00:00Z`) + s.weeks * 7 * DAY_MS;
  if (!Number.isFinite(end)) return null;
  return Math.ceil((end - now) / DAY_MS);
}

export function followUpFacts(messages: readonly OpenedMessage[], thread: CareThread, plan: string, now: number) {
  const last = (who: 'client' | 'coach') => [...messages].reverse().find((m) => m.sender === who);
  const c = last('client');
  const k = last('coach');
  return { daysSinceClient: c ? days(c.createdAt, now) : null, daysSinceCoach: k ? days(k.createdAt, now) : null, unread: thread.unread, plan };
}

export type TodayReason = 'crisis' | 'flagged' | 'waiting' | 'plan_ending' | 'quiet';
export type TodayItem = { client: string; reason: TodayReason; days: number; detail: string };
const ORDER: Record<TodayReason, number> = { crisis: 0, flagged: 1, waiting: 2, plan_ending: 3, quiet: 4 };

/**
 * «Clientes para hoy»: who needs Marcos, most urgent first. All computed here from data already on this PC (nothing
 * leaves it): urgent flags the assistant left, unread messages, plans ending in 3 days or less, and quiet clients.
 */
export function todayList(threads: readonly CareThread[], tags: Record<string, readonly string[]>, services: readonly CoachService[], flags: readonly Flag[], now: number): TodayItem[] {
  const items = new Map<string, TodayItem>();
  const put = (it: TodayItem) => {
    const old = items.get(it.client);
    if (!old || ORDER[it.reason] < ORDER[old.reason]) items.set(it.client, it);
  };
  const open = new Set(threads.filter((t) => t.unread > 0).map((t) => t.client));
  for (const f of flags) if (open.has(f.client)) put({ client: f.client, reason: f.urgent ? 'crisis' : 'flagged', days: days(f.at, now), detail: f.urgent ? 'Posible crisis: respóndele tú ya' : 'El asistente no lo respondió: es para ti' });
  // Without check-in data needsAttention gives only «waiting» and «quiet» (the check-in reasons are the Central list's, L3-28).
  for (const a of needsAttention(threads, tags, now)) if (a.reason === 'waiting' || a.reason === 'quiet') put({ client: a.client, reason: a.reason, days: a.days, detail: a.reason === 'waiting' ? 'Te escribió y no has respondido' : `Sin noticias hace ${a.days} días (desde ${QUIET_DAYS})` });
  for (const s of services) {
    const left = daysLeft(s, now);
    if (left !== null && left <= ASSISTANT_LIMITS.planEndingDays && left >= -7) put({ client: s.client, reason: 'plan_ending', days: Math.max(0, left), detail: left < 0 ? 'Su plan ya terminó' : left === 0 ? 'Su plan termina hoy' : `Su plan termina en ${left} d` });
  }
  return [...items.values()].sort((a, b) => ORDER[a.reason] - ORDER[b.reason] || b.days - a.days);
}

/**
 * What the assistant may judge for one client now: the client's messages after Marcos's last one, if the last message
 * of the chat is the client's, readable, plain text (not a weekly check-in, not a voice note) and not looked at yet.
 */
export function pendingForAuto(messages: readonly OpenedMessage[], done: number, now: number): { seq: number; lines: ChatLine[] } | null {
  const last = messages[messages.length - 1];
  if (!last || last.sender !== 'client' || last.seq <= done) return null;
  let start = messages.length;
  while (start > 0 && messages[start - 1]!.sender === 'client') start--;
  const run = messages.slice(start);
  if (run.some((m) => !m.ok || m.text === undefined || parseCheckIn(m.text))) return null;
  const context = messages.slice(Math.max(0, start - 3), start);
  return { seq: last.seq, lines: toLines([...context, ...run.slice(-5)], now) };
}

/** At most one automatic reply per client every few hours and a daily cap: a loop or a flood can never happen. */
export function autoAllowed(s: AssistantSettings, client: string, now: number): boolean {
  const recent = s.sent.filter((x) => now - x.at < DAY_MS);
  if (recent.length >= ASSISTANT_LIMITS.autoPerDay) return false;
  return !recent.some((x) => x.client === client && now - x.at < ASSISTANT_LIMITS.autoPerClientHours * 3_600_000);
}

export type Decision =
  | { decision: 'auto'; category: string; reply: string }
  | { decision: 'marcos'; category: string; reason: string }
  | { decision: 'crisis'; category: string; reply: string; reason: string };

/** Defensive: anything the server says that is not exactly an `auto` with a labeled reply is treated as «for Marcos». */
export function readDecision(raw: unknown): Decision {
  const d = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>;
  const category = typeof d.category === 'string' ? d.category : 'for_marcos';
  if (d.decision === 'crisis' && typeof d.reply === 'string') return { decision: 'crisis', category: 'crisis', reply: d.reply, reason: String(d.reason ?? '') };
  if (d.decision === 'auto' && typeof d.reply === 'string' && d.reply.startsWith('🤖 Asistente de Marcos:') && d.reply.length <= 1500) return { decision: 'auto', category, reply: d.reply };
  return { decision: 'marcos', category, reason: typeof d.reason === 'string' ? d.reason : 'unknown' };
}
