import { CHALLENGE_EQUIVALENTS, canonicalOwnId, challengeExercises, ownExercise, ownExercises, parseOwnExercises } from '../ownExercises';

const raw: { id: string }[] = [...require('../../data/own-exercises.json'), ...require('../../data/own-exercises-extra.json')];

it('resolves every raw and challenge id to itself or to its declared canonical id', () => {
  const ids = [...raw.map((e) => e.id), ...challengeExercises().map((e) => e.id)];
  const { rejected } = parseOwnExercises(raw);
  const collapsed = ids.filter((id) => ownExercise(id)?.id !== id).map((id) => `${id} -> ${ownExercise(id)?.id}`);
  expect(rejected).toEqual([]);
  expect(new Set(ids).size).toBe(ids.length);
  for (const id of ids) expect(ownExercise(id)?.id).toBe(canonicalOwnId(id));
  expect([...collapsed].sort()).toEqual(Object.entries(CHALLENGE_EQUIVALENTS).map(([to, from]) => `${from} -> ${to}`).sort());
});

it('has no repeated Spanish names in the catalog', () => {
  const names = ownExercises().map((e) => e.name.es);
  expect(names.filter((n, i) => names.indexOf(n) !== i)).toEqual([]);
});

it('has no repeated English names in the catalog', () => {
  const names = ownExercises().map((e) => e.name.en);
  expect(names.filter((n, i) => names.indexOf(n) !== i)).toEqual([]);
});
