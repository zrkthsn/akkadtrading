import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();
const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY);
async function run() {
  const { data } = await supabase.from('automotive').select('id, model, primary_image, sub_images').ilike('model', '%XR%').limit(1);
  console.log('primary null?', data[0].primary_image === null);
  console.log('primary type:', typeof data[0].primary_image);
  console.log('sub null?', data[0].sub_images === null);
}
run();
