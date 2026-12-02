-- Affiliate prospect pipeline — wires form submissions on the website
-- back to the affiliate who referred the click. Run once in Supabase SQL
-- editor. Safe to re-run.

-- ─── affiliates ───
-- Phone is now required on signup. Backfill is left nullable so existing
-- rows don't break; the signup form enforces a value going forward.
ALTER TABLE affiliates
  ADD COLUMN IF NOT EXISTS phone TEXT;

-- ─── contact_submissions ───
-- ref_code links a submission back to the affiliate whose /r/CODE the
-- visitor last clicked (read from the yg_ref cookie at submit time).
-- prospect_stage is Karim's CRM state for this prospect.
-- admin_notes are Karim's private notes for this prospect.
ALTER TABLE contact_submissions
  ADD COLUMN IF NOT EXISTS ref_code TEXT,
  ADD COLUMN IF NOT EXISTS prospect_stage TEXT DEFAULT 'new'
    CHECK (prospect_stage IN ('new', 'contacted', 'meeting_booked', 'proposal_sent', 'signed', 'lost')),
  ADD COLUMN IF NOT EXISTS admin_notes TEXT,
  ADD COLUMN IF NOT EXISTS prospect_updated_at TIMESTAMPTZ;
CREATE INDEX IF NOT EXISTS idx_contact_submissions_ref_code
  ON contact_submissions (ref_code)
  WHERE ref_code IS NOT NULL;

-- ─── package_submissions ───
-- Same three columns. Both submission tables aggregate into one unified
-- "affiliate prospects" view on the frontend.
ALTER TABLE package_submissions
  ADD COLUMN IF NOT EXISTS ref_code TEXT,
  ADD COLUMN IF NOT EXISTS prospect_stage TEXT DEFAULT 'new'
    CHECK (prospect_stage IN ('new', 'contacted', 'meeting_booked', 'proposal_sent', 'signed', 'lost')),
  ADD COLUMN IF NOT EXISTS admin_notes TEXT,
  ADD COLUMN IF NOT EXISTS prospect_updated_at TIMESTAMPTZ;
CREATE INDEX IF NOT EXISTS idx_package_submissions_ref_code
  ON package_submissions (ref_code)
  WHERE ref_code IS NOT NULL;

-- Auto-bump prospect_updated_at whenever Karim changes the stage or
-- notes on a prospect. Fired by the admin update endpoint.
CREATE OR REPLACE FUNCTION bump_prospect_updated_at_contact()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.prospect_stage IS DISTINCT FROM OLD.prospect_stage
     OR NEW.admin_notes IS DISTINCT FROM OLD.admin_notes THEN
    NEW.prospect_updated_at = NOW();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_contact_prospect_updated_at ON contact_submissions;
CREATE TRIGGER trg_contact_prospect_updated_at
  BEFORE UPDATE ON contact_submissions
  FOR EACH ROW EXECUTE FUNCTION bump_prospect_updated_at_contact();

CREATE OR REPLACE FUNCTION bump_prospect_updated_at_package()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.prospect_stage IS DISTINCT FROM OLD.prospect_stage
     OR NEW.admin_notes IS DISTINCT FROM OLD.admin_notes THEN
    NEW.prospect_updated_at = NOW();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_package_prospect_updated_at ON package_submissions;
CREATE TRIGGER trg_package_prospect_updated_at
  BEFORE UPDATE ON package_submissions
  FOR EACH ROW EXECUTE FUNCTION bump_prospect_updated_at_package();
