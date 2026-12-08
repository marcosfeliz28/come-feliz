/*
 * The coaching team (audit point 65, docs/DISENO-DOS-COACHES.md): Marcos Feliz and Génesis Vargas sell and attend the
 * personalized plans together. Shared by the app and the Central; the server keeps the same roster
 * (server/src/lib/coaches.ts). Who attends a plan is a label the server stores per service: it changes the name the
 * client reads and the Central's filter, not who can read anything: one shared Central key on purpose (owner, DM-01,
 * 8 Dec 2026), so either coach can open and act on the other's clients to give support.
 */

export const COACH_IDS = ['marcos', 'genesis'] as const;
export type CoachId = (typeof COACH_IDS)[number];
export const DEFAULT_COACH: CoachId = 'marcos';

export const COACHES: Record<CoachId, { name: string; first: string; initials: string }> = {
  marcos: { name: 'Marcos Feliz', first: 'Marcos', initials: 'MF' },
  genesis: { name: 'Génesis Vargas', first: 'Génesis', initials: 'GV' },
};

/** «Marcos Feliz y Génesis Vargas» / «Marcos Feliz and Génesis Vargas». */
export function teamNames(locale: string): string {
  return `${COACHES.marcos.name} ${locale.startsWith('en') ? 'and' : 'y'} ${COACHES.genesis.name}`;
}

export function isCoachId(v: unknown): v is CoachId {
  return typeof v === 'string' && (COACH_IDS as readonly string[]).includes(v);
}

/** A value from the server or a file as a coach id; anything else (missing, older server) is the default coach. */
export function coachIdOf(v: unknown): CoachId {
  return isCoachId(v) ? v : DEFAULT_COACH;
}

/** A coach id, or null when the value is not one (an older server that does not say). */
export function maybeCoachId(v: unknown): CoachId | null {
  return isCoachId(v) ? v : null;
}

/**
 * Who attends each client, from the plan services the Central lists (newest first, as the server orders them): the
 * coach of the client's newest plan that is not refunded or deleted. A client without one is not in the map.
 */
export function coachByClient(services: readonly { client: string; coach?: unknown; state: string; createdAt: number }[]): Map<string, CoachId> {
  const out = new Map<string, { coach: CoachId; at: number }>();
  for (const s of services) {
    if (s.state === 'deleted' || s.state === 'refunded') continue;
    const prev = out.get(s.client);
    if (!prev || s.createdAt > prev.at) out.set(s.client, { coach: coachIdOf(s.coach), at: s.createdAt });
  }
  return new Map([...out].map(([client, v]) => [client, v.coach]));
}

/** The Central's «Mis clientes» filter: everyone, or one coach's clients (a client without a plan counts as the default coach's). */
export type CoachFilter = 'all' | CoachId;

export function isCoachFilter(v: unknown): v is CoachFilter {
  return v === 'all' || isCoachId(v);
}

export function filterByCoach<T extends { client: string }>(list: readonly T[], byClient: ReadonlyMap<string, CoachId>, filter: CoachFilter): T[] {
  if (filter === 'all') return [...list];
  return list.filter((x) => (byClient.get(x.client) ?? DEFAULT_COACH) === filter);
}
