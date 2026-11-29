/// <reference types="jest" />
import type { PlanService } from '../../db/planRepo';
import { confirmPurchasedService, knownServiceIds } from '../planPurchaseConfirm';
import type { PlanSyncOutcome } from '../planSyncRunner';

const svc = (id: string, product: PlanService['product'] = 'guide_cut', state: PlanService['state'] = 'assigned') => ({ id, product, state }) as PlanService;
const out = (status: PlanSyncOutcome['status'], purchasesChecked?: boolean): PlanSyncOutcome => ({ status, purchasesChecked, at: 1 });

describe('confirmPurchasedService (audit P03)', () => {
  it('confirmed only with sync ok + purchasesChecked + a service that was not there before', async () => {
    const list = jest.fn(async () => [svc('old'), svc('new'), svc('other', 'guide_bulk')]);
    const r = await confirmPurchasedService({ sync: async () => out('ok', true), list }, 'guide_cut', ['old']);
    expect(r).toMatchObject({ status: 'confirmed', service: { id: 'new' } });
  });

  it('a generic sync OK without purchasesChecked is not a confirmation', async () => {
    const list = jest.fn(async () => [svc('new')]);
    expect(await confirmPurchasedService({ sync: async () => out('ok', false), list }, 'guide_cut', [])).toEqual({ status: 'confirming' });
    expect(await confirmPurchasedService({ sync: async () => out('ok'), list }, 'guide_cut', [])).toEqual({ status: 'confirming' });
  });

  it('an old record of the same product is not the new purchase', async () => {
    const r = await confirmPurchasedService({ sync: async () => out('ok', true), list: async () => [svc('old')] }, 'guide_cut', ['old']);
    expect(r).toEqual({ status: 'confirming' });
  });

  it('offline, errors and thrown failures are «confirming», never a reason to buy again', async () => {
    for (const status of ['offline', 'error', 'bad_signature', 'no_account', 'off'] as const) {
      expect(await confirmPurchasedService({ sync: async () => out(status), list: async () => [svc('new')] }, 'guide_cut', [])).toEqual({ status: 'confirming' });
    }
    expect(await confirmPurchasedService({ sync: async () => { throw new Error('x'); }, list: async () => [] }, 'guide_cut', [])).toEqual({ status: 'confirming' });
  });

  it('knownServiceIds lists only the product', async () => {
    expect(await knownServiceIds(async () => [svc('a'), svc('b', 'guide_bulk')], 'guide_cut')).toEqual(['a']);
  });
});
