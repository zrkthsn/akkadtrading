
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function inspectItems() {
    const { data, error } = await supabase.from('automotive').select('*');
    if (error) {
        console.error('Error:', error);
        return;
    }
    console.log('Automotive Items:', JSON.stringify(data, null, 2));
}

inspectItems();
