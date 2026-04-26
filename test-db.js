import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

// Read .env
const env = fs.readFileSync('.env', 'utf-8');
const matchUrl = env.match(/VITE_SUPABASE_URL=(.+)/);
const matchKey = env.match(/VITE_SUPABASE_ANON_KEY=(.+)/);

const supabase = createClient(matchUrl[1].trim(), matchKey[1].trim());

async function check() {
  const { data, error } = await supabase.from('automotive').select('id, model, primary_image').limit(2);
  console.log(error ? error : data.map(d => ({ id: d.id, model: d.model, hasImage: !!d.primary_image, length: d.primary_image?.length })));
}
check();
