import { localWorkoutJournalOwner } from '../workoutJournalOwner';

function storage() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, value); },
  };
}
const first = 'cf_' + 'A'.repeat(43);
const second = 'cf_' + 'B'.repeat(43);

it('keeps an opaque web owner across reads and never reuses it for another browser store', () => {
  const browserA = storage();
  expect(localWorkoutJournalOwner(browserA, () => first)).toBe(first);
  expect(localWorkoutJournalOwner(browserA, () => second)).toBe(first);
  expect(localWorkoutJournalOwner(storage(), () => second)).toBe(second);
});

it('does not accept malformed or unpersisted owners', () => {
  expect(localWorkoutJournalOwner(storage(), () => 'not-an-id')).toBeNull();
  expect(localWorkoutJournalOwner({ getItem: () => null, setItem: () => { throw new Error('blocked'); } }, () => first)).toBeNull();
  expect(localWorkoutJournalOwner({ getItem: () => 'broken', setItem: jest.fn() }, () => first)).toBeNull();
});
