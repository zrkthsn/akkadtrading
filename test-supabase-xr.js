import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();
const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY);
async function run() {
  const { data, error } = await supabase.from('automotive').select('id, model, primary_image, sub_images').ilike('model', '%XR%').limit(1);
  console.log('Data:', data, 'Error:', error);
}
run();
