/// <reference types="jest" />
/*
 * One sync of «Retos y planes» (phase B), with the network and the database faked: off without the flag,
 * the key or an account; the queue goes out in groups and confirmed or refused events leave it; services
 * are stored only if every one is signed for this account; a switch of account meanwhile stores nothing;
 * no network is «offline», never an exception.
 */
jest.mock('../../db', () => ({ runInTransaction: jest.fn(), getDb: jest.fn(), SCHEMA_VERSION: 9 }));

/* eslint-disable import/first -- jest.mock must come before the imports it affects */
import { ed25519 } from '@noble/curves/ed25519';

import type { PlanEvent } from '../../db/planRepo';
import { ApiError } from '../api';
import { toBase64Url } from '../identity';
import { serviceSignedText, type ServerService } from '../planSync';
import { runPlanSync, syncPlans, verifiedServices, type PlanSyncDeps } from '../planSyncRunner';
/* eslint-enable import/first */

const ACCOUNT = 'cf_account_a';
const secret = ed25519.utils.randomPrivateKey();
const KEY = toBase64Url(ed25519.getPublicKey(secret));

function signed(id: string, account = ACCOUNT): ServerService {
  const s: ServerService = {
    id,
    product: 'guide_cut',
    kind: 'guide',
    state: 'active',
    round: 1,
    template: 'ejemplo-1',
    startDate: '2026-10-01',
    endDate: '2026-10-21',
    pausesUsed: 0,
    pausedAt: null,
    epoch: 0,
    validUntil: 2_000,
    serverTime: 1_000,
    signature: '',
    marks: [],
  };
  s.signature = toBase64Url(ed25519.sign(new TextEncoder().encode(serviceSignedText(account, s)), secret));
  return s;
}

const event = (n: number): PlanEvent => ({ id: `evt-${String(n).padStart(6, '0')}`, serviceId: 'svc_server_0001', target: 'day:1', done: true, account: ACCOUNT, epoch: 0, createdAt: n });

function fakes(over: Partial<PlanSyncDeps> = {}) {
  const log = { sent: [] as string[][], confirmed: [] as string[], dropped: [] as string[], saved: null as ServerService[] | null };
  const deps: PlanSyncDeps = {
    enabled: true,
    publicKey: KEY,
    now: () => 5_000,
    account: async () => ACCOUNT,
    pending: async () => [event(1), event(2)],
    sendEvents: async (events) => {
      log.sent.push(events.map((e) => e.id));
      return { serverTime: 5_000, accepted: [events[0].id], rejected: events.slice(1).map((e) => ({ id: e.id, reason: 'stale_epoch' })) };
    },
    confirm: async (ids) => void log.confirmed.push(...ids),
    drop: async (ids) => void log.dropped.push(...ids),
    fetchServices: async () => ({ serverTime: 5_000, accountEpoch: 0, purchasesChecked: true, services: [signed('svc_server_0001')] }),
    save: async (_account, services) => {
      log.saved = [...services];
    },
    ...over,
  };
  return { deps, log };
}

describe('plan sync runner', () => {
  it('off without the flag, the public key or a linked account', async () => {
    expect((await runPlanSync(fakes({ enabled: false }).deps)).status).toBe('off');
    expect((await runPlanSync(fakes({ publicKey: '' }).deps)).status).toBe('off');
    expect((await runPlanSync(fakes({ account: async () => null }).deps)).status).toBe('no_account');
  });

  it('sends the queue, confirms what was accepted, drops what was refused, then stores the signed services', async () => {
    const { deps, log } = fakes();
    expect(await runPlanSync(deps)).toEqual({ status: 'ok', purchasesChecked: true, at: 5_000 });
    expect(log.sent).toEqual([['evt-000001', 'evt-000002']]);
    expect(log.confirmed).toEqual(['evt-000001']);
    expect(log.dropped).toEqual(['evt-000002']);
    expect(log.saved?.map((s) => s.id)).toEqual(['svc_server_0001']);
  });

  it('a long queue goes in groups of 200', async () => {
    const { deps, log } = fakes({ pending: async () => Array.from({ length: 450 }, (_, i) => event(i)) });
    await runPlanSync(deps);
    expect(log.sent.map((g) => g.length)).toEqual([200, 200, 50]);
  });

  it('stores nothing if any service is not signed for this account', async () => {
    for (const services of [[signed('svc_server_0001'), signed('svc_server_0002', 'cf_someone_else')], [{ ...signed('svc_server_0001'), state: 'refunded' }], [{ id: 'x' }]]) {
      const { deps, log } = fakes({ fetchServices: async () => ({ serverTime: 1, accountEpoch: 0, purchasesChecked: true, services }) });
      expect((await runPlanSync(deps)).status).toBe('bad_signature');
      expect(log.saved).toBeNull();
    }
  });

  it('if the account changes while waiting, stores nothing', async () => {
    let calls = 0;
    const { deps, log } = fakes({ account: async () => (++calls === 1 ? ACCOUNT : 'cf_account_b') });
    expect((await runPlanSync(deps)).status).toBe('no_account');
    expect(log.saved).toBeNull();
  });

  it('without network it says «offline»; other failures «error»; never throws', async () => {
    const offline = fakes({ fetchServices: async () => Promise.reject(new ApiError('network', 0)) });
    expect((await runPlanSync(offline.deps)).status).toBe('offline');
    const broken = fakes({ sendEvents: async () => Promise.reject(new ApiError('server', 500)) });
    expect((await runPlanSync(broken.deps)).status).toBe('error');
    expect(broken.log.saved).toBeNull();
  });

  it('verifiedServices: all or nothing', () => {
    expect(verifiedServices(ACCOUNT, [signed('svc_server_0001')], KEY)?.length).toBe(1);
    expect(verifiedServices(ACCOUNT, [], KEY)).toEqual([]);
    expect(verifiedServices(ACCOUNT, [signed('svc_server_0001'), null], KEY)).toBeNull();
  });
});

describe('plan sync never throws', () => {
  it('a failing account lookup is an error status, not an exception', async () => {
    const { deps, log } = fakes({ account: async () => Promise.reject(new Error('storage')) });
    expect((await runPlanSync(deps)).status).toBe('error');
    expect(log.saved).toBeNull();
  });

  it('the default syncPlans is off while plansStore is off (no network, no account read)', async () => {
    expect((await syncPlans()).status).toBe('off');
  });
});
