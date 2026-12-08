/**
 * Optional linked accounts (tables in migrations/0007_accounts.sql).
 *
 * An account maps provider identities (Apple / Google `sub`) to one purchases id (`app_user_id`, the
 * "cf_" id of the device that linked first) and lists the device keys allowed to open sessions for that
 * id. A device key is registered only after the server verified an identity token of that account, so
 * knowing an app user id is never enough to use someone else's purchases.
 */
import { bytesToBase64Url } from "./base64url";
import { randomBytes } from "./crypto";
import { HttpError } from "./http";
import { deleteAccountIntakeStatement, deleteAccountPlanStatements } from "./planStore";
import type { Provider } from "./oidc";

/** Lifetime of a nonce from POST /v1/account/nonce. */
export const NONCE_TTL_MS = 10 * 60 * 1000;
export const NONCE_RE = /^[A-Za-z0-9_-]{43}$/;

export interface AccountRow {
  id: string;
  app_user_id: string;
}

/** Linking is not possible as asked (→ 409 already_linked). */
export class AccountConflict extends Error {
  constructor(readonly reason: "device" | "provider" | "conflict") {
    super(`account conflict: ${reason}`);
  }
}

export async function sha256Base64Url(text: string): Promise<string> {
  return bytesToBase64Url(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text))));
}

/** A new single-use nonce bound to `appUserId`. Only its hash is stored. */
export async function createNonce(db: D1Database, appUserId: string, now: number): Promise<{ nonce: string; expiresAt: number }> {
  const nonce = bytesToBase64Url(randomBytes(32));
  const expiresAt = now + NONCE_TTL_MS;
  await db
    .prepare("INSERT INTO auth_nonces (nonce_hash, app_user_id, expires_at) VALUES (?, ?, ?)")
    .bind(await sha256Base64Url(nonce), appUserId, expiresAt)
    .run();
  return { nonce, expiresAt };
}

/**
 * Uses up a nonce (single atomic statement): true only if it exists, was issued to `appUserId` and has
 * not expired. A nonce issued to another app user id is left alone (and rejected).
 */
export async function consumeNonce(db: D1Database, nonce: string, appUserId: string, now: number): Promise<boolean> {
  const row = await db
    .prepare("DELETE FROM auth_nonces WHERE nonce_hash = ? AND app_user_id = ? AND expires_at > ? RETURNING nonce_hash")
    .bind(await sha256Base64Url(nonce), appUserId, now)
    .first();
  return row !== null;
}

/** Records an accepted identity token until it expires. False if it was already used. */
export async function markTokenUsed(db: D1Database, token: string, expiresAt: number): Promise<boolean> {
  const row = await db
    .prepare("INSERT INTO auth_used_tokens (token_hash, expires_at) VALUES (?, ?) ON CONFLICT(token_hash) DO NOTHING RETURNING token_hash")
    .bind(await sha256Base64Url(token), expiresAt)
    .first();
  return row !== null;
}

/**
 * The purchases ids a device may use on its own (not as a member of someone else's account): its own
 * id ("cf_" + key hash) and, if it was removed from an account it founded (whose id is that own id),
 * a "detached" id derived from its key. Several generations, in case it founds and leaves again.
 */
export const MAX_DETACHED_GENERATIONS = 5;

export async function derivedAppUserIds(keyHash: string): Promise<string[]> {
  const ids = [`cf_${keyHash}`];
  for (let n = 1; n <= MAX_DETACHED_GENERATIONS; n++) ids.push(`cf_${await sha256Base64Url(`come-feliz:detached:${n}:${keyHash}`)}`);
  return ids;
}

async function accountByAppUserId(db: D1Database, appUserId: string): Promise<AccountRow | null> {
  return db.prepare("SELECT id, app_user_id FROM accounts WHERE app_user_id = ?").bind(appUserId).first<AccountRow>();
}

/** Whether this device was removed from the account whose purchases id is `appUserId` (migration 0011). */
async function wasRevoked(db: D1Database, appUserId: string, keyHash: string): Promise<boolean> {
  const row = await db.prepare("SELECT 1 AS ok FROM device_revocations WHERE app_user_id = ? AND key_hash = ?").bind(appUserId, keyHash).first();
  return row !== null;
}

/**
 * Whether this device may act as `appUserId`: as a member of the account with that id (it must be one
 * of its registered devices: a removed device is refused at once, even with an unexpired session),
 * or as itself (one of its own ids that no account holds and that it was never removed from: deleting
 * the account later doesn't give a removed phone the account's purchases back).
 */
export async function deviceMayUse(db: D1Database, appUserId: string, keyHash: string): Promise<boolean> {
  const account = await accountByAppUserId(db, appUserId);
  if (account) return isDeviceOfAccount(db, appUserId, keyHash);
  return (await derivedAppUserIds(keyHash)).includes(appUserId) && !(await wasRevoked(db, appUserId, keyHash));
}

/** The id this device uses when it is in no account: its own id, unless an account holds it or it was removed from it. */
export async function standaloneAppUserId(db: D1Database, keyHash: string): Promise<string> {
  for (const id of await derivedAppUserIds(keyHash)) {
    if (!(await accountByAppUserId(db, id)) && !(await wasRevoked(db, id, keyHash))) return id;
  }
  throw new HttpError(409, "too_many_accounts", "Este teléfono ya no puede crear otra cuenta vinculada.");
}

/** True if the device key is registered in the account whose purchases id is `appUserId`. */
export async function isDeviceOfAccount(db: D1Database, appUserId: string, keyHash: string): Promise<boolean> {
  const row = await db
    .prepare(
      `SELECT 1 AS ok FROM account_devices d JOIN accounts a ON a.id = d.account_id
       WHERE a.app_user_id = ? AND d.key_hash = ?`,
    )
    .bind(appUserId, keyHash)
    .first();
  return row !== null;
}

export async function touchDevice(db: D1Database, keyHash: string, now: number): Promise<void> {
  await db.prepare("UPDATE account_devices SET last_seen = ? WHERE key_hash = ?").bind(now, keyHash).run();
}

export async function accountByIdentity(db: D1Database, provider: Provider, subject: string): Promise<AccountRow | null> {
  return db
    .prepare(
      `SELECT a.id, a.app_user_id FROM account_identities i JOIN accounts a ON a.id = i.account_id
       WHERE i.provider = ? AND i.subject = ?`,
    )
    .bind(provider, subject)
    .first<AccountRow>();
}

async function accountByDevice(db: D1Database, keyHash: string): Promise<AccountRow | null> {
  return db
    .prepare("SELECT a.id, a.app_user_id FROM account_devices d JOIN accounts a ON a.id = d.account_id WHERE d.key_hash = ?")
    .bind(keyHash)
    .first<AccountRow>();
}

export interface LinkInput {
  provider: Provider;
  /** Verified `sub` of the identity token. */
  subject: string;
  /** base64url(SHA-256(device public key)); the device's own app user id is "cf_" + keyHash. */
  keyHash: string;
  now: number;
}

export type LinkOutcome = "created" | "joined" | "existing";

const isConstraintError = (err: unknown) => err instanceof Error && /constraint/i.test(err.message);

/**
 * Links a verified identity to this device:
 *   - identity already in account X → this device joins X (409 if it is registered in another account);
 *   - new identity, device in account Y → 409: a phone of the account can't add an identity of its own
 *     (with it, it could remove the other phones or delete the account; audit, 3 October 2026);
 *   - new identity, device in no account → new account whose purchases id is the device's standalone
 *     id. A device removed from an account (even one it founded) gets back in only with an identity
 *     of that account, never by adding another identity.
 * Plain INSERTs in one batch: a concurrent link that got there first makes it fail and it is retried once.
 */
export async function linkIdentity(db: D1Database, input: LinkInput): Promise<{ account: AccountRow; outcome: LinkOutcome }> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await linkOnce(db, input);
    } catch (err) {
      if (err instanceof AccountConflict || !isConstraintError(err)) throw err;
      if (attempt > 0) throw new AccountConflict("conflict");
    }
  }
}

async function linkOnce(db: D1Database, { provider, subject, keyHash, now }: LinkInput) {
  const byIdentity = await accountByIdentity(db, provider, subject);
  const byDevice = await accountByDevice(db, keyHash);

  if (byIdentity) {
    if (byDevice && byDevice.id !== byIdentity.id) throw new AccountConflict("device");
    if (byDevice) {
      await touchDevice(db, keyHash, now);
      return { account: byIdentity, outcome: "existing" as const };
    }
    // Signed in again with the account's identity: a member again, so an earlier removal no longer applies.
    await db.batch([
      db
        .prepare("INSERT INTO account_devices (account_id, key_hash, created_at, last_seen) VALUES (?, ?, ?, ?)")
        .bind(byIdentity.id, keyHash, now, now),
      db.prepare("DELETE FROM device_revocations WHERE app_user_id = ? AND key_hash = ?").bind(byIdentity.app_user_id, keyHash),
    ]);
    return { account: byIdentity, outcome: "joined" as const };
  }

  // A phone already in an account never adds a new identity to it: whoever holds a member phone could
  // otherwise take the account over. Signing in with the account's own identity is the only way in.
  if (byDevice) throw new AccountConflict("device");

  const account: AccountRow = { id: bytesToBase64Url(randomBytes(16)), app_user_id: await standaloneAppUserId(db, keyHash) };
  await db.batch([
    db.prepare("INSERT INTO accounts (id, app_user_id, created_at) VALUES (?, ?, ?)").bind(account.id, account.app_user_id, now),
    db
      .prepare("INSERT INTO account_identities (provider, subject, account_id, created_at) VALUES (?, ?, ?, ?)")
      .bind(provider, subject, account.id, now),
    db
      .prepare("INSERT INTO account_devices (account_id, key_hash, created_at, last_seen) VALUES (?, ?, ?, ?)")
      .bind(account.id, keyHash, now, now),
  ]);
  return { account, outcome: "created" as const };
}

/** Short handle of a device for the account's device list (a prefix of its key hash, never secret). */
export const deviceHandle = (keyHash: string) => keyHash.slice(0, 16);

export interface DeviceInfo {
  deviceId: string;
  createdAt: number;
  lastSeen: number;
  thisDevice: boolean;
}

/** The devices registered in an account, most recently used first. */
export async function listDevices(db: D1Database, accountId: string, currentKeyHash: string): Promise<DeviceInfo[]> {
  const { results } = await db
    .prepare("SELECT key_hash, created_at, last_seen FROM account_devices WHERE account_id = ? ORDER BY last_seen DESC")
    .bind(accountId)
    .all<{ key_hash: string; created_at: number; last_seen: number }>();
  return results.map((r) => ({
    deviceId: deviceHandle(r.key_hash),
    createdAt: r.created_at,
    lastSeen: r.last_seen,
    thisDevice: r.key_hash === currentKeyHash,
  }));
}

/**
 * Removes one device from an account by its handle. The account, its identities and its purchases
 * stay; the device loses access at once (deviceMayUse), including the one that founded the account,
 * and for good: also after the account is deleted (device_revocations), until it signs in again.
 * Returns the removed key hash, or null if no device of that account has that handle.
 */
export async function revokeDevice(db: D1Database, accountId: string, deviceId: string, now: number): Promise<string | null> {
  // The removal is recorded before the device row goes, in the same transaction (device_revocations).
  const [, removed] = await db.batch([
    db
      .prepare(
        `INSERT OR IGNORE INTO device_revocations (app_user_id, key_hash, revoked_at)
         SELECT a.app_user_id, d.key_hash, ? FROM account_devices d JOIN accounts a ON a.id = d.account_id
         WHERE d.account_id = ? AND substr(d.key_hash, 1, 16) = ?`,
      )
      .bind(now, accountId, deviceId),
    db.prepare("DELETE FROM account_devices WHERE account_id = ? AND substr(key_hash, 1, 16) = ? RETURNING key_hash").bind(accountId, deviceId),
  ]);
  return (removed?.results[0] as { key_hash: string } | undefined)?.key_hash ?? null;
}

export async function accountOfAppUserId(db: D1Database, appUserId: string): Promise<AccountRow | null> {
  return accountByAppUserId(db, appUserId);
}

/**
 * This device leaves its account. Recorded like a removal (audit, 3 October 2026): the purchases id of
 * the account is not this phone's any more, even if it founded it, until it signs in again with the
 * account's identity. Returns the account's purchases id, or null if the phone was in none.
 */
export async function unlinkDevice(db: D1Database, keyHash: string, now: number): Promise<string | null> {
  const account = await accountByDevice(db, keyHash);
  if (!account) return null;
  await db.batch([
    db.prepare("DELETE FROM account_devices WHERE account_id = ? AND key_hash = ?").bind(account.id, keyHash),
    db
      .prepare("INSERT OR IGNORE INTO device_revocations (app_user_id, key_hash, revoked_at) VALUES (?, ?, ?)")
      .bind(account.app_user_id, keyHash, now),
  ]);
  return account.app_user_id;
}

/**
 * Deletes an account with its identities and devices AND all the data kept for its purchases id (plan
 * progress, health forms, AI reports, chat messages/key/files/parts, coach plans, push token), in ONE D1 batch (a single
 * transaction). Either everything goes or nothing does: if any statement fails the batch rolls back, this
 * function throws (the route answers an error, never «deleted»), the account is still there and the same
 * request can be retried. The plan services stay as «deleted» tombstones with a higher epoch (planStore.ts).
 */
export async function deleteAccount(db: D1Database, accountId: string, plans?: { appUserId: string; now: number }): Promise<void> {
  const statements: D1PreparedStatement[] = [];
  if (plans) {
    const user = plans.appUserId;
    statements.push(
      ...deleteAccountPlanStatements(db, user, plans.now),
      db.prepare("DELETE FROM ai_reports WHERE app_user_id = ?").bind(user),
      // Migration 0023: the tool purchases shown in the Central and a slot held before paying for a plan.
      db.prepare("DELETE FROM tool_purchases WHERE app_user_id = ?").bind(user),
      db.prepare("DELETE FROM plan_slot_holds WHERE app_user_id = ?").bind(user),
      deleteAccountIntakeStatement(db, user),
      db.prepare("DELETE FROM chat_file_parts WHERE file_id IN (SELECT id FROM chat_files WHERE app_user_id = ?)").bind(user),
      db.prepare("DELETE FROM chat_files WHERE app_user_id = ?").bind(user),
      db.prepare("DELETE FROM chat_messages WHERE app_user_id = ?").bind(user),
      db.prepare("DELETE FROM chat_keys WHERE app_user_id = ?").bind(user),
      db.prepare("DELETE FROM coach_plans WHERE app_user_id = ?").bind(user),
      db.prepare("DELETE FROM coach_plan_versions WHERE app_user_id = ?").bind(user),
      // Migration 0024: the Central's insert-only record of this client's plans goes only here, with the account.
      db.prepare("DELETE FROM central_audit WHERE app_user_id = ?").bind(user),
      // Coach-notification token of this purchases id: in the same transaction (audit G02), so a completed
      // deletion can never be followed by a failing cleanup step.
      db.prepare("DELETE FROM push_tokens WHERE app_user_id = ?").bind(user),
    );
  }
  statements.push(
    db.prepare("DELETE FROM account_identities WHERE account_id = ?").bind(accountId),
    db.prepare("DELETE FROM account_devices WHERE account_id = ?").bind(accountId),
    db.prepare("DELETE FROM accounts WHERE id = ?").bind(accountId),
  );
  await db.batch(statements);
}

/**
 * Deletes the push token of `appUserId` when the phone that registered it may no longer act as that id
 * (removed from the account, or the account deleted), or is unknown (tokens stored before migration
 * 0011). Conditional on that same phone, so a token registered meanwhile by a member stays.
 */
export async function dropOrphanPushToken(db: D1Database, appUserId: string): Promise<void> {
  const row = await db.prepare("SELECT key_hash FROM push_tokens WHERE app_user_id = ?").bind(appUserId).first<{ key_hash: string | null }>();
  if (!row) return;
  if (row.key_hash && (await deviceMayUse(db, appUserId, row.key_hash))) return;
  await db.prepare("DELETE FROM push_tokens WHERE app_user_id = ? AND key_hash IS ?").bind(appUserId, row.key_hash).run();
}

/** Drops expired nonces and used-token records. Called by the daily cron. */
export async function cleanupAccounts(db: D1Database, now: number = Date.now()): Promise<void> {
  await db.batch([
    db.prepare("DELETE FROM auth_nonces WHERE expires_at <= ?").bind(now),
    db.prepare("DELETE FROM auth_used_tokens WHERE expires_at <= ?").bind(now),
  ]);
}

/**
 * What the server holds for an app user id that is NOT a linked account (a free user, no purchase receipt needed): the AI
 * photo reports (reason, note, what the app showed), the notifications token, the cached RevenueCat answer, a held plan
 * slot and, if any, chat keys/messages. Plans, chat and purchases need a linked account, so none of those exist for such an
 * id. Kept on purpose, with no content, until they expire (lib/usage.ts RETENTION): the daily photo counters (45 days;
 * deleting them would reset the daily photo limit), the AI request ledger (2 days), session timestamps (1 day) and hourly
 * attempt counters (48 h).
 */
export function deviceDataStatements(db: D1Database, appUserId: string): D1PreparedStatement[] {
  return [
    db.prepare("DELETE FROM ai_reports WHERE app_user_id = ?").bind(appUserId),
    db.prepare("DELETE FROM push_tokens WHERE app_user_id = ?").bind(appUserId),
    db.prepare("DELETE FROM entitlement_cache WHERE app_user_id = ? OR canonical_id = ?").bind(appUserId, appUserId),
    db.prepare("DELETE FROM plan_slot_holds WHERE app_user_id = ?").bind(appUserId),
    db.prepare("DELETE FROM chat_file_parts WHERE file_id IN (SELECT id FROM chat_files WHERE app_user_id = ?)").bind(appUserId),
    db.prepare("DELETE FROM chat_files WHERE app_user_id = ?").bind(appUserId),
    db.prepare("DELETE FROM chat_messages WHERE app_user_id = ?").bind(appUserId),
    db.prepare("DELETE FROM chat_keys WHERE app_user_id = ?").bind(appUserId),
  ];
}
