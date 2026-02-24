
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function inspectLeadsColumns() {
    const { data, error } = await supabase.from('leads').select('*').limit(1);
    // Since I can't select, I'll try to insert a more complete lead to see what happens
    console.log('Attempting a more complete lead insert...');
    const { data: insertData, error: insertError } = await supabase
        .from('leads')
        .insert([{
            full_name: 'Detailed Test',
            phone: '0987654321',
            status: 'new',
            product_type: 'vehicle',
            notes: 'Testing'
        }]);

    if (insertError) {
        console.error('Insert Error:', insertError);
    } else {
        console.log('Insert Success:', insertData);
    }

    // Try to get schema via a generic query if possible, or just list keys from a successful insert if we can select
    const { data: selectData, error: selectError } = await supabase.from('leads').select('*');
    if (selectError) {
        console.error('Select Error (likely RLS):', selectError);
    } else {
        console.log('Existing Leads:', selectData);
    }
}

inspectLeadsColumns();
