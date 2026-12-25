-- MyHoliday (myholidayz.in) Supabase Database Schema
-- Run this in Supabase SQL Editor or via psql

-- 1. Members Table (Supports Member Login, Digital Card & Admin Role)
CREATE TABLE IF NOT EXISTS public.members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  membership_id TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  pin TEXT NOT NULL DEFAULT lpad((('x' || substr(md5(gen_random_uuid()::text), 1, 8))::bit(32)::bigint % 1000000)::text, 6, '0'),
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('member', 'admin')),
  plan_id TEXT NOT NULL,
  plan_name TEXT NOT NULL,
  tier_color TEXT NOT NULL DEFAULT 'purple' CHECK (tier_color IN ('red', 'purple')),
  status TEXT NOT NULL DEFAULT 'Active',
  start_date DATE NOT NULL DEFAULT CURRENT_DATE,
  end_date DATE NOT NULL DEFAULT (CURRENT_DATE + INTERVAL '5 years'),
  annual_nights INTEGER NOT NULL DEFAULT 7,
  used_nights_this_year INTEGER NOT NULL DEFAULT 0,
  remaining_nights INTEGER NOT NULL DEFAULT 7,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Bookings Table
CREATE TABLE IF NOT EXISTS public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_number TEXT UNIQUE NOT NULL,
  member_id TEXT NOT NULL,
  member_name TEXT NOT NULL,
  member_email TEXT NOT NULL,
  member_phone TEXT NOT NULL,
  resort_id TEXT NOT NULL,
  resort_name TEXT NOT NULL,
  resort_image TEXT,
  check_in DATE NOT NULL,
  check_out DATE NOT NULL,
  nights INTEGER NOT NULL DEFAULT 1,
  room_category TEXT NOT NULL DEFAULT 'Deluxe Room',
  adults INTEGER NOT NULL DEFAULT 2,
  children INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'Requested',
  voucher_number TEXT,
  special_requests TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Entitlement Ledger Table
CREATE TABLE IF NOT EXISTS public.entitlement_ledger (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id TEXT NOT NULL,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  type TEXT NOT NULL,
  nights INTEGER NOT NULL,
  balance_after INTEGER NOT NULL,
  reference_id TEXT NOT NULL,
  description TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Leads / Enquiries Table
CREATE TABLE IF NOT EXISTS public.leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_number TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  city TEXT,
  interested_plan TEXT NOT NULL,
  preferred_destination TEXT,
  budget_range TEXT,
  source TEXT NOT NULL DEFAULT 'Android App',
  status TEXT NOT NULL DEFAULT 'New enquiry',
  priority TEXT NOT NULL DEFAULT 'High',
  notes TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.entitlement_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

-- Policies for Member App & Admin Operations
DROP POLICY IF EXISTS "Allow public read members for login" ON public.members;
CREATE POLICY "Allow public read members for login" ON public.members FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow update members" ON public.members;
CREATE POLICY "Allow update members" ON public.members FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Allow all bookings access" ON public.bookings;
CREATE POLICY "Allow all bookings access" ON public.bookings FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all ledger access" ON public.entitlement_ledger;
CREATE POLICY "Allow all ledger access" ON public.entitlement_ledger FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow insert & read leads" ON public.leads;
CREATE POLICY "Allow insert & read leads" ON public.leads FOR ALL USING (true) WITH CHECK (true);

-- Seed Initial Member & Admin Accounts
INSERT INTO public.members (membership_id, name, email, phone, pin, role, plan_id, plan_name, tier_color, status, start_date, end_date, annual_nights, used_nights_this_year, remaining_nights)
VALUES
  ('MYH-PUR-5028', 'Rajesh Makwana', 'utkarshmakwana31@gmail.com', '+91 73533 33701', lpad((('x' || substr(md5(gen_random_uuid()::text), 1, 8))::bit(32)::bigint % 1000000)::text, 6, '0'), 'member', 'plan-purple-5yr', 'Purple Membership (5 Years)', 'purple', 'Active', '2025-04-15', '2030-04-14', 7, 3, 4),
  ('MYH-RED-1042', 'Anita Sharma', 'anita.sharma@example.com', '+91 98200 11223', lpad((('x' || substr(md5(gen_random_uuid()::text), 1, 8))::bit(32)::bigint % 1000000)::text, 6, '0'), 'member', 'plan-red-5yr', 'Red Membership (5 Years)', 'red', 'Active', '2026-01-10', '2031-01-09', 7, 0, 7),
  ('MYH-ADM-0001', 'Bengaluru Reservation Desk', 'enquiry@myholidayz.in', '+91 73533 33701', lpad((('x' || substr(md5(gen_random_uuid()::text), 1, 8))::bit(32)::bigint % 1000000)::text, 6, '0'), 'admin', 'plan-purple-10yr', 'Purple Membership (10 Years)', 'purple', 'Active', '2024-01-01', '2034-01-01', 7, 0, 7)
ON CONFLICT (membership_id) DO NOTHING;

-- Seed Initial Booking
INSERT INTO public.bookings (reference_number, member_id, member_name, member_email, member_phone, resort_id, resort_name, resort_image, check_in, check_out, nights, room_category, adults, children, status, special_requests)
VALUES
  ('MYH-BK-8841', 'MYH-PUR-5028', 'Rajesh Makwana', 'utkarshmakwana31@gmail.com', '+91 73533 33701', 'resort-coorg-plantation', 'The Green Haven Plantation Resort & Spa', '/assets/images/resort_coorg_plantation_1794462695704.jpg', '2026-12-20', '2026-12-23', 3, 'Plantation View Wooden Cottage', 2, 1, 'Requested', 'Early check-in requested for family stay')
ON CONFLICT (reference_number) DO NOTHING;

-- Seed Initial Entitlement Ledger
INSERT INTO public.entitlement_ledger (member_id, date, type, nights, balance_after, reference_id, description)
VALUES
  ('MYH-PUR-5028', '2026-04-15', 'Annual Allocation', 7, 7, 'ALLOC-2026', 'Annual 7-night vacation quota credited for Year 2'),
  ('MYH-PUR-5028', '2026-11-10', 'Booking Deduction', -3, 4, 'MYH-BK-8841', '3 nights reserved at The Green Haven Plantation Resort & Spa, Coorg');

-- 5. Live OTA App Config Table
CREATE TABLE IF NOT EXISTS public.app_ota_config (
  id TEXT PRIMARY KEY,
  latest_version TEXT NOT NULL DEFAULT '1.0.2',
  ota_revision INTEGER NOT NULL DEFAULT 1,
  announcement TEXT NOT NULL DEFAULT 'Live OTA Sync Active · 1,000+ Resorts Across 195 Countries',
  release_notes TEXT NOT NULL DEFAULT 'Clean mobile header & footer, Profile tab with Live OTA Update & App Updater.',
  apk_url TEXT NOT NULL DEFAULT 'https://github.com/utkarshmakwana/myholiday/releases/download/latest-expo-apk/MyHoliday-App.apk',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.app_ota_config ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow public read app_ota_config" ON public.app_ota_config;
CREATE POLICY "Allow public read app_ota_config" ON public.app_ota_config FOR SELECT USING (true);

INSERT INTO public.app_ota_config (id, latest_version, ota_revision, announcement, release_notes, apk_url)
VALUES ('android-prod', '1.0.2', 1, 'Live OTA Sync Active · 1,000+ Resorts Across 195 Countries', 'Clean mobile header & footer, Profile tab with Live OTA Update & App Updater.', 'https://github.com/utkarshmakwana/myholiday/releases/download/latest-expo-apk/MyHoliday-App.apk')
ON CONFLICT (id) DO NOTHING;
