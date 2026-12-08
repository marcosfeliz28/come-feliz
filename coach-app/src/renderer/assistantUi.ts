/*
 * Central de Marcos, the window's part of Marcos's assistant (docs/ASISTENTE_COACH_CLAUDE.md). Plain DOM like the
 * rest; every text from Claude goes in with textContent. Nothing here sends a message to a client.
 */
import { announce } from './a11y';

type Make = <K extends keyof HTMLElementTagNameMap>(tag: K, props?: Partial<HTMLElementTagNameMap[K]> & { class?: string }, ...children: (Node | string | null)[]) => HTMLElementTagNameMap[K];
export type Ui = {
  el: Make;
  call<T>(channel: string, ...args: unknown[]): Promise<T | null>;
  error(): string;
  open(client: string): void;
};

const REASON: Record<string, string> = { crisis: '🚨 Urgente', flagged: '🙋 Para ti', waiting: '💬 Esperando', plan_ending: '📅 Plan por terminar', quiet: '🌙 Sin noticias' };

/** «Sugerir respuesta» and «Resumen del cliente», under the message box of a chat. */
export function assistBar(ui: Ui, clientId: string, box: HTMLTextAreaElement): HTMLElement {
  const { el } = ui;
  const out = el('div', { class: 'assist-out' });
  const suggest = el('button', { class: 'ghost', textContent: '✨ Sugerir respuesta' });
  const summary = el('button', { class: 'ghost', textContent: '🧾 Resumen del cliente' });
  const withNotes = el('input', { type: 'checkbox', checked: false });
  const notesLabel = el('label', { class: 'row' }, withNotes, 'Incluir mis notas privadas de este cliente (solo en esta petición)');
  // «No usar el asistente con este cliente»: allowed by default; when ticked, nothing of this chat goes to the server assistant.
  const exclude = el('input', { type: 'checkbox', checked: false });
  let excluded = false;
  const excludeLabel = el('label', { class: 'row' }, exclude, 'No usar el asistente con este cliente');
  const lock = () => {
    suggest.disabled = summary.disabled = excluded;
    withNotes.disabled = excluded;
  };
  void ui.call<{ excluded: boolean }>('assistant:isExcluded', clientId).then((r) => {
    excluded = r?.excluded === true;
    exclude.checked = excluded;
    lock();
  });
  exclude.onchange = async () => {
    const r = await ui.call<{ excluded: boolean }>('assistant:setExcluded', clientId, exclude.checked);
    excluded = r ? r.excluded : !exclude.checked;
    exclude.checked = excluded;
    lock();
  };
  const busy = (on: boolean, what: string) => {
    suggest.disabled = summary.disabled = on || excluded;
    if (on) out.replaceChildren(el('small', { class: 'muted', textContent: what }));
    if (on) announce(what);
  };

  suggest.onclick = async () => {
    const hint = box.value.trim();
    busy(true, 'Claude está escribiendo un borrador…');
    const r = await ui.call<{ draft: string; warnings: string[] }>('assistant:draft', clientId, hint, withNotes.checked);
    busy(false, '');
    if (!r) return void out.replaceChildren(el('small', { class: 'error', role: 'alert', textContent: ui.error() }));
    box.value = r.draft;
    announce('Borrador de Claude en tu caja. No se ha enviado nada.');
    box.focus();
    out.replaceChildren(
      el('small', { class: 'muted', textContent: 'Borrador de Claude en tu caja: edítalo a tu gusto. No se ha enviado nada.' }),
      ...r.warnings.map((w) => el('small', { class: 'error', textContent: w })),
    );
  };

  summary.onclick = async () => {
    busy(true, 'Claude está preparando el resumen…');
    const r = await ui.call<{ summary: string; actions: string[] }>('assistant:summary', clientId, withNotes.checked);
    busy(false, '');
    if (!r) return void out.replaceChildren(el('small', { class: 'error', role: 'alert', textContent: ui.error() }));
    announce('Resumen listo, debajo de los botones.');
    const actions = el('ol', {});
    for (const a of r.actions) actions.append(el('li', { textContent: a }));
    out.replaceChildren(el('div', { class: 'msg wide' }, el('strong', { textContent: 'Resumen' }), el('p', { textContent: r.summary }), r.actions.length ? el('strong', { textContent: 'Próximos pasos' }) : null, r.actions.length ? actions : null, el('small', { class: 'muted', textContent: 'Lo escribió Claude con lo que hay en este chat: revísalo.' })));
  };
  return el('div', { class: 'assist' }, el('div', { class: 'row' }, suggest, summary), excludeLabel, notesLabel, el('small', { class: 'muted', textContent: 'Al pulsar, los últimos mensajes de este chat se envían a Claude (Anthropic) sin el nombre ni los datos de contacto del cliente. Tus notas privadas NO se envían salvo que marques la casilla.' }), out);
}

/** The assistant's page: «Clientes para hoy», the switch of the automatic basic answers and Marcos's own FAQ. */
export async function assistantPane(ui: Ui): Promise<HTMLElement> {
  const { el } = ui;
  const settings = (await ui.call<{ auto: boolean; faq: string }>('assistant:settings')) ?? { auto: false, faq: '' };
  const today = (await ui.call<{ client: string; name: string | null; reason: string; detail: string }[]>('assistant:today')) ?? [];

  const list = el('div', { class: 'log' });
  if (!today.length) list.append(el('p', { class: 'muted', textContent: ui.error() || 'Nadie te necesita hoy. 🎉' }));
  for (const i of today) {
    const row = el('div', { class: 'msg wide today', tabIndex: 0 }, el('strong', { textContent: `${REASON[i.reason] ?? ''} · ${i.name ?? `Cliente ${i.client.slice(-6)}`}` }), el('small', { textContent: i.detail }));
    row.onclick = row.onkeydown = (e: Event) => {
      if (e instanceof KeyboardEvent && e.key !== 'Enter') return;
      ui.open(i.client);
    };
    list.append(row);
  }

  const status = el('small', { class: 'muted' });
  const auto = el('input', { type: 'checkbox', checked: settings.auto });
  auto.id = 'assistant-auto';
  auto.onchange = async () => {
    const r = await ui.call<{ auto: boolean }>('assistant:setAuto', auto.checked);
    auto.checked = r?.auto ?? !auto.checked;
    status.textContent = r ? (r.auto ? 'Encendidas.' : 'Apagadas.') : ui.error();
  };
  const faq = el('textarea', { rows: 8, value: settings.faq, maxLength: 6000, placeholder: 'Una respuesta por línea, con título. Ejemplo:\nFotos: ...\nHorarios de chequeo: ...\nPagos y planes: ...' });
  faq.setAttribute('aria-label', 'Preguntas frecuentes');
  const saveFaq = el('button', { textContent: 'Guardar mis respuestas básicas' });
  saveFaq.onclick = async () => {
    const r = await ui.call<{ faq: string }>('assistant:setFaq', faq.value);
    status.textContent = r ? 'Guardado en esta PC.' : ui.error();
  };

  return el('section', { class: 'chat' },
    el('header', {}, el('h2', { textContent: 'Asistente de Marcos' })),
    el('div', { class: 'log' },
      el('h2', { textContent: 'Clientes para hoy' }),
      list,
      el('h2', { textContent: 'Respuestas automáticas básicas' }),
      el('label', { class: 'row' }, auto, 'Responder automáticamente solo lo básico (apagado por defecto)'),
      el('p', { class: 'muted', textContent: 'Solo preguntas de uso de la app, horarios, cómo enviar fotos y estado de pagos o planes, y únicamente con lo que escribas abajo. Todo lo de salud, dolor, lesiones, medicinas, embarazo, comida o ánimo bajo NO se responde: te queda marcado a ti. Cada respuesta automática dice «Asistente de Marcos». Claude solo ELIGE una de tus respuestas aprobadas: lo que se envía al cliente es tu texto exacto, nunca texto escrito por Claude; si ninguna encaja o hay duda, queda para ti. Mientras esté encendido, el texto de los últimos mensajes (sin nombre ni datos de contacto) se envía a Claude (Anthropic) para clasificarlo. La detección de crisis y de salud es una ayuda, no una garantía: no sustituye que tú leas tu chat, y esto no es un servicio de emergencias.' }),
      el('h2', { textContent: 'Mis respuestas básicas' }),
      el('p', { class: 'muted', textContent: 'Cada línea «Título: respuesta» (o cada párrafo) es una respuesta aprobada que se envía tal cual, sin cambios. Si lo que pregunta el cliente no está aquí, no se responde.' }),
      faq, saveFaq, status,
    ),
    el('div'),
  );
}
