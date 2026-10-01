-- D-2 and D-3 (audit): separate sandbox budget and per-user failure controls.
--   ai_requests.budget          'production' or 'sandbox': which service-wide daily counter the attempt's
--                               global unit belongs to ('global' or 'global:sandbox'), so a release goes
--                               back to the same one. Store sandbox purchases (testers, App Review) never
--                               spend the production budget.
--   ai_requests.billed_failure  1 when the attempt ended without a result after Claude was called and the
--                               call may have been billed (refusal, max_tokens, invalid output, timeout,
--                               lost answer). The user's credit and daily unit are given back, but the row,
--                               its attempt unit and this mark stay: they bound how many such calls one user
--                               can cause per day (FAILED_PHOTOS_PER_USER_PER_DAY).
--   ai_calls.budget             the same budget on the call's cost row, kept 90 days (after ai_requests is
--                               cleaned), so costs can be split between production and sandbox.
ALTER TABLE ai_requests ADD COLUMN budget TEXT NOT NULL DEFAULT 'production';
ALTER TABLE ai_requests ADD COLUMN billed_failure INTEGER NOT NULL DEFAULT 0;
ALTER TABLE ai_calls ADD COLUMN budget TEXT NOT NULL DEFAULT 'production';

-- Per-user, per-day counts of billed failures and of attempts in progress.
CREATE INDEX IF NOT EXISTS idx_ai_requests_user_day ON ai_requests (usage_key, day);
