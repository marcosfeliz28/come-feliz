-- Optional account linking with Sign in with Apple / Google (POST /v1/account/*, docs/API.md).
-- No email, name or provider token is stored: only the provider's opaque subject id.

-- One linked account. app_user_id is the RevenueCat / purchases id of the account: the "cf_" id of the
-- device that linked first. It never changes while the account exists.
CREATE TABLE IF NOT EXISTS accounts (
  id TEXT PRIMARY KEY,
  app_user_id TEXT NOT NULL UNIQUE,
  created_at INTEGER NOT NULL
);

-- Provider identities of an account: provider = "apple" | "google", subject = the ID token's `sub`.
-- At most one identity per provider in each account.
CREATE TABLE IF NOT EXISTS account_identities (
  provider TEXT NOT NULL,
  subject TEXT NOT NULL,
  account_id TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (provider, subject)
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_account_identities_account ON account_identities (account_id, provider);

-- Device keys allowed to open sessions for the account's app_user_id.
-- key_hash = base64url(SHA-256(Ed25519 public key)) (the device's own id without "cf_").
-- A device key belongs to at most one account.
CREATE TABLE IF NOT EXISTS account_devices (
  account_id TEXT NOT NULL,
  key_hash TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  last_seen INTEGER NOT NULL,
  PRIMARY KEY (account_id, key_hash)
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_account_devices_key ON account_devices (key_hash);

-- Single-use nonces for linking and deleting (10 minutes), bound to the session's app user id.
-- nonce_hash = base64url(SHA-256(nonce)); the nonce itself is never stored.
CREATE TABLE IF NOT EXISTS auth_nonces (
  nonce_hash TEXT PRIMARY KEY,
  app_user_id TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_auth_nonces_expires ON auth_nonces (expires_at);

-- Identity tokens already accepted (base64url(SHA-256(token))), kept until the token expires, so a
-- token is never accepted twice (the only replay protection for Google tokens without a nonce).
CREATE TABLE IF NOT EXISTS auth_used_tokens (
  token_hash TEXT PRIMARY KEY,
  expires_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_auth_used_tokens_expires ON auth_used_tokens (expires_at);
