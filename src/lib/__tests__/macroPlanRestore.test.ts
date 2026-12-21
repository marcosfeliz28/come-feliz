import { createMacroPlanRestorer } from '../macroPlanRestore';
import { sanitizeStoredMacroPlan, type PreviewPlan } from '../personalizedMacros';

const plan: PreviewPlan = { id: 'qa-old', kind: 'personalized', delivered: true, state: 'active', startDate: '2026-12-01', endDate: '2026-12-28', macros: { kcal: 2100, protein: 150, carbs: 220, fat: 60 } };
const stored = (owner = 'cf_A') => ({ owner, plan });

/** A promise the test resolves by hand, so the order of events is exact (no timers, no real storage). */
const deferred = <T,>() => {
  let resolve!: (v: T) => void;
  const promise = new Promise<T>((r) => { resolve = r; });
  return { promise, resolve };
};

function setup(over: { read?: () => Promise<unknown>; account?: () => Promise<string | null>; overlay?: boolean } = {}) {
  const applied: PreviewPlan[] = [];
  const restorer = createMacroPlanRestorer({
    read: over.read ?? (async () => stored()),
    account: over.account ?? (async () => 'cf_A'),
    hasOverlay: () => over.overlay ?? false,
    apply: (p) => applied.push(p),
  });
  return { restorer, applied };
}

describe('Dot QA 21-dic: a plan read before an account change never comes back after it', () => {
  test('control: no change, the same user gets their plan back', async () => {
    const { restorer, applied } = setup();
    await restorer.run();
    expect(applied.map((p) => p.id)).toEqual(['qa-old']);
  });
  test('control: the read finished before the change, so nothing is pending and the change leaves null', async () => {
    const { restorer, applied } = setup();
    await restorer.run();
    restorer.invalidate();
    expect(applied).toHaveLength(1); // it was restored for the account of that moment; the change then clears it in startup
  });
  test('SWITCH or UNLINK while the read is pending: the late read restores nothing', async () => {
    const read = deferred<unknown>();
    const { restorer, applied } = setup({ read: () => read.promise });
    const running = restorer.run();
    restorer.invalidate(); // the linked account changed (switch) or was removed (unlink)
    read.resolve(stored()); // the old plan arrives late
    await running;
    expect(applied).toEqual([]);
  });
  test('the account lookup arriving late is also cut off', async () => {
    const who = deferred<string | null>();
    const { restorer, applied } = setup({ account: () => who.promise });
    const running = restorer.run();
    restorer.invalidate();
    who.resolve('cf_A');
    await running;
    expect(applied).toEqual([]);
  });
  test('a read that starts after the change works again (the same user comes back)', async () => {
    const { restorer, applied } = setup();
    restorer.invalidate();
    await restorer.run();
    expect(applied.map((p) => p.id)).toEqual(['qa-old']);
  });
  test('a plan stored for another account is never restored, nor on an unlinked phone', async () => {
    for (const account of ['cf_B', null]) {
      const { restorer, applied } = setup({ account: async () => account });
      await restorer.run();
      expect(applied).toEqual([]);
    }
  });
  test('an overlay already in place is not replaced, and a failing read restores nothing', async () => {
    const a = setup({ overlay: true });
    await a.restorer.run();
    expect(a.applied).toEqual([]);
    const b = setup({ read: async () => { throw new Error('sqlite'); } });
    await expect(b.restorer.run()).resolves.toBeUndefined();
    expect(b.applied).toEqual([]);
  });
  test('only a well-formed stored record counts', () => {
    expect(sanitizeStoredMacroPlan(stored(), 'cf_A')).toEqual(plan);
    expect(sanitizeStoredMacroPlan(plan, 'cf_A')).toBeNull(); // the old shape without an owner
    expect(sanitizeStoredMacroPlan(stored(), null)).toBeNull();
    expect(sanitizeStoredMacroPlan({ owner: 'cf_A', plan: { ...plan, state: 'finished' } }, 'cf_A')).toBeNull();
    expect(sanitizeStoredMacroPlan('x', 'cf_A')).toBeNull();
  });
});
