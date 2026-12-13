/*
 * «Un mensaje a cada cliente» (ampliación de L3-30, decisiones de Marcos): el mismo texto, sellado una vez por cliente
 * activo y puesto en su hilo. SE SUMA al aviso corto de «Mensajes para todos» (no lo sustituye ni lo cambia).
 * Todo lo que decide está aquí, puro (sin red, sin reloj propio, sin disco), para probarlo sin la Central abierta:
 * server/test/central-broadcast-send.test.ts. El envío real (llaves, red, archivo del avance) vive en main.ts.
 *
 * REGLAS
 * - Cliente activo = tiene un plan personalizado vigente (el mismo que habilita el chat en el servidor, `chatEligible`:
 *   formulario pendiente, por preparar, entregado, activo o en pausa; o terminado hace menos de 7 días) y su llave de
 *   chat no cambió sin aceptarse. Planes de prueba, reembolsados o «no viables» no cuentan. Llave cambiada: se salta y
 *   se cuenta aparte (nunca se sella para una llave no aceptada).
 *   Diferencia pequeña y a propósito: la Central no sabe cuándo se marcó «terminado»; usa el último día del plan
 *   (`endDate`) más los 7 días de gracia. Si no hay fecha, un plan terminado no cuenta (se prefiere no enviar de más).
 * - Horario: de 8:00 a 20:00 (hora de Santo Domingo, UTC-4 todo el año, sin horario de verano). A las 8:00 abre; a las
 *   20:00 ya está cerrado. Fuera de horario no se envía, y una tanda en marcha se detiene al cerrar (se continúa luego).
 * - Nunca automático: el envío empieza con un segundo clic tras ver la pantalla previa.
 * - Límites del servidor: 2000 peticiones por hora del coach (CHAT_LIMITS.coachRequestsPerHour) y 300 por minuto por IP.
 *   Se envía en tandas de 20 con una pausa de 1 minuto: como mucho 1200 por hora, así queda margen para el chat normal.
 *   El límite de 60 textos por hora por cliente es de lo que el cliente escribe; aquí es 1 mensaje por cliente.
 * - Cada mensaje lleva un id fijo por (anuncio, cliente): repetir un envío no duplica nada (el servidor guarda el primero).
 */

/** Hora de Santo Domingo = UTC-4, sin horario de verano. */
export const SANTO_DOMINGO_UTC_OFFSET_HOURS = -4;
export const SEND_OPEN_HOUR = 8;
export const SEND_CLOSE_HOUR = 20;
export const OUTSIDE_HOURS_MESSAGE = 'Disponible de 8:00 a. m. a 8:00 p. m.';
export const CHAT_OFF_MESSAGE = 'El chat está apagado; no se puede enviar.';

/** Tope de caracteres del texto (igual que el aviso corto). */
export const BROADCAST_SEND_MAX = 280;
export const BATCH_SIZE = 20;
export const BATCH_PAUSE_MS = 60_000;
/** Días que un plan terminado conserva el chat (CHAT_GRACE_DAYS del servidor, src/lib/planPolicy.ts). */
export const GRACE_DAYS = 7;

const DAY_MS = 24 * 3600 * 1000;
const OPEN_STATES: readonly string[] = ['form_pending', 'in_review', 'delivered', 'active', 'paused'];

/* ---------- horario ---------- */

/** Fecha (AAAA-MM-DD) y hora decimal en Santo Domingo para un instante en milisegundos. */
export function santoDomingoClock(now: number): { date: string; hour: number; minute: number } {
  const d = new Date(now + SANTO_DOMINGO_UTC_OFFSET_HOURS * 3600 * 1000);
  return { date: d.toISOString().slice(0, 10), hour: d.getUTCHours(), minute: d.getUTCMinutes() };
}

/** Si ahora se puede enviar (8:00 a 19:59 en Santo Domingo). `message` es null cuando está abierto. */
export function sendWindow(now: number): { open: boolean; message: string | null } {
  if (!Number.isFinite(now)) return { open: false, message: OUTSIDE_HOURS_MESSAGE };
  const { hour } = santoDomingoClock(now);
  const open = hour >= SEND_OPEN_HOUR && hour < SEND_CLOSE_HOUR;
  return { open, message: open ? null : OUTSIDE_HOURS_MESSAGE };
}

/* ---------- quién es cliente activo ---------- */

export type ServiceLike = { client: string; state: string; endDate?: string | null; test?: boolean };

/** Si este plan mantiene el chat abierto (ver la regla arriba). */
export function planKeepsChat(s: ServiceLike, now: number): boolean {
  if (s.test === true) return false;
  if (OPEN_STATES.includes(s.state)) return true;
  if (s.state !== 'finished' || typeof s.endDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s.endDate)) return false;
  return s.endDate >= santoDomingoClock(now - GRACE_DAYS * DAY_MS).date;
}

/** Cliente con plan personalizado vigente (la mitad de la regla «activo»; la otra mitad es la llave). */
export function isActiveClient(client: string, services: readonly ServiceLike[], now: number): boolean {
  return services.some((s) => s.client === client && planKeepsChat(s, now));
}

/* ---------- el plan de envío ---------- */

export type ThreadLike = { client: string; clientKey: string; keyChanged: boolean };
export type SkipReason = 'key_changed' | 'no_plan' | 'already_sent';
export const SKIP_LABELS: Record<SkipReason, string> = {
  key_changed: 'llave de chat cambiada',
  no_plan: 'sin plan vigente',
  already_sent: 'ya lo recibieron',
};
export type BlockReason = 'chat_off' | 'outside_hours' | 'empty_text' | 'text_too_long' | 'nobody';
export type BroadcastPlan = {
  /** El texto que se enviaría (sin espacios sobrantes). */
  text: string;
  /** Por qué no se puede enviar ahora (null = se puede). */
  blocked: { reason: BlockReason; message: string } | null;
  recipients: { client: string; clientKey: string }[];
  skipped: { client: string; reason: SkipReason }[];
  counts: { recipients: number; skipped: number; keyChanged: number; noPlan: number; alreadySent: number; threads: number };
  /** «Se enviará a N clientes (M omitidos: …)» */
  summary: string;
};

export function textLength(text: string): number {
  return [...text.trim()].length;
}

export function planBroadcastSend(input: {
  text: string;
  threads: readonly ThreadLike[];
  services: readonly ServiceLike[];
  now: number;
  chatEnabled: boolean;
  /** Clientes que ya recibieron este anuncio (para continuar sin repetir). */
  alreadySent?: ReadonlySet<string>;
}): BroadcastPlan {
  const text = input.text.trim();
  const recipients: BroadcastPlan['recipients'] = [];
  const skipped: BroadcastPlan['skipped'] = [];
  const seen = new Set<string>();
  for (const t of input.threads) {
    if (seen.has(t.client)) continue;
    seen.add(t.client);
    if (input.alreadySent?.has(t.client)) skipped.push({ client: t.client, reason: 'already_sent' });
    else if (t.keyChanged) skipped.push({ client: t.client, reason: 'key_changed' });
    else if (!isActiveClient(t.client, input.services, input.now)) skipped.push({ client: t.client, reason: 'no_plan' });
    else recipients.push({ client: t.client, clientKey: t.clientKey });
  }
  const count = (r: SkipReason) => skipped.filter((s) => s.reason === r).length;
  const counts = {
    recipients: recipients.length,
    skipped: skipped.length,
    keyChanged: count('key_changed'),
    noPlan: count('no_plan'),
    alreadySent: count('already_sent'),
    threads: seen.size,
  };
  let blocked: BroadcastPlan['blocked'] = null;
  if (!input.chatEnabled) blocked = { reason: 'chat_off', message: CHAT_OFF_MESSAGE };
  else if (!text) blocked = { reason: 'empty_text', message: 'Escribe el mensaje.' };
  else if (textLength(text) > BROADCAST_SEND_MAX) blocked = { reason: 'text_too_long', message: `El mensaje pasa de ${BROADCAST_SEND_MAX} caracteres.` };
  else if (!sendWindow(input.now).open) blocked = { reason: 'outside_hours', message: OUTSIDE_HOURS_MESSAGE };
  else if (recipients.length === 0) blocked = { reason: 'nobody', message: 'No hay clientes a quienes enviar.' };
  return { text, blocked, recipients, skipped, counts, summary: planSummary(counts) };
}

export function planSummary(c: BroadcastPlan['counts']): string {
  const who = c.recipients === 1 ? '1 cliente' : `${c.recipients} clientes`;
  const parts: string[] = [];
  if (c.keyChanged) parts.push(`${c.keyChanged} con la llave de chat cambiada`);
  if (c.noPlan) parts.push(`${c.noPlan} sin plan vigente`);
  if (c.alreadySent) parts.push(`${c.alreadySent} ya lo recibieron`);
  return `Se enviará a ${who}${c.skipped ? ` (${c.skipped} omitidos: ${parts.join(', ')})` : ''}`;
}

/* ---------- id fijo por (anuncio, cliente) ---------- */

/** Un anuncio nuevo: 12 caracteres [A-Za-z0-9_-] tomados de bytes al azar. */
export function newAnnouncementId(random: (n: number) => Uint8Array): string {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  return Array.from(random(12), (b) => alphabet[b % alphabet.length]).join('');
}

/**
 * Id del mensaje en el servidor (16 a 64 caracteres [A-Za-z0-9_-], MESSAGE_ID): `bc-<anuncio>-<cliente sin cf_>` con
 * el id de cliente de 43 caracteres recortado a lo que cabe. Mismo (anuncio, cliente) = mismo id = el servidor no duplica.
 * Los ids de cliente son únicos en sus primeros 43 caracteres; se usan 36 (de sobra para no chocar).
 */
export function broadcastMessageId(announcementId: string, client: string): string {
  if (!/^[A-Za-z0-9_-]{8,16}$/.test(announcementId)) throw new Error('bad_announcement');
  if (!/^cf_[A-Za-z0-9_-]{43}$/.test(client)) throw new Error('bad_client');
  return `bc-${announcementId}-${client.slice(3)}`;
}

/* ---------- el envío en tandas ---------- */

export type RunState = {
  announcementId: string;
  text: string;
  startedAt: number;
  /** Clientes a quienes falta enviar (en orden). */
  pending: string[];
  sent: string[];
  keyChanged: string[];
  failed: { client: string; error: string }[];
  status: 'running' | 'done' | 'paused_hours' | 'stopped';
};

export type RunDeps = {
  /** Sella y envía el texto a un cliente con este id. Lanza ClientKeyChanged (`keyChangedError`) o cualquier otro error. */
  send: (client: string, id: string) => Promise<void>;
  isKeyChanged: (e: unknown) => boolean;
  now: () => number;
  sleep: (ms: number) => Promise<void>;
  /** Se llama tras cada tanda (para guardar el avance). */
  onProgress?: (state: RunState) => void | Promise<void>;
  shouldStop?: () => boolean;
};

export function newRun(announcementId: string, text: string, clients: readonly string[], now: number): RunState {
  return { announcementId, text, startedAt: now, pending: [...clients], sent: [], keyChanged: [], failed: [], status: 'running' };
}

/**
 * Envía en tandas de BATCH_SIZE con BATCH_PAUSE_MS entre una y otra. Antes de CADA tanda mira el horario: si cerró,
 * se detiene con `paused_hours` y lo que falta queda en `pending` para continuar. Un fallo de un cliente no detiene al resto.
 */
export async function runBroadcast(state: RunState, deps: RunDeps): Promise<RunState> {
  state.status = 'running';
  let first = true;
  while (state.pending.length > 0) {
    if (deps.shouldStop?.()) {
      state.status = 'stopped';
      await deps.onProgress?.(state);
      return state;
    }
    if (!sendWindow(deps.now()).open) {
      state.status = 'paused_hours';
      await deps.onProgress?.(state);
      return state;
    }
    if (!first) await deps.sleep(BATCH_PAUSE_MS);
    first = false;
    const batch = state.pending.splice(0, BATCH_SIZE);
    for (const client of batch) {
      try {
        await deps.send(client, broadcastMessageId(state.announcementId, client));
        state.sent.push(client);
      } catch (e) {
        if (deps.isKeyChanged(e)) state.keyChanged.push(client);
        else state.failed.push({ client, error: e instanceof Error ? e.message : 'error' });
      }
    }
    await deps.onProgress?.(state);
  }
  state.status = 'done';
  await deps.onProgress?.(state);
  return state;
}

/** Reintento solo de los fallidos: los pasa de nuevo a pendientes (mismos ids: lo que sí llegó no se duplica). */
export function retryFailed(state: RunState): RunState {
  return { ...state, pending: [...state.pending, ...state.failed.map((f) => f.client)], failed: [], status: 'running' };
}

/** «Enviados 18 · omitidos 3 · fallidos 1 · pendientes 0» */
export function reportLine(state: RunState): string {
  return `Enviados ${state.sent.length} · omitidos por llave cambiada ${state.keyChanged.length} · fallidos ${state.failed.length} · pendientes ${state.pending.length}`;
}

/** Se sanea lo leído del archivo del avance (nada de lo guardado se fía). */
export function cleanRun(raw: unknown): RunState | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const r = raw as Record<string, unknown>;
  const ids = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && /^cf_[A-Za-z0-9_-]{43}$/.test(x)) : []);
  if (typeof r.announcementId !== 'string' || !/^[A-Za-z0-9_-]{8,16}$/.test(r.announcementId)) return null;
  if (typeof r.text !== 'string' || r.text.length === 0 || r.text.length > 4000) return null;
  const status = r.status === 'done' || r.status === 'paused_hours' || r.status === 'stopped' ? r.status : 'stopped';
  const failed = Array.isArray(r.failed)
    ? r.failed.flatMap((f) => (typeof f === 'object' && f !== null && ids([(f as { client?: unknown }).client]).length ? [{ client: (f as { client: string }).client, error: String((f as { error?: unknown }).error ?? '').slice(0, 200) }] : []))
    : [];
  return { announcementId: r.announcementId, text: r.text, startedAt: typeof r.startedAt === 'number' ? r.startedAt : 0, pending: ids(r.pending), sent: ids(r.sent), keyChanged: ids(r.keyChanged), failed, status };
}
