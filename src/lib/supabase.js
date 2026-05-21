import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://gbxnaapahnbnowhiizyw.supabase.co';
const SUPABASE_KEY = 'sb_publishable_t6jOOM67N8IC6-7CNMpUaw_xtiI-zAq';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
