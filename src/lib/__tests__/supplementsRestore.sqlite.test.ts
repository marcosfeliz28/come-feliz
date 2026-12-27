/// <reference types="jest" />
/* «Lo tomo» through the person's own backup file, on real SQLite: export, wipe, restore. */
jest.mock('../../db', () => jest.requireActual('../../testSupport/sqliteDb').dbModule());
let mockOwner = 'cf_' + 'A'.repeat(43);
jest.mock('../accountState', () => ({ getActiveAppUserId: async () => mockOwner }));

/* eslint-disable import/first -- jest.mock must come before the imports it affects */
import { createBackup, restoreBackup } from '../backup';
import { readSupplementsTaking, setSupplementReminder, setSupplementTaking } from '../supplementsTaking';
import { closeTestDb, openTestDb } from '../../testSupport/sqliteDb';

const A = 'cf_' + 'A'.repeat(43);
const B = 'cf_' + 'B'.repeat(43);
beforeEach(async () => { mockOwner = A; await openTestDb(); });
afterEach(() => closeTestDb());

it('restores each profile’s list and reminder on a clean phone, without mixing profiles', async () => {
  await setSupplementTaking('creatine', true);
  await setSupplementTaking('omega-3', true);
  await setSupplementReminder({ enabled: true, hour: 7, minute: 30 });
  mockOwner = B;
  await setSupplementTaking('vitamin-d', true);
  const file = JSON.parse(JSON.stringify(await createBackup()));

  closeTestDb();
  await openTestDb();
  mockOwner = A;
  expect((await readSupplementsTaking())!.ids).toEqual([]);
  await restoreBackup(file);
  expect(await readSupplementsTaking()).toEqual({ ids: ['creatine', 'omega-3'], reminder: { enabled: true, hour: 7, minute: 30 } });
  mockOwner = B;
  expect(await readSupplementsTaking()).toEqual({ ids: ['vitamin-d'], reminder: { enabled: false, hour: 9, minute: 0 } });
});

it('restoring replaces the list on the phone with the one in the file', async () => {
  await setSupplementTaking('creatine', true);
  const file = JSON.parse(JSON.stringify(await createBackup()));
  await setSupplementTaking('creatine', false);
  await setSupplementTaking('vitamin-d', true);
  await restoreBackup(file);
  expect((await readSupplementsTaking())!.ids).toEqual(['creatine']);
});
