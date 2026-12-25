-- My Holidayz mobile app v1.1.0 – additional tables
-- Run after supabase_schema.sql (Supabase SQL Editor or psql).
-- Until these tables exist the app keeps these records on the device only.

-- 1. App update config (created here too, in case section 5 of supabase_schema.sql was never run)
CREATE TABLE IF NOT EXISTS public.app_ota_config (
  id TEXT PRIMARY KEY,
  latest_version TEXT NOT NULL DEFAULT '1.1.0',
  ota_revision INTEGER NOT NULL DEFAULT 1,
  announcement TEXT NOT NULL DEFAULT '1,000+ Resorts Across 195 Countries',
  release_notes TEXT NOT NULL DEFAULT 'Full member app: digital card, bookings, membership, support.',
  apk_url TEXT NOT NULL DEFAULT 'https://github.com/utkarshmakwana/myholiday/releases/download/latest-expo-apk/MyHoliday-App.apk',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
ALTER TABLE public.app_ota_config ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow public read app_ota_config" ON public.app_ota_config;
CREATE POLICY "Allow public read app_ota_config" ON public.app_ota_config FOR SELECT USING (true);
INSERT INTO public.app_ota_config (id) VALUES ('android-prod') ON CONFLICT (id) DO NOTHING;

-- Force-update support: the app blocks versions below min_supported_version (leave NULL to never force)
ALTER TABLE public.app_ota_config ADD COLUMN IF NOT EXISTS min_supported_version TEXT;
UPDATE public.app_ota_config SET latest_version = '1.1.0' WHERE id = 'android-prod';

-- 2. Rotating QR verification tokens shown on the digital membership card.
--    The QR holds only "MYHZ-VERIFY:<token>"; staff resolve the token here (never expose it publicly).
CREATE TABLE IF NOT EXISTS public.member_qr_tokens (
  token TEXT PRIMARY KEY,
  member_id TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS member_qr_tokens_member_idx ON public.member_qr_tokens (member_id);

-- Staff-side lookup: returns only what the spec allows (name, ID, category, validity, status)
CREATE OR REPLACE FUNCTION public.verify_member_qr(p_token TEXT)
RETURNS TABLE (name TEXT, membership_id TEXT, plan_name TEXT, end_date DATE, status TEXT)
LANGUAGE sql SECURITY DEFINER AS $$
  SELECT m.name, m.membership_id, m.plan_name, m.end_date, m.status
  FROM public.member_qr_tokens t
  JOIN public.members m ON m.membership_id = t.member_id
  WHERE t.token = p_token AND t.expires_at > NOW();
$$;

-- 3. App records (family members, support tickets, payments, service requests, feedback, referrals).
--    Each row stores the record JSON in `payload`; staff update payload->>'status' from the admin panel
--    and the app picks up the change on next refresh.
DO $$
DECLARE t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY['app_family_members','app_support_tickets','app_payments','app_service_requests','app_feedback','app_referrals'] LOOP
    EXECUTE format('CREATE TABLE IF NOT EXISTS public.%I (
      id TEXT PRIMARY KEY,
      member_key TEXT NOT NULL,
      payload JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )', t);
    EXECUTE format('CREATE INDEX IF NOT EXISTS %I ON public.%I (member_key)', t || '_member_idx', t);
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('DROP POLICY IF EXISTS "app access" ON public.%I', t);
    -- NOTE: mirrors the open policies in supabase_schema.sql. Tighten to auth.uid()-based policies
    -- once Supabase Auth (phone OTP) replaces the test-mode OTP.
    EXECUTE format('CREATE POLICY "app access" ON public.%I FOR ALL USING (true) WITH CHECK (true)', t);
  END LOOP;
END $$;

ALTER TABLE public.member_qr_tokens ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "app insert qr tokens" ON public.member_qr_tokens;
CREATE POLICY "app insert qr tokens" ON public.member_qr_tokens FOR INSERT WITH CHECK (true);
-- no SELECT policy: tokens are only readable through verify_member_qr()

-- 4. Normalise legacy booking status
UPDATE public.bookings SET status = 'Submitted' WHERE status = 'Requested';
ALTER TABLE public.bookings ALTER COLUMN status SET DEFAULT 'Submitted';
