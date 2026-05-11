import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://gobripbwkergzjnulcde.supabase.co';
const supabaseKey = 'sb_publishable_92Z70CYyZZO4WLYavC__sw_ZX4i581r';

const supabase = createClient(supabaseUrl, supabaseKey);

async function testAll() {
  const tables = ['automotive', 'accessories', 'parts', 'oils_lubricants', 'news'];
  
  for (const table of tables) {
    console.log(`\n--- Testing ${table} ---`);
    const { data, error, count } = await supabase
      .from(table)
      .select('*', { count: 'exact' });
    
    if (error) {
      console.error(`Error fetching ${table}:`, error);
    } else {
      console.log(`${table} count:`, count);
      if (data && data.length > 0) {
        console.log(`First ${table} item:`, JSON.stringify(data[0], null, 2));
      }
    }
  }
}

testAll();
