import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

const env = fs.readFileSync('.env', 'utf-8');
const matchUrl = env.match(/VITE_SUPABASE_URL=(.+)/);
const matchKey = env.match(/VITE_SUPABASE_ANON_KEY=(.+)/);

const supabase = createClient(matchUrl[1].trim(), matchKey[1].trim());

async function check() {
  const { data, error } = await supabase.from('automotive').select('*').limit(3);
  if (error) console.error(error);
  else {
    console.log(data.map(d => ({
      id: d.id,
      model: d.model,
      primaryImageLen: d.primary_image ? d.primary_image.length : 0,
      subImagesLen: d.sub_images ? d.sub_images.length : 0
    })));
  }
}
check();
