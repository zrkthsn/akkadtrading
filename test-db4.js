import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

const env = fs.readFileSync('.env', 'utf-8');
const matchUrl = env.match(/VITE_SUPABASE_URL=(.+)/);
const matchKey = env.match(/VITE_SUPABASE_ANON_KEY=(.+)/);

const supabase = createClient(matchUrl[1].trim(), matchKey[1].trim());

async function check() {
  const { data, error } = await supabase.from('automotive').select('id, primary_image');
  let withImage = 0;
  let withoutImage = 0;
  if(data) {
     data.forEach(d => { if(d.primary_image) withImage++; else withoutImage++; });
     console.log(`With image: ${withImage}, Without: ${withoutImage}`);
  }
}
check();
