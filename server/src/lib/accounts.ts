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

export type LinkOutcome = "created" | "joined" | "attached" | "existing";

const isConstraintError = (err: unknown) => err instanceof Error && /constraint/i.test(err.message);

/**
 * Links a verified identity to this device:
 *   - identity already in account X → this device joins X (409 if it is registered in another account);
 *   - new identity, device in account Y (or the device founded Y and later unlinked) → the identity is
 *     added to Y (409 if Y already has another identity of that provider);
 *   - new identity, device in no account → new account whose purchases id is the device's own id.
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
  const ownId = `cf_${keyHash}`;
  const byIdentity = await accountByIdentity(db, provider, subject);
  const byDevice = await accountByDevice(db, keyHash);

  if (byIdentity) {
    if (byDevice && byDevice.id !== byIdentity.id) throw new AccountConflict("device");
    if (byDevice) {
      await touchDevice(db, keyHash, now);
      return { account: byIdentity, outcome: "existing" as const };
    }
    await db
      .prepare("INSERT INTO account_devices (account_id, key_hash, created_at, last_seen) VALUES (?, ?, ?, ?)")
      .bind(byIdentity.id, keyHash, now, now)
      .run();
    return { account: byIdentity, outcome: "joined" as const };
  }

  const target =
    byDevice ?? (await db.prepare("SELECT id, app_user_id FROM accounts WHERE app_user_id = ?").bind(ownId).first<AccountRow>());
  if (target) {
    const taken = await db
      .prepare("SELECT 1 AS ok FROM account_identities WHERE account_id = ? AND provider = ?")
      .bind(target.id, provider)
      .first();
    if (taken) throw new AccountConflict("provider");
    await db.batch([
      db
        .prepare("INSERT INTO account_identities (provider, subject, account_id, created_at) VALUES (?, ?, ?, ?)")
        .bind(provider, subject, target.id, now),
      db
        .prepare(
          `INSERT INTO account_devices (account_id, key_hash, created_at, last_seen) VALUES (?1, ?2, ?3, ?3)
           ON CONFLICT(account_id, key_hash) DO UPDATE SET last_seen = ?3`,
        )
        .bind(target.id, keyHash, now),
    ]);
    return { account: target, outcome: "attached" as const };
  }

  const account: AccountRow = { id: bytesToBase64Url(randomBytes(16)), app_user_id: ownId };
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

/** Removes this device from its account (if any). The account and its identities stay. */
export async function unlinkDevice(db: D1Database, keyHash: string): Promise<boolean> {
  const row = await db.prepare("DELETE FROM account_devices WHERE key_hash = ? RETURNING key_hash").bind(keyHash).first();
  return row !== null;
}

/** Deletes an account with its identities and devices (one transaction). */
export async function deleteAccount(db: D1Database, accountId: string): Promise<void> {
  await db.batch([
    db.prepare("DELETE FROM account_identities WHERE account_id = ?").bind(accountId),
    db.prepare("DELETE FROM account_devices WHERE account_id = ?").bind(accountId),
    db.prepare("DELETE FROM accounts WHERE id = ?").bind(accountId),
  ]);
}

/** Drops expired nonces and used-token records. Called by the daily cron. */
export async function cleanupAccounts(db: D1Database, now: number = Date.now()): Promise<void> {
  await db.batch([
    db.prepare("DELETE FROM auth_nonces WHERE expires_at <= ?").bind(now),
    db.prepare("DELETE FROM auth_used_tokens WHERE expires_at <= ?").bind(now),
  ]);
}
