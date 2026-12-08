/**
 * «Retos y planes», phase B (docs/FASE_B.md): the products, how a purchase is read from RevenueCat, the
 * dates of a service, its signed validity and the shape of a progress event. Pure functions; the
 * database side is in planStore.ts and the routes in routes/plans.ts.
 */
import { CATALOG, SERVICE_ENTRIES, type ServiceLine, serviceDays, storedKind } from "../../../src/lib/serviceCatalog";
import { base64UrlToBytes, bytesToBase64Url } from "./base64url";

export type PlanKind = "guide" | "plan";
/** A coach-service id as stored in plan_services.product (the catalogue's app id: guide_cut, plan_4, gluteos_8, rutina_4…). */
export type PlanProduct = string;

/** Length of a challenge (owner, 7 Dec 2026: 28 days, it was 21); the app's TEMPLATE_DAYS and GUIDE_DAYS say the same. */
export const GUIDE_DAYS = 28;

/**
 * Store product id → app product id, kind and length in days, from the one catalogue (src/lib/serviceCatalog.ts, shared with
 * the app and the Central). The store ids never change. Solo rutina and solo dieta are kind «plan» (the services table only
 * allows guide/plan, migration 0013; the line says which plan it is). The retired 16-week plans stay here, read-only, so a
 * purchase or a row that a tester already has keeps mapping; they are never sold (they are not in PLAN_SKUS).
 */
export const PLAN_PRODUCTS: Readonly<Record<string, { product: PlanProduct; kind: PlanKind; days: number; line: ServiceLine }>> = Object.fromEntries(
  SERVICE_ENTRIES.map((e) => [e.storeId, { product: e.appId ?? e.storeId, kind: storedKind(e), days: e.kind === "reto" ? GUIDE_DAYS : serviceDays(e), line: e.line ?? "plan" }]),
);

export function productInfo(product: string): { kind: PlanKind; days: number; line: ServiceLine } | null {
  for (const info of Object.values(PLAN_PRODUCTS)) if (info.product === product) return { kind: info.kind, days: info.days, line: info.line };
  return null;
}

/** The challenge's meals and routine. Only the example exists until the coaches publish others (there is no nutritionist review). */
export const GUIDE_TEMPLATE = "ejemplo-1";
/**
 * The `template` of a plan delivered at once as the store-review demo (L2-27): only for a sandbox purchase with
 * REVIEW_DEMO_ENABLED on. The phone shows its own labelled demo plan for it (src/data/reviewDemoPlan.ts); no coach works on it.
 */
export const REVIEW_DEMO_TEMPLATE = "review_demo";

/** How long the phone may use a service without reaching the server (the proposal's 7 days). */
export const OFFLINE_MARGIN_MS = 7 * 24 * 3600 * 1000;
/** A plan can be paused once, for up to this many days (refund policy, 5 October 2026). */
export const PAUSE_MAX_DAYS = 14;
export const PAUSES_PER_PLAN = 1;

const DAY_MS = 24 * 3600 * 1000;
/** The Dominican Republic is UTC−4 all year. */
const DR_OFFSET_MS = -4 * 3600 * 1000;

export interface PlanPurchase {
  key: string;
  storeProduct: string;
  product: PlanProduct;
  kind: PlanKind;
  store: string;
  sandbox: boolean;
  purchasedAt: number;
  refundedAt: number | null;
}

function str(value: unknown): string | null {
  return typeof value === "string" && value.trim() !== "" ? value.trim() : typeof value === "number" ? String(value) : null;
}

/** One store transaction of the given products in a RevenueCat v1 `subscriber.non_subscriptions` object. */
interface RawPurchase {
  key: string;
  storeProduct: string;
  store: string;
  sandbox: boolean;
  purchasedAt: number;
  refundedAt: number | null;
}

function parsePurchasesOf(subscriber: Record<string, unknown> | null, storeProducts: readonly string[]): RawPurchase[] {
  const ns = subscriber?.non_subscriptions;
  if (typeof ns !== "object" || ns === null || Array.isArray(ns)) return [];
  const purchases: RawPurchase[] = [];
  for (const storeProduct of storeProducts) {
    const list = (ns as Record<string, unknown>)[storeProduct];
    if (!Array.isArray(list)) continue;
    for (const entry of list) {
      if (typeof entry !== "object" || entry === null) continue;
      const e = entry as Record<string, unknown>;
      const txn = str(e.store_transaction_id);
      const rcId = str(e.id);
      const key = txn ? `${str(e.store) ?? "store"}:${txn}` : rcId ? `rc:${rcId}` : null;
      const purchasedAt = typeof e.purchase_date === "string" ? Date.parse(e.purchase_date) : Number.NaN;
      if (key === null || !Number.isFinite(purchasedAt)) continue;
      const refunded = typeof e.refunded_at === "string" ? Date.parse(e.refunded_at) : e.refunded_at === true ? purchasedAt : Number.NaN;
      purchases.push({ key, storeProduct, store: str(e.store) ?? "store", sandbox: e.is_sandbox === true, purchasedAt, refundedAt: Number.isFinite(refunded) ? refunded : null });
    }
  }
  return purchases.sort((a, b) => a.purchasedAt - b.purchasedAt || a.key.localeCompare(b.key));
}

/**
 * The challenge and plan purchases in a RevenueCat v1 `subscriber.non_subscriptions` object, oldest first.
 * Refunded ones are kept, with their date, so a refund reaches the service. An entry without a store
 * transaction id or a RevenueCat id, or without a purchase date, is left out: it cannot be told apart.
 */
export function parsePlanPurchases(subscriber: Record<string, unknown> | null): PlanPurchase[] {
  return parsePurchasesOf(subscriber, Object.keys(PLAN_PRODUCTS)).flatMap((p) => {
    const info = PLAN_PRODUCTS[p.storeProduct];
    return info ? [{ ...p, product: info.product, kind: info.kind }] : [];
  });
}

/** Store products the Central lists per client, read-only: the tools, the photo pack and the retired tiers. */
export const TOOL_STORE_PRODUCTS: readonly string[] = CATALOG.filter((e) => e.kind === "tool" || e.kind === "photos" || e.kind === "legacy-tier").map((e) => e.storeId);

export type ToolPurchase = RawPurchase;

/** The tool and photo purchases (refunded ones included, with their date), oldest first. */
export function parseToolPurchases(subscriber: Record<string, unknown> | null): ToolPurchase[] {
  return parsePurchasesOf(subscriber, TOOL_STORE_PRODUCTS);
}

/* ---------- dates (date keys YYYY-MM-DD, Dominican time) ---------- */

export function drDate(ms: number): string {
  return new Date(ms + DR_OFFSET_MS).toISOString().slice(0, 10);
}

export function isDateKey(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const ms = Date.parse(`${value}T00:00:00Z`);
  return Number.isFinite(ms) && new Date(ms).toISOString().slice(0, 10) === value;
}

export function addDays(dateKey: string, days: number): string {
  return new Date(Date.parse(`${dateKey}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);
}

/** The moment a day ends in the Dominican Republic. */
export function endOfDayMs(dateKey: string): number {
  return Date.parse(`${dateKey}T00:00:00Z`) + DAY_MS - DR_OFFSET_MS;
}

/** Last day of a service: day 1 + its length − 1 + the days it was paused. */
export function endDate(startDate: string, days: number, pauseDays: number): string {
  return addDays(startDate, days - 1 + pauseDays);
}

/** Day 1 may be today or tomorrow in Dominican time, with a day of leeway for a phone in another zone. */
export function isAllowedStartDate(startDate: string, now: number): boolean {
  if (!isDateKey(startDate)) return false;
  const today = drDate(now);
  return startDate >= addDays(today, -1) && startDate <= addDays(today, 2);
}

/** Days a pause has lasted, counted up (a started day counts), never more than PAUSE_MAX_DAYS. */
export function pauseDaysUsed(pausedAt: number, now: number): number {
  return Math.min(PAUSE_MAX_DAYS, Math.max(0, Math.ceil((now - pausedAt) / DAY_MS)));
}

/* ---------- validity, signed for the phone ---------- */

/** States in which the phone may show and use the service. */
export const ACCESS_STATES = new Set(["assigned", "delivered", "active", "paused"]);

/**
 * Until when the phone may use a service without reaching the server: now + 7 days, never past the end of
 * its last day; for a state without access, now (the phone stops at once).
 */
export function validUntil(state: string, endDateKey: string | null, now: number): number {
  if (!ACCESS_STATES.has(state)) return now;
  const margin = now + OFFLINE_MARGIN_MS;
  return endDateKey ? Math.min(margin, Math.max(now, endOfDayMs(endDateKey))) : margin;
}

export interface SignedFields {
  appUserId: string;
  id: string;
  product: string;
  state: string;
  startDate: string | null;
  endDate: string | null;
  validUntil: number;
  epoch: number;
  serverTime: number;
}

/** The exact text that is signed; the app rebuilds it from the same fields to check the signature. */
export function signedText(f: SignedFields): string {
  return [
    "come-feliz/plan-service/v1",
    f.appUserId,
    f.id,
    f.product,
    f.state,
    f.startDate ?? "",
    f.endDate ?? "",
    String(f.validUntil),
    String(f.epoch),
    String(f.serverTime),
  ].join("\n");
}

const keyCache = new Map<string, Promise<CryptoKey | null>>();

/** PLANS_SIGNING_KEY: an Ed25519 private key, PKCS#8, base64url. Null if missing or not a valid key. */
export function signingKey(secret: string | undefined): Promise<CryptoKey | null> {
  const value = (secret ?? "").trim();
  if (!value) return Promise.resolve(null);
  let cached = keyCache.get(value);
  if (!cached) {
    const bytes = base64UrlToBytes(value);
    cached = bytes
      ? crypto.subtle.importKey("pkcs8", bytes, { name: "Ed25519" }, false, ["sign"]).then(
          (key) => key,
          () => null,
        )
      : Promise.resolve(null);
    keyCache.set(value, cached);
  }
  return cached;
}

export async function signFields(key: CryptoKey, fields: SignedFields): Promise<string> {
  const signature = await crypto.subtle.sign({ name: "Ed25519" }, key, new TextEncoder().encode(signedText(fields)));
  return bytesToBase64Url(new Uint8Array(signature));
}

/* ---------- progress events ---------- */

export const MAX_EVENTS_PER_REQUEST = 200;
const MEALS = "breakfast|lunch|snack|dinner";
const TARGET = new RegExp(`^(?:meal:(\\d{1,3}):(?:${MEALS})|set:(\\d{1,3}):\\d{1,2}:\\d{1,2}|day:(\\d{1,3}))$`);

/** The day a mark target belongs to, or null if the target is not one the app writes. */
export function targetDay(target: unknown): number | null {
  if (typeof target !== "string" || target.length > 40) return null;
  const m = TARGET.exec(target);
  if (!m) return null;
  const day = Number(m[1] ?? m[2] ?? m[3]);
  return Number.isInteger(day) && day >= 1 ? day : null;
}

export interface PlanEventInput {
  id: string;
  serviceId: string;
  target: string;
  done: boolean;
  epoch: number;
  at: number | null;
}

/** An event as sent by the phone, or null if malformed. */
export function parseEvent(value: unknown): PlanEventInput | null {
  if (typeof value !== "object" || value === null) return null;
  const e = value as Record<string, unknown>;
  const id = typeof e.id === "string" && /^[A-Za-z0-9_-]{8,64}$/.test(e.id) ? e.id : null;
  const serviceId = typeof e.serviceId === "string" && /^[A-Za-z0-9_-]{8,64}$/.test(e.serviceId) ? e.serviceId : null;
  if (!id || !serviceId || targetDay(e.target) === null || typeof e.done !== "boolean") return null;
  if (!Number.isInteger(e.epoch) || (e.epoch as number) < 0) return null;
  const at = typeof e.at === "number" && Number.isFinite(e.at) ? Math.trunc(e.at) : null;
  return { id, serviceId, target: e.target as string, done: e.done, epoch: e.epoch as number, at };
}
