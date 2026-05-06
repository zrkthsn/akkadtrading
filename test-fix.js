import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseAnonKey);

const ACCESSORY_LIST_COLUMNS = `
  id, name, brand, description, price, category, primary_image, 
  stock_quantity, is_featured, created_at
`.replace(/\s+/g, '');

async function check() {
  console.log('Testing with updated ACCESSORY_LIST_COLUMNS and is_public=true...');
  const { data, error } = await supabase
    .from('accessories')
    .select(ACCESSORY_LIST_COLUMNS)
    .eq('is_public', true)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching accessories:', error);
  } else {
    console.log('Success! Accessories fetched:', data.length);
    if (data.length > 0) {
        console.log('Sample item:', JSON.stringify(data[0], null, 2));
    }
  }
}

check();
