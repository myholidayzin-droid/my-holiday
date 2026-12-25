-- My Holidayz: Supabase Storage bucket for Member Photos, Family IDs, and Support Ticket Attachments
-- Run this once in Supabase SQL Editor.

INSERT INTO storage.buckets (id, name, public)
VALUES ('member-uploads', 'member-uploads', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "member-uploads read" ON storage.objects;
CREATE POLICY "member-uploads read"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'member-uploads');

DROP POLICY IF EXISTS "member-uploads insert" ON storage.objects;
CREATE POLICY "member-uploads insert"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'member-uploads');

DROP POLICY IF EXISTS "member-uploads update" ON storage.objects;
CREATE POLICY "member-uploads update"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'member-uploads');
