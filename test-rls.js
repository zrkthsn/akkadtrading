import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();
const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY);
async function run() {
  const { data, error } = await supabase.from('automotive').select('id, model, primary_image').limit(1);
  console.log('Client select error:', error);
  console.log('Client select data:', data ? data.map(d => ({id: d.id, model: d.model, hasImage: !!d.primary_image})) : null);
}
run();
