import { toBase64Url } from './base64';
import { decodePdfHeader, joinPdf, type PdfHeader } from './chatPdf';
import { decodeAudio, decodeText, encodeAudio, encodeText, type AudioPayload } from './chatPayload';
import { maybeCoachId, type CoachId } from './coaches';
import { verifyCoachKey, type CoachKeyPin } from './coachKeyPin';
import { open, seal, type BoxKeys, type Random, type SealedBox } from './e2e';
import { parsePlanContent, type PlanContent, type PlanPdfRef } from './planContent';

/*
 * The client's side of the chat with the coach (docs/CENTRAL_COACH.md, batch C3). Pure, with its network and storage
 * passed in, like planSyncRunner.ts. The phone keeps its own X25519 key (chatKeys.ts); every message is sealed for the
 * coach and for the phone itself, so the history can be read again on this phone.
 */

export type ChatKind = 'text' | 'audio' | 'pdf';

/** A message as the server sends it (server/src/routes/chat.ts). */
export type ChatWireMessage = { seq: number; id: string; sender: 'client' | 'coach'; kind: ChatKind; box: SealedBox; createdAt: number; readAt: number | null };

export type ChatDeps = {
  random: Random;
  keys: () => Promise<BoxKeys>;
  /** `coach`: who attends this client (audit point 65); an older server leaves it out. */
  info: () => Promise<{ coachBoxKey: string; myKey: string | null; coach?: { id?: unknown; name?: unknown } }>;
  registerKey: (publicKey: string) => Promise<unknown>;
  send: (id: string, kind: 'text' | 'audio', box: SealedBox, expectedOwner?: string, isCurrent?: () => boolean) => Promise<{ seq: number; createdAt: number }>;
  /** `after`: forward from a cursor (more = newer exist). `latest` / `before`: the newest page / the page before a message, oldest first (more = older exist). */
  list: (after: number, window?: { latest?: boolean; before?: number }) => Promise<{ messages: ChatWireMessage[]; more: boolean }>;
  read: (upTo: number) => Promise<unknown>;
  /** One sealed part of a PDF of this conversation (POST /v1/chat/file). */
  file: (id: string, idx: number) => Promise<{ box: SealedBox; total: number }>;
  /** The coach key the phone trusts (pinned in the build, or the first one seen): a different one from the server is refused. */
  coachKeyPin: CoachKeyPin;
};

export type ChatMessage = {
  seq: number;
  id: string;
  sender: 'client' | 'coach';
  kind: ChatKind;
  createdAt: number;
  readAt: number | null;
  /** False when the box did not open (an old key of this phone, or changed on the way). */
  ok: boolean;
  text?: string;
  audio?: AudioPayload;
  /** A PDF from the coach: only its header here; the file is fetched when the person taps «Ver» or «Guardar». */
  pdf?: PdfHeader;
};

/** `coach`: who attends this client, when the server said (audit point 65); the screens fall back to BRAND.coachName. */
export type ChatSession = { coachKey: string; me: BoxKeys; coach?: CoachId };

/** The attending coach from /v1/chat/info, only if it is one of the team (anything else: not said). */
function coachOfInfo(info: { coach?: { id?: unknown } }): { coach?: CoachId } {
  const id = maybeCoachId(info.coach?.id);
  return id ? { coach: id } : {};
}

/**
 * Gets the coach's key and makes sure the server has this phone's key (registers it once, or again if it changed). The
 * server's coach key is checked first (src/lib/coachKeyPin.ts): a key that is not the pinned or first-seen one throws a
 * CoachKeyError, and then nothing is registered, sealed or sent.
 */
export async function startChat(deps: ChatDeps): Promise<ChatSession> {
  const me = await deps.keys();
  const info = await deps.info();
  const coachKey = await verifyCoachKey(info.coachBoxKey, deps.coachKeyPin);
  if (info.myKey !== me.publicKey) await deps.registerKey(me.publicKey);
  return { coachKey, me, ...coachOfInfo(info) };
}

/** The keys needed to open the diets Marcos delivered: never registers the phone's key, so it works without chat access. Same key check. */
export async function planSession(deps: ChatDeps): Promise<ChatSession> {
  const me = await deps.keys();
  const info = await deps.info();
  return { coachKey: await verifyCoachKey(info.coachBoxKey, deps.coachKeyPin), me, ...coachOfInfo(info) };
}

export function openChatMessage(m: ChatWireMessage, s: ChatSession): ChatMessage {
  const base = { seq: m.seq, id: m.id, sender: m.sender, kind: m.kind, createdAt: m.createdAt, readAt: m.readAt };
  try {
    const plain = open(m.box, s.me, m.sender === 'coach' ? s.coachKey : s.me.publicKey);
    if (m.kind === 'text') return { ...base, ok: true, text: decodeText(plain) };
    if (m.kind === 'pdf') {
      // Only the coach sends files: one that claims to come from the phone itself is not shown.
      if (m.sender !== 'coach') throw new Error('bad_pdf');
      return { ...base, ok: true, pdf: decodePdfHeader(plain) };
    }
    return { ...base, ok: true, audio: decodeAudio(plain) };
  } catch {
    return { ...base, ok: false };
  }
}

/** Every message after `after`, page by page, opened. */
export async function loadChat(deps: ChatDeps, s: ChatSession, after = 0): Promise<ChatMessage[]> {
  const out: ChatMessage[] = [];
  let cursor = after;
  for (let page = 0; page < 50; page++) {
    const res = await deps.list(cursor);
    out.push(...res.messages.map((m) => openChatMessage(m, s)));
    if (!res.more || res.messages.length === 0) break;
    cursor = res.messages[res.messages.length - 1]!.seq;
  }
  return out;
}

/** Opening a chat: the most recent window only (never the whole history). `hasOlder` tells whether «Ver mensajes anteriores» applies. */
export async function loadRecentChat(deps: ChatDeps, s: ChatSession): Promise<{ messages: ChatMessage[]; hasOlder: boolean }> {
  const res = await deps.list(0, { latest: true });
  return { messages: res.messages.map((m) => openChatMessage(m, s)), hasOlder: res.more };
}

/** Older history, one page on demand: the page before `beforeSeq`, oldest first. */
export async function loadOlderChat(deps: ChatDeps, s: ChatSession, beforeSeq: number): Promise<{ messages: ChatMessage[]; hasOlder: boolean }> {
  const res = await deps.list(0, { before: beforeSeq });
  return { messages: res.messages.map((m) => openChatMessage(m, s)), hasOlder: res.more };
}

/**
 * Each poll: only what is new after the cursor (the newest seq already shown). Only the new boxes are opened, never
 * the history again. The server pages forward from the cursor, so nothing newer can be left out.
 */
export function loadNewChat(deps: ChatDeps, s: ChatSession, lastSeq: number): Promise<ChatMessage[]> {
  return loadChat(deps, s, lastSeq);
}

/** Joins two lists of messages by seq, oldest first, without repeats (the second wins). */
export function mergeChat(a: readonly ChatMessage[], b: readonly ChatMessage[]): ChatMessage[] {
  const bySeq = new Map<number, ChatMessage>();
  for (const m of a) bySeq.set(m.seq, m);
  for (const m of b) bySeq.set(m.seq, m);
  return [...bySeq.values()].sort((x, y) => x.seq - y.seq);
}

const newId = (random: Random) => toBase64Url(random(18));

export type PendingChatText = { id: string; box: SealedBox; owner?: string };

export function prepareChatText(deps: ChatDeps, s: ChatSession, text: string, owner: string): PendingChatText & { owner: string };
export function prepareChatText(deps: ChatDeps, s: ChatSession, text: string): PendingChatText;
export function prepareChatText(deps: ChatDeps, s: ChatSession, text: string, owner?: string): PendingChatText {
  return { id: newId(deps.random), box: seal(encodeText(text), s.me, [s.coachKey, s.me.publicKey], deps.random), owner };
}

export function sendPendingChatText(deps: ChatDeps, pending: PendingChatText) {
  return deps.send(pending.id, 'text', pending.box, pending.owner);
}

export function sendChatText(deps: ChatDeps, s: ChatSession, text: string) {
  return sendPendingChatText(deps, prepareChatText(deps, s, text));
}

export function sendChatAudio(deps: ChatDeps, s: ChatSession, audio: AudioPayload, owner: { appUserId: string; isCurrent: () => boolean }) {
  if (!owner.isCurrent()) throw new Error('account_changed');
  const id = newId(deps.random);
  const box = seal(encodeAudio(audio), s.me, [s.coachKey, s.me.publicKey], deps.random);
  if (!owner.isCurrent()) throw new Error('account_changed');
  return deps.send(id, 'audio', box, owner.appUserId, owner.isCurrent);
}

/** Downloads, opens and checks every part of a PDF; throws if any part is missing, changed or not from the coach. */
export async function fetchChatPdf(deps: ChatDeps, s: ChatSession, id: string, h: PdfHeader, onPart?: (done: number, total: number) => void): Promise<Uint8Array> {
  return fetchSealedPdf(deps.file, s, id, h, onPart);
}

/**
 * The PDF of a delivered plan (audit point 53), from /v1/chat/plan-file: the same sealed parts and checks as a chat
 * PDF, against the header that came inside the sealed plan.
 */
export function fetchPlanPdf(file: ChatDeps['file'], s: ChatSession, ref: PlanPdfRef, onPart?: (done: number, total: number) => void): Promise<Uint8Array> {
  return fetchSealedPdf(file, s, ref.id, ref, onPart);
}

async function fetchSealedPdf(file: ChatDeps['file'], s: ChatSession, id: string, h: PdfHeader, onPart?: (done: number, total: number) => void): Promise<Uint8Array> {
  const parts: Uint8Array[] = [];
  for (let idx = 0; idx < h.parts; idx++) {
    const res = await file(id, idx);
    if (res.total !== h.parts) throw new Error('bad_pdf');
    parts.push(open(res.box, s.me, s.coachKey));
    onPart?.(idx + 1, h.parts);
  }
  return joinPdf(parts, h);
}

/** Marks the coach's messages read up to the newest one shown. */
export async function markChatRead(deps: ChatDeps, messages: readonly ChatMessage[]): Promise<void> {
  const last = [...messages].reverse().find((m) => m.sender === 'coach' && m.readAt === null);
  if (last) await deps.read(last.seq);
}

/**
 * `version`: 1 for a plan as first delivered, 2, 3… for each new version Marcos delivered after it (point 48).
 * `oldKey` (L1-17): it did not open because it is not sealed for this phone's key at all (new phone, reinstall, restore),
 * not because a byte changed or it came from another key; only then does «Mi plan» ask for it to be sent again.
 */
export type CoachPlan = { id: string; updatedAt: number; version: number; ok: boolean; oldKey?: boolean; plan?: PlanContent };

const versionOf = (v: unknown) => (typeof v === 'number' && Number.isInteger(v) && v >= 1 ? v : 1);

function openCoachPlan(p: { id: string; box: SealedBox; updatedAt: number; version?: number }, s: ChatSession): CoachPlan {
  const version = versionOf(p.version);
  try {
    const plan = parsePlanContent(JSON.parse(new TextDecoder().decode(open(p.box, s.me, s.coachKey))));
    return { id: p.id, updatedAt: p.updatedAt, version, ok: true, plan };
  } catch {
    return { id: p.id, updatedAt: p.updatedAt, version, ok: false, ...(notSealedFor(p.box, s.me.publicKey) ? { oldKey: true } : {}) };
  }
}

/**
 * L1-17: a well-formed box whose readers do not include `publicKey`, so this phone's key can never open it (it was sealed
 * for the key of another install). Only the box's public recipient list is read. A malformed box is not «another key».
 */
export function notSealedFor(box: unknown, publicKey: string): boolean {
  const keys = (box as { keys?: unknown } | null)?.keys;
  if (!Array.isArray(keys) || keys.length === 0) return false;
  return keys.every((k) => !!k && typeof (k as { to?: unknown }).to === 'string' && (k as { to: string }).to !== publicKey);
}

/** What the server answered to «re-send my plan» (POST /v1/chat/plan-resend). */
export type PlanResendAnswer = { needed?: unknown; plans?: unknown };

/**
 * L1-17: asks the server to record that this phone's key cannot open its plans, so the coach re-sends them sealed for it.
 * The server checks the claim itself (from the boxes' recipients) and records the new key; nothing is sent but this
 * phone's public key, never content. 'requested' only when the server confirmed it; 'not_needed' when it found nothing
 * to re-send. Network and server errors are thrown for the screen to say so.
 */
export async function requestPlanResend(resend: (publicKey: string) => Promise<PlanResendAnswer>, s: ChatSession): Promise<'requested' | 'not_needed'> {
  const answer = await resend(s.me.publicKey);
  return answer?.needed === true ? 'requested' : 'not_needed';
}

/** Opens the plans the coach sent: only from the coach's key, only if they pass the same checks as in his program. */
export function openCoachPlans(plans: readonly { id: string; box: SealedBox; updatedAt: number; version?: number }[], s: ChatSession): CoachPlan[] {
  return plans.map((p) => openCoachPlan(p, s));
}

/** One earlier version of a plan (POST /v1/chat/plan-version), opened with the same checks; shown read only. */
export function openPlanVersion(id: string, v: { version: number; box: SealedBox; createdAt: number }, s: ChatSession): CoachPlan {
  return openCoachPlan({ id, box: v.box, updatedAt: v.createdAt, version: v.version }, s);
}

/** The «Qué cambió» note of a version, only when the plan says it is that version (the server can't add one). */
export function planChanges(p: CoachPlan): string | null {
  if (!p.ok || !p.plan || p.plan.v !== 2 || !p.plan.changes) return null;
  return p.plan.changes;
}

