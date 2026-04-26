import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

const env = fs.readFileSync('.env', 'utf-8');
const matchUrl = env.match(/VITE_SUPABASE_URL=(.+)/);
const matchKey = env.match(/VITE_SUPABASE_ANON_KEY=(.+)/);

const supabase = createClient(matchUrl[1].trim(), matchKey[1].trim());

async function check() {
  const { data, error } = await supabase.from('automotive').select('*').order('created_at', { ascending: false }).limit(2);
  if(error) {
     console.error("ERROR:", error);
     return;
  }
  console.log("Found:", data.length);
  if(data.length > 0) {
     console.log("Keys:", Object.keys(data[0]));
     console.log("primary_image type:", typeof data[0].primary_image);
     if (typeof data[0].primary_image === 'string') {
        console.log("primary_image length:", data[0].primary_image.length);
        console.log("primary_image prefix:", data[0].primary_image.substring(0, 30));
     }
  }
}
check();
