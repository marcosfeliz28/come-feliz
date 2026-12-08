/**
 * Chat between Marcos and his clients (docs/CENTRAL_COACH.md, batch C2): what the server checks without reading
 * anything. The boxes are cf-box-v1 (src/lib/e2e.ts in the app); the server only checks their shape, that the
 * sender's key is the one it knows and that the other side can open them. The coach's desktop program signs every
 * request with its Ed25519 key (COACH_APP_PUBLIC_KEY), with a timestamp that can only go forward.
 */
import { base64UrlToBytes } from "./base64url";
import { HttpError, isRecord } from "./http";
import { verifyEd25519 } from "./session";
import { CHAT_GRACE_DAYS } from "../../../src/lib/planPolicy";

export const CHAT_KINDS = ["text", "audio", "pdf"] as const;
export type ChatKind = (typeof CHAT_KINDS)[number];

/** Base64url characters of the ciphertext: a long text (about 12 KB) and a 2-minute voice note (about 420 KB). */
export const CHAT_LIMITS = {
  textChars: 16_000,
  audioChars: 560_000,
  textPerHour: 60,
  audioPerHour: 20,
  listPage: 100,
  coachRequestsPerHour: 2000,
  planChars: 200_000,
  plansPerClient: 50,
  /** Versions kept per plan (point 48): about one every 28 days, so 30 is more than any plan of 16 weeks needs. */
  planVersions: 30,
  /** A PDF travels as small sealed parts (a D1 row holds at most 2 MB): each part is a box of at most this many characters. */
  pdfPartChars: 530_000,
  /** The sealed header of a PDF (name, size, parts, sha256). */
  pdfHeaderChars: 4_000,
  /** At most 10 MB of PDF, in parts of 384 KB. */
  pdfMaxBytes: 10 * 1024 * 1024,
  pdfPartBytes: 384 * 1024,
  pdfMaxParts: 28,
  /** Ciphertext kept per client in total (about 5 PDFs of 10 MB). */
  pdfBytesPerClient: 70_000_000,
  pdfPartsPerHour: 400,
  /**
   * Check-in photos from the client (point 60): the phone sends JPEGs of at most 1024 px (about 300 KB), so a photo is
   * one or two parts; at most 3 parts each, 30 parts an hour, and about 20 MB of ciphertext kept per client.
   */
  photoMaxParts: 3,
  photoPartsPerHour: 30,
  photoBytesPerClient: 20_000_000,
  /** The health form of a plan (routes/intake.ts): at most 60 000 characters of ciphertext. */
  intakeChars: 60_000,
} as const;

export const COACH_CLOCK_SKEW_MS = 5 * 60 * 1000;
export const COACH_SIGNED_PREFIX = "come-feliz/coach-app/v1";

export type Box = {
  v: 1;
  from: string;
  eph: string;
  nonce: string;
  ct: string;
  keys: { to: string; nonce: string; key: string }[];
};

const KEY = /^[A-Za-z0-9_-]{43}$/; // 32 bytes
const NONCE = /^[A-Za-z0-9_-]{32}$/; // 24 bytes
const WRAPPED = /^[A-Za-z0-9_-]{64}$/; // 32-byte key + 16-byte tag
const B64URL = /^[A-Za-z0-9_-]+$/;
export const MESSAGE_ID = /^[A-Za-z0-9_-]{16,64}$/;
/** A service id («Retos y planes»): random base64url, as planStore.ts makes it. */
export const SERVICE_ID = /^[A-Za-z0-9_-]{8,64}$/;

const bad = (message: string) => new HttpError(400, "bad_request", message);

export const isBoxKey = (v: unknown): v is string => typeof v === "string" && KEY.test(v);

/** A cf-box-v1 the server can store: well formed, within the size of its kind. */
export function parseBox(raw: unknown, kind: ChatKind | "plan" | "intake" | "pdfpart"): Box {
  if (!isRecord(raw) || raw.v !== 1) throw bad("El mensaje no es válido.");
  const { from, eph, nonce, ct, keys } = raw;
  if (!isBoxKey(from) || !isBoxKey(eph) || typeof nonce !== "string" || !NONCE.test(nonce)) throw bad("El mensaje no es válido.");
  const max =
    kind === "pdf" ? CHAT_LIMITS.pdfHeaderChars : kind === "pdfpart" ? CHAT_LIMITS.pdfPartChars : kind === "audio" ? CHAT_LIMITS.audioChars : kind === "plan" ? CHAT_LIMITS.planChars : kind === "intake" ? CHAT_LIMITS.intakeChars : CHAT_LIMITS.textChars;
  if (typeof ct !== "string" || ct.length < 22 || ct.length > max || !B64URL.test(ct)) throw bad("El mensaje es demasiado largo o no es válido.");
  if (!Array.isArray(keys) || keys.length < 1 || keys.length > 8) throw bad("El mensaje no es válido.");
  const parsed = keys.map((k) => {
    if (!isRecord(k) || !isBoxKey(k.to) || typeof k.nonce !== "string" || !NONCE.test(k.nonce) || typeof k.key !== "string" || !WRAPPED.test(k.key)) {
      throw bad("El mensaje no es válido.");
    }
    return { to: k.to, nonce: k.nonce, key: k.key };
  });
  return { v: 1, from, eph, nonce, ct, keys: parsed };
}

/** The sender must be who the server knows, and `reader` must be able to open it. */
export function checkParties(box: Box, sender: string, reader: string): void {
  if (box.from !== sender) throw new HttpError(400, "wrong_sender", "El mensaje no viene de la llave registrada.");
  if (!box.keys.some((k) => k.to === reader)) throw new HttpError(400, "wrong_recipient", "El mensaje no está cifrado para el destinatario.");
}

async function sha256Hex(bytes: Uint8Array): Promise<string> {
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes as Uint8Array<ArrayBuffer>));
  return [...digest].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** The text the coach's program signs: path, timestamp and the SHA-256 of the exact body bytes. */
export async function coachSignedText(path: string, timestamp: number, body: Uint8Array): Promise<string> {
  return `${COACH_SIGNED_PREFIX}\n${path}\n${timestamp}\n${await sha256Hex(body)}`;
}

/**
 * Checks a request of the coach's program: `X-Coach-Timestamp` (ms) and `X-Coach-Signature` (Ed25519, base64url)
 * over coachSignedText. Returns the timestamp; the caller records it so it can't be used again.
 */
export async function verifyCoachRequest(request: Request, body: Uint8Array, publicKey: string | null, now: number): Promise<number> {
  if (!publicKey) throw new HttpError(503, "not_configured", "El servidor no está configurado.");
  const ts = Number(request.headers.get("X-Coach-Timestamp"));
  const sigText = request.headers.get("X-Coach-Signature") ?? "";
  const key = base64UrlToBytes(publicKey);
  const sig = B64URL.test(sigText) ? base64UrlToBytes(sigText) : null;
  if (!Number.isSafeInteger(ts) || !key || key.length !== 32 || !sig || sig.length !== 64) {
    throw new HttpError(401, "coach_unauthorized", "Petición del programa del coach no válida.");
  }
  if (Math.abs(now - ts) > COACH_CLOCK_SKEW_MS) throw new HttpError(401, "coach_clock", "La hora de la PC no coincide con la del servidor.", { serverTime: now });
  const path = new URL(request.url).pathname;
  if (!(await verifyEd25519(key as Uint8Array<ArrayBuffer>, await coachSignedText(path, ts, body), sig as Uint8Array<ArrayBuffer>))) {
    throw new HttpError(401, "coach_unauthorized", "Petición del programa del coach no válida.");
  }
  return ts;
}

/** Records the timestamp only if it is newer than the last one (one atomic statement): no request runs twice. */
export async function acceptCoachTimestamp(db: D1Database, ts: number): Promise<boolean> {
  const res = await db.prepare("UPDATE coach_app_state SET last_timestamp = ? WHERE id = 1 AND last_timestamp < ?").bind(ts, ts).run();
  return (res.meta.changes ?? 0) === 1;
}

/** Days a finished plan keeps the chat (its last answers and the PDF can still be fetched): src/lib/planPolicy.ts (DM-02). */
export { CHAT_GRACE_DAYS };

/**
 * Whether this client may use the chat: a personalized plan («plan», not a 28-day challenge) that is bought and not
 * refunded or declared not viable: waiting for the form, in review, delivered, active or paused, or finished less
 * than CHAT_GRACE_DAYS ago. Read from the server's own tables, never from the phone.
 */
export async function chatEligible(db: D1Database, appUserId: string, now: number): Promise<boolean> {
  const row = await db
    .prepare(
      `SELECT 1 AS ok FROM plan_services s LEFT JOIN plan_purchases p ON p.purchase_key = s.purchase_key
        WHERE s.app_user_id = ? AND s.kind = 'plan' AND p.refunded_at IS NULL
          AND (s.state IN ('form_pending', 'in_review', 'delivered', 'active', 'paused') OR (s.state = 'finished' AND s.updated_at >= ?))
        LIMIT 1`,
    )
    .bind(appUserId, now - CHAT_GRACE_DAYS * 24 * 3600 * 1000)
    .first();
  return row !== null;
}

export type ChatRow = {
  seq: number;
  id: string;
  app_user_id: string;
  sender: "client" | "coach";
  kind: ChatKind;
  box: string;
  created_at: number;
  read_at: number | null;
};

/** A message as both sides receive it. */
export function chatView(r: ChatRow) {
  return { seq: r.seq, id: r.id, sender: r.sender, kind: r.kind, box: JSON.parse(r.box) as Box, createdAt: r.created_at, readAt: r.read_at };
}
