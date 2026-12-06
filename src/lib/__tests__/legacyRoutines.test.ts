import {
  legacyRoutinesFromBackup,
  mergeIntoLegacyRoutines,
  pendingLegacyRoutines,
  planLegacyAdoption,
  readLegacyRoutineList,
  routineFingerprint,
  sanitizeLegacyRoutineAdoptions,
} from '../legacyRoutines';
import type { Routine } from '../routines';

const r = (id: string, name: string, reps = 10): Routine => ({ id, name, items: [{ exercise: 'squat', sets: 3, reps }], createdAt: 1, updatedAt: 1 });
const OWNER = `cf_${'A'.repeat(43)}`;

describe('routineFingerprint', () => {
  it('ignores ids, times and surrounding spaces, not the items', () => {
    const later: Routine = { ...r('b', ' Piernas '), createdAt: 9 };
    expect(routineFingerprint(r('a', 'Piernas'))).toBe(routineFingerprint(later));
    expect(routineFingerprint(r('a', 'Piernas'))).not.toBe(routineFingerprint(r('a', 'Piernas', 11)));
  });
});

describe('mergeIntoLegacyRoutines', () => {
  it('keeps local entries exactly, appends new ones with free ids, and returns null when nothing is new', () => {
    const local = [{ ...r('a', 'Piernas'), extra: 'kept' }, 'not a routine'];
    const merged = mergeIntoLegacyRoutines(local, [r('a', 'Brazos'), r('z', 'Piernas')], () => 'fresh');
    expect(merged).toEqual([local[0], 'not a routine', { ...r('fresh', 'Brazos') }]);
    expect(mergeIntoLegacyRoutines(merged, [r('q', 'Brazos')])).toBeNull();
    expect(mergeIntoLegacyRoutines(null, [r('a', 'Piernas')])).toEqual([r('a', 'Piernas')]);
    // A stored value that is not a list is left alone.
    expect(mergeIntoLegacyRoutines({ weird: true }, [r('a', 'Piernas')])).toBeNull();
  });
});

describe('legacyRoutinesFromBackup', () => {
  it('takes the old list and every personal store (any owner), leaving out plan/gift provenance and duplicates', () => {
    const envelope = (owner: string, routines: unknown[]) => ({ version: 1, scope: 'personal', ownerAppUserId: owner, routines });
    const out = legacyRoutinesFromBackup(
      [r('a', 'Vieja'), { ...r('p', 'Del plan'), origin: 'plan' }],
      [envelope(OWNER, [r('b', 'De A'), r('c', 'Vieja')]), envelope('anyone', [r('d', 'De otro')]), { version: 2, routines: [r('e', 'X')] }, null],
    );
    expect(out.map((x) => x.name)).toEqual(['Vieja', 'De A', 'De otro']);
  });
});

describe('adoption plan and record', () => {
  it('copies only adoptable pending routines, as many as fit', () => {
    const legacy = readLegacyRoutineList([r('a', 'A'), { ...r('b', 'B'), planId: 'x' }, r('c', 'C')]);
    expect(legacy.map((l) => l.adoptable)).toEqual([true, false, true]);
    const pending = pendingLegacyRoutines(legacy, [r('mine', 'C')], { batches: [] });
    expect(pending.map((p) => p.routine.name)).toEqual(['A', 'B']);
    let n = 0;
    const plan = planLegacyAdoption(pending, [], { newId: () => `n${++n}`, now: 5 });
    expect(plan.next.map((x) => [x.id, x.name, x.createdAt])).toEqual([['n1', 'A', 5]]);
    expect(plan.left).toBe(0);
  });

  it('refuses a malformed record as a whole', () => {
    const copy = r('n1', 'A');
    const ok = { batches: [{ owner: OWNER, at: 1, entries: [{ fingerprint: routineFingerprint(copy), copy }] }] };
    expect(sanitizeLegacyRoutineAdoptions(ok)).toEqual(ok);
    expect(sanitizeLegacyRoutineAdoptions({ batches: [{ ...ok.batches[0], owner: 'x' }] })).toBeNull();
    expect(sanitizeLegacyRoutineAdoptions({ batches: [{ ...ok.batches[0], entries: [{ fingerprint: 'other', copy }] }] })).toBeNull();
  });
});
