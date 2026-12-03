import { dateParam } from './dates';

export const TODAY_ROUTE = '/today' as const;

/** Return to the diary day that received the new entries, never to a malformed date. */
export function todayRoute(date: unknown = undefined) {
  return { pathname: TODAY_ROUTE, params: { date: dateParam(date) } } as const;
}
