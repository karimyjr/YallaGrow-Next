-- Affiliate CRM additions (lead tracker + outreach log + click tracking).
-- Run this once in the Supabase SQL editor against the production DB.
-- Safe to re-run (uses IF NOT EXISTS).

-- ─── affiliate_leads ─── CRM-style pipeline of prospects each affiliate
-- is working. Each row is one business the affiliate is trying to close.
CREATE TABLE IF NOT EXISTS affiliate_leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  affiliate_id UUID NOT NULL REFERENCES affiliates(id) ON DELETE CASCADE,
  business_name TEXT NOT NULL,
  instagram_handle TEXT,
  phone TEXT,
  email TEXT,
  -- channel = how the affiliate is contacting this lead
  channel TEXT CHECK (channel IN ('whatsapp', 'instagram', 'face', 'phone', 'email', 'other')),
  -- stage = where in the pipeline this lead sits
  stage TEXT NOT NULL DEFAULT 'cold'
    CHECK (stage IN ('cold', 'warmed', 'contacted', 'replied', 'meeting', 'signed', 'lost')),
  notes TEXT,
  next_followup_at DATE,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_affiliate_leads_affiliate
  ON affiliate_leads (affiliate_id, stage);
CREATE INDEX IF NOT EXISTS idx_affiliate_leads_followup
  ON affiliate_leads (affiliate_id, next_followup_at)
  WHERE next_followup_at IS NOT NULL;

-- Auto-update updated_at on write
CREATE OR REPLACE FUNCTION set_affiliate_leads_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_affiliate_leads_updated_at ON affiliate_leads;
CREATE TRIGGER trg_affiliate_leads_updated_at
  BEFORE UPDATE ON affiliate_leads
  FOR EACH ROW EXECUTE FUNCTION set_affiliate_leads_updated_at();

-- ─── affiliate_activity ─── daily outreach log. One row per channel per
-- day. UI aggregates to show "you sent 47 DMs this week" / streak.
CREATE TABLE IF NOT EXISTS affiliate_activity (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  affiliate_id UUID NOT NULL REFERENCES affiliates(id) ON DELETE CASCADE,
  activity_date DATE NOT NULL DEFAULT CURRENT_DATE,
  channel TEXT CHECK (channel IN ('whatsapp', 'instagram', 'face', 'phone', 'email', 'followup', 'other')),
  count INTEGER NOT NULL CHECK (count > 0),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_affiliate_activity_affiliate_date
  ON affiliate_activity (affiliate_id, activity_date DESC);

-- ─── affiliate_clicks ─── anonymous click log for the /r/<code> redirect.
-- IP is sha256-hashed so we can count unique visitors without storing the
-- raw address (GDPR-adjacent hygiene).
CREATE TABLE IF NOT EXISTS affiliate_clicks (
  id BIGSERIAL PRIMARY KEY,
  ref_code TEXT NOT NULL,
  ip_hash TEXT,
  user_agent TEXT,
  referer TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_affiliate_clicks_ref_date
  ON affiliate_clicks (ref_code, created_at DESC);

-- RLS: these tables are read/written via the service role only (API routes
-- in /src/app/api/affiliate/*), so we disable RLS entirely. If you ever
-- expose them to the anon client, flip RLS on and add per-user policies
-- keyed on affiliate_id = auth.uid() or equivalent session mapping.
ALTER TABLE affiliate_leads    DISABLE ROW LEVEL SECURITY;
ALTER TABLE affiliate_activity DISABLE ROW LEVEL SECURITY;
ALTER TABLE affiliate_clicks   DISABLE ROW LEVEL SECURITY;
