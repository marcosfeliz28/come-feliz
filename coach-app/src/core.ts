/*
 * Central de Marcos, core (docs/CENTRAL_COACH.md, batch C4). Pure logic, no Electron: signing each request for
 * /v1/coach-app/* and opening and sealing the chat boxes with the code the app uses (../../src/lib/e2e.ts). It
 * runs in Electron's main process, so the keys never reach the window.
 */
import { ed25519 } from '@noble/curves/ed25519';
import { sha256 } from '@noble/hashes/sha256';

import { fromBase64Url, toBase64Url } from '../../src/lib/base64';
import { decodePdfHeader, encodePdfHeader, pdfHeaderFor, splitPdf, type PdfHeader } from '../../src/lib/chatPdf';
import { decodeAudio, decodeText, encodeAudio, encodeText, type AudioType } from '../../src/lib/chatPayload';
import { parseIntake, type IntakePayload } from '../../src/lib/intakeForm';
import { generateBoxKeys, open, publicKeyOf, safetyCode, seal, type BoxKeys, type Random, type SealedBox } from '../../src/lib/e2e';
import { fetchCheckInPhoto, type CheckInPhotoRef } from '../../src/lib/checkinPhotos';
import { parsePlanContent, parsePlanContentStrict, type PlanContent, type PlanPdfRef } from '../../src/lib/planContent';
import { planPdfId } from '../../src/lib/planPdf';
import type { CoachId } from '../../src/lib/coaches';
import type { NextAdjustment } from '../../src/lib/planAdjustments';

export const SIGNED_PREFIX = 'come-feliz/coach-app/v1';
export const DEFAULT_SERVER = 'https://come-feliz-server.marcosfeliz.workers.dev';

/** The coach's two keys: Ed25519 to sign requests, X25519 to read and write the chat. Secret. */
export type CoachKeys = { signingSecret: string; box: BoxKeys };

export function createCoachKeys(random: Random): CoachKeys {
  return { signingSecret: toBase64Url(random(32)), box: generateBoxKeys(random) };
}

const KEY = /^[A-Za-z0-9_-]{43}$/;

/**
 * The coach's keys as read from keys.bin or a restored copy, checked: both secrets are 32 bytes in base64url and the box
 * public key is the one its secret gives. Anything else throws 'bad_keys' (audit of 7 December 2026, F3): a wrong file
 * must never become the program's key.
 */
export function parseCoachKeys(raw: unknown): CoachKeys {
  const k = raw as { signingSecret?: unknown; box?: { publicKey?: unknown; secretKey?: unknown } } | null;
  if (!k || typeof k !== 'object' || !k.box || typeof k.box !== 'object') throw new Error('bad_keys');
  const { signingSecret } = k;
  const { publicKey, secretKey } = k.box;
  if (typeof signingSecret !== 'string' || typeof publicKey !== 'string' || typeof secretKey !== 'string') throw new Error('bad_keys');
  if (!KEY.test(signingSecret) || !KEY.test(publicKey) || !KEY.test(secretKey) || fromBase64Url(signingSecret)?.length !== 32) throw new Error('bad_keys');
  try {
    if (publicKeyOf(secretKey) !== publicKey) throw new Error('bad_keys');
    ed25519.getPublicKey(bytes(signingSecret));
  } catch {
    throw new Error('bad_keys');
  }
  return { signingSecret, box: { publicKey, secretKey } };
}

/*
 * Each client's chat key as this PC first saw it (audit of 7 December 2026, B1). The server hands the key over with the
 * threads and messages; whoever controls the server could swap it to read what Marcos sends or to forge what a client
 * wrote. The first key seen for a client is remembered (keyed by client id); a different one later blocks sending to that
 * client, opens nothing with it, and shows both safety codes until Marcos checks with the client and accepts it.
 */
export type ClientKeyBook = {
  known: (client: string) => string | undefined;
  remember: (client: string, key: string) => Promise<void>;
};

export type ClientKeyChange = { known: string; offered: string; knownCode: string; offeredCode: string };
export type ClientKeyCheck = { status: 'new' | 'same' } | { status: 'changed'; change: ClientKeyChange };

/** Two plans with the same content; the PDF reference is left out (a regenerated PDF differs in its bytes, not in the plan). */
export function samePlanApartFromPdf(a: PlanContent, b: PlanContent): boolean {
  const strip = (p: PlanContent) => (p.v === 2 ? { ...p, pdf: undefined } : p);
  return JSON.stringify(strip(a)) === JSON.stringify(strip(b));
}

export class ClientKeyChanged extends Error {
  constructor(
    readonly client: string,
    readonly change: ClientKeyChange,
  ) {
    super('client_key_changed');
    this.name = 'ClientKeyChanged';
  }
}

/** Compares the key the server offers for a client with the one remembered. Throws 'bad_client_key' for a malformed key. */
export function checkClientKey(book: ClientKeyBook, client: string, offered: string): ClientKeyCheck {
  if (typeof offered !== 'string' || !KEY.test(offered)) throw new Error('bad_client_key');
  const known = book.known(client);
  if (known === undefined) return { status: 'new' };
  if (known === offered) return { status: 'same' };
  return { status: 'changed', change: { known, offered, knownCode: safetyCode(known), offeredCode: safetyCode(offered) } };
}

export function signingPublicKey(keys: CoachKeys): string {
  return toBase64Url(ed25519.getPublicKey(bytes(keys.signingSecret)));
}

/** What the server needs (public, safe to share): COACH_APP_PUBLIC_KEY and COACH_BOX_KEY. */
export function publicKeys(keys: CoachKeys) {
  return { COACH_APP_PUBLIC_KEY: signingPublicKey(keys), COACH_BOX_KEY: publicKeyOf(keys.box.secretKey), safetyCode: safetyCode(keys.box.publicKey) };
}

function bytes(b64url: string): Uint8Array {
  const b = fromBase64Url(b64url);
  if (!b) throw new Error('bad_key');
  return b;
}

const hex = (b: Uint8Array) => [...b].map((x) => x.toString(16).padStart(2, '0')).join('');

/** Exactly the text the server checks (server/src/lib/chat.ts, coachSignedText). */
export function signedText(path: string, timestamp: number, body: Uint8Array): string {
  return `${SIGNED_PREFIX}\n${path}\n${timestamp}\n${hex(sha256(body))}`;
}

/** A coach message for everyone, as the server lists it (server/src/lib/coachMessages.ts, toPanelMessage). */
export type Broadcast = { id: string; textEs: string; textEn: string | null; audience: 'all' | 'coach'; createdAt: string; expiresAt: string; push: boolean; pushSent: number; pushFailed: number; status: 'active' | 'expired' | 'deleted' };

export type Thread = { client: string; clientKey: string; lastSeq: number | null; lastAt: number | null; unread: number };
export type WireMessage = { seq: number; id: string; sender: 'client' | 'coach'; kind: 'text' | 'audio' | 'pdf'; box: SealedBox; createdAt: number; readAt: number | null };
export type OpenedMessage = Omit<WireMessage, 'box'> & {
  text?: string;
  audio?: { type: AudioType; seconds: number; base64: string; summary?: string };
  /** A PDF sent by Marcos: name, size and hash only; the file stays in the server's parts. */
  pdf?: PdfHeader;
  /** False when the box did not open (another key, or changed on the way): shown as «no se pudo leer». */
  ok: boolean;
};

/** A personalized plan purchase («Retos y planes», phase C): its state and whether the client sent the form. */
/** One row of the Central's insert-only audit (server migration 0024): states, numbers and coach ids, never content. */
export type AuditEntry = { seq: number; action: 'state' | 'plan_limit' | 'coach' | 'plan_version'; from: string | null; to: string | null; coach: string | null; source?: 'central' | 'store' | 'server'; at: number };

export type CoachService = {
  id: string;
  client: string;
  product: string;
  state: string;
  weeks: number | null;
  createdAt: number;
  startDate: string | null;
  /** Last day of a started plan, with its paused days (an older server leaves it out). */
  endDate?: string | null;
  hasIntake: boolean;
  /** When the server first received the form (the 2 business days count from it); null without a form. */
  intakeAt?: number | null;
  /** Who attends it (audit point 65); an older server leaves it out (= the default coach). */
  coach?: string;
  /** The client's phone language as its push registration said, or null (the plan PDF's language, audit point 53). */
  locale?: 'es' | 'en' | null;
  /** A sandbox purchase (Apple's reviewer, TestFlight, a Google test account): «Prueba», never a real job (only listed when asked). */
  test?: boolean;
  /** The plan type from the catalogue (plan, gluteos, solo-rutina, solo-dieta) and its label (an older server leaves them out). */
  line?: string | null;
  label?: string;
  /** The service this one renews (same line, the earlier form is reused). */
  renewalOf?: string | null;
  /**
   * When the 2-business-day countdown started: the form's arrival, or the payment of a renewal that reuses the earlier
   * form; null while a form is still needed (an older server leaves it out: intakeAt is used then).
   */
  dueFrom?: number | null;
  /** A renewal working from the earlier plan's form (it has none of its own). */
  reusesForm?: boolean;
  /** DM-03: a renewal whose earlier form was more than 6 months old: a new form was asked (the client has not sent it yet). */
  formTooOld?: boolean;
  /** The client has another plan open at the same time (not a renewal): the server refuses to deliver this one. */
  concurrent?: boolean;
  /** L3-05: the plan days of the coach's adjustment, every 28 days from day 1, never the last ([] for 4 weeks); an older server leaves it out. */
  adjustmentDays?: number[];
  /** L3-05: the next adjustment of a running or paused plan ({ day, date }, date null while paused), or null. */
  nextAdjustment?: NextAdjustment | null;
};

/** A reto or a tool/photo purchase of a client, read-only (migration 0023). */
export type ClientPurchase = { client: string; kind: 'reto' | 'tool'; product: string; label: string; state: string | null; purchasedAt: number; refunded: boolean; test: boolean };

export class ServerError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

/** Queue and last timestamp per signing key, shared by every CoachClient of this process (connect() makes a new one on settings changes). */
const signingState = new Map<string, { queue: Promise<unknown>; lastTs: number }>();

export class CoachClient {
  private readonly state: { queue: Promise<unknown>; lastTs: number };

  constructor(
    private readonly server: string,
    private readonly keys: CoachKeys,
    private readonly random: Random,
    private readonly fetchImpl: typeof fetch = fetch,
    private readonly now: () => number = Date.now,
    /** The client keys this PC trusts. Without it (tests of the wire format) the server's key is used as given. */
    private readonly keyBook?: ClientKeyBook,
  ) {
    const known = signingState.get(keys.signingSecret);
    this.state = known ?? { queue: Promise.resolve(), lastTs: 0 };
    if (!known) signingState.set(keys.signingSecret, this.state);
  }

  /**
   * The key to seal for this client: the one remembered (the first use remembers it). A different key from the server
   * throws ClientKeyChanged and nothing is sealed or sent.
   */
  async trustClientKey(client: string, offered: string): Promise<string> {
    if (!this.keyBook) return offered;
    const check = checkClientKey(this.keyBook, client, offered);
    if (check.status === 'changed') throw new ClientKeyChanged(client, check.change);
    if (check.status === 'new') await this.keyBook.remember(client, offered);
    return offered;
  }

  /** Timestamps only go up, even for two requests in the same millisecond: the server refuses repeats. */
  private nextTimestamp(): number {
    this.state.lastTs = Math.max(this.now(), this.state.lastTs + 1);
    return this.state.lastTs;
  }

  /**
   * Signed requests go out strictly one at a time (the server only accepts a timestamp higher than the last one, so two
   * requests in flight could arrive out of order and one would be refused as «coach_replay»). The timestamp is taken
   * when the request's turn comes. A `coach_replay` answer is retried ONCE with a new timestamp; other errors never are.
   */
  request<T>(path: string, body: unknown): Promise<T> {
    const turn = this.state.queue.then(() => this.sendSigned<T>(path, body));
    this.state.queue = turn.catch(() => undefined);
    return turn;
  }

  private async sendSigned<T>(path: string, body: unknown): Promise<T> {
    try {
      return await this.sendOnce<T>(path, body);
    } catch (error) {
      if (error instanceof ServerError && error.status === 401 && error.code === 'coach_replay') return this.sendOnce<T>(path, body);
      throw error;
    }
  }

  private async sendOnce<T>(path: string, body: unknown): Promise<T> {
    const raw = new TextEncoder().encode(JSON.stringify(body ?? {}));
    const ts = this.nextTimestamp();
    const signature = ed25519.sign(new TextEncoder().encode(signedText(path, ts, raw)), bytes(this.keys.signingSecret));
    const res = await this.fetchImpl(`${this.server.replace(/\/+$/, '')}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Coach-Timestamp': String(ts), 'X-Coach-Signature': toBase64Url(signature) },
      body: raw,
    });
    const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) throw new ServerError(res.status, String(data.error ?? 'server'), String(data.message ?? 'Error del servidor'));
    return data as T;
  }

  /* L3-30: the coach messages for everyone (what /panel did), signed like every Central request. */
  broadcasts(): Promise<{ messages: Broadcast[] }> {
    return this.request('/v1/coach-app/broadcast-list', {});
  }

  createBroadcast(input: { textEs: string; textEn: string | null; audience: 'all' | 'coach'; days: number; push: boolean }): Promise<{ message: Broadcast }> {
    return this.request('/v1/coach-app/broadcast-create', input);
  }

  deleteBroadcast(id: string): Promise<{ message: Broadcast }> {
    return this.request('/v1/coach-app/broadcast-delete', { id });
  }

  threads(): Promise<{ threads: Thread[] }> {
    return this.request('/v1/coach-app/threads', {});
  }

  /** `after`: by cursor (new messages). `{ latest: true }`: the newest page. `{ before: seq }`: the page before that message. */
  async messages(client: string, after = 0, window?: { latest?: boolean; before?: number }): Promise<{ messages: OpenedMessage[]; more: boolean; clientKey: string; keyChange?: ClientKeyChange }> {
    const body: Record<string, unknown> = window?.latest === true ? { client, latest: true } : window?.before !== undefined ? { client, before: window.before } : { client, after };
    const res = await this.request<{ messages: WireMessage[]; more: boolean; clientKey: string }>('/v1/coach-app/messages', body);
    let openWith = res.clientKey;
    let keyChange: ClientKeyChange | undefined;
    if (this.keyBook) {
      const check = checkClientKey(this.keyBook, client, res.clientKey);
      if (check.status === 'new') await this.keyBook.remember(client, res.clientKey);
      if (check.status === 'changed') {
        // Only the remembered key proves who wrote: boxes from the new one show as «no se pudo leer» until it is accepted.
        openWith = check.change.known;
        keyChange = check.change;
      }
    }
    return { ...res, messages: res.messages.map((m) => this.openMessage(m, openWith)), ...(keyChange ? { keyChange } : {}) };
  }

  /**
   * One progress photo of a client's check-in (point 60): its parts fetched, opened only with the client key this PC
   * trusts (the remembered one if the server offers another), joined and checked against the reference that came in
   * the encrypted check-in (size, SHA-256, JPEG). Kept in memory only; never written to disk.
   */
  async checkInPhoto(client: string, offeredKey: string, ref: CheckInPhotoRef): Promise<Uint8Array> {
    let openWith = offeredKey;
    if (this.keyBook) {
      const check = checkClientKey(this.keyBook, client, offeredKey);
      if (check.status === 'changed') openWith = check.change.known;
    }
    return fetchCheckInPhoto((id, idx) => this.request<{ box: SealedBox; total: number }>('/v1/coach-app/photo-part', { client, id, idx }), this.keys.box, openWith, ref);
  }

  /** Opens a message: the client's must come from the client's key; the coach's own from his key. */
  openMessage(m: WireMessage, clientKey: string): OpenedMessage {
    const { box, ...rest } = m;
    try {
      const plain = open(box, this.keys.box, m.sender === 'client' ? clientKey : this.keys.box.publicKey);
      if (m.kind === 'text') return { ...rest, ok: true, text: decodeText(plain) };
      if (m.kind === 'pdf') return { ...rest, ok: true, pdf: decodePdfHeader(plain) };
      const a = decodeAudio(plain);
      return { ...rest, ok: true, audio: { type: a.type, seconds: a.seconds, base64: toBase64(a.bytes), ...(a.summary ? { summary: a.summary } : {}) } };
    } catch {
      return { ...rest, ok: false };
    }
  }

  private newId(): string {
    return toBase64Url(this.random(18));
  }

  /** `id`: a fixed message id (the announcement to every client uses one per announcement and client: sending twice never duplicates). */
  async sendText(client: string, clientKey: string, text: string, id?: string) {
    const to = await this.trustClientKey(client, clientKey);
    const box = seal(encodeText(text), this.keys.box, [to, this.keys.box.publicKey], this.random);
    return this.request<{ seq: number; createdAt: number; notified: boolean }>('/v1/coach-app/send', { client, id: id ?? this.newId(), kind: 'text', box });
  }

  async sendAudio(client: string, clientKey: string, audio: { type: AudioType; seconds: number; bytes: Uint8Array }) {
    const to = await this.trustClientKey(client, clientKey);
    const box = seal(encodeAudio(audio), this.keys.box, [to, this.keys.box.publicKey], this.random);
    return this.request<{ seq: number; createdAt: number; notified: boolean }>('/v1/coach-app/send', { client, id: this.newId(), kind: 'audio', box });
  }

  /**
   * Sends a PDF (a diet): checked here first (it starts with %PDF, at most 10 MB; the server only sees ciphertext), cut
   * into parts, each sealed for the client and for Marcos and uploaded; then the message with the sealed header goes
   * last, so the client never sees a file with missing parts. Throws 'not_pdf', 'empty' or 'too_big' before sending.
   */
  async sendPdf(client: string, clientKey: string, name: string, bytes: Uint8Array, onPart?: (done: number, total: number) => void) {
    const header = pdfHeaderFor(name, bytes);
    const id = this.newId();
    const to = [await this.trustClientKey(client, clientKey), this.keys.box.publicKey];
    await this.uploadParts(client, id, to, bytes, undefined, onPart);
    const box = seal(encodePdfHeader(header), this.keys.box, to, this.random);
    return this.request<{ seq: number; createdAt: number; notified: boolean }>('/v1/coach-app/send', { client, id, kind: 'pdf', box });
  }

  /** Each part of a file sealed for the client and for Marcos, and uploaded (with `planId`: as that plan's PDF). */
  private async uploadParts(client: string, id: string, to: string[], bytes: Uint8Array, planId?: string, onPart?: (done: number, total: number) => void) {
    const parts = splitPdf(bytes);
    for (let idx = 0; idx < parts.length; idx++) {
      await this.request('/v1/coach-app/file-part', { client, id, idx, total: parts.length, box: seal(parts[idx]!, this.keys.box, to, this.random), ...(planId ? { planId } : {}) });
      onPart?.(idx + 1, parts.length);
    }
  }

  /**
   * Uploads the PDF of a plan (audit point 53) before the plan itself: no chat message and no notice. Returns the
   * reference that goes inside the plan (src/lib/planContent.ts, PlanPdfRef), so the phone can fetch it from «Mi plan»
   * and check it. The id is fixed per plan: a retried delivery replaces the same file.
   */
  async uploadPlanPdf(client: string, clientKey: string, planId: string, name: string, bytes: Uint8Array): Promise<PlanPdfRef> {
    const header = pdfHeaderFor(name, bytes);
    const id = planPdfId(planId);
    const to = [await this.trustClientKey(client, clientKey), this.keys.box.publicKey];
    await this.uploadParts(client, id, to, bytes, planId);
    return { id, ...header };
  }

  markRead(client: string, upTo: number) {
    return this.request<{ ok: boolean }>('/v1/coach-app/read', { client, upTo });
  }

  /**
   * Sends (or replaces, with the same id) a diet, a routine or a full plan (v:2, kind 'full') for one client. Checked
   * before it leaves the PC. With `serviceId`, the plan is linked to that purchase (the server then allows «Entregar»).
   */
  async sendPlan(client: string, clientKey: string, content: PlanContent, id?: string, serviceId?: string) {
    const plan = parsePlanContentStrict(content);
    const to = await this.trustClientKey(client, clientKey);
    const box = seal(new TextEncoder().encode(JSON.stringify(plan)), this.keys.box, [to, this.keys.box.publicKey], this.random);
    return this.request<{ ok: boolean; notified: boolean }>('/v1/coach-app/plan-put', {
      client,
      id: id ?? this.newId(),
      kind: plan.kind,
      box,
      ...(serviceId ? { serviceId } : {}),
    });
  }

  /**
   * «Entregar versión N» (point 48): a new version of the plan delivered for a purchase (delivered, active or paused).
   * The plan must say which version it is and carry the change note; the server keeps the earlier versions as they
   * were and notifies the client without content. Retrying the same version is safe (nothing new, no second notice).
   */
  async sendPlanVersion(client: string, clientKey: string, serviceId: string, content: PlanContent) {
    const plan = parsePlanContentStrict(content);
    if (plan.v !== 2 || !plan.version || plan.version < 2 || !plan.changes) throw new Error('bad_plan:planVersion');
    const to = await this.trustClientKey(client, clientKey);
    const box = seal(new TextEncoder().encode(JSON.stringify(plan)), this.keys.box, [to, this.keys.box.publicKey], this.random);
    const res = await this.request<{ ok: boolean; version: number; notified: boolean; replay?: boolean }>('/v1/coach-app/plan-version', { client, serviceId, version: plan.version, box });
    if (!res.replay) return { ok: res.ok, version: res.version, notified: res.notified };
    // The server already had this version number: delivered only if what it holds is exactly this plan (a retry after
    // a lost answer). Otherwise another delivery got there first and this draft must stay.
    const stored = (await this.plans(client)).find((p) => p.id === `svcplan_${serviceId}`);
    if (!stored?.plan || stored.version !== plan.version || !samePlanApartFromPdf(stored.plan, plan)) throw new Error('version_conflict');
    return { ok: true, version: res.version, notified: false };
  }

  /**
   * The plan purchases to work on (never their content). Sandbox (test) purchases only with `includeTest`: the real
   * queue never shows them by default.
   */
  services(options: { includeTest?: boolean } = {}): Promise<{ services: CoachService[]; clientPurchases?: ClientPurchase[] }> {
    return this.request('/v1/coach-app/services', options.includeTest ? { includeTest: true } : {});
  }

  /** The weekly limit on new coach plans (default 10): read it, or change it with `limit` (0–500). */
  planLimit(limit?: number): Promise<{ limit: number; usedThisWeek: number; resetsAt: number; history?: AuditEntry[] }> {
    return this.request('/v1/coach-app/plan-limit', limit === undefined ? {} : { limit });
  }

  /**
   * The health form of a purchase, opened with the client's key (the sender). `ok: false` when it does not open, or
   * when it belongs to another purchase: the server cannot read it, and neither should the window. A renewal has no form
   * of its own: it reuses the form of the plan it renews, so `formOf` lists the purchases whose form is accepted (this one
   * first, then the plans it renews, as the services list says: never chosen by the server).
   */
  async intake(serviceId: string, clientKey: string, formOf: readonly string[] = [serviceId]): Promise<{ ok: true; form: IntakePayload; updatedAt: number } | { ok: false }> {
    const res = await this.request<{ box: SealedBox; updatedAt: number }>('/v1/coach-app/intake', { serviceId });
    try {
      const form = parseIntake(JSON.parse(new TextDecoder().decode(open(res.box, this.keys.box, clientKey))));
      return formOf.includes(form.serviceId) ? { ok: true, form, updatedAt: res.updatedAt } : { ok: false };
    } catch {
      return { ok: false };
    }
  }

  /** «Entregar» (delivered) or «No viable» (not_viable). The server checks the step and that the plan was sent. */
  /** Who attends a plan (audit point 65): a label for the client and the Central's filter, not access. */
  setServiceCoach(serviceId: string, coach: CoachId) {
    return this.request<{ ok: boolean; coach: CoachId }>('/v1/coach-app/service-coach', { serviceId, coach });
  }

  /** What the Central did on one plan (insert-only record on the server, migration 0024), newest first. */
  serviceHistory(serviceId: string): Promise<{ history: AuditEntry[] }> {
    return this.request('/v1/coach-app/service-history', { serviceId });
  }

  setServiceStatus(serviceId: string, to: 'delivered' | 'not_viable') {
    return this.request<{ ok: boolean; state: string; notified: boolean }>('/v1/coach-app/service-status', { serviceId, to });
  }

  /** The client's plans, opened with Marcos's key; `version` is 1 for a plan never revised (point 48). */
  async plans(client: string): Promise<{ id: string; updatedAt: number; version: number; ok: boolean; plan?: PlanContent }[]> {
    const res = await this.request<{ plans: { id: string; box: SealedBox; updatedAt: number; version?: number }[] }>('/v1/coach-app/plan-list', { client });
    return res.plans.map((p) => {
      const version = typeof p.version === 'number' && p.version >= 1 ? p.version : 1;
      try {
        return { id: p.id, updatedAt: p.updatedAt, version, ok: true, plan: parsePlanContent(JSON.parse(new TextDecoder().decode(open(p.box, this.keys.box, this.keys.box.publicKey)))) };
      } catch {
        return { id: p.id, updatedAt: p.updatedAt, version, ok: false };
      }
    });
  }

  deletePlan(client: string, id: string) {
    return this.request<{ ok: boolean }>('/v1/coach-app/plan-delete', { client, id });
  }
}

function toBase64(b: Uint8Array): string {
  let s = '';
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return btoa(s);
}
