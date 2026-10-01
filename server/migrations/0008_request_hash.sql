-- Ties each Idempotency-Key to the content of its request (audit resolution V02): the same key sent
-- again with a different photo, media type or language is refused instead of answering with the
-- result of the first photo. NULL for rows written before this migration (accepted as before).
ALTER TABLE ai_requests ADD COLUMN request_hash TEXT;
