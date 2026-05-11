import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://gobripbwkergzjnulcde.supabase.co';
const supabaseKey = 'sb_publishable_92Z70CYyZZO4WLYavC__sw_ZX4i581r';

const supabase = createClient(supabaseUrl, supabaseKey);

async function testNewsNames() {
  const names = ['news', 'News', 'news_items', 'NewsItems', 'news_updates'];
  
  for (const name of names) {
    console.log(`\n--- Testing table name: ${name} ---`);
    const { data, error } = await supabase
      .from(name)
      .select('*')
      .limit(1);
    
    if (error) {
      console.log(`Error with ${name}: ${error.message}`);
    } else {
      console.log(`Success with ${name}! Rows found: ${data.length}`);
      if (data.length > 0) {
        console.log(`Columns: ${Object.keys(data[0]).join(', ')}`);
      }
    }
  }
}

testNewsNames();
