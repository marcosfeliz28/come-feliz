import type { SQLiteDatabase } from 'expo-sqlite';

import { transition, isServiceState, type ServiceState } from '../lib/planService';
import type { ServerService } from '../lib/planSync';
import { isProductId, productKind, type ProductId } from '../lib/plans';
import { getDb, runInTransaction } from './index';
import { insertEntry, type NewEntry } from './repo';

/*
 * Services of «Retos y planes» on the phone (migration 8): the service and its state, the marks
 * (meals, sets, days) and the queue of events (proposal v2, sections 5 and 7). In phase A nothing is
 * sent: the queue only fills, and an event leaves it when its confirmation is saved (confirmEvents).
 */

export type PlanService = {
  id: string;
  product: ProductId;
  state: ServiceState;
  template: string | null;
  startDate: string | null;
  example: boolean;
  createdAt: number;
  updatedAt: number;
  /** Phase B (bought services, from the server; empty for the example). */
  endDate: string | null;
  epoch: number;
  validUntil: number | null;
  serverTime: number | null;
  round: number;
  pausedAt: number | null;
  pausesUsed: number;
  account: string | null;
};

/** Who and when, for one event: its own id (a repeat is ignored), account and epoch (section 7). */
export type EventMeta = { id: string; account: string | null; epoch: number; at: number };

/** A diary entry written by «Lo comí»: undo deletes it only if it is still that same entry. */
export type EntryRef = { id: number; foodKey: string; createdAt: number };

export type Mark = { done: boolean; entries: EntryRef[] };

export type PlanEvent = { id: string; serviceId: string; target: string; done: boolean; account: string | null; epoch: number; createdAt: number };

type ServiceRow = {
  id: string;
  product: string;
  state: string;
  template: string | null;
  start_date: string | null;
  example: number;
  created_at: number;
  updated_at: number;
  end_date: string | null;
  epoch: number;
  valid_until: number | null;
  server_time: number | null;
  round: number;
  paused_at: number | null;
  pauses_used: number;
  account: string | null;
};

function toService(r: ServiceRow): PlanService | null {
  if (!isProductId(r.product) || !isServiceState(r.state)) return null;
  return {
    id: r.id,
    product: r.product,
    state: r.state,
    template: r.template,
    startDate: r.start_date,
    example: r.example === 1,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    endDate: r.end_date ?? null,
    epoch: r.epoch ?? 0,
    validUntil: r.valid_until ?? null,
    serverTime: r.server_time ?? null,
    round: r.round ?? 1,
    pausedAt: r.paused_at ?? null,
    pausesUsed: r.pauses_used ?? 0,
    account: r.account ?? null,
  };
}

async function readService(db: Pick<SQLiteDatabase, 'getFirstAsync'>, id: string): Promise<PlanService | null> {
  const row = await db.getFirstAsync<ServiceRow>('SELECT * FROM plan_services WHERE id = ?', id);
  return row ? toService(row) : null;
}

export async function getService(id: string): Promise<PlanService | null> {
  return readService(await getDb(), id);
}

/** The example guide of phase A, if there is one. */
export async function getExampleService(): Promise<PlanService | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<ServiceRow>("SELECT * FROM plan_services WHERE example = 1 AND state != 'deleted' ORDER BY created_at DESC LIMIT 1");
  return row ? toService(row) : null;
}

/**
 * Starts the EXAMPLE guide: there is no purchase, so it begins already «assigned». Only one example at a
 * time; asking again returns the one there is.
 */
export async function createExampleService(id: string, product: ProductId, template: string, now: number): Promise<PlanService> {
  if (productKind(product) !== 'guide') throw new Error('example_not_guide');
  let created = null as PlanService | null;
  await runInTransaction(async (tx) => {
    const existing = await tx.getFirstAsync<ServiceRow>("SELECT * FROM plan_services WHERE example = 1 AND state != 'deleted' LIMIT 1");
    if (existing) {
      created = toService(existing);
      return;
    }
    await tx.runAsync(
      "INSERT INTO plan_services (id, product, state, template, start_date, example, created_at, updated_at) VALUES (?, ?, 'assigned', ?, NULL, 1, ?, ?)",
      id,
      product,
      template,
      now,
      now,
    );
    created = await readService(tx, id);
  });
  if (!created) throw new Error('example_not_created');
  return created;
}

/** The person picks day 1 (assigned → active). The phone takes this step only for the example. */
export async function activateService(id: string, startDate: string, now: number): Promise<void> {
  await runInTransaction(async (tx) => {
    const service = await readService(tx, id);
    if (!service) throw new Error('service_missing');
    const state = transition(service.state, 'active', 'phone', productKind(service.product), service.example);
    await tx.runAsync('UPDATE plan_services SET state = ?, start_date = ?, updated_at = ? WHERE id = ?', state, startDate, now, id);
  });
}

/**
 * Removes the example and everything marked in it. The diary keeps what «Lo comí» wrote: it is the
 * person's own log (a refund never erases the diary either, section 7).
 */
export async function deleteExampleService(id: string): Promise<void> {
  await runInTransaction(async (tx) => {
    const service = await readService(tx, id);
    if (!service?.example) throw new Error('not_example');
    await tx.runAsync('DELETE FROM plan_marks WHERE service_id = ?', id);
    await tx.runAsync('DELETE FROM plan_events WHERE service_id = ?', id);
    await tx.runAsync('DELETE FROM plan_services WHERE id = ?', id);
  });
}

/* ---------- marks ---------- */

function parseRefs(value: string | null): EntryRef[] {
  if (!value) return [];
  try {
    const list = JSON.parse(value) as unknown;
    if (!Array.isArray(list)) return [];
    return list.filter(
      (r): r is EntryRef => !!r && typeof r === 'object' && Number.isInteger((r as EntryRef).id) && typeof (r as EntryRef).foodKey === 'string' && Number.isFinite((r as EntryRef).createdAt),
    );
  } catch {
    return [];
  }
}

export async function listMarks(serviceId: string): Promise<Record<string, Mark>> {
  const db = await getDb();
  const rows = await db.getAllAsync<{ target: string; done: number; entries: string | null }>('SELECT target, done, entries FROM plan_marks WHERE service_id = ?', serviceId);
  return Object.fromEntries(rows.map((r) => [r.target, { done: r.done === 1, entries: parseRefs(r.entries) }]));
}

async function requireActive(tx: SQLiteDatabase, serviceId: string): Promise<void> {
  const service = await readService(tx, serviceId);
  if (service?.state !== 'active') throw new Error('service_not_active');
}

/**
 * Saves one event and, if it is new, makes it the mark of its target. Returns false for an event already
 * saved (the same id again): it changes nothing, so a repeat can never bring back an undone mark.
 */
async function recordEvent(tx: SQLiteDatabase, serviceId: string, target: string, done: boolean, meta: EventMeta, entries: EntryRef[] | null): Promise<boolean> {
  const res = await tx.runAsync(
    'INSERT OR IGNORE INTO plan_events (id, service_id, target, done, account, epoch, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
    meta.id,
    serviceId,
    target,
    done ? 1 : 0,
    meta.account,
    meta.epoch,
    meta.at,
  );
  if (res.changes === 0) return false;
  await tx.runAsync(
    `INSERT INTO plan_marks (service_id, target, done, event_id, entries, updated_at) VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(service_id, target) DO UPDATE SET done = excluded.done, event_id = excluded.event_id, entries = excluded.entries, updated_at = excluded.updated_at`,
    serviceId,
    target,
    done ? 1 : 0,
    meta.id,
    entries ? JSON.stringify(entries) : null,
    meta.at,
  );
  return true;
}

/** Marks or unmarks a set or a day. Marking what is already marked adds nothing. */
export async function setMark(serviceId: string, target: string, done: boolean, meta: EventMeta): Promise<void> {
  await runInTransaction(async (tx) => {
    await requireActive(tx, serviceId);
    const current = await tx.getFirstAsync<{ done: number }>('SELECT done FROM plan_marks WHERE service_id = ? AND target = ?', serviceId, target);
    if ((current?.done === 1) === done) return;
    await recordEvent(tx, serviceId, target, done, meta, null);
  });
}

export type LogMealResult = { status: 'logged'; ids: number[] } | { status: 'already' };

/**
 * «Lo comí»: writes the meal's entries in the diary and marks it, all or nothing. A meal already marked
 * is not written again (a double tap never logs it twice): a second portion is logged on purpose,
 * from the diary.
 */
export async function logMeal(serviceId: string, target: string, entries: NewEntry[], meta: EventMeta): Promise<LogMealResult> {
  let result = { status: 'already' } as LogMealResult;
  await runInTransaction(async (tx) => {
    await requireActive(tx, serviceId);
    const current = await tx.getFirstAsync<{ done: number }>('SELECT done FROM plan_marks WHERE service_id = ? AND target = ?', serviceId, target);
    if (current?.done === 1) return;
    const refs: EntryRef[] = [];
    for (const entry of entries) {
      const id = await insertEntry(tx, entry);
      const row = await tx.getFirstAsync<{ created_at: number }>('SELECT created_at FROM entries WHERE id = ?', id);
      refs.push({ id, foodKey: entry.foodKey, createdAt: row?.created_at ?? 0 });
    }
    if (!(await recordEvent(tx, serviceId, target, true, meta, refs))) throw new Error('event_repeated');
    result = { status: 'logged', ids: refs.map((r) => r.id) };
  });
  return result;
}

/**
 * Undo of «Lo comí»: unmarks the meal and deletes the entries it wrote that are still there. An entry
 * whose id now belongs to another food (for example after restoring a backup) is left alone.
 */
export async function undoMeal(serviceId: string, target: string, meta: EventMeta): Promise<boolean> {
  let undone = false as boolean;
  await runInTransaction(async (tx) => {
    await requireActive(tx, serviceId);
    const mark = await tx.getFirstAsync<{ done: number; entries: string | null }>('SELECT done, entries FROM plan_marks WHERE service_id = ? AND target = ?', serviceId, target);
    if (mark?.done !== 1) return;
    for (const ref of parseRefs(mark.entries)) {
      await tx.runAsync('DELETE FROM entries WHERE id = ? AND food_key = ? AND created_at = ?', ref.id, ref.foodKey, ref.createdAt);
    }
    undone = await recordEvent(tx, serviceId, target, false, meta, null);
  });
  return undone;
}

/* ---------- the queue ---------- */

/**
 * Events still waiting to be sent, oldest first, for this account and epoch only: after signing out or
 * switching accounts, the previous account's events are never sent (section 7).
 */
export async function pendingEvents(account: string | null, epoch: number): Promise<PlanEvent[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<{ id: string; service_id: string; target: string; done: number; account: string | null; epoch: number; created_at: number }>(
    'SELECT * FROM plan_events WHERE confirmed_at IS NULL AND account IS ? AND epoch = ? ORDER BY created_at, rowid',
    account,
    epoch,
  );
  return rows.map((r) => ({ id: r.id, serviceId: r.service_id, target: r.target, done: r.done === 1, account: r.account, epoch: r.epoch, createdAt: r.created_at }));
}

/** Takes events out of the queue once the server's confirmation is saved. Unknown ids change nothing. */
export async function confirmEvents(ids: string[], at: number): Promise<void> {
  await runInTransaction(async (tx) => {
    for (const id of ids) await tx.runAsync('UPDATE plan_events SET confirmed_at = ? WHERE id = ? AND confirmed_at IS NULL', at, id);
  });
}

/* ---------- phase B: what the server says (docs/FASE_B.md) ---------- */

type Tx = Pick<SQLiteDatabase, 'runAsync' | 'getFirstAsync' | 'getAllAsync'>;

/**
 * Stores one service the server signed (the caller checked the signature). If the server's epoch is newer
 * (its data was deleted, from this phone or another) or the service is «deleted», the marks and queued
 * events kept here go first. The diary is never touched. Then the server's marks are applied, and the
 * events still waiting to be sent are applied again on top: they are newer than what the server has.
 */
async function upsertServerService(tx: Tx, account: string, s: ServerService, now: number): Promise<void> {
  const local = await tx.getFirstAsync<{ epoch: number; account: string | null }>('SELECT epoch, account FROM plan_services WHERE id = ?', s.id);
  // The epoch only goes up: an older answer (a stale server read) is ignored entirely — no downgrade, no marks applied,
  // no marks deleted. Same-or-newer epochs apply; a newer one clears the local marks below.
  if (local && local.epoch > s.epoch) return;
  if (local && (local.epoch < s.epoch || s.state === 'deleted' || local.account !== account)) {
    await tx.runAsync('DELETE FROM plan_marks WHERE service_id = ?', s.id);
    await tx.runAsync('DELETE FROM plan_events WHERE service_id = ?', s.id);
  }
  await tx.runAsync(
    `INSERT INTO plan_services (id, product, state, template, start_date, example, created_at, updated_at, end_date, epoch, valid_until, server_time, signature, round, paused_at, pauses_used, account)
     VALUES (?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET product = excluded.product, state = excluded.state, template = excluded.template,
       start_date = excluded.start_date, updated_at = excluded.updated_at, end_date = excluded.end_date, epoch = excluded.epoch,
       valid_until = excluded.valid_until, server_time = excluded.server_time, signature = excluded.signature, round = excluded.round,
       paused_at = excluded.paused_at, pauses_used = excluded.pauses_used, account = excluded.account, example = 0`,
    s.id,
    s.product,
    s.state,
    s.template,
    s.startDate,
    now,
    now,
    s.endDate,
    s.epoch,
    s.validUntil,
    s.serverTime,
    s.signature,
    s.round,
    s.pausedAt,
    s.pausesUsed,
    account,
  );
  if (s.state === 'deleted') return;

  const pending = await tx.getAllAsync<{ target: string; done: number; id: string; created_at: number }>(
    'SELECT target, done, id, created_at FROM plan_events WHERE service_id = ? AND confirmed_at IS NULL AND epoch = ? ORDER BY created_at, rowid',
    s.id,
    s.epoch,
  );
  const waiting = new Set(pending.map((e) => e.target));
  const fromServer = new Set(s.marks.map((m) => m.target));
  // A mark the server does not have and no queued event explains came from an event it refused: it goes.
  const locals = await tx.getAllAsync<{ target: string }>('SELECT target FROM plan_marks WHERE service_id = ?', s.id);
  for (const { target } of locals) {
    if (!fromServer.has(target) && !waiting.has(target)) await tx.runAsync('DELETE FROM plan_marks WHERE service_id = ? AND target = ?', s.id, target);
  }
  for (const m of s.marks) {
    if (waiting.has(m.target)) continue;
    // Keep the diary entries «Lo comí» wrote on this phone while the meal stays marked (for undo).
    await tx.runAsync(
      `INSERT INTO plan_marks (service_id, target, done, event_id, entries, updated_at) VALUES (?, ?, ?, 'server', NULL, ?)
       ON CONFLICT(service_id, target) DO UPDATE SET done = excluded.done, event_id = 'server', updated_at = excluded.updated_at,
         entries = CASE WHEN excluded.done = 1 THEN plan_marks.entries ELSE NULL END`,
      s.id,
      m.target,
      m.done ? 1 : 0,
      now,
    );
  }
}

/**
 * The account's services as the server listed them (all signed and checked by the caller). Only what the
 * server says explicitly changes: each listed service is stored, and a «deleted» one loses its marks and
 * queue (upsertServerService). A service that is simply missing from the answer is NOT removed: an
 * incomplete answer must never delete marks, queue or rows, and rows of other accounts are never touched
 * (reads are always scoped to the active account). The example of phase A stays.
 */
export async function saveServerServices(account: string, services: readonly ServerService[], now: number): Promise<void> {
  await runInTransaction(async (tx) => {
    for (const s of services) await upsertServerService(tx, account, s, now);
  });
}

/** One service the server just answered with (after activating, pausing…), without touching the others. */
export async function saveServerService(account: string, service: ServerService, now: number): Promise<void> {
  await runInTransaction((tx) => upsertServerService(tx, account, service, now));
}

/**
 * Events of bought services waiting to be sent, oldest first: only this account's, and only those of the
 * service's current epoch (an older one would be refused). The example's events are never sent.
 */
export async function pendingSyncEvents(account: string): Promise<PlanEvent[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<{ id: string; service_id: string; target: string; done: number; account: string | null; epoch: number; created_at: number }>(
    `SELECT e.* FROM plan_events e JOIN plan_services s ON s.id = e.service_id
     WHERE e.confirmed_at IS NULL AND e.account IS ? AND s.example = 0 AND s.account IS ? AND e.epoch = s.epoch
     ORDER BY e.created_at, e.rowid`,
    account,
    account,
  );
  return rows.map((r) => ({ id: r.id, serviceId: r.service_id, target: r.target, done: r.done === 1, account: r.account, epoch: r.epoch, createdAt: r.created_at }));
}

/** Events the server refused for good (old epoch, not this account's…): out of the queue. The next sync fixes the marks. */
export async function dropEvents(ids: readonly string[]): Promise<void> {
  if (ids.length === 0) return;
  await runInTransaction(async (tx) => {
    for (const id of ids) await tx.runAsync('DELETE FROM plan_events WHERE id = ? AND confirmed_at IS NULL', id);
  });
}

/** The latest time the server signed, for the clock rule (planSync.effectiveNow). */
export async function lastServerTime(): Promise<number | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ t: number | null }>('SELECT MAX(server_time) AS t FROM plan_services WHERE example = 0');
  return row?.t ?? null;
}

/** The bought challenge to show: the running one first, else one to start. */
export async function getBoughtGuide(account: string): Promise<PlanService | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<ServiceRow>(
    `SELECT * FROM plan_services WHERE example = 0 AND account IS ? AND product IN ('guide_cut', 'guide_bulk') AND state IN ('active', 'paused', 'assigned')
     ORDER BY CASE state WHEN 'active' THEN 0 WHEN 'paused' THEN 1 ELSE 2 END, round DESC LIMIT 1`,
    account,
  );
  return row ? toService(row) : null;
}

/**
 * L3-23: the latest bought challenge the server already finished (its 28 days are over), for its summary and next step when
 * no other challenge is running. Its marks stay on the phone.
 */
export async function getFinishedGuide(account: string): Promise<PlanService | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<ServiceRow>(
    `SELECT * FROM plan_services WHERE example = 0 AND account IS ? AND product IN ('guide_cut', 'guide_bulk') AND state = 'finished'
     ORDER BY COALESCE(start_date, '') DESC, round DESC LIMIT 1`,
    account,
  );
  return row ? toService(row) : null;
}

export async function listBoughtServices(account: string): Promise<PlanService[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<ServiceRow>('SELECT * FROM plan_services WHERE example = 0 AND account IS ? ORDER BY created_at', account);
  return rows.map(toService).filter((s): s is PlanService => s !== null);
}
