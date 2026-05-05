import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();
const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY);
async function run() {
  const { data } = await supabase.from('automotive').select('id, model, primary_image, sub_images').ilike('model', '%XR%').limit(1);
  console.log('primary length:', data[0].primary_image ? data[0].primary_image.length : 'null');
  console.log('sub is array?', Array.isArray(data[0].sub_images));
  console.log('sub length:', data[0].sub_images ? data[0].sub_images.length : 'null');
}
run();
