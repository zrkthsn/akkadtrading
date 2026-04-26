import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

const env = fs.readFileSync('.env', 'utf-8');
const matchUrl = env.match(/VITE_SUPABASE_URL=(.+)/);
const matchKey = env.match(/VITE_SUPABASE_ANON_KEY=(.+)/);

const supabase = createClient(matchUrl[1].trim(), matchKey[1].trim());

async function check() {
  const { data } = await supabase.from('automotive').select('primary_image').not('primary_image', 'is', null).neq('primary_image', '').limit(1);
  console.log(data[0].primary_image.substring(0, 50));
}
check();
