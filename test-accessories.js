import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function check() {
  console.log('Checking accessories table...');
  const { data, error } = await supabase
    .from('accessories')
    .select('*')
    .limit(5);

  if (error) {
    console.error('Error fetching accessories:', error);
  } else {
    console.log('Accessories found:', data.length);
    console.log('Sample data:', JSON.stringify(data, null, 2));
  }

  console.log('\nChecking table structure (via RPC or just first item keys)...');
  if (data && data.length > 0) {
    console.log('Keys in accessory:', Object.keys(data[0]));
  } else {
      // Try to get one item even if filtered
      const { data: allData, error: allErr } = await supabase.from('accessories').select('*').limit(1);
      if (allErr) console.error('Error fetching even one:', allErr);
      else if (allData && allData.length > 0) console.log('Keys:', Object.keys(allData[0]));
      else console.log('Table seems empty or inaccessible.');
  }
}

check();
