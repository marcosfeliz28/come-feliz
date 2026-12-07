/// <reference types="jest" />
/*
 * «Mis suplementos» (point 44): per-profile list and reminder, kept only on the phone (kv, real SQLite), sanitized on read,
 * serialized writes, never the previous profile's list, and the share text.
 */
jest.mock('../../db', () => jest.requireActual('../../testSupport/sqliteDb').dbModule());
let mockOwner: string | null = 'cf_' + 'A'.repeat(43);
jest.mock('../accountState', () => ({ getActiveAppUserId: async () => mockOwner }));

/* eslint-disable import/first -- jest.mock must come before the imports it affects */
import { kvGet, kvSet } from '../../db/repo';
import { closeTestDb, openTestDb } from '../../testSupport/sqliteDb';
import {
  MAX_TAKING,
  readSupplementsTaking,
  sanitizeTaking,
  setSupplementReminder,
  setSupplementTaking,
  SUPPLEMENTS_TAKING_KEY_PREFIX,
  supplementReminderTime,
  supplementsShareText,
} from '../supplementsTaking';

const A = 'cf_' + 'A'.repeat(43);
const B = 'cf_' + 'B'.repeat(43);

beforeEach(async () => {
  mockOwner = A;
  await openTestDb();
});
afterEach(() => closeTestDb());

describe('supplementsTaking', () => {
  it('starts empty, marks and unmarks, and keeps each profile apart', async () => {
    expect(await readSupplementsTaking()).toEqual({ ids: [], reminder: { enabled: false, hour: 9, minute: 0 } });
    await setSupplementTaking('creatine', true);
    await setSupplementTaking('omega-3', true);
    await setSupplementTaking('creatine', true);
    expect((await readSupplementsTaking())!.ids).toEqual(['creatine', 'omega-3']);
    mockOwner = B;
    expect((await readSupplementsTaking())!.ids).toEqual([]);
    await setSupplementTaking('vitamin-d', true);
    mockOwner = A;
    await setSupplementTaking('creatine', false);
    expect((await readSupplementsTaking())!.ids).toEqual(['omega-3']);
    expect(await kvGet(`${SUPPLEMENTS_TAKING_KEY_PREFIX}${B}`)).toMatchObject({ ids: ['vitamin-d'] });
  });

  it('without a profile owner nothing is read or stored', async () => {
    mockOwner = null;
    expect(await readSupplementsTaking()).toBeNull();
    await expect(setSupplementTaking('creatine', true)).rejects.toThrow();
    await expect(setSupplementReminder({ enabled: true, hour: 8, minute: 0 })).rejects.toThrow();
    expect(await supplementReminderTime()).toBeNull();
  });

  it('concurrent writes are serialized: none is lost', async () => {
    await Promise.all(['a-1', 'a-2', 'a-3', 'a-4'].map((id) => setSupplementTaking(id, true)));
    expect((await readSupplementsTaking())!.ids.sort()).toEqual(['a-1', 'a-2', 'a-3', 'a-4']);
  });

  it('sanitizes a stored or restored value: bad shapes, ids, times and size', async () => {
    expect(sanitizeTaking(null).ids).toEqual([]);
    expect(sanitizeTaking([1, 2]).ids).toEqual([]);
    const messy = sanitizeTaking({ ids: ['ok-id', 'ok-id', 'Bad Id', '../x', 5, 'x'.repeat(200)], reminder: { enabled: true, hour: 25, minute: 0 } });
    expect(messy.ids).toEqual(['ok-id']);
    expect(messy.reminder).toEqual({ enabled: false, hour: 9, minute: 0 });
    expect(sanitizeTaking({ ids: Array.from({ length: 200 }, (_, i) => `id-${i}`) }).ids).toHaveLength(MAX_TAKING);
    await kvSet(`${SUPPLEMENTS_TAKING_KEY_PREFIX}${A}`, { ids: ['creatine', '<script>'], reminder: { enabled: true, hour: 7, minute: 30 } });
    expect(await readSupplementsTaking()).toEqual({ ids: ['creatine'], reminder: { enabled: true, hour: 7, minute: 30 } });
    await expect(setSupplementTaking('Not Valid', true)).rejects.toThrow();
  });

  it('the reminder time exists only with the reminder on and at least one supplement marked', async () => {
    await setSupplementReminder({ enabled: true, hour: 8, minute: 45 });
    expect(await supplementReminderTime()).toBeNull();
    await setSupplementTaking('creatine', true);
    expect(await supplementReminderTime()).toEqual({ hour: 8, minute: 45 });
    await setSupplementReminder({ enabled: false, hour: 8, minute: 45 });
    expect(await supplementReminderTime()).toBeNull();
    await setSupplementReminder({ enabled: true, hour: 8, minute: 45 });
    await setSupplementTaking('creatine', false);
    expect(await supplementReminderTime()).toBeNull();
  });

  it('the share text lists names, the date and the notice, with no amounts', () => {
    const text = supplementsShareText(['Creatina', 'Omega-3'], { title: 'T', intro: 'I', dateLabel: 'Fecha', coachLine: 'C', notice: 'N' }, '2026-12-07');
    expect(text).toBe(['T', 'Fecha: 2026-12-07', '', 'I', '• Creatina', '• Omega-3', '', 'C', 'N'].join('\n'));
  });
});
