-- Chat between Marcos and his clients (docs/CENTRAL_COACH.md, batch C2). End-to-end encrypted: the server keeps
-- only cf-box-v1 boxes it cannot read (src/lib/e2e.ts in the app), who sent them and when. Texts are deleted
-- after RETENTION.chatTextDays, audios after RETENTION.chatAudioDays, everything with the account.

-- The public encryption key (X25519) of each client, registered by their phone with a linked account.
CREATE TABLE IF NOT EXISTS chat_keys (
  app_user_id TEXT PRIMARY KEY,
  box_public_key TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS chat_messages (
  seq INTEGER PRIMARY KEY AUTOINCREMENT,  -- order of arrival; clients read «after seq»
  id TEXT NOT NULL UNIQUE,                -- chosen by the sender: a retry never stores twice
  app_user_id TEXT NOT NULL,              -- the client of the conversation
  sender TEXT NOT NULL CHECK (sender IN ('client', 'coach')),
  kind TEXT NOT NULL CHECK (kind IN ('text', 'audio')),
  box TEXT NOT NULL,                      -- JSON cf-box-v1, unreadable by the server
  bytes INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  read_at INTEGER                         -- when the other side marked it read
);
CREATE INDEX IF NOT EXISTS chat_by_client ON chat_messages (app_user_id, seq);
CREATE INDEX IF NOT EXISTS chat_by_created ON chat_messages (created_at);

-- The last accepted timestamp of the coach's desktop program: a signed request is never accepted twice.
CREATE TABLE IF NOT EXISTS coach_app_state (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  last_timestamp INTEGER NOT NULL
);
INSERT OR IGNORE INTO coach_app_state (id, last_timestamp) VALUES (1, 0);
