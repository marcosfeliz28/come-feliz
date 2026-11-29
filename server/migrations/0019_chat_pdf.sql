-- Chat with the coach: PDF files (docs/CHAT_PLANES_PDF.md). The message of kind 'pdf' holds a small sealed header
-- (name, size, parts, sha256); the file itself is cut into parts, each one a cf-box-v1 the server cannot read,
-- because a D1 row holds at most 2 MB.

-- chat_messages.kind had a CHECK for text and audio: SQLite can't change it, so the table is rebuilt (seq is kept).
CREATE TABLE chat_messages_new (
  seq INTEGER PRIMARY KEY AUTOINCREMENT,
  id TEXT NOT NULL UNIQUE,
  app_user_id TEXT NOT NULL,
  sender TEXT NOT NULL CHECK (sender IN ('client', 'coach')),
  kind TEXT NOT NULL CHECK (kind IN ('text', 'audio', 'pdf')),
  box TEXT NOT NULL,
  bytes INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  read_at INTEGER
);
INSERT INTO chat_messages_new (seq, id, app_user_id, sender, kind, box, bytes, created_at, read_at)
  SELECT seq, id, app_user_id, sender, kind, box, bytes, created_at, read_at FROM chat_messages;
DROP TABLE chat_messages;
ALTER TABLE chat_messages_new RENAME TO chat_messages;
CREATE INDEX IF NOT EXISTS chat_by_client ON chat_messages (app_user_id, seq);
CREATE INDEX IF NOT EXISTS chat_by_created ON chat_messages (created_at);

-- One row per uploaded file (its id is the id of the message that will carry it) and its parts.
CREATE TABLE IF NOT EXISTS chat_files (
  id TEXT PRIMARY KEY,
  app_user_id TEXT NOT NULL,
  total INTEGER NOT NULL,
  bytes INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS chat_files_by_client ON chat_files (app_user_id);
CREATE INDEX IF NOT EXISTS chat_files_by_created ON chat_files (created_at);

CREATE TABLE IF NOT EXISTS chat_file_parts (
  file_id TEXT NOT NULL,
  idx INTEGER NOT NULL,
  box TEXT NOT NULL,
  PRIMARY KEY (file_id, idx)
);
