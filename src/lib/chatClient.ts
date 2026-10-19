import { toBase64Url } from './base64';
import { decodeAudio, decodeText, encodeAudio, encodeText, type AudioPayload } from './chatPayload';
import { open, seal, type BoxKeys, type Random, type SealedBox } from './e2e';
import { parsePlanContent, type PlanContent } from './planContent';

/*
 * The client's side of the chat with the coach (docs/CENTRAL_COACH.md, batch C3). Pure, with its network and storage
 * passed in, like planSyncRunner.ts. The phone keeps its own X25519 key (chatKeys.ts); every message is sealed for the
 * coach and for the phone itself, so the history can be read again on this phone.
 */

/** A message as the server sends it (server/src/routes/chat.ts). */
export type ChatWireMessage = { seq: number; id: string; sender: 'client' | 'coach'; kind: 'text' | 'audio'; box: SealedBox; createdAt: number; readAt: number | null };

export type ChatDeps = {
  random: Random;
  keys: () => Promise<BoxKeys>;
  info: () => Promise<{ coachBoxKey: string; myKey: string | null }>;
  registerKey: (publicKey: string) => Promise<unknown>;
  send: (id: string, kind: 'text' | 'audio', box: SealedBox) => Promise<{ seq: number; createdAt: number }>;
  list: (after: number) => Promise<{ messages: ChatWireMessage[]; more: boolean }>;
  read: (upTo: number) => Promise<unknown>;
};

export type ChatMessage = {
  seq: number;
  sender: 'client' | 'coach';
  kind: 'text' | 'audio';
  createdAt: number;
  readAt: number | null;
  /** False when the box did not open (an old key of this phone, or changed on the way). */
  ok: boolean;
  text?: string;
  audio?: AudioPayload;
};

export type ChatSession = { coachKey: string; me: BoxKeys };

/** Gets the coach's key and makes sure the server has this phone's key (registers it once, or again if it changed). */
export async function startChat(deps: ChatDeps): Promise<ChatSession> {
  const me = await deps.keys();
  const info = await deps.info();
  if (info.myKey !== me.publicKey) await deps.registerKey(me.publicKey);
  return { coachKey: info.coachBoxKey, me };
}

export function openChatMessage(m: ChatWireMessage, s: ChatSession): ChatMessage {
  const base = { seq: m.seq, sender: m.sender, kind: m.kind, createdAt: m.createdAt, readAt: m.readAt };
  try {
    const plain = open(m.box, s.me, m.sender === 'coach' ? s.coachKey : s.me.publicKey);
    return m.kind === 'text' ? { ...base, ok: true, text: decodeText(plain) } : { ...base, ok: true, audio: decodeAudio(plain) };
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

const newId = (random: Random) => toBase64Url(random(18));

export function sendChatText(deps: ChatDeps, s: ChatSession, text: string) {
  return deps.send(newId(deps.random), 'text', seal(encodeText(text), s.me, [s.coachKey, s.me.publicKey], deps.random));
}

export function sendChatAudio(deps: ChatDeps, s: ChatSession, audio: AudioPayload) {
  return deps.send(newId(deps.random), 'audio', seal(encodeAudio(audio), s.me, [s.coachKey, s.me.publicKey], deps.random));
}

/** Marks the coach's messages read up to the newest one shown. */
export async function markChatRead(deps: ChatDeps, messages: readonly ChatMessage[]): Promise<void> {
  const last = [...messages].reverse().find((m) => m.sender === 'coach' && m.readAt === null);
  if (last) await deps.read(last.seq);
}

export type CoachPlan = { id: string; updatedAt: number; ok: boolean; plan?: PlanContent };

/** Opens the plans the coach sent: only from the coach's key, only if they pass the same checks as in his program. */
export function openCoachPlans(plans: readonly { id: string; box: SealedBox; updatedAt: number }[], s: ChatSession): CoachPlan[] {
  return plans.map((p) => {
    try {
      const plan = parsePlanContent(JSON.parse(new TextDecoder().decode(open(p.box, s.me, s.coachKey))));
      return { id: p.id, updatedAt: p.updatedAt, ok: true, plan };
    } catch {
      return { id: p.id, updatedAt: p.updatedAt, ok: false };
    }
  });
}

