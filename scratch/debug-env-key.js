import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://gobripbwkergzjnulcde.supabase.co';
const supabaseKey = 'sb_publishable_92Z70CYyZZO4WLYavC__sw_ZX4i581r';

const supabase = createClient(supabaseUrl, supabaseKey);

async function debugNews() {
  console.log('--- Testing news table with .env key ---');
  const { data, error } = await supabase
    .from('news')
    .select('*');
  
  if (error) {
    console.error('Error fetching news:', error);
  } else {
    console.log('News data length:', data.length);
  }

  console.log('\n--- Testing accessories table with .env key ---');
  const { data: accData, error: accError, count: accCount } = await supabase
    .from('accessories')
    .select('*', { count: 'exact', head: true });

  if (accError) {
    console.error('Error fetching accessories:', accError);
  } else {
    console.log('Accessories count:', accCount);
  }
}

debugNews();
