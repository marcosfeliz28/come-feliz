import { kvGet, kvSet } from '../db/repo';
import { getActiveAppUserId } from './accountState';
import { sw15ExerciseId } from './sw15ExerciseDetail';

const PREFIX = 'sw15.exerciseFavorites.v1:';
const MAX_FAVORITES = 100;
let writes: Promise<unknown> = Promise.resolve();

function cleanFavorites(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return [...new Set(raw.slice(0, MAX_FAVORITES).map(sw15ExerciseId).filter((value): value is string => value !== null))];
}

export async function readSw15ExerciseFavorites(expectedOwner?: string): Promise<string[]> {
  const owner = await getActiveAppUserId();
  if (!owner || (expectedOwner && owner !== expectedOwner)) return [];
  const ids = cleanFavorites(await kvGet<unknown>(PREFIX + owner));
  // Identity can change during I/O. Never expose the previous profile's favorites on return.
  return (await getActiveAppUserId()) === owner ? ids : [];
}

export async function setSw15ExerciseFavorite(value: string, favorite: boolean, expectedOwner?: string): Promise<string[]> {
  const id = sw15ExerciseId(value);
  const owner = await getActiveAppUserId();
  if (!id || !owner || (expectedOwner && owner !== expectedOwner)) throw new Error('Exercise favorite unavailable');
  const op = writes.then(async () => {
    const before = cleanFavorites(await kvGet<unknown>(PREFIX + owner));
    if ((await getActiveAppUserId()) !== owner) throw new Error('Exercise profile changed');
    const next = favorite ? [...new Set([...before, id])] : before.filter((entry) => entry !== id);
    if (next.length > MAX_FAVORITES) throw new Error('Exercise favorites capacity reached');
    await kvSet(PREFIX + owner, next);
    return (await getActiveAppUserId()) === owner ? next : [];
  });
  writes = op.catch(() => undefined);
  return op;
}
