import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://gobripbwkergzjnulcde.supabase.co';
const supabaseKey = 'sb_publishable_92Z70CYyZZO4WLYavC__sw_ZX4i581r';

const supabase = createClient(supabaseUrl, supabaseKey);

async function debug() {
  console.log('Testing with sb_publishable key...');
  const { data, error } = await supabase.from('automotive').select('id').limit(1);
  if (error) {
    console.error('Error:', error);
  } else {
    console.log('Success! Data:', data);
  }
}

debug();
