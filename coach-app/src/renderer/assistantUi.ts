/*
 * Central de Marcos, the window's part of Marcos's assistant (docs/ASISTENTE_COACH_CLAUDE.md). Plain DOM like the
 * rest; every text from Claude goes in with textContent. Nothing here sends a message to a client.
 */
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
  out.setAttribute('role', 'status');
  const suggest = el('button', { class: 'ghost', textContent: '✨ Sugerir respuesta' });
  const summary = el('button', { class: 'ghost', textContent: '🧾 Resumen del cliente' });
  const busy = (on: boolean, what: string) => {
    suggest.disabled = summary.disabled = on;
    if (on) out.replaceChildren(el('small', { class: 'muted', textContent: what }));
  };

  suggest.onclick = async () => {
    const hint = box.value.trim();
    busy(true, 'Claude está escribiendo un borrador…');
    const r = await ui.call<{ draft: string; warnings: string[] }>('assistant:draft', clientId, hint);
    busy(false, '');
    if (!r) return void out.replaceChildren(el('small', { class: 'error', textContent: ui.error() }));
    box.value = r.draft;
    box.focus();
    out.replaceChildren(
      el('small', { class: 'muted', textContent: 'Borrador de Claude en tu caja: edítalo a tu gusto. No se ha enviado nada.' }),
      ...r.warnings.map((w) => el('small', { class: 'error', textContent: w })),
    );
  };

  summary.onclick = async () => {
    busy(true, 'Claude está preparando el resumen…');
    const r = await ui.call<{ summary: string; actions: string[] }>('assistant:summary', clientId);
    busy(false, '');
    if (!r) return void out.replaceChildren(el('small', { class: 'error', textContent: ui.error() }));
    const actions = el('ol', {});
    for (const a of r.actions) actions.append(el('li', { textContent: a }));
    out.replaceChildren(el('div', { class: 'msg wide' }, el('strong', { textContent: 'Resumen' }), el('p', { textContent: r.summary }), r.actions.length ? el('strong', { textContent: 'Próximos pasos' }) : null, r.actions.length ? actions : null, el('small', { class: 'muted', textContent: 'Lo escribió Claude con lo que hay en este chat: revísalo.' })));
  };
  return el('div', { class: 'assist' }, el('div', { class: 'row' }, suggest, summary), out);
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
  const faq = el('textarea', { rows: 8, value: settings.faq, maxLength: 6000, placeholder: 'Escribe aquí tus respuestas a lo básico. Ejemplo:\nFotos: ...\nHorarios de chequeo: ...\nPagos y planes: ...' });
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
      el('p', { class: 'muted', textContent: 'Solo preguntas de uso de la app, horarios, cómo enviar fotos y estado de pagos o planes, y únicamente con lo que escribas abajo. Todo lo de salud, dolor, lesiones, medicinas, embarazo, comida o ánimo bajo NO se responde: te queda marcado a ti. Cada respuesta automática dice «Asistente de Marcos». Mientras esté encendido, el texto de esos mensajes se envía a Claude para clasificarlo.' }),
      el('h2', { textContent: 'Mis respuestas básicas' }),
      el('p', { class: 'muted', textContent: 'Es lo único que el asistente puede usar para responder. Si no está aquí, no lo responde.' }),
      faq, saveFaq, status,
    ),
    el('div'),
  );
}
