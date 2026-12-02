-- Meeting scheduling + reminder tracking for affiliate prospects.
-- Builds on affiliate-prospects-tables.sql — both contact_submissions and
-- package_submissions already have ref_code + prospect_stage.
-- Run once in the Supabase SQL editor. Safe to re-run (IF NOT EXISTS).

-- ─── meeting fields on contact_submissions ───
ALTER TABLE contact_submissions
  ADD COLUMN IF NOT EXISTS meeting_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS meeting_url TEXT,
  ADD COLUMN IF NOT EXISTS reminder_sent_1week BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS reminder_sent_1day  BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS reminder_sent_30min BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS reminder_sent_now   BOOLEAN DEFAULT FALSE;

-- ─── meeting fields on package_submissions ───
ALTER TABLE package_submissions
  ADD COLUMN IF NOT EXISTS meeting_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS meeting_url TEXT,
  ADD COLUMN IF NOT EXISTS reminder_sent_1week BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS reminder_sent_1day  BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS reminder_sent_30min BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS reminder_sent_now   BOOLEAN DEFAULT FALSE;

-- Indexes to make the cron job's "what meetings are coming up?" query
-- cheap even at 10k+ rows.
CREATE INDEX IF NOT EXISTS idx_contact_meeting_at
  ON contact_submissions (meeting_at)
  WHERE meeting_at IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_package_meeting_at
  ON package_submissions (meeting_at)
  WHERE meeting_at IS NOT NULL;

-- Reset reminders if the meeting time changes — so a rescheduled meeting
-- fires reminders again from the new time, not based on old flags.
CREATE OR REPLACE FUNCTION reset_meeting_reminders()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.meeting_at IS DISTINCT FROM OLD.meeting_at THEN
    NEW.reminder_sent_1week := FALSE;
    NEW.reminder_sent_1day  := FALSE;
    NEW.reminder_sent_30min := FALSE;
    NEW.reminder_sent_now   := FALSE;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_contact_meeting_reset ON contact_submissions;
CREATE TRIGGER trg_contact_meeting_reset
  BEFORE UPDATE ON contact_submissions
  FOR EACH ROW EXECUTE FUNCTION reset_meeting_reminders();

DROP TRIGGER IF EXISTS trg_package_meeting_reset ON package_submissions;
CREATE TRIGGER trg_package_meeting_reset
  BEFORE UPDATE ON package_submissions
  FOR EACH ROW EXECUTE FUNCTION reset_meeting_reminders();
