-- Phones removed from a linked account (POST /v1/account/revoke); security review of 3 October 2026.
-- A removed phone must never act as the account's purchases id again, also after the account is deleted:
-- then no accounts row holds that id any more, and it can be the removed phone's own id (the phone that
-- founded the account). One row per (account purchases id, device key hash); it goes away only when that
-- phone signs in again with an identity of the account and so is a member again. Hashes only.
CREATE TABLE IF NOT EXISTS device_revocations (
  app_user_id TEXT NOT NULL,
  key_hash TEXT NOT NULL,
  revoked_at INTEGER NOT NULL,
  PRIMARY KEY (app_user_id, key_hash)
);

-- The phone that registered each push token (its device key hash), so the token goes away when that
-- phone may no longer act as the app user id (removed from the account, or the account deleted).
-- NULL for tokens stored before this migration: those are dropped at the next remove or delete.
ALTER TABLE push_tokens ADD COLUMN key_hash TEXT;
