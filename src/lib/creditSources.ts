/**
 * L2-10: where the AI photos that are left come from, as the server splits them (POST /v1/credits `creditSources`,
 * server/src/lib/credits.ts creditSource): the photos included with Macros Avanzada / Versión completa, the 30-photo packs,
 * or a retired purchase. The phone only repeats the server's numbers: no dates, no states of its own.
 */
export type CreditSources = { macros: number; pack: number; legacy: number };

const count = (v: unknown): number | null => (typeof v === 'number' && Number.isInteger(v) && v >= 0 ? v : null);

/** The server's split, kept only when it is well formed and adds up to `remaining`; otherwise null (show the total only). */
export function sanitizeCreditSources(raw: unknown, remaining: number): CreditSources | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const macros = count(r.macros);
  const pack = count(r.pack);
  const legacy = count(r.legacy);
  if (macros === null || pack === null || legacy === null || macros + pack + legacy !== remaining) return null;
  return { macros, pack, legacy };
}

/** The non-empty origins in a fixed order, for «10 de Macros Avanzada · 30 del paquete». */
export function creditSourceParts(sources: CreditSources): { key: keyof CreditSources; count: number }[] {
  return (['macros', 'pack', 'legacy'] as const).filter((k) => sources[k] > 0).map((key) => ({ key, count: sources[key] }));
}
