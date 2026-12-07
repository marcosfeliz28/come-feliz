-- Photos of the weekly check-in (docs/AUDITORIA-PLANES.md, point 60). The client's phone seals each photo for Marcos
-- and for itself and uploads it in parts, like the PDFs Marcos sends (migration 0019); the server stores ciphertext it
-- cannot read. `sender` tells whose file it is: 'coach' (a PDF, carried by a chat message of kind 'pdf') or 'client'
-- (a check-in photo, named only inside the encrypted check-in text). Client photos are kept 90 days, then deleted;
-- deleted with the account like every chat file.
ALTER TABLE chat_files ADD COLUMN sender TEXT NOT NULL DEFAULT 'coach' CHECK (sender IN ('coach', 'client'));
CREATE INDEX IF NOT EXISTS chat_files_by_sender ON chat_files (sender, created_at);
