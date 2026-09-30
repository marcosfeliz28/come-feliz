/**
 * POST /v1/credits — tier, AI photo credits and Coach months of a RevenueCat user.
 *
 * Header X-App-User-Id (required; X-Coach-Token is not used here). Body optional:
 * `{ "refresh": true }` (or `?refresh=1`) bypasses the RevenueCat cache — the app sends it right
 * after a purchase or a code redemption. Refreshes are limited per app user id and hour; over the
 * limit the cached data is returned with `refreshed: false`.
 */
import type { Env } from "../env";
import { poolBalance, upsertPools } from "../lib/credits";
import { HttpError, isRecord, json, readJsonBody } from "../lib/http";
import { type IdentityDeps, lookupRevenueCat, reserveRefresh } from "../lib/identity";

const MAX_BODY_BYTES = 4 * 1024;

export interface CreditsDeps extends IdentityDeps {
  now?: () => number;
}

function wantsRefresh(request: Request, body: unknown): boolean {
  if (isRecord(body) && body.refresh === true) return true;
  const q = new URL(request.url).searchParams.get("refresh")?.trim().toLowerCase();
  return q === "1" || q === "true";
}

export async function handleCredits(request: Request, env: Env, deps: CreditsDeps = {}): Promise<Response> {
  const now = (deps.now ?? Date.now)();
  const appUserId = request.headers.get("X-App-User-Id")?.trim();
  if (!appUserId) throw new HttpError(401, "not_entitled", "Falta el identificador de compras (X-App-User-Id).");

  const body = await readJsonBody(request, MAX_BODY_BYTES, "payload_too_large", true);
  const refresh = wantsRefresh(request, body) && (await reserveRefresh(env, appUserId, now));

  const rc = await lookupRevenueCat(request, env, appUserId, now, { forceRefresh: refresh, fetchImpl: deps.fetchImpl });
  // Pools are per store purchase, so aliases and restored purchases see the same counters.
  await upsertPools(env.DB, rc.pools, now);
  const balance = await poolBalance(env.DB, rc.pools);

  return json({
    tier: rc.tier,
    credits: balance,
    coachUntil: rc.coachUntil !== null && rc.coachUntil > now ? new Date(rc.coachUntil).toISOString() : null,
    refreshed: rc.fresh,
  });
}
