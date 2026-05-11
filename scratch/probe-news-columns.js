import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://gobripbwkergzjnulcde.supabase.co';
const supabaseKey = 'sb_publishable_92Z70CYyZZO4WLYavC__sw_ZX4i581r';

const supabase = createClient(supabaseUrl, supabaseKey);

async function probeColumns() {
  const columns = ['is_active', 'is_public', 'active', 'published', 'status', 'created_at', 'updated_at', 'title', 'description', 'date', 'cta_text', 'cta_link', 'image_url', 'type', 'icon', 'display_order'];
  
  console.log('--- Probing columns for news table ---');
  for (const col of columns) {
    const { error } = await supabase
      .from('news')
      .select(col)
      .limit(1);
    
    if (error) {
      if (error.message.includes('column') && error.message.includes('does not exist')) {
        // console.log(`Column ${col} does NOT exist.`);
      } else {
        console.log(`Error probing ${col}: ${error.message}`);
      }
    } else {
      console.log(`Column ${col} EXISTS.`);
    }
  }
}

probeColumns();
