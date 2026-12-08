/**
 * POST /v1/credits — tier, AI photo credits and Coach months of a RevenueCat user.
 *
 * Header `Authorization: Bearer <session token>` (required; the app user id is its `sub`;
 * X-App-User-Id and X-Coach-Token are not used here). Body optional: `{ "refresh": true }`
 * (or `?refresh=1`) bypasses the RevenueCat cache — the app sends it right after a purchase or a code
 * redemption. Refreshes are limited per app user id and hour; over the limit the cached data is
 * returned with `refreshed: false`.
 */
import type { Env } from "../env";
import { poolBalanceBySource, spendablePools, upsertPools } from "../lib/credits";
import { isRecord, json, readJsonBody } from "../lib/http";
import { type IdentityDeps, lookupRevenueCat, reserveRefresh } from "../lib/identity";
import { requireSession } from "../lib/session";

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
  const appUserId = await requireSession(request, env, now);

  const body = await readJsonBody(request, MAX_BODY_BYTES, "payload_too_large", true);
  const refresh = wantsRefresh(request, body) && (await reserveRefresh(env, appUserId, now));

  const rc = await lookupRevenueCat(request, env, appUserId, now, { forceRefresh: refresh, fetchImpl: deps.fetchImpl });
  // Pools are per store purchase, so aliases and restored purchases see the same counters.
  await upsertPools(env.DB, rc.pools, now);
  // The credits this user can spend (D-2: sandbox credits only when everything is sandbox). They stay
  // usable without Plus/Coach (V12), so they are reported whatever the tier.
  const spend = spendablePools(rc.pools);
  const { bySource, ...balance } = await poolBalanceBySource(env.DB, spend.pools);

  return json({
    tier: rc.tier,
    credits: balance,
    // L2-10: what is left of each origin (adds up to credits.remaining). Older apps ignore it.
    creditSources: bySource,
    sandbox: spend.budget === "sandbox",
    coachUntil: rc.coachUntil !== null && rc.coachUntil > now ? new Date(rc.coachUntil).toISOString() : null,
    refreshed: rc.fresh,
  });
}
