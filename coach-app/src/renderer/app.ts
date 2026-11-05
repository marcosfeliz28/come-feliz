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
let view: 'chat' | 'plans' = 'chat';
let section: 'clients' | 'challenge' = 'clients';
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
      view = 'chat';
      section = 'clients';
      void renderMain();
    };
    list.append(item);
  }
  const side = el('aside', { class: 'side' },
    el('header', {}, el('h1', { textContent: 'Clientes' }), el('span', { class: 'muted', textContent: threads.length ? `${threads.length} con chat` : 'Todavía nadie te ha escrito.' }), challengeButton()),
    list,
  );
  const right = section === 'challenge' ? await challengePane() : current ? await (view === 'plans' ? plansPane(current) : chatPane(current)) : el('section', { class: 'empty' }, el('p', { textContent: error || 'Elige un cliente para ver su chat.' }));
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
    el('header', {}, el('h2', { textContent: t.name ?? shortId(t.client) }), name, plansButton()),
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


/* ---------- plans per client: diets and routines (batch C6) ---------- */

type Item = { food: string; amount: string };
type Day = { label: string; meals?: { name: string; items: Item[] }[]; exercises?: { name: string; sets: string; reps: string; rest?: string }[] };
type Plan = { v: 1; kind: 'diet' | 'routine'; title: string; notes?: string; days: Day[] };
type StoredPlan = { id: string; updatedAt: number; ok: boolean; plan?: Plan };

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
    const row = el('div', { class: 'msg' }, el('strong', { textContent: p.ok ? `${p.plan!.kind === 'diet' ? '🍽 Dieta' : '🏋 Rutina'}: ${p.plan!.title}` : 'No se pudo leer este plan.' }), el('small', { textContent: `Actualizado ${when(p.updatedAt)}` }));
    if (p.ok) {
      const edit = el('button', { class: 'ghost', textContent: 'Editar' });
      edit.onclick = () => {
        editing = { id: p.id, plan: p.plan! };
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
  title.oninput = () => (p.title = title.value);
  const notes = el('textarea', { rows: 2, value: p.notes ?? '', placeholder: 'Notas para el cliente (opcional)', maxLength: 3000 });
  notes.oninput = () => (p.notes = notes.value || undefined);
  const days = el('div', { class: 'log' });
  p.days.forEach((d, i) => {
    const label = el('input', { value: d.label, maxLength: 120 });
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
        area.oninput = () => (meal.items = parseFoods(area.value));
        box.append(el('strong', { textContent: meal.name }), area);
      }
    } else {
      const area = el('textarea', { rows: 6, value: exerciseText(d), placeholder: 'Una línea por ejercicio: Sentadilla 4x12 descanso 60 s' });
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


/* ---------- the 21-day challenge for everyone (batch C7) ---------- */

type TItem = { food: string; grams: number };
type TMeal = { meal: 'breakfast' | 'lunch' | 'snack' | 'dinner'; items: TItem[] };
type TRoutine = { exercise: string; sets: number; reps?: number; seconds?: number; minutes?: number; perSide?: boolean };
type TDay = { rest: boolean; meals: TMeal[]; routine: TRoutine[] };
type Template = { v: 1; id: string; title: string; cut: TDay[]; bulk?: TDay[] };
type Catalog = { template: Template; source: 'published' | 'example'; foods: { id: string; name: string }[]; exercises: { id: string; name: string }[] };

const MEAL_NAMES: Record<TMeal['meal'], string> = { breakfast: 'Desayuno', lunch: 'Almuerzo', snack: 'Merienda', dinner: 'Cena' };
let challenge: Catalog | null = null;
let challengeDay = 1;

function challengeButton(): HTMLElement {
  const b = el('button', { class: 'ghost', textContent: '🏆 Reto de 21 días' });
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
  // One editable set of days (Secado); Aumento eats more of the same, as in the app.
  delete t.bulk;
  const day = t.cut[challengeDay - 1]!;
  const foodName = new Map(c.foods.map((f) => [f.id, f.name]));
  const foodId = new Map(c.foods.map((f) => [f.name, f.id]));
  const list = el('datalist', { id: 'foods' });
  for (const f of c.foods) list.append(el('option', { value: f.name }));

  const title = el('input', { value: t.title, maxLength: 80 });
  title.oninput = () => (t.title = title.value);
  const picker = el('div', { class: 'row' });
  for (let d = 1; d <= 21; d++) {
    const b = el('button', { class: d === challengeDay ? '' : 'ghost', textContent: String(d) });
    b.onclick = () => {
      challengeDay = d;
      void renderMain();
    };
    picker.append(b);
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
        food.setAttribute('list', 'foods');
        food.onchange = () => {
          const id = foodId.get(food.value);
          if (id) it.food = id;
          else food.value = foodName.get(it.food) ?? '';
        };
        const grams = el('input', { type: 'number', value: String(it.grams), min: '1', max: '1000' });
        grams.style.maxWidth = '90px';
        grams.onchange = () => (it.grams = Math.max(1, Math.min(1000, Math.round(Number(grams.value) || 1))));
        const del = el('button', { class: 'ghost', textContent: 'Quitar' });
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
      for (const e of c.exercises) ex.append(el('option', { value: e.id, textContent: e.name, selected: e.id === r.exercise }));
      ex.onchange = () => (r.exercise = ex.value);
      const sets = el('input', { type: 'number', value: String(r.sets), min: '1', max: '10' });
      sets.style.maxWidth = '70px';
      sets.onchange = () => (r.sets = Math.max(1, Math.min(10, Math.round(Number(sets.value) || 1))));
      const unit = el('select', {});
      for (const [v, label] of [['reps', 'repeticiones'], ['seconds', 'segundos'], ['minutes', 'minutos']] as const) {
        unit.append(el('option', { value: v, textContent: label, selected: r[v] !== undefined }));
      }
      const amount = el('input', { type: 'number', value: String(r.reps ?? r.seconds ?? r.minutes ?? 10), min: '1' });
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
    el('header', {}, el('h2', { textContent: 'Reto de 21 días' }), el('span', { class: 'muted', textContent: c.source === 'published' ? 'Versión publicada' : 'Ejemplo (todavía no has publicado)' }), back),
    el('div', { class: 'log' }, list, el('label', {}, 'Título ', title), picker, el('h2', { textContent: `Día ${challengeDay}` }), el('label', {}, rest, ' Día de descanso activo'), meals, routine, el('p', { class: 'muted', textContent: 'Las cantidades son para Secado; Aumento come un 30 % más de lo mismo, como hasta ahora.' })),
    el('div', { class: 'compose' }, el('div', { class: 'row' }, publish, errorLine())),
  );
}

export {};
