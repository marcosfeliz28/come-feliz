-- Proof-of-possession sessions (POST /v1/session) and the outcome of each AI request.

-- Last accepted signed timestamp per app user id ("cf_" + base64url(SHA-256(device public key))).
-- A session request is accepted only if its timestamp is strictly greater (anti-replay). Rows whose
-- last timestamp is older than 1 day are deleted by the cron: any replay of them is outside the ±5 min
-- window anyway.
CREATE TABLE IF NOT EXISTS session_timestamps (
  app_user_id TEXT PRIMARY KEY,
  last_timestamp INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_session_timestamps_last ON session_timestamps (last_timestamp);

-- "ok", "ai_error:<detail>" (max_tokens, refusal, timeout, …) or the error code of a request that
-- never reached Claude (daily_limit, no_credits, …).
ALTER TABLE ai_requests ADD COLUMN outcome TEXT;
