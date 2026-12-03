import { kvGet, kvSet } from '../db/repo';
import { getActiveAppUserId } from './accountState';
import { isValidDateKey } from './dates';

export type Agenda = Readonly<Record<string, string>>;
const identity = /^[A-Za-z0-9_-]{1,100}$/;
const routineId = /^[A-Za-z0-9_-]{1,100}$/;
const maxEntries = 120;

export function sanitizeAgenda(raw: unknown): Agenda {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  return Object.fromEntries(Object.entries(raw)
    .filter(([day, id]) => isValidDateKey(day) && typeof id === 'string' && routineId.test(id))
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-maxEntries));
}

function scope(owner: string) {
  if (!identity.test(owner)) throw new Error('Invalid workout schedule scope');
  return 'sw15.workoutSchedule.v1.' + owner;
}

export async function readSw15Agenda(owner: string): Promise<Agenda> {
  return sanitizeAgenda(await kvGet<unknown>(scope(owner)));
}

let queue: Promise<unknown> = Promise.resolve();

export function writeSw15AgendaDay(owner: string, day: string, id: string | null): Promise<Agenda> {
  const write = queue.then(async () => {
    if (!isValidDateKey(day) || (id !== null && !routineId.test(id))) throw new Error('Invalid scheduled day');
    const key = scope(owner);
    const current = { ...await readSw15Agenda(owner) };
    if (id === null) delete current[day];
    else {
      if (!current[day] && Object.keys(current).length >= maxEntries) throw new Error('Workout schedule is full');
      current[day] = id;
    }
    if (await getActiveAppUserId() !== owner) throw new Error('Workout schedule owner changed');
    await kvSet(key, current);
    return current;
  });
  queue = write.catch(() => undefined);
  return write;
}
