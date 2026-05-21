import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://gbxnaapahnbnowhiizyw.supabase.co';
const SUPABASE_KEY = 'sb_publishable_t6jOOM67N8IC6-7CNMpUaw_xtiI-zAq';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function run() {
  const { data, error } = await supabase.from('tbl_setting').insert({ webname: 'Test' }).select();
  if (error) {
    console.error('Error:', error);
  } else {
    console.log('Data:', data);
  }
}
run();
