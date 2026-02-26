
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase environment variables');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function inspectNews() {
    console.log('Fetching news items...');
    const { data, error } = await supabase.from('news').select('*');
    if (error) {
        console.error('Error fetching news:', error);
        return;
    }
    console.log('News Items:', JSON.stringify(data, null, 2));
}

inspectNews();
