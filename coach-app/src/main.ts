/*
 * Central Come Feliz (package «Central de Marcos»), Electron main process (docs/CENTRAL_COACH.md, batch C4). The keys live here, encrypted on disk
 * with the operating system's protection (Windows DPAPI through safeStorage), and never reach the window: the
 * window asks for actions (list, open, send) through a short list of IPC channels.
 */
import { app, BrowserWindow, dialog, ipcMain, Notification, powerMonitor, safeStorage, session, shell } from 'electron';
import { randomBytes } from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';

import { backupSecret, restoreSecret, type KeyBackup } from '../../src/lib/e2e';
import { cleanAudioSummary, whatsappReply } from '../../src/lib/chatPayload';
import { PDF_MAX_BYTES } from '../../src/lib/chatPdf';
import { sanitizeCheckInPhotoRef } from '../../src/lib/checkinPhotos';
import { parsePlanContent, parsePlanContentStrict, type PlanContent } from '../../src/lib/planContent';
import { planPdfHtml, planPdfName, planPdfPaperOf, planPdfPrintOptions, type PlanPdfInput, type PlanPdfLocale, type PlanPdfPaper } from '../../src/lib/planPdf';
import { coachByClient, coachIdOf, isCoachFilter, isCoachId, type CoachFilter } from '../../src/lib/coaches';
import { toDateKey } from '../../src/lib/dates';
import { LOCAL_FOODS } from '../../src/data/foods-latam';
import { EXERCISES, exampleTemplate, templateCatalog } from '../../src/lib/guideExample';
import { extendLegacyTemplate, fillTipsFromExample, parseGuideTemplate } from '../../src/lib/guideTemplate';
import { cleanByClient, cleanCheckin, cleanNote, cleanReplies, cleanTags, DEFAULT_REPLIES, isClientId, needsAttention, noteCheckinPage, type CheckinState, type RunningPlan, type SeenMessage } from './clientCare';
import { parseCheckIn } from '../../src/lib/checkin';
import { checkClientKey, ClientKeyChanged, CoachClient, createCoachKeys, DEFAULT_SERVER, parseCoachKeys, publicKeys, samePlanApartFromPdf, ServerError, type ClientKeyBook, type ClientKeyChange, type CoachKeys, type CoachService, type OpenedMessage } from './core';
import { cleanDraft, cleanDrafts, draftHasContent, DRAFT_LIMITS, intakeLocale, maxPlanWeeks, planProblem, renewalChain, type PlanDraft } from './todoPlans';
import { provisionalQuestions } from '../../src/lib/intakeQuestions';
import { cleanAssistant, DEFAULT_ASSISTANT, type AssistantSettings } from './assistant';
import { planTitle, resendChangesNote, resendSteps } from './keyChange';
import { assistantApi, autoRound, type AssistantHost } from './assistantMain';
import { CENTRAL_NAME } from './brand';
import { BROADCAST_SEND_MAX, CHAT_OFF_MESSAGE, cleanRun, newAnnouncementId, newRun, planBroadcastSend, reportLine, retryFailed, runBroadcast, sendWindow, OUTSIDE_HOURS_MESSAGE, SKIP_LABELS, textLength, type BroadcastPlan, type RunState } from './broadcastSend';
import { CARE_BACKUP_MAX_BYTES, openCare, sealCare, type CareData } from './careBackup';
import { cleanLock, hashPin, idleTooLong, isPin, LOCK_MINUTES, LOCK_OPEN_CHANNELS, pinWaitMs, verifyPin, type LockSettings } from './lock';

const random = (n: number) => new Uint8Array(randomBytes(n));
const file = (name: string) => path.join(app.getPath('userData'), name);
const WHATSAPP = '18296101655';
const POLL_MS = 30_000;

/** Everything here stays on this PC, encrypted by the operating system (settings.bin). */
type Settings = {
  server: string;
  names: Record<string, string>;
  backupDone: boolean;
  notes: Record<string, string>;
  tags: Record<string, string[]>;
  replies: string[];
  assistant?: AssistantSettings;
  /** Each client's chat key as first seen (audit B1): a different one from the server blocks sending to that client. */
  clientKeys?: Record<string, string>;
  /** «Mis clientes» on this PC (audit point 65): everyone, or only Marcos's or Génesis's clients. */
  coachFilter?: CoachFilter;
  /** L3-28: each client's newest weekly check-in seen on this PC and the newest one marked «revisado». */
  checkins?: Record<string, CheckinState>;
  /** L3-31: lock after `minutes` without use (0: off), opened with the PIN (only its salted hash is kept). */
  lock?: LockSettings;
  /** L3-47: the sheet of the plan's PDF, Carta (US Letter, the usual sheet in the Dominican Republic and the US) or A4. */
  pdfPaper?: PlanPdfPaper;
  /** L3-40: print the plan's PDF tagged for screen readers (on unless the coach turns it off). */
  pdfTagged?: boolean;
  /** L3-32: the client key each client's plans were last sent again for, so a second press does not make another version. */
  keyResends?: Record<string, string>;
};

/**
 * L3-47: the Central prints on Carta unless the coach chose A4. (The shared page, src/lib/planPdf.ts, stays A4 when nobody
 * passes a sheet; the Central always passes the one chosen here.)
 */
const CENTRAL_PDF_PAPER: PlanPdfPaper = 'letter';
const pdfPaper = (): PlanPdfPaper => (settings.pdfPaper === undefined ? CENTRAL_PDF_PAPER : planPdfPaperOf(settings.pdfPaper));
/** L3-40: tagged (accessible) PDF unless the coach turned it off. */
const pdfTagged = (): boolean => settings.pdfTagged !== false;

let keys: CoachKeys | null = null;
/** keys.bin on disk: none, readable and valid, or present but unreadable (another Windows user, a damaged file…). */
type KeyFile = 'missing' | 'ok' | 'unreadable';
let keyFile: KeyFile = 'missing';
let settings: Settings = { server: DEFAULT_SERVER, names: {}, backupDone: false, notes: {}, tags: {}, replies: [...DEFAULT_REPLIES] };
let client: CoachClient | null = null;
/**
 * The plans Marcos is preparing, by purchase (audit point 49): kept on this PC in drafts.bin, encrypted by the operating
 * system like settings.bin, so closing the Central does not lose them. Removed once the plan is delivered.
 */
let drafts: Record<string, PlanDraft> = {};
let draftsWrite: Promise<void> = Promise.resolve();

/** Writes drafts.bin, one write at a time (two at once would race on the same temporary file). */
function saveDrafts(): Promise<void> {
  const next = draftsWrite.then(() => writeProtected('drafts.bin', drafts));
  draftsWrite = next.catch(() => undefined);
  return next;
}
let win: BrowserWindow | null = null;
let lastUnread = -1;

/* ---------- the lock (L3-31) ---------- */

/** While locked, handle() refuses every channel but LOCK_OPEN_CHANNELS. */
let locked = false;
/** The last time a coach used the window (keys, mouse), as the window reports it; the chat polls do not count. */
let lastActivity = Date.now();
let pinFailures = 0;
let pinBlockedUntil = 0;

/** Locks now (only with a PIN set): the window drops what it shows and asks for the PIN. */
function lockNow(): boolean {
  if (!cleanLock(settings.lock).pin) return false;
  locked = true;
  win?.webContents.send('central:locked');
  return true;
}

function lockStatus() {
  const lock = cleanLock(settings.lock);
  return { locked, minutes: lock.minutes, hasPin: lock.pin !== null, waitMs: Math.max(0, pinBlockedUntil - Date.now()), options: LOCK_MINUTES };
}

/** A wrong PIN: counted, and after 5 the next tries wait (pinWaitMs). */
function pinFailed(): never {
  pinFailures++;
  pinBlockedUntil = Date.now() + pinWaitMs(pinFailures);
  const wait = pinWaitMs(pinFailures);
  throw new Error(wait ? `PIN incorrecto. Espera ${Math.ceil(wait / 1000)} s antes de probar otra vez.` : 'PIN incorrecto.');
}

function checkPinWait(): void {
  const left = pinBlockedUntil - Date.now();
  if (left > 0) throw new Error(`Demasiados intentos. Espera ${Math.ceil(left / 1000)} s.`);
}

async function readProtected<T>(name: string): Promise<T | null> {
  try {
    const raw = await fs.readFile(file(name));
    const { result } = await safeStorage.decryptStringAsync(raw);
    return JSON.parse(result) as T;
  } catch {
    return null;
  }
}

async function writeProtected(name: string, value: unknown): Promise<void> {
  if (!(await safeStorage.isAsyncEncryptionAvailable())) throw new Error('Este equipo no permite guardar la llave protegida.');
  const tmp = file(`${name}.tmp`);
  await fs.writeFile(tmp, await safeStorage.encryptStringAsync(JSON.stringify(value)), { mode: 0o600 });
  await fs.rename(tmp, file(name));
}

/** Whether a file exists at all, readable or not: anything but «not found» counts as there (audit F3). */
async function fileExists(name: string): Promise<boolean> {
  try {
    await fs.stat(file(name));
    return true;
  } catch (error) {
    return (error as NodeJS.ErrnoException)?.code !== 'ENOENT';
  }
}

/** Reads keys.bin and checks its shape. Never creates or overwrites anything. */
async function loadKeys(): Promise<{ keys: CoachKeys | null; state: KeyFile }> {
  if (!(await fileExists('keys.bin'))) return { keys: null, state: 'missing' };
  try {
    return { keys: parseCoachKeys(await readProtected<unknown>('keys.bin')), state: 'ok' };
  } catch {
    return { keys: null, state: 'unreadable' };
  }
}

const keyBook: ClientKeyBook = {
  known: (id) => settings.clientKeys?.[id],
  remember: async (id, key) => {
    settings.clientKeys = { ...(settings.clientKeys ?? {}), [id]: key };
    await writeProtected('settings.bin', settings);
  },
};

function connect(): void {
  client = keys ? new CoachClient(settings.server, keys, random, fetch, Date.now, keyBook) : null;
}

/** What the window shows for a client whose key changed: only the two safety codes, never the keys' use. */
const changeForWindow = (c: ClientKeyChange) => ({ knownCode: c.knownCode, offeredCode: c.offeredCode });

function friendly(error: unknown): string {
  if (error instanceof ClientKeyChanged) {
    return `La llave de chat de este cliente cambió: no se envió nada. Abre su chat y sigue los pasos del aviso «La llave de chat de este cliente cambió» (código nuevo: ${error.change.offeredCode}).`;
  }
  if (error instanceof Error && error.message === 'bad_client_key') return 'El servidor envió una llave de cliente no válida: no se envió nada.';
  if (error instanceof ServerError) {
    if (error.code === 'not_enabled') return 'El chat todavía está apagado en el servidor.';
    if (error.code === 'coach_unauthorized') return 'El servidor no reconoce la llave de este programa. Revisa COACH_APP_PUBLIC_KEY.';
    if (error.code === 'coach_clock') return 'La hora de esta PC no coincide con la del servidor. Corrige la hora de Windows.';
    if (error.code === 'file_incomplete') return 'El archivo no se subió completo. Vuelve a enviarlo.';
    if (error.code === 'too_many_files') return 'Este cliente ya tiene muchos archivos guardados. Espera a que se borren los viejos.';
    if (error.code === 'plan_missing') return 'Primero envía el plan de este cliente.';
    if (error.code === 'wrong_state') return 'Este plan ya no admite ese cambio.';
    return error.message;
  }
  return error instanceof Error ? error.message : 'Algo salió mal.';
}

/** Every answer to the window: { ok, data } or { ok: false, error } in plain Spanish. */
function handle<A extends unknown[], R>(channel: string, fn: (...args: A) => Promise<R>): void {
  ipcMain.handle(channel, async (event, ...args) => {
    if (event.senderFrame?.url && !event.senderFrame.url.startsWith('file://')) return { ok: false, error: 'Origen no permitido.' };
    // L3-31: locked, nothing but the lock's own channels answers (the window cannot read a client or a draft).
    if (locked && !LOCK_OPEN_CHANNELS.includes(channel)) return { ok: false, error: 'La Central está bloqueada.', locked: true };
    try {
      return { ok: true, data: await fn(...(args as A)) };
    } catch (error) {
      return { ok: false, error: friendly(error) };
    }
  });
}

function needClient(): CoachClient {
  if (!client) throw new Error('Primero crea o recupera la llave del programa.');
  return client;
}

const isText = (v: unknown, max: number): v is string => typeof v === 'string' && v.length > 0 && v.length <= max;
/** The same pattern as the server's SERVICE_ID (server/src/lib/chat.ts). */
const isServiceId = (v: unknown): v is string => typeof v === 'string' && /^[A-Za-z0-9_-]{8,64}$/.test(v);

/** The plans routes answer 503 not_enabled until the owner turns them on: said in their own words. */
async function plansOnly<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof ServerError && e.code === 'not_enabled') throw new Error('Los planes personalizados todavía están apagados en el servidor.');
    throw e;
  }
}

/** A purchase, and the chat key of its client (the key its plan and form are sealed for). */
async function serviceWithKey(serviceId: string): Promise<{ service: CoachService; clientKey: string; formOf: string[] }> {
  // Test purchases included: Marcos may open one he chose to show («Mostrar compras de prueba»).
  const { services } = await needClient().services({ includeTest: true });
  const service = services.find((s) => s.id === serviceId);
  if (!service) throw new Error('No encontramos ese plan.');
  const { threads } = await needClient().threads();
  const thread = threads.find((t) => t.client === service.client);
  if (!thread) throw new Error('No encontramos la llave de chat de este cliente. Pídele que abra el chat de la app una vez.');
  // The form is opened and the plan sealed only with the key this PC trusts for the client (audit B1).
  return { service, clientKey: await needClient().trustClientKey(service.client, thread.clientKey), formOf: renewalChain(services, serviceId) };
}

const assistantHost: AssistantHost = {
  client: () => client,
  assistant: () => settings.assistant ?? DEFAULT_ASSISTANT,
  setAssistant: async (next) => {
    settings.assistant = next;
    await writeProtected('settings.bin', settings);
  },
  names: () => settings.names,
  notes: () => settings.notes,
  tags: () => settings.tags,
  notify: (body) => {
    if (Notification.isSupported()) new Notification({ title: CENTRAL_NAME, body }).show();
  },
  now: () => Date.now(),
};

/* ---------- the plan's PDF (audit point 53) ---------- */

/** The brand typefaces and logo copied next to main.js by build.mjs; without them the PDF uses system fonts. */
let brandAssets: PlanPdfInput['assets'] | null = null;
async function loadBrandAssets(): Promise<NonNullable<PlanPdfInput['assets']>> {
  if (brandAssets) return brandAssets;
  const read = async (name: string) => {
    try {
      return (await fs.readFile(path.join(__dirname, 'brand', name))).toString('base64');
    } catch {
      return undefined;
    }
  };
  brandAssets = { serif: await read('DMSerifDisplay-Regular.ttf'), sans: await read('IBMPlexSans-Variable.ttf'), logo: await read('logo.png') };
  return brandAssets;
}

/**
 * Prints the plan as a PDF (src/lib/planPdf.ts) on the sheet chosen in the Central (L3-47: Carta or A4), in a hidden window
 * with no JavaScript, no preload and nothing remote (the page's own CSP blocks it too). The page goes through a temporary
 * file of this Windows user, deleted right after printing.
 */
async function printPlanPdf(input: Omit<PlanPdfInput, 'assets' | 'paper'>): Promise<Uint8Array> {
  const paper = pdfPaper();
  const html = planPdfHtml({ ...input, paper, assets: await loadBrandAssets() });
  const tmp = path.join(app.getPath('temp'), `central-plan-${randomBytes(8).toString('hex')}.html`);
  const pdfWin = new BrowserWindow({ show: false, webPreferences: { javascript: false, sandbox: true, contextIsolation: true, nodeIntegration: false, webSecurity: true, spellcheck: false } });
  pdfWin.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  pdfWin.webContents.on('will-navigate', (e) => e.preventDefault());
  try {
    await fs.writeFile(tmp, html, { mode: 0o600 });
    await pdfWin.loadFile(tmp);
    // The page's @page size and Electron's pageSize are the same sheet (planPdfPrintOptions). L3-40: tagged, the PDF carries
    // the page's structure (one h1, h2 per day, h3/h4, the routine table with its headers, <main>/<footer>, in DOM order),
    // its language and title, an outline from the headings, and the logo as an artifact (alt=""). Both Chromium options are
    // experimental in Electron 45; turned off, the PDF looks the same but screen readers get no structure.
    const options = planPdfPrintOptions(input.locale, paper);
    const tagged = pdfTagged();
    const pdf = await pdfWin.webContents.printToPDF({ ...options, generateTaggedPDF: tagged, generateDocumentOutline: tagged });
    return new Uint8Array(pdf);
  } finally {
    pdfWin.destroy();
    await fs.rm(tmp, { force: true }).catch(() => undefined);
  }
}

/**
 * Who attends each client (audit point 65), from the plan services; with plans off nobody has one (= the default
 * coach). Kept a minute: the list is redrawn often (search, poll) and each services call is a signed request.
 */
let servicesCache: { at: number; list: CoachService[] } | null = null;
async function cachedServices(): Promise<CoachService[]> {
  if (servicesCache && Date.now() - servicesCache.at < 60_000) return servicesCache.list;
  let list: CoachService[] = [];
  try {
    list = (await needClient().services()).services;
  } catch {
    // Plans off or offline: the list still shows, without the coach or the check-in reminders.
  }
  servicesCache = { at: Date.now(), list };
  return list;
}
async function clientCoaches(): Promise<Map<string, string>> {
  return coachByClient(await cachedServices());
}

/** L3-28: the plans that are running (active, with day 1; test purchases left out), by client: a check-in is expected. */
function runningPlans(list: readonly CoachService[]): Record<string, RunningPlan> {
  const out: Record<string, RunningPlan> = {};
  for (const s of list) if (s.state === 'active' && s.startDate && !s.test && isClientId(s.client)) out[s.client] = { startDate: s.startDate, endDate: s.endDate ?? null };
  return out;
}

/**
 * L3-28: notes the weekly check-ins among the messages just opened (only the client's, only those that opened with the
 * key this PC trusts). Returns whether anything new was seen; the caller saves settings.bin.
 */
function noteCheckins(client: string, messages: readonly OpenedMessage[], newestPage: boolean): boolean {
  if (!isClientId(client)) return false;
  const page: SeenMessage[] = messages.map((m) => {
    const c = m.sender === 'client' && m.ok && m.text !== undefined ? parseCheckIn(m.text) : null;
    return { seq: m.seq, sender: m.sender, createdAt: m.createdAt, ...(c ? { checkinWeek: c.week } : {}) };
  });
  const before = settings.checkins?.[client];
  const after = noteCheckinPage(before, page, newestPage);
  if (!after || after === before) return false;
  settings.checkins = { ...(settings.checkins ?? {}), [client]: after };
  return true;
}

/** How many threads with new messages are looked at for check-ins per round (each is one signed request). */
const CHECKIN_SCAN_PER_ROUND = 5;

/**
 * L3-28: the threads with messages newer than the last look get their newest page opened, without marking anything
 * read, so a check-in is noticed even before a coach opens that chat.
 */
async function scanCheckins(c: CoachClient, threads: readonly { client: string; lastAt: number | null }[]): Promise<void> {
  let changed = false;
  const due = threads.filter((t) => isClientId(t.client) && t.lastAt && t.lastAt > (settings.checkins?.[t.client]?.scannedAt ?? 0)).slice(0, CHECKIN_SCAN_PER_ROUND);
  for (const t of due) {
    try {
      const res = await c.messages(t.client, 0, { latest: true });
      noteCheckins(t.client, res.messages, true);
      // Looked at up to the thread's lastAt, even when its newest messages did not open (another key).
      settings.checkins = { ...(settings.checkins ?? {}), [t.client]: { ...(settings.checkins?.[t.client] ?? {}), scannedAt: Math.max(t.lastAt!, settings.checkins?.[t.client]?.scannedAt ?? 0) } };
      changed = true;
    } catch {
      // Tried again on the next round.
    }
  }
  if (changed) await writeProtected('settings.bin', settings);
}

const pdfLocaleOf = (v: unknown, fallback: PlanPdfLocale): PlanPdfLocale => (v === 'es' || v === 'en' ? v : fallback);

/** The language a client filled the form in (the questions it carries), or null when unknown or it does not open. */
async function formLocale(serviceId: string, clientKey: string): Promise<PlanPdfLocale | null> {
  try {
    const res = await needClient().intake(serviceId, clientKey);
    return res.ok ? intakeLocale(res.form.items, { es: provisionalQuestions('es'), en: provisionalQuestions('en') }) : null;
  } catch {
    return null;
  }
}

/**
 * The PDF of one purchase's plan, in the language Marcos picked; else the client's phone language (push registration),
 * else the language of the form, else Spanish. The Central's private name for the client never goes in it.
 */
async function planPdfFor(service: CoachService, clientKey: string, plan: PlanContent, locale: unknown): Promise<{ bytes: Uint8Array; name: string; locale: PlanPdfLocale }> {
  const lang = pdfLocaleOf(locale, service.locale ?? (await formLocale(service.id, clientKey)) ?? 'es');
  try {
    const bytes = await printPlanPdf({ plan, locale: lang, coach: coachIdOf(service.coach), versionDate: toDateKey(new Date()) });
    return { bytes, name: planPdfName(plan, lang), locale: lang };
  } catch {
    throw new Error('No se pudo generar el PDF del plan en esta PC.');
  }
}

function registerIpc(): void {
  const assistant = assistantApi(assistantHost);
  handle('assistant:settings', () => assistant.settings());
  handle('assistant:setAuto', (on: unknown) => assistant.setAuto(on === true));
  handle('assistant:setFaq', (faq: unknown) => {
    if (typeof faq !== 'string' || faq.length > 6000) throw new Error('Las preguntas frecuentes son demasiado largas.');
    return assistant.setFaq(faq);
  });
  handle('assistant:draft', (id: unknown, hint: unknown, includeNotes: unknown) => {
    if (!isText(id, 128)) throw new Error('Cliente no válido.');
    return assistant.draft(id, typeof hint === 'string' ? hint.slice(0, 300) : '', includeNotes === true);
  });
  handle('assistant:summary', (id: unknown, includeNotes: unknown) => {
    if (!isText(id, 128)) throw new Error('Cliente no válido.');
    return assistant.summary(id, includeNotes === true);
  });
  handle('assistant:setExcluded', (id: unknown, on: unknown) => {
    if (!isText(id, 128)) throw new Error('Cliente no válido.');
    return assistant.setExcluded(id, on === true);
  });
  handle('assistant:isExcluded', (id: unknown) => {
    if (!isText(id, 128)) throw new Error('Cliente no válido.');
    return assistant.isExcluded(id);
  });
  handle('assistant:today', () => assistant.today());

  // L3-31: the lock's channels (open while locked: status, unlock, recover, activity).
  handle('lock:status', async () => lockStatus());
  handle('lock:activity', async () => {
    if (!locked) lastActivity = Date.now();
    return true;
  });
  handle('lock:unlock', async (pin: unknown) => {
    checkPinWait();
    const lock = cleanLock(settings.lock);
    if (!locked) return lockStatus();
    if (!lock.pin || typeof pin !== 'string' || !verifyPin(pin, lock.pin)) pinFailed();
    pinFailures = 0;
    locked = false;
    lastActivity = Date.now();
    return lockStatus();
  });
  // A forgotten PIN: the key copy and its phrase, which must open THIS PC's key. The PIN is removed (the lock stays off
  // until a coach sets a new one).
  handle('lock:recover', async (passphrase: unknown) => {
    if (!keys) throw new Error('Esta PC no tiene llave.');
    if (!isText(passphrase, 500)) throw new Error('Escribe la frase de la copia de la llave.');
    checkPinWait();
    const picked = await dialog.showOpenDialog(win!, { title: 'Abrir la copia de la llave', properties: ['openFile'], filters: [{ name: 'Copia', extensions: ['json'] }] });
    if (picked.canceled || !picked.filePaths[0]) return { recovered: false };
    let theirs: CoachKeys;
    try {
      theirs = parseCoachKeys(JSON.parse(restoreSecret(JSON.parse(await fs.readFile(picked.filePaths[0], 'utf8')) as KeyBackup, passphrase)));
    } catch {
      pinFailed();
    }
    if (theirs.signingSecret !== keys.signingSecret || theirs.box.secretKey !== keys.box.secretKey) throw new Error('Esa copia es de otra llave, no de la de esta PC.');
    pinFailures = 0;
    locked = false;
    lastActivity = Date.now();
    settings.lock = { minutes: 0, pin: null };
    await writeProtected('settings.bin', settings);
    return { recovered: true };
  });
  // Turn the lock on (a time and a PIN), change it, or turn it off. With a PIN set, the current PIN is asked.
  handle('lock:set', async (minutes: unknown, newPin: unknown, currentPin: unknown) => {
    const lock = cleanLock(settings.lock);
    if (lock.pin) {
      checkPinWait();
      if (typeof currentPin !== 'string' || !verifyPin(currentPin, lock.pin)) pinFailed();
      pinFailures = 0;
    }
    if (!(LOCK_MINUTES as readonly number[]).includes(minutes as number)) throw new Error('Elige un tiempo de la lista.');
    if (minutes === 0) settings.lock = { minutes: 0, pin: null };
    else {
      if (newPin !== null && newPin !== undefined && newPin !== '' && !isPin(newPin)) throw new Error('El PIN debe tener de 4 a 32 caracteres, sin espacios al principio ni al final.');
      const pin = isPin(newPin) ? hashPin(newPin) : lock.pin;
      if (!pin) throw new Error('Pon un PIN para encender el bloqueo.');
      settings.lock = { minutes: minutes as number, pin };
    }
    await writeProtected('settings.bin', settings);
    lastActivity = Date.now();
    return lockStatus();
  });
  handle('lock:now', async () => {
    if (!lockNow()) throw new Error('Primero pon un PIN en «Bloqueo».');
    return lockStatus();
  });

  handle('setup:status', async () => ({ hasKeys: keys !== null, keyFile, backupDone: settings.backupDone, server: settings.server, encryption: await safeStorage.isAsyncEncryptionAvailable() }));

  // A new key only on a PC that never had one: if keys.bin exists, even unreadable, it may be the only copy of the key
  // that opens every client's messages, so it is never replaced here; only «recuperar» from a backup (audit F3).
  handle('setup:create', async () => {
    if (keys) throw new Error('Este programa ya tiene llave.');
    if (await fileExists('keys.bin')) {
      keyFile = 'unreadable';
      throw new Error('Ya hay un archivo de llave en esta PC y no se pudo abrir. No se crea otra llave encima: recupérala desde tu copia.');
    }
    const fresh = createCoachKeys(random);
    await writeProtected('keys.bin', fresh);
    keys = fresh;
    keyFile = 'ok';
    settings.backupDone = false;
    await writeProtected('settings.bin', settings);
    connect();
    return publicKeys(fresh);
  });

  handle('setup:publicKeys', async () => {
    if (!keys) throw new Error('Todavía no hay llave.');
    return publicKeys(keys);
  });

  handle('setup:backup', async (passphrase: unknown) => {
    if (!keys) throw new Error('Todavía no hay llave.');
    if (!isText(passphrase, 500)) throw new Error('Escribe la frase.');
    const backup = backupSecret(JSON.stringify(keys), passphrase, random);
    const target = await dialog.showSaveDialog(win!, { title: 'Guardar la copia de la llave', defaultPath: 'central-de-marcos-llave.json' });
    if (target.canceled || !target.filePath) return { saved: false };
    await fs.writeFile(target.filePath, JSON.stringify(backup, null, 2), { mode: 0o600 });
    settings.backupDone = true;
    await writeProtected('settings.bin', settings);
    return { saved: true };
  });

  handle('setup:restore', async (passphrase: unknown) => {
    if (keys) throw new Error('Este programa ya tiene llave.');
    if (!isText(passphrase, 500)) throw new Error('Escribe la frase.');
    const picked = await dialog.showOpenDialog(win!, { title: 'Abrir la copia de la llave', properties: ['openFile'], filters: [{ name: 'Copia', extensions: ['json'] }] });
    if (picked.canceled || !picked.filePaths[0]) return { restored: false };
    let restored: CoachKeys;
    try {
      const backup = JSON.parse(await fs.readFile(picked.filePaths[0], 'utf8')) as KeyBackup;
      restored = parseCoachKeys(JSON.parse(restoreSecret(backup, passphrase)));
    } catch {
      throw new Error('La frase no es correcta o el archivo no es una copia de la llave.');
    }
    // An unreadable keys.bin is set aside, never overwritten: it may still open with the Windows user that made it.
    if (await fileExists('keys.bin')) await fs.rename(file('keys.bin'), file(`keys.bin.no-se-pudo-abrir-${Date.now()}`));
    await writeProtected('keys.bin', restored);
    keys = restored;
    keyFile = 'ok';
    settings.backupDone = true;
    await writeProtected('settings.bin', settings);
    connect();
    return { restored: true };
  });

  // L3-29: the encrypted copy of the notes, tags, names, replies, check-in reviews and drafts (never the keys).
  handle('care:export', async (passphrase: unknown) => {
    if (!isText(passphrase, 500)) throw new Error('Escribe la frase.');
    await draftsWrite;
    const data: CareData = { names: settings.names, notes: settings.notes, tags: settings.tags, replies: settings.replies, checkins: settings.checkins ?? {}, drafts };
    let sealed;
    try {
      sealed = sealCare(data, passphrase, random, Date.now());
    } catch (e) {
      if (e instanceof Error && e.message === 'weak_passphrase') throw new Error('La frase debe tener al menos 12 caracteres.');
      throw e;
    }
    const target = await dialog.showSaveDialog(win!, { title: 'Guardar la copia de notas y borradores', defaultPath: `central-come-feliz-notas-${toDateKey(new Date())}.json`, filters: [{ name: 'Copia', extensions: ['json'] }] });
    if (target.canceled || !target.filePath) return { saved: false, counts: sealed.counts };
    await fs.writeFile(target.filePath, JSON.stringify(sealed, null, 2), { mode: 0o600 });
    return { saved: true, counts: sealed.counts };
  });

  // Restoring replaces this PC's notes, tags, names, replies, reviews and drafts with the copy's. The files as they were
  // are set aside first (settings.bin and drafts.bin, «.antes-de-restaurar-<fecha>»), never deleted; a wrong phrase
  // changes nothing. The key, the server address and the assistant's settings are not touched.
  handle('care:import', async (passphrase: unknown) => {
    if (!isText(passphrase, 500)) throw new Error('Escribe la frase.');
    const picked = await dialog.showOpenDialog(win!, { title: 'Abrir la copia de notas y borradores', properties: ['openFile'], filters: [{ name: 'Copia', extensions: ['json'] }] });
    const chosen = picked.filePaths[0];
    if (picked.canceled || !chosen) return { restored: false };
    if ((await fs.stat(chosen)).size > CARE_BACKUP_MAX_BYTES) throw new Error('Ese archivo es demasiado grande para ser una copia de notas.');
    let data: CareData;
    try {
      data = openCare(await fs.readFile(chosen, 'utf8'), passphrase);
    } catch (e) {
      if (e instanceof Error && e.message === 'not_care_backup') throw new Error('Ese archivo no es una copia de notas y borradores de la Central (¿es la copia de la llave?).');
      throw new Error('La frase no es correcta o la copia está dañada. No se cambió nada.');
    }
    await draftsWrite;
    const stamp = Date.now();
    for (const name of ['settings.bin', 'drafts.bin']) if (await fileExists(name)) await fs.copyFile(file(name), file(`${name}.antes-de-restaurar-${stamp}`));
    settings = { ...settings, names: data.names, notes: data.notes, tags: data.tags, replies: data.replies, checkins: data.checkins };
    drafts = data.drafts;
    await writeProtected('settings.bin', settings);
    await saveDrafts();
    return { restored: true, counts: { names: Object.keys(data.names).length, notes: Object.keys(data.notes).length, tags: Object.keys(data.tags).length, replies: data.replies.length, drafts: Object.keys(data.drafts).length } };
  });

  handle('settings:server', async (url: unknown) => {
    if (!isText(url, 200) || !/^https:\/\/[a-z0-9.-]+(:\d+)?\/?$/i.test(url)) throw new Error('La dirección debe empezar por https://');
    settings.server = url.replace(/\/+$/, '');
    await writeProtected('settings.bin', settings);
    connect();
    return settings.server;
  });

  handle('clients:name', async (id: unknown, name: unknown) => {
    if (!isClientId(id) || typeof name !== 'string' || name.length > 80) throw new Error('Nombre no válido.');
    if (name.trim()) settings.names[id] = name.trim();
    else delete settings.names[id];
    await writeProtected('settings.bin', settings);
    return true;
  });

  handle('chat:threads', async () => {
    const { threads } = await needClient().threads();
    const services = await cachedServices();
    const attention = new Map(needsAttention(threads, settings.tags, Date.now(), { states: settings.checkins ?? {}, plans: runningPlans(services) }).map((a, i) => [a.client, { ...a, order: i }]));
    // First use of each client's key is remembered here; a different one is shown with both safety codes.
    const changes = new Map<string, ReturnType<typeof changeForWindow>>();
    const fresh: Record<string, string> = {};
    for (const t of threads) {
      try {
        const check = checkClientKey(keyBook, t.client, t.clientKey);
        if (check.status === 'new') fresh[t.client] = t.clientKey;
        if (check.status === 'changed') changes.set(t.client, changeForWindow(check.change));
      } catch {
        // A malformed key: nothing can be sealed for it (the send refuses it too).
      }
    }
    if (Object.keys(fresh).length) {
      settings.clientKeys = { ...(settings.clientKeys ?? {}), ...fresh };
      await writeProtected('settings.bin', settings);
    }
    const coaches = await clientCoaches();
    return threads.map((t) => ({
      ...t,
      coach: coaches.get(t.client) ?? null,
      name: settings.names[t.client] ?? null,
      note: settings.notes[t.client] ?? '',
      tags: settings.tags[t.client] ?? [],
      attention: attention.get(t.client) ?? null,
      keyChange: changes.get(t.client) ?? null,
      checkin: settings.checkins?.[t.client]?.seq !== undefined ? { seq: settings.checkins[t.client]!.seq!, reviewedSeq: settings.checkins[t.client]!.reviewedSeq ?? null } : null,
    }));
  });

  // Marcos checked the new safety code with his client (WhatsApp, in person): the key the server offers NOW is trusted.
  handle('clients:acceptKey', async (id: unknown, offeredCode: unknown) => {
    if (!isClientId(id) || !isText(offeredCode, 40)) throw new Error('Cliente no válido.');
    const { threads } = await needClient().threads();
    const thread = threads.find((t) => t.client === id);
    if (!thread) throw new Error('No encontramos a este cliente.');
    const check = checkClientKey(keyBook, id, thread.clientKey);
    if (check.status !== 'changed') return { accepted: true };
    // The code Marcos saw must be the key the server offers now: a key swapped meanwhile is not accepted blindly.
    if (check.change.offeredCode !== offeredCode) throw new Error('La llave del cliente volvió a cambiar. Revisa el código nuevo antes de aceptarla.');
    await keyBook.remember(id, thread.clientKey);
    return { accepted: true };
  });

  // L3-32 (and L1-17's Central part): after the new key is accepted, the client's plans go again, sealed for it. A plan
  // delivered for a purchase becomes version N+1 with the note «Reenviado…» and a PDF printed again for the new key (the PDF
  // file id is fixed per plan, so the earlier versions, sealed for the old key, no longer open their PDF on any phone); any
  // other plan the client sees is uploaded again with its id. A plan still being prepared is sealed for the new key when it
  // is delivered. Only with the key this PC trusts: a key change not accepted yet throws ClientKeyChanged and nothing goes.
  // Done once per key (keyResends); `again: true` sends them anyway.
  handle('clients:resendPlans', async (id: unknown, again: unknown) => {
    if (!isClientId(id)) throw new Error('Cliente no válido.');
    const c = needClient();
    const { threads } = await c.threads();
    const thread = threads.find((t) => t.client === id);
    if (!thread) throw new Error('No encontramos a este cliente.');
    const clientKey = await c.trustClientKey(id, thread.clientKey);
    if (again !== true && settings.keyResends?.[id] === clientKey) return { already: true, resent: [], skipped: [], failed: [] };
    let services: CoachService[] = [];
    try {
      services = (await c.services({ includeTest: true })).services.filter((s) => s.client === id);
    } catch {
      // Plans off on the server: only the plans sent from «Planes» can go again.
    }
    const resent: { title: string; version: number | null; pdf: boolean }[] = [];
    const skipped: { title: string; reason: string }[] = [];
    const failed: { title: string; error: string }[] = [];
    for (const step of resendSteps(await c.plans(id), services)) {
      if (step.kind === 'skip') {
        skipped.push({ title: step.id.startsWith('svcplan_') ? 'Plan de una compra' : 'Plan', reason: step.reason === 'preparing' ? 'todavía se está preparando: al entregarlo se cifra para la llave nueva' : step.reason === 'closed' ? 'la compra ya no está abierta' : 'no se pudo abrir con la llave de esta PC' });
        continue;
      }
      const title = planTitle(step.plan);
      try {
        if (step.kind === 'version') {
          const service = services.find((s) => s.id === step.serviceId)!;
          const { pdf: hadPdf, ...withoutPdf } = step.plan as Extract<PlanContent, { v: 2 }>;
          const locale = step.locale ?? 'es';
          let plan: PlanContent = { ...withoutPdf, version: step.version, changes: resendChangesNote(locale) };
          let pdf = false;
          if (hadPdf) {
            try {
              const printed = await planPdfFor(service, clientKey, plan, locale);
              plan = { ...plan, pdf: await c.uploadPlanPdf(id, clientKey, step.id, printed.name, printed.bytes) };
              pdf = true;
            } catch {
              // Sent without the PDF rather than not at all; the coach is told and can deliver a version with it.
            }
          }
          const res = await c.sendPlanVersion(id, clientKey, step.serviceId, plan);
          resent.push({ title, version: res.version, pdf });
        } else {
          const plan = step.plan;
          if (plan.v === 2 && plan.pdf) {
            const { pdf: _old, ...rest } = plan;
            await c.sendPlan(id, clientKey, rest, step.id);
          } else await c.sendPlan(id, clientKey, plan, step.id);
          resent.push({ title, version: null, pdf: false });
        }
      } catch (e) {
        failed.push({ title, error: friendly(e) });
      }
    }
    if (!failed.length) {
      settings.keyResends = { ...(settings.keyResends ?? {}), [id]: clientKey };
      await writeProtected('settings.bin', settings);
    }
    return { already: false, resent, skipped, failed };
  });

  handle('clients:care', async (id: unknown, note: unknown, tags: unknown) => {
    if (!isClientId(id)) throw new Error('Cliente no válido.');
    const n = cleanNote(note);
    const t = cleanTags(tags);
    if (n) settings.notes[id] = n;
    else delete settings.notes[id];
    if (t.length) settings.tags[id] = t;
    else delete settings.tags[id];
    await writeProtected('settings.bin', settings);
    return { note: n, tags: t };
  });

  // L3-28: a coach looked at the check-in `seq` (and the earlier ones): it leaves «Necesitan atención».
  handle('checkins:review', async (id: unknown, seq: unknown) => {
    if (!isClientId(id) || !Number.isSafeInteger(seq) || (seq as number) < 0) throw new Error('Revisión no válida.');
    const state = settings.checkins?.[id] ?? {};
    const reviewedSeq = Math.max(state.reviewedSeq ?? -1, seq as number);
    settings.checkins = { ...(settings.checkins ?? {}), [id]: { ...state, reviewedSeq } };
    await writeProtected('settings.bin', settings);
    return { reviewedSeq };
  });

  // L3-30: the coach messages for everyone, from the Central instead of /panel (off on the server until it is switched on).
  const broadcastsOnly = async <T>(fn: () => Promise<T>, listing = false): Promise<T> => {
    try {
      return await fn();
    } catch (e) {
      if (e instanceof ServerError && e.code === 'not_enabled') throw new Error('Los mensajes para todos están apagados en el servidor (COACH_MESSAGES_ENABLED).');
      // Only the list says «no route»: a 404 on delete is «Mensaje no encontrado», said as the server says it.
      if (listing && e instanceof ServerError && e.status === 404) throw new Error('El servidor todavía no tiene esta función. Usa el panel web mientras tanto.');
      throw e;
    }
  };
  handle('broadcasts:list', () => broadcastsOnly(() => needClient().broadcasts(), true));
  handle('broadcasts:create', (raw: unknown) =>
    broadcastsOnly(async () => {
      const b = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
      if (!isText(b.textEs, 1000) || (b.textEn !== null && b.textEn !== undefined && typeof b.textEn !== 'string')) throw new Error('Escribe el mensaje en español.');
      if (b.audience !== 'all' && b.audience !== 'coach') throw new Error('Elige para quién es el mensaje.');
      if (b.days !== 1 && b.days !== 3 && b.days !== 7) throw new Error('Elige cuántos días se muestra: 1, 3 o 7.');
      return needClient().createBroadcast({ textEs: b.textEs, textEn: typeof b.textEn === 'string' && b.textEn.trim() ? b.textEn : null, audience: b.audience, days: b.days, push: b.push === true });
    }),
  );
  handle('broadcasts:delete', (id: unknown) =>
    broadcastsOnly(async () => {
      if (!isText(id, 64)) throw new Error('Mensaje no válido.');
      return needClient().deleteBroadcast(id);
    }),
  );

  /*
   * «Un mensaje a cada cliente» (se suma al aviso corto de arriba; reglas en broadcastSend.ts). Dos pasos: `bsend:plan`
   * calcula y enseña a quién llegaría (no envía nada); `bsend:start` es el segundo clic. Nunca automático. El avance se
   * guarda en broadcast-run.bin para continuar tras un cierre; los ids fijos evitan duplicados.
   */
  let planned: { text: string; announcementId: string; recipients: BroadcastPlan['recipients']; resumed: boolean } | null = null;
  let run: RunState | null = null;
  let runLoaded = false;
  const loadRun = async () => {
    if (runLoaded) return;
    runLoaded = true;
    run = cleanRun(await readProtected<unknown>('broadcast-run.bin'));
  };
  let runActive = false;
  let stopRequested = false;
  const saveRun = async () => {
    if (run) await writeProtected('broadcast-run.bin', run);
  };
  const runView = () => (run ? { status: run.status, active: runActive, text: run.text, sent: run.sent.length, keyChanged: run.keyChanged.length, failed: run.failed.length, pending: run.pending.length, report: reportLine(run) } : null);
  const launch = (state: RunState) => {
    const c = needClient();
    run = state;
    runActive = true;
    stopRequested = false;
    void runBroadcast(state, {
      send: async (clientId, id) => {
        const t = (await c.threads()).threads.find((x) => x.client === clientId);
        if (!t) throw new Error('El cliente ya no está en la lista.');
        await c.sendText(clientId, t.clientKey, state.text, id);
      },
      isKeyChanged: (e) => e instanceof ClientKeyChanged,
      now: Date.now,
      sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
      onProgress: saveRun,
      shouldStop: () => stopRequested,
    })
      .catch(() => {
        state.status = 'stopped';
      })
      .finally(() => {
        runActive = false;
        void saveRun();
      });
  };
  handle('bsend:plan', async (rawText: unknown, resume: unknown) => {
    await loadRun();
    if (runActive) throw new Error('Ya hay un envío en marcha.');
    const c = needClient();
    const resuming = resume === true && run !== null && run.status !== 'done' && run.pending.length > 0;
    const text = resuming ? run!.text : typeof rawText === 'string' ? rawText : '';
    let chatEnabled = true;
    let threads: { client: string; clientKey: string; keyChanged: boolean }[] = [];
    let services: CoachService[] = [];
    try {
      threads = (await c.threads()).threads.map((t) => {
        let keyChanged = false;
        try {
          keyChanged = checkClientKey(keyBook, t.client, t.clientKey).status === 'changed';
        } catch {
          keyChanged = true; // a malformed key: nothing can be sealed for it
        }
        return { client: t.client, clientKey: t.clientKey, keyChanged };
      });
      // Fresh, never the cache: who has a current plan decides who is written to.
      services = (await c.services()).services;
    } catch (e) {
      if (e instanceof ServerError && e.code === 'not_enabled') chatEnabled = false;
      else throw e;
    }
    const sentBefore = resuming ? new Set([...run!.sent, ...run!.keyChanged]) : undefined;
    const plan = planBroadcastSend({ text, threads, services, now: Date.now(), chatEnabled, ...(sentBefore ? { alreadySent: sentBefore } : {}) });
    planned = plan.blocked ? null : { text: plan.text, announcementId: resuming ? run!.announcementId : newAnnouncementId(random), recipients: plan.recipients, resumed: resuming };
    return {
      summary: plan.summary,
      blocked: plan.blocked,
      counts: plan.counts,
      names: plan.recipients.map((r) => settings.names[r.client] ?? `Cliente …${r.client.slice(-4)}`),
      skipped: plan.skipped.map((s) => ({ name: settings.names[s.client] ?? `Cliente …${s.client.slice(-4)}`, why: SKIP_LABELS[s.reason] })),
      chars: textLength(text),
      max: BROADCAST_SEND_MAX,
    };
  });
  handle('bsend:start', async () => {
    if (runActive) throw new Error('Ya hay un envío en marcha.');
    if (!planned) throw new Error('Primero revisa a quién se enviará.');
    const p = planned;
    planned = null;
    // The second click re-checks the hours and the switch (the preview may be minutes old).
    const open = sendWindow(Date.now());
    if (!open.open) throw new Error(open.message ?? OUTSIDE_HOURS_MESSAGE);
    const base = p.resumed && run ? run : null;
    const state = base ? { ...base, pending: p.recipients.map((r) => r.client), status: 'running' as const } : newRun(p.announcementId, p.text, p.recipients.map((r) => r.client), Date.now());
    await writeProtected('broadcast-run.bin', state);
    launch(state);
    return runView();
  });
  handle('bsend:status', async () => (await loadRun(), { run: runView(), chatOffMessage: CHAT_OFF_MESSAGE }));
  handle('bsend:retry', async () => {
    await loadRun();
    if (runActive) throw new Error('Ya hay un envío en marcha.');
    if (!run || run.failed.length === 0) throw new Error('No hay envíos fallidos.');
    const state = retryFailed(run);
    await writeProtected('broadcast-run.bin', state);
    launch(state);
    return runView();
  });
  handle('bsend:stop', async () => {
    stopRequested = true;
    return true;
  });
  handle('bsend:forget', async () => {
    await loadRun();
    if (runActive) throw new Error('Ya hay un envío en marcha.');
    run = null;
    await fs.rm(file('broadcast-run.bin'), { force: true });
    return true;
  });

  handle('replies:list', async () => settings.replies);

  handle('replies:save', async (list: unknown) => {
    settings.replies = cleanReplies(list);
    await writeProtected('settings.bin', settings);
    return settings.replies;
  });

  handle('chat:messages', async (id: unknown, after: unknown, window: unknown) => {
    if (!isText(id, 128)) throw new Error('Cliente no válido.');
    // The window opens on the newest page ({ latest: true }) or pages back ({ before: seq }); else by `after` cursor.
    const w = typeof window === 'object' && window !== null ? (window as { latest?: unknown; before?: unknown }) : {};
    const win = w.latest === true ? { latest: true } : Number.isSafeInteger(w.before) && (w.before as number) > 0 ? { before: w.before as number } : undefined;
    const res = await needClient().messages(id, Number.isSafeInteger(after) ? (after as number) : 0, win);
    const lastClient = [...res.messages].reverse().find((m) => m.sender === 'client' && m.readAt === null);
    if (lastClient) await needClient().markRead(id, lastClient.seq);
    if (noteCheckins(id, res.messages, win?.latest === true)) await writeProtected('settings.bin', settings);
    const { keyChange, ...rest } = res;
    return { ...rest, keyChange: keyChange ? changeForWindow(keyChange) : null };
  });

  // A progress photo of a check-in (point 60): opened in this process, handed to the window as base64 for an <img>
  // (data: URL), never saved to disk. The reference comes from the client's encrypted check-in and is checked again.
  handle('chat:checkinPhoto', async (id: unknown, raw: unknown) => {
    if (!isText(id, 128)) throw new Error('Cliente no válido.');
    const ref = sanitizeCheckInPhotoRef(raw);
    if (!ref) throw new Error('Foto no válida.');
    const { threads } = await needClient().threads();
    const thread = threads.find((t) => t.client === id);
    if (!thread) throw new Error('No encontramos la llave de chat de este cliente.');
    try {
      const bytes = await needClient().checkInPhoto(id, thread.clientKey, ref);
      return { base64: Buffer.from(bytes).toString('base64') };
    } catch (e) {
      if (e instanceof ServerError && e.status === 404) throw new Error('Esta foto ya no está en el servidor (se borran a los 90 días).');
      if (e instanceof Error && e.message === 'bad_photo') throw new Error('La foto no coincide con la que envió el cliente: no se muestra.');
      throw e;
    }
  });

  handle('chat:sendText', async (id: unknown, clientKey: unknown, text: unknown) => {
    if (!isText(id, 128) || !isText(clientKey, 64) || !isText(text, 4000)) throw new Error('Mensaje no válido.');
    return needClient().sendText(id, clientKey, text);
  });

  // L3-39: `summary`, optional: a short written summary sealed with the voice note (same retention as the audio).
  handle('chat:sendAudio', async (id: unknown, clientKey: unknown, type: unknown, seconds: unknown, bytes: unknown, summary?: unknown) => {
    if (!isText(id, 128) || !isText(clientKey, 64) || (type !== 'audio/mp4' && type !== 'audio/webm' && type !== 'audio/ogg')) throw new Error('Audio no válido.');
    if (!(bytes instanceof Uint8Array) || typeof seconds !== 'number') throw new Error('Audio no válido.');
    if (summary !== undefined && summary !== null && (typeof summary !== 'string' || summary.length > 2000)) throw new Error('El resumen escrito es demasiado largo.');
    const written = cleanAudioSummary(summary);
    return needClient().sendAudio(id, clientKey, { type, seconds, bytes, ...(written ? { summary: written } : {}) });
  });

  // Marcos picks a PDF in the system dialog (the window never sees a path); it is checked, cut up, sealed and sent.
  handle('chat:sendPdf', async (id: unknown, clientKey: unknown) => {
    if (!isText(id, 128) || !isText(clientKey, 64)) throw new Error('Cliente no válido.');
    if (!win) throw new Error('No hay ventana.');
    const picked = await dialog.showOpenDialog(win, { title: 'Elige el PDF de la dieta', properties: ['openFile'], filters: [{ name: 'PDF', extensions: ['pdf'] }] });
    const chosen = picked.filePaths[0];
    if (picked.canceled || !chosen) return { sent: false as const };
    const stat = await fs.stat(chosen);
    if (stat.size > PDF_MAX_BYTES) throw new Error('El PDF pesa más de 10 MB. Comprímelo y vuelve a intentarlo.');
    const bytes = new Uint8Array(await fs.readFile(chosen));
    try {
      await needClient().sendPdf(id, clientKey, path.basename(chosen), bytes);
    } catch (error) {
      if (error instanceof Error && error.message === 'not_pdf') throw new Error('Ese archivo no es un PDF.');
      if (error instanceof Error && error.message === 'too_big') throw new Error('El PDF pesa más de 10 MB. Comprímelo y vuelve a intentarlo.');
      if (error instanceof Error && error.message === 'empty') throw new Error('Ese archivo está vacío.');
      throw error;
    }
    return { sent: true as const };
  });

  handle('chat:whatsappText', async () => whatsappReply(WHATSAPP));

  handle('template:load', async () => {
    const foods = LOCAL_FOODS.map((f) => ({ id: f.id, name: f.name.es })).sort((a, b) => a.name.localeCompare(b.name, 'es'));
    const exercises = EXERCISES.map((e) => ({ id: e.id, name: e.name.es }));
    const example = exampleTemplate();
    let template = example;
    let source: 'published' | 'example' | 'extended' = 'example';
    let tipsFromExample = false;
    try {
      const res = await fetch(`${settings.server}/v1/content/guide-template`);
      if (res.ok) {
        const served = (await res.json()) as { body: string };
        const raw: unknown = JSON.parse(served.body);
        // A challenge published when it lasted 21 days: opened with days 22 to 28 from the example, to review and publish.
        const legacy = extendLegacyTemplate(raw, template);
        template = parseGuideTemplate(legacy ?? raw, templateCatalog());
        source = legacy ? 'extended' : 'published';
        // Published before the daily tips existed: each empty tip starts from the example's, for Marcos to review.
        const filled = fillTipsFromExample(template, example);
        template = filled.template;
        tipsFromExample = filled.filled > 0;
      }
    } catch {
      // Offline or nothing published: start from the example.
    }
    return { template, source, foods, exercises, tipsFromExample };
  });

  handle('template:publish', async (raw: unknown) => {
    let template;
    try {
      template = parseGuideTemplate(raw, templateCatalog());
    } catch (e) {
      throw new Error(`Al reto le falta algo (${e instanceof Error ? e.message.replace('bad_template:', '') : 'revisa los días'}).`);
    }
    return needClient().request<{ ok: boolean; id: string; publishedAt: number }>('/v1/coach-app/template-put', { template });
  });

  handle('plans:list', async (id: unknown) => {
    if (!isText(id, 128)) throw new Error('Cliente no válido.');
    return needClient().plans(id);
  });

  handle('plans:send', async (id: unknown, clientKey: unknown, content: unknown, planId: unknown) => {
    if (!isText(id, 128) || !isText(clientKey, 64)) throw new Error('Cliente no válido.');
    if (planId !== undefined && planId !== null && !isText(planId, 64)) throw new Error('Plan no válido.');
    try {
      return await needClient().sendPlan(id, clientKey, parsePlanContentStrict(content), (planId as string | null) ?? undefined);
    } catch (e) {
      if (e instanceof Error && e.message.startsWith('bad_plan')) throw new Error('Al plan le falta algo: revisa el título y que cada día tenga contenido.');
      throw e;
    }
  });

  handle('plans:delete', async (id: unknown, planId: unknown) => {
    if (!isText(id, 128) || !isText(planId, 64)) throw new Error('Plan no válido.');
    return needClient().deletePlan(id, planId);
  });

  /* Planes por hacer (phase C): the purchases, their form, the plan and the two steps out of «in_review». */

  handle('services:list', (includeTest: unknown) =>
    plansOnly(async () => {
      // Sandbox (test) purchases only when the window asks for them; they come marked «test».
      const { services, clientPurchases } = await needClient().services({ includeTest: includeTest === true });
      return {
        services: services.map((s) => ({ ...s, name: settings.names[s.client] ?? null })),
        clientPurchases: (clientPurchases ?? []).map((p) => ({ ...p, name: settings.names[p.client] ?? null })),
      };
    }),
  );

  // The weekly limit on new coach plans (owner, 7 Dec 2026): read it, or change it (an integer 0–500).
  handle('services:planLimit', (limit: unknown) =>
    plansOnly(async () => {
      if (limit !== undefined && limit !== null && !(Number.isInteger(limit) && (limit as number) >= 0 && (limit as number) <= 500)) {
        throw new Error('El cupo debe ser un número entero entre 0 y 500.');
      }
      return needClient().planLimit(typeof limit === 'number' ? limit : undefined);
    }),
  );

  handle('services:intake', (serviceId: unknown) =>
    plansOnly(async () => {
      if (!isServiceId(serviceId)) throw new Error('Plan no válido.');
      const { clientKey, formOf } = await serviceWithKey(serviceId);
      const res = await needClient().intake(serviceId, clientKey, formOf);
      if (!res.ok) throw new Error('No se pudo abrir el formulario de este cliente.');
      // The language the client filled it in: the plan PDF's default when the server does not know the phone's (point 53).
      return { form: res.form, updatedAt: res.updatedAt, locale: intakeLocale(res.form.items, { es: provisionalQuestions('es'), en: provisionalQuestions('en') }) };
    }),
  );

  // «Entregar plan» (audit point 51): one action. The plan is sealed and uploaded for this purchase (no notice while it
  // is being prepared), then the purchase moves to «delivered», which sends the only notice. A retry is safe: the plan
  // id is always the same, so a second upload replaces the first, and a plan already delivered is not moved again.
  //
  // The plan's PDF (audit point 53) is printed here first, before anything leaves the PC (a print that fails leaves
  // nothing half-delivered: Marcos may then deliver without it, `withPdf: false`). Its sealed parts go up as that plan's
  // file (no message, no notice), and the plan carries the PDF's header, so «Mi plan» offers «Descargar PDF».
  handle('services:deliver', (serviceId: unknown, content: unknown, options: unknown) =>
    plansOnly(async () => {
      if (!isServiceId(serviceId) || serviceId.length > 56) throw new Error('Plan no válido.');
      let plan;
      try {
        plan = parsePlanContentStrict(content);
      } catch (e) {
        throw new Error(planProblem(e));
      }
      if (plan.v !== 2) throw new Error('Este plan se prepara en «Planes por hacer» con el formato nuevo (v:2).');
      const opts = (options && typeof options === 'object' ? options : {}) as { locale?: unknown; withPdf?: unknown };
      const { service, clientKey } = await serviceWithKey(serviceId);
      if (service.state !== 'in_review') throw new Error('Este plan ya no está por preparar.');
      // L2-24: a new plan has at most 12 weeks (16 only for a purchase of the retired 16 weeks), as the editor allows.
      const maxWeeks = maxPlanWeeks(service.weeks);
      if (plan.weeks !== undefined && plan.weeks > maxWeeks) throw new Error(planProblem(new Error(`bad_plan:weeks_max_${maxWeeks}`)));
      const planId = `svcplan_${serviceId}`;
      if (opts.withPdf !== false) {
        let printed;
        try {
          printed = await planPdfFor(service, clientKey, plan, opts.locale);
        } catch {
          throw new Error('No se pudo generar el PDF del plan en esta PC. No se envió nada. Puedes volver a intentarlo o entregar el plan sin PDF.');
        }
        const pdf = await needClient().uploadPlanPdf(service.client, clientKey, planId, printed.name, printed.bytes);
        plan = { ...plan, pdf };
      }
      await needClient().sendPlan(service.client, clientKey, plan, planId, serviceId);
      const res = await needClient().setServiceStatus(serviceId, 'delivered');
      if (drafts[serviceId]) {
        delete drafts[serviceId];
        await saveDrafts().catch(() => undefined);
      }
      return { notified: res.notified, pdf: plan.v === 2 && plan.pdf !== undefined };
    }),
  );

  // «Ver PDF»: the same PDF the client would get, saved where Marcos chooses and opened, before delivering.
  handle('services:previewPdf', (serviceId: unknown, content: unknown, locale: unknown) =>
    plansOnly(async () => {
      if (!isServiceId(serviceId)) throw new Error('Plan no válido.');
      if (!win) throw new Error('No hay ventana.');
      let plan;
      try {
        plan = parsePlanContentStrict(content);
      } catch (e) {
        throw new Error(planProblem(e));
      }
      const { service, clientKey } = await serviceWithKey(serviceId);
      const printed = await planPdfFor(service, clientKey, plan, locale);
      const target = await dialog.showSaveDialog(win, { title: 'Guardar el PDF del plan', defaultPath: printed.name, filters: [{ name: 'PDF', extensions: ['pdf'] }] });
      if (target.canceled || !target.filePath) return { saved: false };
      await fs.writeFile(target.filePath, printed.bytes);
      void shell.openPath(target.filePath);
      return { saved: true };
    }),
  );

  // Who attends a plan (audit point 65): Marcos or Génesis. A label for the client and the filter, not access.
  handle('services:setCoach', (serviceId: unknown, coach: unknown) =>
    plansOnly(async () => {
      if (!isServiceId(serviceId) || !isCoachId(coach)) throw new Error('Coach no válido.');
      const res = await needClient().setServiceCoach(serviceId, coach);
      servicesCache = null;
      return res;
    }),
  );

  // What the Central did on one plan (server's insert-only record): read-only, there is nothing to change or delete.
  handle('services:history', (serviceId: unknown) =>
    plansOnly(async () => {
      if (!isServiceId(serviceId)) throw new Error('Plan no válido.');
      return needClient().serviceHistory(serviceId);
    }),
  );

  // L3-47 / L3-40: the plan PDF's sheet and whether it is tagged, kept on this PC (settings.bin). Read them, or change them
  // with { paper?: 'letter' | 'a4', tagged?: boolean }.
  handle('settings:pdfOptions', async (raw: unknown) => {
    if (raw !== undefined && raw !== null) {
      const o = (typeof raw === 'object' ? raw : {}) as { paper?: unknown; tagged?: unknown };
      if (o.paper !== undefined && o.paper !== 'letter' && o.paper !== 'a4') throw new Error('Elige Carta o A4.');
      if (o.tagged !== undefined && typeof o.tagged !== 'boolean') throw new Error('Opción del PDF no válida.');
      if (o.paper !== undefined) settings.pdfPaper = o.paper;
      if (o.tagged !== undefined) settings.pdfTagged = o.tagged;
      await writeProtected('settings.bin', settings);
    }
    return { paper: pdfPaper(), tagged: pdfTagged() };
  });

  handle('settings:coachFilter', async (filter: unknown) => {
    if (filter !== undefined) {
      if (!isCoachFilter(filter)) throw new Error('Filtro no válido.');
      settings.coachFilter = filter;
      await writeProtected('settings.bin', settings);
    }
    return settings.coachFilter ?? 'all';
  });

  // «Nueva versión» (point 48): the plan as the client has it now (opened with Marcos's key) and its version number.
  handle('services:currentPlan', (serviceId: unknown) =>
    plansOnly(async () => {
      if (!isServiceId(serviceId) || serviceId.length > 56) throw new Error('Plan no válido.');
      const { service } = await serviceWithKey(serviceId);
      if (service.state !== 'delivered' && service.state !== 'active' && service.state !== 'paused') throw new Error('Este plan todavía no se entregó.');
      const current = (await needClient().plans(service.client)).find((p) => p.id === `svcplan_${serviceId}`);
      if (!current) throw new Error('No encontramos el plan entregado para esta compra.');
      if (!current.ok || !current.plan) throw new Error('No se pudo abrir el plan entregado con la llave de esta PC.');
      return { version: current.version, plan: current.plan };
    }),
  );

  // «Entregar versión N» (point 48): sealed for the client and uploaded as the next version; the earlier ones stay as
  // they were on the server and the client gets «Tu plan se actualizó», without content. The version number comes from
  // the draft (fixed when «Nueva versión» was pressed), so a retry after a lost answer never makes a second version.
  handle('services:deliverVersion', (serviceId: unknown, content: unknown, options: unknown) =>
    plansOnly(async () => {
      if (!isServiceId(serviceId) || serviceId.length > 56) throw new Error('Plan no válido.');
      let plan;
      try {
        plan = parsePlanContentStrict(content);
      } catch (e) {
        throw new Error(planProblem(e));
      }
      if (plan.v !== 2 || !plan.version || plan.version < 2) throw new Error(planProblem(new Error('bad_plan:planVersion')));
      if (!plan.changes) throw new Error(planProblem(new Error('bad_plan:changes_missing')));
      const { service, clientKey } = await serviceWithKey(serviceId);
      if (service.state !== 'delivered' && service.state !== 'active' && service.state !== 'paused') throw new Error('Este plan ya no admite versiones nuevas.');
      // Point 53: each version carries its own PDF, made and uploaded as services:deliver does, before sealing. The draft
      // never carries the previous version's PDF (planToDraft), so the reference always matches this version's file.
      const opts = (options && typeof options === 'object' ? options : {}) as { locale?: unknown; withPdf?: unknown };
      const { pdf: _previous, ...withoutPdf } = plan;
      let toSeal: PlanContent = withoutPdf;
      // A retry after a lost answer: the server already holds this version. Its PDF id is fixed per plan, so uploading
      // again would replace the file the delivered version names; answer from what is stored instead.
      const stored = (await needClient().plans(service.client)).find((p) => p.id === `svcplan_${serviceId}`);
      if (stored?.ok && stored.plan && toSeal.v === 2 && toSeal.version !== undefined && stored.version > toSeal.version) {
        throw new Error('La versión no sigue a la última entregada. Descarta este borrador y pulsa «Nueva versión» otra vez.');
      }
      if (stored?.ok && stored.plan && stored.version === toSeal.version) {
        if (!samePlanApartFromPdf(stored.plan, toSeal)) throw new Error(`La versión ${plan.version} ya se entregó con otro contenido. Este borrador se conserva: descártalo y pulsa «Nueva versión» para partir de la última.`);
        if (drafts[serviceId]) {
          delete drafts[serviceId];
          await saveDrafts().catch(() => undefined);
        }
        return { notified: false, version: plan.version, pdf: stored.plan.v === 2 && stored.plan.pdf !== undefined };
      }
      if (opts.withPdf !== false) {
        let printed;
        try {
          printed = await planPdfFor(service, clientKey, withoutPdf, opts.locale);
        } catch {
          throw new Error('No se pudo generar el PDF del plan en esta PC. No se envió nada. Puedes volver a intentarlo o entregar la versión sin PDF.');
        }
        const pdf = await needClient().uploadPlanPdf(service.client, clientKey, `svcplan_${serviceId}`, printed.name, printed.bytes);
        toSeal = { ...withoutPdf, pdf };
      }
      let res;
      try {
        res = await needClient().sendPlanVersion(service.client, clientKey, serviceId, toSeal);
      } catch (e) {
        if (e instanceof Error && e.message === 'version_conflict') throw new Error(`La versión ${plan.version} ya se entregó con otro contenido. Este borrador se conserva: descártalo y pulsa «Nueva versión» para partir de la última.`);
        if (e instanceof ServerError && e.code === 'version_conflict') throw new Error('La versión no sigue a la última entregada. Descarta este borrador y pulsa «Nueva versión» otra vez.');
        throw e;
      }
      if (drafts[serviceId]) {
        delete drafts[serviceId];
        await saveDrafts().catch(() => undefined);
      }
      return { notified: res.notified, version: res.version, pdf: toSeal.v === 2 && toSeal.pdf !== undefined };
    }),
  );

  handle('drafts:load', async () => drafts);

  // Autosave from the window: a draft with nothing typed is removed instead of kept.
  handle('drafts:save', async (serviceId: unknown, raw: unknown) => {
    if (!isServiceId(serviceId)) throw new Error('Plan no válido.');
    const draft = raw === null ? null : cleanDraft(raw);
    if (draft && draftHasContent(draft)) {
      if (!(serviceId in drafts) && Object.keys(drafts).length >= DRAFT_LIMITS.plans) throw new Error('Hay demasiados borradores guardados.');
      drafts[serviceId] = draft;
    } else if (drafts[serviceId]) delete drafts[serviceId];
    else return { saved: true };
    await saveDrafts();
    return { saved: true };
  });

  handle('services:status', (serviceId: unknown, to: unknown) =>
    plansOnly(async () => {
      if (!isServiceId(serviceId) || (to !== 'delivered' && to !== 'not_viable')) throw new Error('Plan no válido.');
      return needClient().setServiceStatus(serviceId, to);
    }),
  );
}

async function poll(): Promise<void> {
  if (!client) return;
  try {
    const { threads } = await client.threads();
    const unread = threads.reduce((s, t) => s + (t.unread ?? 0), 0);
    if (lastUnread >= 0 && unread > lastUnread && Notification.isSupported()) {
      // No names or text in the system notification: anyone near the screen could read it.
      new Notification({ title: CENTRAL_NAME, body: 'Tienes un mensaje nuevo de un cliente.' }).show();
    }
    lastUnread = unread;
    await scanCheckins(client, threads);
    await autoRound(assistantHost, threads);
    win?.webContents.send('chat:changed');
  } catch {
    // Offline or chat off: tried again on the next round.
  }
}

async function createWindow(): Promise<void> {
  win = new BrowserWindow({
    width: 1200,
    height: 800,
    title: CENTRAL_NAME,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true, webSecurity: true, spellcheck: true },
  });
  win.removeMenu();
  // Only our own page; links to WhatsApp open in the browser, nothing else opens.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https:\/\/wa\.me\/\d+$/.test(url)) void shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e) => e.preventDefault());
  await win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
}

app.whenReady().then(async () => {
  // Microphone for voice notes; every other permission (camera, location, notifications from the page…) is refused.
  session.defaultSession.setPermissionRequestHandler((_wc, permission, done, details) => {
    done(permission === 'media' && (details as { mediaTypes?: string[] }).mediaTypes?.every((t) => t === 'audio') === true);
  });
  ({ keys, state: keyFile } = await loadKeys());
  settings = { ...settings, ...((await readProtected<Settings>('settings.bin')) ?? {}) };
  settings.assistant = cleanAssistant(settings.assistant);
  const storedDrafts = await readProtected<unknown>('drafts.bin');
  // A drafts.bin that exists but does not open (another Windows user, a damaged file) is set aside, never overwritten.
  if (storedDrafts === null && (await fileExists('drafts.bin'))) await fs.rename(file('drafts.bin'), file(`drafts.bin.no-se-pudo-abrir-${Date.now()}`)).catch(() => undefined);
  drafts = cleanDrafts(storedDrafts);
  // The per-client maps are rebuilt with only real client ids as keys (a damaged or hand-edited file cannot add `__proto__` & co).
  settings.names = cleanByClient(settings.names, (v) => (typeof v === 'string' && v.length <= 80 ? v : null));
  settings.notes = cleanByClient(settings.notes, (v) => cleanNote(v) || null);
  settings.tags = cleanByClient(settings.tags, (v) => {
    const t = cleanTags(v);
    return t.length > 0 ? t : null;
  });
  if (!isCoachFilter(settings.coachFilter)) delete settings.coachFilter;
  settings.clientKeys = cleanByClient(settings.clientKeys, (v) => (typeof v === 'string' && v.length > 0 && v.length <= 128 ? v : null));
  settings.checkins = cleanByClient(settings.checkins, cleanCheckin);
  settings.keyResends = cleanByClient(settings.keyResends, (v) => (typeof v === 'string' && v.length > 0 && v.length <= 128 ? v : null));
  settings.lock = cleanLock(settings.lock);
  if (settings.pdfPaper !== undefined) settings.pdfPaper = planPdfPaperOf(settings.pdfPaper);
  if (settings.pdfTagged !== undefined && typeof settings.pdfTagged !== 'boolean') delete settings.pdfTagged;
  // L3-31: with the lock on, the Central opens locked; it locks after the chosen time without use and when Windows
  // locks the screen or the PC goes to sleep.
  locked = settings.lock.pin !== null && settings.lock.minutes > 0;
  connect();
  registerIpc();
  await createWindow();
  setInterval(() => void poll(), POLL_MS);
  setInterval(() => {
    if (!locked && idleTooLong(cleanLock(settings.lock), lastActivity, Date.now())) lockNow();
  }, 15_000);
  powerMonitor.on('lock-screen', () => void lockNow());
  powerMonitor.on('suspend', () => void lockNow());
  void poll();
});

// The last draft save (fired as the window closes) is let in and finished before quitting, so it is not cut off.
app.on('window-all-closed', () => {
  setTimeout(() => void draftsWrite.finally(() => app.quit()), 300);
});
