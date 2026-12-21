/*
 * Central Come Feliz, the window (docs/CENTRAL_COACH.md, batch C4). Plain DOM, no remote code. It never sees the
 * keys: it asks the main process through window.central (preload.ts). Everything a client wrote is put on screen
 * with textContent, never as HTML.
 */
import { checkInDisplayText, parseCheckIn, type CheckIn } from '../../../src/lib/checkin';
import { keyCheckRequest, safetyCodeDigits, sameSafetyCode } from '../keyChange';
import { brandWarnings, fillReply } from '../clientCare';
import { BROADCAST_SEND_MAX, OUTSIDE_HOURS_MESSAGE, sendWindow } from '../broadcastSend';
import { CENTRAL_NAME } from '../brand';
import { announce, redraw } from './a11y';
import { assistantPane, assistBar, type Ui } from './assistantUi';
import { answerText, type Answer } from '../../../src/lib/intakeForm';
import { exerciseNameIndex } from '../../../src/lib/ownExercises';
import { lineOf } from '../../../src/lib/serviceCatalog';
import { isPlanTemplateId, PLAN_TEMPLATE_LABELS, PLAN_TEMPLATE_PART_LABELS, planTemplate, templatePart, templatesFor, type PlanTemplatePart } from '../../../src/lib/planTemplates';
import { type PlanContent } from '../../../src/lib/planContent';
import { type NextAdjustment } from '../../../src/lib/planAdjustments';
import { toDateKey } from '../../../src/lib/dates';
import { LEGACY_TEMPLATE_DAYS, TEMPLATE_DAYS } from '../../../src/lib/guideTemplate';
import { TIP_MAX_CHARS } from '../../../src/lib/guideTips';
import { COACH_IDS, COACHES, coachIdOf, filterByCoach, isCoachFilter, type CoachFilter, type CoachId } from '../../../src/lib/coaches';
import { EMPTY_MACROS, appendLine, catalogFoodLine, copyWeek, dayTotals, dayTotalsText, draftWeeks, duplicateDay, exerciseVideoLabel, FOOD_CATALOG, libraryExerciseLine, WEEK_DAYS, type CopyResult } from '../todoPlans';
import { adjustmentRowNote, adjustmentView, NO_ADJUSTMENT_TEXT, auditLine, byUrgency, CHANGES_MAX, draftHasContent, draftToPlan, emptyDay, emptyDraft, exerciseVideoWarnings, groupServices, maxPlanWeeks, MEAL_NAMES as PLAN_MEALS, planProblem, videoWarningText, refundedNote, planToDraft, productLabel, renewalNote, SERVICE_STATE_NAMES, todoCountdown, versionDraftToPlan, templateToDraft, type AuditEntryView, type DayDraft, type LibraryExercise, type PlanDraft } from '../todoPlans';

type Result<T> = { ok: true; data: T } | { ok: false; error: string };
type Central = { invoke<T>(channel: string, ...args: unknown[]): Promise<Result<T>>; onChanged(fn: () => void): void; onLocked?(fn: () => void): void };
declare global {
  interface Window {
    central: Central;
  }
}

type Attention = { reason: 'waiting' | 'checkin_unreviewed' | 'checkin_missing' | 'quiet'; days: number; order: number };
/** A client whose chat key is not the one this PC first saw (audit B1): sending is blocked until Marcos accepts it. */
type KeyChange = { knownCode: string; offeredCode: string };
type Thread = { client: string; clientKey: string; lastAt: number | null; unread: number; name: string | null; note: string; tags: string[]; attention: Attention | null; keyChange: KeyChange | null; coach?: string | null; checkin?: { seq: number; reviewedSeq: number | null } | null };
type Msg = { seq: number; sender: 'client' | 'coach'; kind: 'text' | 'audio' | 'pdf'; createdAt: number; ok: boolean; text?: string; pdf?: { name: string; size: number }; audio?: { type: string; seconds: number; base64: string; summary?: string } };

const root = document.getElementById('app')!;
let threads: Thread[] = [];
let current: Thread | null = null;
let view: 'chat' | 'plans' = 'chat';
let section: 'clients' | 'challenge' | 'replies' | 'todo' | 'assistant' | 'backup' | 'lock' | 'broadcasts' = 'clients';
let search = '';
let replies: string[] = [];
let error = '';
/** «Mis clientes» (audit point 65): everyone, or only one coach's clients; remembered on this PC (settings.bin). */
let coachFilter: CoachFilter = 'all';

function el<K extends keyof HTMLElementTagNameMap>(tag: K, props: Partial<HTMLElementTagNameMap[K]> & { class?: string } = {}, ...children: (Node | string | null)[]) {
  const node = document.createElement(tag);
  const { class: cls, ...rest } = props as Record<string, unknown>;
  // `aria-label` and other dashed names are attributes, not properties: assigned as properties they did nothing, and the
  // search box and the coach filter had no label (found by the smoke test, L3-44 / L3-37).
  for (const [key, value] of Object.entries(rest)) {
    if (key.includes('-')) node.setAttribute(key, String(value));
    else if (key === 'ariaLabel') node.setAttribute('aria-label', String(value));
    else if (key === 'role') node.setAttribute('role', String(value));
    else (node as unknown as Record<string, unknown>)[key] = value;
  }
  if (typeof cls === 'string' && cls) node.className = cls;
  for (const c of children) if (c !== null) node.append(c);
  return node;
}

async function call<T>(channel: string, ...args: unknown[]): Promise<T | null> {
  const res = await window.central.invoke<T>(channel, ...args);
  if (!res.ok) {
    error = res.error;
    // L3-31: the main process locked meanwhile: show the lock, not a broken screen.
    if ((res as { locked?: boolean }).locked && !isLocked) showLocked();
    return null;
  }
  error = '';
  return res.data;
}

const when = (ms: number | null) => (ms ? new Date(ms).toLocaleString('es-DO', { dateStyle: 'short', timeStyle: 'short' }) : '');
const shortId = (id: string) => `Cliente ${id.slice(-6)}`;

/* ---------- first run: key, public keys, backup ---------- */

type KeyFile = 'missing' | 'ok' | 'unreadable';

async function setup(): Promise<void> {
  // L3-31: a locked Central shows only the lock until the PIN is given.
  const lock = await window.central.invoke<LockStatus>('lock:status');
  if (lock.ok && lock.data.locked) return showLocked();
  const status = await call<{ hasKeys: boolean; keyFile: KeyFile; backupDone: boolean; encryption: boolean }>('setup:status');
  if (!status) {
    redraw(root, el('div', { class: 'card' }, el('h1', { textContent: CENTRAL_NAME }), errorLine()));
    return;
  }
  if (!status.encryption) {
    redraw(root, el('div', { class: 'card' }, el('h1', { textContent: 'No se puede guardar la llave' }), el('p', { textContent: 'Este equipo no ofrece la protección del sistema para guardar la llave. Usa una cuenta de Windows con contraseña.' })));
    return;
  }
  if (!status.hasKeys) return renderWelcome(status.keyFile === 'unreadable');
  if (!status.backupDone) return renderBackup();
  const filter = await call<CoachFilter>('settings:coachFilter');
  if (isCoachFilter(filter)) coachFilter = filter;
  await renderMain();
}

/** Who attends a client or a plan, by name (a client without a plan: the default coach). */
const coachName = (v: unknown) => COACHES[coachIdOf(v)].name;
const coachMap = (list: readonly { client: string; coach?: string | null }[]) => new Map(list.map((x) => [x.client, coachIdOf(x.coach)] as [string, CoachId]));

/** «Ver clientes de: Todos / Marcos Feliz / Génesis Vargas» (the same filter for the chat list and «Planes por hacer»). */
function coachFilterPicker(): HTMLElement {
  const pick = el('select', { 'aria-label': 'Ver clientes de' } as Partial<HTMLSelectElement>);
  pick.append(el('option', { value: 'all', textContent: 'Todos los clientes' }));
  for (const id of COACH_IDS) pick.append(el('option', { value: id, textContent: `Clientes de ${COACHES[id].name}` }));
  pick.value = coachFilter;
  pick.onchange = async () => {
    if (!isCoachFilter(pick.value)) return;
    coachFilter = pick.value;
    await call('settings:coachFilter', coachFilter);
    void renderMain();
  };
  return el('label', { class: 'muted' }, 'Ver ', pick);
}

/** Shows a message on the form that is open, without drawing the screen again (which would lose it). */
function say(line: HTMLElement, text: string, tone: 'error' | 'muted'): void {
  line.className = tone;
  // L3-37: errors are alerts where they happen; everything else is said once on the status line.
  if (tone === 'error') line.setAttribute('role', 'alert');
  else {
    line.removeAttribute('role');
    announce(text);
  }
  line.textContent = text;
}

/**
 * First run, or a PC whose keys.bin cannot be opened. With an unreadable file there is no «Crear»: a new key would make
 * every message sealed for the old one unreadable for good, so only the copy can bring it back (audit F3).
 */
function renderWelcome(unreadable = false): void {
  const create = el('button', { textContent: 'Crear la llave de este programa' });
  const restore = el('button', { textContent: 'Ya tengo una copia de la llave', class: 'ghost' });
  const phrase = el('input', { type: 'password', placeholder: 'Frase de la copia', autocomplete: 'off' });
  phrase.setAttribute('aria-label', 'Frase de la copia de la llave');
  const line = errorLine();
  error = '';
  line.textContent = '';
  const busy = (on: boolean) => {
    create.disabled = on;
    restore.disabled = on;
    phrase.disabled = on;
  };
  create.onclick = async () => {
    busy(true);
    say(line, 'Creando la llave…', 'muted');
    const r = await call('setup:create');
    busy(false);
    if (r !== null) return void renderBackup();
    say(line, error || 'No se pudo crear la llave.', 'error');
  };
  restore.onclick = async () => {
    if (!phrase.value) return say(line, 'Escribe la frase de la copia.', 'error');
    busy(true);
    restore.textContent = 'Recuperando…';
    say(line, '', 'muted');
    const r = await call<{ restored: boolean }>('setup:restore', phrase.value);
    busy(false);
    restore.textContent = 'Ya tengo una copia de la llave';
    if (r?.restored) return void renderMain();
    if (r && !r.restored) return say(line, 'No elegiste ningún archivo. La llave no cambió.', 'muted');
    say(line, error || 'No se pudo recuperar la llave.', 'error');
  };
  redraw(root, 
    el('div', { class: 'card' },
      el('h1', { textContent: CENTRAL_NAME }),
      unreadable
        ? el('p', { class: 'error', role: 'alert', textContent: 'Esta PC ya tiene un archivo de llave, pero no se pudo abrir (otra cuenta de Windows o un archivo dañado). No se crea otra llave encima: recupérala desde tu copia. El archivo actual se guarda aparte, sin borrarlo.' })
        : el('p', { textContent: 'Este programa guarda la llave que abre los mensajes de tus clientes. Solo existe en esta PC: ni el servidor ni nadie más puede leerlos.' }),
      unreadable ? null : create,
      el('p', { class: 'muted', textContent: unreadable ? 'Abre la copia de la llave:' : 'Si ya la creaste en otra PC, abre su copia:' }),
      phrase,
      restore,
      line,
    ),
  );
}

async function renderBackup(): Promise<void> {
  const pub = await call<{ COACH_APP_PUBLIC_KEY: string; COACH_BOX_KEY: string; safetyCode: string }>('setup:publicKeys');
  const a = el('input', { type: 'password', placeholder: 'Frase de al menos 12 caracteres', autocomplete: 'new-password' });
  const b = el('input', { type: 'password', placeholder: 'Repite la frase', autocomplete: 'new-password' });
  a.setAttribute('aria-label', 'Frase de la copia (al menos 12 caracteres)');
  b.setAttribute('aria-label', 'Repite la frase de la copia');
  const save = el('button', { textContent: 'Guardar la copia de la llave' });
  const line = errorLine();
  save.onclick = async () => {
    if (a.value !== b.value) return say(line, 'Las dos frases no son iguales.', 'error');
    save.disabled = true;
    say(line, '', 'muted');
    const r = await call<{ saved: boolean }>('setup:backup', a.value);
    save.disabled = false;
    if (r?.saved) return void renderMain();
    if (r && !r.saved) return say(line, 'No se guardó la copia: no elegiste dónde.', 'muted');
    say(line, error || 'No se pudo guardar la copia.', 'error');
  };
  redraw(root, 
    el('div', { class: 'card' },
      el('h1', { textContent: 'Guarda una copia de la llave' }),
      el('p', { textContent: 'Si pierdes esta PC sin copia, nadie podrá recuperar los mensajes, ni siquiera Claude. Guarda la copia en un USB o en tu nube, y la frase en un lugar distinto.' }),
      a, b, save,
      el('h2', { textContent: 'Para el servidor (no son secretas)' }),
      el('p', { class: 'muted', textContent: 'Pásaselas a Claude para encender el chat:' }),
      el('div', { class: 'code', textContent: `COACH_APP_PUBLIC_KEY = ${pub?.COACH_APP_PUBLIC_KEY ?? ''}` }),
      el('div', { class: 'code', textContent: `COACH_BOX_KEY = ${pub?.COACH_BOX_KEY ?? ''}` }),
      el('p', { class: 'muted', textContent: `Código de seguridad: ${pub?.safetyCode ?? ''}` }),
      line,
    ),
  );
}

/* ---------- clients and chat ---------- */

async function renderMain(): Promise<void> {
  threads = (await call<Thread[]>('chat:threads')) ?? threads;
  // The selected client follows the fresh list: its key (and a key change) must never come from an old copy.
  if (current) current = threads.find((t) => t.client === current!.client) ?? current;
  const q = search.trim().toLowerCase();
  const mine = filterByCoach(threads, coachMap(threads), coachFilter);
  const shown = q ? mine.filter((t) => (t.name ?? shortId(t.client)).toLowerCase().includes(q) || t.tags.some((g) => g.includes(q))) : mine;
  const urgent = shown.filter((t) => t.attention).sort((a, b) => a.attention!.order - b.attention!.order);

  const find = el('input', { type: 'search', value: search, placeholder: 'Buscar por nombre o etiqueta', 'aria-label': 'Buscar cliente' } as Partial<HTMLInputElement>);
  // L3-37: the redraw keeps the focus and the caret in this box (a11y.ts).
  find.oninput = () => {
    search = find.value;
    void renderMain();
  };
  const side = el('aside', { class: 'side' },
    el('header', {}, el('h1', { textContent: 'Clientes' }), el('span', { class: 'muted', textContent: threads.length ? `${mine.length} con chat${coachFilter === 'all' ? '' : ` de ${threads.length}`}` : 'Todavía nadie te ha escrito.' }), coachFilterPicker(), find, todoButton(), challengeButton(), broadcastsButton(), repliesButton(), assistantButton(), backupButton(), lockButton()),
    urgent.length ? el('h2', { class: 'group', textContent: `Necesitan atención (${urgent.length})` }) : null,
    urgent.length ? clientList(urgent, true) : null,
    el('h2', { class: 'group', textContent: coachFilter === 'all' ? 'Todos' : `De ${COACHES[coachFilter].first}` }),
    clientList(shown, false),
  );
  const right =
    section === 'todo' ? await todoPane()
    : section === 'challenge' ? await challengePane()
    : section === 'replies' ? repliesPane()
    : section === 'assistant' ? await assistantPane(assistantUi)
    : section === 'backup' ? backupPane()
    : section === 'lock' ? await lockPane()
    : section === 'broadcasts' ? await broadcastsPane()
    : current ? await (view === 'plans' ? plansPane(current) : chatPane(current))
    : el('section', { class: 'empty' }, el('p', { textContent: error || 'Elige un cliente para ver su chat.' }));
  redraw(root, el('div', { class: 'layout' }, side, right));
}

function attentionText(a: Attention): string {
  if (a.reason === 'waiting') return a.days === 0 ? 'Te escribió hoy' : `Esperando respuesta · ${a.days} d`;
  // L3-28: a weekly check-in read but not marked «revisado», or one that did not arrive while the plan runs.
  if (a.reason === 'checkin_unreviewed') return a.days === 0 ? 'Revisión semanal recibida hoy, sin revisar' : `Revisión semanal sin revisar · ${a.days} d`;
  if (a.reason === 'checkin_missing') return `Falta su revisión semanal · ${a.days} d sin enviarla`;
  return `Sin noticias hace ${a.days} días`;
}

function clientList(list: Thread[], withReason: boolean): HTMLElement {
  const ul = el('ul', { role: 'list' });
  for (const t of list) {
    const label = el('span', { class: 'who' }, el('span', { textContent: t.name ?? shortId(t.client) }));
    if (t.keyChange) label.append(el('small', { class: 'error', textContent: 'Su llave cambió: revisa antes de escribirle' }));
    else if (withReason && t.attention) label.append(el('small', { class: t.attention.reason, textContent: attentionText(t.attention) }));
    else if (t.tags.length) label.append(el('small', { class: 'muted', textContent: t.tags.join(' · ') }));
    // With everyone in the list, who attends each one (only clients with a plan have a coach on the server).
    if (coachFilter === 'all' && t.coach) label.append(el('small', { class: 'muted', textContent: `Atiende ${coachName(t.coach)}` }));
    const item = el('li', { tabIndex: 0 }, label, t.unread ? el('span', { class: 'badge', textContent: String(t.unread) }) : null);
    item.setAttribute('aria-current', String(current?.client === t.client));
    item.onclick = item.onkeydown = (e: Event) => {
      if (e instanceof KeyboardEvent && e.key !== 'Enter') return;
      current = t;
      view = 'chat';
      section = 'clients';
      void renderMain();
    };
    ul.append(item);
  }
  return ul;
}

async function chatPane(t: Thread): Promise<HTMLElement> {
  // Open on the newest page (a long thread must not show only its oldest 100), then follow by cursor.
  const res = await call<{ messages: Msg[]; more: boolean; clientKey: string; keyChange: KeyChange | null }>('chat:messages', t.client, 0, { latest: true });
  const log = el('div', { class: 'log' });
  const first = res?.messages ?? [];
  let lastSeq = first.at(-1)?.seq ?? 0;
  let oldestSeq = first[0]?.seq ?? 0;
  for (const m of first) log.append(bubble(m));
  const older = el('button', { class: 'ghost', textContent: 'Ver mensajes anteriores' });
  older.onclick = async () => {
    older.disabled = true;
    const page = await call<{ messages: Msg[]; more: boolean }>('chat:messages', t.client, 0, { before: oldestSeq });
    older.disabled = false;
    if (!page) return;
    const keep = log.scrollHeight - log.scrollTop;
    const marker = older.nextSibling;
    for (const m of page.messages) log.insertBefore(bubble(m), marker);
    if (page.messages[0]) oldestSeq = page.messages[0].seq;
    if (!page.more) older.remove();
    log.scrollTop = log.scrollHeight - keep;
  };
  if (res?.more) log.prepend(older);
  const poll = window.setInterval(async () => {
    if (!log.isConnected) return window.clearInterval(poll);
    const next = await call<{ messages: Msg[] }>('chat:messages', t.client, lastSeq);
    if (!next || next.messages.length === 0 || !log.isConnected) return;
    const atBottom = log.scrollHeight - log.scrollTop - log.clientHeight < 80;
    for (const m of next.messages) if (m.seq > lastSeq) { log.append(bubble(m)); lastSeq = m.seq; }
    if (atBottom) log.scrollTop = log.scrollHeight;
  }, 15_000);

  const name = el('input', { value: t.name ?? '', placeholder: 'Nombre para reconocerlo', 'aria-label': 'Nombre del cliente' } as Partial<HTMLInputElement>);
  name.onchange = async () => {
    await call('clients:name', t.client, name.value);
    void renderMain();
  };
  const text = el('textarea', { rows: 3, placeholder: 'Escribe tu respuesta…', maxLength: 4000 });
  text.setAttribute('aria-label', 'Tu respuesta al cliente');
  const send = el('button', { textContent: 'Enviar' });
  const change = t.keyChange ?? res?.keyChange ?? null;
  if (change) send.disabled = true;
  send.onclick = async () => {
    if (change || !text.value.trim()) return;
    send.disabled = true;
    if ((await call('chat:sendText', t.client, t.clientKey, text.value)) !== null) text.value = '';
    void renderMain();
  };
  const whatsapp = el('button', { class: 'ghost', textContent: 'Sigamos por WhatsApp' });
  whatsapp.onclick = async () => {
    text.value = (await call<string>('chat:whatsappText')) ?? '';
    text.focus();
  };
  const record = recorder(t);
  const quick = await savedReplyPicker(t, text);

  setTimeout(() => (log.scrollTop = log.scrollHeight));
  return el('section', { class: 'chat with-notes' },
    el('header', {}, el('h2', { textContent: t.name ?? shortId(t.client) }), t.coach ? el('span', { class: 'muted', textContent: `Atiende: ${coachName(t.coach)}` }) : null, name, plansButton()),
    keyWizard(t, change),
    el('p', { class: 'muted e2e-note', textContent: 'Cifrado de extremo a extremo: solo los coaches (Marcos Feliz y Génesis Vargas) y tu cliente leen estos mensajes y PDF; el servidor guarda texto cifrado.' }),
    el('div', { class: 'split' }, log, notesPanel(t)),
    el('div', { class: 'compose' }, text, send, el('div', { class: 'row' }, quick, record, pdfButton(t), whatsapp, errorLine()), assistBar(assistantUi, t.client, text)),
  );
}

type ResendResult = { already: boolean; resent: { title: string; version: number | null; pdf: boolean }[]; skipped: { title: string; reason: string }[]; failed: { title: string; error: string }[] };
/** L3-32: where each client's key check is (kept across redraws: the chat redraws every 30 s). */
type KeyWizard = { step: 1 | 2 | 3 | 4; typed: string; mismatch: boolean; otherWay: boolean; result: ResendResult | null; offeredCode: string };
const keyWizards = new Map<string, KeyWizard>();

/** Copies a text without the clipboard permission (the window is only allowed the microphone): select and copy. */
function copyText(area: HTMLTextAreaElement): boolean {
  area.focus();
  area.select();
  try {
    return document.execCommand('copy');
  } catch {
    return false;
  }
}

/**
 * L3-32: the client's chat key is not the one this PC first saw. Nothing is sent to it (the main process refuses too) and its
 * new messages are not opened, until the coach checks the new safety code with the client. Four steps: ask the client for
 * the code the app shows in «Código de seguridad del chat» (by WhatsApp, a text ready to copy); compare it with the new code
 * here; accept the key only if they match; and send the client's plans again, sealed for the new key (L1-17).
 */
function keyWizard(t: Thread, change: KeyChange | null): HTMLElement | null {
  let w = keyWizards.get(t.client);
  if (change && (!w || w.offeredCode !== change.offeredCode)) {
    // A new change (or the key changed again mid-check): start over, nothing typed is kept for another code.
    w = { step: 1, typed: '', mismatch: false, otherWay: false, result: null, offeredCode: change.offeredCode };
    keyWizards.set(t.client, w);
  }
  // Accepted meanwhile (another window, an earlier step): only the last step, sending the plans again, is still to do.
  if (w && !change && w.step < 4) w.step = 4;
  if (!w) return null;
  const wiz = w;
  const line = el('p', { class: 'muted', textContent: '' });
  const go = (step: KeyWizard['step']) => {
    wiz.step = step;
    void renderMain();
  };
  const titles = ['Pídele su código', 'Compara los códigos', 'Acepta la llave nueva', 'Reenvía sus planes'];
  const box = el('div', { class: 'card key-warning', role: 'region', 'aria-label': 'Comprobar la llave nueva' } as Partial<HTMLDivElement>,
    el('h3', { textContent: wiz.step < 4 ? 'La llave de chat de este cliente cambió' : 'Llave nueva aceptada' }),
    el('p', { class: 'muted', textContent: `Paso ${wiz.step} de 4: ${titles[wiz.step - 1]}` }),
  );

  if (wiz.step === 1) {
    const area = el('textarea', { rows: 4, readOnly: true, value: keyCheckRequest() });
    area.setAttribute('aria-label', 'Texto para pedirle el código por WhatsApp');
    const copy = el('button', { class: 'ghost', textContent: 'Copiar el texto' });
    copy.onclick = () => {
      const ok = copyText(area);
      say(line, ok ? 'Texto copiado. Pégalo en WhatsApp.' : 'No se pudo copiar: selecciona el texto y cópialo con Ctrl+C.', ok ? 'muted' : 'error');
    };
    const next = el('button', { textContent: 'Ya se lo pedí: siguiente' });
    next.onclick = () => go(2);
    box.append(
      el('p', { textContent: 'No se le envía nada (mensajes, audios, PDF ni planes) y sus mensajes nuevos no se abren hasta que lo compruebes. Suele ser un teléfono nuevo o la app reinstalada, pero también podría ser alguien que se hace pasar por tu cliente.' }),
      el('p', { textContent: 'Escríbele por WhatsApp (no por este chat, que es lo que estás comprobando) y pídele el código que su app muestra en «Código de seguridad del chat». Este texto está listo para copiar:' }),
      area,
      el('div', { class: 'row' }, copy, next),
    );
  } else if (wiz.step === 2) {
    const input = el('input', { value: wiz.typed, placeholder: '0000 0000 0000 0000 0000 0000', autocomplete: 'off', inputMode: 'numeric' } as Partial<HTMLInputElement>);
    input.setAttribute('aria-label', 'Código que te envió tu cliente');
    input.oninput = () => {
      wiz.typed = input.value;
      wiz.mismatch = false;
    };
    const compare = el('button', { textContent: 'Comparar' });
    compare.onclick = () => {
      if (!safetyCodeDigits(wiz.typed)) return say(line, 'Escribe o pega los 24 números que te envió tu cliente.', 'error');
      if (sameSafetyCode(wiz.typed, wiz.offeredCode)) {
        wiz.mismatch = false;
        wiz.otherWay = false;
        return go(3);
      }
      wiz.mismatch = true;
      void renderMain();
    };
    const otherWay = el('button', { class: 'ghost', textContent: 'Lo comprobé de otra forma (en persona o por llamada)' });
    otherWay.onclick = () => {
      if (!window.confirm(`¿Tu cliente te leyó en persona o por llamada este mismo código?\n\n${wiz.offeredCode}\n\nAcepta solo si lo comprobaste tú.`)) return;
      wiz.otherWay = true;
      go(3);
    };
    const back = el('button', { class: 'ghost', textContent: '← Volver' });
    back.onclick = () => go(1);
    box.append(
      el('p', { textContent: 'Escribe o pega el código que te envió tu cliente. La Central lo compara con el código nuevo que llegó para su llave:' }),
      el('p', { class: 'code', textContent: `Código nuevo: ${wiz.offeredCode}` }),
      input,
      ...(wiz.mismatch
        ? [el('p', { class: 'error', role: 'alert', textContent: 'Los códigos no coinciden. No aceptes la llave ni le envíes nada. Revisa que copió bien los 24 números; si sigue sin coincidir, llámalo o escríbele por WhatsApp para revisarlo juntos: alguien podría estar haciéndose pasar por tu cliente.' })]
        : []),
      el('div', { class: 'row' }, compare, back, otherWay),
      ...(change ? [el('small', { class: 'muted', textContent: `Código que conocías (la llave anterior): ${change.knownCode}` })] : []),
    );
  } else if (wiz.step === 3) {
    const accept = el('button', { textContent: 'Aceptar la llave nueva' });
    accept.onclick = async () => {
      if (!window.confirm(`¿Aceptar la llave nueva de este cliente (código ${wiz.offeredCode})? Desde ahora lo que le envíes se cifra para ella.`)) return;
      accept.disabled = true;
      const r = await call<{ accepted: boolean }>('clients:acceptKey', t.client, wiz.offeredCode);
      accept.disabled = false;
      // If the key changed again meanwhile, the main process refuses it and the next redraw starts over with the new code.
      if (!r) return say(line, error || 'No se pudo aceptar la llave.', 'error');
      t.keyChange = null;
      announce('Llave nueva aceptada.');
      go(4);
    };
    const back = el('button', { class: 'ghost', textContent: '← Volver' });
    back.onclick = () => go(2);
    box.append(
      el('p', { textContent: wiz.otherWay ? 'Dijiste que comprobaste el código en persona o por llamada.' : 'Los códigos coinciden: es la llave del teléfono de tu cliente.' }),
      el('p', { class: 'code', textContent: `Código nuevo: ${wiz.offeredCode}` }),
      el('div', { class: 'row' }, accept, back),
    );
  } else {
    const r = wiz.result;
    const resend = el('button', { textContent: r ? 'Volver a reenviar' : 'Reenviar sus planes' });
    resend.onclick = async () => {
      if (r && !window.confirm('¿Reenviar otra vez? Cada plan entregado sale como una versión nueva más y tu cliente recibe otro aviso.')) return;
      resend.disabled = true;
      say(line, 'Reenviando sus planes…', 'muted');
      const res = await call<ResendResult>('clients:resendPlans', t.client, r !== null);
      resend.disabled = false;
      if (!res) return say(line, error || 'No se pudieron reenviar sus planes.', 'error');
      if (res.already && !window.confirm('Sus planes ya se reenviaron para esta llave. ¿Reenviarlos otra vez? Cada plan entregado sale como una versión nueva más.')) return say(line, 'No se reenvió nada: ya estaban reenviados para esta llave.', 'muted');
      wiz.result = res.already ? ((await call<ResendResult>('clients:resendPlans', t.client, true)) ?? null) : res;
      if (!wiz.result) return say(line, error || 'No se pudieron reenviar sus planes.', 'error');
      announce(`${wiz.result.resent.length} ${wiz.result.resent.length === 1 ? 'plan reenviado' : 'planes reenviados'}.`);
      void renderMain();
    };
    const done = el('button', { class: 'ghost', textContent: r ? 'Terminar' : 'Ahora no' });
    done.onclick = () => {
      if (!r && !window.confirm('¿Cerrar sin reenviar? Puede que su teléfono nuevo no abra el plan ni el PDF que le enviaste antes. Podrás reenviarlo después con «Nueva versión» en «Planes por hacer».')) return;
      keyWizards.delete(t.client);
      void renderMain();
    };
    box.append(el('p', { textContent: 'Lo que le enviaste antes (su plan y el PDF) se cifró para la llave anterior, y es posible que su teléfono nuevo no pueda abrirlo. Reenvíalo cifrado para la llave nueva: cada plan entregado sale como una versión nueva con la nota «Reenviado para la llave nueva de tu chat. El plan no cambió.», con su PDF hecho otra vez, y tu cliente recibe un aviso sin contenido. Un plan que aún preparas no hace falta: al entregarlo ya se cifra para la llave nueva.' }));
    if (r) {
      const list = el('ul', { 'aria-label': 'Resultado del reenvío' } as Partial<HTMLUListElement>);
      for (const x of r.resent) list.append(el('li', { textContent: `Reenviado: ${x.title}${x.version !== null ? ` (versión ${x.version}${x.pdf ? ', con su PDF' : ', sin PDF'})` : ''}` }));
      for (const x of r.skipped) list.append(el('li', { textContent: `No hacía falta: ${x.title} (${x.reason})` }));
      for (const x of r.failed) list.append(el('li', { class: 'error', textContent: `No se pudo reenviar: ${x.title}. ${x.error}` }));
      if (!r.resent.length && !r.skipped.length && !r.failed.length) list.append(el('li', { textContent: 'Este cliente no tiene planes que reenviar.' }));
      box.append(list);
      if (r.failed.length) box.append(el('p', { class: 'error', role: 'alert', textContent: 'Algunos planes no se reenviaron. Vuelve a intentarlo, o entrégalos con «Nueva versión» en «Planes por hacer».' }));
    }
    box.append(
      el('p', { class: 'muted', textContent: 'Los PDF que le enviaste por el chat («Enviar PDF») antes del cambio no se reenvían solos: si los necesita, vuelve a enviarlos desde el chat.' }),
      el('div', { class: 'row' }, resend, done),
    );
  }
  box.append(line);
  return box;
}

/** «0.0 MB» for a small PDF read as empty (PC test, 30 Nov): under 1 MB it shows KB. */
function fileSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function bubble(m: Msg): HTMLElement {
  const box = el('div', { class: `msg ${m.sender}` });
  if (!m.ok) box.append(el('em', { textContent: 'No se pudo leer este mensaje.' }));
  else if (m.text !== undefined) {
    const checkIn = m.sender === 'client' ? parseCheckIn(m.text) : null;
    if (checkIn) {
      box.append(checkInCard(checkIn, current?.client ?? null));
      const review = checkInReview(m.seq);
      if (review) box.append(review);
    }
    else box.append(checkInDisplayText(m.text));
  }
  else if (m.audio) {
    const bin = atob(m.audio.base64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const player = el('audio', { controls: true, src: URL.createObjectURL(new Blob([bytes], { type: m.audio.type })) });
    box.append(player, ` ${Math.round(m.audio.seconds)} s`);
    if (m.audio.summary) box.append(el('p', { class: 'audio-summary', textContent: `Resumen escrito: ${m.audio.summary}` }));
  }
  else if (m.pdf) box.append(el('span', { textContent: `📄 ${m.pdf.name} · ${fileSize(m.pdf.size)}` }));
  box.append(el('small', { textContent: `${m.sender === 'coach' ? 'Tú' : 'Cliente'} · ${when(m.createdAt)}` }));
  return box;
}

/** Private notes and tags: only on this PC, never sent to the client or the server. */
function notesPanel(t: Thread): HTMLElement {
  const note = el('textarea', { rows: 8, value: t.note, placeholder: 'Objetivo, lesiones que te contó, lo que le funciona…', maxLength: 4000 });
  note.setAttribute('aria-label', 'Notas privadas');
  const tags = el('input', { value: t.tags.join(', '), placeholder: 'perder grasa, rodilla, pausa', maxLength: 250 });
  tags.setAttribute('aria-label', 'Etiquetas');
  const status = el('small', { class: 'muted', textContent: 'Solo en esta PC. El cliente no las ve.' });
  const save = async () => {
    const r = await call<{ note: string; tags: string[] }>('clients:care', t.client, note.value, tags.value);
    if (r) {
      t.note = r.note;
      t.tags = r.tags;
      tags.value = r.tags.join(', ');
      status.textContent = 'Guardado. Solo en esta PC.';
    } else status.textContent = error;
  };
  note.onchange = tags.onchange = () => void save();
  return el('aside', { class: 'notes' },
    el('h2', { textContent: 'Notas privadas' }), note,
    el('label', {}, 'Etiquetas (separadas por comas)', tags),
    el('small', { class: 'muted', textContent: 'Con la etiqueta «pausa» deja de salir en «Sin noticias».' }),
    status,
  );
}

/** A menu with Marcos's saved replies; picking one puts it in the box to review before sending. */
async function savedReplyPicker(t: Thread, box: HTMLTextAreaElement): Promise<HTMLElement> {
  replies = (await call<string[]>('replies:list')) ?? replies;
  const pick = el('select', {});
  pick.setAttribute('aria-label', 'Respuestas guardadas');
  pick.append(el('option', { value: '', textContent: '💬 Respuestas guardadas…' }));
  replies.forEach((r, i) => pick.append(el('option', { value: String(i), textContent: r.length > 60 ? `${r.slice(0, 60)}…` : r })));
  pick.onchange = () => {
    const r = replies[Number(pick.value)];
    if (r !== undefined) {
      const filled = fillReply(r, t.name);
      box.value = box.value.trim() ? `${box.value.trim()}\n${filled}` : filled;
      box.focus();
    }
    pick.value = '';
  };
  return pick;
}

const assistantUi: Ui = {
  el,
  call,
  error: () => error,
  open: (client) => {
    current = threads.find((t) => t.client === client) ?? current;
    view = 'chat';
    section = 'clients';
    void renderMain();
  },
};

function assistantButton(): HTMLElement {
  const b = el('button', { class: 'ghost', textContent: '✨ Asistente y hoy' });
  b.onclick = () => {
    section = 'assistant';
    current = null;
    void renderMain();
  };
  return b;
}

/* ---------- the lock (L3-31) ---------- */

type LockStatus = { locked: boolean; minutes: number; hasPin: boolean; waitMs: number; options: number[] };
let isLocked = false;

/**
 * The main process locked the Central: everything this window kept in memory about clients (the open chat, forms,
 * photos, drafts being typed) is dropped, and only the lock is shown. Pending drafts were saved already: the lock
 * comes after minutes without typing, and «Bloquear ahora» saves them first.
 */
function showLocked(): void {
  isLocked = true;
  current = null;
  threads = [];
  todoOpen = null;
  todoDrafts.clear();
  draftsState = 'unread';
  todoForms.clear();
  todoHistory.clear();
  checkInPhotos.clear();
  challenge = null;
  section = 'clients';
  const pin = el('input', { type: 'password', placeholder: 'PIN', autocomplete: 'off' });
  pin.setAttribute('aria-label', 'PIN para desbloquear la Central');
  const open = el('button', { textContent: 'Desbloquear' });
  const line = el('p', { class: 'muted' });
  const unlock = async () => {
    open.disabled = true;
    const r = await window.central.invoke<LockStatus>('lock:unlock', pin.value);
    open.disabled = false;
    pin.value = '';
    if (!r.ok) return say(line, r.error, 'error');
    isLocked = false;
    error = '';
    announce('Central desbloqueada.');
    void setup();
  };
  open.onclick = () => void unlock();
  pin.onkeydown = (e) => {
    if (e.key === 'Enter') void unlock();
  };
  const phrase = el('input', { type: 'password', placeholder: 'Frase de la copia de la llave', autocomplete: 'off' });
  phrase.setAttribute('aria-label', 'Frase de la copia de la llave, si olvidaste el PIN');
  const recover = el('button', { class: 'ghost', textContent: 'Olvidé el PIN: usar la copia de la llave' });
  recover.onclick = async () => {
    if (!phrase.value) return say(line, 'Escribe la frase de la copia de la llave y elige el archivo.', 'error');
    recover.disabled = true;
    const r = await window.central.invoke<{ recovered: boolean }>('lock:recover', phrase.value);
    recover.disabled = false;
    phrase.value = '';
    if (!r.ok) return say(line, r.error, 'error');
    if (!r.data.recovered) return say(line, 'No elegiste ningún archivo.', 'muted');
    isLocked = false;
    error = '';
    announce('Central desbloqueada. El bloqueo quedó apagado: pon un PIN nuevo en «Bloqueo».');
    void setup();
  };
  redraw(root,
    el('div', { class: 'card' },
      el('h1', { textContent: CENTRAL_NAME }),
      el('p', { textContent: '🔒 La Central está bloqueada porque no se usó durante un rato. Escribe el PIN para seguir.' }),
      pin, open, line,
      el('details', {}, el('summary', { textContent: '¿Olvidaste el PIN?' }),
        el('p', { class: 'muted', textContent: 'Con la copia de la llave de esta PC y su frase se abre la Central y se quita el PIN. Después pon uno nuevo en «Bloqueo».' }),
        phrase, recover),
    ),
  );
  pin.focus();
}

window.central.onLocked?.(() => {
  if (!isLocked) showLocked();
});

/** Use of the window (keys, mouse, wheel) tells the main process, at most every 20 s: the chat's polling does not count. */
let lastReported = 0;
for (const kind of ['keydown', 'mousedown', 'mousemove', 'wheel', 'touchstart'] as const) {
  window.addEventListener(kind, () => {
    if (isLocked || Date.now() - lastReported < 20_000) return;
    lastReported = Date.now();
    void window.central.invoke('lock:activity');
  }, { passive: true });
}

function lockButton(): HTMLElement {
  const b = el('button', { class: 'ghost', textContent: '🔒 Bloqueo' });
  b.onclick = () => {
    section = 'lock';
    current = null;
    void renderMain();
  };
  return b;
}

/** What the last save of «Bloqueo» said, kept across the redraw that follows it. */
let lockNotice = '';

/** «Bloqueo»: the time without use before the Central locks (or off), and its PIN. */
async function lockPane(): Promise<HTMLElement> {
  const st = await call<LockStatus>('lock:status');
  const minutes = el('select', {}) as HTMLSelectElement;
  minutes.setAttribute('aria-label', 'Bloquear después de');
  for (const m of st?.options ?? [0, 5, 10, 15, 30, 60]) minutes.append(el('option', { value: String(m), textContent: m === 0 ? 'Nunca (bloqueo apagado)' : `${m} minutos sin usarla` }));
  minutes.value = String(st?.minutes || 10);
  if (st && st.hasPin && st.minutes === 0) minutes.value = '0';
  const currentPin = el('input', { type: 'password', placeholder: 'PIN actual', autocomplete: 'off' });
  currentPin.setAttribute('aria-label', 'PIN actual');
  const a = el('input', { type: 'password', placeholder: st?.hasPin ? 'PIN nuevo (vacío: el mismo)' : 'PIN nuevo (de 4 a 32 caracteres)', autocomplete: 'new-password' });
  a.setAttribute('aria-label', 'PIN nuevo');
  const b = el('input', { type: 'password', placeholder: 'Repite el PIN nuevo', autocomplete: 'new-password' });
  b.setAttribute('aria-label', 'Repite el PIN nuevo');
  const line = el('p', { class: 'muted', textContent: lockNotice });
  lockNotice = '';
  const save = el('button', { textContent: 'Guardar' });
  save.onclick = async () => {
    if (a.value !== b.value) return say(line, 'Los dos PIN nuevos no son iguales.', 'error');
    const r = await call<LockStatus>('lock:set', Number(minutes.value), a.value || null, currentPin.value);
    currentPin.value = a.value = b.value = '';
    if (!r) return say(line, error, 'error');
    // Drawn again, so «Bloquear ahora» and the «PIN actual» field follow the new settings.
    lockNotice = r.minutes ? `Bloqueo encendido: se bloquea tras ${r.minutes} minutos sin usarla.` : 'Bloqueo apagado.';
    announce(lockNotice);
    void renderMain();
  };
  const now = el('button', { class: 'ghost', textContent: 'Bloquear ahora', disabled: !st?.hasPin || !st.minutes });
  now.onclick = async () => {
    for (const id of [...draftTimers.keys()]) await saveDraftNow(id);
    if (!(await call<LockStatus>('lock:now'))) say(line, error, 'error');
  };
  const back = el('button', { class: 'ghost', textContent: '← Clientes' });
  back.onclick = () => {
    section = 'clients';
    void renderMain();
  };
  return el('section', { class: 'chat' },
    el('header', {}, el('h2', { textContent: 'Bloqueo de la Central' }), back),
    el('div', { class: 'log' },
      el('p', { textContent: 'La Central se bloquea sola tras un rato sin usarla, al bloquear Windows o al suspender la PC. Se abre con un PIN que solo sirve en esta PC.' }),
      el('p', { class: 'muted', textContent: 'El PIN no cifra nada: la llave sigue protegida por Windows, como siempre. Si lo olvidas, se abre con la copia de la llave y su frase.' }),
      el('label', {}, 'Bloquear después de ', minutes),
      st?.hasPin ? currentPin : null,
      a, b,
      el('div', { class: 'row' }, save, now),
      line,
    ),
    el('div'),
  );
}

/* ---------- coach messages for everyone (L3-30: what the web panel /panel did) ---------- */

type Broadcast = { id: string; textEs: string; textEn: string | null; audience: 'all' | 'coach'; createdAt: string; expiresAt: string; push: boolean; pushSent: number; pushFailed: number; status: 'active' | 'expired' | 'deleted' };
const BROADCAST_MAX = 280;
const BROADCAST_STATUS: Record<Broadcast['status'], string> = { active: 'Se muestra', expired: 'Terminó', deleted: 'Borrado' };
const BROADCAST_AUDIENCE: Record<Broadcast['audience'], string> = { all: 'Para todos', coach: 'Solo quien conserva el Coach antiguo' };

function broadcastsButton(): HTMLElement {
  const b = el('button', { class: 'ghost', textContent: '📣 Mensajes para todos' });
  b.onclick = () => {
    section = 'broadcasts';
    current = null;
    void renderMain();
  };
  return b;
}

/**
 * L3-30: the short message the app shows at the top for 1, 3 or 7 days (and, if chosen, as a notification), the same
 * as the web panel /panel, through signed requests. The server keeps it off until COACH_MESSAGES_ENABLED is switched
 * on; /panel stays, behind that same switch, until this screen is checked on the PC.
 */
async function broadcastsPane(): Promise<HTMLElement> {
  const res = await call<{ messages: Broadcast[] }>('broadcasts:list');
  const offNote = res ? null : el('p', { class: 'error', role: 'alert', textContent: error });
  const es = el('textarea', { rows: 3, maxLength: BROADCAST_MAX, placeholder: 'Mensaje en español (obligatorio)' });
  es.setAttribute('aria-label', `Mensaje en español, hasta ${BROADCAST_MAX} caracteres`);
  const en = el('textarea', { rows: 2, maxLength: BROADCAST_MAX, placeholder: 'Message in English (optional)' });
  en.setAttribute('aria-label', `Mensaje en inglés (opcional), hasta ${BROADCAST_MAX} caracteres`);
  const count = el('small', { class: 'muted' });
  const warn = el('p', { class: 'error' });
  const refresh = () => {
    count.textContent = `${[...es.value.trim()].length}/${BROADCAST_MAX}`;
    warn.textContent = brandWarnings(`${es.value} ${en.value}`).join(' ');
  };
  es.oninput = en.oninput = refresh;
  refresh();
  const audience = el('select', {}) as HTMLSelectElement;
  audience.setAttribute('aria-label', 'Para quién es el mensaje');
  audience.append(el('option', { value: 'all', textContent: 'Todos los que usan la app' }), el('option', { value: 'coach', textContent: 'Solo quien conserva el Coach antiguo (ya no se vende)' }));
  const days = el('select', {}) as HTMLSelectElement;
  days.setAttribute('aria-label', 'Cuántos días se muestra');
  for (const d of [1, 3, 7]) days.append(el('option', { value: String(d), textContent: d === 1 ? '1 día' : `${d} días` }));
  const push = el('input', { type: 'checkbox' });
  const line = el('p', { class: 'muted' });
  const publish = el('button', { textContent: 'Publicar mensaje' });
  publish.onclick = async () => {
    if (!es.value.trim()) return say(line, 'Escribe el mensaje en español.', 'error');
    if (warn.textContent && !confirm(`${warn.textContent}\n\n¿Publicar igualmente?`)) return;
    const who = audience.value === 'coach' ? 'quien conserva el Coach antiguo' : 'todos los que usan la app';
    if (!confirm(`¿Publicar el mensaje para ${who} durante ${days.value === '1' ? '1 día' : `${days.value} días`}${push.checked ? ', con notificación' : ''}?`)) return;
    publish.disabled = true;
    const r = await call<{ message: Broadcast }>('broadcasts:create', { textEs: es.value, textEn: en.value, audience: audience.value, days: Number(days.value), push: push.checked });
    publish.disabled = false;
    if (!r) return say(line, error, 'error');
    announce('Mensaje publicado.');
    void renderMain();
  };
  const each = await sendToEachSection();
  const list = el('div', {});
  for (const m of res?.messages ?? []) {
    const del = m.status === 'active' ? el('button', { class: 'ghost', textContent: 'Borrar' }) : null;
    if (del) {
      del.setAttribute('aria-label', `Borrar el mensaje «${m.textEs.slice(0, 40)}»`);
      del.onclick = async () => {
        if (!confirm('¿Borrar este mensaje? La app deja de mostrarlo enseguida.')) return;
        del.disabled = true;
        if (!(await call('broadcasts:delete', m.id))) return say(line, error, 'error');
        announce('Mensaje borrado.');
        void renderMain();
      };
    }
    const pushLine = m.push ? ` · notificación: ${m.pushSent} enviadas${m.pushFailed ? `, ${m.pushFailed} fallidas` : ''}` : '';
    list.append(el('div', { class: 'msg wide' },
      el('strong', { textContent: `${BROADCAST_STATUS[m.status]} · ${BROADCAST_AUDIENCE[m.audience]}` }),
      el('p', { textContent: m.textEs }),
      m.textEn ? el('p', { class: 'muted', textContent: m.textEn }) : null,
      el('small', { class: 'muted', textContent: `Publicado ${when(Date.parse(m.createdAt))} · hasta ${when(Date.parse(m.expiresAt))}${pushLine}` }),
      del,
    ));
  }
  if (res && !res.messages.length) list.append(el('p', { class: 'muted', textContent: 'Todavía no hay mensajes.' }));
  const back = el('button', { class: 'ghost', textContent: '← Clientes' });
  back.onclick = () => {
    section = 'clients';
    void renderMain();
  };
  return el('section', { class: 'chat' },
    el('header', {}, el('h2', { textContent: 'Mensajes para todos' }), el('span', { class: 'muted', textContent: 'Lo que hacía el panel web: un mensaje corto arriba en la app.' }), back),
    el('div', { class: 'log' },
      offNote,
      el('label', {}, 'Español ', count), es,
      el('label', {}, 'Inglés (opcional)'), en,
      warn,
      el('div', { class: 'row' }, el('label', {}, 'Para ', audience), el('label', {}, 'Se muestra ', days), el('label', {}, push, ' Enviar también una notificación')),
      el('div', { class: 'row' }, publish),
      line,
      each,
      el('h2', { textContent: 'Últimos mensajes' }),
      list,
    ),
    el('div'),
  );
}

/* ---------- un mensaje a cada cliente, en su chat (se SUMA al aviso corto de arriba; reglas en broadcastSend.ts) ---------- */

type EachPlan = {
  summary: string;
  blocked: { reason: string; message: string } | null;
  counts: { recipients: number; skipped: number };
  names: string[];
  skipped: { name: string; why: string }[];
};
type EachRun = { status: 'running' | 'done' | 'paused_hours' | 'stopped'; active: boolean; text: string; sent: number; keyChanged: number; failed: number; pending: number; report: string };

/**
 * El mismo texto sellado para cada cliente con plan vigente, en su hilo. Dos pasos: «Revisar a quién se enviará» (no envía
 * nada) y, tras ver la lista, «Enviar ahora». Nunca automático. Desactivado fuera de 8:00 a. m. a 8:00 p. m. (Santo Domingo)
 * y con el chat apagado.
 */
async function sendToEachSection(): Promise<HTMLElement> {
  const status = await call<{ run: EachRun | null }>('bsend:status');
  const run = status?.run ?? null;
  const open = sendWindow(Date.now());
  // The chat switch is read from the server: planning with no text only looks (nothing is sent).
  const probe = open.open && !run?.active ? await call<EachPlan>('bsend:plan', '', false) : null;
  const chatOff = probe?.blocked?.reason === 'chat_off';
  const text = el('textarea', { rows: 3, maxLength: BROADCAST_SEND_MAX, placeholder: 'Mensaje para el chat de cada cliente' });
  text.setAttribute('aria-label', `Mensaje para el chat de cada cliente, hasta ${BROADCAST_SEND_MAX} caracteres`);
  const count = el('small', { class: 'muted' });
  const warn = el('p', { class: 'error' });
  const preview = el('div', {});
  const line = el('p', { class: 'muted' });
  const review = el('button', { textContent: 'Revisar a quién se enviará' });
  const reason = chatOff ? 'El chat está apagado; no se puede enviar.' : !open.open ? (open.message ?? OUTSIDE_HOURS_MESSAGE) : run?.active ? 'Hay un envío en marcha.' : '';
  if (reason) {
    review.disabled = true;
    review.setAttribute('aria-describedby', 'each-reason');
  }
  const why = el('p', { class: 'muted', id: 'each-reason', textContent: reason });
  const refresh = () => {
    count.textContent = `${[...text.value.trim()].length}/${BROADCAST_SEND_MAX}`;
    warn.textContent = brandWarnings(text.value).join(' ');
    preview.replaceChildren();
  };
  text.oninput = refresh;
  refresh();
  review.onclick = async () => {
    if (!text.value.trim()) return say(line, 'Escribe el mensaje.', 'error');
    review.disabled = true;
    const plan = await call<EachPlan>('bsend:plan', text.value, false);
    review.disabled = false;
    if (!plan) return say(line, error, 'error');
    showPlan(plan, false);
  };
  const showPlan = (plan: EachPlan, resumed: boolean) => {
    preview.replaceChildren();
    preview.append(el('p', { textContent: plan.summary }));
    if (plan.blocked) {
      preview.append(el('p', { class: 'error', role: 'alert', textContent: plan.blocked.message }));
      return;
    }
    preview.append(
      el('details', {}, el('summary', { textContent: `Quiénes lo reciben (${plan.names.length})` }), el('p', { textContent: plan.names.join(', ') })),
    );
    if (plan.skipped.length) preview.append(el('details', {}, el('summary', { textContent: `Omitidos (${plan.skipped.length})` }), el('p', { textContent: plan.skipped.map((s) => `${s.name}: ${s.why}`).join('; ') })));
    preview.append(el('p', { class: 'muted', textContent: 'Cada cliente lo verá en su chat como un mensaje tuyo. No se envía hasta que pulses «Enviar ahora».' }));
    const go = el('button', { textContent: 'Enviar ahora' });
    go.onclick = async () => {
      if (warn.textContent && !confirm(`${warn.textContent}\n\n¿Enviar igualmente?`)) return;
      go.disabled = true;
      const r = await call<EachRun>('bsend:start');
      if (!r) {
        go.disabled = false;
        return say(line, error, 'error');
      }
      announce('Envío en marcha.');
      void renderMain();
    };
    preview.append(go);
    if (resumed) announce('Revisa la lista y pulsa «Enviar ahora» para continuar.');
  };
  const report = el('div', {});
  if (run) {
    const names: Record<EachRun['status'], string> = { running: run.active ? 'Enviando…' : 'Interrumpido', done: 'Terminado', paused_hours: 'En pausa: fuera del horario', stopped: 'Detenido' };
    report.append(el('p', { textContent: `${names[run.status]}. ${run.report}` }), el('p', { class: 'muted', textContent: `Mensaje: «${run.text}»` }));
    if (run.active) {
      const stop = el('button', { class: 'ghost', textContent: 'Detener el envío' });
      stop.onclick = async () => {
        stop.disabled = true;
        await call('bsend:stop');
        announce('Se detendrá al terminar la tanda en curso.');
      };
      report.append(stop);
      window.setTimeout(() => {
        if (section === 'broadcasts' && report.isConnected) void renderMain();
      }, 5000);
    } else {
      if (run.failed > 0) {
        const retry = el('button', { textContent: `Reintentar solo los fallidos (${run.failed})` });
        retry.disabled = !open.open;
        retry.onclick = async () => {
          retry.disabled = true;
          if ((await call('bsend:retry')) === null) say(line, error, 'error');
          void renderMain();
        };
        report.append(retry);
      }
      if (run.pending > 0 && run.status !== 'done') {
        const resume = el('button', { textContent: `Continuar con los ${run.pending} que faltan` });
        resume.disabled = !open.open;
        resume.onclick = async () => {
          resume.disabled = true;
          const plan = await call<EachPlan>('bsend:plan', '', true);
          resume.disabled = false;
          if (!plan) return say(line, error, 'error');
          showPlan(plan, true);
        };
        report.append(resume);
      }
      const forget = el('button', { class: 'ghost', textContent: 'Quitar este informe' });
      forget.onclick = async () => {
        await call('bsend:forget');
        void renderMain();
      };
      report.append(forget);
    }
  }
  return el('div', {},
    el('h2', { textContent: 'Un mensaje a cada cliente en su chat' }),
    el('p', { class: 'muted', textContent: 'Además del aviso de arriba: el mismo texto llega al chat de cada cliente con plan vigente. Primero ves a quién le llegaría; no se envía solo.' }),
    el('label', {}, 'Mensaje ', count), text,
    warn,
    el('div', { class: 'row' }, review),
    why,
    preview,
    line,
    report,
  );
}

function backupButton(): HTMLElement {
  const b = el('button', { class: 'ghost', textContent: '💾 Copia de notas y borradores' });
  b.onclick = () => {
    section = 'backup';
    current = null;
    void renderMain();
  };
  return b;
}

type CareCounts = { names: number; notes: number; tags: number; replies: number; drafts: number };
const countsText = (c: CareCounts) => `${c.notes} notas, ${c.tags} clientes con etiquetas, ${c.names} nombres, ${c.replies} respuestas guardadas y ${c.drafts} borradores`;

/**
 * L3-29: «Copia de notas y borradores»: an encrypted file with what only this PC has (notes, tags, names, saved replies,
 * check-in reviews, plan drafts), sealed with a phrase. Not the key copy: it never carries a key. Restoring replaces
 * this PC's notes and drafts after asking; the earlier files are set aside, not deleted (docs/CENTRAL-COPIA-NOTAS.md).
 */
function backupPane(): HTMLElement {
  const a = el('input', { type: 'password', placeholder: 'Frase de al menos 12 caracteres', autocomplete: 'new-password' });
  a.setAttribute('aria-label', 'Frase para cifrar la copia de notas (al menos 12 caracteres)');
  const b = el('input', { type: 'password', placeholder: 'Repite la frase', autocomplete: 'new-password' });
  b.setAttribute('aria-label', 'Repite la frase de la copia de notas');
  const exportLine = el('p', { class: 'muted' });
  const save = el('button', { textContent: 'Guardar copia cifrada' });
  save.onclick = async () => {
    if (a.value !== b.value) return say(exportLine, 'Las dos frases no son iguales.', 'error');
    if ([...a.value].length < 12) return say(exportLine, 'La frase debe tener al menos 12 caracteres.', 'error');
    save.disabled = true;
    // What is still waiting to be saved goes into drafts.bin first, so the copy has the last keystrokes.
    for (const id of [...draftTimers.keys()]) await saveDraftNow(id);
    const r = await call<{ saved: boolean; counts: CareCounts }>('care:export', a.value);
    save.disabled = false;
    if (!r) return say(exportLine, error || 'No se pudo guardar la copia.', 'error');
    if (!r.saved) return say(exportLine, 'No se guardó: no elegiste dónde.', 'muted');
    a.value = b.value = '';
    say(exportLine, `Copia guardada: ${countsText(r.counts)}. Guárdala lejos de esta PC y la frase en otro lugar.`, 'muted');
  };
  const phrase = el('input', { type: 'password', placeholder: 'Frase de la copia', autocomplete: 'off' });
  phrase.setAttribute('aria-label', 'Frase de la copia de notas que quieres recuperar');
  const importLine = el('p', { class: 'muted' });
  const restore = el('button', { class: 'ghost', textContent: 'Recuperar desde una copia' });
  restore.onclick = async () => {
    if (!phrase.value) return say(importLine, 'Escribe la frase de la copia.', 'error');
    if (!confirm('¿Recuperar la copia? Las notas, etiquetas, nombres, respuestas guardadas y borradores de esta PC se cambian por los de la copia. Los actuales se guardan aparte (no se borran). La llave no cambia.')) return;
    restore.disabled = true;
    const r = await call<{ restored: boolean; counts?: CareCounts }>('care:import', phrase.value);
    restore.disabled = false;
    if (!r) return say(importLine, error || 'No se pudo recuperar la copia.', 'error');
    if (!r.restored) return say(importLine, 'No elegiste ningún archivo. No se cambió nada.', 'muted');
    phrase.value = '';
    // The drafts in this window came from the old drafts.bin: read again from the restored one.
    todoDrafts.clear();
    draftsState = 'unread';
    replies = (await call<string[]>('replies:list')) ?? replies;
    say(importLine, `Copia recuperada: ${r.counts ? countsText(r.counts) : ''}.`, 'muted');
  };
  const back = el('button', { class: 'ghost', textContent: '← Clientes' });
  back.onclick = () => {
    section = 'clients';
    void renderMain();
  };
  return el('section', { class: 'chat' },
    el('header', {}, el('h2', { textContent: 'Copia de notas y borradores' }), back),
    el('div', { class: 'log' },
      el('p', { textContent: 'Guarda en un archivo cifrado lo que solo está en esta PC: notas privadas, etiquetas, nombres, respuestas guardadas, revisiones marcadas y borradores de planes. Sirve para no perderlo si se daña la PC o para pasarlo a otra.' }),
      el('p', { class: 'muted', textContent: 'No es la copia de la llave y no la sustituye: sin la copia de la llave, los mensajes de los clientes no se pueden leer. Las dos coaches comparten una llave y ven a todos los clientes, así que la copia los lleva todos.' }),
      el('h2', { textContent: 'Guardar una copia' }), a, b, save, exportLine,
      el('h2', { textContent: 'Recuperar una copia' }),
      el('p', { class: 'muted', textContent: 'Cambia las notas y borradores de esta PC por los de la copia. Si la frase no es correcta, no cambia nada.' }),
      phrase, restore, importLine,
    ),
    el('div'),
  );
}

function repliesButton(): HTMLElement {
  const b = el('button', { class: 'ghost', textContent: '💬 Respuestas guardadas' });
  b.onclick = async () => {
    section = 'replies';
    current = null;
    replies = (await call<string[]>('replies:list')) ?? replies;
    void renderMain();
  };
  return b;
}

function repliesPane(): HTMLElement {
  const draft = [...replies];
  const list = el('div', { class: 'log' });
  const draw = () => {
    list.replaceChildren(el('p', { class: 'muted', textContent: 'Escribe {nombre} donde quieras el nombre del cliente. Al elegir una respuesta en el chat, se pone en la caja para que la revises antes de enviarla.' }));
    draft.forEach((r, i) => {
      const area = el('textarea', { rows: 2, value: r, maxLength: 1000 });
      area.setAttribute('aria-label', `Respuesta guardada ${i + 1}`);
      area.oninput = () => (draft[i] = area.value);
      const del = el('button', { class: 'ghost', textContent: 'Borrar' });
      del.setAttribute('aria-label', `Borrar la respuesta guardada ${i + 1}`);
      del.onclick = () => {
        draft.splice(i, 1);
        draw();
      };
      list.append(el('div', { class: 'msg wide' }, area, el('div', { class: 'row' }, del)));
    });
  };
  draw();
  const add = el('button', { class: 'ghost', textContent: '+ Respuesta' });
  add.onclick = () => {
    draft.push('');
    draw();
  };
  const save = el('button', { textContent: 'Guardar' });
  save.onclick = async () => {
    const r = await call<string[]>('replies:save', draft);
    if (r) {
      replies = r;
      section = 'clients';
    }
    void renderMain();
  };
  return el('section', { class: 'chat' }, el('header', {}, el('h2', { textContent: 'Respuestas guardadas' })), list, el('div', { class: 'compose' }, el('div', { class: 'row' }, add, save, errorLine())));
}

/**
 * L3-28: «Marcar como revisada» under the newest check-in not yet reviewed; it leaves «Necesitan atención». Older ones
 * count as reviewed with it.
 */
function checkInReview(seq: number): HTMLElement | null {
  const t = current;
  if (!t?.checkin || seq !== t.checkin.seq) return null;
  if (t.checkin.reviewedSeq !== null && t.checkin.reviewedSeq >= seq) return el('small', { class: 'muted', textContent: '✓ Revisión revisada' });
  const b = el('button', { class: 'ghost', textContent: 'Marcar como revisada' });
  b.onclick = async () => {
    b.disabled = true;
    const r = await call<{ reviewedSeq: number }>('checkins:review', t.client, seq);
    if (!r) {
      b.disabled = false;
      return void renderMain();
    }
    t.checkin = { seq, reviewedSeq: r.reviewedSeq };
    announce('Revisión semanal marcada como revisada.');
    b.replaceWith(el('small', { class: 'muted', textContent: '✓ Revisión revisada' }));
    void renderMain();
  };
  return b;
}

const FEELING = ['', 'Muy difícil', 'Difícil', 'Normal', 'Bien', 'Muy bien'];

/** Check-in photos opened in this session (point 60), by photo id: kept in memory only, never on disk. */
const checkInPhotos = new Map<string, { status: 'pending' } | { status: 'ready'; url: string } | { status: 'failed'; why: string }>();

/**
 * A weekly check-in from the client, as a card (src/lib/checkin.ts). Every value goes in with textContent. Measurements
 * are shown as the client typed them, without any reading of them; photos open on request («Ver fotos»).
 */
function checkInCard(c: CheckIn, client: string | null): HTMLElement {
  const rows: [string, string][] = [['Cómo se sintió', `${c.feeling} de 5 · ${FEELING[c.feeling]}`]];
  if (c.daysLogged !== undefined) rows.push(['Días anotados', `${c.daysLogged} de los últimos 7`]);
  if (c.weightKg !== undefined) rows.push(['Peso', `${c.weightKg} kg (${Math.round(c.weightKg * 2.20462 * 10) / 10} lb)`]);
  if (c.waistCm !== undefined) rows.push(['Cintura', `${c.waistCm} cm (${Math.round((c.waistCm / 2.54) * 10) / 10} in)`]);
  if (c.hipCm !== undefined) rows.push(['Cadera', `${c.hipCm} cm (${Math.round((c.hipCm / 2.54) * 10) / 10} in)`]);
  if (c.hardest) rows.push(['Lo que más le costó', c.hardest]);
  if (c.proud) rows.push(['Lo que le salió bien', c.proud]);
  if (c.question) rows.push(['Su pregunta', c.question]);
  const table = el('dl', { class: 'checkin' });
  for (const [k, v] of rows) table.append(el('dt', { textContent: k }), el('dd', { textContent: v }));
  const card = el('div', {}, el('strong', { textContent: `📋 Revisión semanal · semana del ${c.week}` }), table);
  if (c.photos?.length && client) card.append(checkInPhotoRow(c, client));
  return card;
}

function checkInPhotoRow(c: CheckIn, client: string): HTMLElement {
  const photos = c.photos ?? [];
  const row = el('div', { class: 'row' });
  const opened = photos.map((p) => checkInPhotos.get(p.id));
  if (opened.every((o) => o === undefined)) {
    const show = el('button', { class: 'ghost', textContent: `📷 Ver fotos (${photos.length})` });
    show.onclick = () => {
      for (const p of photos) {
        checkInPhotos.set(p.id, { status: 'pending' });
        void window.central.invoke<{ base64: string }>('chat:checkinPhoto', client, p).then((r) => {
          checkInPhotos.set(p.id, r.ok ? { status: 'ready', url: `data:image/jpeg;base64,${r.data.base64}` } : { status: 'failed', why: r.error });
          void renderMain();
        });
      }
      void renderMain();
    };
    row.append(show);
    return row;
  }
  photos.forEach((p, i) => {
    const o = checkInPhotos.get(p.id);
    if (o?.status === 'ready') row.append(el('img', { src: o.url, alt: `Foto de progreso ${i + 1} de la semana del ${c.week}`, className: 'checkin-photo' }));
    else if (o?.status === 'failed') row.append(el('small', { class: 'error', textContent: `Foto ${i + 1}: ${o.why}` }));
    else row.append(el('small', { class: 'muted', textContent: `Abriendo la foto ${i + 1}…` }));
  });
  return row;
}

/**
 * Voice note: up to 2 minutes, in MP4/AAC when the system allows it (iPhone plays it), else WebM. L3-39: an optional
 * written summary goes with it, sealed in the same message (the client reads it under the audio; same retention).
 */
function recorder(t: Thread): HTMLElement {
  const button = el('button', { class: 'ghost', textContent: '🎙 Grabar audio' });
  const summary = el('input', { placeholder: 'Resumen escrito del audio (opcional)', maxLength: 500 });
  summary.setAttribute('aria-label', 'Resumen escrito del audio (opcional, el cliente lo lee debajo del audio)');
  let rec: MediaRecorder | null = null;
  let started = 0;
  let stopTimer = 0;
  button.onclick = async () => {
    if (rec) {
      rec.stop();
      return;
    }
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true }).catch(() => null);
    if (!stream) {
      error = 'No se pudo usar el micrófono.';
      return void renderMain();
    }
    const type = MediaRecorder.isTypeSupported('audio/mp4') ? 'audio/mp4' : 'audio/webm';
    const chunks: Blob[] = [];
    rec = new MediaRecorder(stream, { mimeType: type, audioBitsPerSecond: 24_000 });
    rec.ondataavailable = (e) => chunks.push(e.data);
    rec.onstop = async () => {
      clearTimeout(stopTimer);
      stream.getTracks().forEach((s) => s.stop());
      const seconds = Math.min(120, (Date.now() - started) / 1000);
      const bytes = new Uint8Array(await new Blob(chunks).arrayBuffer());
      rec = null;
      if (seconds >= 1 && (await call('chat:sendAudio', t.client, t.clientKey, type, seconds, bytes, summary.value.trim() || null)) !== null) summary.value = '';
      void renderMain();
    };
    started = Date.now();
    rec.start();
    stopTimer = window.setTimeout(() => rec?.stop(), 120_000);
    button.textContent = '⏹ Parar y enviar';
  };
  return el('span', { class: 'row recorder' }, button, summary);
}

/** «Enviar PDF»: Marcos picks the diet in the system dialog; the program checks, seals and sends it in the conversation. */
function pdfButton(t: Thread): HTMLElement {
  const button = el('button', { class: 'ghost', textContent: '📄 Enviar PDF' });
  button.onclick = async () => {
    button.setAttribute('disabled', 'true');
    button.textContent = 'Enviando…';
    await call('chat:sendPdf', t.client, t.clientKey);
    void renderMain();
  };
  return button;
}

function errorLine(): HTMLElement {
  return el('p', { class: 'error', role: 'alert', textContent: error });
}

window.central.onChanged(() => {
  if (isLocked) return;
  if (document.activeElement?.tagName === 'TEXTAREA' || document.activeElement?.tagName === 'INPUT') return;
  void renderMain();
});
void setup();


/* ---------- plans per client: diets and routines (batch C6) ---------- */

type Item = { food: string; amount: string };
type Day = { label: string; meals?: { name: string; items: Item[] }[]; exercises?: { name: string; sets: string; reps: string; rest?: string }[] };
type Plan = { v: 1; kind: 'diet' | 'routine'; title: string; notes?: string; days: Day[] };
/** A stored plan may also be v:2 (meals and exercises together, phase C): shown, not edited here yet. */
type AnyPlan = Plan | { v: 2; kind: 'full'; title: string; notes?: string; weeks?: number; days: Day[] };
type StoredPlan = { id: string; updatedAt: number; ok: boolean; plan?: AnyPlan };

const MEALS = ['Desayuno', 'Almuerzo', 'Merienda', 'Cena'];
let editing: { id: string | null; plan: Plan } | null = null;

function plansButton(): HTMLElement {
  const b = el('button', { class: 'ghost', textContent: '📋 Planes' });
  b.onclick = () => {
    view = 'plans';
    editing = null;
    void renderMain();
  };
  return b;
}

async function plansPane(t: Thread): Promise<HTMLElement> {
  const back = el('button', { class: 'ghost', textContent: '← Volver al chat' });
  back.onclick = () => {
    view = 'chat';
    void renderMain();
  };
  const header = el('header', {}, el('h2', { textContent: `Planes de ${t.name ?? shortId(t.client)}` }), back);
  if (editing) return el('section', { class: 'chat' }, header, editor(t, editing), el('div'));

  const stored = (await call<StoredPlan[]>('plans:list', t.client)) ?? [];
  const list = el('div', { class: 'log' });
  if (!stored.length) list.append(el('p', { class: 'muted', textContent: 'Todavía no le has enviado ningún plan.' }));
  for (const p of stored) {
    const row = el('div', { class: 'msg' }, el('strong', { textContent: p.ok ? `${p.plan!.kind === 'diet' ? '🍽 Dieta' : p.plan!.kind === 'routine' ? '🏋 Rutina' : '📋 Plan'}: ${p.plan!.title}` : 'No se pudo leer este plan.' }), el('small', { textContent: `Actualizado ${when(p.updatedAt)}` }));
    if (p.ok) {
      const plan = p.plan!;
      // v:2 plans (phase C) are edited in «Planes por hacer»; editing them here would lose their meals or exercises.
      const edit = el('button', { class: 'ghost', textContent: 'Editar', disabled: plan.v !== 1, title: plan.v !== 1 ? 'Este plan se edita en «Planes por hacer».' : '' });
      edit.onclick = () => {
        if (plan.v !== 1) return;
        editing = { id: p.id, plan };
        void renderMain();
      };
      const remove = el('button', { class: 'ghost', textContent: 'Retirar' });
      remove.onclick = async () => {
        if (!confirm('¿Retirar este plan? El cliente dejará de verlo.')) return;
        await call('plans:delete', t.client, p.id);
        void renderMain();
      };
      row.append(el('div', { class: 'row' }, edit, remove));
    }
    list.append(row);
  }
  const newDiet = el('button', { textContent: 'Nueva dieta' });
  newDiet.onclick = () => {
    editing = { id: null, plan: { v: 1, kind: 'diet', title: '', days: [{ label: 'Lunes', meals: MEALS.map((name) => ({ name, items: [] })) }] } };
    void renderMain();
  };
  const newRoutine = el('button', { textContent: 'Nueva rutina' });
  newRoutine.onclick = () => {
    editing = { id: null, plan: { v: 1, kind: 'routine', title: '', days: [{ label: 'Día 1', exercises: [] }] } };
    void renderMain();
  };
  return el('section', { class: 'chat' }, header, list, el('div', { class: 'compose' }, el('div', { class: 'row' }, newDiet, newRoutine, errorLine())));
}

const foodText = (items: Item[]) => items.map((i) => (i.amount ? `${i.food} — ${i.amount}` : i.food)).join('\n');
const exerciseText = (d: Day) => (d.exercises ?? []).map((e) => `${e.name} ${e.sets}x${e.reps}${e.rest ? ` descanso ${e.rest}` : ''}`).join('\n');

function parseFoods(text: string): Item[] {
  return text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((l) => {
    const m = /^(.*?)\s*(?:—|–|-|:)\s+(.+)$/.exec(l);
    return m ? { food: m[1]!.trim(), amount: m[2]!.trim() } : { food: l, amount: '' };
  });
}

function parseExercises(text: string) {
  return text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((l) => {
    const m = /^(.*?)\s+(\d{1,2})\s*[x×]\s*([\w\-–/ ]+?)(?:\s+(?:descanso|rest)\s+(.+))?$/i.exec(l);
    return m ? { name: m[1]!.trim(), sets: m[2]!, reps: m[3]!.trim(), ...(m[4] ? { rest: m[4].trim() } : {}) } : { name: l, sets: '-', reps: '-' };
  });
}

/** The editor: title, notes and each day with plain text, one line per food or exercise. */
function editor(t: Thread, e: { id: string | null; plan: Plan }): HTMLElement {
  const p = e.plan;
  const title = el('input', { value: p.title, placeholder: 'Título, por ejemplo «Semana 1»', maxLength: 80 });
  title.setAttribute('aria-label', 'Título del plan');
  title.oninput = () => (p.title = title.value);
  const notes = el('textarea', { rows: 2, value: p.notes ?? '', placeholder: 'Notas para el cliente (opcional)', maxLength: 3000 });
  notes.setAttribute('aria-label', 'Notas para el cliente');
  notes.oninput = () => (p.notes = notes.value || undefined);
  // Not a `.log` (QA encargo 45): a scroll box inside the editor's scroll box was squashed to a sliver; the days take their full height.
  const days = el('div', { class: 'plan-days' });
  p.days.forEach((d, i) => {
    const label = el('input', { value: d.label, maxLength: 120 });
    label.setAttribute('aria-label', `Nombre del día ${i + 1}`);
    label.oninput = () => (d.label = label.value);
    const remove = el('button', { class: 'ghost', textContent: 'Quitar día' });
    remove.onclick = () => {
      p.days.splice(i, 1);
      void renderMain();
    };
    const box = el('div', { class: 'msg' }, el('div', { class: 'row' }, label, remove));
    if (p.kind === 'diet') {
      for (const meal of d.meals ?? []) {
        const area = el('textarea', { rows: 3, value: foodText(meal.items), placeholder: 'Una línea por alimento: Mangú — 1 taza' });
        area.setAttribute('aria-label', `${meal.name} del día ${i + 1}`);
        area.oninput = () => (meal.items = parseFoods(area.value));
        box.append(el('strong', { textContent: meal.name }), area);
      }
    } else {
      const area = el('textarea', { rows: 6, value: exerciseText(d), placeholder: 'Una línea por ejercicio: Sentadilla 4x12 descanso 60 s' });
      area.setAttribute('aria-label', `Rutina del día ${i + 1}`);
      area.oninput = () => (d.exercises = parseExercises(area.value));
      box.append(area);
    }
    days.append(box);
  });
  const addDay = el('button', { class: 'ghost', textContent: 'Añadir día' });
  addDay.onclick = () => {
    p.days.push(p.kind === 'diet' ? { label: `Día ${p.days.length + 1}`, meals: MEALS.map((name) => ({ name, items: [] })) } : { label: `Día ${p.days.length + 1}`, exercises: [] });
    void renderMain();
  };
  const send = el('button', { textContent: e.id ? 'Guardar cambios y enviar' : 'Enviar al cliente' });
  send.onclick = async () => {
    // Empty meals are left out, so a day can have only lunch and dinner.
    const clean: Plan = { ...p, days: p.days.map((d) => (p.kind === 'diet' ? { ...d, meals: (d.meals ?? []).filter((m) => m.items.length) } : d)) };
    if ((await call('plans:send', t.client, t.clientKey, clean, e.id)) !== null) editing = null;
    void renderMain();
  };
  const cancel = el('button', { class: 'ghost', textContent: 'Cancelar' });
  cancel.onclick = () => {
    editing = null;
    void renderMain();
  };
  return el('div', { class: 'log' }, el('h2', { textContent: p.kind === 'diet' ? 'Dieta' : 'Rutina' }), title, notes, days, el('div', { class: 'row' }, addDay, send, cancel), errorLine());
}


/* ---------- the 28-day challenge for everyone (batch C7) ---------- */

type TItem = { food: string; grams: number };
type TMeal = { meal: 'breakfast' | 'lunch' | 'snack' | 'dinner'; items: TItem[] };
type TRoutine = { exercise: string; sets: number; reps?: number; seconds?: number; minutes?: number; perSide?: boolean };
type TTip = { es: string; en: string };
/** `tip`: Secado's tip of the day; `tipBulk`: Aumento's (Aumento is derived from these days). ES and EN, at most TIP_MAX_CHARS. */
type TDay = { rest: boolean; meals: TMeal[]; routine: TRoutine[]; tip?: TTip; tipBulk?: TTip };
type Template = { v: 1; id: string; title: string; cut: TDay[]; bulk?: TDay[]; messages?: string[] };
const CHALLENGE_SOURCE_LABELS: Record<Catalog['source'], string> = {
  published: 'Versión publicada',
  example: 'Ejemplo (todavía no has publicado)',
  extended: `Tu reto publicado era de ${LEGACY_TEMPLATE_DAYS} días: los días ${LEGACY_TEMPLATE_DAYS + 1} a ${TEMPLATE_DAYS} vienen del ejemplo. Revísalos y vuelve a publicar.`,
};
type Catalog = { template: Template; source: 'published' | 'example' | 'extended'; foods: { id: string; name: string }[]; exercises: { id: string; name: string }[]; tipsFromExample?: boolean };

const MEAL_NAMES: Record<TMeal['meal'], string> = { breakfast: 'Desayuno', lunch: 'Almuerzo', snack: 'Merienda', dinner: 'Cena' };
let challenge: Catalog | null = null;
let challengeDay = 1;

function challengeButton(): HTMLElement {
  const b = el('button', { class: 'ghost', textContent: `🏆 Reto de ${TEMPLATE_DAYS} días` });
  b.onclick = async () => {
    section = 'challenge';
    current = null;
    challenge = challenge ?? (await call<Catalog>('template:load'));
    void renderMain();
  };
  return b;
}

async function challengePane(): Promise<HTMLElement> {
  if (!challenge) return el('section', { class: 'empty' }, el('p', { textContent: error || 'No se pudo cargar el reto.' }));
  const c = challenge;
  const t = c.template;
  // One editable set of days (Secado); Aumento eats more of the same, as in the app. Its own tips stay, on the same day (tipBulk).
  t.bulk?.forEach((b, i) => {
    const d = t.cut[i];
    if (d && !d.tipBulk && b.tip) d.tipBulk = b.tip;
  });
  delete t.bulk;
  const day = t.cut[challengeDay - 1]!;
  const foodName = new Map(c.foods.map((f) => [f.id, f.name]));
  const foodId = new Map(c.foods.map((f) => [f.name, f.id]));
  const list = el('datalist', { id: 'foods' });
  for (const f of c.foods) list.append(el('option', { value: f.name }));

  const title = el('input', { value: t.title, maxLength: 80 });
  title.oninput = () => (t.title = title.value);
  const picker = el('div', { class: 'row' });
  for (let d = 1; d <= TEMPLATE_DAYS; d++) {
    const b = el('button', { class: d === challengeDay ? '' : 'ghost', textContent: String(d) });
    b.setAttribute('aria-label', `Día ${d}`);
    b.setAttribute('aria-pressed', String(d === challengeDay));
    b.onclick = () => {
      challengeDay = d;
      void renderMain();
    };
    picker.append(b);
  }
  // Marcos's message for this day: the phone shows it on that day of the challenge (coaching improvement 3).
  const messages = (t.messages ??= Array.from({ length: TEMPLATE_DAYS }, () => ''));
  const message = el('textarea', { rows: 3, value: messages[challengeDay - 1] ?? '', maxLength: 600, placeholder: 'Mensaje para este día (opcional). Ej.: «¡Día 1! Hoy empieza. Anota todo, aunque no sea perfecto.»' });
  message.setAttribute('aria-label', `Mensaje del día ${challengeDay}`);
  const warn = el('p', { class: 'error' });
  const check = () => {
    const text = brandWarnings(message.value).join(' ');
    if (text && text !== warn.textContent) announce(text);
    warn.textContent = text;
  };
  message.oninput = () => {
    messages[challengeDay - 1] = message.value;
    check();
  };
  check();
  // The day's tip (8:00 notification and top of the day on the phone), Secado's and Aumento's, in Spanish and English.
  const tips = el('div', { class: 'msg wide' }, el('strong', { textContent: `💡 Consejo del día (máximo ${TIP_MAX_CHARS} caracteres; llega como notificación a las 8:00)` }));
  if (c.tipsFromExample) tips.append(el('p', { class: 'muted', textContent: 'Tu reto publicado no tenía consejos: vienen del ejemplo. Revísalos antes de publicar.' }));
  for (const [field, goalName] of [['tip', 'Secado'], ['tipBulk', 'Aumento']] as const) {
    for (const [lang, langName] of [['es', 'Español'], ['en', 'English']] as const) {
      const input = el('textarea', { rows: 2, value: day[field]?.[lang] ?? '', maxLength: TIP_MAX_CHARS, placeholder: `${goalName} · ${langName} (opcional)` });
      input.setAttribute('aria-label', `Consejo de ${goalName} en ${langName}, día ${challengeDay}`);
      const count = el('span', { class: 'muted' });
      const tipWarn = el('p', { class: 'error' });
      const refresh = () => {
        count.textContent = `${input.value.trim().length}/${TIP_MAX_CHARS}`;
        const text = brandWarnings(input.value).join(' ');
        if (text && text !== tipWarn.textContent) announce(text);
        tipWarn.textContent = text;
      };
      input.oninput = () => {
        const tip = (day[field] ??= { es: '', en: '' });
        tip[lang] = input.value;
        if (!tip.es.trim() && !tip.en.trim()) delete day[field];
        refresh();
      };
      refresh();
      tips.append(el('label', {}, `${goalName} · ${langName} `, count), input, tipWarn);
    }
  }
  const rest = el('input', { type: 'checkbox', checked: day.rest });
  rest.onchange = () => (day.rest = rest.checked);

  const meals = el('div', {});
  for (const meal of ['breakfast', 'lunch', 'snack', 'dinner'] as const) {
    let m = day.meals.find((x) => x.meal === meal);
    const box = el('div', { class: 'msg' }, el('strong', { textContent: MEAL_NAMES[meal] }));
    const rows = el('div', {});
    const render = () => {
      rows.replaceChildren();
      (m?.items ?? []).forEach((it, i) => {
        const food = el('input', { value: foodName.get(it.food) ?? it.food, placeholder: 'Alimento' });
        food.setAttribute('aria-label', `${MEAL_NAMES[meal]}, alimento ${i + 1}`);
        food.setAttribute('list', 'foods');
        food.onchange = () => {
          const id = foodId.get(food.value);
          if (id) it.food = id;
          else food.value = foodName.get(it.food) ?? '';
        };
        const grams = el('input', { type: 'number', value: String(it.grams), min: '1', max: '1000' });
        grams.setAttribute('aria-label', `${MEAL_NAMES[meal]}, gramos del alimento ${i + 1}`);
        grams.style.maxWidth = '90px';
        grams.onchange = () => (it.grams = Math.max(1, Math.min(1000, Math.round(Number(grams.value) || 1))));
        const del = el('button', { class: 'ghost', textContent: 'Quitar' });
        del.setAttribute('aria-label', `Quitar el alimento ${i + 1} de ${MEAL_NAMES[meal]}`);
        del.onclick = () => {
          m!.items.splice(i, 1);
          if (!m!.items.length) day.meals = day.meals.filter((x) => x !== m);
          if (!m!.items.length) m = undefined;
          render();
        };
        rows.append(el('div', { class: 'row' }, food, grams, el('span', { textContent: 'g' }), del));
      });
    };
    render();
    const add = el('button', { class: 'ghost', textContent: '+ Alimento' });
    add.onclick = () => {
      if (!m) {
        m = { meal, items: [] };
        day.meals.push(m);
      }
      m.items.push({ food: c.foods[0]!.id, grams: 100 });
      render();
    };
    box.append(rows, add);
    meals.append(box);
  }

  const routine = el('div', { class: 'msg' }, el('strong', { textContent: 'Rutina' }));
  const rrows = el('div', {});
  const renderRoutine = () => {
    rrows.replaceChildren();
    day.routine.forEach((r, i) => {
      const ex = el('select', {});
      ex.setAttribute('aria-label', `Ejercicio ${i + 1}`);
      for (const e of c.exercises) ex.append(el('option', { value: e.id, textContent: e.name, selected: e.id === r.exercise }));
      ex.onchange = () => (r.exercise = ex.value);
      const sets = el('input', { type: 'number', value: String(r.sets), min: '1', max: '10' });
      sets.setAttribute('aria-label', `Series del ejercicio ${i + 1}`);
      sets.style.maxWidth = '70px';
      sets.onchange = () => (r.sets = Math.max(1, Math.min(10, Math.round(Number(sets.value) || 1))));
      const unit = el('select', {});
      unit.setAttribute('aria-label', `Unidad del ejercicio ${i + 1}`);
      for (const [v, label] of [['reps', 'repeticiones'], ['seconds', 'segundos'], ['minutes', 'minutos']] as const) {
        unit.append(el('option', { value: v, textContent: label, selected: r[v] !== undefined }));
      }
      const amount = el('input', { type: 'number', value: String(r.reps ?? r.seconds ?? r.minutes ?? 10), min: '1' });
      amount.setAttribute('aria-label', `Cantidad del ejercicio ${i + 1} (repeticiones, segundos o minutos)`);
      amount.style.maxWidth = '80px';
      const apply = () => {
        const n = Math.max(1, Math.round(Number(amount.value) || 1));
        delete r.reps;
        delete r.seconds;
        delete r.minutes;
        r[unit.value as 'reps' | 'seconds' | 'minutes'] = n;
      };
      unit.onchange = amount.onchange = apply;
      const side = el('input', { type: 'checkbox', checked: r.perSide === true, title: 'Cada lado' });
      side.onchange = () => {
        if (side.checked) r.perSide = true;
        else delete r.perSide;
      };
      const del = el('button', { class: 'ghost', textContent: 'Quitar' });
      del.setAttribute('aria-label', `Quitar el ejercicio ${i + 1}`);
      del.onclick = () => {
        day.routine.splice(i, 1);
        renderRoutine();
      };
      rrows.append(el('div', { class: 'row' }, ex, sets, el('span', { textContent: 'series de' }), amount, unit, el('label', {}, side, ' cada lado'), del));
    });
  };
  renderRoutine();
  const addEx = el('button', { class: 'ghost', textContent: '+ Ejercicio' });
  addEx.onclick = () => {
    day.routine.push({ exercise: c.exercises[0]!.id, sets: 3, reps: 12 });
    renderRoutine();
  };
  routine.append(rrows, addEx);

  const publish = el('button', { textContent: 'Publicar el reto' });
  publish.onclick = async () => {
    const tipText = (d: TDay) => [d.tip?.es, d.tip?.en, d.tipBulk?.es, d.tipBulk?.en].filter(Boolean).join(' ');
    const issues = t.cut.map((d, i) => (brandWarnings(`${t.messages?.[i] ?? ''} ${tipText(d)}`).length ? i + 1 : 0)).filter(Boolean);
    const half = t.cut.findIndex((d) => [d.tip, d.tipBulk].some((x) => x && (!x.es.trim() || !x.en.trim())));
    if (half >= 0 && !confirm(`El consejo del día ${half + 1} tiene un idioma vacío: el teléfono mostrará el otro. ¿Publicar igualmente?`)) return;
    if (issues.length && !confirm(`Los mensajes de los días ${issues.join(', ')} (o sus consejos) chocan con las reglas de la marca. ¿Publicar igualmente?`)) return;
    if (!confirm('¿Publicar el reto? Todos los teléfonos lo usarán la próxima vez que abran el reto.')) return;
    const stamp = new Date().toISOString().slice(0, 10);
    const r = await call<{ id: string }>('template:publish', { ...t, id: `marcos-${stamp}-${Date.now() % 100000}` });
    if (r) error = '';
    alert(r ? 'Reto publicado.' : error);
    void renderMain();
  };
  const back = el('button', { class: 'ghost', textContent: '← Clientes' });
  back.onclick = () => {
    section = 'clients';
    void renderMain();
  };
  return el('section', { class: 'chat' },
    el('header', {}, el('h2', { textContent: `Reto de ${TEMPLATE_DAYS} días` }), el('span', { class: 'muted', textContent: CHALLENGE_SOURCE_LABELS[c.source] }), back),
    el('div', { class: 'log' }, list, el('label', {}, 'Título ', title), picker, el('h2', { textContent: `Día ${challengeDay}` }), el('label', {}, rest, ' Día de descanso activo'), el('div', { class: 'msg wide' }, el('strong', { textContent: '💬 Mensaje de Marcos para este día' }), message, warn), tips, meals, routine, el('p', { class: 'muted', textContent: 'Las cantidades son para Secado; Aumento come un 30 % más de lo mismo, como hasta ahora.' })),
    el('div', { class: 'compose' }, el('div', { class: 'row' }, publish, errorLine())),
  );
}


/* ---------- planes por hacer: personalized plans to prepare (phase C, docs/FASE_C_PLAN_PERSONALIZADO.md) ---------- */

type TodoService = { id: string; client: string; product: string; line?: string | null; state: string; weeks: number | null; createdAt: number; startDate: string | null; endDate?: string | null; hasIntake: boolean; intakeAt?: number | null; name: string | null; coach?: string; locale?: 'es' | 'en' | null; test?: boolean; renewalOf?: string | null; concurrent?: boolean; dueFrom?: number | null; reusesForm?: boolean; formTooOld?: boolean; adjustmentDays?: number[]; nextAdjustment?: NextAdjustment | null };
/** A client's reto or tool/photo purchase, read-only (retos and tools per client, migration 0023). */
type ClientPurchaseRow = { client: string; name: string | null; kind: 'reto' | 'tool'; label: string; state: string | null; purchasedAt: number; refunded: boolean; test: boolean };
let todoPurchases: ClientPurchaseRow[] = [];
let planLimit: { limit: number; usedThisWeek: number; history?: AuditEntryView[] } | null = null;
/** The language of each plan's PDF as Marcos picked it in this window (else the client's phone language). */
const pdfLocales = new Map<string, 'es' | 'en'>();
type TodoForm = { form: { items: { pregunta: string; respuesta: Answer | null }[]; confirmedAt: number }; updatedAt: number; locale?: 'es' | 'en' | null };

// The whole exercise library (the challenge's and the reviewed one), by its Spanish and English names: a line whose name is in
// it gets the id, so «Anotar series» opens it on the phone. English names too, for the English templates (point 50).
const LIBRARY: LibraryExercise[] = exerciseNameIndex();
let todoServices: TodoService[] = [];
/** «Mostrar compras de prueba»: off by default, so sandbox purchases (Apple's reviewer, TestFlight) never sit in the real queue. */
let todoShowTest = false;
let todoOpen: string | null = null;
/** What the last action of this section said (a plan that does not check, a send that failed…). */
let todoProblem = '';
let todoNotice = '';
/** Kept across redraws (the chat poll redraws every 30 s): the decrypted form, and the drafts Marcos is typing. */
const todoForms = new Map<string, TodoForm | 'pending' | 'failed'>();
const todoDrafts = new Map<string, PlanDraft>();
/** Each plan's history (the server's insert-only record), read when the plan opens and again after any action. */
const todoHistory = new Map<string, AuditEntryView[] | 'pending' | 'failed'>();
/**
 * The drafts are kept on this PC, encrypted (drafts.bin, audit point 49): read once before the first editor opens, then
 * saved shortly after each change. If they could not be read, nothing is saved (an empty editor must never replace a
 * stored draft).
 */
let draftsState: 'unread' | 'ready' | 'failed' = 'unread';
const draftTimers = new Map<string, ReturnType<typeof setTimeout>>();
let draftNote = '';
const DRAFT_SAVE_MS = 600;

async function loadDrafts(): Promise<void> {
  if (draftsState !== 'unread') return;
  const res = await window.central.invoke<Record<string, PlanDraft>>('drafts:load');
  if (!res.ok) {
    draftsState = 'failed';
    return;
  }
  for (const [id, d] of Object.entries(res.data)) if (!todoDrafts.has(id)) todoDrafts.set(id, d);
  draftsState = 'ready';
}

async function saveDraftNow(id: string): Promise<void> {
  const t = draftTimers.get(id);
  if (t) clearTimeout(t);
  draftTimers.delete(id);
  if (draftsState !== 'ready') return;
  const res = await window.central.invoke('drafts:save', id, todoDrafts.get(id) ?? null);
  draftNote = res.ok ? `Borrador guardado en esta PC (${new Date().toLocaleTimeString('es-DO', { timeStyle: 'short' })}).` : `No se pudo guardar el borrador: ${res.error}`;
  const note = document.getElementById('draft-note');
  if (note) note.textContent = draftNote;
  if (!res.ok) announce(draftNote);
}

/** Called on every change in the editor: saved after a short pause in the typing. */
function draftChanged(id: string): void {
  const t = draftTimers.get(id);
  if (t) clearTimeout(t);
  draftTimers.set(id, setTimeout(() => void saveDraftNow(id), DRAFT_SAVE_MS));
}

// Closing the window: whatever is still waiting to be saved goes now.
window.addEventListener('beforeunload', () => {
  for (const id of [...draftTimers.keys()]) void saveDraftNow(id);
});

function todoButton(): HTMLElement {
  const b = el('button', { class: 'ghost', textContent: '🗂 Planes por hacer' });
  b.onclick = () => {
    section = 'todo';
    current = null;
    todoOpen = null;
    todoNotice = '';
    todoProblem = '';
    void renderMain();
  };
  return b;
}

/** Runs one action of this section; on failure its message stays on screen until the next action. */
async function todoAction<T>(channel: string, ...args: unknown[]): Promise<T | null> {
  const r = await call<T>(channel, ...args);
  todoProblem = r === null ? error : '';
  // What the action changed shows in the plan's history: read it again.
  todoHistory.clear();
  return r;
}

async function todoPane(): Promise<HTMLElement> {
  await loadDrafts();
  await loadPdfOptions();
  const res = await call<{ services: TodoService[]; clientPurchases?: ClientPurchaseRow[] }>('services:list', todoShowTest);
  if (res) {
    todoServices = res.services;
    todoPurchases = res.clientPurchases ?? [];
  } else todoProblem = error || 'No se pudieron cargar los planes.';
  planLimit = (await call<{ limit: number; usedThisWeek: number }>('services:planLimit')) ?? planLimit;
  const open = todoOpen ? todoServices.find((s) => s.id === todoOpen) : undefined;
  if (open) return servicePane(open);
  todoOpen = null;

  const back = el('button', { class: 'ghost', textContent: '← Clientes' });
  back.onclick = () => {
    section = 'clients';
    void renderMain();
  };
  const body = el('div', { class: 'log' }, noticeLine());
  if (!todoServices.length && res) body.append(el('p', { class: 'muted', textContent: 'Todavía no hay planes personalizados comprados.' }));
  if (coachFilter !== 'all') body.append(el('p', { class: 'muted', textContent: `Solo los planes que atiende ${COACHES[coachFilter].name}. Para dar soporte con los demás clientes, elige «Todos los clientes».` }));
  if (todoShowTest) body.append(el('p', { class: 'muted', textContent: 'Se ven también las compras de prueba (marcadas «Prueba»): no son clientes reales y no tienen plazo.' }));
  if (draftsState === 'failed') body.append(el('p', { class: 'error', textContent: 'No se pudieron leer los borradores guardados en esta PC. Lo que escribas ahora no se guardará hasta que reinicies la Central.' }));
  const mineTodo = coachFilter === 'all' ? todoServices : todoServices.filter((x) => coachIdOf(x.coach) === coachFilter);
  for (const g of groupServices(mineTodo)) {
    body.append(el('h2', { textContent: `${g.title} (${g.items.length})` }));
    if (!g.items.length) body.append(el('p', { class: 'muted', textContent: 'Nada por aquí.' }));
    // «Por preparar»: the closest deadline first (2 business days from the form).
    const items = g.title === 'Por preparar' ? byUrgency(g.items) : g.items;
    for (const s of items) body.append(todoRow(s));
  }
  body.append(...purchasesPerClient(), ...planLimitControl());
  return el('section', { class: 'chat plans-pane' },
    el('header', {}, el('h2', { textContent: 'Planes por hacer' }), el('span', { class: 'muted', textContent: 'Planes que los clientes han comprado.' }), coachFilterPicker(), testToggle(), back),
    body,
    el('div', { class: 'compose' }, el('div', { class: 'row' }, todoError())),
  );
}

/** Retos and tool/photo purchases of each client (read-only): who bought what, refunds marked, test purchases only when shown. */
function purchasesPerClient(): HTMLElement[] {
  const mine = coachFilter === 'all' ? todoPurchases : filterByCoach(todoPurchases, coachMap(todoServices), coachFilter);
  const out: HTMLElement[] = [el('h2', { textContent: `Retos y herramientas por cliente (${mine.length})` })];
  if (!mine.length) out.push(el('p', { class: 'muted', textContent: 'Nada por aquí.' }));
  for (const p of mine) {
    out.push(
      el('div', { class: 'msg wide' },
        el('strong', { textContent: `${p.test ? '[Prueba] ' : ''}${p.name ?? shortId(p.client)}` }),
        el('small', { class: 'muted', textContent: `${p.kind === 'reto' ? 'Reto' : 'Herramienta'}: ${p.label} · ${when(p.purchasedAt)}${p.refunded ? ' · reembolsado' : ''}${p.state && p.kind === 'reto' ? ` · ${SERVICE_STATE_NAMES[p.state] ?? p.state}` : ''}` }),
      ),
    );
  }
  return out;
}

/** The weekly limit on new coach plans (default 10): when it is reached, the app does not let anyone pay for a plan. */
function planLimitControl(): HTMLElement[] {
  if (!planLimit) return [];
  const input = el('input', { type: 'number', min: '0', max: '500', value: String(planLimit.limit), ariaLabel: 'Cupo semanal de planes nuevos' });
  const save = el('button', { textContent: 'Guardar cupo' });
  save.onclick = async () => {
    const n = Number(input.value);
    const r = await todoAction<{ limit: number; usedThisWeek: number; history?: AuditEntryView[] }>('services:planLimit', n);
    if (r) {
      planLimit = r;
      todoNotice = `Cupo semanal: ${r.limit} planes nuevos.`;
    }
    void renderMain();
  };
  return [
    el('h2', { textContent: 'Cupo semanal de planes nuevos' }),
    el('p', { class: 'muted', textContent: `Esta semana: ${planLimit.usedThisWeek} de ${planLimit.limit}. Al llegar al cupo, la app muestra «Cupos de esta semana completos» y nadie puede pagar un plan hasta el lunes. Los retos no tienen cupo.` }),
    el('div', { class: 'row' }, input, save),
    ...(planLimit.history?.length
      ? [el('small', { class: 'muted', textContent: `Cambios: ${planLimit.history.slice(0, 3).map((e) => `${when(e.at)} · ${auditLine(e)}`).join(' · ')}` })]
      : []),
  ];
}

/** «Mostrar compras de prueba»: sandbox purchases are left out of the queue unless Marcos asks to see them. */
function testToggle(): HTMLElement {
  const box = el('input', { type: 'checkbox', checked: todoShowTest });
  box.onchange = () => {
    todoShowTest = box.checked;
    void renderMain();
  };
  return el('label', { class: 'muted' }, box, ' Mostrar compras de prueba');
}

/** The last notice of «Planes por hacer», visible in the pane and said once on the status line (L3-37). */
let noticeSaid = '';
function noticeLine(): HTMLElement {
  if (todoNotice && todoNotice !== noticeSaid) announce(todoNotice);
  noticeSaid = todoNotice;
  return el('p', { class: 'muted', textContent: todoNotice });
}

function todoError(): HTMLElement {
  return el('p', { class: 'error', role: 'alert', textContent: todoProblem });
}

/** The countdown line of a plan in «Por preparar», coloured by how close the deadline is: the same line in the list and in the plan. */
function dueLine(s: TodoService): HTMLElement | null {
  const due = todoCountdown(s, Date.now());
  return due ? el('small', { class: due.className, textContent: due.text }) : null;
}

/** L3-05: the next adjustment of a running or paused plan, on its row in the list. */
function adjustmentLine(s: TodoService): HTMLElement | null {
  const note = adjustmentRowNote(s, toDateKey(new Date()));
  return note ? el('small', { class: s.nextAdjustment?.date === toDateKey(new Date()) ? 'due due-soon' : 'muted', textContent: note.charAt(0).toUpperCase() + note.slice(1) }) : null;
}

function todoRow(s: TodoService): HTMLElement {
  const date = s.startDate ? `empieza ${s.startDate}` : `comprado ${when(s.createdAt)}`;
  const kept = todoDrafts.get(s.id);
  const draft = !kept || s.state === 'refunded' ? '' : s.state === 'in_review' ? ' · borrador guardado' : kept.version !== undefined ? ` · borrador de la versión ${kept.version}` : '';
  const row = el('div', { class: 'msg wide todo-row', tabIndex: 0, role: 'button' },
    el('strong', { textContent: `${s.test ? '[Prueba] ' : ''}${s.name ?? shortId(s.client)}` }),
    el('small', { class: 'muted', textContent: `${productLabel(s.product, s.weeks)}${renewalNote(s)} · ${date}${s.hasIntake || s.formTooOld ? '' : ' · sin formulario'}${draft} · atiende ${COACHES[coachIdOf(s.coach)].first}` }),
    dueLine(s),
    adjustmentLine(s),
    s.state === 'refunded' ? el('small', { class: 'muted', textContent: refundedNote(s.state, kept !== undefined) ?? '' }) : null,
    // Never two plans at once (audit E9): the server refuses to deliver this one while the other is open.
    s.concurrent ? el('small', { class: 'error', textContent: 'Este cliente ya tiene otro plan abierto: un cliente no puede tener dos planes a la vez. No se puede entregar este hasta que el otro termine o se marque como no viable.' }) : null,
  );
  const open = () => {
    // Always opened again: the client may have corrected the form while it was «en revisión».
    todoForms.delete(s.id);
    todoOpen = s.id;
    todoNotice = '';
    todoProblem = '';
    void renderMain();
  };
  row.onclick = row.onkeydown = (e: Event) => {
    if (e instanceof KeyboardEvent && e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    open();
  };
  return row;
}

/** One purchase: its form (read only), the plan editor while Marcos prepares it, and the two steps out. */
function servicePane(s: TodoService): HTMLElement {
  const back = el('button', { class: 'ghost', textContent: '← Planes por hacer' });
  back.onclick = () => {
    todoOpen = null;
    todoNotice = '';
    todoProblem = '';
    void renderMain();
  };
  const header = el('header', {}, el('h2', { textContent: `${productLabel(s.product, s.weeks)} · ${s.name ?? shortId(s.client)}` }), el('span', { class: 'muted', textContent: `${s.test ? 'Prueba (compra de prueba, no es un cliente real) · ' : ''}${SERVICE_STATE_NAMES[s.state] ?? s.state}` }), back);
  const body = el('div', { class: 'log' }, noticeLine(), coachPicker(s), formCard(s), historyCard(s));
  const buttons: HTMLElement[] = [];
  if (s.state === 'in_review') {
    const due = dueLine(s);
    if (due) body.append(due);
    body.append(planEditor(s), el('p', { class: 'muted', id: 'draft-note', textContent: draftNote }));
    body.append(pdfLanguagePicker(s), pdfOptionsControls());
    const currentPlan = (): PlanContent | null => {
      try {
        return draftToPlan(todoDrafts.get(s.id) ?? emptyDraft(s.weeks), LIBRARY, maxPlanWeeks(s.weeks));
      } catch (e) {
        todoProblem = planProblem(e);
        void renderMain();
        return null;
      }
    };
    // «Ver PDF» (audit point 53): the same PDF the client will get, to check it before delivering.
    const preview = el('button', { class: 'ghost', textContent: 'Ver PDF' });
    preview.onclick = async () => {
      const plan = currentPlan();
      if (!plan) return;
      preview.disabled = true;
      await todoAction('services:previewPdf', s.id, plan, pdfLocaleKnown(s));
      preview.disabled = false;
      if (todoProblem) void renderMain();
    };
    // One action (audit point 51): upload the plan for this purchase and deliver it; the client gets one notice.
    // Its PDF (point 53) is made on this PC and goes with it; «Mi plan» offers «Descargar PDF».
    const deliver = el('button', { textContent: 'Entregar plan' });
    deliver.onclick = async () => {
      const plan = currentPlan();
      if (!plan) return;
      if (!confirm('¿Entregar el plan? Se envía cifrado al cliente con su PDF, recibe un solo aviso sin contenido y puede empezar el día 1 desde «Mi plan». Después ya no se edita desde aquí.')) return;
      deliver.disabled = true;
      await saveDraftNow(s.id);
      let r = await todoAction<{ notified: boolean; pdf: boolean }>('services:deliver', s.id, plan, { locale: pdfLocaleKnown(s) });
      // The PDF could not be made on this PC (nothing was sent): Marcos may deliver the plan without it.
      if (!r && todoProblem.startsWith('No se pudo generar el PDF') && confirm(`${todoProblem}\n\n¿Entregar el plan sin PDF?`)) {
        r = await todoAction<{ notified: boolean; pdf: boolean }>('services:deliver', s.id, plan, { withPdf: false });
      }
      if (r) {
        todoDrafts.delete(s.id);
        todoOpen = null;
        const pdf = r.pdf ? ' con su PDF' : ' sin PDF';
        todoNotice = r.notified ? `Plan entregado${pdf}. El cliente recibió el aviso.` : `Plan entregado${pdf}. No se pudo avisar a su teléfono; lo verá al abrir la app.`;
      }
      void renderMain();
    };
    const notViable = el('button', { class: 'ghost', textContent: 'No viable' });
    notViable.onclick = async () => {
      if (!confirm('¿Marcar como no viable? El reembolso lo hace la tienda, no este programa. Conviene escribirle antes al cliente por el chat para explicarle el motivo. ¿Continuar?')) return;
      if (await todoAction('services:status', s.id, 'not_viable')) {
        todoOpen = null;
        todoNotice = 'Marcado como no viable.';
      }
      void renderMain();
    };
    buttons.push(deliver, preview, notViable);
  } else if (s.state === 'form_pending') {
    body.append(el('p', { class: 'muted', textContent: 'Todavía no ha enviado el formulario. Cuando lo envíe, aparecerá en «Por preparar».' }));
  } else if (s.state === 'delivered' || s.state === 'active' || s.state === 'paused') {
    body.append(adjustmentCard(s));
    versionSection(s, body, buttons);
  } else {
    body.append(el('p', { class: 'muted', textContent: 'Este plan ya no se prepara desde aquí. Para cambios, escríbele por el chat.' }));
  }
  return el('section', { class: 'chat plans-pane' }, header, body, el('div', { class: 'compose' }, el('div', { class: 'row' }, ...buttons, todoError())));
}

/** «Lo atiende» (audit point 65): Marcos or Génesis. Changes the name the client reads, not who can read the plan. */
function coachPicker(s: TodoService): HTMLElement {
  const pick = el('select', { 'aria-label': 'Coach que lo atiende' } as Partial<HTMLSelectElement>);
  for (const id of COACH_IDS) pick.append(el('option', { value: id, textContent: COACHES[id].name }));
  pick.value = coachIdOf(s.coach);
  pick.onchange = async () => {
    const r = await todoAction<{ coach: CoachId }>('services:setCoach', s.id, pick.value);
    if (r) {
      s.coach = r.coach;
      todoNotice = `Ahora lo atiende ${COACHES[r.coach].name}. El cliente lo verá en la app.`;
    }
    void renderMain();
  };
  return el('label', { class: 'muted' }, 'Lo atiende ', pick);
}

/** The language the client filled the form in, once it was opened in this window (null: unknown). */
function formLocaleOf(s: TodoService): 'es' | 'en' | null {
  const f = todoForms.get(s.id);
  return f && typeof f === 'object' ? f.locale ?? null : null;
}

/** Marcos's pick; else the phone's language (push registration); else the form's language; null: the main process finds out. */
const pdfLocaleKnown = (s: TodoService): 'es' | 'en' | null => pdfLocales.get(s.id) ?? s.locale ?? formLocaleOf(s);
const pdfLocaleFor = (s: TodoService): 'es' | 'en' => pdfLocaleKnown(s) ?? 'es';

/** L3-47 and L3-40: the plan PDF's options, kept on this PC by the main process; read once when «Planes por hacer» opens. */
type PdfOptions = { paper: 'letter' | 'a4'; tagged: boolean };
let pdfOptions: PdfOptions = { paper: 'letter', tagged: true };
let pdfOptionsRead = false;

async function loadPdfOptions(): Promise<void> {
  if (pdfOptionsRead) return;
  const res = await window.central.invoke<PdfOptions>('settings:pdfOptions');
  if (res.ok) {
    pdfOptions = res.data;
    pdfOptionsRead = true;
  }
}

/** «Tamaño del papel»: Carta (the usual sheet in the Dominican Republic and the US) or A4, for every plan PDF from this PC. */
function pdfPaperPicker(): HTMLElement {
  const pick = el('select', { 'aria-label': 'Tamaño del papel del PDF' } as Partial<HTMLSelectElement>);
  pick.append(el('option', { value: 'letter', textContent: 'Carta (8,5 × 11 pulgadas)' }), el('option', { value: 'a4', textContent: 'A4 (21 × 29,7 cm)' }));
  pick.value = pdfOptions.paper;
  pick.onchange = async () => {
    if (pick.value !== 'letter' && pick.value !== 'a4') return;
    const r = await call<PdfOptions>('settings:pdfOptions', { paper: pick.value });
    if (r) {
      pdfOptions = r;
      announce(`Los PDF de los planes se harán en tamaño ${r.paper === 'letter' ? 'Carta' : 'A4'}.`);
    } else {
      pick.value = pdfOptions.paper;
      todoProblem = error || 'No se pudo guardar el tamaño del papel.';
      void renderMain();
    }
  };
  return el('label', { class: 'muted' }, 'Tamaño del papel ', pick, ' (se guarda en esta PC; los PDF ya entregados no cambian)');
}

/**
 * L3-40: «PDF accesible»: the PDF is tagged for screen readers (title, language, headings in reading order, the routine
 * table with its headers, an outline to jump between days, the logo marked as decoration). On by default.
 */
function pdfTaggedToggle(): HTMLElement {
  const box = el('input', { type: 'checkbox', checked: pdfOptions.tagged });
  box.onchange = async () => {
    const r = await call<PdfOptions>('settings:pdfOptions', { tagged: box.checked });
    if (r) {
      pdfOptions = r;
      announce(r.tagged ? 'Los PDF de los planes saldrán etiquetados para lectores de pantalla.' : 'Los PDF de los planes saldrán sin etiquetas para lectores de pantalla.');
    } else {
      box.checked = pdfOptions.tagged;
      todoProblem = error || 'No se pudo guardar la opción del PDF.';
      void renderMain();
    }
  };
  return el('div', {},
    el('label', { class: 'muted' }, box, ' PDF accesible: etiquetado para lectores de pantalla (título, idioma, títulos de cada día en orden de lectura, tabla de la rutina con encabezados e índice de días)'),
    pdfOptions.tagged ? null : el('p', { class: 'muted', textContent: 'Sin etiquetas el PDF se ve igual, pero quien usa un lector de pantalla no puede saltar entre los días ni leer la tabla de la rutina con sus encabezados.' }),
  );
}

/** Both options of the plan PDF from this PC: its sheet (L3-47) and whether it is accessible (L3-40). */
function pdfOptionsControls(): HTMLElement {
  return el('div', { class: 'pdf-options' }, pdfPaperPicker(), pdfTaggedToggle());
}

/** The PDF's language: the client's phone language when the server knows it, which Marcos can change. */
function pdfLanguagePicker(s: TodoService): HTMLElement {
  const pick = el('select', { 'aria-label': 'Idioma del PDF' } as Partial<HTMLSelectElement>);
  pick.append(el('option', { value: 'es', textContent: 'Español' }), el('option', { value: 'en', textContent: 'English' }));
  pick.value = pdfLocaleFor(s);
  pick.onchange = () => {
    if (pick.value === 'es' || pick.value === 'en') pdfLocales.set(s.id, pick.value);
  };
  const lang = (l: 'es' | 'en') => (l === 'en' ? 'inglés' : 'español');
  const form = formLocaleOf(s);
  const known = s.locale ? `su teléfono está en ${lang(s.locale)}` : form ? `llenó el formulario en ${lang(form)}` : 'no sabemos su idioma';
  return el('label', { class: 'muted' }, 'Idioma del PDF ', pick, ` (${known})`);
}

/** The version the client has now, by purchase: read when the pane opens (point 48). */
const todoVersions = new Map<string, number | 'pending' | 'failed'>();

/**
 * Point 48, a plan already delivered, active or paused: «Nueva versión» copies the plan as the client has it into a
 * draft of version N+1; Marcos edits it, writes «Qué cambió» and presses «Entregar versión N». The earlier versions
 * stay on the server as they were; the client gets one notice without content.
 */
function versionSection(s: TodoService, body: HTMLElement, buttons: HTMLElement[]): void {
  const draft = todoDrafts.get(s.id);
  const known = todoVersions.get(s.id);
  if (known === undefined) {
    todoVersions.set(s.id, 'pending');
    void call<{ version: number }>('services:currentPlan', s.id).then((r) => {
      todoVersions.set(s.id, r ? r.version : 'failed');
      void renderMain();
    });
  }
  const now = typeof known === 'number' ? `Versión entregada: ${known}.` : known === 'failed' ? 'No se pudo abrir el plan entregado.' : 'Abriendo el plan entregado…';
  body.append(el('p', { class: 'muted', textContent: now }));
  if (!draft || draft.version === undefined) {
    body.append(el('p', { class: 'muted', textContent: 'Para ajustar el plan (cada 28 días, o un cambio menor), crea una versión nueva: el cliente verá la última con tu nota «Qué cambió» y podrá consultar las anteriores.' }));
    const fresh = el('button', { textContent: 'Nueva versión' });
    fresh.onclick = async () => {
      fresh.disabled = true;
      const r = await todoAction<{ version: number; plan: PlanContent }>('services:currentPlan', s.id);
      if (r) {
        todoVersions.set(s.id, r.version);
        todoDrafts.set(s.id, planToDraft(r.plan, r.version + 1));
        await saveDraftNow(s.id);
      }
      void renderMain();
    };
    buttons.push(fresh);
    return;
  }
  body.append(planEditor(s), changesEditor(s, draft), el('p', { class: 'muted', id: 'draft-note', textContent: draftNote }), pdfOptionsControls());
  const deliver = el('button', { textContent: `Entregar versión ${draft.version}` });
  deliver.onclick = async () => {
    let plan: PlanContent;
    try {
      plan = versionDraftToPlan(draft, LIBRARY, maxPlanWeeks(s.weeks));
    } catch (e) {
      todoProblem = planProblem(e);
      return void renderMain();
    }
    if (!confirm(`¿Entregar la versión ${draft.version}? Se envía cifrada al cliente con tu nota «Qué cambió» y su PDF. Recibe un solo aviso sin contenido y conserva las versiones anteriores para consultarlas.`)) return;
    deliver.disabled = true;
    await saveDraftNow(s.id);
    let r = await todoAction<{ notified: boolean; version: number; pdf: boolean }>('services:deliverVersion', s.id, plan, { locale: pdfLocaleKnown(s) });
    // Its PDF (point 53) could not be made on this PC (nothing was sent): Marcos may deliver the version without it.
    if (!r && todoProblem.startsWith('No se pudo generar el PDF') && confirm(`${todoProblem}\n\n¿Entregar la versión sin PDF?`)) {
      r = await todoAction<{ notified: boolean; version: number; pdf: boolean }>('services:deliverVersion', s.id, plan, { withPdf: false });
    }
    if (r) {
      todoDrafts.delete(s.id);
      todoVersions.set(s.id, r.version);
      todoOpen = null;
      const pdf = r.pdf ? ' con su PDF' : ' sin PDF';
      todoNotice = r.notified ? `Versión ${r.version} entregada${pdf}. El cliente recibió el aviso.` : `Versión ${r.version} entregada${pdf}. No se pudo avisar a su teléfono; la verá al abrir «Mi plan».`;
    }
    void renderMain();
  };
  const discard = el('button', { class: 'ghost', textContent: 'Descartar borrador' });
  discard.onclick = async () => {
    if (!confirm('¿Descartar este borrador? El plan entregado no cambia.')) return;
    todoDrafts.delete(s.id);
    await window.central.invoke('drafts:save', s.id, null);
    void renderMain();
  };
  buttons.push(deliver, discard);
}

/** «Qué cambió»: a short note the client sees above the new version (required to deliver it). */
function changesEditor(s: TodoService, draft: PlanDraft): HTMLElement {
  const area = el('textarea', { rows: 3, value: draft.changes ?? '', placeholder: 'Qué cambió, en una o dos frases: «Cambié la cena del martes y subí a 4 series la sentadilla.»', maxLength: CHANGES_MAX });
  area.setAttribute('aria-label', 'Qué cambió');
  area.oninput = () => {
    draft.changes = area.value;
    draftChanged(s.id);
  };
  return el('label', {}, `Qué cambió (versión ${draft.version}) `, area);
}

/** The health form and questionnaire as the client answered them. Decrypted here, once; never sent back. */
function formCard(s: TodoService): HTMLElement {
  if (!s.hasIntake) return el('div', { class: 'msg wide' }, el('p', { class: 'muted', textContent: 'Todavía no hay formulario.' }));
  const cached = todoForms.get(s.id);
  if (cached === undefined) {
    todoForms.set(s.id, 'pending');
    void call<TodoForm>('services:intake', s.id).then((r) => {
      todoForms.set(s.id, r ?? 'failed');
      void renderMain();
    });
  }
  if (cached === undefined || cached === 'pending') return el('div', { class: 'msg wide' }, el('p', { class: 'muted', textContent: 'Abriendo el formulario…' }));
  if (cached === 'failed') return el('div', { class: 'msg wide' }, el('p', { class: 'error', textContent: 'No se pudo abrir el formulario de este cliente.' }));
  const table = el('dl', { class: 'checkin' });
  for (const it of cached.form.items) table.append(el('dt', { textContent: it.pregunta }), el('dd', { textContent: answerText(it.respuesta) }));
  return el('div', { class: 'msg wide todo-form' },
    el('strong', { textContent: '📝 Formulario y cuestionario' }),
    el('small', { class: 'muted', textContent: `Aceptó el aviso de salud el ${when(cached.form.confirmedAt)} · enviado ${when(cached.updatedAt)}` }),
    table,
  );
}

/** How many history lines a plan shows: a short history, the newest first. */
const HISTORY_SHOWN = 8;

/** What the Central did on this plan (Entregar, No viable, coach, versions), newest first: read-only, short. */
function historyCard(s: TodoService): HTMLElement {
  const cached = todoHistory.get(s.id);
  if (cached === undefined) {
    todoHistory.set(s.id, 'pending');
    void call<{ history: AuditEntryView[] }>('services:history', s.id).then((r) => {
      todoHistory.set(s.id, r ? r.history : 'failed');
      void renderMain();
    });
  }
  const box = el('div', { class: 'msg wide' }, el('strong', { textContent: '🕘 Historial' }));
  if (cached === undefined || cached === 'pending') box.append(el('p', { class: 'muted', textContent: 'Cargando el historial…' }));
  else if (cached === 'failed') box.append(el('p', { class: 'error', textContent: 'No se pudo cargar el historial de este plan.' }));
  else if (!cached.length) box.append(el('p', { class: 'muted', textContent: 'Todavía no hay cambios registrados.' }));
  else {
    const list = el('ul', {});
    for (const e of cached.slice(0, HISTORY_SHOWN)) list.append(el('li', { textContent: `${when(e.at)} · ${auditLine(e)}${e.coach && e.action !== 'coach' ? ` · atiende ${COACHES[coachIdOf(e.coach)].first}` : ''}` }));
    box.append(list);
  }
  return box;
}

/**
 * L3-05: «📅 Ajustes cada 28 días» of a delivered, running or paused plan: the days of the adjustment (28, 56), the next one
 * with its date as the server counts it (the same rule as «Mi plan»; none while paused, since the date moves), and the
 * adjustments made so far (the versions delivered, from the plan's history).
 */
function adjustmentCard(s: TodoService): HTMLElement {
  const cached = todoHistory.get(s.id);
  const view = adjustmentView(s, Array.isArray(cached) ? cached : null, toDateKey(new Date()));
  const box = el('div', { class: 'msg wide' }, el('strong', { textContent: '📅 Ajustes cada 28 días' }));
  if (!view.steps.length) {
    box.append(el('p', { class: 'muted', textContent: NO_ADJUSTMENT_TEXT }));
    return box;
  }
  if (view.next) box.append(el('p', { class: view.steps.some((x) => x.status === 'today') ? 'due due-soon' : '', textContent: view.next }));
  const names = { past: 'ya pasó', today: 'hoy', next: 'el próximo', later: 'más adelante' } as const;
  const list = el('ul', { 'aria-label': 'Días de ajuste del plan' } as Partial<HTMLUListElement>);
  for (const step of view.steps) list.append(el('li', { textContent: `Día ${step.day}: ${names[step.status]}` }));
  box.append(list);
  if (s.nextAdjustment === undefined) box.append(el('p', { class: 'muted', textContent: 'El servidor todavía no envía la fecha del próximo ajuste; los días salen de las semanas del plan.' }));
  box.append(el('p', { class: 'muted', textContent: 'Ajustes hechos (versiones entregadas):' }));
  if (cached === undefined || cached === 'pending') box.append(el('p', { class: 'muted', textContent: 'Cargando…' }));
  else if (cached === 'failed') box.append(el('p', { class: 'error', textContent: 'No se pudo cargar el historial de este plan.' }));
  else if (!view.done.length) box.append(el('p', { class: 'muted', textContent: 'Ninguno todavía: el cliente tiene la versión 1.' }));
  else {
    const done = el('ul', { 'aria-label': 'Ajustes hechos' } as Partial<HTMLUListElement>);
    for (const d of view.done) done.append(el('li', { textContent: `Versión ${d.version} · ${when(d.at)}` }));
    box.append(done);
  }
  box.append(el('p', { class: 'muted', textContent: 'Para hacer el ajuste, pulsa «Nueva versión», cambia lo que haga falta y escribe «Qué cambió».' }));
  return box;
}

/** The plan as plain text: title, weeks, notes, and each day with its meals and its routine. */
function planEditor(s: TodoService): HTMLElement {
  let d = todoDrafts.get(s.id);
  if (!d) {
    d = emptyDraft(s.weeks);
    todoDrafts.set(s.id, d);
  }
  const draft = d;
  const changed = () => draftChanged(s.id);
  const title = el('input', { value: draft.title, placeholder: 'Título, por ejemplo «Plan de 4 semanas»', maxLength: 80 });
  title.oninput = () => {
    draft.title = title.value;
    changed();
  };
  // L2-24: new plans are 1, 2 or 3 months (at most 12 weeks); a purchase of the retired 16 weeks keeps 16.
  const weeks = el('input', { type: 'number', value: draft.weeks, min: '1', max: String(maxPlanWeeks(s.weeks)) } as Partial<HTMLInputElement>);
  weeks.setAttribute('aria-label', 'Semanas');
  weeks.oninput = () => {
    draft.weeks = weeks.value;
    changed();
  };
  // 19-dic: macros diarios del plan personalizado (opcional). Con los cuatro escritos, el teléfono del cliente los muestra
  // como su meta mientras el plan esté activo y no puede cambiarlos. Vacíos = el cliente usa sus propios macros.
  const macroInputs = (['kcal', 'protein', 'carbs', 'fat'] as const).map((k) => {
    const names = { kcal: 'Calorías (kcal)', protein: 'Proteína (g)', carbs: 'Carbohidratos (g)', fat: 'Grasa (g)' } as const;
    const input = el('input', { type: 'text', inputMode: 'decimal', maxLength: 8, value: draft.macros?.[k] ?? '' } as Partial<HTMLInputElement>);
    input.setAttribute('aria-label', names[k]);
    input.oninput = () => {
      draft.macros = { ...EMPTY_MACROS, ...draft.macros, [k]: input.value };
      delete draft.macrosDropped; // he is writing them again: the warning has done its job
      changed();
    };
    return el('label', {}, `${names[k]} `, input);
  });
  const notes = el('textarea', { rows: 2, value: draft.notes, placeholder: 'Notas para el cliente (opcional)', maxLength: 3000 });
  notes.oninput = () => {
    draft.notes = notes.value;
    changed();
  };
  // Point 50: start from one of the example plans (ES or EN) of the purchase's line and length (GPT-053: Solo dieta gets only the
  // diet, Solo rutina only the routine, Glúteos only the Glúteos ones; none when the line has none). It replaces what the
  // editor has, after asking.
  // An older server leaves `line` out: the catalogue gives it from the product.
  const choices = templatesFor(s.line ?? lineOf(s.product), s.weeks);
  const picker = el('select', { disabled: !choices.length }) as HTMLSelectElement;
  picker.setAttribute('aria-label', 'Plantilla');
  picker.append(el('option', { value: '', textContent: choices.length ? 'Elige una plantilla…' : 'No hay plantillas para este tipo de plan' }));
  for (const { id, part } of choices) {
    const label = `${PLAN_TEMPLATE_LABELS[id]}${PLAN_TEMPLATE_PART_LABELS[part]}`;
    picker.append(el('option', { value: `${id}|es|${part}`, textContent: `${label} · español` }));
    picker.append(el('option', { value: `${id}|en|${part}`, textContent: `${label} · inglés` }));
  }
  const useTemplate = el('button', { class: 'ghost', textContent: 'Usar plantilla', disabled: !choices.length });
  useTemplate.onclick = () => {
    const [id, locale, part] = picker.value.split('|');
    if (!isPlanTemplateId(id) || (locale !== 'es' && locale !== 'en')) return;
    const chosen = choices.find((c) => c.id === id && c.part === part);
    if (!chosen) return;
    if (draftHasContent(draft) && !confirm('¿Reemplazar lo que tiene este plan por la plantilla? Lo escrito se pierde.')) return;
    const next = templateToDraft(templatePart(planTemplate(id, locale), chosen.part as PlanTemplatePart));
    Object.assign(draft, next);
    changed();
    void renderMain();
  };
  // QA encargo 45: the editor and its days are not scroll boxes of their own (`.log`) inside the pane's body (a `.log`):
  // nested, they shrank to 40 px. They take their full height and the pane's body is the one place that scrolls.
  // L2-24: the exercise lines that will show no video on the phone, said in words (not only a colour), with similar names.
  const videoBox = el('div', { class: 'msg wide' });
  let videoCount = -1;
  const refreshVideoWarnings = () => {
    const warnings = exerciseVideoWarnings(draft, LIBRARY);
    // L3-37: said on the status line only when the number changes, never at each key.
    if (videoCount >= 0 && warnings.length !== videoCount) announce(warnings.length ? `${warnings.length} ${warnings.length === 1 ? 'ejercicio' : 'ejercicios'} sin video en el plan.` : 'Todos los ejercicios del plan tienen video.');
    videoCount = warnings.length;
    videoBox.replaceChildren();
    videoBox.hidden = warnings.length === 0;
    if (!warnings.length) return;
    videoBox.append(el('strong', { textContent: `🎬 ${warnings.length === 1 ? '1 ejercicio sin video' : `${warnings.length} ejercicios sin video`}` }));
    const list = el('ul', {});
    for (const w of warnings) list.append(el('li', { textContent: videoWarningText(w) }));
    videoBox.append(list, el('p', { class: 'muted', textContent: 'El cliente ve el nombre y las fotos que haya, sin video. No impide entregar el plan.' }));
  };
  refreshVideoWarnings();
  const days = el('div', { class: 'plan-days' });
  // L3-26: the lists the day pickers offer, once per editor: the app's food catalogue (in the plan's language) and its
  // exercise library, each exercise with what the phone will show (video or not).
  const locale = pdfLocaleFor(s);
  const foodList = el('datalist', { id: 'plan-foods' });
  for (const f of [...FOOD_CATALOG].sort((a, b) => (locale === 'en' ? a.en.localeCompare(b.en, 'en') : a.es.localeCompare(b.es, 'es')))) foodList.append(el('option', { value: locale === 'en' ? f.en : f.es }));
  const exerciseList = el('datalist', { id: 'plan-exercises' });
  const seenNames = new Set<string>();
  for (const e of [...LIBRARY].sort((a, b) => a.name.localeCompare(b.name, 'es'))) {
    if (seenNames.has(e.name)) continue;
    seenNames.add(e.name);
    exerciseList.append(el('option', { value: e.name, label: `${e.name} · ${exerciseVideoLabel(e.id)}` }));
  }
  days.append(foodList, exerciseList);
  draft.days.forEach((day, i) => days.append(dayEditor(s.id, draft, day, i, locale, () => {
    changed();
    refreshVideoWarnings();
  })));
  const addDay = el('button', { class: 'ghost', textContent: 'Añadir día' });
  addDay.onclick = () => {
    draft.days.push(emptyDay(draft.days.length + 1));
    changed();
    void renderMain();
  };
  // L3-27: «Copiar semana» copies a block of 7 days (days 1–7, 8–14…) at the end of this draft, after asking.
  const weekPick = el('select', {}) as HTMLSelectElement;
  weekPick.setAttribute('aria-label', 'Semana que se copia');
  for (let w = 0; w < draftWeeks(draft); w++) {
    const last = Math.min(draft.days.length, (w + 1) * WEEK_DAYS);
    weekPick.append(el('option', { value: String(w), textContent: `Semana ${w + 1} (días ${w * WEEK_DAYS + 1}–${last})` }));
  }
  const copyWeekButton = el('button', { class: 'ghost', textContent: 'Copiar semana' });
  copyWeekButton.onclick = () => {
    const w = Number(weekPick.value);
    const first = w * WEEK_DAYS + 1;
    const last = Math.min(draft.days.length, (w + 1) * WEEK_DAYS);
    applyCopy(s.id, draft, copyWeek(draft, w), `¿Copiar la semana ${w + 1} (días ${first} a ${last}) al final del plan? Se añaden ${last - first + 1} días al borrador; puedes cambiarlos o quitarlos después.`);
  };
  return el('div', { class: 'plan-editor' },
    el('h2', { textContent: 'Plan' }),
    el('div', { class: 'row' }, picker, useTemplate),
    el('p', { class: 'muted', textContent: 'Las plantillas son ejemplos para adultos: adáptalas a tu cliente (porciones, ejercicios y semanas) antes de entregar.' }),
    el('label', {}, 'Título ', title),
    el('label', {}, 'Semanas ', weeks),
    el('p', { class: 'muted', textContent: 'Macros diarios del plan (opcional): escribe los cuatro o ninguno. Si los escribes, el cliente verá estos macros como su meta mientras el plan esté activo y no podrá cambiarlos.' }),
    ...(draft.macrosDropped ? [el('p', { class: 'warn', textContent: 'Ojo: el plan anterior tenía macros que no eran válidos (calorías entre 800 y 8000, proteína hasta 500 g, carbohidratos hasta 1000 g, grasa hasta 400 g) y el teléfono del cliente nunca los aplicó. Si quieres que su meta quede fija, escríbelos otra vez aquí.' })] : []),
    el('div', { class: 'row' }, ...macroInputs),
    el('label', {}, 'Notas ', notes),
    days,
    videoBox,
    el('div', { class: 'row' }, addDay, weekPick, copyWeekButton),
    el('p', { class: 'muted', textContent: `«Copiar semana» copia un bloque de ${WEEK_DAYS} días (días 1 a ${WEEK_DAYS}, ${WEEK_DAYS + 1} a ${2 * WEEK_DAYS}…) al final. Un plan tiene como máximo 31 días.` }),
  );
}

/** L3-27: applies a «Duplicar día» or «Copiar semana» to the draft, after Marcos confirms; says why when it cannot. */
function applyCopy(serviceId: string, draft: PlanDraft, result: CopyResult, question: string): void {
  if (!result.ok) {
    todoProblem = result.why;
    return void renderMain();
  }
  if (!confirm(question)) return;
  Object.assign(draft, result.draft);
  todoProblem = '';
  todoNotice = result.added === 1 ? 'Día duplicado en el borrador.' : `${result.added} días copiados al final del borrador.`;
  draftChanged(serviceId);
  void renderMain();
}

function dayEditor(serviceId: string, draft: PlanDraft, day: DayDraft, i: number, locale: 'es' | 'en', onChange: () => void): HTMLElement {
  // L3-26: the day's approximate totals (catalogue foods in grams), redrawn at each change; they go in the day note on delivery.
  const totals = el('p', { class: 'muted day-totals' });
  const refreshTotals = () => (totals.textContent = dayTotalsText(dayTotals(day)));
  const changed = () => {
    onChange();
    refreshTotals();
  };
  refreshTotals();
  const label = el('input', { value: day.label, maxLength: 120 });
  label.setAttribute('aria-label', `Nombre del día ${i + 1}`);
  label.oninput = () => {
    day.label = label.value;
    changed();
  };
  const remove = el('button', { class: 'ghost', textContent: 'Quitar día' });
  remove.onclick = () => {
    draft.days.splice(i, 1);
    changed();
    void renderMain();
  };
  // L3-27: «Duplicar día» puts a copy of this day (meals, routine, note) right after it, after asking.
  const duplicate = el('button', { class: 'ghost', textContent: 'Duplicar día' });
  duplicate.setAttribute('aria-label', `Duplicar el día ${i + 1}`);
  duplicate.onclick = () => applyCopy(serviceId, draft, duplicateDay(draft, i), `¿Duplicar el día ${i + 1} («${day.label.trim() || 'sin nombre'}»)? La copia va justo después, en el borrador.`);
  const box = el('div', { class: 'msg wide' }, el('div', { class: 'row' }, label, duplicate, remove));
  const mealAreas = new Map<string, HTMLTextAreaElement>();
  for (const meal of PLAN_MEALS) {
    const area = el('textarea', { rows: 2, value: day.meals[meal], placeholder: 'Una línea por alimento: Mangú — 150 g (o elígelo de la lista)', maxLength: 3000 });
    area.setAttribute('aria-label', `${meal} del día ${i + 1}`);
    area.oninput = () => {
      day.meals[meal] = area.value;
      changed();
    };
    mealAreas.set(meal, area);
    box.append(el('strong', { textContent: meal }), area);
  }
  box.append(foodPicker(day, i, locale, mealAreas, changed));
  const routine = el('textarea', { rows: 4, value: day.exercises, placeholder: 'Una línea por ejercicio: Sentadilla 4x12 descanso 60 s', maxLength: 3000 });
  routine.setAttribute('aria-label', `Rutina del día ${i + 1}`);
  routine.oninput = () => {
    day.exercises = routine.value;
    changed();
  };
  box.append(el('strong', { textContent: 'Rutina' }), routine, exercisePicker(day, i, routine, changed));
  const note = el('textarea', { rows: 2, value: day.note ?? '', placeholder: 'Nota del día (opcional): totales aproximados, indicaciones…', maxLength: 1000 });
  note.setAttribute('aria-label', `Nota del día ${i + 1}`);
  note.oninput = () => {
    day.note = note.value;
    changed();
  };
  box.append(el('strong', { textContent: 'Nota del día' }), note, totals);
  return box;
}

/**
 * L3-26: «Añadir alimento»: a food of the app's catalogue, in grams, added as one line of the chosen meal
 * («Mangú — 150 g»). The text box stays: anything typed by hand is kept, and lines not in the list are simply not summed.
 */
function foodPicker(day: DayDraft, i: number, locale: 'es' | 'en', areas: Map<string, HTMLTextAreaElement>, changed: () => void): HTMLElement {
  const meal = el('select', {});
  meal.setAttribute('aria-label', `Comida del día ${i + 1} donde se añade`);
  for (const m of PLAN_MEALS) meal.append(el('option', { value: m, textContent: m }));
  const food = el('input', { placeholder: 'Alimento de la lista' });
  food.setAttribute('list', 'plan-foods');
  food.setAttribute('aria-label', `Alimento de la lista para el día ${i + 1}`);
  const grams = el('input', { type: 'number', value: '100', min: '1', max: '1000' });
  grams.setAttribute('aria-label', `Gramos del alimento, día ${i + 1}`);
  const line = el('small', { class: 'muted' });
  const add = el('button', { class: 'ghost', textContent: '+ Alimento' });
  add.setAttribute('aria-label', `Añadir el alimento al día ${i + 1}`);
  add.onclick = () => {
    const name = food.value.trim().toLowerCase();
    const hit = FOOD_CATALOG.find((f) => f.es.toLowerCase() === name || f.en.toLowerCase() === name);
    const g = Math.round(Number(grams.value));
    if (!hit) return say(line, 'Elige un alimento de la lista (o escríbelo a mano en la comida).', 'error');
    if (!(g >= 1 && g <= 1000)) return say(line, 'Los gramos deben ir de 1 a 1000.', 'error');
    const slot = meal.value as (typeof PLAN_MEALS)[number];
    day.meals[slot] = appendLine(day.meals[slot], catalogFoodLine(hit, g, locale));
    const area = areas.get(slot);
    if (area) area.value = day.meals[slot];
    food.value = '';
    say(line, `Añadido a ${slot}: ${catalogFoodLine(hit, g, locale)}.`, 'muted');
    changed();
  };
  return el('div', { class: 'row picker' }, meal, food, grams, el('span', { textContent: 'g' }), add, line);
}

/**
 * L3-26: «Añadir ejercicio»: an exercise of the app's library as one routine line («Sentadilla 3x12 descanso 60 s»).
 * Its id goes in the plan (draftToPlan), so the phone shows its video; the list says which have none (L2-24).
 */
function exercisePicker(day: DayDraft, i: number, routine: HTMLTextAreaElement, changed: () => void): HTMLElement {
  const name = el('input', { placeholder: 'Ejercicio de la biblioteca' });
  name.setAttribute('list', 'plan-exercises');
  name.setAttribute('aria-label', `Ejercicio de la biblioteca para el día ${i + 1}`);
  const sets = el('input', { type: 'number', value: '3', min: '1', max: '20' });
  sets.setAttribute('aria-label', `Series, día ${i + 1}`);
  const reps = el('input', { value: '12', maxLength: 20 });
  reps.setAttribute('aria-label', `Repeticiones, día ${i + 1}`);
  reps.style.maxWidth = '90px';
  const rest = el('input', { value: '60 s', maxLength: 20 });
  rest.setAttribute('aria-label', `Descanso, día ${i + 1}`);
  rest.style.maxWidth = '90px';
  const line = el('small', { class: 'muted' });
  const add = el('button', { class: 'ghost', textContent: '+ Ejercicio' });
  add.setAttribute('aria-label', `Añadir el ejercicio al día ${i + 1}`);
  add.onclick = () => {
    const typed = name.value.trim().toLowerCase();
    const hit = LIBRARY.find((e) => e.name.toLowerCase() === typed);
    if (!hit) return say(line, 'Elige un ejercicio de la biblioteca (o escríbelo a mano en la rutina).', 'error');
    const text = libraryExerciseLine(hit.name, Number(sets.value) || 3, reps.value, rest.value);
    day.exercises = appendLine(day.exercises, text);
    routine.value = day.exercises;
    name.value = '';
    say(line, `Añadido: ${text} (${exerciseVideoLabel(hit.id)}).`, 'muted');
    changed();
  };
  return el('div', { class: 'row picker' }, name, sets, el('span', { textContent: 'x' }), reps, el('span', { textContent: 'descanso' }), rest, add, line);
}
