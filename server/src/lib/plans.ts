/**
 * «Retos y planes», phase B (docs/FASE_B.md): the products, how a purchase is read from RevenueCat, the
 * dates of a service, its signed validity and the shape of a progress event. Pure functions; the
 * database side is in planStore.ts and the routes in routes/plans.ts.
 */
import { base64UrlToBytes, bytesToBase64Url } from "./base64url";

export type PlanKind = "guide" | "plan";
export type PlanProduct =
  | "guide_cut"
  | "guide_bulk"
  | "plan_4"
  | "plan_8"
  | "plan_12"
  | "plan_16"
  | "gluteos_4"
  | "gluteos_8"
  | "gluteos_12"
  | "gluteos_16";

/** Length of a challenge (owner, 7 Dec 2026: 28 days, it was 21); the app's TEMPLATE_DAYS and GUIDE_DAYS say the same. */
export const GUIDE_DAYS = 28;

/** Store product id → app product id, kind and length in days. The store ids never change. */
export const PLAN_PRODUCTS: Readonly<Record<string, { product: PlanProduct; kind: PlanKind; days: number }>> = {
  comefeliz_reto_secado: { product: "guide_cut", kind: "guide", days: GUIDE_DAYS },
  comefeliz_reto_aumento: { product: "guide_bulk", kind: "guide", days: GUIDE_DAYS },
  comefeliz_plan_4: { product: "plan_4", kind: "plan", days: 28 },
  comefeliz_plan_8: { product: "plan_8", kind: "plan", days: 56 },
  comefeliz_plan_12: { product: "plan_12", kind: "plan", days: 84 },
  comefeliz_plan_16: { product: "plan_16", kind: "plan", days: 112 },
  // Glute plan (owner, 29 November 2026: «Crear su producto»).
  comefeliz_plan_gluteos_4: { product: "gluteos_4", kind: "plan", days: 28 },
  comefeliz_plan_gluteos_8: { product: "gluteos_8", kind: "plan", days: 56 },
  comefeliz_plan_gluteos_12: { product: "gluteos_12", kind: "plan", days: 84 },
  comefeliz_plan_gluteos_16: { product: "gluteos_16", kind: "plan", days: 112 },
};

export function productInfo(product: string): { kind: PlanKind; days: number } | null {
  for (const info of Object.values(PLAN_PRODUCTS)) if (info.product === product) return { kind: info.kind, days: info.days };
  return null;
}

/** The challenge's meals and routine. Only the example exists until the nutritionist validates others. */
export const GUIDE_TEMPLATE = "ejemplo-1";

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

/**
 * The challenge and plan purchases in a RevenueCat v1 `subscriber.non_subscriptions` object, oldest first.
 * Refunded ones are kept, with their date, so a refund reaches the service. An entry without a store
 * transaction id or a RevenueCat id, or without a purchase date, is left out: it cannot be told apart.
 */
export function parsePlanPurchases(subscriber: Record<string, unknown> | null): PlanPurchase[] {
  const ns = subscriber?.non_subscriptions;
  if (typeof ns !== "object" || ns === null || Array.isArray(ns)) return [];
  const purchases: PlanPurchase[] = [];
  for (const [storeProduct, info] of Object.entries(PLAN_PRODUCTS)) {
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
      purchases.push({
        key,
        storeProduct,
        product: info.product,
        kind: info.kind,
        store: str(e.store) ?? "store",
        sandbox: e.is_sandbox === true,
        purchasedAt,
        refundedAt: Number.isFinite(refunded) ? refunded : null,
      });
    }
  }
  return purchases.sort((a, b) => a.purchasedAt - b.purchasedAt || a.key.localeCompare(b.key));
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
