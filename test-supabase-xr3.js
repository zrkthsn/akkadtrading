import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();
const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY);
async function run() {
  const { data } = await supabase.from('automotive').select('id, model, primary_image').ilike('model', '%XR%').limit(1);
  const img = data[0].primary_image || '';
  console.log('Starts with data:image?', img.startsWith('data:image'));
  console.log('First 50 chars:', img.substring(0, 50));
}
run();
