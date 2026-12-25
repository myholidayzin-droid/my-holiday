import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL = 'https://afqpwzpfdeqhpzyuhcut.supabase.co';
export const SUPABASE_ANON_KEY = 'sb_publishable_zRj7t_vG0ixldOGeBK94kQ_p8h5SzfM';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export interface SupabaseMemberRow {
  id: string;
  membership_id: string;
  name: string;
  email: string;
  phone: string;
  pin: string;
  role: 'member' | 'admin';
  plan_id: string;
  plan_name: string;
  tier_color: 'red' | 'purple';
  status: string;
  start_date: string;
  end_date: string;
  annual_nights: number;
  used_nights_this_year: number;
  remaining_nights: number;
}
