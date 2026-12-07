-- Audit points 53 and 65 (docs/AUDITORIA-PLANES.md, docs/DISENO-DOS-COACHES.md).
--
-- 53: the PDF of a delivered plan. Its sealed parts reuse chat_files / chat_file_parts (the same cf-box-v1 the server
-- cannot read), but the file belongs to a plan instead of a chat message: plan_id is the coach_plans id it goes with.
-- Such a file is not a chat message (no notice, not in the chat) and the client fetches it from «Mi plan» only while
-- that plan is visible to them. Kept RETENTION.chatPdfDays (90 days) like the chat PDFs.
ALTER TABLE chat_files ADD COLUMN plan_id TEXT;
CREATE INDEX IF NOT EXISTS chat_files_by_plan ON chat_files (plan_id);

-- 65: which coach attends a personalized plan. NULL is the default coach (Marcos), as before this migration.
-- A label for the team and the client, not an access control: both coaches share the same Central key.
ALTER TABLE plan_services ADD COLUMN coach TEXT;
