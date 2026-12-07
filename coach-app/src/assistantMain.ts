/*
 * Central de Marcos, main process side of Marcos's assistant (docs/ASISTENTE_COACH_CLAUDE.md): the IPC channels the
 * window uses («Sugerir respuesta», «Resumen del cliente», «Clientes para hoy», the switch of the automatic basic
 * answers) and the round that, only if Marcos turned it on, answers FAQ-type questions. Kept out of main.ts so it
 * stays easy to merge.
 */
import { assistantExcluded, autoAllowed, ASSISTANT_LIMITS, cleanAssistant, followUpFacts, pendingForAuto, planStatus, readDecision, todayList, toLines, type AssistantSettings, type Flag } from './assistant';
import { type CoachClient, type CoachService, type OpenedMessage, ServerError } from './core';
import { CRISIS_MESSAGE, labelAuto, redLine } from '../../server/src/lib/redLines';
import type { CareThread } from './clientCare';

const BASE = '/v1/coach-app/assistant';
const MAX_PER_ROUND = 3;

export type AssistantHost = {
  client(): CoachClient | null;
  assistant(): AssistantSettings;
  setAssistant(next: AssistantSettings): Promise<void>;
  names(): Record<string, string>;
  notes(): Record<string, string>;
  tags(): Record<string, string[]>;
  notify(body: string): void;
  now(): number;
};

/**
 * The newest messages of a client (up to ~60): ONE request for the most recent window (`latest`), never paging
 * from the start of the thread (audit G03: with 20 pages of history a crisis word in the last message was missed).
 */
export async function latestMessages(client: CoachClient, id: string): Promise<{ messages: OpenedMessage[]; clientKey: string; keyChanged: boolean }> {
  const res = await client.messages(id, 0, { latest: true });
  return { messages: res.messages.slice(-60), clientKey: res.clientKey, keyChanged: res.keyChange !== undefined };
}

/** Said in Marcos's words: the assistant has its own switches on the server. */
export function assistantError(e: unknown): Error {
  if (e instanceof ServerError) {
    if (e.code === 'not_enabled') return new Error('El asistente todavía está apagado en el servidor.');
    if (e.code === 'not_configured') return new Error('Al servidor le falta la llave de Claude. Avísale a quien lo administra.');
    return new Error(e.message);
  }
  return e instanceof Error ? e : new Error('Algo salió mal con el asistente.');
}

async function servicesOrEmpty(client: CoachClient): Promise<CoachService[]> {
  try {
    return (await client.services()).services;
  } catch {
    return [];
  }
}

export function assistantApi(h: AssistantHost) {
  const need = (): CoachClient => {
    const c = h.client();
    if (!c) throw new Error('Primero crea o recupera la llave del programa.');
    return c;
  };
  /** Checked BEFORE reading or sending anything: an excluded client's text never reaches the server assistant. */
  const allowed = (id: string): void => {
    if (assistantExcluded(h.assistant(), id)) throw new Error('Marcos excluyó a este cliente del asistente: no se envía nada de su chat.');
  };
  const wrap = async <T>(fn: () => Promise<T>): Promise<T> => {
    try {
      return await fn();
    } catch (e) {
      throw assistantError(e);
    }
  };

  return {
    settings: async () => {
      const s = h.assistant();
      return { auto: s.auto, faq: s.faq, flags: s.flags };
    },

    setAuto: async (on: boolean) => {
      await h.setAssistant({ ...h.assistant(), auto: on === true });
      return { auto: on === true };
    },

    /** «No usar el asistente con este cliente»: per client, default allowed. */
    setExcluded: async (id: string, excluded: boolean) => {
      const cur = h.assistant();
      const rest = cur.excluded.filter((x) => x !== id);
      await h.setAssistant(cleanAssistant({ ...cur, excluded: excluded ? [...rest, id] : rest }));
      return { excluded: excluded === true };
    },

    isExcluded: async (id: string) => ({ excluded: assistantExcluded(h.assistant(), id) }),

    setFaq: async (faq: string) => {
      const next = cleanAssistant({ ...h.assistant(), faq });
      await h.setAssistant(next);
      return { faq: next.faq };
    },

    /** «Sugerir respuesta»: a draft for Marcos to edit. Nothing is sent. */
    draft: (id: string, hint: string, includeNotes = false) =>
      wrap(async () => {
        allowed(id);
        const now = h.now();
        const { messages } = await latestMessages(need(), id);
        const res = await need().request<{ draft: string; warnings: string[] }>(`${BASE}/draft`, {
          name: h.names()[id] ?? '',
          messages: toLines(messages, now, ASSISTANT_LIMITS.draftMessages),
          // Private notes leave this PC only when Marcos ticks «Incluir mis notas privadas» for THIS request.
          ...(includeNotes ? { includeNotes: true, note: h.notes()[id] ?? '' } : {}),
          faq: h.assistant().faq,
          hint,
        });
        return { draft: res.draft, warnings: res.warnings };
      }),

    /** «Resumen del cliente»: where this client stands and 1 to 3 next steps. */
    summary: (id: string, includeNotes = false) =>
      wrap(async () => {
        allowed(id);
        const now = h.now();
        const c = need();
        const [{ messages }, { threads }, services] = await Promise.all([latestMessages(c, id), c.threads(), servicesOrEmpty(c)]);
        const thread = threads.find((t) => t.client === id);
        const facts = followUpFacts(messages, { client: id, lastAt: thread?.lastAt ?? null, unread: thread?.unread ?? 0 }, planStatus(services, id, now), now);
        return c.request<{ summary: string; actions: string[] }>(`${BASE}/summary`, {
          name: h.names()[id] ?? '',
          messages: toLines(messages, now, ASSISTANT_LIMITS.contextMessages),
          ...(includeNotes ? { includeNotes: true, note: h.notes()[id] ?? '', tags: h.tags()[id] ?? [] } : {}),
          faq: h.assistant().faq,
          facts,
        });
      }),

    /** «Clientes para hoy»: computed on this PC, nothing is sent to Claude. */
    today: async () => {
      const c = need();
      const [{ threads }, services] = await Promise.all([c.threads(), servicesOrEmpty(c)]);
      const names = h.names();
      return todayList(threads as CareThread[], h.tags(), services, h.assistant().flags, h.now()).map((i) => ({ ...i, name: names[i.client] ?? null }));
    },
  };
}

const CRISIS_NOTICE = 'Urgente: un cliente puede estar en crisis. Respóndele tú ahora.';

/**
 * Crisis, in this order: (1) save the urgent alert and the pending acknowledgement ON THIS PC and show it (it is in
 * «Clientes para hoy» and notified), whatever the network does; (2) only then try to send the fixed safe text. If the
 * sending fails the alert stays urgent and the acknowledgement stays pending: the next round retries it. A crisis is
 * never turned into a non-urgent «AI error».
 */
async function raiseCrisis(h: AssistantHost, client: CoachClient, s0: AssistantSettings, id: string, seq: number, clientKey: string, now: number): Promise<AssistantSettings> {
  let s: AssistantSettings = {
    ...s0,
    done: { ...s0.done, [id]: seq },
    flags: [...s0.flags.filter((f) => !(f.client === id && f.urgent)), { client: id, seq, at: now, category: 'crisis', urgent: true }],
    crisisUnsent: [...s0.crisisUnsent.filter((x) => x.client !== id), { client: id, seq, at: now }],
  };
  await h.setAssistant(cleanAssistant(s));
  h.notify(CRISIS_NOTICE);
  try {
    await client.sendText(id, clientKey, labelAuto(CRISIS_MESSAGE));
    s = { ...s, crisisUnsent: s.crisisUnsent.filter((x) => x.client !== id) };
  } catch {
    // Stays pending and urgent; retried next round.
  }
  return s;
}

/** Retries the fixed acknowledgement of crises that could not be delivered, until it goes out or Marcos answers (nothing unread). */
async function retryCrisisAcks(client: CoachClient, s0: AssistantSettings, unread: ReadonlySet<string>): Promise<AssistantSettings> {
  let s = s0;
  for (const p of s0.crisisUnsent) {
    if (!unread.has(p.client)) {
      s = { ...s, crisisUnsent: s.crisisUnsent.filter((x) => x.client !== p.client) };
      continue;
    }
    try {
      const { clientKey } = await latestMessages(client, p.client);
      await client.sendText(p.client, clientKey, labelAuto(CRISIS_MESSAGE));
      s = { ...s, crisisUnsent: s.crisisUnsent.filter((x) => x.client !== p.client) };
    } catch {
      // Still pending.
    }
  }
  return s;
}

/**
 * One round of the automatic basic answers. Does nothing unless Marcos turned them on. Every message is judged once;
 * only an `auto` decision with a labeled reply is sent; crisis (found here with the local words BEFORE asking the
 * server, or by the server) saves the urgent alert first and then sends the fixed safe message; everything else (and
 * every error) is left for Marcos.
 */
export async function autoRound(h: AssistantHost, threads: readonly (CareThread & { lastSeq: number | null })[]): Promise<void> {
  const client = h.client();
  let s = h.assistant();
  if (!client) return;
  const now = h.now();
  if (!s.auto) return localWall(h, client, s, threads, now);
  // Excluded clients: only the local words on this PC (flag, never a call to the server assistant, never an auto-reply).
  if (s.excluded.length) {
    await localWall(h, client, s, threads, now, (id) => assistantExcluded(s, id));
    s = h.assistant();
  }
  const unread = new Set(threads.filter((t) => t.unread > 0).map((t) => t.client));
  // Flags of clients Marcos already answered are history.
  s = { ...s, flags: s.flags.filter((f) => unread.has(f.client)), sent: s.sent.filter((x) => now - x.at < 86_400_000) };
  let changed = false;
  if (s.crisisUnsent.length) {
    s = await retryCrisisAcks(client, s, unread);
    changed = true;
  }
  let judged = 0;
  for (const t of threads) {
    if (judged >= MAX_PER_ROUND) break;
    if (assistantExcluded(s, t.client)) continue;
    if (t.unread <= 0 || (s.done[t.client] ?? 0) >= (t.lastSeq ?? 0)) continue;
    let seq = 0;
    let crisisNow = false;
    try {
      const { messages, clientKey, keyChanged } = await latestMessages(client, t.client);
      // The client's chat key changed (audit B1): its new messages cannot be opened yet. Left untouched (not marked
      // done) so they are judged, crisis words included, once Marcos checks and accepts the key; the window warns him.
      if (keyChanged) continue;
      seq = messages[messages.length - 1]?.seq ?? 0;
      const pending = pendingForAuto(messages, s.done[t.client] ?? 0, now);
      if (!pending) {
        s = { ...s, done: { ...s.done, [t.client]: seq } };
        changed = true;
        continue;
      }
      judged++;
      // Local words first: a crisis never depends on the server answering.
      if (redLine(pending.lines.filter((l) => l.from === 'client').map((l) => l.text).join('\n')) === 'crisis') {
        crisisNow = true;
        s = await raiseCrisis(h, client, s, t.client, pending.seq, clientKey, now);
        changed = true;
        continue;
      }
      const raw = await client.request<unknown>(`${BASE}/classify`, { name: h.names()[t.client] ?? '', messages: pending.lines.slice(-6), faq: s.faq });
      const d = readDecision(raw);
      const flag = (urgent: boolean, category: string): Flag => ({ client: t.client, seq: pending.seq, at: now, category, urgent });
      if (d.decision === 'crisis') {
        crisisNow = true;
        s = await raiseCrisis(h, client, s, t.client, pending.seq, clientKey, now);
        changed = true;
        continue;
      }
      if (d.decision === 'auto' && autoAllowed(s, t.client, now)) {
        await client.sendText(t.client, clientKey, d.reply);
        s = { ...s, sent: [...s.sent, { client: t.client, at: now }] };
      } else {
        s = { ...s, flags: [...s.flags, flag(false, d.decision === 'marcos' ? d.category : 'rate_limited')] };
        h.notify('Hay un mensaje que el asistente dejó para ti.');
      }
      s = { ...s, done: { ...s.done, [t.client]: pending.seq } };
      changed = true;
    } catch (e) {
      // Fail-safe: whatever went wrong, this message is for Marcos and is not tried again.
      if (seq) {
        s = { ...s, done: { ...s.done, [t.client]: seq }, flags: [...s.flags, { client: t.client, seq, at: now, category: crisisNow ? 'crisis' : e instanceof ServerError && e.code === 'ai_busy' ? 'ai_busy' : 'ai_error', urgent: crisisNow }] };
        if (crisisNow) h.notify(CRISIS_NOTICE);
        changed = true;
      }
    }
  }
  if (changed || s.flags.length !== h.assistant().flags.length) await h.setAssistant(cleanAssistant(s));
}

/**
 * The switch is OFF: only the local red-line words are checked, on this PC (no Claude, no network besides reading the
 * chat). Crisis: urgent flag and notification. Health or diet: a normal flag. NOTHING is ever sent to the client.
 */
async function localWall(h: AssistantHost, client: CoachClient, s0: AssistantSettings, threads: readonly (CareThread & { lastSeq: number | null })[], now: number, only: (id: string) => boolean = () => true): Promise<void> {
  let s = s0;
  const unread = new Set(threads.filter((t) => t.unread > 0).map((t) => t.client));
  s = { ...s, flags: s.flags.filter((f) => unread.has(f.client)) };
  for (const t of threads) {
    if (!only(t.client) || t.unread <= 0 || (s.seen[t.client] ?? 0) >= (t.lastSeq ?? 0)) continue;
    try {
      const { messages, keyChanged } = await latestMessages(client, t.client);
      // As in autoRound: not marked seen while the key is changed, so the local words read them after it is accepted.
      if (keyChanged) continue;
      const seq = messages[messages.length - 1]?.seq ?? 0;
      const fresh = messages.filter((m) => m.sender === 'client' && m.seq > (s.seen[t.client] ?? 0) && m.ok && m.text !== undefined);
      const wall = redLine(fresh.map((m) => m.text).join('\n'));
      s = { ...s, seen: { ...s.seen, [t.client]: seq } };
      if (wall) {
        s = { ...s, flags: [...s.flags, { client: t.client, seq, at: now, category: wall === 'crisis' ? 'crisis' : 'health_or_diet', urgent: wall === 'crisis' }] };
        await h.setAssistant(cleanAssistant(s));
        h.notify(wall === 'crisis' ? 'Urgente: un cliente puede estar en crisis. Respóndele tú ahora.' : 'Hay un mensaje de un cliente que toca salud o dieta: es para ti.');
      }
    } catch {
      // Offline: tried again on the next round.
    }
  }
  await h.setAssistant(cleanAssistant(s));
}

export const AUTO_LIMITS = ASSISTANT_LIMITS;
