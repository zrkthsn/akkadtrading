import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseAnonKey);

const ACCESSORY_LIST_COLUMNS = `
  id, name, brand, price, category, stock_quantity, 
  is_featured, created_at
`.replace(/\s+/g, '');

async function check() {
  console.log('Testing with ACCESSORY_LIST_COLUMNS:', ACCESSORY_LIST_COLUMNS);
  const { data, error } = await supabase
    .from('accessories')
    .select(ACCESSORY_LIST_COLUMNS)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching accessories:', error);
  } else {
    console.log('Success! Accessories fetched:', data.length);
  }
}

check();
