-- Coach messages (docs/API.md, «Mensajes del coach»): short texts the coach sends from /panel. The app
-- asks for the current one when it opens (POST /v1/coach/messages); optionally they also go out as push
-- notifications through Expo's push service.

-- One message. audience 'all' = everyone who uses the app, 'coach' = only users whose effective tier is
-- coach. expires_at = end of «Mostrar durante» (1, 3 or 7 days); a soft delete (deleted = 1) also moves
-- expires_at to the moment of the deletion, so the daily cron deletes every message 30 days after it
-- stopped being shown. push = 1 if it was also sent as a notification; push_sent / push_failed count
-- Expo's tickets (ok / error).
CREATE TABLE IF NOT EXISTS coach_messages (
  id TEXT PRIMARY KEY,
  text_es TEXT NOT NULL,
  text_en TEXT,
  audience TEXT NOT NULL CHECK (audience IN ('all', 'coach')),
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  push INTEGER NOT NULL DEFAULT 0,
  push_sent INTEGER NOT NULL DEFAULT 0,
  push_failed INTEGER NOT NULL DEFAULT 0,
  deleted INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_coach_messages_created_at ON coach_messages (created_at);

-- Expo push token of an app user id, stored only if the person turns on notifications in the app
-- (POST /v1/push/register); one per app user id (the latest wins) and one app user id per token.
-- is_coach / coach_until: the user's effective tier at the last lookup (coach_until = end of the Coach
-- months; NULL with a one-time Coach purchase), refreshed every time the app asks for the current message.
-- Deleted on POST /v1/push/unregister, when Expo answers DeviceNotRegistered, and by the daily cron
-- 60 days after the last update.
CREATE TABLE IF NOT EXISTS push_tokens (
  app_user_id TEXT PRIMARY KEY,
  token TEXT NOT NULL,
  locale TEXT NOT NULL,
  is_coach INTEGER NOT NULL DEFAULT 0,
  coach_until INTEGER,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_push_tokens_updated_at ON push_tokens (updated_at);
-- Registering a token removes it from any other app user id; DeviceNotRegistered deletes by token.
CREATE INDEX IF NOT EXISTS idx_push_tokens_token ON push_tokens (token);
