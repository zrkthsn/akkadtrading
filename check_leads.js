
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkLeadsTable() {
    const { data, error } = await supabase.rpc('get_table_info', { table_name: 'leads' });
    if (error) {
        // Fallback: try to insert a dummy lead and see the error
        console.log('Trying to insert dummy lead to catch error...');
        const { data: insertData, error: insertError } = await supabase
            .from('leads')
            .insert([{ full_name: 'Test Lead', phone: '1234567890' }]);

        if (insertError) {
            console.error('Insert Error:', insertError);
        } else {
            console.log('Insert Success:', insertData);
        }
        return;
    }
    console.log('Leads Table Info:', data);
}

checkLeadsTable();
