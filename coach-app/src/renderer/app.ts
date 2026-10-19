/*
 * Central de Marcos, the window (docs/CENTRAL_COACH.md, batch C4). Plain DOM, no remote code. It never sees the
 * keys: it asks the main process through window.central (preload.ts). Everything a client wrote is put on screen
 * with textContent, never as HTML.
 */
type Result<T> = { ok: true; data: T } | { ok: false; error: string };
type Central = { invoke<T>(channel: string, ...args: unknown[]): Promise<Result<T>>; onChanged(fn: () => void): void };
declare global {
  interface Window {
    central: Central;
  }
}

type Thread = { client: string; clientKey: string; lastAt: number | null; unread: number; name: string | null };
type Msg = { seq: number; sender: 'client' | 'coach'; kind: 'text' | 'audio'; createdAt: number; ok: boolean; text?: string; audio?: { type: string; seconds: number; base64: string } };

const root = document.getElementById('app')!;
let threads: Thread[] = [];
let current: Thread | null = null;
let error = '';

function el<K extends keyof HTMLElementTagNameMap>(tag: K, props: Partial<HTMLElementTagNameMap[K]> & { class?: string } = {}, ...children: (Node | string | null)[]) {
  const node = document.createElement(tag);
  const { class: cls, ...rest } = props;
  Object.assign(node, rest);
  if (cls) node.className = cls;
  for (const c of children) if (c !== null) node.append(c);
  return node;
}

async function call<T>(channel: string, ...args: unknown[]): Promise<T | null> {
  const res = await window.central.invoke<T>(channel, ...args);
  if (!res.ok) {
    error = res.error;
    return null;
  }
  error = '';
  return res.data;
}

const when = (ms: number | null) => (ms ? new Date(ms).toLocaleString('es-DO', { dateStyle: 'short', timeStyle: 'short' }) : '');
const shortId = (id: string) => `Cliente ${id.slice(-6)}`;

/* ---------- first run: key, public keys, backup ---------- */

async function setup(): Promise<void> {
  const status = await call<{ hasKeys: boolean; backupDone: boolean; encryption: boolean }>('setup:status');
  if (!status) return renderError();
  if (!status.encryption) {
    root.replaceChildren(el('div', { class: 'card' }, el('h1', { textContent: 'No se puede guardar la llave' }), el('p', { textContent: 'Este equipo no ofrece la protección del sistema para guardar la llave. Usa una cuenta de Windows con contraseña.' })));
    return;
  }
  if (!status.hasKeys) return renderWelcome();
  if (!status.backupDone) return renderBackup();
  await renderMain();
}

function renderWelcome(): void {
  const create = el('button', { textContent: 'Crear la llave de este programa' });
  const restore = el('button', { textContent: 'Ya tengo una copia de la llave', class: 'ghost' });
  const phrase = el('input', { type: 'password', placeholder: 'Frase de la copia', autocomplete: 'off' });
  create.onclick = async () => {
    if ((await call('setup:create')) !== null) renderBackup();
    else renderError();
  };
  restore.onclick = async () => {
    const r = await call<{ restored: boolean }>('setup:restore', phrase.value);
    if (r?.restored) void renderMain();
    else renderError();
  };
  root.replaceChildren(
    el('div', { class: 'card' },
      el('h1', { textContent: 'Central de Marcos' }),
      el('p', { textContent: 'Este programa guarda la llave que abre los mensajes de tus clientes. Solo existe en esta PC: ni el servidor ni nadie más puede leerlos.' }),
      create,
      el('p', { class: 'muted', textContent: 'Si ya la creaste en otra PC, abre su copia:' }),
      phrase,
      restore,
      errorLine(),
    ),
  );
}

async function renderBackup(): Promise<void> {
  const pub = await call<{ COACH_APP_PUBLIC_KEY: string; COACH_BOX_KEY: string; safetyCode: string }>('setup:publicKeys');
  const a = el('input', { type: 'password', placeholder: 'Frase de al menos 12 caracteres', autocomplete: 'new-password' });
  const b = el('input', { type: 'password', placeholder: 'Repite la frase', autocomplete: 'new-password' });
  const save = el('button', { textContent: 'Guardar la copia de la llave' });
  save.onclick = async () => {
    if (a.value !== b.value) {
      error = 'Las dos frases no son iguales.';
      return void renderBackup();
    }
    const r = await call<{ saved: boolean }>('setup:backup', a.value);
    if (r?.saved) void renderMain();
    else renderError();
  };
  root.replaceChildren(
    el('div', { class: 'card' },
      el('h1', { textContent: 'Guarda una copia de la llave' }),
      el('p', { textContent: 'Si pierdes esta PC sin copia, nadie podrá recuperar los mensajes, ni siquiera Claude. Guarda la copia en un USB o en tu nube, y la frase en un lugar distinto.' }),
      a, b, save,
      el('h2', { textContent: 'Para el servidor (no son secretas)' }),
      el('p', { class: 'muted', textContent: 'Pásaselas a Claude para encender el chat:' }),
      el('div', { class: 'code', textContent: `COACH_APP_PUBLIC_KEY = ${pub?.COACH_APP_PUBLIC_KEY ?? ''}` }),
      el('div', { class: 'code', textContent: `COACH_BOX_KEY = ${pub?.COACH_BOX_KEY ?? ''}` }),
      el('p', { class: 'muted', textContent: `Código de seguridad: ${pub?.safetyCode ?? ''}` }),
      errorLine(),
    ),
  );
}

/* ---------- clients and chat ---------- */

async function renderMain(): Promise<void> {
  threads = (await call<Thread[]>('chat:threads')) ?? threads;
  const list = el('ul', { role: 'list' });
  for (const t of threads) {
    const item = el('li', { tabIndex: 0 }, el('span', { textContent: t.name ?? shortId(t.client) }), t.unread ? el('span', { class: 'badge', textContent: String(t.unread) }) : null);
    item.setAttribute('aria-current', String(current?.client === t.client));
    item.onclick = item.onkeydown = (e: Event) => {
      if (e instanceof KeyboardEvent && e.key !== 'Enter') return;
      current = t;
      void renderMain();
    };
    list.append(item);
  }
  const side = el('aside', { class: 'side' },
    el('header', {}, el('h1', { textContent: 'Clientes' }), el('span', { class: 'muted', textContent: threads.length ? `${threads.length} con chat` : 'Todavía nadie te ha escrito.' })),
    list,
  );
  const right = current ? await chatPane(current) : el('section', { class: 'empty' }, el('p', { textContent: error || 'Elige un cliente para ver su chat.' }));
  root.replaceChildren(el('div', { class: 'layout' }, side, right));
}

async function chatPane(t: Thread): Promise<HTMLElement> {
  const res = await call<{ messages: Msg[]; clientKey: string }>('chat:messages', t.client, 0);
  const log = el('div', { class: 'log' });
  for (const m of res?.messages ?? []) log.append(bubble(m));

  const name = el('input', { value: t.name ?? '', placeholder: 'Nombre para reconocerlo', 'aria-label': 'Nombre del cliente' } as Partial<HTMLInputElement>);
  name.onchange = async () => {
    await call('clients:name', t.client, name.value);
    void renderMain();
  };
  const text = el('textarea', { rows: 3, placeholder: 'Escribe tu respuesta…', maxLength: 4000 });
  const send = el('button', { textContent: 'Enviar' });
  send.onclick = async () => {
    if (!text.value.trim()) return;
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

  setTimeout(() => (log.scrollTop = log.scrollHeight));
  return el('section', { class: 'chat' },
    el('header', {}, el('h2', { textContent: t.name ?? shortId(t.client) }), name),
    log,
    el('div', { class: 'compose' }, text, send, el('div', { class: 'row' }, record, whatsapp, errorLine())),
  );
}

function bubble(m: Msg): HTMLElement {
  const box = el('div', { class: `msg ${m.sender}` });
  if (!m.ok) box.append(el('em', { textContent: 'No se pudo leer este mensaje.' }));
  else if (m.text !== undefined) box.append(m.text);
  else if (m.audio) {
    const bin = atob(m.audio.base64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const player = el('audio', { controls: true, src: URL.createObjectURL(new Blob([bytes], { type: m.audio.type })) });
    box.append(player, ` ${Math.round(m.audio.seconds)} s`);
  }
  box.append(el('small', { textContent: `${m.sender === 'coach' ? 'Tú' : 'Cliente'} · ${when(m.createdAt)}` }));
  return box;
}

/** Voice note: up to 2 minutes, in MP4/AAC when the system allows it (iPhone plays it), else WebM. */
function recorder(t: Thread): HTMLElement {
  const button = el('button', { class: 'ghost', textContent: '🎙 Grabar audio' });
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
      if (seconds >= 1) await call('chat:sendAudio', t.client, t.clientKey, type, seconds, bytes);
      void renderMain();
    };
    started = Date.now();
    rec.start();
    stopTimer = window.setTimeout(() => rec?.stop(), 120_000);
    button.textContent = '⏹ Parar y enviar';
  };
  return button;
}

function errorLine(): HTMLElement {
  return el('p', { class: 'error', role: 'alert', textContent: error });
}

function renderError(): void {
  void setup();
}

window.central.onChanged(() => {
  if (document.activeElement?.tagName === 'TEXTAREA' || document.activeElement?.tagName === 'INPUT') return;
  void renderMain();
});
void setup();

export {};
