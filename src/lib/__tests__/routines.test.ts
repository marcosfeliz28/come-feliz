import {
  addRoutine,
  availableItems,
  draftProblem,
  duplicateRoutine,
  isAvailable,
  itemProblem,
  moveItem,
  removeRoutine,
  ROUTINE_LIMITS,
  sanitizeRoutines,
  setsDoneInRun,
  unavailableItems,
  updateRoutine,
  type Routine,
  type RoutineDraft,
} from '../routines';

// Real ids of the library (the challenge's squat and plank, a library entry) and one that left it.
const GONE = 'ejercicio-que-ya-no-esta';
const draft = (name = 'Piernas', items: RoutineDraft['items'] = [{ exercise: 'squat', sets: 3, reps: 10 }]): RoutineDraft => ({ name, items });
const ids = (list: Routine[]) => list.map((r) => r.id);

describe('routines (my routines)', () => {
  it('adds a routine with a trimmed name and keeps only the fields that were typed', () => {
    const list = addRoutine([], draft('  Piernas  ', [{ exercise: 'squat', sets: 3, reps: 10, seconds: undefined }]), { id: 'r1', now: 5 });
    expect(list).toEqual([{ id: 'r1', name: 'Piernas', items: [{ exercise: 'squat', sets: 3, reps: 10 }], createdAt: 5, updatedAt: 5 }]);
  });

  it('refuses a draft that breaks a limit, and returns the list unchanged', () => {
    const base = addRoutine([], draft(), { id: 'a', now: 1 });
    expect(addRoutine(base, draft('   '), { id: 'b', now: 2 })).toEqual(base);
    expect(addRoutine(base, draft('x'.repeat(61)), { id: 'b', now: 2 })).toEqual(base);
    expect(addRoutine(base, draft('Otra', []), { id: 'b', now: 2 })).toEqual(base);
    expect(addRoutine(base, draft('Otra', [{ exercise: 'squat', sets: 11 }]), { id: 'b', now: 2 })).toEqual(base);
    expect(addRoutine(base, draft('Otra', [{ exercise: 'squat', sets: 1, reps: 101 }]), { id: 'b', now: 2 })).toEqual(base);
    expect(addRoutine(base, draft('Otra'), { id: 'a', now: 2 })).toEqual(base);
  });

  it('limits to 30 routines and 20 items each', () => {
    let list: Routine[] = [];
    for (let i = 0; i < ROUTINE_LIMITS.routines + 3; i++) list = addRoutine(list, draft(`R${i}`), { id: `r${i}`, now: i });
    expect(list).toHaveLength(30);
    const many = Array.from({ length: 21 }, () => ({ exercise: 'squat', sets: 1 }));
    expect(draftProblem(draft('x', many))).toBe('items');
  });

  it('validates the seconds of a timed item, and the shape of the exercise id', () => {
    expect(itemProblem({ exercise: 'plank', sets: 2, seconds: 4 })).toBe('seconds');
    expect(itemProblem({ exercise: 'plank', sets: 2, seconds: 3601 })).toBe('seconds');
    expect(itemProblem({ exercise: 'plank', sets: 2, seconds: 30 })).toBeNull();
    expect(itemProblem({ exercise: 'Con Espacios!', sets: 2 })).toBe('exercise');
    expect(itemProblem({ exercise: 'a'.repeat(65), sets: 2 })).toBe('exercise');
    expect(itemProblem({ exercise: 'squat', sets: 2.5 })).toBe('sets');
  });

  it('knows whether an exercise is still in the library', () => {
    expect(isAvailable('squat')).toBe(true);
    expect(isAvailable('puente-de-gluteos')).toBe(true); // a library id merged into the challenge's, still resolves
    expect(isAvailable(GONE)).toBe(false);
  });

  it('keeps an exercise that left the library, with its numbers, instead of dropping it', () => {
    const raw = [
      {
        id: 'a',
        name: '  Brazos ',
        items: [{ exercise: 'squat', sets: 2, reps: 8 }, { exercise: GONE, sets: 4, reps: 12 }, { exercise: 'plank', sets: 0 }],
        createdAt: 3,
        updatedAt: 4,
      },
      { id: 'b', name: 'Solo ausentes', items: [{ exercise: GONE, sets: 2 }] },
      { id: 'a', name: 'Duplicada', items: [{ exercise: 'lunge', sets: 1 }] },
      { id: 'c', name: '', items: [{ exercise: 'lunge', sets: 1 }] },
      { id: 'd', name: 'Nulos', items: [{ exercise: 'lunge', sets: 1, reps: null, seconds: null }] },
      null,
      'x',
    ];
    const out = sanitizeRoutines(raw);
    expect(out).toEqual([
      {
        id: 'a',
        name: 'Brazos',
        items: [
          { exercise: 'squat', sets: 2, reps: 8 },
          { exercise: GONE, sets: 4, reps: 12 },
        ],
        createdAt: 3,
        updatedAt: 4,
      },
      { id: 'b', name: 'Solo ausentes', items: [{ exercise: GONE, sets: 2 }], createdAt: 0, updatedAt: 0 },
      { id: 'd', name: 'Nulos', items: [{ exercise: 'lunge', sets: 1 }], createdAt: 0, updatedAt: 0 },
    ]);
    expect(sanitizeRoutines('no es lista')).toEqual([]);
  });

  it('drops only what is malformed: a bad id or numbers, and routines left with no valid item', () => {
    const raw = [{ id: 'x', name: 'Mala', items: [{ exercise: 'Con Espacios', sets: 2 }, { exercise: 'squat', sets: 0 }] }];
    expect(sanitizeRoutines(raw)).toEqual([]);
  });

  it('separates the available items from the unavailable ones, and keeps the order', () => {
    const items = [{ exercise: GONE, sets: 2 }, { exercise: 'squat', sets: 3, reps: 10 }, { exercise: GONE + '-2', sets: 1 }];
    expect(availableItems(items)).toEqual([{ exercise: 'squat', sets: 3, reps: 10 }]);
    expect(unavailableItems(items).map((i) => i.exercise)).toEqual([GONE, GONE + '-2']);
  });

  it('saves a routine that still has unavailable items, so the person decides when to remove them', () => {
    const list = addRoutine([], draft('Mixta', [{ exercise: GONE, sets: 2, reps: 5 }, { exercise: 'squat', sets: 3, reps: 10 }]), { id: 'm', now: 1 });
    expect(list[0]!.items.map((i) => i.exercise)).toEqual([GONE, 'squat']);
    const edited = updateRoutine(list, 'm', draft('Mixta', [{ exercise: 'squat', sets: 3, reps: 10 }]), 2);
    expect(edited[0]!.items).toEqual([{ exercise: 'squat', sets: 3, reps: 10 }]);
  });

  it('updates a routine keeping its creation time, and removes one', () => {
    const list = addRoutine([], draft(), { id: 'a', now: 1 });
    const edited = updateRoutine(list, 'a', draft('Nueva', [{ exercise: 'plank', sets: 2, seconds: 30 }]), 9);
    expect(edited).toEqual([{ id: 'a', name: 'Nueva', items: [{ exercise: 'plank', sets: 2, seconds: 30 }], createdAt: 1, updatedAt: 9 }]);
    expect(updateRoutine(list, 'zzz', draft(), 9)).toEqual(list);
    expect(removeRoutine(edited, 'a')).toEqual([]);
  });

  it('duplicates a routine right after the original, with a suffix, and respects the limits', () => {
    let list = addRoutine([], draft('A'), { id: 'a', now: 1 });
    list = addRoutine(list, draft('B'), { id: 'b', now: 2 });
    const copy = duplicateRoutine(list, 'a', { newId: 'c', now: 7, suffix: '(copia)' });
    expect(ids(copy)).toEqual(['a', 'c', 'b']);
    expect(copy[1]).toEqual({ id: 'c', name: 'A (copia)', items: [{ exercise: 'squat', sets: 3, reps: 10 }], createdAt: 7, updatedAt: 7 });
    expect(duplicateRoutine(list, 'missing', { newId: 'c', now: 7, suffix: '(copia)' })).toEqual(list);
    const long = addRoutine([], draft('x'.repeat(55)), { id: 'l', now: 1 });
    expect(duplicateRoutine(long, 'l', { newId: 'm', now: 1, suffix: '(copia)' })).toEqual(long);
  });

  it('moves an item up or down and leaves it alone outside the list', () => {
    expect(moveItem(['a', 'b', 'c'], 0, 2)).toEqual(['b', 'c', 'a']);
    expect(moveItem(['a', 'b', 'c'], 2, 1)).toEqual(['a', 'c', 'b']);
    expect(moveItem(['a', 'b'], 0, -1)).toEqual(['a', 'b']);
    expect(moveItem(['a', 'b'], 1, 1)).toEqual(['a', 'b']);
  });

  it('counts only the sets of this exercise logged since the run started (merged ids count as one)', () => {
    const sets = [
      { exercise: 'squat', createdAt: 100 }, // before the run
      { exercise: 'squat', createdAt: 205 },
      { exercise: 'squat', createdAt: 210 },
      { exercise: 'plank', createdAt: 220 }, // another exercise
      { exercise: 'puente-de-gluteos', createdAt: 230 }, // library id of glute_bridge
      { exercise: 'glute_bridge', createdAt: 240 },
    ];
    expect(setsDoneInRun(sets, 'squat', 200)).toBe(2);
    expect(setsDoneInRun(sets, 'glute_bridge', 200)).toBe(2);
    expect(setsDoneInRun(sets, 'plank', 200)).toBe(1);
    expect(setsDoneInRun(sets, 'squat', 0)).toBe(3);
    expect(setsDoneInRun(sets, 'lunge', 0)).toBe(0);
  });
});
