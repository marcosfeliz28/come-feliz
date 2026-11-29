/// <reference types="jest" />
/*
 * src/lib/planSyncRunner.ts, the cases planSyncRunner.test.ts leaves out: what exactly goes out in each event,
 * an empty queue, `purchasesChecked`, a rejected-only batch, a server that answers with something that is not a
 * list, joining a sync already running, and storing the answer of one service (activate, pause, resume).
 */
jest.mock('../../db', () => ({ runInTransaction: jest.fn(), getDb: jest.fn(), SCHEMA_VERSION: 9 }));
const mockSaveOne = jest.fn();
jest.mock('../../db/planRepo', () => ({
  confirmEvents: jest.fn(),
  dropEvents: jest.fn(),
  pendingSyncEvents: jest.fn(),
  saveServerService: (...a: unknown[]) => mockSaveOne(...a),
  saveServerServices: jest.fn(),
}));

/* eslint-disable import/first -- jest.mock must come before the imports it affects */
import { ed25519 } from '@noble/curves/ed25519';

import type { PlanEvent } from '../../db/planRepo';
import { toBase64Url } from '../base64';
import { serviceSignedText, type ServerService } from '../planSync';
import { runPlanSync, storeServiceAnswer, syncPlans, type PlanSyncDeps } from '../planSyncRunner';
/* eslint-enable import/first */

const ACCOUNT = 'cf_account_a';
const secret = ed25519.utils.randomPrivateKey();
const KEY = toBase64Url(ed25519.getPublicKey(secret));

function signed(id: string, account = ACCOUNT): ServerService {
  const s: ServerService = {
    id, product: 'guide_cut', kind: 'guide', state: 'active', round: 1, template: 'ejemplo-1', startDate: '2026-10-01', endDate: '2026-10-21',
    pausesUsed: 0, pausedAt: null, epoch: 0, validUntil: 2_000, serverTime: 1_000, signature: '', marks: [],
  };
  s.signature = toBase64Url(ed25519.sign(new TextEncoder().encode(serviceSignedText(account, s)), secret));
  return s;
}
const event = (n: number, done = true): PlanEvent => ({ id: `evt-${n}`, serviceId: 'svc_server_0001', target: `day:${n}`, done, account: ACCOUNT, epoch: 2, createdAt: 1_000 + n });

function fakes(over: Partial<PlanSyncDeps> = {}) {
  const calls = { sendEvents: [] as unknown[], confirm: [] as unknown[], drop: [] as unknown[], save: [] as unknown[] };
  const deps: PlanSyncDeps = {
    enabled: true,
    publicKey: KEY,
    now: () => 5_000,
    account: async () => ACCOUNT,
    pending: async () => [],
    sendEvents: async (events) => {
      calls.sendEvents.push(events);
      return { serverTime: 1, accepted: events.map((e) => e.id), rejected: [] };
    },
    confirm: async (ids, at) => void calls.confirm.push([ids, at]),
    drop: async (ids) => void calls.drop.push(ids),
    fetchServices: async () => ({ serverTime: 1, accountEpoch: 0, purchasesChecked: false, services: [] }),
    save: async (account, services, now) => void calls.save.push([account, services.map((s) => s.id), now]),
    ...over,
  };
  return { deps, calls };
}

beforeEach(() => jest.clearAllMocks());

describe('runPlanSync, details', () => {
  it('each mark goes out with its epoch and the time it was made (`at`), and confirmation carries the current time', async () => {
    let n = 0;
    const { deps, calls } = fakes({ pending: async () => [event(1), event(2, false)], now: () => 5_000 + n++ });
    await runPlanSync(deps);
    expect(calls.sendEvents).toEqual([
      [
        { id: 'evt-1', serviceId: 'svc_server_0001', target: 'day:1', done: true, epoch: 2, at: 1_001 },
        { id: 'evt-2', serviceId: 'svc_server_0001', target: 'day:2', done: false, epoch: 2, at: 1_002 },
      ],
    ]);
    expect(calls.confirm).toEqual([[['evt-1', 'evt-2'], 5_001]]);
  });

  it('an empty queue sends nothing but still fetches and stores the services', async () => {
    const { deps, calls } = fakes({ fetchServices: async () => ({ serverTime: 1, accountEpoch: 0, purchasesChecked: false, services: [signed('svc_server_0001')] }) });
    const res = await runPlanSync(deps);
    expect(calls.sendEvents).toEqual([]);
    expect(calls.save).toEqual([[ACCOUNT, ['svc_server_0001'], 5_000]]);
    expect(res).toEqual({ status: 'ok', purchasesChecked: false, at: 5_000 });
  });

  it('`purchasesChecked` is true only when the server says exactly true', async () => {
    for (const value of [undefined, 'true', 1, null]) {
      const { deps } = fakes({ fetchServices: async () => ({ serverTime: 1, accountEpoch: 0, purchasesChecked: value as unknown as boolean, services: [] }) });
      expect((await runPlanSync(deps)).purchasesChecked).toBe(false);
    }
  });

  it('events the server refuses are dropped even when none was accepted', async () => {
    const { deps, calls } = fakes({
      pending: async () => [event(1)],
      sendEvents: async (events) => ({ serverTime: 1, accepted: [], rejected: events.map((e) => ({ id: e.id, reason: 'bad_day' })) }),
    });
    expect((await runPlanSync(deps)).status).toBe('ok');
    expect(calls.confirm).toEqual([[[], 5_000]]);
    expect(calls.drop).toEqual([['evt-1']]);
  });

  it('a status 0 error (no connection) is «offline» even with another code', async () => {
    const { ApiError } = jest.requireActual('../api') as typeof import('../api');
    const { deps } = fakes({ fetchServices: async () => Promise.reject(new ApiError('timeout', 0)) });
    expect((await runPlanSync(deps)).status).toBe('offline');
    const other = fakes({ fetchServices: async () => Promise.reject(new TypeError('x')) });
    expect((await runPlanSync(other.deps)).status).toBe('error');
  });

  // BUG (not fixed here, see docs/REVISION_COBERTURA_2026-11-29.md): `Array.isArray(answer.services) ? … : []` turns an
  // answer without a list (a malformed 200) into «no services», and saveServerServices then deletes every bought
  // service, its marks and its queue from the phone. The header of the file promises that nothing local is removed
  // because of an answer that cannot be trusted.
  it.skip('BUG: an answer whose `services` is not a list stores nothing (it must not wipe the local services)', async () => {
    const { deps, calls } = fakes({ fetchServices: async () => ({ serverTime: 1, accountEpoch: 0, purchasesChecked: true } as never) });
    const res = await runPlanSync(deps);
    expect(res.status).not.toBe('ok');
    expect(calls.save).toEqual([]);
  });
});

describe('syncPlans', () => {
  it('calls made while one sync runs get the same result, and a new one starts afterwards', async () => {
    let release!: () => void;
    const gate = new Promise<void>((r) => (release = r));
    const fetchServices = jest.fn(async () => {
      await gate;
      return { serverTime: 1, accountEpoch: 0, purchasesChecked: false, services: [] };
    });
    const { deps } = fakes({ fetchServices });
    const first = syncPlans(deps);
    const second = syncPlans(deps);
    expect(second).toBe(first);
    release();
    expect((await first).status).toBe('ok');
    expect(fetchServices).toHaveBeenCalledTimes(1);
    await syncPlans(deps);
    expect(fetchServices).toHaveBeenCalledTimes(2);
  });
});

describe('storeServiceAnswer', () => {
  const deps = (account: string | null) => ({ account: async () => account, publicKey: KEY, now: () => 9_000 });

  it('stores one signed service for the linked account and returns it', async () => {
    const s = signed('svc_server_0001');
    expect(await storeServiceAnswer(s, deps(ACCOUNT))).toEqual(s);
    expect(mockSaveOne).toHaveBeenCalledWith(ACCOUNT, s, 9_000);
  });

  it('without a linked account: null and nothing stored', async () => {
    expect(await storeServiceAnswer(signed('svc_server_0001'), deps(null))).toBeNull();
    expect(mockSaveOne).not.toHaveBeenCalled();
  });

  it('a service signed for another account, tampered, or not a service at all: null and nothing stored', async () => {
    expect(await storeServiceAnswer(signed('svc_server_0001', 'cf_someone_else'), deps(ACCOUNT))).toBeNull();
    expect(await storeServiceAnswer({ ...signed('svc_server_0001'), endDate: '2027-01-01' }, deps(ACCOUNT))).toBeNull();
    for (const junk of [null, undefined, 'x', 7, [], {}]) expect(await storeServiceAnswer(junk, deps(ACCOUNT))).toBeNull();
    expect(mockSaveOne).not.toHaveBeenCalled();
  });

  it('a wrong public key rejects an otherwise valid service', async () => {
    const other = toBase64Url(ed25519.getPublicKey(ed25519.utils.randomPrivateKey()));
    expect(await storeServiceAnswer(signed('svc_server_0001'), { ...deps(ACCOUNT), publicKey: other })).toBeNull();
  });
});

describe('the default dependencies (the linked account, the flag and the key of the app)', () => {
  /* eslint-disable @typescript-eslint/no-require-imports -- the flag is read when the module loads, so it is loaded fresh */
  function loadWith(linked: { appUserId: string } | null) {
    let mod!: typeof import('../planSyncRunner');
    jest.isolateModules(() => {
      jest.doMock('../../config', () => ({ FEATURES: { plansStore: true }, PLANS_PUBLIC_KEY: KEY }));
      jest.doMock('../accountState', () => ({ getLinkedAccount: async () => linked }));
      jest.doMock('../api', () => ({
        ApiError: class ApiError extends Error {},
        plansEvents: jest.fn(),
        plansSync: async () => ({ serverTime: 1, accountEpoch: 0, purchasesChecked: true, services: [] }),
      }));
      mod = require('../planSyncRunner') as typeof import('../planSyncRunner');
    });
    return mod;
  }
  /* eslint-enable @typescript-eslint/no-require-imports */
  const planRepo = jest.requireMock('../../db/planRepo') as { pendingSyncEvents: jest.Mock; confirmEvents: jest.Mock; dropEvents: jest.Mock; saveServerServices: jest.Mock };

  it('with the flag on and an account linked, syncPlans reads the account, sends the queue and stores the answer', async () => {
    planRepo.pendingSyncEvents.mockResolvedValue([]);
    planRepo.saveServerServices.mockResolvedValue(undefined);
    const res = await loadWith({ appUserId: ACCOUNT }).syncPlans();
    expect(res.status).toBe('ok');
    expect(planRepo.pendingSyncEvents).toHaveBeenCalledWith(ACCOUNT);
    expect(planRepo.saveServerServices).toHaveBeenCalledWith(ACCOUNT, [], expect.any(Number));
  });

  it('with no account linked, syncPlans stops before touching the queue', async () => {
    expect((await loadWith(null).syncPlans()).status).toBe('no_account');
    expect(planRepo.pendingSyncEvents).not.toHaveBeenCalled();
  });

  it('storeServiceAnswer falls back to the app account and key', async () => {
    const s = signed('svc_server_0001');
    mockSaveOne.mockClear();
    const mod = loadWith({ appUserId: ACCOUNT });
    // The saved service goes through the real planRepo mock registered above.
    const stored = await mod.storeServiceAnswer(s);
    expect(stored).toEqual(s);
  });
});
