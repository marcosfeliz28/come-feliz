import {
  LEGACY_ROUTINES_MAX,
  legacyRoutinesFromBackup,
  legacyRoutinesFromBackupCounted,
  mergeIntoLegacyRoutines,
  pendingLegacyRoutines,
  planLegacyAdoption,
  planLegacyRoutineMerge,
  readLegacyRoutineList,
  readOtherProfileRoutines,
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
    const pending = pendingLegacyRoutines(legacy, [r('mine', 'C')], { batches: [] }, OWNER);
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

describe('the cap of the old list (300) never drops anything silently', () => {
  const many = (n: number, from = 0) => Array.from({ length: n }, (_, i) => r(`x${from + i}`, `Rutina ${from + i}`));

  it('keeps every existing entry, adds none past the cap, and says how many could not be kept', () => {
    const local = many(LEGACY_ROUTINES_MAX - 2);
    const plan = planLegacyRoutineMerge(local, [r('a', 'Nueva 1'), r('b', 'Nueva 2'), r('c', 'Nueva 3'), r('d', 'Nueva 4'), r('x0', 'Rutina 0')]);
    expect(plan.added).toBe(2);
    expect(plan.notKept).toBe(2);
    expect(plan.merged).toHaveLength(LEGACY_ROUTINES_MAX);
    expect(plan.merged!.slice(0, local.length)).toEqual(local);
    // Already full: nothing is added, nothing is rewritten.
    expect(planLegacyRoutineMerge(plan.merged, [r('e', 'Nueva 5')])).toEqual({ merged: null, added: 0, notKept: 1 });
    // A stored list longer than the cap (older version) is shown whole and kept whole.
    const long = many(LEGACY_ROUTINES_MAX + 5);
    expect(readLegacyRoutineList(long)).toHaveLength(LEGACY_ROUTINES_MAX + 5);
    expect(planLegacyRoutineMerge(long, [r('f', 'Nueva 6')])).toEqual({ merged: null, added: 0, notKept: 1 });
  });

  it('counts the routines a file brings past the cap', () => {
    const counted = legacyRoutinesFromBackupCounted(many(LEGACY_ROUTINES_MAX + 3), []);
    expect(counted.routines).toHaveLength(LEGACY_ROUTINES_MAX);
    expect(counted.overLimit).toBe(3);
  });
});

describe('routines from before kept by other ids of this phone', () => {
  const PREFIX = 'personalRoutines:v1:';
  const B = `cf_${'B'.repeat(43)}`;
  const envelope = (owner: string, routines: unknown[]) => ({ version: 1, scope: 'personal', ownerAppUserId: owner, routines });

  it('lists every store but the active one, each routine on its own, provenance read-only, never hidden', () => {
    const rows = [
      { key: PREFIX + OWNER, value: envelope(OWNER, [r('own', 'Mía')]) },
      { key: PREFIX + B, value: envelope(B, [r('b1', 'De B'), { ...r('b2', 'Del plan'), planId: 'p' }, { broken: true }]) },
      { key: 'other', value: envelope(B, [r('z', 'Z')]) },
    ];
    expect(readOtherProfileRoutines(rows, PREFIX, OWNER).map((x) => [x.routine.name, x.adoptable, x.from])).toEqual([['De B', true, B], ['Del plan', false, B]]);
    expect(readOtherProfileRoutines(rows, PREFIX, null).map((x) => x.routine.name)).toEqual(['Mía', 'De B', 'Del plan']);
  });

  it('counts only the current owner\'s adoptions, and only while the copy exists', () => {
    const legacy = readLegacyRoutineList([r('a', 'A'), r('b', 'B')]);
    const copyA = { ...r('copy-a', 'A'), createdAt: 5, updatedAt: 5 };
    const copyB = { ...r('copy-b', 'B'), createdAt: 5, updatedAt: 5 };
    const record = { batches: [
      { owner: OWNER, at: 5, entries: [{ fingerprint: routineFingerprint(copyA), copy: copyA }] },
      { owner: B, at: 6, entries: [{ fingerprint: routineFingerprint(copyB), copy: copyB }] },
    ] };
    // A's copy was renamed: still counted. B's adoption does not hide «B» from A.
    expect(pendingLegacyRoutines(legacy, [{ ...copyA, name: 'A renombrada', updatedAt: 9 }], record, OWNER).map((p) => p.routine.name)).toEqual(['B']);
    // A deleted its copy: «A» is offered again.
    expect(pendingLegacyRoutines(legacy, [], record, OWNER).map((p) => p.routine.name)).toEqual(['A', 'B']);
  });
});
