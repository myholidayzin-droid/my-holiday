-- Replaces the old published PINs (1234 / 9999) with random 6-digit PINs.
-- Run once in the Supabase SQL Editor. The result lists the new PINs: save the admin one
-- somewhere private. Do not commit or share the output.
ALTER TABLE public.members ALTER COLUMN pin SET DEFAULT lpad((('x' || substr(md5(gen_random_uuid()::text), 1, 8))::bit(32)::bigint % 1000000)::text, 6, '0');

UPDATE public.members
SET pin = lpad((('x' || substr(md5(gen_random_uuid()::text), 1, 8))::bit(32)::bigint % 1000000)::text, 6, '0')
WHERE pin IN ('1234', '9999') OR role = 'admin'
RETURNING membership_id, name, role, pin AS new_pin;
